<div align="center">

<img src="public/dosyn-logo.png" alt="Dosyn Logo" width="120" />

# Dosyn

**AI-Powered Medication Management Platform**

Smart medication reminders, digital prescription analysis, bilingual voice AI guidance, caregiver monitoring, and adherence analytics — designed with calm, accessible healthcare UX for web and Android.

<p>
  <a href="https://github.com/sansar28v-cmyk/Dosyn/raw/main/releases/Dosyn.apk">
    <img src="https://img.shields.io/badge/Download_APK-Android_v1.0_(4.9_MB)-059669?style=for-the-badge&logo=android&logoColor=white" alt="Download Android APK" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/Capacitor-Android-119EFF?style=flat-square&logo=capacitor&logoColor=white" alt="Capacitor Android" />
  <img src="https://img.shields.io/badge/AI-OpenRouter_%2F_OpenAI-10B981?style=flat-square" alt="OpenRouter AI" />
</p>

</div>

---

## 📱 Download Android App

<div align="center">
  <img src="public/dosyn-app-icon.jpg" alt="Dosyn App Icon" width="96" style="border-radius: 20px;" />
</div>

| Platform | Package | Size | Download |
| :--- | :--- | :--- | :--- |
| **Android (APK)** | `Dosyn.apk` (Debug Signed) | **4.9 MB** (5.14 MB decimal) | [**Download Dosyn.apk**](https://github.com/sansar28v-cmyk/Dosyn/raw/main/releases/Dosyn.apk) |

> **Installation Note:** On Android, if prompted *"For your security, your phone isn't allowed to install unknown apps"*, tap **Settings → Allow from this source** and continue installing.

---

## ✨ Key Features

### 1. Smart Medication Reminders
- Create, edit, and delete medication schedules with custom dosages, frequencies, durations, and meal instructions.
- Multiple daily reminder times with mute/enable controls.
- Daily timeline view and 7-day weekly adherence matrix.
- Mark doses as **Taken**, **Skipped**, or **Missed** with automatic stock decrement and low-stock refill alerts.

### 2. Digital Prescriptions & AI Safety Analysis
- Drag-and-drop upload for **PDF, JPG, PNG, and TXT** prescriptions (up to 10 MB, validated server-side with MIME, extension, and file-signature checks).
- OCR extraction powered by **OpenRouter / OpenAI Vision** (with local parser fallback) into editable structured medication rows.
- Review and confirm extracted records before saving, or add them directly to reminders in one click.
- **AI Prescription Analysis** checks for:
  - Duplicate medications
  - Possible drug-drug interactions (with severity flags)
  - Missing or unclear dosage/frequency/duration details
  - Unusual dosage verification notes
- Search and filter prescription history (`All`, `Confirmed`, `Needs Review`).

### 3. Bilingual AI Medicine Assistant (Text + Voice)
- Ask natural-language questions about medicine purpose, common side effects, precautions, storage, and existing schedule instructions.
- Seamless **English & Tamil (தமிழ்)** language toggle.
- **Voice message input** (Web Speech API) tuned to `en-IN` and `ta-IN` with live listening indicator.
- **Read-aloud audio playback** (`speechSynthesis`) so elderly patients can listen to replies effortlessly.
- Clear educational disclaimers on every AI response.

### 4. Elderly & Caregiver Management
- Simplified healthcare interface with **A+ Easy-Read Large Text Mode** and iPhone SE–optimized mobile layout.
- Patient-controlled **explicit consent** before sharing medication schedules with caregivers.
- Dedicated **Caregiver Monitoring Portal** with patient adherence summaries, active schedules, emergency contacts, and missed-dose alerts.

### 5. Health Analytics & Reports
- Real-time daily completion %, overall adherence %, streak counter, and missed/skipped dose statistics.
- Interactive 7-day adherence trend and monthly stacked outcome charts (`Recharts`).
- Per-medication adherence breakdown table and downloadable text report export (`Dosyn_Report_YYYY-MM-DD.txt`).

### 6. Interactive Sign-In Experience
- Full-screen live WebGL2 **`<Iridescence />`** animated background (adapted from React Bits) tuned to soft emerald and mint tones.
- Continuous fluid motion with responsive touch/mouse drag trails and tap swirls, optimized for smooth mobile performance.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 7, Tailwind CSS v4, Framer Motion, Recharts, Lucide React, React Router v7
- **Backend:** Node.js, Express 5, Multer (secure file uploads), `scrypt` password hashing, HMAC-signed session tokens
- **AI:** OpenRouter (`openai/gpt-4o-mini` compatible) / OpenAI SDK + curated bilingual local medication knowledge base
- **Mobile:** Capacitor 8 (Android) with custom adaptive launcher icons and system-bar inset handling

---

## 🚀 Quick Start (Local Development)

### 1. Clone the repository
```bash
git clone https://github.com/sansar28v-cmyk/Dosyn.git
cd Dosyn
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and add your API key (never commit `.env`):
```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_MODEL=openai/gpt-4o-mini
PORT=5000
```

### 4. Run backend & frontend
```bash
# Terminal 1 – API Server (port 5000)
npm start

# Terminal 2 – Vite Dev Server (port 5173)
npm run dev
```

### 5. Build Android APK
```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```
The compiled APK will be output to `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## 📂 Project Structure

```text
Dosyn/
├── android/                  # Capacitor Android project & launcher icons
├── public/
│   ├── dosyn-logo.png        # Transparent Dosyn brand logo
│   └── dosyn-app-icon.jpg    # Square dark app icon
├── releases/
│   └── Dosyn.apk             # Ready-to-install Android APK
├── server/
│   ├── auth.js               # scrypt hashing & HMAC token auth
│   ├── medicalKnowledge.js   # Curated EN/TA database, parser & interaction checks
│   └── store.js              # Relational JSON store & consent access control
├── server.js                 # Express 5 API server
├── src/
│   ├── components/
│   │   ├── Navigation.jsx    # Collapsible desktop sidebar & mobile bottom nav
│   │   └── reactbits/        # Iridescence, BlurText, CountUp, SpotlightCard, etc.
│   ├── context/
│   │   └── MedicineContext.jsx
│   ├── lib/
│   │   └── api.js
│   └── pages/                # Home, Reminder, AddMedicine, Prescriptions, Assistant, Caregivers, History, Profile, Login, Signup
└── vite.config.js
```

---

## 🛡️ Medical Safety & Privacy

Dosyn is a **medication management and educational assistance platform**, not a replacement for professional medical care.

- AI never prescribes medicines, diagnoses conditions, or modifies prescribed dosages.
- AI never instructs users to start or stop medication.
- Potential drug interactions and duplicate medications are flagged for **doctor or pharmacist verification**.
- Explicit patient consent is required before any caregiver can view medication schedules or adherence data.
- Uploaded prescriptions are validated and served only to authorized owners or consented caregivers.

---

<div align="center">
  Made with care for safer medication adherence • <strong>Dosyn</strong>
</div>
