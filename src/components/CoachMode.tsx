import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { COACH_SCENARIOS } from '../data/bhashasetuData';
import { useAppStore } from '../store/useAppStore';
import type { CefrLevel, CoachScenario } from '../types/bhashasetu';
import { sfx } from '../utils/sound';
import {
  isSpeechRecognitionSupported,
  speakEnglish,
  startEnglishRecognition,
} from '../utils/speech';

interface SudharCard {
  hasCorrection: boolean;
  original: string;
  corrected: string;
  explanationHi: string;
  indianEnglishAlt: string;
}

interface FluencyTip {
  category: string;
  tipHi: string;
  tipEn: string;
}

interface CoachTurn {
  id: string;
  role: 'coach' | 'user';
  text: string;
  textHi?: string;
  sudhar?: SudharCard;
  fluencyTip?: FluencyTip;
}

interface CoachModeProps {
  cefrLevel?: CefrLevel;
  onExit: () => void;
}

function localCoachEval(
  userMessage: string,
  cefrLevel: CefrLevel,
  scenarioTitle: string
) {
  const trimmed = userMessage.trim();
  const lower = trimmed.toLowerCase();
  let corrected = trimmed;
  let explanationHi =
    'आपका वाक्य स्पष्ट है! नीचे दिए गए विकल्प से यह और भी स्वाभाविक लगेगा।';
  let indianEnglishAlt = trimmed;
  let hasCorrection = false;
  let category = 'Fluency';
  let tipHi = 'बोलते समय शब्दों को जोड़कर स्वाभाविक लय में बोलें।';
  let tipEn = 'Keep a steady, natural pace when speaking.';

  if (/\bdiscuss about\b/i.test(lower)) {
    corrected = trimmed.replace(/\bdiscuss about\b/gi, 'discuss');
    explanationHi = '"Discuss" के साथ "about" नहीं लगता — सीधे "discuss + topic" बोलें।';
    indianEnglishAlt = 'Let us talk about this topic.';
    hasCorrection = true;
    category = 'Prepositions';
    tipHi = '"Discuss" के बाद किसी preposition की ज़रूरत नहीं होती।';
    tipEn = 'Avoid "about" after "discuss".';
  } else if (/\brevert back\b/i.test(lower)) {
    corrected = trimmed.replace(/\brevert back\b/gi, 'reply');
    explanationHi = '"Revert back" की जगह "reply" या "get back to you" अधिक पेशेवर है।';
    indianEnglishAlt = 'I will get back to you soon.';
    hasCorrection = true;
    category = 'Workplace';
    tipHi = 'ईमेल/मीटिंग में "get back to you" का उपयोग करें।';
    tipEn = 'Use "reply" or "get back to you".';
  } else if (/\bi am having\b/i.test(lower)) {
    corrected = trimmed.replace(/\bi am having\b/gi, 'I have');
    explanationHi = 'स्वामित्व या सवाल के लिए "I am having" नहीं, "I have" बोलें।';
    indianEnglishAlt = 'I have a quick question.';
    hasCorrection = true;
    category = 'Tenses';
    tipHi = '"Have" जैसे stative verbs में "-ing" न लगाएं।';
    tipEn = 'Use Simple Present "I have".';
  } else if (trimmed.split(/\s+/).length < 4) {
    corrected = `${trimmed.replace(/[.!?]+$/, '')}, please.`;
    explanationHi = 'छोटे जवाब को पूरा और विनम्र वाक्य बनाकर बोलने का अभ्यास करें।';
    indianEnglishAlt = `Could you please help me with ${trimmed.toLowerCase()}?`;
    hasCorrection = true;
    category = 'Fluency';
    tipHi = 'कम से कम 5–6 शब्दों का पूरा वाक्य बोलने की कोशिश करें।';
    tipEn = 'Expand short phrases into complete polite sentences.';
  }

  return {
    reply: `Great! In "${scenarioTitle}" (Level ${cefrLevel}), that keeps the conversation moving. What would you like to say next?`,
    replyHi: 'बहुत बढ़िया! बातचीत को आगे बढ़ाने के लिए अब आपका अगला वाक्य क्या होगा?',
    sudhar: {
      hasCorrection,
      original: trimmed,
      corrected,
      explanationHi,
      indianEnglishAlt,
    },
    fluencyTip: { category, tipHi, tipEn },
  };
}

