import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Sparkles,
  User,
  ShieldCheck,
  Globe,
  Volume2,
  VolumeX,
  Pill,
  Info,
  Clock,
} from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';
import { apiFetch } from '../lib/api';
import { TechHeading, PromptBar, LatticeLoader } from '../components/reactbits';

const STARTER_PROMPTS = {
  en: [
    'What is Metformin generally used for?',
    'What are common side effects of Atorvastatin?',
    'How should I store Lisinopril?',
    'Explain my current Aspirin schedule instructions.',
  ],
  ta: [
    'மெட்ஃபார்மின் (Metformin) எதற்காகப் பயன்படுத்தப்படுகிறது?',
    'அடோர்வாஸ்டாடின் (Atorvastatin) பக்க விளைவுகள் என்ன?',
    'லிசினோப்ரில் (Lisinopril) மருந்தை எப்படிச் சேமிப்பது?',
    'ஆஸ்பிரின் (Aspirin) எடுக்கும் வழிமுறைகளை விளக்கவும்.',
  ],
};

const DOSYN_MODELS = [
  { key: 'dosyn-ai', name: 'Dosyn AI', tag: 'Medication Q&A' },
  { key: 'dosyn-simple', name: 'Plain Language', tag: 'Easy to read' },
];

const DOSYN_EFFORTS = {
  en: ['Brief', 'Balanced', 'Detailed'],
  ta: ['சுருக்கம்', 'சமநிலை', 'விரிவானது'],
};

const DOSYN_COMMANDS = {
  en: [
    { key: 'explain', name: '/explain', description: 'Plain-language overview of a medicine', insert: 'Explain what this medicine is generally used for: ' },
    { key: 'sideeffects', name: '/sideeffects', description: 'Common side effects & precautions', insert: 'What are the common side effects and precautions for ' },
    { key: 'storage', name: '/storage', description: 'How to store a medicine safely', insert: 'How should I store ' },
    { key: 'schedule', name: '/schedule', description: 'Clarify dosing schedule instructions', insert: 'Explain the general schedule instructions for ' },
    { key: 'interactions', name: '/interactions', description: 'Things to avoid with a medicine', insert: 'What foods or medicines should generally be discussed with a doctor when taking ' },
  ],
  ta: [
    { key: 'explain', name: '/explain', description: 'மருந்தின் பொதுப் பயன்பாடு', insert: 'இந்த மருந்தின் பொதுப் பயன்பாட்டை விளக்கவும்: ' },
    { key: 'sideeffects', name: '/sideeffects', description: 'பொதுவான பக்க விளைவுகள்', insert: 'இந்த மருந்தின் பொதுவான பக்க விளைவுகள் என்ன: ' },
    { key: 'storage', name: '/storage', description: 'பாதுகாப்பாகச் சேமிக்கும் முறை', insert: 'இந்த மருந்தை எப்படிச் சேமிப்பது: ' },
    { key: 'schedule', name: '/schedule', description: 'மருந்து எடுக்கும் வழிமுறைகள்', insert: 'இந்த மருந்து எடுக்கும் நேர வழிமுறைகளை விளக்கவும்: ' },
  ],
};

function stripMarkdown(text = '') {
  return String(text).replace(/\*\*/g, '').replace(/\*/g, '').replace(/•/g, '').trim();
}

function renderFormattedText(text = '') {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={j} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return <em key={j} className="text-slate-500 text-xs">{part.slice(1, -1)}</em>;
          }
          return <span key={j}>{part}</span>;
        })}
      </p>
    );
  });
}

