import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CONCEPT_LABELS_HI, PLACEMENT_QUESTIONS } from '../data/bhashasetuData';
import { useAppStore } from '../store/useAppStore';
import type { CefrLevel, MistakeItem, PlacementQuestion } from '../types/bhashasetu';
import { sfx } from '../utils/sound';
import {
  isSpeechRecognitionSupported,
  normalizeText,
  speakEnglish,
  startEnglishRecognition,
} from '../utils/speech';
import { Mascot } from './Mascot';

interface PlacementTestProps {
  learnerName: string;
  onBack: () => void;
  onCompleteRouteToLesson: (placedLevel: CefrLevel) => void;
}

interface RecordedAnswer {
  question: PlacementQuestion;
  userAnswer: string;
  isCorrect: boolean;
}

const GRAMMAR_BY_LEVEL: Record<CefrLevel, PlacementQuestion> = {
  A1: PLACEMENT_QUESTIONS.find((q) => q.id === 'pq-g-a1')!,
  A2: PLACEMENT_QUESTIONS.find((q) => q.id === 'pq-g-a2')!,
  B1: PLACEMENT_QUESTIONS.find((q) => q.id === 'pq-g-b1')!,
  B2: PLACEMENT_QUESTIONS.find((q) => q.id === 'pq-g-b2')!,
};

const LEVEL_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

