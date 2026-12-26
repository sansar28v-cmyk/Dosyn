import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  User,
  ShieldCheck,
  Globe,
  Loader2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';
import { apiFetch } from '../lib/api';
import { BlurText } from '../components/reactbits';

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
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Voice input (Speech-to-Text) & Read-aloud (Text-to-Speech)
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const recognitionRef = useRef(null);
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
      window.DosynTTS?.stop?.();
      window.speechSynthesis?.cancel?.();
    };
  }, []);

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
      // Automatically reset button state roughly after speech duration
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

  const toggleListening = () => {
    setVoiceError('');
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError(
        language === 'ta'
          ? 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. Chrome அல்லது Edge பயன்படுத்தவும்.'
          : 'Voice input is not supported in this browser. Please use Chrome, Edge, or Safari.'
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'ta' ? 'ta-IN' : 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalTranscript = '';

    recognition.onstart = () => {
      setListening(true);
      setVoiceError('');
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interim += transcript;
        }
      }
      setInput((finalTranscript + interim).trim());
    };

    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === 'not-allowed') {
        setVoiceError(
          language === 'ta'
            ? 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதிக்கவும்.'
            : 'Microphone permission denied. Please allow microphone access in your browser.'
        );
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setVoiceError(`Voice error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setListening(false);
      const text = finalTranscript.trim();
      if (text) {
        sendMessage(text);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const switchLanguage = (lang) => {
    stopSpeaking();
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
    }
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

  const sendMessage = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const userMsg = { role: 'user', content: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiFetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: query,
          language,
          conversationHistory: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.content,
          disclaimer: res.disclaimer,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: err.message || 'Unable to reach AI assistant right now.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hc-page flex flex-col min-h-[calc(100vh-4rem)] lg:min-h-screen">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles size={22} className="text-emerald-600" />
            <BlurText text="AI Medicine Assistant" />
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
      <div className="hc-card flex-1 flex flex-col p-0 overflow-hidden min-h-[420px]">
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
            <div className="flex items-center gap-3 text-slate-500 text-sm">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Loader2 size={15} className="animate-spin" />
              </div>
              <span>{language === 'ta' ? 'தகவல் தயாராகிறது…' : 'Preparing educational summary…'}</span>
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

        {/* Live Listening Indicator */}
        {listening && (
          <div className="px-4 py-2 bg-red-50 border-t border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              {language === 'ta'
                ? 'குரல் கேட்கிறது… இப்போது பேசுங்கள்'
                : 'Listening… speak your question now'}
            </span>
            <button
              type="button"
              onClick={toggleListening}
              className="underline cursor-pointer"
            >
              {language === 'ta' ? 'நிறுத்து' : 'Stop'}
            </button>
          </div>
        )}

        {/* Input + Voice Button */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3 sm:p-4 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <button
            type="button"
            onClick={toggleListening}
            disabled={loading}
            aria-label={listening ? 'Stop voice recording' : 'Start voice message'}
            title={listening ? 'Stop recording' : 'Ask with voice'}
            className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 border transition-all cursor-pointer disabled:opacity-50 ${
              listening
                ? 'bg-red-600 border-red-600 text-white animate-pulse'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <input
            type="text"
            className="hc-input flex-1 min-w-0"
            onFocus={() => setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 200)}
            placeholder={
              listening
                ? (language === 'ta' ? 'கேட்கிறது…' : 'Listening…')
                : language === 'ta'
                ? 'மருந்துப் பெயர் அல்லது கேள்வியை தட்டச்சு செய்க…'
                : 'Type or tap mic to ask about any medicine…'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />

          <button type="submit" disabled={loading || !input.trim()} className="hc-btn-primary h-11 px-3.5 sm:px-4 shrink-0">
            <Send size={16} />
            <span className="hidden sm:inline">{language === 'ta' ? 'அனுப்பு' : 'Send'}</span>
          </button>
        </form>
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
