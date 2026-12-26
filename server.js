import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { OpenAI } from 'openai';
import { getStore, saveStore, UPLOAD_DIR, canAccessPatientData } from './server/store.js';
import { hashPassword, verifyPassword, signToken, requireAuth } from './server/auth.js';
import {
  parsePrescriptionText,
  analyzePrescriptionMedicines,
  generateLocalAssistantReply,
} from './server/medicalKnowledge.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// CORS
const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL]
  : ['http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173'];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(new Error('CORS origin not allowed'), false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

// AI client configuration (supports OpenRouter primary, OpenAI direct fallback, or curated local bilingual engine)
const openRouterKey = process.env.OPENROUTER_API_KEY && !process.env.OPENROUTER_API_KEY.includes('your_openrouter_api_key_here')
  ? process.env.OPENROUTER_API_KEY.trim()
  : null;
const openAIKey = process.env.OPENAI_API_KEY &&
  !process.env.OPENAI_API_KEY.includes('YOUR_OPENAI_API_KEY') &&
  !process.env.OPENAI_API_KEY.includes('your_api_key_here')
  ? process.env.OPENAI_API_KEY.trim()
  : null;

const aiProvider = openRouterKey ? 'openrouter' : openAIKey ? 'openai' : 'local-bilingual';
const aiModel = openRouterKey ? (process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini') : 'gpt-4o-mini';
const openai = openRouterKey
  ? new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: openRouterKey,
      defaultHeaders: {
        'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
        'X-Title': 'Dosyn Medication Management',
      },
    })
  : openAIKey
  ? new OpenAI({ apiKey: openAIKey })
  : null;

// Secure Prescription Upload Setup (PDF, JPG, PNG only, max 10MB)
const ALLOWED_MIME = new Set(['application/pdf', 'image/jpeg', 'image/png', 'text/plain']);
const ALLOWED_EXT = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.txt']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXT.has(ext) ? ext : '.bin';
    cb(null, `rx-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_MIME.has(file.mimetype) || !ALLOWED_EXT.has(ext)) {
      return cb(new Error('Only PDF, JPG, PNG, or TXT prescription files are allowed.'));
    }
    cb(null, true);
  },
});

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

function getTargetPatientId(req) {
  const requested = req.query.patientId || req.body?.patientId;
  if (requested && requested !== req.user.id) {
    if (canAccessPatientData(req.user, requested)) {
      return requested;
    }
    return null;
  }
  return req.user.id;
}

function isValidFileSignature(filePath, mimetype) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(8);
    fs.readSync(fd, buf, 0, 8, 0);
    fs.closeSync(fd);
    if (mimetype === 'application/pdf') return buf.slice(0, 4).toString() === '%PDF';
    if (mimetype === 'image/png') return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    if (mimetype === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    if (mimetype === 'text/plain') return true;
    return false;
  } catch {
    return false;
  }
}

// Health check
app.get('/', (_req, res) => {
  res.json({
    service: 'Dosyn API',
    status: 'ok',
    aiMode: aiProvider,
    aiModel: openai ? aiModel : null,
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', aiMode: aiProvider, aiModel: openai ? aiModel : null });
});

// ========================
// AUTH ROUTES
// ========================
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password, role = 'patient', age, conditions, emergencyContact } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const store = getStore();
  if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const safeRole = role === 'caregiver' ? 'caregiver' : 'patient';
  const newUser = {
    id: `user-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name: String(name).trim(),
    email: normalizedEmail,
    phone: String(phone || '').trim(),
    passwordHash: hashPassword(String(password)),
    role: safeRole,
    age: age ? Number(age) : null,
    conditions: Array.isArray(conditions) ? conditions : [],
    allergies: [],
    emergencyContact: emergencyContact || null,
    preferredLanguage: 'en',
    largeTextMode: false,
    createdAt: new Date().toISOString(),
  };

  store.users.push(newUser);

  // Auto-link any pending caregiver invitations matching this email
  if (safeRole === 'caregiver') {
    store.caregiverLinks.forEach((link) => {
      if (link.caregiverEmail.toLowerCase() === normalizedEmail) {
        link.caregiverId = newUser.id;
        link.caregiverName = newUser.name;
        link.status = link.consentGranted ? 'active' : 'pending_consent';
      }
    });
  }

  saveStore();
  const token = signToken({ id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name });
  res.status(201).json({ token, user: sanitizeUser(newUser) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const store = getStore();
  const found = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!found || !verifyPassword(String(password), found.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = signToken({ id: found.id, email: found.email, role: found.role, name: found.name });
  res.json({ token, user: sanitizeUser(found) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const store = getStore();
  const found = store.users.find((u) => u.id === req.user.id);
  if (!found) return res.status(404).json({ error: 'User not found.' });
  res.json({ user: sanitizeUser(found) });
});

app.put('/api/profile', requireAuth, (req, res) => {
  const store = getStore();
  const idx = store.users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });

  const allowed = ['name', 'phone', 'age', 'conditions', 'allergies', 'emergencyContact', 'preferredLanguage', 'largeTextMode', 'relationship'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      store.users[idx][key] = req.body[key];
    }
  }
  saveStore();
  res.json({ user: sanitizeUser(store.users[idx]) });
});

