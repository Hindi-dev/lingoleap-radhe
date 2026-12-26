import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Send,
  Sparkles,
  Timer,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react';
import { EBBINGHAUS_DAYS, GRAMMAR_RULES } from '../data/grammarRules';
import { useAudioLevel } from '../hooks/useAudioLevel';
import { callGeminiCoach } from '../services/geminiService';
import { getVoiceAdapter } from '../services/voiceAdapter';
import { useAppStore } from '../store/useAppStore';
import type { CefrLevel, GrammarRule, UserRuleMastery } from '../types/bhashasetu';
import { sfx } from '../utils/sound';
import { normalizeText } from '../utils/speech';
import { MicStatusButton, type MicButtonState } from './MicStatusButton';

interface SuperFluencyStepperProps {
  unitId?: string;
  cefrLevel?: CefrLevel;
  initialRuleId?: string;
  onExit: () => void;
}

const STEP_TITLES = [
  '1. Pattern Spotting',
  '2. Jumbles & Drills',
  '3. Guided AI Chat',
  '4. Free Speaking (60s)',
  '5. Spaced Repetition',
];

export const SuperFluencyStepper: React.FC<SuperFluencyStepperProps> = ({
  unitId,
  cefrLevel,
  initialRuleId,
  onExit,
}) => {
  const {
    currentCefrLevel,
    recordRuleMastery,
    recordTutorTurn,
    addMistakeBankItem,
    earnGameReward,
  } = useAppStore();

  const rule: GrammarRule = useMemo(() => {
    if (initialRuleId) {
      const byId = GRAMMAR_RULES.find((r) => r.id === initialRuleId);
      if (byId) return byId;
    }
    if (unitId) {
      const byUnit = GRAMMAR_RULES.find((r) => r.unitId === unitId);
      if (byUnit) return byUnit;
    }
    const lvl = cefrLevel || currentCefrLevel;
    return GRAMMAR_RULES.find((r) => r.cefrLevel === lvl) || GRAMMAR_RULES[0];
  }, [initialRuleId, unitId, cefrLevel, currentCefrLevel]);

  const voice = getVoiceAdapter();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 2: Drills state
  const [drillIdx, setDrillIdx] = useState(0);
  const [pickedTiles, setPickedTiles] = useState<number[]>([]);
  const [typedDrill, setTypedDrill] = useState('');
  const [drillStatus, setDrillStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [drillsPassed, setDrillsPassed] = useState(0);

  // Step 3: Guided AI Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<
    {
      role: 'ai' | 'user';
      text: string;
      corrected?: string;
      correctionHi?: string;
      ruleUsed?: boolean;
    }[]
  >([
    {
      role: 'ai',
      text: `${rule.guidedPromptEn}\n(${rule.guidedPromptHi})`,
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [ruleUsedInChat, setRuleUsedInChat] = useState(false);

  // Step 4: 60s Free Speaking state
  const [freeText, setFreeText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [micState, setMicState] = useState<MicButtonState>('idle');
  const [micError, setMicError] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [scorecard, setScorecard] = useState<{
    score: number;
    passed: boolean;
    usedWell: string[];
    needsPractice: string[];
  } | null>(null);

  // Step 5: Mastery schedule result
  const [scheduledMastery, setScheduledMastery] = useState<UserRuleMastery | null>(null);
  const stopMicRef = useRef<(() => void) | null>(null);
  const freeTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const audioLevel = useAudioLevel();

  useEffect(() => {
    if (step !== 4 || !timerRunning || secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [step, timerRunning, secondsLeft]);

  useEffect(() => {
    return () => stopMicRef.current?.();
  }, []);

  const currentDrill = rule.drills[drillIdx];

  const handleCheckDrill = () => {
    if (!currentDrill || drillStatus !== 'idle') return;
    const userAns =
      currentDrill.type === 'jumble'
        ? pickedTiles.map((i) => currentDrill.wordTiles![i]).join(' ')
        : typedDrill.trim();

    const valid = [
      currentDrill.expectedAnswer,
      ...(currentDrill.acceptedAnswers ?? []),
    ].map(normalizeText);

    const ok = valid.includes(normalizeText(userAns));
    if (ok) {
      sfx.correct();
      setDrillStatus('correct');
      setDrillsPassed((p) => p + 1);
    } else {
      sfx.wrong();
      setDrillStatus('wrong');
      addMistakeBankItem({
        id: `sf-${currentDrill.id}`,
        conceptTag: rule.id,
        prompt: currentDrill.promptHi,
        expectedAnswer: currentDrill.expectedAnswer,
        userAnswer: userAns,
        explanationHi: rule.hindiExplanation,
      });
    }
  };

  const handleNextDrill = () => {
    sfx.tap();
    setPickedTiles([]);
    setTypedDrill('');
    setDrillStatus('idle');
    if (drillIdx + 1 < rule.drills.length) {
      setDrillIdx((i) => i + 1);
    } else {
      setStep(3);
    }
  };

  const handleSendGuidedChat = async () => {
    const msg = chatInput.trim();
    if (!msg || chatLoading) return;
    sfx.tap();
    setChatInput('');
    setChatLoading(true);

    const regex = new RegExp(rule.targetPatternRegex, 'i');
    const usedTarget = regex.test(msg);

    const result = await callGeminiCoach({
      userMessage: msg,
      cefrLevel: rule.cefrLevel,
      scenario: `Guided Grammar Practice: ${rule.title}`,
      targetRuleTitle: rule.title,
    });

    setFallbackNotice(result.fallbackNotice || null);

    let aiReply = result.reply;
    const hasCorrection = Boolean(result.sudhar?.hasCorrection);
    const correctedSentence = hasCorrection ? result.sudhar.corrected : undefined;
    let correctionHi = result.sudhar?.explanationHi || '';

    if (!hasCorrection && result.source === 'local-fallback') {
      aiReply = usedTarget
        ? `Great job using "${rule.title}"! Keep going—can you give one more example?`
        : `Good grammar, though remember to use "${rule.patternFormula}". Try one more sentence!`;
      correctionHi = usedTarget
        ? 'शाबाश! आपने इस नियम का सही प्रयोग किया।'
        : `टिप: वाक्य में "${rule.patternFormula}" का प्रयोग करें। (Hinglish में भी पूछ सकते हैं!)`;
    }

    if (usedTarget && !hasCorrection) setRuleUsedInChat(true);

    setChatMessages((prev) => [
      ...prev,
      { role: 'user', text: msg, ruleUsed: usedTarget && !hasCorrection },
      {
        role: 'ai',
        text: aiReply,
        corrected: correctedSentence,
        correctionHi,
        ruleUsed: usedTarget && !hasCorrection,
      },
    ]);

    recordTutorTurn({
      id: `turn-${Date.now()}`,
      sessionId: `sf-${rule.id}`,
      userTranscript: msg,
      aiReply,
      hindiCorrection: correctionHi,
      targetRuleUsed: usedTarget && !hasCorrection,
      mistakeTag: result.mistake_tag || 'none',
      createdAt: Date.now(),
    });

    if (result.mistake_tag && result.mistake_tag !== 'none') {
      addMistakeBankItem({
        id: `sf-chat-${Date.now()}`,
        conceptTag: result.mistake_tag,
        prompt: msg,
        expectedAnswer: correctedSentence || rule.exampleEn,
        userAnswer: msg,
        explanationHi: correctionHi,
      });
    }

    voice.speak(aiReply, { slow: rule.cefrLevel === 'A1' });
    setChatLoading(false);
  };

  const stopFreeMic = () => {
    stopMicRef.current?.();
    stopMicRef.current = null;
    audioLevel.stop();
    setInterimText('');
    setMicState('idle');
  };

  const handleToggleFreeMic = () => {
    if (micState === 'listening') {
      stopFreeMic();
      return;
    }
    if (!voice.isRecognitionSupported()) {
      setMicError('इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है — कृपया नीचे टाइप करें।');
      setMicState('error');
      return;
    }
    setMicError(null);
    setTimerRunning(true);
    setMicState('listening');

    stopMicRef.current = voice.startListening(
      (transcript) => {
        audioLevel.stop();
        setInterimText('');
        setFreeText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setMicState('idle');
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

  const handleEvaluateFreeSpeaking = () => {
    setTimerRunning(false);
    stopMicRef.current?.();
    const text = freeText.trim();
    const words = text.split(/\s+/).filter(Boolean);
    const regex = new RegExp(rule.targetPatternRegex, 'i');
    const usedRule = regex.test(text);
    const hasLength = words.length >= 6;

    const usedWell: string[] = [];
    const needsPractice: string[] = [];

    if (usedRule) usedWell.push(rule.usedWellLabel);
    else needsPractice.push(rule.usedWellLabel);

    if (hasLength) usedWell.push('Complete sentence flow (6+ words)');
    else needsPractice.push(rule.needsPracticeLabel);

    if (drillsPassed >= 1 || ruleUsedInChat) {
      usedWell.push('Pattern recall across drills/chat');
    }

    const score =
      (usedRule ? 50 : 15) +
      (hasLength ? 30 : 10) +
      (drillsPassed >= 1 ? 20 : 10);
    const passed = score >= 60;

    if (passed) sfx.correct();
    else sfx.wrong();

    setScorecard({ score, passed, usedWell, needsPractice });
  };

  const handleFinishSchedule = () => {
    const sc = scorecard ?? { score: 80, passed: true };
    const mastery = recordRuleMastery(rule.id, 5, sc.passed, sc.score);
    setScheduledMastery(mastery);
    earnGameReward(30, 10);
    sfx.complete();
    confetti({ particleCount: 85, spread: 70, origin: { y: 0.65 } });
    setStep(5);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top Stepper Header */}
      <header className="border-b-2 border-slate-200 px-4 py-4 sticky top-0 bg-white z-10">
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-sm font-black text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> वापस
            </button>
            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-black">
              SuperFluency • CEFR {rule.cefrLevel}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {STEP_TITLES.map((label, i) => {
              const sNum = i + 1;
              const active = step === sNum;
              const done = step > sNum;
              return (
                <div key={label} className="space-y-1">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      done
                        ? 'bg-[#58cc02]'
                        : active
                        ? 'bg-indigo-500'
                        : 'bg-slate-200'
                    }`}
                  />
                  <div
                    className={`text-[10px] font-extrabold truncate text-center ${
                      active ? 'text-indigo-700' : 'text-slate-400'
                    }`}
                  >
                    {label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 pb-24">
        {/* STEP 1: PATTERN SPOTTING */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div>
              <span className="text-xs font-black uppercase text-indigo-600">
                Step 1 • Pattern Spotting (पैटर्न पहचानें)
              </span>
              <h2 className="text-2xl font-black text-slate-800 mt-1">{rule.title}</h2>
              <p className="text-sm font-bold text-emerald-700">{rule.titleHi}</p>
            </div>

            {/* Visual Block Cards */}
            <div className="rounded-3xl border-2 border-indigo-200 bg-indigo-50/70 p-5 space-y-3">
              <div className="text-xs font-black uppercase text-indigo-700">
                Sentence Building Blocks
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {rule.patternBlocks.map((block, i) => (
                  <span
                    key={`${block}-${i}`}
                    className={`px-3.5 py-2 rounded-xl font-black text-sm ${
                      block === '+' || block === ','
                        ? 'text-indigo-500'
                        : 'bg-white border-2 border-indigo-300 text-slate-800 shadow-[0_3px_0_#a5b4fc]'
                    }`}
                  >
                    {block}
                  </span>
                ))}
              </div>
              <p className="text-sm font-bold text-slate-700 pt-2">
                {rule.hindiExplanation}
              </p>
            </div>

            {/* Audio Example */}
            <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-black uppercase text-slate-400">Example</div>
                <p className="text-xl font-black text-slate-800 mt-0.5">{rule.exampleEn}</p>
                <p className="text-sm font-bold text-emerald-700 mt-0.5">{rule.exampleHi}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => voice.speak(rule.exampleEn, { slow: false })}
                  className="p-3 rounded-xl bg-sky-100 text-sky-600 cursor-pointer"
                  title="Normal"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => voice.speak(rule.exampleEn, { slow: true })}
                  className="p-3 rounded-xl bg-slate-100 text-sky-600 cursor-pointer"
                  title="Slow"
                >
                  <Turtle className="w-5 h-5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setStep(2);
              }}
              className="w-full py-4 rounded-2xl font-black uppercase btn-3d btn-3d-green flex items-center justify-center gap-2 cursor-pointer"
            >
              Step 2 पर चलें (Jumbles &amp; Drills) <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        {/* STEP 2: JUMBLES & DRILLS */}
        {step === 2 && currentDrill && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-indigo-600">
                Step 2 • Rule Drill {drillIdx + 1}/{rule.drills.length}
              </span>
              <span className="text-xs font-black text-slate-400">{rule.title}</span>
            </div>

            <h2 className="text-xl font-black text-slate-800">{currentDrill.promptHi}</h2>

            {currentDrill.type === 'jumble' && currentDrill.wordTiles ? (
              <div className="space-y-5">
                <div className="min-h-[72px] rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-3 flex flex-wrap gap-2 items-center">
                  {pickedTiles.length === 0 ? (
                    <span className="text-xs font-bold text-slate-400">
                      नीचे से सही क्रम में शब्द चुनें...
                    </span>
                  ) : (
                    pickedTiles.map((tIdx) => (
                      <button
                        key={`p-${tIdx}`}
                        type="button"
                        disabled={drillStatus !== 'idle'}
                        onClick={() =>
                          setPickedTiles((p) => p.filter((x) => x !== tIdx))
                        }
                        className="px-3.5 py-2 rounded-xl font-bold btn-3d btn-3d-white cursor-pointer"
                      >
                        {currentDrill.wordTiles![tIdx]}
                      </button>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-2 justify-center">
                  {currentDrill.wordTiles.map((w, i) => {
                    const used = pickedTiles.includes(i);
                    return (
                      <button
                        key={`t-${i}`}
                        type="button"
                        disabled={used || drillStatus !== 'idle'}
                        onClick={() => {
                          sfx.tap();
                          setPickedTiles((p) => [...p, i]);
                        }}
                        className={`px-4 py-2.5 rounded-xl font-bold ${
                          used
                            ? 'bg-slate-200 text-transparent border-2 border-slate-200 cursor-default'
                            : 'btn-3d btn-3d-white cursor-pointer'
                        }`}
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => voice.speak(currentDrill.audioText, { slow: false })}
                    className="w-20 h-20 rounded-3xl btn-3d btn-3d-blue flex items-center justify-center cursor-pointer"
                  >
                    <Volume2 className="w-9 h-9" />
                  </button>
                  <button
                    type="button"
                    onClick={() => voice.speak(currentDrill.audioText, { slow: true })}
                    className="w-16 h-20 rounded-2xl btn-3d btn-3d-white flex flex-col items-center justify-center text-sky-600 cursor-pointer"
                  >
                    <Turtle className="w-6 h-6" />
                    <span className="text-[10px] font-black">Slow</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={typedDrill}
                  disabled={drillStatus !== 'idle'}
                  onChange={(e) => setTypedDrill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && drillStatus === 'idle') handleCheckDrill();
                  }}
                  placeholder="जो सुना वह अंग्रेज़ी में लिखें..."
                  className="w-full p-4 rounded-2xl border-2 border-slate-200 bg-slate-50 focus:bg-white focus:border-sky-400 focus:outline-none font-bold text-slate-800"
                />
              </div>
            )}

            {drillStatus === 'idle' ? (
              <button
                type="button"
                disabled={
                  currentDrill.type === 'jumble'
                    ? pickedTiles.length === 0
                    : !typedDrill.trim()
                }
                onClick={handleCheckDrill}
                className="w-full py-4 rounded-2xl font-black uppercase btn-3d btn-3d-green disabled:opacity-40 cursor-pointer"
              >
                जांचें (Check)
              </button>
            ) : (
              <div
                className={`rounded-2xl p-4 border-2 space-y-3 ${
                  drillStatus === 'correct'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-rose-50 border-rose-300 text-rose-800'
                }`}
              >
                <div className="font-black flex items-center gap-2">
                  {drillStatus === 'correct' ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" /> शाबाश! बिल्कुल सही!
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5" /> सही उत्तर: {currentDrill.expectedAnswer}
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleNextDrill}
                  className="w-full py-3 rounded-xl font-black btn-3d btn-3d-blue cursor-pointer"
                >
                  आगे बढ़ें (Continue)
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: GUIDED AI CHAT */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <span className="text-xs font-black uppercase text-indigo-600">
                Step 3 • Guided AI Chat (लक्षित नियम संवाद)
              </span>
              <h2 className="text-xl font-black text-slate-800 mt-1">
                नियम का उपयोग करके जवाब दें (Hinglish भी चलेगी!)
              </h2>
            </div>

            {fallbackNotice && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-800">
                {fallbackNotice}
              </div>
            )}

            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {chatMessages.map((m, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl p-3.5 space-y-1.5 ${
                      m.role === 'user'
                        ? 'bg-sky-500 text-white'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    <p className="text-sm font-bold whitespace-pre-line">{m.text}</p>
                    {m.corrected && (
                      <p className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
                        ✅ सही वाक्य: {m.corrected}
                      </p>
                    )}
                    {m.correctionHi && (
                      <p className="text-xs font-bold text-indigo-700 bg-white/80 rounded-xl p-2">
                        💡 {m.correctionHi}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendGuidedChat();
                }}
                placeholder="अंग्रेज़ी या Hinglish में जवाब लिखें..."
                className="flex-1 p-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-400 focus:outline-none font-bold text-sm"
              />
              <button
                type="button"
                disabled={!chatInput.trim() || chatLoading}
                onClick={handleSendGuidedChat}
                className="px-4 rounded-2xl btn-3d btn-3d-blue cursor-pointer disabled:opacity-40"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setStep(4);
              }}
              className="w-full py-4 rounded-2xl font-black uppercase btn-3d btn-3d-green flex items-center justify-center gap-2 cursor-pointer"
            >
              Step 4: 60-सेकंड Free Speaking पर जाएं <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 4: FREE SPEAKING PRACTICE (60s + Scorecard) */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-indigo-600">
                Step 4 • 60s Free Speaking (बिना स्क्रिप्ट बोलें)
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-black inline-flex items-center gap-1 ${
                  secondsLeft <= 10
                    ? 'bg-rose-100 text-rose-600 animate-pulse'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <Timer className="w-3.5 h-3.5" /> {secondsLeft}s
              </span>
            </div>

            <div className="rounded-3xl border-2 border-slate-200 bg-slate-50 p-5 space-y-2">
              <p className="text-lg font-black text-slate-800">{rule.freeSpeakPromptEn}</p>
              <p className="text-sm font-bold text-emerald-700">{rule.freeSpeakPromptHi}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <MicStatusButton
                state={micState}
                levels={audioLevel.levels}
                errorMessage={micError || audioLevel.error}
                hasTranscriptActivity={Boolean(interimText)}
                onToggle={handleToggleFreeMic}
                onFocusFallbackInput={() => freeTextareaRef.current?.focus()}
              />
              {!timerRunning && (
                <button
                  type="button"
                  onClick={() => setTimerRunning(true)}
                  className="px-4 py-3.5 rounded-2xl font-black text-xs btn-3d btn-3d-white cursor-pointer"
                >
                  Start Timer
                </button>
              )}
            </div>

            {interimText && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-xs font-bold text-sky-800">
                🎙️ {interimText}
              </div>
            )}

            <textarea
              ref={freeTextareaRef}
              rows={4}
              value={freeText}
              onChange={(e) => setFreeText(e.target.value)}
              placeholder="बोलने पर यहाँ टेक्स्ट दिखेगा (या आप सीधे टाइप भी कर सकते हैं)..."
              className="w-full p-4 rounded-2xl border-2 border-slate-200 focus:border-indigo-400 focus:outline-none font-bold text-sm"
            />

            {!scorecard ? (
              <button
                type="button"
                disabled={!freeText.trim()}
                onClick={handleEvaluateFreeSpeaking}
                className="w-full py-4 rounded-2xl font-black uppercase btn-3d btn-3d-green disabled:opacity-40 cursor-pointer"
              >
                स्कोरकार्ड देखें (Evaluate Speaking)
              </button>
            ) : (
              <div className="rounded-3xl border-2 border-indigo-200 bg-indigo-50/60 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                    <Bot className="w-5 h-5 text-indigo-600" /> Grammar Scorecard
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-white text-indigo-700 font-black text-sm">
                    {scorecard.score}%
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5">
                    <div className="text-xs font-black uppercase text-emerald-700 mb-1.5">
                      ✅ Used Well (अच्छा प्रयोग)
                    </div>
                    {scorecard.usedWell.length > 0 ? (
                      <ul className="text-xs font-bold text-emerald-800 space-y-1">
                        {scorecard.usedWell.map((u) => (
                          <li key={u}>• {u}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs font-semibold text-emerald-700">अच्छी कोशिश!</p>
                    )}
                  </div>

                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5">
                    <div className="text-xs font-black uppercase text-amber-800 mb-1.5">
                      🛠️ Needs Practice (अभ्यास ज़रूरी)
                    </div>
                    {scorecard.needsPractice.length > 0 ? (
                      <ul className="text-xs font-bold text-amber-900 space-y-1">
                        {scorecard.needsPractice.map((n) => (
                          <li key={n}>• {n}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs font-semibold text-amber-800">
                        कोई कमी नहीं! शानदार!
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleFinishSchedule}
                  className="w-full py-4 rounded-2xl font-black uppercase btn-3d btn-3d-green cursor-pointer"
                >
                  Step 5: Spaced Repetition शेड्यूल करें (+30 XP)
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: SPACED REPETITION SCHEDULE */}
        {step === 5 && scheduledMastery && (
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-7 text-center space-y-5"
          >
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-2xl bg-[#58cc02] text-white flex items-center justify-center">
                <CalendarClock className="w-9 h-9" />
              </div>
            </div>
            <div>
              <span className="text-xs font-black uppercase text-emerald-700 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Ebbinghaus Spaced Repetition Scheduled!
              </span>
              <h2 className="text-2xl font-black text-slate-800 mt-1">{rule.title}</h2>
              <p className="text-sm font-bold text-slate-600 mt-1">
                अगली समीक्षा (Next Review):{' '}
                <span className="text-emerald-700 font-black">
                  {EBBINGHAUS_DAYS[scheduledMastery.repetitionStage]} दिन बाद (Stage{' '}
                  {scheduledMastery.repetitionStage + 1}/6)
                </span>
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-1">
                +30 XP और +10 Gems जोड़े गए! यह नियम आपके "Daily 20-Min Review" में समय पर दिखाई देगा।
              </p>
            </div>

            <button
              type="button"
              onClick={onExit}
              className="w-full py-4 rounded-2xl font-black uppercase btn-3d btn-3d-green cursor-pointer"
            >
              लर्निंग पाथ पर वापस जाएं (Done)
            </button>
          </motion.div>
        )}
      </main>
    </div>
  );
};