export const CoachMode: React.FC<CoachModeProps> = ({ cefrLevel, onExit }) => {
  const { currentCefrLevel, showEnglishGloss, earnGameReward } = useAppStore();
  const activeLevel = cefrLevel ?? currentCefrLevel;

  const [scenario, setScenario] = useState<CoachScenario>(COACH_SCENARIOS[0]);
  const [messages, setMessages] = useState<CoachTurn[]>([
    {
      id: 'init-1',
      role: 'coach',
      text: COACH_SCENARIOS[0].openingEn,
      textHi: COACH_SCENARIOS[0].openingHi,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transportLabel, setTransportLabel] = useState('Local Mic/Text Mode');
  const stopMicRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    fetch('/api/live-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cefrLevel: activeLevel, scenario: scenario.titleEn }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.liveAvailable) setTransportLabel('Gemini Live Ready');
        else setTransportLabel('Browser Mic + Text Coach');
      })
      .catch(() => setTransportLabel('Browser Mic + Text Coach'));
  }, [activeLevel, scenario.titleEn]);

  const handleSelectScenario = (sc: CoachScenario) => {
    sfx.tap();
    setScenario(sc);
    setMessages([
      {
        id: `init-${sc.id}`,
        role: 'coach',
        text: sc.openingEn,
        textHi: sc.openingHi,
      },
    ]);
    speakEnglish(sc.openingEn, activeLevel === 'A1');
  };

  const handleSend = async (textOverride?: string) => {
    const userText = (textOverride ?? input).trim();
    if (!userText || loading) return;

    sfx.tap();
    setInput('');
    const userTurn: CoachTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: userText,
    };
    setMessages((prev) => [...prev, userTurn]);
    setLoading(true);

    try {
      let result;
      try {
        const res = await fetch('/api/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userMessage: userText,
            cefrLevel: activeLevel,
            scenario: scenario.titleEn,
          }),
        });
        if (!res.ok) throw new Error('API unavailable');
        result = await res.json();
      } catch {
        result = localCoachEval(userText, activeLevel, scenario.titleEn);
      }

      const coachTurn: CoachTurn = {
        id: `c-${Date.now()}`,
        role: 'coach',
        text: result.reply,
        textHi: result.replyHi,
        sudhar: result.sudhar,
        fluencyTip: result.fluencyTip,
      };

      setMessages((prev) => [...prev, coachTurn]);
      speakEnglish(result.reply, activeLevel === 'A1');
      earnGameReward(10, 2);
      sfx.correct();
    } finally {
      setLoading(false);
    }
  };

  const handleMic = () => {
    if (!isSpeechRecognitionSupported()) return;
    setIsListening(true);
    stopMicRef.current = startEnglishRecognition(
      (transcript) => {
        setInput(transcript);
        handleSend(transcript);
      },
      () => {},
      () => setIsListening(false)
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b-2 border-slate-200 px-4 py-3.5 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopMicRef.current?.();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-black text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> वापस
          </button>
          <div className="text-center">
            <div className="text-sm font-black text-slate-800 flex items-center justify-center gap-1.5">
              <Bot className="w-4 h-4 text-indigo-600" /> AI गुरु (Coach Mode) • CEFR {activeLevel}
            </div>
            <div className="text-[10px] font-bold text-slate-400">{transportLabel}</div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-black">
            +10 XP / turn
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 space-y-4">
        {/* Scenario Picker */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {COACH_SCENARIOS.map((sc) => {
            const active = sc.id === scenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc)}
                className={`px-3.5 py-2 rounded-2xl border-2 text-left shrink-0 transition cursor-pointer ${
                  active
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-black">{sc.titleHi}</div>
                {showEnglishGloss && (
                  <div className="text-[10px] font-bold opacity-75">{sc.titleEn}</div>
                )}
              </button>
            );
          })}
        </div>

        {/* Conversation Thread */}
        <div className="space-y-4 pb-28">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-3xl p-4 space-y-2 shadow-xs ${
                  m.role === 'user'
                    ? 'bg-sky-500 text-white'
                    : 'bg-white border-2 border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-sm sm:text-base">{m.text}</p>
                  {m.role === 'coach' && (
                    <button
                      type="button"
                      onClick={() => speakEnglish(m.text, activeLevel === 'A1')}
                      className="p-1.5 rounded-lg bg-sky-50 text-sky-600 shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {m.textHi && (
                  <p className="text-xs font-semibold text-slate-500">{m.textHi}</p>
                )}

                {/* Sudhar (Correction) Card */}
                {m.sudhar && (
                  <div className="mt-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-3.5 space-y-1.5 text-left">
                    <div className="text-xs font-black uppercase text-amber-800 flex items-center gap-1.5">
                      <Wand2 className="w-3.5 h-3.5" /> सुधार (Sudhar / Correction)
                    </div>
                    <p className="text-xs font-extrabold text-emerald-700">
                      ✅ बेहतर वाक्य: {m.sudhar.corrected}
                    </p>
                    <p className="text-xs font-semibold text-slate-700">
                      {m.sudhar.explanationHi}
                    </p>
                    <p className="text-xs font-bold text-indigo-700">
                      🇮🇳 स्वाभाविक विकल्प: &ldquo;{m.sudhar.indianEnglishAlt}&rdquo;
                    </p>
                  </div>
                )}

                {/* Fluency Tip */}
                {m.fluencyTip && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs">
                    <span className="font-black text-emerald-700 inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> {m.fluencyTip.category} Tip:
                    </span>{' '}
                    <span className="font-semibold text-slate-700">{m.fluencyTip.tipHi}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs font-bold text-slate-400 px-2">
              AI गुरु जवाब तैयार कर रहे हैं...
            </div>
          )}
        </div>
      </main>

      {/* Bottom Input Bar */}
      <footer className="fixed bottom-0 inset-x-0 bg-white border-t-2 border-slate-200 p-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          {isSpeechRecognitionSupported() && (
            <button
              type="button"
              disabled={isListening || loading}
              onClick={handleMic}
              className={`p-3.5 rounded-2xl btn-3d cursor-pointer shrink-0 ${
                isListening ? 'btn-3d-red animate-pulse' : 'btn-3d-blue'
              }`}
              title="Speak your reply"
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          )}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder="अंग्रेज़ी में जवाब बोलें या लिखें..."
            className="flex-1 p-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-400 focus:outline-none font-bold text-sm text-slate-800"
          />
          <button
            type="button"
            disabled={!input.trim() || loading}
            onClick={() => handleSend()}
            className={`p-3.5 rounded-2xl btn-3d shrink-0 ${
              input.trim() && !loading
                ? 'btn-3d-green cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </footer>
    </div>
  );
};
