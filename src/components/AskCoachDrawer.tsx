import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Send,
  Sparkles,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { useAudioLevel } from '../hooks/useAudioLevel';
import { callGeminiCoach } from '../services/geminiService';
import { getVoiceAdapter } from '../services/voiceAdapter';
import { useAppStore } from '../store/useAppStore';
import { type SudharCard } from '../utils/grammarCoach';
import { sfx } from '../utils/sound';
import { MicStatusButton, type MicButtonState } from './MicStatusButton';

interface DrawerMessage {
  id: string;
  role: 'coach' | 'user';
  text: string;
  sudhar?: SudharCard;
}

export const AskCoachDrawer: React.FC = () => {
  const {
    currentCefrLevel,
    userName,
    recordTutorTurn,
    addMistakeBankItem,
    earnGameReward,
  } = useAppStore();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [interimText, setInterimText] = useState('');
  const [loading, setLoading] = useState(false);
  const [micState, setMicState] = useState<MicButtonState>('idle');
  const [micError, setMicError] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<DrawerMessage[]>([
    {
      id: 'welcome-247',
      role: 'coach',
      text: `Hi ${userName || 'Radhe'}! I'm your 24/7 English Coach (Level ${currentCefrLevel}). Speak or type in English or Hinglish anytime!`,
    },
  ]);

  const stopMicRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const voice = getVoiceAdapter();
  const audioLevel = useAudioLevel();

  const handleSend = async (override?: string) => {
    const userText = (override ?? input).trim();
    if (!userText || loading) return;

    sfx.tap();
    setInput('');
    setInterimText('');
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: userText },
    ]);
    setLoading(true);
    setMicState('processing');

    const result = await callGeminiCoach({
      userMessage: userText,
      cefrLevel: currentCefrLevel,
      scenario: '24/7 Spontaneous Practice',
      history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
    });

    setFallbackNotice(result.fallbackNotice || null);
    const aiReply = result.reply;
    const sudhar = result.sudhar;

    const coachMsg: DrawerMessage = {
      id: `c-${Date.now()}`,
      role: 'coach',
      text: aiReply,
      sudhar,
    };

    setMessages((prev) => [...prev, coachMsg]);
    setMicState('speaking');
    voice.speak(aiReply, {
      slow: currentCefrLevel === 'A1',
      onEnd: () => setMicState('idle'),
      onError: () => setMicState('idle'),
    });

    recordTutorTurn({
      id: `turn-247-${Date.now()}`,
      sessionId: 'coach-247',
      userTranscript: userText,
      aiReply,
      hindiCorrection: sudhar?.explanationHi,
      targetRuleUsed: !sudhar?.hasCorrection,
      mistakeTag: result.mistake_tag || 'none',
      createdAt: Date.now(),
    });

    if (result.mistake_tag && result.mistake_tag !== 'none') {
      addMistakeBankItem({
        id: `coach-mb-${Date.now()}`,
        conceptTag: result.mistake_tag,
        prompt: userText,
        expectedAnswer: sudhar.corrected,
        userAnswer: userText,
        explanationHi: sudhar.explanationHi,
      });
    }

    earnGameReward(5, 1);
    setLoading(false);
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
      setMicError('इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है — कृपया नीचे टाइप करें। (Speech recognition unsupported.)');
      setMicState('error');
      return;
    }

    setMicError(null);
    setMicState('listening');

    // Call startListening synchronously inside click handler to preserve mobile user-gesture activation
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

    // Avoid getUserMedia mic lock conflict on mobile browsers during SpeechRecognition
    const isMobile =
      typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) {
      void audioLevel.start();
    }
  };

  return (
    <>
      {/* Floating 24/7 Button */}
      <button
        type="button"
        onClick={() => {
          sfx.tap();
          setOpen(true);
        }}
        className="fixed bottom-20 md:bottom-6 right-4 z-40 px-4 py-3 rounded-full bg-indigo-600 text-white font-black text-xs sm:text-sm shadow-[0_4px_0_#4338ca] hover:brightness-110 active:translate-y-0.5 flex items-center gap-2 cursor-pointer"
        aria-label="Ask Coach 24/7"
      >
        <Bot className="w-5 h-5" />
        <span>Ask Coach 24/7</span>
      </button>

      {/* Slide-over Drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 260 }}
              className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
            >
              <header className="px-4 py-4 border-b-2 border-slate-200 flex items-center justify-between bg-indigo-600 text-white">
                <div className="flex items-center gap-2.5">
                  <Bot className="w-6 h-6" />
                  <div>
                    <h3 className="font-black text-base leading-tight">
                      24/7 AI गुरु (Ask Coach)
                    </h3>
                    <p className="text-[11px] font-bold opacity-85">
                      CEFR {currentCefrLevel} • Hinglish Friendly • {voice.providerName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    stopListening();
                    setOpen(false);
                  }}
                  className="p-2 rounded-xl hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </header>

              {fallbackNotice && (
                <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-[11px] font-bold text-amber-800">
                  {fallbackNotice}
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl p-3.5 space-y-2 ${
                        m.role === 'user'
                          ? 'bg-sky-500 text-white'
                          : 'bg-white border-2 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold">{m.text}</p>
                        {m.role === 'coach' && (
                          <button
                            type="button"
                            onClick={() =>
                              voice.speak(m.text, { slow: currentCefrLevel === 'A1' })
                            }
                            className="p-1 rounded-lg bg-sky-50 text-sky-600 shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {m.sudhar && m.sudhar.hasCorrection && (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-xs space-y-1">
                          <div className="font-black text-amber-800 inline-flex items-center gap-1">
                            <Wand2 className="w-3 h-3" /> सुधार (Sudhar)
                          </div>
                          {m.sudhar.original && (
                            <p className="font-bold text-rose-700">
                              ❌ {m.sudhar.original}
                            </p>
                          )}
                          <p className="font-extrabold text-emerald-700">
                            ✅ {m.sudhar.corrected}
                          </p>
                          <p className="font-semibold text-slate-700">
                            {m.sudhar.explanationHi}
                          </p>
                          {m.sudhar.indianEnglishAlt &&
                            m.sudhar.indianEnglishAlt !== m.sudhar.corrected && (
                              <p className="font-bold text-indigo-700 inline-flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> {m.sudhar.indianEnglishAlt}
                              </p>
                            )}
                        </div>
                      )}
                      {m.sudhar && !m.sudhar.hasCorrection && (
                        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-700">
                          ✅ व्याकरण सही है!
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <p className="text-xs font-bold text-slate-400">Coach सोच रहे हैं...</p>
                )}
              </div>

              <footer className="p-3 border-t-2 border-slate-200 bg-white space-y-2">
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
                    placeholder="English या Hinglish में बोलें/लिखें..."
                    className="flex-1 p-3 rounded-xl border-2 border-slate-200 focus:border-indigo-400 focus:outline-none text-sm font-bold"
                  />
                  <button
                    type="button"
                    disabled={!input.trim() || loading}
                    onClick={() => handleSend()}
                    className="p-3 rounded-xl btn-3d btn-3d-green disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </footer>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