export const PlacementTest: React.FC<PlacementTestProps> = ({
  learnerName,
  onBack,
  onCompleteRouteToLesson,
}) => {
  const completePlacementTest = useAppStore((s) => s.completePlacementTest);

  // Adaptive sequence: 3 Grammar steps (starting at A2) + Reading + Writing + Speaking = 6 items
  const [step, setStep] = useState(0); // 0..5
  const [grammarTierIdx, setGrammarTierIdx] = useState(1); // starts at A2 (index 1)
  const [usedGrammarIds, setUsedGrammarIds] = useState<string[]>([]);
  const [answers, setAnswers] = useState<RecordedAnswer[]>([]);

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedText, setTypedText] = useState('');
  const [spokenText, setSpokenText] = useState('');
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);

  const stopMicRef = useRef<(() => void) | null>(null);

  const currentQuestion: PlacementQuestion = useMemo(() => {
    if (step < 3) {
      const candidate = GRAMMAR_BY_LEVEL[LEVEL_ORDER[grammarTierIdx]];
      if (!usedGrammarIds.includes(candidate.id)) return candidate;
      const fallback = Object.values(GRAMMAR_BY_LEVEL).find(
        (q) => !usedGrammarIds.includes(q.id)
      );
      return fallback || candidate;
    }
    if (step === 3) return PLACEMENT_QUESTIONS.find((q) => q.section === 'reading')!;
    if (step === 4) return PLACEMENT_QUESTIONS.find((q) => q.section === 'writing')!;
    return PLACEMENT_QUESTIONS.find((q) => q.section === 'speaking')!;
  }, [step, grammarTierIdx, usedGrammarIds]);

  const totalSteps = 6;
  const progressPct = showResult ? 100 : Math.round((step / totalSteps) * 100);

  const canSubmit = useMemo(() => {
    if (currentQuestion.options) return selectedOption !== null;
    if (currentQuestion.section === 'writing') return typedText.trim().length > 0;
    if (currentQuestion.section === 'speaking') {
      return spokenText.trim().length > 0 || typedText.trim().length > 0;
    }
    return false;
  }, [currentQuestion, selectedOption, typedText, spokenText]);

  const handleNext = () => {
    if (!canSubmit) return;

    let userAns = '';
    if (currentQuestion.options) userAns = selectedOption ?? '';
    else if (currentQuestion.section === 'writing') userAns = typedText.trim();
    else userAns = (spokenText || typedText).trim();

    const validAnswers = [
      currentQuestion.correctAnswer,
      ...(currentQuestion.acceptedAnswers ?? []),
    ].map(normalizeText);

    const isCorrect =
      currentQuestion.section === 'speaking'
        ? validAnswers.some((v) => {
            const normU = normalizeText(userAns);
            if (normU === v) return true;
            const words = v.split(' ');
            const matched = words.filter((w) => normU.includes(w)).length;
            return matched / Math.max(1, words.length) >= 0.7;
          })
        : validAnswers.includes(normalizeText(userAns));

    if (isCorrect) sfx.correct();
    else sfx.wrong();

    const nextAnswers = [
      ...answers,
      { question: currentQuestion, userAnswer: userAns, isCorrect },
    ];
    setAnswers(nextAnswers);

    // Dynamic adaptive adjustment during Grammar phase (steps 0, 1, 2)
    if (step < 3) {
      setUsedGrammarIds((prev) => [...prev, currentQuestion.id]);
      if (isCorrect) {
        setGrammarTierIdx((idx) => Math.min(3, idx + 1));
      } else {
        setGrammarTierIdx((idx) => Math.max(0, idx - 1));
      }
    }

    // Reset inputs
    setSelectedOption(null);
    setTypedText('');
    setSpokenText('');
    setMicError(null);
    setIsListeningMic(false);

    if (step + 1 < totalSteps) {
      setStep((s) => s + 1);
    } else {
      sfx.complete();
      setShowResult(true);
    }
  };

  const handleStartMic = () => {
    if (!isSpeechRecognitionSupported()) {
      setMicError('माइक इस ब्राउज़र में उपलब्ध नहीं है। कृपया नीचे वाक्य टाइप करें।');
      return;
    }
    setMicError(null);
    setIsListeningMic(true);
    stopMicRef.current = startEnglishRecognition(
      (transcript) => setSpokenText(transcript),
      () => setMicError('आवाज़ साफ़ नहीं मिली। दोबारा बोलें या नीचे टाइप करें।'),
      () => setIsListeningMic(false)
    );
  };

  const diagnosticSummary = useMemo(() => {
    const weights: Record<CefrLevel, number> = { A1: 1, A2: 2, B1: 3, B2: 4 };
    let earned = 0;
    let total = 0;
    const strengthsSet = new Set<string>();
    const weakSet = new Set<string>();
    const missed: Omit<MistakeItem, 'repetitions' | 'nextReviewAt'>[] = [];

    for (const a of answers) {
      const w = weights[a.question.cefrLevel];
      total += w;
      if (a.isCorrect) {
        earned += w;
        strengthsSet.add(a.question.conceptTag);
      } else {
        weakSet.add(a.question.conceptTag);
        missed.push({
          id: `diag-${a.question.id}`,
          conceptTag: a.question.conceptTag,
          prompt: a.question.questionEn || a.question.promptHi,
          expectedAnswer: a.question.correctAnswer,
          userAnswer: a.userAnswer,
          explanationHi: a.question.explanationHi,
        });
      }
    }

    const ratio = total > 0 ? earned / total : 0;
    let placedLevel: CefrLevel = 'A1';
    if (ratio >= 0.8 && earned >= 10) placedLevel = 'B2';
    else if (ratio >= 0.6 && earned >= 6) placedLevel = 'B1';
    else if (ratio >= 0.35) placedLevel = 'A2';

    return {
      placedLevel,
      scorePct: Math.round(ratio * 100),
      strengths: Array.from(strengthsSet).filter((s) => !weakSet.has(s)),
      weakAreas: Array.from(weakSet),
      missed,
    };
  }, [answers]);

  if (showResult) {
    const { placedLevel, scorePct, strengths, weakAreas, missed } = diagnosticSummary;
    const levelNamesHi: Record<CefrLevel, string> = {
      A1: 'नींव (Foundation)',
      A2: 'दैनिक जीवन (Daily Life)',
      B1: 'कार्यस्थल और धाराप्रवाह (Workplace & Fluency)',
      B2: 'पेशेवर और उन्नत (Professional & Advanced)',
    };

    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-sky-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-lg w-full bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6"
        >
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <Mascot mood="cheering" size={88} />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black uppercase">
              <Award className="w-4 h-4" /> लेवल टेस्ट परिणाम (Level Result)
            </div>
            <h2 className="text-3xl font-black text-slate-800">
              आपका स्तर: <span className="text-[#58cc02]">CEFR {placedLevel}</span>
            </h2>
            <p className="text-sm font-bold text-slate-600">
              {levelNamesHi[placedLevel]} • स्कोर: {scorePct}%
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 font-black text-emerald-700 text-sm mb-1.5">
                <CheckCircle2 className="w-4 h-4" /> मज़बूत पक्ष (Strengths)
              </div>
              {strengths.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {strengths.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-full bg-white text-emerald-700 text-xs font-extrabold border border-emerald-200"
                    >
                      {CONCEPT_LABELS_HI[s] || s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-semibold text-emerald-700">
                  शुरुआती स्तर पर मजबूत नींव बनाने के लिए तैयार!
                </p>
              )}
            </div>

            <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 font-black text-amber-800 text-sm mb-1.5">
                <XCircle className="w-4 h-4" /> सुधार के क्षेत्र (Weak Areas → Mistake Bank में जोड़े गए)
              </div>
              {weakAreas.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {weakAreas.map((w) => (
                    <span
                      key={w}
                      className="px-2.5 py-1 rounded-full bg-white text-amber-800 text-xs font-extrabold border border-amber-200"
                    >
                      {CONCEPT_LABELS_HI[w] || w}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-semibold text-amber-800">
                  शानदार! कोई कमज़ोर क्षेत्र नहीं मिला।
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              completePlacementTest(
                learnerName,
                placedLevel,
                scorePct,
                strengths,
                weakAreas,
                missed
              );
              onCompleteRouteToLesson(placedLevel);
            }}
            className="w-full py-4 rounded-2xl font-black text-base uppercase tracking-wide btn-3d btn-3d-green flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            {placedLevel} का पहला पाठ शुरू करें
            <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    );
  }

  const sectionTitleHi: Record<PlacementQuestion['section'], string> = {
    grammar: '1. व्याकरण और शब्दावली (Grammar & Vocab)',
    reading: '2. पठन अभ्यास (Reading)',
    writing: '3. लेखन अभ्यास (Writing)',
    speaking: '4. बोलने का अभ्यास (Speaking)',
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="max-w-2xl w-full mx-auto px-4 pt-6 pb-4 flex items-center gap-4">
        <button
          type="button"
          onClick={onBack}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 h-3.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#58cc02] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="text-xs font-black text-slate-500">
          {step + 1}/{totalSteps}
        </span>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 flex flex-col justify-center space-y-6">
        <div className="flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-black">
            {sectionTitleHi[currentQuestion.section]}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-black">
            Adaptive Tier: {currentQuestion.cefrLevel}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-slate-800">
          {currentQuestion.promptHi}
        </h2>

        {currentQuestion.passageEn && (
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-slate-400">Passage</span>
              <button
                type="button"
                onClick={() => speakEnglish(currentQuestion.passageEn!)}
                className="p-1.5 rounded-lg bg-sky-100 text-sky-600 cursor-pointer"
                title="Listen"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-base font-bold text-slate-800 leading-relaxed">
              {currentQuestion.passageEn}
            </p>
            {currentQuestion.questionEn && (
              <p className="text-sm font-black text-indigo-700 pt-2 border-t border-slate-200">
                Q: {currentQuestion.questionEn}
              </p>
            )}
          </div>
        )}

        {currentQuestion.options && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt) => {
              const active = selectedOption === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setSelectedOption(opt);
                  }}
                  className={`p-4 rounded-2xl border-2 text-left font-bold transition cursor-pointer ${
                    active
                      ? 'border-sky-400 bg-sky-50 text-sky-700 shadow-[0_4px_0_#38bdf8]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-[0_4px_0_#e2e8f0]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {currentQuestion.section === 'writing' && (
          <input
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canSubmit) handleNext();
            }}
            placeholder="अंग्रेज़ी में अनुवाद यहाँ लिखें..."
            className="w-full p-4 rounded-2xl border-2 border-slate-200 bg-slate-50 focus:bg-white focus:border-sky-400 focus:outline-none text-lg font-bold text-slate-800"
          />
        )}

        {currentQuestion.section === 'speaking' && (
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-3">
              <p className="text-lg font-black text-slate-800">
                {currentQuestion.questionEn}
              </p>
              <button
                type="button"
                onClick={() => speakEnglish(currentQuestion.questionEn || '')}
                className="p-2.5 rounded-xl bg-sky-100 text-sky-600 cursor-pointer shrink-0"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              disabled={isListeningMic}
              onClick={handleStartMic}
              className={`w-full py-4 rounded-2xl font-black flex items-center justify-center gap-2 btn-3d cursor-pointer ${
                isListeningMic ? 'btn-3d-red animate-pulse' : 'btn-3d-blue'
              }`}
            >
              {isListeningMic ? (
                <>
                  <MicOff className="w-5 h-5" /> सुन रहा हूँ... बोलें
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5" /> माइक पर बोलें (Tap to Speak)
                </>
              )}
            </button>

            {spokenText && (
              <div className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-sm">
                सुना गया: &ldquo;{spokenText}&rdquo;
              </div>
            )}

            {micError && <p className="text-xs font-bold text-rose-500">{micError}</p>}

            <input
              type="text"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder="माइक न हो तो ऊपर का वाक्य यहाँ टाइप करें (Typed Fallback)..."
              className="w-full p-3.5 rounded-2xl border-2 border-slate-200 bg-white focus:border-sky-400 focus:outline-none text-sm font-bold text-slate-800"
            />
          </div>
        )}
      </main>

      <footer className="border-t-2 border-slate-200 bg-white px-4 py-4">
        <div className="max-w-2xl mx-auto flex justify-end">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={handleNext}
            className={`px-10 py-3.5 rounded-2xl font-black uppercase tracking-wide ${
              canSubmit
                ? 'btn-3d btn-3d-green cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {step + 1 < totalSteps ? 'आगे बढ़ें (Next)' : 'परिणाम देखें (Finish)'}
          </button>
        </div>
      </footer>
    </div>
  );
};