// ========================
// MEDICINES CRUD
// ========================
app.get('/api/medicines', requireAuth, (req, res) => {
  const targetId = getTargetPatientId(req);
  if (!targetId) return res.status(403).json({ error: 'Access denied to patient medications.' });
  const store = getStore();
  const list = store.medicines.filter((m) => m.userId === targetId);
  res.json({ medicines: list });
});

app.post('/api/medicines', requireAuth, (req, res) => {
  const store = getStore();
  const data = req.body || {};
  if (!data.name || !data.dosage) {
    return res.status(400).json({ error: 'Medicine name and dosage are required.' });
  }
  const times = Array.isArray(data.times) && data.times.length > 0
    ? data.times.filter(Boolean)
    : [data.dateTime || '08:00'];

  const med = {
    id: `med-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    userId: req.user.id,
    name: String(data.name).trim(),
    dosage: String(data.dosage).trim(),
    frequency: String(data.frequency || 'Once daily'),
    times,
    duration: String(data.duration || 'Ongoing'),
    instructions: String(data.instructions || ''),
    category: String(data.category || 'General'),
    startDate: data.startDate || new Date().toISOString().slice(0, 10),
    endDate: data.endDate || null,
    quantity: Number(data.quantity ?? 30),
    totalQuantity: Number(data.totalQuantity ?? data.quantity ?? 30),
    refillThreshold: Number(data.refillThreshold ?? 5),
    reminderEnabled: data.reminderEnabled !== false,
    isLongTerm: Boolean(data.isLongTerm),
    daysOfWeek: Array.isArray(data.daysOfWeek) ? data.daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
    createdAt: new Date().toISOString(),
  };
  store.medicines.push(med);
  saveStore();
  res.status(201).json({ medicine: med });
});

app.put('/api/medicines/:id', requireAuth, (req, res) => {
  const store = getStore();
  const idx = store.medicines.findIndex((m) => m.id === req.params.id && m.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Medicine not found.' });

  const fields = ['name', 'dosage', 'frequency', 'times', 'duration', 'instructions', 'category', 'startDate', 'endDate', 'quantity', 'totalQuantity', 'refillThreshold', 'reminderEnabled', 'isLongTerm', 'daysOfWeek'];
  for (const f of fields) {
    if (req.body[f] !== undefined) {
      store.medicines[idx][f] = req.body[f];
    }
  }
  saveStore();
  res.json({ medicine: store.medicines[idx] });
});

app.delete('/api/medicines/:id', requireAuth, (req, res) => {
  const store = getStore();
  const idx = store.medicines.findIndex((m) => m.id === req.params.id && m.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Medicine not found.' });
  store.medicines.splice(idx, 1);
  saveStore();
  res.json({ deleted: true });
});

app.post('/api/medicines/:id/refill', requireAuth, (req, res) => {
  const store = getStore();
  const med = store.medicines.find((m) => m.id === req.params.id && m.userId === req.user.id);
  if (!med) return res.status(404).json({ error: 'Medicine not found.' });
  const addQty = Number(req.body?.amount);
  med.quantity = Number.isFinite(addQty) && addQty > 0 ? med.quantity + addQty : med.totalQuantity;
  saveStore();
  res.json({ medicine: med });
});

// ========================
// DOSE LOGS (Taken / Missed / Skipped)
// ========================
app.get('/api/logs', requireAuth, (req, res) => {
  const targetId = getTargetPatientId(req);
  if (!targetId) return res.status(403).json({ error: 'Access denied to patient logs.' });
  const store = getStore();
  const logs = store.logs
    .filter((l) => l.userId === targetId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json({ logs });
});

app.post('/api/logs', requireAuth, (req, res) => {
  const { medicineId, status, scheduledTime, date, notes } = req.body || {};
  if (!medicineId || !['taken', 'missed', 'skipped'].includes(status)) {
    return res.status(400).json({ error: 'Valid medicineId and status (taken, missed, skipped) are required.' });
  }
  const store = getStore();
  const med = store.medicines.find((m) => m.id === medicineId && m.userId === req.user.id);
  if (!med) return res.status(404).json({ error: 'Medicine not found.' });

  const today = date || new Date().toISOString().slice(0, 10);
  const slotTime = scheduledTime || (med.times && med.times[0]) || '';
  const existingIdx = store.logs.findIndex(
    (l) => l.userId === req.user.id && l.medicineId === medicineId && l.date === today && (l.scheduledTime || '') === slotTime
  );
  const prevStatus = existingIdx >= 0 ? store.logs[existingIdx].status : null;
  const newLog = {
    id: existingIdx >= 0 ? store.logs[existingIdx].id : `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    userId: req.user.id,
    medicineId,
    date: today,
    scheduledTime: slotTime,
    timestamp: new Date().toISOString(),
    status,
    notes: String(notes || ''),
  };

  if (existingIdx >= 0) store.logs[existingIdx] = newLog;
  else store.logs.push(newLog);

  // Update inventory accurately on status transitions
  if (status === 'taken' && prevStatus !== 'taken' && med.quantity > 0) {
    med.quantity = Math.max(0, med.quantity - 1);
    if (med.quantity <= med.refillThreshold) {
      store.notifications.push({
        id: `notif-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        userId: req.user.id,
        type: 'refill',
        title: `Low stock: ${med.name} ${med.dosage}`,
        message: `Only ${med.quantity} doses remaining. Consider refilling soon.`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  } else if (prevStatus === 'taken' && status !== 'taken') {
    med.quantity += 1;
  }

  // Notify authorized caregivers when a dose is missed
  if (status === 'missed') {
    const patient = store.users.find((u) => u.id === req.user.id);
    const activeLinks = store.caregiverLinks.filter(
      (link) =>
        link.patientId === req.user.id &&
        link.consentGranted &&
        link.missedDoseAlerts &&
        link.caregiverId
    );
    for (const link of activeLinks) {
      store.notifications.push({
        id: `notif-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        userId: link.caregiverId,
        type: 'missed_dose',
        title: `Missed dose alert: ${patient?.name || 'Patient'}`,
        message: `${med.name} (${med.dosage})${newLog.scheduledTime ? ` at ${newLog.scheduledTime}` : ''} was marked missed.`,
        patientId: req.user.id,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  saveStore();
  res.status(201).json({ log: newLog, medicine: med });
});

// ========================
// PRESCRIPTIONS & OCR + AI ANALYSIS
// ========================
app.get('/api/prescriptions', requireAuth, (req, res) => {
  const targetId = getTargetPatientId(req);
  if (!targetId) return res.status(403).json({ error: 'Access denied to prescriptions.' });
  const store = getStore();
  const list = store.prescriptions
    .filter((p) => p.userId === targetId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ prescriptions: list });
});

// Upload prescription file + extract draft medicines (OCR / OpenAI Vision / local parser)
app.post('/api/prescriptions/upload', requireAuth, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'File upload failed.' });
    }
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'Please select a PDF, JPG, PNG, or TXT prescription file.' });
    }

    if (!isValidFileSignature(file.path, file.mimetype)) {
      try { fs.unlinkSync(file.path); } catch { /* ignore */ }
      return res.status(400).json({ error: 'Uploaded file content does not match its declared file type.' });
    }

    let extractedText = String(req.body?.manualText || '').trim();
    let ocrSource = extractedText ? 'user_text' : 'local_parser';

    // Read text files directly
    if (!extractedText && file.mimetype === 'text/plain') {
      extractedText = fs.readFileSync(file.path, 'utf8');
      ocrSource = 'text_file';
    }

    // Use OpenAI Vision if configured and image uploaded
    if (!extractedText && openai && file.mimetype.startsWith('image/')) {
      try {
        const b64 = fs.readFileSync(file.path).toString('base64');
        const vision = await openai.chat.completions.create({
          model: aiModel,
          messages: [
            {
              role: 'system',
              content: 'Extract all visible text accurately from this medical prescription image. Do not invent or guess illegible details; mark unclear words as [unclear]. Return plain text only.',
            },
            {
              role: 'user',
              content: [
                { type: 'text', text: 'Transcribe this prescription document.' },
                { type: 'image_url', image_url: { url: `data:${file.mimetype};base64,${b64}` } },
              ],
            },
          ],
          max_tokens: 600,
        });
        extractedText = vision.choices[0]?.message?.content?.trim() || '';
        ocrSource = `${aiProvider}_vision`;
      } catch (visionErr) {
        console.error('OpenAI Vision extraction fallback:', visionErr.message);
      }
    }

    const parsed = parsePrescriptionText(extractedText);

    const store = getStore();
    const record = {
      id: `rx-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      userId: req.user.id,
      title: String(req.body?.title || path.parse(file.originalname).name || 'Uploaded Prescription').trim(),
      doctorName: String(req.body?.doctorName || parsed.doctorName || '').trim(),
      clinicName: String(req.body?.clinicName || '').trim(),
      issuedDate: req.body?.issuedDate || new Date().toISOString().slice(0, 10),
      fileName: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      ocrSource,
      extractedText,
      medicines: parsed.medicines,
      confirmed: false,
      analysis: null,
      createdAt: new Date().toISOString(),
    };

    store.prescriptions.push(record);
    saveStore();
    res.status(201).json({ prescription: record });
  });
});

// Update / confirm extracted prescription info & optionally analyze
app.put('/api/prescriptions/:id', requireAuth, (req, res) => {
  const store = getStore();
  const rx = store.prescriptions.find((p) => p.id === req.params.id && p.userId === req.user.id);
  if (!rx) return res.status(404).json({ error: 'Prescription not found.' });

  const fields = ['title', 'doctorName', 'clinicName', 'issuedDate', 'extractedText', 'medicines', 'confirmed'];
  for (const f of fields) {
    if (req.body[f] !== undefined) rx[f] = req.body[f];
  }

  // Re-parse automatically if text updated and medicines not manually passed
  if (req.body.extractedText !== undefined && req.body.medicines === undefined) {
    const parsed = parsePrescriptionText(req.body.extractedText);
    rx.medicines = parsed.medicines;
    if (!rx.doctorName && parsed.doctorName) rx.doctorName = parsed.doctorName;
  }

  saveStore();
  res.json({ prescription: rx });
});

// Download prescription document (authorized owner or consented caregiver only)
app.get('/api/prescriptions/:id/file', requireAuth, (req, res) => {
  const store = getStore();
  const rx = store.prescriptions.find((p) => p.id === req.params.id);
  if (!rx) return res.status(404).json({ error: 'Prescription not found.' });
  if (!canAccessPatientData(req.user, rx.userId)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const filePath = path.join(UPLOAD_DIR, path.basename(rx.fileName || ''));
  if (!fs.existsSync(filePath)) {
    // Allow downloading extracted text summary for demo seed prescription
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${rx.originalName || 'prescription.txt'}"`);
    return res.send(rx.extractedText || 'No file attached.');
  }
  res.download(filePath, rx.originalName || rx.fileName);
});

