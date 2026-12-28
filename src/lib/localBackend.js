import {
  generateLocalAssistantReply,
  analyzePrescriptionMedicines,
} from './medicalKnowledge';

// Lightweight on-device fallback backend for standalone Android APK / offline usage.
// Runs automatically only when the remote API server is unreachable, preventing "Failed to fetch" errors.

const DB_KEY = 'dosyn_local_db_v1';

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted storage
  }
  return {
    users: [],
    medicines: [],
    logs: [],
    prescriptions: [],
    caregiverLinks: [],
    notifications: [],
  };
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function encodeToken(user) {
  return `local.${btoa(unescape(encodeURIComponent(JSON.stringify({ id: user.id, email: user.email, role: user.role, name: user.name }))))}`;
}

function decodeToken(token = '') {
  if (!token.startsWith('local.')) return null;
  try {
    return JSON.parse(decodeURIComponent(escape(atob(token.slice(6)))));
  } catch {
    return null;
  }
}

function sanitizeUser(u) {
  if (!u) return null;
  const { passwordHash, ...safe } = u;
  return safe;
}

function localHash(pw) {
  return btoa(unescape(encodeURIComponent(`dosyn:${pw}`)));
}

function getLatestTodayLogs(logs, todayStr) {
  const map = new Map();
  const sorted = [...logs]
    .filter((l) => l.date === todayStr)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  for (const log of sorted) {
    const key = `${log.medicineId}::${log.scheduledTime || ''}`;
    map.set(key, log);
  }
  return Array.from(map.values());
}

function makeAnalytics(meds, logs) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const totalScheduledDaily = meds.reduce((sum, m) => sum + Math.max(1, m.times?.length || 1), 0);
  const todayLogs = getLatestTodayLogs(logs, todayStr);
  const takenToday = todayLogs.filter((l) => l.status === 'taken').length;
  const missedToday = todayLogs.filter((l) => l.status === 'missed').length;
  const skippedToday = todayLogs.filter((l) => l.status === 'skipped').length;
  const dailyCompletion = totalScheduledDaily > 0 ? Math.min(100, Math.round((takenToday / totalScheduledDaily) * 100)) : 0;

  const weekly = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().slice(0, 10);
    const dLogs = logs.filter((l) => l.date === dStr);
    const t = dLogs.filter((l) => l.status === 'taken').length;
    const m = dLogs.filter((l) => l.status === 'missed').length;
    const s = dLogs.filter((l) => l.status === 'skipped').length;
    const denom = Math.max(totalScheduledDaily, t + m + s, 1);
    weekly.push({
      date: dStr,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      taken: t,
      missed: m,
      skipped: s,
      adherence: dLogs.length === 0 ? 0 : Math.min(100, Math.round((t / denom) * 100)),
    });
  }

  const totalTaken = logs.filter((l) => l.status === 'taken').length;
  const totalMissed = logs.filter((l) => l.status === 'missed').length;
  const totalSkipped = logs.filter((l) => l.status === 'skipped').length;
  const total = totalTaken + totalMissed + totalSkipped;

  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().slice(0, 10);
    const dLogs = logs.filter((l) => l.date === dStr);
    if (dLogs.some((l) => l.status === 'taken') && !dLogs.some((l) => l.status === 'missed')) streak++;
    else if (i > 0) break;
  }

  return {
    daily: { totalScheduled: totalScheduledDaily, taken: takenToday, missed: missedToday, skipped: skippedToday, completionPercent: dailyCompletion },
    overall: { totalTaken, totalMissed, totalSkipped, adherencePercent: total > 0 ? Math.round((totalTaken / total) * 100) : 0, streak },
    weekly,
    monthly: [
      { label: 'Week 1', taken: 0, missed: 0, skipped: 0 },
      { label: 'Week 2', taken: 0, missed: 0, skipped: 0 },
      { label: 'Week 3', taken: 0, missed: 0, skipped: 0 },
      { label: 'Week 4', taken: totalTaken, missed: totalMissed, skipped: totalSkipped },
    ],
    byMedicine: meds.map((m) => {
      const mLogs = logs.filter((l) => l.medicineId === m.id);
      const t = mLogs.filter((l) => l.status === 'taken').length;
      const ms = mLogs.filter((l) => l.status === 'missed').length;
      const sk = mLogs.filter((l) => l.status === 'skipped').length;
      const tot = t + ms + sk;
      return { id: m.id, name: m.name, dosage: m.dosage, taken: t, missed: ms, skipped: sk, adherence: tot > 0 ? Math.round((t / tot) * 100) : 0, quantity: m.quantity, refillThreshold: m.refillThreshold };
    }),
  };
}

