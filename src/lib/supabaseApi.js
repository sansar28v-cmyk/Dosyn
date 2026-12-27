import { supabase } from './supabase';

function computeAnalytics(meds, logs) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayDay = new Date().getDay();
  const todayMeds = meds.filter((m) => {
    const days = Array.isArray(m.daysOfWeek) && m.daysOfWeek.length > 0 ? m.daysOfWeek : [0, 1, 2, 3, 4, 5, 6];
    return days.includes(todayDay);
  });
  const totalScheduledDaily = todayMeds.reduce((sum, m) => sum + Math.max(1, m.times?.length || 1), 0);

  const latestToday = new Map();
  logs
    .filter((l) => l.date === todayStr)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .forEach((l) => latestToday.set(`${l.medicineId}::${l.scheduledTime || ''}`, l));
  const tLogs = Array.from(latestToday.values());
  const takenToday = tLogs.filter((l) => l.status === 'taken').length;
  const missedToday = tLogs.filter((l) => l.status === 'missed').length;
  const skippedToday = tLogs.filter((l) => l.status === 'skipped').length;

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
    daily: {
      totalScheduled: totalScheduledDaily,
      taken: takenToday,
      missed: missedToday,
      skipped: skippedToday,
      completionPercent: totalScheduledDaily > 0 ? Math.min(100, Math.round((takenToday / totalScheduledDaily) * 100)) : 0,
    },
    overall: {
      totalTaken,
      totalMissed,
      totalSkipped,
      adherencePercent: total > 0 ? Math.round((totalTaken / total) * 100) : 0,
      streak,
    },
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
      return {
        id: m.id,
        name: m.name,
        dosage: m.dosage,
        taken: t,
        missed: ms,
        skipped: sk,
        adherence: tot > 0 ? Math.round((t / tot) * 100) : 0,
        quantity: m.quantity,
        refillThreshold: m.refillThreshold,
      };
    }),
  };
}

function mapMedFromDb(row) {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    dosage: row.dosage,
    frequency: row.frequency,
    times: row.times || ['08:00'],
    daysOfWeek: row.days_of_week || [0, 1, 2, 3, 4, 5, 6],
    duration: row.duration || 'Ongoing',
    instructions: row.instructions || '',
    category: row.category || 'General',
    startDate: row.start_date,
    endDate: row.end_date,
    quantity: row.quantity ?? 30,
    totalQuantity: row.total_quantity ?? 30,
    refillThreshold: row.refill_threshold ?? 5,
    reminderEnabled: row.reminder_enabled !== false,
    isLongTerm: Boolean(row.is_long_term),
    createdAt: row.created_at,
  };
}

function mapLogFromDb(row) {
  return {
    id: row.id,
    userId: row.user_id,
    medicineId: row.medicine_id,
    date: row.date,
    scheduledTime: row.scheduled_time || '',
    status: row.status,
    notes: row.notes || '',
    timestamp: row.timestamp,
  };
}

