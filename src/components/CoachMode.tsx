import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Send,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { COACH_SCENARIOS } from '../data/bhashasetuData';
import { useAudioLevel } from '../hooks/useAudioLevel';
import { callGeminiCoach } from '../services/geminiService';
import { getVoiceAdapter } from '../services/voiceAdapter';
import { useAppStore } from '../store/useAppStore';
import type { CefrLevel, CoachScenario } from '../types/bhashasetu';
import {
  type FluencyTip,
  type SudharCard,
} from '../utils/grammarCoach';
import { sfx } from '../utils/sound';
import { speakEnglish } from '../utils/speech';
import { MicStatusButton, type MicButtonState } from './MicStatusButton';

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

export const CoachMode: React.FC<CoachModeProps> = ({ cefrLevel, onExit }) => {
  const {
    currentCefrLevel,
    showEnglishGloss,
    earnGameReward,
    recordTutorTurn,
    addMistakeBankItem,
  } = useAppStore();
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
  const [interimText, setInterimText] = useState('');
  const [loading, setLoading] = useState(false);
  const [micState, setMicState] = useState<MicButtonState>('idle');
  const [micError, setMicError] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [transportLabel, setTransportLabel] = useState('Local Mic/Text Mode');
  const stopMicRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const voice = getVoiceAdapter();
  const audioLevel = useAudioLevel();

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
    setInterimText('');
    const userTurn: CoachTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: userText,
    };
    setMessages((prev) => [...prev, userTurn]);
    setLoading(true);
    setMicState('processing');

    try {
      const result = await callGeminiCoach({
        userMessage: userText,
        cefrLevel: activeLevel,
        scenario: scenario.titleEn,
        history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
      });

      setFallbackNotice(result.fallbackNotice || null);

      const coachTurn: CoachTurn = {
        id: `c-${Date.now()}`,
        role: 'coach',
        text: result.reply,
        textHi: result.replyHi,
        sudhar: result.sudhar,
        fluencyTip: result.fluencyTip,
      };

      setMessages((prev) => [...prev, coachTurn]);
      setMicState('speaking');
      voice.speak(result.reply, {
        slow: activeLevel === 'A1',
        onEnd: () => setMicState('idle'),
        onError: () => setMicState('idle'),
      });

      recordTutorTurn({
        id: `turn-coach-${Date.now()}`,
        sessionId: `coach-${scenario.id}`,
        userTranscript: userText,
        aiReply: result.reply,
        hindiCorrection: result.sudhar?.explanationHi,
        targetRuleUsed: !result.sudhar?.hasCorrection,
        mistakeTag: result.mistake_tag || 'none',
        createdAt: Date.now(),
      });

      if (result.mistake_tag && result.mistake_tag !== 'none') {
        addMistakeBankItem({
          id: `coach-mode-mb-${Date.now()}`,
          conceptTag: result.mistake_tag,
          prompt: userText,
          expectedAnswer: result.sudhar.corrected,
          userAnswer: userText,
          explanationHi: result.sudhar.explanationHi,
        });
      }

      earnGameReward(10, 2);
      if (result.sudhar?.hasCorrection) {
        sfx.tap();
      } else {
        sfx.correct();
      }
    } finally {
      setLoading(false);
    }
  };

  const stopListening = () => {
    stopMicRef.current?.();
    stopMicRef.current = null;
    audioLevel.stop();
    setInterimText('');
    setMicState('idle');
  };

  const handleMicToggle = () => {
    if (micState === 'listening') {
      stopListening();
      return;
    }
    if (!voice.isRecognitionSupported()) {
      setMicError('माइक इस ब्राउज़र में उपलब्ध नहीं है — कृपया नीचे टाइप करें।');
      setMicState('error');
      return;
    }

    setMicError(null);
    setMicState('listening');

    stopMicRef.current = voice.startListening(
      (transcript) => {
        audioLevel.stop();
        setInterimText('');
        setInput(transcript);
        handleSend(transcript);
      },
      (err) => {
        audioLevel.stop();
        setInterimText('');
        setMicError(err);
        setMicState('error');
      },
      () => {
        audioLevel.stop();
        setInterimText('');
        setMicState((prev) => (prev === 'listening' ? 'idle' : prev));
      },
      (interim) => {
        setInterimText(interim);
      }
    );

    const isMobile =
      typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) {
      void audioLevel.start();
    }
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
        {fallbackNotice && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 px-3.5 py-2 text-xs font-bold text-amber-800">
            {fallbackNotice}
          </div>
        )}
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
                {m.sudhar && m.sudhar.hasCorrection && (
                  <div className="mt-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-3.5 space-y-1.5 text-left">
                    <div className="text-xs font-black uppercase text-amber-800 flex items-center gap-1.5">
                      <Wand2 className="w-3.5 h-3.5" /> सुधार (Sudhar / Correction)
                    </div>
                    {m.sudhar.original && (
                      <p className="text-xs font-bold text-rose-700">
                        ❌ आपका वाक्य: {m.sudhar.original}
                      </p>
                    )}
                    <p className="text-xs font-extrabold text-emerald-700">
                      ✅ सही वाक्य: {m.sudhar.corrected}
                    </p>
                    <p className="text-xs font-semibold text-slate-700">
                      {m.sudhar.explanationHi}
                    </p>
                    {m.sudhar.indianEnglishAlt &&
                      m.sudhar.indianEnglishAlt !== m.sudhar.corrected && (
                        <p className="text-xs font-bold text-indigo-700">
                          🇮🇳 स्वाभाविक विकल्प: &ldquo;{m.sudhar.indianEnglishAlt}&rdquo;
                        </p>
                      )}
                  </div>
                )}
                {m.sudhar && !m.sudhar.hasCorrection && (
                  <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                    ✅ व्याकरण बिल्कुल सही है!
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
        <div className="max-w-2xl mx-auto space-y-2">
          {interimText && (
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-1.5 text-xs font-bold text-sky-800">
              🎙️ {interimText}
            </div>
          )}
          <div className="flex items-center gap-2">
            <MicStatusButton
              state={micState}
              levels={audioLevel.levels}
              errorMessage={micError || audioLevel.error}
              hasTranscriptActivity={Boolean(interimText)}
              disabled={loading}
              compact
              onToggle={handleMicToggle}
              onFocusFallbackInput={() => inputRef.current?.focus()}
            />
            <input
              ref={inputRef}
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
        </div>
      </footer>
    </div>
  );
};
