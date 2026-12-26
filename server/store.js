import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { hashPassword } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.join(__dirname, 'data');
export const UPLOAD_DIR = path.join(__dirname, 'uploads');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function isoDateDaysAgo(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function isoTimeOnDay(daysAgo, timeStr = '08:00') {
  const [h, m] = timeStr.split(':').map(Number);
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h || 8, m || 0, 0, 0);
  return d.toISOString();
}

function buildSeedStore() {
  const patientId = 'user-patient-demo';
  const caregiverId = 'user-caregiver-demo';
  const med1 = 'med-metformin';
  const med2 = 'med-lisinopril';
  const med3 = 'med-atorvastatin';
  const med4 = 'med-aspirin';

  const logs = [];
  let logSeq = 1;
  // Build 14 days of realistic adherence history
  for (let d = 13; d >= 1; d--) {
    logs.push({
      id: `log-seed-${logSeq++}`,
      userId: patientId,
      medicineId: med1,
      date: isoDateDaysAgo(d),
      scheduledTime: '08:00',
      timestamp: isoTimeOnDay(d, '08:05'),
      status: d === 6 ? 'missed' : 'taken',
      notes: d === 6 ? 'Forgot during morning travel' : '',
    });
    logs.push({
      id: `log-seed-${logSeq++}`,
      userId: patientId,
      medicineId: med1,
      date: isoDateDaysAgo(d),
      scheduledTime: '20:00',
      timestamp: isoTimeOnDay(d, '20:10'),
      status: d === 10 ? 'skipped' : 'taken',
      notes: '',
    });
    logs.push({
      id: `log-seed-${logSeq++}`,
      userId: patientId,
      medicineId: med2,
      date: isoDateDaysAgo(d),
      scheduledTime: '08:30',
      timestamp: isoTimeOnDay(d, '08:35'),
      status: 'taken',
      notes: '',
    });
    logs.push({
      id: `log-seed-${logSeq++}`,
      userId: patientId,
      medicineId: med3,
      date: isoDateDaysAgo(d),
      scheduledTime: '21:00',
      timestamp: isoTimeOnDay(d, '21:05'),
      status: d === 3 ? 'missed' : 'taken',
      notes: '',
    });
    logs.push({
      id: `log-seed-${logSeq++}`,
      userId: patientId,
      medicineId: med4,
      date: isoDateDaysAgo(d),
      scheduledTime: '13:00',
      timestamp: isoTimeOnDay(d, '13:10'),
      status: 'taken',
      notes: '',
    });
  }
  // Mark one morning dose taken today so the dashboard shows active progress
  logs.push({
    id: `log-seed-${logSeq++}`,
    userId: patientId,
    medicineId: med2,
    date: isoDateDaysAgo(0),
    scheduledTime: '08:30',
    timestamp: isoTimeOnDay(0, '08:32'),
    status: 'taken',
    notes: 'Taken with water',
  });

  return {
    users: [
      {
        id: patientId,
        name: 'Ramesh Nair',
        email: 'patient@dosemitra.demo',
        phone: '9876543210',
        passwordHash: hashPassword('DoseMitra123'),
        role: 'patient',
        age: 64,
        conditions: ['Type 2 Diabetes', 'Hypertension', 'High Cholesterol'],
        allergies: ['Penicillin'],
        emergencyContact: { name: 'Priya Nair', phone: '+91 98765 00112', relationship: 'Daughter' },
        preferredLanguage: 'en',
        largeTextMode: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: caregiverId,
        name: 'Priya Nair',
        email: 'caregiver@dosemitra.demo',
        phone: '9876500112',
        passwordHash: hashPassword('Caregiver123'),
        role: 'caregiver',
        relationship: 'Daughter',
        preferredLanguage: 'en',
        largeTextMode: false,
        createdAt: new Date().toISOString(),
      },
    ],
    caregiverLinks: [
      {
        id: 'link-demo-1',
        patientId,
        caregiverId,
        caregiverEmail: 'caregiver@dosemitra.demo',
        caregiverName: 'Priya Nair',
        relationship: 'Daughter',
        consentGranted: true,
        missedDoseAlerts: true,
        status: 'active',
        createdAt: new Date().toISOString(),
      },
    ],
    medicines: [
      {
        id: med1,
        userId: patientId,
        name: 'Metformin',
        dosage: '500 mg',
        frequency: 'Twice daily',
        times: ['08:00', '20:00'],
        duration: 'Ongoing (Chronic)',
        instructions: 'Take after meals with a full glass of water',
        category: 'Diabetes',
        startDate: isoDateDaysAgo(60),
        endDate: null,
        quantity: 26,
        totalQuantity: 60,
        refillThreshold: 10,
        reminderEnabled: true,
        isLongTerm: true,
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        createdAt: new Date().toISOString(),
      },
      {
        id: med2,
        userId: patientId,
        name: 'Lisinopril',
        dosage: '10 mg',
        frequency: 'Once daily',
        times: ['08:30'],
        duration: 'Ongoing (Chronic)',
        instructions: 'Take in the morning at the same time each day',
        category: 'Blood Pressure',
        startDate: isoDateDaysAgo(90),
        endDate: null,
        quantity: 18,
        totalQuantity: 30,
        refillThreshold: 7,
        reminderEnabled: true,
        isLongTerm: true,
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        createdAt: new Date().toISOString(),
      },
      {
        id: med3,
        userId: patientId,
        name: 'Atorvastatin',
        dosage: '20 mg',
        frequency: 'Once daily',
        times: ['21:00'],
        duration: 'Ongoing (Chronic)',
        instructions: 'Take at night before sleep, with or without food',
        category: 'Cholesterol',
        startDate: isoDateDaysAgo(45),
        endDate: null,
        quantity: 6,
        totalQuantity: 30,
        refillThreshold: 7,
        reminderEnabled: true,
        isLongTerm: true,
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        createdAt: new Date().toISOString(),
      },
      {
        id: med4,
        userId: patientId,
        name: 'Aspirin',
        dosage: '75 mg',
        frequency: 'Once daily',
        times: ['13:00'],
        duration: 'Ongoing (Chronic)',
        instructions: 'Take after lunch to minimize stomach irritation',
        category: 'Heart Health',
        startDate: isoDateDaysAgo(45),
        endDate: null,
        quantity: 22,
        totalQuantity: 30,
        refillThreshold: 7,
        reminderEnabled: true,
        isLongTerm: true,
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        createdAt: new Date().toISOString(),
      },
    ],
    logs,
    prescriptions: [
      {
        id: 'rx-demo-1',
        userId: patientId,
        title: 'Cardiology & Diabetes Follow-up Rx',
        doctorName: 'Dr. Kavitha Subramanian',
        clinicName: 'Metro Heart & Care Clinic',
        issuedDate: isoDateDaysAgo(14),
        fileName: 'follow-up-rx-sample.txt',
        originalName: 'Follow-up_Prescription_Sample.txt',
        mimeType: 'text/plain',
        fileSize: 312,
        extractedText: 'Dr. Kavitha Subramanian\nRx:\n1. Metformin 500 mg - Twice daily after meals - Ongoing\n2. Lisinopril 10 mg - Once daily morning - Ongoing\n3. Atorvastatin 20 mg - Once daily night - 90 days\n4. Aspirin 75 mg - Once daily after lunch - Ongoing',
        medicines: [
          { name: 'Metformin', dosage: '500 mg', frequency: 'Twice daily', duration: 'Ongoing', instructions: 'After meals' },
          { name: 'Lisinopril', dosage: '10 mg', frequency: 'Once daily', duration: 'Ongoing', instructions: 'Morning' },
          { name: 'Atorvastatin', dosage: '20 mg', frequency: 'Once daily', duration: '90 days', instructions: 'At night' },
          { name: 'Aspirin', dosage: '75 mg', frequency: 'Once daily', duration: 'Ongoing', instructions: 'After lunch' },
        ],
        confirmed: true,
        analysis: {
          generatedAt: new Date().toISOString(),
          riskLevel: 'Low',
          summary: 'This prescription lists 4 chronic maintenance medications commonly used together for blood sugar, blood pressure, cholesterol, and cardiovascular support. No high-risk duplicate medications were detected.',
          duplicates: [],
          interactions: [],
          missingInfo: [],
          dosageWarnings: [],
          recommendations: [
            'Confirm with your doctor or pharmacist before adding any over-the-counter pain relievers such as ibuprofen.',
            'Keep all scheduled follow-up blood tests for kidney function, blood sugar, and cholesterol.',
          ],
          disclaimer: 'AI-assisted educational analysis only. Do not alter, start, or stop medications without consulting your prescribing doctor or pharmacist.',
        },
        createdAt: new Date().toISOString(),
      },
    ],
    notifications: [
      {
        id: 'notif-seed-1',
        userId: patientId,
        type: 'refill',
        title: 'Low stock: Atorvastatin 20 mg',
        message: 'Only 6 tablets remaining. Consider scheduling a refill soon.',
        read: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'notif-seed-2',
        userId: caregiverId,
        type: 'missed_dose',
        title: 'Missed dose alert: Ramesh Nair',
        message: 'Atorvastatin 20 mg (21:00) was marked missed 3 days ago.',
        read: false,
        createdAt: isoTimeOnDay(3, '21:30'),
      },
    ],
  };
}

let memoryStore = null;

export function getStore() {
  if (memoryStore) return memoryStore;
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      memoryStore = JSON.parse(raw);
      return memoryStore;
    } catch {
      memoryStore = buildSeedStore();
      saveStore();
      return memoryStore;
    }
  }
  memoryStore = buildSeedStore();
  saveStore();
  return memoryStore;
}

export function saveStore() {
  if (!memoryStore) return;
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(memoryStore, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

export function canAccessPatientData(requestUser, targetPatientId) {
  if (requestUser.id === targetPatientId) return true;
  if (requestUser.role !== 'caregiver') return false;
  const store = getStore();
  return store.caregiverLinks.some(
    (link) =>
      link.patientId === targetPatientId &&
      link.caregiverId === requestUser.id &&
      link.consentGranted === true &&
      link.status === 'active'
  );
}