app.delete('/api/prescriptions/:id', requireAuth, (req, res) => {
  const store = getStore();
  const idx = store.prescriptions.findIndex((p) => p.id === req.params.id && p.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Prescription not found.' });
  const [removed] = store.prescriptions.splice(idx, 1);
  if (removed.fileName) {
    const filePath = path.join(UPLOAD_DIR, path.basename(removed.fileName));
    if (fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch { /* ignore */ }
    }
  }
  saveStore();
  res.json({ deleted: true });
});

// Run AI-assisted safety analysis on a prescription
app.post('/api/prescriptions/:id/analyze', requireAuth, async (req, res) => {
  const store = getStore();
  const rx = store.prescriptions.find((p) => p.id === req.params.id);
  if (!rx) return res.status(404).json({ error: 'Prescription not found.' });
  if (!canAccessPatientData(req.user, rx.userId)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const existingMeds = store.medicines.filter((m) => m.userId === rx.userId);
  const analysis = analyzePrescriptionMedicines(rx.medicines || [], existingMeds);

  rx.analysis = analysis;
  saveStore();
  res.json({ analysis, prescription: rx });
});

// Analyze ad-hoc draft medication list (before saving)
app.post('/api/prescriptions/analyze-draft', requireAuth, (req, res) => {
  const store = getStore();
  const draftMeds = Array.isArray(req.body?.medicines) ? req.body.medicines : [];
  const existingMeds = store.medicines.filter((m) => m.userId === req.user.id);
  const analysis = analyzePrescriptionMedicines(draftMeds, existingMeds);
  res.json({ analysis });
});

// ========================
// AI MEDICINE INFORMATION ASSISTANT (English & Tamil)
// ========================
const SYSTEM_PROMPT = `
You are Dosyn AI, an educational medication information assistant inside a healthcare platform.
Rules you MUST always follow:
- Explain general purpose, common side effects, precautions, storage, and existing doctor-provided instructions in clear, simple language.
- Support both English and Tamil accurately. Match the user's selected language.
- NEVER diagnose, prescribe medicines, modify dosages, or instruct users to start or stop a medication.
- Always distinguish general educational information from personalized medical advice.
- Recommend consulting a licensed doctor or pharmacist for personal concerns, interactions, or serious symptoms.
- Keep answers well-structured, calm, and easy for elderly patients to read.
`;

app.post('/api/chat', requireAuth, async (req, res) => {
  try {
    const { message, conversationHistory = [], language = 'en' } = req.body || {};
    const userText = typeof message === 'string' ? message : message?.content || '';
    if (!userText.trim()) {
      return res.status(400).json({ error: 'Message text is required.' });
    }

    const store = getStore();
    const userMeds = store.medicines.filter((m) => m.userId === req.user.id);

    if (openai) {
      const langInstruction = language === 'ta'
        ? 'Respond strictly in clear, simple Tamil (தமிழ்).'
        : 'Respond in clear, simple English.';
      const medContext = userMeds.length > 0
        ? `\n\nPatient's recorded schedule (for explanation context only, never modify):\n${userMeds.map((m) => `- ${m.name} ${m.dosage} (${m.frequency}${m.instructions ? `, ${m.instructions}` : ''})`).join('\n')}`
        : '';

      const messages = [
        { role: 'system', content: `${SYSTEM_PROMPT}\n${langInstruction}${medContext}` },
        ...conversationHistory.slice(-8).map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content || ''),
        })),
        { role: 'user', content: userText },
      ];

      const completion = await openai.chat.completions.create({
        model: aiModel,
        messages,
        max_tokens: 450,
      });

      return res.json({
        content: completion.choices[0].message.content,
        source: aiProvider,
        model: aiModel,
        language,
        disclaimer: language === 'ta'
          ? 'AI கல்வித் தகவல் மட்டுமே — மருத்துவ ஆலோசனை அல்ல.'
          : 'AI-generated educational information — not personalized medical advice.',
      });
    }

    // Curated bilingual fallback engine
    const reply = generateLocalAssistantReply(userText, userMeds, language);
    return res.json({
      content: reply,
      source: 'curated-knowledge',
      language,
      disclaimer: language === 'ta'
        ? 'AI கல்வித் தகவல் மட்டுமே — மருத்துவ ஆலோசனை அல்ல.'
        : 'AI-generated educational information — not personalized medical advice.',
    });
  } catch (error) {
    console.error('Chat endpoint error:', error.message);
    const store = getStore();
    const userMeds = store.medicines.filter((m) => m.userId === req.user.id);
    const userText = typeof req.body?.message === 'string' ? req.body.message : req.body?.message?.content || '';
    const lang = req.body?.language || 'en';
    res.json({
      content: generateLocalAssistantReply(userText, userMeds, lang),
      source: 'curated-knowledge',
      language: lang,
      disclaimer: lang === 'ta'
        ? 'AI கல்வித் தகவல் மட்டுமே — மருத்துவ ஆலோசனை அல்ல.'
        : 'AI-generated educational information — not personalized medical advice.',
    });
  }
});