export function handleLocalApi(endpoint, options = {}, token = '') {
  const method = (options.method || 'GET').toUpperCase();
  const path = endpoint.split('?')[0];
  let body = {};
  if (typeof options.body === 'string') {
    try { body = JSON.parse(options.body); } catch { body = {}; }
  }

  const db = loadDB();
  const session = decodeToken(token);

  // AUTH
  if (path === '/api/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!body.name || !email || !body.password) throw new Error('Name, email, and password are required.');
    if (String(body.password).length < 8) throw new Error('Password must be at least 8 characters long.');
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = {
      id: `u-${Date.now()}`,
      name: String(body.name).trim(),
      email,
      phone: String(body.phone || '').trim(),
      passwordHash: localHash(body.password),
      role: body.role === 'caregiver' ? 'caregiver' : 'patient',
      age: body.age ? Number(body.age) : null,
      conditions: [],
      allergies: [],
      emergencyContact: null,
      preferredLanguage: 'en',
      largeTextMode: false,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    // Auto-link any pending caregiver OR patient invitations matching this email
    db.caregiverLinks.forEach((link) => {
      if (newUser.role === 'caregiver' && (link.caregiverEmail || '').toLowerCase() === email) {
        link.caregiverId = newUser.id;
        link.caregiverName = newUser.name;
        link.status = link.consentGranted ? 'active' : 'paused';
      }
      if (newUser.role === 'patient' && (link.patientEmail || '').toLowerCase() === email) {
        link.patientId = newUser.id;
        link.patientName = newUser.name;
        link.status = link.consentGranted ? 'active' : 'pending_consent';
      }
    });
    saveDB(db);
    return { token: encodeToken(newUser), user: sanitizeUser(newUser) };
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const found = db.users.find((u) => u.email.toLowerCase() === email);
    if (!found || found.passwordHash !== localHash(body.password)) {
      throw new Error('Invalid email or password.');
    }
    return { token: encodeToken(found), user: sanitizeUser(found) };
  }

  // Allow AI assistant chat for Supabase Google OAuth sessions even without a local. token
  if (path === '/api/chat' && method === 'POST') {
    const lang = body.language || 'en';
    const userMeds = session ? db.medicines.filter((m) => m.userId === session.id) : [];
    const userText = typeof body.message === 'string' ? body.message : body.message?.content || '';
    const content = generateLocalAssistantReply(userText, userMeds, lang);
    return {
      content,
      source: 'curated-knowledge',
      language: lang,
      disclaimer:
        lang === 'ta'
          ? 'AI கல்வித் தகவல் மட்டுமே — மருத்துவ ஆலோசனை அல்ல.'
          : 'AI-generated educational information — not personalized medical advice.',
    };
  }

  if (!session) throw new Error('Please sign in to continue.');

  if (path === '/api/auth/me') {
    const found = db.users.find((u) => u.id === session.id);
    if (!found) throw new Error('Session expired.');
    return { user: sanitizeUser(found) };
  }

  if (path === '/api/profile' && method === 'PUT') {
    const idx = db.users.findIndex((u) => u.id === session.id);
    if (idx === -1) throw new Error('User not found.');
    Object.assign(db.users[idx], body);
    saveDB(db);
    return { user: sanitizeUser(db.users[idx]) };
  }

  // MEDICINES
  if (path === '/api/medicines' && method === 'GET') {
    return { medicines: db.medicines.filter((m) => m.userId === session.id) };
  }
  if (path === '/api/medicines' && method === 'POST') {
    const med = {
      id: `m-${Date.now()}`,
      userId: session.id,
      name: String(body.name || '').trim(),
      dosage: String(body.dosage || '').trim(),
      frequency: body.frequency || 'Once daily',
      times: Array.isArray(body.times) && body.times.length ? body.times : ['08:00'],
      duration: body.duration || 'Ongoing',
      instructions: body.instructions || '',
      category: body.category || 'General',
      startDate: body.startDate || new Date().toISOString().slice(0, 10),
      endDate: body.endDate || null,
      quantity: Number(body.quantity ?? 30),
      totalQuantity: Number(body.totalQuantity ?? body.quantity ?? 30),
      refillThreshold: Number(body.refillThreshold ?? 5),
      reminderEnabled: body.reminderEnabled !== false,
      isLongTerm: Boolean(body.isLongTerm),
      createdAt: new Date().toISOString(),
    };
    db.medicines.push(med);
    saveDB(db);
    return { medicine: med };
  }
  const medMatch = path.match(/^\/api\/medicines\/([^/]+)(\/refill)?$/);
  if (medMatch) {
    const [, medId, isRefill] = medMatch;
    const idx = db.medicines.findIndex((m) => m.id === medId && m.userId === session.id);
    if (idx === -1) throw new Error('Medicine not found.');
    if (isRefill && method === 'POST') {
      db.medicines[idx].quantity = db.medicines[idx].totalQuantity || 30;
      const medName = db.medicines[idx].name;
      db.notifications.forEach((n) => {
        if (n.type === 'refill' && n.userId === session.id && n.medicineId === medId) {
          n.read = true;
        }
        if (n.type === 'refill' && n.userId === session.id && n.title?.includes(medName)) {
          n.read = true;
        }
      });
      saveDB(db);
      return { medicine: db.medicines[idx] };
    }
    if (method === 'PUT') {
      Object.assign(db.medicines[idx], body);
      saveDB(db);
      return { medicine: db.medicines[idx] };
    }
    if (method === 'DELETE') {
      db.medicines.splice(idx, 1);
      saveDB(db);
      return { deleted: true };
    }
  }

  // LOGS
  if (path === '/api/logs' && method === 'GET') {
    return { logs: db.logs.filter((l) => l.userId === session.id).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)) };
  }
  if (path === '/api/logs' && method === 'POST') {
    const med = db.medicines.find((m) => m.id === body.medicineId && m.userId === session.id);
    const logDate = body.date || new Date().toISOString().slice(0, 10);
    const slotTime = body.scheduledTime || '';
    const existingIdx = db.logs.findIndex(
      (l) => l.userId === session.id && l.medicineId === body.medicineId && l.date === logDate && (l.scheduledTime || '') === slotTime
    );
    const prevStatus = existingIdx >= 0 ? db.logs[existingIdx].status : null;
    const log = {
      id: existingIdx >= 0 ? db.logs[existingIdx].id : `l-${Date.now()}`,
      userId: session.id,
      medicineId: body.medicineId,
      date: logDate,
      scheduledTime: slotTime,
      timestamp: new Date().toISOString(),
      status: body.status,
      notes: body.notes || '',
    };
    if (existingIdx >= 0) db.logs[existingIdx] = log;
    else db.logs.push(log);
    if (med) {
      if (body.status === 'taken' && prevStatus !== 'taken' && med.quantity > 0) {
        med.quantity = Math.max(0, med.quantity - 1);
        const threshold = Number(med.refillThreshold ?? 5);
        if (med.quantity <= threshold) {
          // Deduplicate unread refill alert for this medicine
          const existingNotif = db.notifications.find(
            (n) => n.userId === session.id && n.type === 'refill' && !n.read && (n.medicineId === med.id || n.title?.includes(med.name))
          );
          const msg = med.quantity === 0
            ? `You have run out of ${med.name} (${med.dosage}). Please refill immediately.`
            : `Only ${med.quantity} dose${med.quantity === 1 ? '' : 's'} remaining (alert set at ${threshold}). Please refill soon.`;
          if (existingNotif) {
            existingNotif.title = `Low stock: ${med.name} (${med.dosage})`;
            existingNotif.message = msg;
            existingNotif.createdAt = new Date().toISOString();
          } else {
            db.notifications.push({
              id: `refill-${Date.now()}`,
              userId: session.id,
              medicineId: med.id,
              type: 'refill',
              title: `Low stock: ${med.name} (${med.dosage})`,
              message: msg,
              read: false,
              createdAt: new Date().toISOString(),
            });
          }
        }
      } else if (prevStatus === 'taken' && body.status !== 'taken') {
        med.quantity += 1;
      }
    }
    if (med && body.status === 'missed') {
      const patient = db.users.find((u) => u.id === session.id);
      db.caregiverLinks
        .filter((l) => l.patientId === session.id && l.consentGranted && l.missedDoseAlerts && l.caregiverId)
        .forEach((link) => {
          db.notifications.push({
            id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            userId: link.caregiverId,
            type: 'missed_dose',
            title: `Missed dose alert: ${patient?.name || 'Patient'}`,
            message: `${med.name} (${med.dosage})${slotTime ? ` at ${slotTime}` : ''} was marked missed.`,
            patientId: session.id,
            read: false,
            createdAt: new Date().toISOString(),
          });
        });
    }
    saveDB(db);
    return { log, medicine: med };
  }

  // ANALYTICS / NOTIFICATIONS / PRESCRIPTIONS / CAREGIVERS
  if (path === '/api/analytics') {
    return makeAnalytics(
      db.medicines.filter((m) => m.userId === session.id),
      db.logs.filter((l) => l.userId === session.id)
    );
  }
  if (path === '/api/notifications') {
    return { notifications: db.notifications.filter((n) => n.userId === session.id) };
  }
  if (path === '/api/prescriptions' && method === 'GET') {
    return { prescriptions: db.prescriptions.filter((p) => p.userId === session.id) };
  }
  if (path === '/api/caregivers' && method === 'GET') {
    if (session.role === 'caregiver') {
      const links = db.caregiverLinks.filter(
        (l) =>
          l.caregiverId === session.id ||
          (l.caregiverEmail || '').toLowerCase() === (session.email || '').toLowerCase()
      );
      const today = new Date().toISOString().slice(0, 10);
      const patients = links.map((link) => {
        const patient = db.users.find(
          (u) =>
            (link.patientId && u.id === link.patientId) ||
            (link.patientEmail && u.email.toLowerCase() === link.patientEmail.toLowerCase())
        );
        // Backfill link references if patient registered after invitation
        if (patient && !link.patientId) {
          link.patientId = patient.id;
          link.patientName = patient.name;
          link.status = link.consentGranted ? 'active' : 'paused';
          saveDB(db);
        }
        // Always check live medicines/logs matching patient id or email
        const patientMeds = patient && link.consentGranted
          ? db.medicines.filter((m) => m.userId === patient.id)
          : [];
        const patientLogs = patient && link.consentGranted
          ? db.logs.filter((l) => l.userId === patient.id)
          : [];
        const todayDay = new Date().getDay();
        const todaySlots = patientMeds
          .filter((med) => {
            const days = Array.isArray(med.daysOfWeek) && med.daysOfWeek.length > 0 ? med.daysOfWeek : [0, 1, 2, 3, 4, 5, 6];
            return days.includes(todayDay);
          })
          .flatMap((med) => {
            const times = Array.isArray(med.times) && med.times.length > 0 ? med.times : ['08:00'];
            return times.map((time) => {
              const match = [...patientLogs]
                .filter((l) => l.medicineId === med.id && l.date === today && (l.scheduledTime === time || times.length === 1))
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
              return { medId: med.id, time, status: match?.status || 'pending' };
            });
          });
        const totalToday = todaySlots.length;
        const takenToday = todaySlots.filter((s) => s.status === 'taken').length;
        const missedToday = todaySlots.filter((s) => s.status === 'missed').length;
        const skippedToday = todaySlots.filter((s) => s.status === 'skipped').length;
        const allStats = makeAnalytics(patientMeds, patientLogs);
        return {
          linkId: link.id,
          patientEmail: patient?.email || link.patientEmail || '',
          consentGranted: link.consentGranted,
          missedDoseAlerts: link.missedDoseAlerts,
          relationship: link.relationship,
          status: patient ? (link.consentGranted ? 'active' : 'pending_consent') : 'pending_signup',
          patient: patient ? sanitizeUser(patient) : null,
          summary: {
            totalMedicines: patientMeds.length,
            totalToday,
            takenToday,
            missedToday,
            skippedToday,
            adherenceToday: totalToday > 0 ? Math.round((takenToday / totalToday) * 100) : 0,
            overallAdherence: allStats.overall.adherencePercent,
            streak: allStats.overall.streak,
            recentMissedCount: allStats.overall.totalMissed,
          },
          medicines: patientMeds,
          todaySlots,
          recentLogs: patientLogs.slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 15),
        };
      });
      return { role: 'caregiver', patients };
    }

    // Patient view: sync exact live caregiver profile details (name, email, phone, status)
    const links = db.caregiverLinks.filter(
      (c) =>
        c.patientId === session.id ||
        (c.patientEmail && c.patientEmail.toLowerCase() === (session.email || '').toLowerCase())
    );
    const caregivers = links.map((link) => {
      const cgUser = db.users.find(
        (u) =>
          (link.caregiverId && u.id === link.caregiverId) ||
          (link.caregiverEmail && u.email.toLowerCase() === link.caregiverEmail.toLowerCase())
      );
      if (cgUser && !link.caregiverId) {
        link.caregiverId = cgUser.id;
        link.caregiverName = cgUser.name;
        saveDB(db);
      }
      return {
        ...link,
        caregiverName: cgUser?.name || link.caregiverName,
        caregiverEmail: cgUser?.email || link.caregiverEmail,
        caregiverPhone: cgUser?.phone || '',
        status: cgUser ? (link.consentGranted ? 'active' : 'paused') : 'pending_signup',
      };
    });
    return { role: 'patient', caregivers };
  }
  if (path === '/api/caregivers' && method === 'POST') {
    const targetEmail = String(body.email || '').trim().toLowerCase();
    if (!targetEmail) throw new Error('Email address is required.');

    // Caregiver-initiated link: enter patient's email
    if (session.role === 'caregiver') {
      const existingPatient = db.users.find((u) => u.email.toLowerCase() === targetEmail && u.role === 'patient');
      const dup = db.caregiverLinks.find(
        (l) =>
          ((l.caregiverId && l.caregiverId === session.id) || (l.caregiverEmail || '').toLowerCase() === (session.email || '').toLowerCase()) &&
          ((existingPatient && l.patientId === existingPatient.id) || (l.patientEmail || '').toLowerCase() === targetEmail)
      );
      if (dup) throw new Error('This patient is already linked to your caregiver account.');
      const link = {
        id: `cg-${Date.now()}`,
        patientId: existingPatient ? existingPatient.id : null,
        patientEmail: targetEmail,
        patientName: existingPatient ? existingPatient.name : (body.name || targetEmail.split('@')[0]),
        caregiverId: session.id,
        caregiverEmail: (session.email || '').toLowerCase(),
        caregiverName: session.name,
        relationship: body.relationship || 'Family Caregiver',
        consentGranted: true,
        missedDoseAlerts: true,
        status: existingPatient ? 'active' : 'pending_signup',
        createdAt: new Date().toISOString(),
      };
      db.caregiverLinks.push(link);
      saveDB(db);
      return { link };
    }

    // Patient-initiated link: authorize caregiver email with explicit consent
    if (!body.consentGranted) throw new Error('Explicit patient consent is required.');
    const existingCg = db.users.find((u) => u.email.toLowerCase() === targetEmail);
    const existingLink = db.caregiverLinks.find(
      (l) => l.patientId === session.id && (l.caregiverEmail || '').toLowerCase() === targetEmail
    );
    if (existingLink) {
      existingLink.consentGranted = true;
      existingLink.missedDoseAlerts = Boolean(body.missedDoseAlerts);
      existingLink.caregiverId = existingCg ? existingCg.id : existingLink.caregiverId;
      existingLink.caregiverName = existingCg ? existingCg.name : (body.name || existingLink.caregiverName);
      existingLink.status = existingCg ? 'active' : 'pending_signup';
      saveDB(db);
      return { caregiver: existingLink };
    }
    const cg = {
      id: `cg-${Date.now()}`,
      patientId: session.id,
      patientEmail: (session.email || '').toLowerCase(),
      patientName: session.name,
      caregiverId: existingCg ? existingCg.id : null,
      caregiverEmail: targetEmail,
      caregiverName: existingCg ? existingCg.name : (body.name || targetEmail.split('@')[0]),
      relationship: body.relationship || 'Family Caregiver',
      consentGranted: true,
      missedDoseAlerts: Boolean(body.missedDoseAlerts),
      status: existingCg ? 'active' : 'pending_signup',
      createdAt: new Date().toISOString(),
    };
    db.caregiverLinks.push(cg);
    saveDB(db);
    return { caregiver: cg };
  }
  const cgMatch = path.match(/^\/api\/caregivers\/([^/]+)$/);
  if (cgMatch) {
    const cgId = cgMatch[1];
    const idx = db.caregiverLinks.findIndex((c) => c.id === cgId && c.patientId === session.id);
    if (idx === -1) throw new Error('Caregiver link not found.');
    if (method === 'PUT') {
      if (body.consentGranted !== undefined) db.caregiverLinks[idx].consentGranted = Boolean(body.consentGranted);
      if (body.missedDoseAlerts !== undefined) db.caregiverLinks[idx].missedDoseAlerts = Boolean(body.missedDoseAlerts);
      saveDB(db);
      return { caregiver: db.caregiverLinks[idx] };
    }
    if (method === 'DELETE') {
      db.caregiverLinks.splice(idx, 1);
      saveDB(db);
      return { revoked: true };
    }
  }
  const notifReadMatch = path.match(/^\/api\/notifications\/([^/]+)\/read$/);
  if (notifReadMatch && method === 'POST') {
    const n = db.notifications.find((item) => item.id === notifReadMatch[1] && item.userId === session.id);
    if (n) { n.read = true; saveDB(db); }
    return { notification: n };
  }
  if (path === '/api/prescriptions/analyze-draft' && method === 'POST') {
    const existingMeds = db.medicines.filter((m) => m.userId === session.id);
    const analysis = analyzePrescriptionMedicines(body.medicines || [], existingMeds);
    return { analysis };
  }
  const rxAnalyzeMatch = path.match(/^\/api\/prescriptions\/([^/]+)\/analyze$/);
  if (rxAnalyzeMatch && method === 'POST') {
    const rxId = rxAnalyzeMatch[1];
    const rx = db.prescriptions.find((p) => p.id === rxId && p.userId === session.id);
    if (!rx) throw new Error('Prescription not found.');
    const existingMeds = db.medicines.filter((m) => m.userId === session.id);
    rx.analysis = analyzePrescriptionMedicines(rx.medicines || [], existingMeds);
    saveDB(db);
    return { analysis: rx.analysis, prescription: rx };
  }
  return {};
}