const Assistant = () => {
  const { user, medicines } = useMedicine();
  const [language, setLanguage] = useState(user?.preferredLanguage === 'ta' ? 'ta' : 'en');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        language === 'ta'
          ? 'வணக்கம்! நான் **Dosyn AI** மருத்துவக் கல்வி உதவியாளர். உங்கள் மருந்துகளின் பயன்பாடு, பொதுவான பக்க விளைவுகள், முன்னெச்சரிக்கைகள் மற்றும் சேமிப்பு முறைகள் பற்றி எளிமையாகக் கேட்கலாம்.'
          : 'Hello! I am **Dosyn AI**, your educational medication assistant. Ask me about the general purpose, common side effects, precautions, storage, or existing instructions for any medicine in plain language.',
      disclaimer:
        language === 'ta'
          ? 'AI பொதுக் கல்வித் தகவல் மட்டுமே — மருத்துவ ஆலோசனை அல்ல.'
          : 'AI-generated educational information — not personalized medical advice.',
    },
  ]);
  const [loading, setLoading] = useState(false);

  // Voice input (Speech-to-Text) & Read-aloud (Text-to-Speech)
  const [voiceError, setVoiceError] = useState('');
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const recognitionRef = useRef(null);
  const abortControllerRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Keep latest message & input bar visible whenever the mobile keyboard opens/resizes
  useEffect(() => {
    const scrollOnResize = () => {
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 80);
    };
    window.visualViewport?.addEventListener('resize', scrollOnResize);
    return () => window.visualViewport?.removeEventListener('resize', scrollOnResize);
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      abortControllerRef.current?.abort?.();
      window.DosynTTS?.stop?.();
      window.speechSynthesis?.cancel?.();
    };
  }, []);

  const sources = useMemo(() => {
    const medSources = medicines.slice(0, 6).map((med) => ({
      key: `med-${med.id}`,
      name: med.name,
      description: [med.dosage, med.timing || med.frequency].filter(Boolean).join(' • ') || 'Active medicine',
      icon: <Pill size={15} />,
      insert: `${med.name}`,
    }));

    const quickSources =
      language === 'ta'
        ? [
            {
              key: 'side-effects',
              name: 'பக்க விளைவுகள்',
              description: 'பொதுவான முன்னெச்சரிக்கைகள்',
              icon: <Info size={15} />,
              insert: 'பக்க விளைவுகள் மற்றும் முன்னெச்சரிக்கைகள்: ',
            },
            {
              key: 'schedule-help',
              name: 'மருந்து நேரம்',
              description: 'அட்டவணை வழிகாட்டி',
              icon: <Clock size={15} />,
              insert: 'என் மருந்து அட்டவணை பற்றி விளக்கவும்: ',
            },
          ]
        : [
            {
              key: 'side-effects',
              name: 'Side effects',
              description: 'Common effects & precautions',
              icon: <Info size={15} />,
              insert: 'Common side effects of ',
            },
            {
              key: 'schedule-help',
              name: 'My schedule',
              description: 'Active dosing instructions',
              icon: <Clock size={15} />,
              insert: 'Explain my current schedule instructions for ',
            },
          ];

    return [...medSources, ...quickSources];
  }, [medicines, language]);

  const stopSpeaking = () => {
    window.DosynTTS?.stop?.();
    window.speechSynthesis?.cancel?.();
    setSpeakingIdx(null);
  };

  const toggleSpeak = (text, idx) => {
    if (speakingIdx === idx) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    const clean = stripMarkdown(text);

    // Use native Android TextToSpeech bridge inside the APK (guaranteed loud & reliable!)
    if (window.DosynTTS?.speak) {
      setSpeakingIdx(idx);
      window.DosynTTS.speak(clean, language);
      const approxMs = Math.min(30000, Math.max(2500, clean.length * 68));
      setTimeout(() => setSpeakingIdx((curr) => (curr === idx ? null : curr)), approxMs);
      return;
    }

    if (!('speechSynthesis' in window)) {
      setVoiceError('Text-to-speech is not supported in this browser.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = language === 'ta' ? 'ta-IN' : 'en-IN';
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingIdx(null);
    utterance.onerror = () => setSpeakingIdx(null);
    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utterance);
  };

  const handleDictate = () =>
    new Promise((resolve) => {
      setVoiceError('');
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setVoiceError(
          language === 'ta'
            ? 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. Chrome அல்லது Edge பயன்படுத்தவும்.'
            : 'Voice input is not supported in this browser. Please use Chrome, Edge, or Safari.'
        );
        resolve('');
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.lang = language === 'ta' ? 'ta-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.continuous = false;

      let finalTranscript = '';

      recognition.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
          setVoiceError(
            language === 'ta'
              ? 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதிக்கவும்.'
              : 'Microphone permission denied. Please allow microphone access in your browser.'
          );
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setVoiceError(`Voice error: ${event.error}`);
        }
        resolve('');
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        resolve(finalTranscript.trim());
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        resolve('');
      }
    });

  const handleDictateStop = () => {
    recognitionRef.current?.stop?.();
  };

  const switchLanguage = (lang) => {
    stopSpeaking();
    recognitionRef.current?.stop?.();
    abortControllerRef.current?.abort?.();
    setVoiceError('');
    setLanguage(lang);
    setMessages([
      {
        role: 'assistant',
        content:
          lang === 'ta'
            ? 'மொழி **தமிழ்** ஆக மாற்றப்பட்டது. உங்கள் மருந்துகள் பற்றி தட்டச்சு செய்யவோ அல்லது குரல் மூலம் கேட்கவோ செய்யலாம்.'
            : 'Switched to **English**. Type or tap the microphone to ask any general question about your medications.',
        disclaimer:
          lang === 'ta'
            ? 'AI பொதுக் கல்வித் தகவல் மட்டுமே — மருத்துவ ஆலோசனை அல்ல.'
            : 'AI-generated educational information — not personalized medical advice.',
      },
    ]);
  };

  const sendMessage = async (textOverride, meta) => {
    const query = (textOverride ?? '').trim();
    if (!query || loading) return;

    const userMsg = { role: 'user', content: query };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const startedAt = performance.now();

    // Include gentle style hint only when user picks a specific mode/depth
    const effortHint = meta?.effort;
    const styleNote =
      effortHint && !['Balanced', 'சமநிலை'].includes(effortHint)
        ? ` (Please keep the explanation ${effortHint.toLowerCase()}.)`
        : meta?.model?.key === 'dosyn-simple'
        ? ' (Explain in very simple plain language.)'
        : '';

    try {
      const res = await apiFetch('/api/chat', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({
          message: `${query}${styleNote}`,
          language,
          conversationHistory: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const elapsed = Math.max(0.1, (performance.now() - startedAt) / 1000);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.content,
          disclaimer: res.disclaimer,
          status: 'done',
          elapsed,
        },
      ]);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      const elapsed = Math.max(0.1, (performance.now() - startedAt) / 1000);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: err.message || 'Unable to reach AI assistant right now.',
          status: 'error',
          elapsed,
        },
      ]);
    } finally {
      abortControllerRef.current = null;
      setLoading(false);
    }
  };

  const handleStop = () => {
    abortControllerRef.current?.abort?.();
    abortControllerRef.current = null;
    setLoading(false);
  };

  return (
    <div className="hc-page flex flex-col min-h-[calc(100vh-4rem)] lg:min-h-screen">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-2 min-w-0">
            <Sparkles size={22} className="text-emerald-600 shrink-0" />
            <TechHeading text="AI Medicine Assistant" size={26} height={40} />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Type or use voice messages in English & Tamil
          </p>
        </div>

        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
          <Globe size={15} className="text-slate-500 ml-2 mr-1" />
          <button
            onClick={() => switchLanguage('en')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              language === 'en' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            English
          </button>
          <button
            onClick={() => switchLanguage('ta')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              language === 'ta' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            தமிழ்
          </button>
        </div>
      </header>

      {/* Medical Safety Banner */}
      <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
        <ShieldCheck size={16} className="text-emerald-700 shrink-0 mt-0.5" />
        <span>
          {language === 'ta'
            ? 'இது பொது மருத்துவக் கல்வித் தகவல் மட்டுமே. Dosyn AI மருந்துகளைப் பரிந்துரைக்காது அல்லது அளவை மாற்றாது. எந்த மாற்றத்திற்கும் மருத்துவர் அல்லது மருந்தாளரை அணுகவும்.'
            : 'General educational information only. Dosyn AI never prescribes medicines, diagnoses conditions, or alters dosages. Always consult your doctor or pharmacist for personal medical advice.'}
        </span>
      </div>

      {voiceError && (
        <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          {voiceError}
        </div>
      )}

      {/* Chat Card */}
      <div className="hc-card flex-1 flex flex-col p-0 overflow-visible min-h-[420px]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {msg.role === 'user' ? <User size={15} /> : <Sparkles size={15} />}
              </div>
              <div className="max-w-[85%] min-w-0 space-y-1">
                {msg.role === 'assistant' && msg.status && (
                  <div className="px-1 pb-0.5">
                    <LatticeLoader
                      status={msg.status}
                      elapsed={msg.elapsed}
                      label={language === 'ta' ? 'தயாராகிறது' : 'Thinking'}
                      doneLabel={language === 'ta' ? 'முடிந்தது' : 'Done in'}
                      errorLabel={language === 'ta' ? 'தோல்வி' : 'Failed after'}
                      pattern="orbit"
                      grid={3}
                      shape="round"
                      color="#64748b"
                      doneColor="#059669"
                      errorColor="#ef4444"
                      cellSize={4}
                      gap={2}
                      fontSize={12}
                      showTimer
                    />
                  </div>
                )}
                <div
                  className={`p-3 sm:p-3.5 rounded-2xl text-sm leading-relaxed break-words ${
                    msg.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-tr-sm'
                      : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-sm'
                  }`}
                >
                  {msg.role === 'user' ? msg.content : renderFormattedText(msg.content)}
                </div>

                {msg.role === 'assistant' && (
                  <div className="flex items-center justify-between gap-2 px-1">
                    <span className="text-[11px] text-slate-400">{msg.disclaimer || ''}</span>
                    <button
                      type="button"
                      onClick={() => toggleSpeak(msg.content, i)}
                      className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                        speakingIdx === i
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'text-slate-500 hover:text-emerald-700 hover:bg-slate-100'
                      }`}
                      title={speakingIdx === i ? 'Stop reading' : 'Read aloud'}
                    >
                      {speakingIdx === i ? <VolumeX size={13} /> : <Volume2 size={13} />}
                      <span>{speakingIdx === i ? (language === 'ta' ? 'நிறுத்து' : 'Stop') : (language === 'ta' ? 'கேள்' : 'Listen')}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Sparkles size={15} />
              </div>
              <div className="px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-emerald-50/70 border border-emerald-200/80">
                <LatticeLoader
                  status="working"
                  label={language === 'ta' ? 'தயாராகிறது' : 'Thinking'}
                  doneLabel={language === 'ta' ? 'முடிந்தது' : 'Done in'}
                  errorLabel={language === 'ta' ? 'தோல்வி' : 'Failed after'}
                  pattern="orbit"
                  grid={3}
                  shape="round"
                  color="#059669"
                  doneColor="#059669"
                  errorColor="#ef4444"
                  cellSize={5}
                  gap={2}
                  fontSize={13}
                  step={90}
                  idleOpacity={0.2}
                  glow
                  glowColor="#10b981"
                  showTimer
                />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Starter Prompts */}
        <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/70 flex gap-2 overflow-x-auto custom-scrollbar">
          {STARTER_PROMPTS[language].map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => sendMessage(prompt)}
              className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-emerald-400 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* React Bits PromptBar tailored for Dosyn */}
        <div className="p-3 sm:p-4 border-t border-slate-200/80 bg-slate-50/60 rounded-b-2xl">
          <PromptBar
            placeholder={
              language === 'ta'
                ? 'மருந்துப் பெயர் அல்லது கேள்வியை தட்டச்சு செய்க… (@ மருந்துகள், / கட்டளைகள்)'
                : 'Ask about any medicine… (type @ for your medicines, / for shortcuts)'
            }
            sources={sources}
            commands={DOSYN_COMMANDS[language]}
            models={DOSYN_MODELS}
            efforts={DOSYN_EFFORTS[language]}
            defaultEffort={language === 'ta' ? 'சமநிலை' : 'Balanced'}
            busy={loading}
            onSend={sendMessage}
            onStop={handleStop}
            onDictate={handleDictate}
            onDictateStop={handleDictateStop}
            background="#ffffff"
            color="#0f172a"
            menuBackground="#ffffff"
            sparkColor="#059669"
            sparkBoost={1}
            width={1600}
            radius={20}
            maxRows={4}
            morphDuration={240}
            squash={0.12}
            tilt={8}
            pressScale={0.96}
          />
        </div>
      </div>

      {medicines.length > 0 && (
        <p className="text-xs text-slate-500 mt-3">
          Context-aware of your {medicines.length} active scheduled medication{medicines.length === 1 ? '' : 's'} (read-only reference).
        </p>
      )}
    </div>
  );
};

export default Assistant;