// ========================
// CAREGIVER MANAGEMENT & CONSENT
// ========================
app.get('/api/caregivers', requireAuth, (req, res) => {
  const store = getStore();
  if (req.user.role === 'caregiver') {
    const links = store.caregiverLinks.filter((l) => l.caregiverId === req.user.id || l.caregiverEmail.toLowerCase() === req.user.email.toLowerCase());
    const patients = links.map((link) => {
      const patient = store.users.find((u) => u.id === link.patientId);
      const patientMeds = link.consentGranted ? store.medicines.filter((m) => m.userId === link.patientId) : [];
      const patientLogs = link.consentGranted ? store.logs.filter((l) => l.userId === link.patientId) : [];
      const today = new Date().toISOString().slice(0, 10);
      const totalToday = patientMeds.reduce((sum, m) => sum + (m.times?.length || 1), 0);
      const takenToday = patientLogs.filter((l) => l.date === today && l.status === 'taken').length;
      const missedRecent = patientLogs.filter((l) => l.status === 'missed').slice(0, 5);
      return {
        linkId: link.id,
        consentGranted: link.consentGranted,
        missedDoseAlerts: link.missedDoseAlerts,
        relationship: link.relationship,
        patient: patient ? {
          id: patient.id,
          name: patient.name,
          age: patient.age,
          email: patient.email,
          conditions: patient.conditions || [],
          emergencyContact: patient.emergencyContact,
        } : null,
        summary: {
          totalMedicines: patientMeds.length,
          totalToday,
          takenToday,
          adherenceToday: totalToday ? Math.min(100, Math.round((takenToday / totalToday) * 100)) : 0,
          recentMissedCount: missedRecent.length,
        },
        medicines: patientMeds,
        recentLogs: patientLogs.slice(-15).reverse(),
      };
    });
    return res.json({ role: 'caregiver', patients });
  }

  // Patient view: list authorized caregivers
  const caregivers = store.caregiverLinks
    .filter((l) => l.patientId === req.user.id)
    .map((l) => ({
      id: l.id,
      caregiverEmail: l.caregiverEmail,
      caregiverName: l.caregiverName,
      relationship: l.relationship,
      consentGranted: l.consentGranted,
      missedDoseAlerts: l.missedDoseAlerts,
      status: l.status,
      createdAt: l.createdAt,
    }));
  res.json({ role: 'patient', caregivers });
});

