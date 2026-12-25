import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { getVoiceAdapter } from '../services/voiceAdapter';
import { useAppStore } from '../store/useAppStore';
import { evaluateGrammarLocally, type SudharCard } from '../utils/grammarCoach';
import { sfx } from '../utils/sound';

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
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<DrawerMessage[]>([
    {
      id: 'welcome-247',
      role: 'coach',
      text: `Hi ${userName || 'Radhe'}! I'm your 24/7 English Coach (Level ${currentCefrLevel}). Speak or type in English or Hinglish anytime!`,
    },
  ]);

  const stopMicRef = useRef<(() => void) | null>(null);
  const voice = getVoiceAdapter();

  const handleSend = async (override?: string) => {
    const userText = (override ?? input).trim();
    if (!userText || loading) return;

    sfx.tap();
    setInput('');
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: userText },
    ]);
    setLoading(true);

    const localFallback = evaluateGrammarLocally(
      userText,
      currentCefrLevel,
      '24/7 Spontaneous Practice'
    );
    let aiReply = localFallback.reply;
    let sudhar: DrawerMessage['sudhar'] = localFallback.sudhar;

    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: userText,
          cefrLevel: currentCefrLevel,
          scenario: '24/7 Spontaneous Practice',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.reply) aiReply = data.reply;
        if (data?.sudhar) sudhar = data.sudhar;
      }
    } catch {
      // Local grammar evaluation already prepared
    }

    const coachMsg: DrawerMessage = {
      id: `c-${Date.now()}`,
      role: 'coach',
      text: aiReply,
      sudhar,
    };

    setMessages((prev) => [...prev, coachMsg]);
    voice.speak(aiReply, { slow: currentCefrLevel === 'A1' });

    recordTutorTurn({
      id: `turn-247-${Date.now()}`,
      sessionId: 'coach-247',
      userTranscript: userText,
      aiReply,
      hindiCorrection: sudhar?.explanationHi,
      targetRuleUsed: !sudhar?.hasCorrection,
      createdAt: Date.now(),
    });

    if (sudhar?.hasCorrection) {
      addMistakeBankItem({
        id: `coach-mb-${Date.now()}`,
        conceptTag: 'coach_247',
        prompt: userText,
        expectedAnswer: sudhar.corrected,
        userAnswer: userText,
        explanationHi: sudhar.explanationHi,
      });
    }

    earnGameReward(5, 1);
    setLoading(false);
  };

  const handleMic = () => {
    if (!voice.isRecognitionSupported()) return;
    setIsListening(true);
    stopMicRef.current = voice.startListening(
      (transcript) => {
        setInput(transcript);
        handleSend(transcript);
      },
      () => {},
      () => setIsListening(false)
    );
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
                    stopMicRef.current?.();
                    setOpen(false);
                  }}
                  className="p-2 rounded-xl hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </header>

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

              <footer className="p-3 border-t-2 border-slate-200 bg-white flex items-center gap-2">
                {voice.isRecognitionSupported() && (
                  <button
                    type="button"
                    disabled={isListening || loading}
                    onClick={handleMic}
                    className={`p-3 rounded-xl btn-3d cursor-pointer shrink-0 ${
                      isListening ? 'btn-3d-red animate-pulse' : 'btn-3d-blue'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-5 h-5" />
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                  </button>
                )}
                <input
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
              </footer>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