export async function handleSupabaseApi(endpoint, options = {}) {
  if (!supabase) return {};
  const method = (options.method || 'GET').toUpperCase();
  const path = endpoint.split('?')[0];
  let body = {};
  if (typeof options.body === 'string') {
    try { body = JSON.parse(options.body); } catch { body = {}; }
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData?.session?.user;
  if (!user) throw new Error('Please sign in to continue.');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  const role = profile?.role || 'patient';

  if (path === '/api/profile' && method === 'PUT') {
    const patch = {};
    if (body.name !== undefined) patch.name = body.name;
    if (body.phone !== undefined) patch.phone = body.phone;
    if (body.age !== undefined) patch.age = body.age;
    if (body.conditions !== undefined) patch.conditions = body.conditions;
    if (body.allergies !== undefined) patch.allergies = body.allergies;
    if (body.emergencyContact !== undefined) patch.emergency_contact = body.emergencyContact;
    if (body.preferredLanguage !== undefined) patch.preferred_language = body.preferredLanguage;
    if (body.largeTextMode !== undefined) patch.large_text_mode = Boolean(body.largeTextMode);
    const { data, error } = await supabase.from('profiles').update(patch).eq('id', user.id).select().single();
    if (error) throw new Error(error.message);
    return {
      user: {
        id: data.id,
        email: data.email,
        name: data.name,
        phone: data.phone || '',
        role: data.role,
        age: data.age,
        conditions: data.conditions || [],
        allergies: data.allergies || [],
        emergencyContact: data.emergency_contact,
        preferredLanguage: data.preferred_language || 'en',
        largeTextMode: Boolean(data.large_text_mode),
      },
    };
  }

  if (path === '/api/medicines' && method === 'GET') {
    const { data, error } = await supabase.from('medicines').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return { medicines: (data || []).map(mapMedFromDb) };
  }

  if (path === '/api/medicines' && method === 'POST') {
    const row = {
      id: `m-${Date.now()}`,
      user_id: user.id,
      name: String(body.name || '').trim(),
      dosage: String(body.dosage || '').trim(),
      frequency: body.frequency || 'Once daily',
      times: Array.isArray(body.times) && body.times.length ? body.times : ['08:00'],
      days_of_week: Array.isArray(body.daysOfWeek) && body.daysOfWeek.length ? body.daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
      duration: body.duration || 'Ongoing',
      instructions: body.instructions || '',
      category: body.category || 'General',
      start_date: body.startDate || new Date().toISOString().slice(0, 10),
      end_date: body.endDate || null,
      quantity: Number(body.quantity ?? 30),
      total_quantity: Number(body.totalQuantity ?? body.quantity ?? 30),
      refill_threshold: Number(body.refillThreshold ?? 5),
      reminder_enabled: body.reminderEnabled !== false,
      is_long_term: Boolean(body.isLongTerm),
    };
    const { data, error } = await supabase.from('medicines').insert(row).select().single();
    if (error) throw new Error(error.message);
    return { medicine: mapMedFromDb(data) };
  }

  const medMatch = path.match(/^\/api\/medicines\/([^/]+)(\/refill)?$/);
  if (medMatch) {
    const [, medId, isRefill] = medMatch;
    if (isRefill && method === 'POST') {
      const { data: existing } = await supabase.from('medicines').select('*').eq('id', medId).eq('user_id', user.id).single();
      const { data, error } = await supabase.from('medicines').update({ quantity: existing?.total_quantity || 30 }).eq('id', medId).eq('user_id', user.id).select().single();
      if (error) throw new Error(error.message);
      await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('medicine_id', medId).eq('type', 'refill');
      return { medicine: mapMedFromDb(data) };
    }
    if (method === 'PUT') {
      const patch = {};
      if (body.name !== undefined) patch.name = body.name;
      if (body.dosage !== undefined) patch.dosage = body.dosage;
      if (body.frequency !== undefined) patch.frequency = body.frequency;
      if (body.times !== undefined) patch.times = body.times;
      if (body.daysOfWeek !== undefined) patch.days_of_week = body.daysOfWeek;
      if (body.duration !== undefined) patch.duration = body.duration;
      if (body.instructions !== undefined) patch.instructions = body.instructions;
      if (body.category !== undefined) patch.category = body.category;
      if (body.quantity !== undefined) patch.quantity = Number(body.quantity);
      if (body.totalQuantity !== undefined) patch.total_quantity = Number(body.totalQuantity);
      if (body.refillThreshold !== undefined) patch.refill_threshold = Number(body.refillThreshold);
      if (body.reminderEnabled !== undefined) patch.reminder_enabled = Boolean(body.reminderEnabled);
      if (body.isLongTerm !== undefined) patch.is_long_term = Boolean(body.isLongTerm);
      const { data, error } = await supabase.from('medicines').update(patch).eq('id', medId).eq('user_id', user.id).select().single();
      if (error) throw new Error(error.message);
      return { medicine: mapMedFromDb(data) };
    }
    if (method === 'DELETE') {
      await supabase.from('medicines').delete().eq('id', medId).eq('user_id', user.id);
      return { deleted: true };
    }
  }

  if (path === '/api/logs' && method === 'GET') {
    const { data, error } = await supabase.from('dose_logs').select('*').eq('user_id', user.id).order('timestamp', { ascending: false });
    if (error) throw new Error(error.message);
    return { logs: (data || []).map(mapLogFromDb) };
  }

  if (path === '/api/logs' && method === 'POST') {
    const logDate = body.date || new Date().toISOString().slice(0, 10);
    const slotTime = body.scheduledTime || '';
    const { data: existingLog } = await supabase
      .from('dose_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('medicine_id', body.medicineId)
      .eq('date', logDate)
      .eq('scheduled_time', slotTime)
      .maybeSingle();

    const prevStatus = existingLog?.status || null;
    const row = {
      id: existingLog?.id || `l-${Date.now()}`,
      user_id: user.id,
      medicine_id: body.medicineId,
      date: logDate,
      scheduled_time: slotTime,
      status: body.status,
      notes: body.notes || '',
      timestamp: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from('dose_logs')
      .upsert(row, { onConflict: 'user_id,medicine_id,date,scheduled_time' })
      .select()
      .single();
    if (error) throw new Error(error.message);

    // Update stock & refill alert
    const { data: medRow } = await supabase.from('medicines').select('*').eq('id', body.medicineId).eq('user_id', user.id).single();
    let updatedMed = medRow ? mapMedFromDb(medRow) : null;
    if (medRow) {
      let nextQty = medRow.quantity ?? 0;
      if (body.status === 'taken' && prevStatus !== 'taken' && nextQty > 0) nextQty -= 1;
      else if (prevStatus === 'taken' && body.status !== 'taken') nextQty += 1;
      if (nextQty !== medRow.quantity) {
        const { data: m2 } = await supabase.from('medicines').update({ quantity: nextQty }).eq('id', medRow.id).select().single();
        updatedMed = m2 ? mapMedFromDb(m2) : updatedMed;
      }
      if (body.status === 'taken' && nextQty <= (medRow.refill_threshold ?? 5)) {
        await supabase.from('notifications').insert({
          id: `refill-${Date.now()}`,
          user_id: user.id,
          medicine_id: medRow.id,
          type: 'refill',
          title: `Low stock: ${medRow.name} (${medRow.dosage})`,
          message: nextQty === 0 ? `Out of stock! Please refill ${medRow.name} immediately.` : `Only ${nextQty} doses remaining.`,
          read: false,
        });
      }
      if (body.status === 'missed') {
        const { data: links } = await supabase.from('caregiver_links').select('*').eq('patient_id', user.id).eq('consent_granted', true).eq('missed_dose_alerts', true);
        for (const link of links || []) {
          if (link.caregiver_id) {
            await supabase.from('notifications').insert({
              id: `miss-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              user_id: link.caregiver_id,
              patient_id: user.id,
              medicine_id: medRow.id,
              type: 'missed_dose',
              title: `Missed dose alert: ${profile?.name || 'Patient'}`,
              message: `${medRow.name} (${medRow.dosage})${slotTime ? ` at ${slotTime}` : ''} was marked missed.`,
              read: false,
            });
          }
        }
      }
    }
    return { log: mapLogFromDb(data), medicine: updatedMed };
  }

  if (path === '/api/analytics') {
    const [{ data: meds }, { data: logs }] = await Promise.all([
      supabase.from('medicines').select('*').eq('user_id', user.id),
      supabase.from('dose_logs').select('*').eq('user_id', user.id),
    ]);
    return computeAnalytics((meds || []).map(mapMedFromDb), (logs || []).map(mapLogFromDb));
  }

  if (path === '/api/notifications' && method === 'GET') {
    const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    return { notifications: data || [] };
  }

  const notifMatch = path.match(/^\/api\/notifications\/([^/]+)\/read$/);
  if (notifMatch && method === 'POST') {
    await supabase.from('notifications').update({ read: true }).eq('id', notifMatch[1]).eq('user_id', user.id);
    return { ok: true };
  }

  if (path === '/api/prescriptions' && method === 'GET') {
    return { prescriptions: [] };
  }

  // CAREGIVERS — real-time cloud sync across devices!
  if (path === '/api/caregivers' && method === 'GET') {
    if (role === 'caregiver') {
      const { data: links } = await supabase
        .from('caregiver_links')
        .select('*')
        .or(`caregiver_id.eq.${user.id},caregiver_email.eq.${(user.email || '').toLowerCase()}`);

      const today = new Date().toISOString().slice(0, 10);
      const patients = [];
      for (const link of links || []) {
        let patient = null;
        if (link.patient_id) {
          const { data: p } = await supabase.from('profiles').select('*').eq('id', link.patient_id).maybeSingle();
          patient = p;
        } else if (link.patient_email) {
          const { data: p } = await supabase.from('profiles').select('*').ilike('email', link.patient_email).maybeSingle();
          patient = p;
        }

        const pMeds = patient && link.consent_granted
          ? ((await supabase.from('medicines').select('*').eq('user_id', patient.id)).data || []).map(mapMedFromDb)
          : [];
        const pLogs = patient && link.consent_granted
          ? ((await supabase.from('dose_logs').select('*').eq('user_id', patient.id)).data || []).map(mapLogFromDb)
          : [];
        const stats = computeAnalytics(pMeds, pLogs);
        patients.push({
          linkId: link.id,
          patientEmail: patient?.email || link.patient_email,
          consentGranted: link.consent_granted,
          missedDoseAlerts: link.missed_dose_alerts,
          relationship: link.relationship,
          status: patient ? (link.consent_granted ? 'active' : 'paused') : 'pending_signup',
          patient: patient
            ? {
                id: patient.id,
                name: patient.name,
                email: patient.email,
                phone: patient.phone,
                age: patient.age,
                conditions: patient.conditions || [],
                emergencyContact: patient.emergency_contact,
              }
            : null,
          summary: {
            totalMedicines: pMeds.length,
            totalToday: stats.daily.totalScheduled,
            takenToday: stats.daily.taken,
            missedToday: stats.daily.missed,
            skippedToday: stats.daily.skipped,
            adherenceToday: stats.daily.completionPercent,
            overallAdherence: stats.overall.adherencePercent,
            streak: stats.overall.streak,
            recentMissedCount: stats.overall.totalMissed,
          },
          medicines: pMeds,
          recentLogs: pLogs.filter((l) => l.date === today || true).slice(0, 15),
        });
      }
      return { role: 'caregiver', patients };
    }

    const { data: links } = await supabase
      .from('caregiver_links')
      .select('*')
      .or(`patient_id.eq.${user.id},patient_email.eq.${(user.email || '').toLowerCase()}`);

    const caregivers = (links || []).map((l) => ({
      id: l.id,
      caregiverEmail: l.caregiver_email,
      caregiverName: l.caregiver_name || l.caregiver_email.split('@')[0],
      relationship: l.relationship,
      consentGranted: l.consent_granted,
      missedDoseAlerts: l.missed_dose_alerts,
      status: l.status,
      createdAt: l.created_at,
    }));
    return { role: 'patient', caregivers };
  }

  if (path === '/api/caregivers' && method === 'POST') {
    const targetEmail = String(body.email || '').trim().toLowerCase();
    if (!targetEmail) throw new Error('Email address is required.');
    const { data: targetProfile } = await supabase.from('profiles').select('*').ilike('email', targetEmail).maybeSingle();

    if (role === 'caregiver') {
      const { data, error } = await supabase.from('caregiver_links').insert({
        id: `cg-${Date.now()}`,
        patient_id: targetProfile?.id || null,
        patient_email: targetEmail,
        patient_name: targetProfile?.name || targetEmail.split('@')[0],
        caregiver_id: user.id,
        caregiver_email: (user.email || '').toLowerCase(),
        caregiver_name: profile?.name || user.email,
        relationship: body.relationship || 'Family Caregiver',
        consent_granted: true,
        missed_dose_alerts: true,
        status: targetProfile ? 'active' : 'pending_signup',
      }).select().single();
      if (error) throw new Error(error.message);
      return { link: data };
    }

    if (!body.consentGranted) throw new Error('Explicit patient consent is required.');
    const { data, error } = await supabase.from('caregiver_links').insert({
      id: `cg-${Date.now()}`,
      patient_id: user.id,
      patient_email: (user.email || '').toLowerCase(),
      patient_name: profile?.name || user.email,
      caregiver_id: targetProfile?.id || null,
      caregiver_email: targetEmail,
      caregiver_name: targetProfile?.name || body.name || targetEmail.split('@')[0],
      relationship: body.relationship || 'Family Caregiver',
      consent_granted: true,
      missed_dose_alerts: Boolean(body.missedDoseAlerts),
      status: targetProfile ? 'active' : 'pending_signup',
    }).select().single();
    if (error) throw new Error(error.message);
    return { caregiver: data };
  }

  const cgMatch = path.match(/^\/api\/caregivers\/([^/]+)$/);
  if (cgMatch) {
    if (method === 'PUT') {
      const patch = {};
      if (body.consentGranted !== undefined) patch.consent_granted = Boolean(body.consentGranted);
      if (body.missedDoseAlerts !== undefined) patch.missed_dose_alerts = Boolean(body.missedDoseAlerts);
      const { data } = await supabase.from('caregiver_links').update(patch).eq('id', cgMatch[1]).select().single();
      return { caregiver: data };
    }
    if (method === 'DELETE') {
      await supabase.from('caregiver_links').delete().eq('id', cgMatch[1]);
      return { revoked: true };
    }
  }

  return {};
}