app.post('/api/caregivers', requireAuth, (req, res) => {
  if (req.user.role !== 'patient') {
    return res.status(403).json({ error: 'Only patient accounts can authorize caregivers.' });
  }
  const { email, name, relationship = 'Family Caregiver', consentGranted = false, missedDoseAlerts = true } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Caregiver email is required.' });
  if (!consentGranted) {
    return res.status(400).json({ error: 'Explicit patient consent is required before sharing medication information with a caregiver.' });
  }

  const store = getStore();
  const normalizedEmail = String(email).trim().toLowerCase();
  const existingCaregiver = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);

  const link = {
    id: `link-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    patientId: req.user.id,
    caregiverId: existingCaregiver ? existingCaregiver.id : null,
    caregiverEmail: normalizedEmail,
    caregiverName: String(name || existingCaregiver?.name || normalizedEmail.split('@')[0]),
    relationship: String(relationship),
    consentGranted: Boolean(consentGranted),
    missedDoseAlerts: Boolean(missedDoseAlerts),
    status: existingCaregiver ? 'active' : 'pending_signup',
    createdAt: new Date().toISOString(),
  };

  store.caregiverLinks.push(link);
  saveStore();
  res.status(201).json({ caregiver: link });
});

app.put('/api/caregivers/:id', requireAuth, (req, res) => {
  const store = getStore();
  const link = store.caregiverLinks.find((l) => l.id === req.params.id && l.patientId === req.user.id);
  if (!link) return res.status(404).json({ error: 'Caregiver link not found.' });
  if (req.body.consentGranted !== undefined) link.consentGranted = Boolean(req.body.consentGranted);
  if (req.body.missedDoseAlerts !== undefined) link.missedDoseAlerts = Boolean(req.body.missedDoseAlerts);
  if (req.body.relationship !== undefined) link.relationship = String(req.body.relationship);
  saveStore();
  res.json({ caregiver: link });
});

app.delete('/api/caregivers/:id', requireAuth, (req, res) => {
  const store = getStore();
  const idx = store.caregiverLinks.findIndex((l) => l.id === req.params.id && l.patientId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Caregiver link not found.' });
  store.caregiverLinks.splice(idx, 1);
  saveStore();
  res.json({ revoked: true });
});

// ========================
// ANALYTICS & INSIGHTS
// ========================
app.get('/api/analytics', requireAuth, (req, res) => {
  const targetId = getTargetPatientId(req);
  if (!targetId) return res.status(403).json({ error: 'Access denied.' });

  const store = getStore();
  const meds = store.medicines.filter((m) => m.userId === targetId);
  const logs = store.logs.filter((l) => l.userId === targetId);
  const todayStr = new Date().toISOString().slice(0, 10);

  const totalScheduledDaily = meds.reduce((acc, m) => acc + Math.max(1, m.times?.length || 1), 0);
  const todayLogs = logs.filter((l) => l.date === todayStr);
  const takenToday = todayLogs.filter((l) => l.status === 'taken').length;
  const missedToday = todayLogs.filter((l) => l.status === 'missed').length;
  const skippedToday = todayLogs.filter((l) => l.status === 'skipped').length;
  const dailyCompletion = totalScheduledDaily > 0 ? Math.min(100, Math.round((takenToday / totalScheduledDaily) * 100)) : 0;

  // Last 7 days adherence
  const weekly = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().slice(0, 10);
    const dayLogs = logs.filter((l) => l.date === dStr);
    const taken = dayLogs.filter((l) => l.status === 'taken').length;
    const missed = dayLogs.filter((l) => l.status === 'missed').length;
    const skipped = dayLogs.filter((l) => l.status === 'skipped').length;
    const denom = Math.max(totalScheduledDaily, taken + missed + skipped, 1);
    weekly.push({
      date: dStr,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      taken,
      missed,
      skipped,
      adherence: dayLogs.length === 0 ? 0 : Math.min(100, Math.round((taken / denom) * 100)),
    });
  }

  // Monthly (4 weeks)
  const monthly = [];
  for (let w = 3; w >= 0; w--) {
    const start = new Date();
    start.setDate(start.getDate() - (w * 7 + 6));
    const end = new Date();
    end.setDate(end.getDate() - w * 7);
    const startStr = start.toISOString().slice(0, 10);
    const endStr = end.toISOString().slice(0, 10);
    const wLogs = logs.filter((l) => l.date >= startStr && l.date <= endStr);
    monthly.push({
      label: `Week ${4 - w}`,
      taken: wLogs.filter((l) => l.status === 'taken').length,
      missed: wLogs.filter((l) => l.status === 'missed').length,
      skipped: wLogs.filter((l) => l.status === 'skipped').length,
    });
  }

  // Overall stats
  const totalTaken = logs.filter((l) => l.status === 'taken').length;
  const totalMissed = logs.filter((l) => l.status === 'missed').length;
  const totalSkipped = logs.filter((l) => l.status === 'skipped').length;
  const totalLogged = totalTaken + totalMissed + totalSkipped;
  const overallAdherence = totalLogged > 0 ? Math.round((totalTaken / totalLogged) * 100) : 0;

  // Per-medicine summary
  const byMedicine = meds.map((m) => {
    const mLogs = logs.filter((l) => l.medicineId === m.id);
    const taken = mLogs.filter((l) => l.status === 'taken').length;
    const missed = mLogs.filter((l) => l.status === 'missed').length;
    const skipped = mLogs.filter((l) => l.status === 'skipped').length;
    const total = taken + missed + skipped;
    return {
      id: m.id,
      name: m.name,
      dosage: m.dosage,
      taken,
      missed,
      skipped,
      adherence: total > 0 ? Math.round((taken / total) * 100) : 0,
      quantity: m.quantity,
      refillThreshold: m.refillThreshold,
    };
  });

  // Streak calculation (consecutive days ending today or yesterday with >=1 taken and 0 missed)
  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().slice(0, 10);
    const dLogs = logs.filter((l) => l.date === dStr);
    if (dLogs.some((l) => l.status === 'taken') && !dLogs.some((l) => l.status === 'missed')) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  res.json({
    daily: {
      totalScheduled: totalScheduledDaily,
      taken: takenToday,
      missed: missedToday,
      skipped: skippedToday,
      completionPercent: dailyCompletion,
    },
    overall: {
      totalTaken,
      totalMissed,
      totalSkipped,
      adherencePercent: overallAdherence,
      streak,
    },
    weekly,
    monthly,
    byMedicine,
  });
});

// ========================
// NOTIFICATIONS
// ========================
app.get('/api/notifications', requireAuth, (req, res) => {
  const store = getStore();
  const notifications = store.notifications
    .filter((n) => n.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ notifications });
});

app.post('/api/notifications/:id/read', requireAuth, (req, res) => {
  const store = getStore();
  const n = store.notifications.find((item) => item.id === req.params.id && item.userId === req.user.id);
  if (!n) return res.status(404).json({ error: 'Notification not found.' });
  n.read = true;
  saveStore();
  res.json({ notification: n });
});

app.listen(port, () => {
  // Initialize store on boot so seed data is ready immediately
  getStore();
  console.log(`Dosyn API Server running on port ${port} (AI mode: ${aiProvider}${openai ? ` / ${aiModel}` : ''})`);
});
