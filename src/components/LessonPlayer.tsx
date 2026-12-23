import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Heart,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Turtle,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { Exercise, Lesson } from '../types/curriculum';
import { sfx } from '../utils/sound';
import { getRandomCompletionPraise, getRandomPraise, type PraisePhrase } from '../utils/praise';
import { analyzeSpokenEnglish, type SpeakingAnalysis } from '../utils/speakingFeedback';
import {
  isSpeechRecognitionSupported,
  normalizeText,
  speakEnglish,
  startEnglishRecognition,
} from '../utils/speech';
import { Mascot } from './Mascot';

interface LessonPlayerProps {
  lesson: Lesson;
  isPractice?: boolean;
  onExit: () => void;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  isPractice = false,
  onExit,
}) => {
  const {
    hearts,
    gems,
    loseHeart,
    refillHeartsWithGems,
    earnHeartFromPractice,
    recordMistake,
    resolveMistake,
    completeLesson,
  } = useAppStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedWords, setSelectedWords] = useState<number[]>([]);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [speakingAnalysis, setSpeakingAnalysis] = useState<SpeakingAnalysis | null>(null);

  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [praise, setPraise] = useState<PraisePhrase>({ en: 'Awesome!', hi: 'बहुत बढ़िया!' });
  const [completionPraise, setCompletionPraise] = useState<PraisePhrase>({
    en: 'Amazing progress!',
    hi: 'शाबाश! आपने यह पाठ सफलतापूर्वक पूरा किया।',
  });

  const stopMicRef = useRef<(() => void) | null>(null);

  const exercises = lesson.exercises;
  const exercise: Exercise | undefined = exercises[currentIndex];
  const progressPct = isFinished
    ? 100
    : Math.round((currentIndex / Math.max(1, exercises.length)) * 100);

  // Shuffled or deterministic word bank list
  const wordBankTiles = useMemo(() => {
    return exercise?.wordBank ?? [];
  }, [exercise]);

  const playExerciseAudio = (text: string, slow: boolean = false) => {
    setAudioError(null);
    speakEnglish(text, slow, {
      onStart: () => setIsAudioPlaying(true),
      onEnd: () => setIsAudioPlaying(false),
      onError: (reason) => {
        setIsAudioPlaying(false);
        setAudioError(`Audio unavailable (${reason}). Check device volume or tap Skip.`);
      },
    });
  };

  // Reset per-question state and auto-play audio for listening exercises
  useEffect(() => {
    setSelectedOption(null);
    setSelectedWords([]);
    setTypedAnswer('');
    setSpokenTranscript('');
    setIsListeningMic(false);
    setMicError(null);
    setIsAudioPlaying(false);
    setAudioError(null);
    setSpeakingAnalysis(null);
    setStatus('idle');

    if (exercise?.type === 'listening' && exercise.audioText) {
      const textToSpeak = exercise.audioText;
      const t = setTimeout(() => playExerciseAudio(textToSpeak, false), 300);
      return () => clearTimeout(t);
    }
  }, [currentIndex, exercise]);

  useEffect(() => {
    return () => {
      stopMicRef.current?.();
    };
  }, []);

  const canCheck = useMemo(() => {
    if (!exercise || status !== 'idle') return false;
    switch (exercise.type) {
      case 'multiple-choice':
      case 'fill-blank':
        return selectedOption !== null;
      case 'word-bank':
        return selectedWords.length > 0;
      case 'listening':
        return typedAnswer.trim().length > 0;
      case 'speaking':
        return spokenTranscript.trim().length > 0;
      default:
        return false;
    }
  }, [exercise, status, selectedOption, selectedWords, typedAnswer, spokenTranscript]);

  const getUserAnswerString = (): string => {
    if (!exercise) return '';
    switch (exercise.type) {
      case 'multiple-choice':
      case 'fill-blank':
        return selectedOption ?? '';
      case 'word-bank':
        return selectedWords.map((i) => wordBankTiles[i]).join(' ');
      case 'listening':
        return typedAnswer.trim();
      case 'speaking':
        return spokenTranscript.trim();
      default:
        return '';
    }
  };

  const handleCheck = () => {
    if (!exercise || status !== 'idle') return;
    const userAns = getUserAnswerString();

    let isCorrect = false;
    if (exercise.type === 'speaking') {
      const analysis = analyzeSpokenEnglish(exercise.correctAnswer, userAns);
      setSpeakingAnalysis(analysis);
      isCorrect = analysis.isPass;
    } else {
      const normUser = normalizeText(userAns);
      const validSet = [
        exercise.correctAnswer,
        ...(exercise.acceptedAnswers ?? []),
      ].map(normalizeText);
      isCorrect = validSet.includes(normUser);
    }

    if (isCorrect) {
      sfx.correct();
      const nextCombo = combo + 1;
      setPraise(getRandomPraise(nextCombo >= 3));
      setStatus('correct');
      setCorrectCount((c) => c + 1);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      if (isPractice) {
        resolveMistake(exercise.id);
      }
    } else {
      sfx.wrong();
      setStatus('wrong');
      setCombo(0);
      if (!isPractice) {
        recordMistake(exercise);
        loseHeart();
        if (hearts - 1 <= 0) {
          setOutOfHearts(true);
        }
      }
    }
  };

  const handleContinue = () => {
    if (outOfHearts && !isPractice) return;
    sfx.tap();

    if (currentIndex + 1 < exercises.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      finishLesson();
    }
  };

  const handleSkip = () => {
    if (status !== 'idle') return;
    sfx.tap();
    if (currentIndex + 1 < exercises.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      finishLesson();
    }
  };

  const finishLesson = () => {
    setCompletionPraise(getRandomCompletionPraise());
    setIsFinished(true);
    sfx.complete();
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.65 },
    });

    const accuracy = Math.round((correctCount / Math.max(1, exercises.length)) * 100);
    if (isPractice) {
      earnHeartFromPractice();
    } else {
      const bonusXp = maxCombo >= 3 ? 5 : 0;
      completeLesson(lesson.id, lesson.xpReward + bonusXp, accuracy);
    }
  };

  const handleToggleWord = (tileIndex: number) => {
    if (status !== 'idle') return;
    sfx.tap();
    setSelectedWords((prev) =>
      prev.includes(tileIndex)
        ? prev.filter((i) => i !== tileIndex)
        : [...prev, tileIndex]
    );
  };

  const handleStartMic = () => {
    if (!isSpeechRecognitionSupported()) {
      setMicError('Speech recognition is not supported in this browser. Tap "Can\'t speak now" below.');
      return;
    }
    setMicError(null);
    setIsListeningMic(true);
    stopMicRef.current = startEnglishRecognition(
      (transcript) => {
        setSpokenTranscript(transcript);
      },
      (err) => {
        setMicError(`Mic issue (${err}). You can try again or skip speaking.`);
      },
      () => {
        setIsListeningMic(false);
      }
    );
  };

  // Completion Screen
  if (isFinished) {
    const accuracy = Math.round((correctCount / Math.max(1, exercises.length)) * 100);
    const earnedXp = isPractice ? 10 : lesson.xpReward + (maxCombo >= 3 ? 5 : 0);

    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full text-center space-y-6"
        >
          <div className="flex justify-center">
            <Mascot mood="cheering" size={120} />
          </div>

          <div>
            <h1 className="text-3xl font-black text-amber-500">
              {isPractice ? 'Practice Complete!' : completionPraise.en}
            </h1>
            <p className="text-slate-500 font-bold mt-1">
              {isPractice
                ? 'बहुत बढ़िया! आपने +1 Heart और +10 XP कमाया।'
                : completionPraise.hi}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
              <div className="text-xs font-extrabold uppercase text-amber-600">Total XP</div>
              <div className="text-2xl font-black text-amber-600 mt-1">+{earnedXp}</div>
            </div>
            <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4">
              <div className="text-xs font-extrabold uppercase text-emerald-600">Accuracy</div>
              <div className="text-2xl font-black text-emerald-600 mt-1">{accuracy}%</div>
            </div>
            <div className="rounded-2xl border-2 border-sky-300 bg-sky-50 p-4">
              <div className="text-xs font-extrabold uppercase text-sky-600">Best Combo</div>
              <div className="text-2xl font-black text-sky-600 mt-1">{maxCombo}x</div>
            </div>
          </div>

          <button
            onClick={() => {
              sfx.tap();
              onExit();
            }}
            className="w-full py-4 rounded-2xl font-extrabold text-lg uppercase tracking-wide btn-3d btn-3d-green cursor-pointer"
          >
            Continue
          </button>
        </motion.div>
      </div>
    );
  }

  if (!exercise) return null;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top Bar */}
      <header className="max-w-3xl w-full mx-auto px-4 pt-6 pb-4 flex items-center gap-4">
        <button
          onClick={onExit}
          className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition cursor-pointer"
          aria-label="Close lesson"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Progress Bar */}
        <div className="flex-1 h-4 bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[#58cc02] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>

        {/* Hearts */}
        {!isPractice ? (
          <div className="flex items-center gap-1.5 font-extrabold text-rose-500">
            <Heart className="w-6 h-6 fill-rose-500 text-rose-500" />
            <span className="text-lg">{hearts}</span>
          </div>
        ) : (
          <div className="px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-extrabold uppercase">
            Practice
          </div>
        )}
      </header>

      {/* Main Exercise Area */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={exercise.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Instruction Header */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
                {exercise.instruction}
              </h2>
              <p className="text-slate-500 font-semibold mt-1">{exercise.instructionHi}</p>
            </div>

            {/* Prompt Bubble + Mascot */}
            {exercise.type !== 'listening' && (
              <div className="flex items-center gap-4">
                <Mascot
                  mood={status === 'correct' ? 'cheering' : status === 'wrong' ? 'sad' : 'thinking'}
                  size={72}
                  className="shrink-0"
                />
                <div className="relative bg-white border-2 border-slate-200 rounded-2xl px-5 py-4 shadow-sm flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xl font-bold text-slate-800">{exercise.prompt}</p>
                      {exercise.promptSub && (
                        <p className="text-sm font-semibold text-slate-500 mt-1">
                          {exercise.promptSub}
                        </p>
                      )}
                    </div>
                    {exercise.audioText && (
                      <button
                        type="button"
                        onClick={() => speakEnglish(exercise.audioText!)}
                        className="p-3 rounded-xl bg-sky-100 text-sky-600 hover:bg-sky-200 transition shrink-0 cursor-pointer"
                        title="Listen in English"
                      >
                        <Volume2 className="w-6 h-6" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Exercise Type 1 & 4: Multiple Choice & Fill in the Blank */}
            {(exercise.type === 'multiple-choice' || exercise.type === 'fill-blank') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {exercise.options?.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={status !== 'idle'}
                      onClick={() => {
                        sfx.tap();
                        setSelectedOption(option);
                      }}
                      className={`p-4 rounded-2xl text-left font-bold text-base border-2 transition cursor-pointer flex items-center gap-3 ${
                        isSelected
                          ? 'border-sky-400 bg-sky-50 text-sky-700 shadow-[0_4px_0_#38bdf8]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-[0_4px_0_#e2e8f0]'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          isSelected
                            ? 'border-sky-400 bg-sky-500 text-white'
                            : 'border-slate-200 text-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Exercise Type 2: Word Bank */}
            {exercise.type === 'word-bank' && (
              <div className="space-y-6 pt-2">
                {/* Answer Tray */}
                <div className="min-h-[76px] rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-3 flex flex-wrap gap-2 items-center">
                  {selectedWords.length === 0 ? (
                    <span className="text-slate-400 font-semibold text-sm px-2">
                      Tap words below in the correct order...
                    </span>
                  ) : (
                    selectedWords.map((tileIdx) => (
                      <button
                        key={`tray-${tileIdx}`}
                        type="button"
                        disabled={status !== 'idle'}
                        onClick={() => handleToggleWord(tileIdx)}
                        className="px-4 py-2.5 rounded-xl font-bold text-slate-800 btn-3d btn-3d-white cursor-pointer"
                      >
                        {wordBankTiles[tileIdx]}
                      </button>
                    ))
                  )}
                </div>

                {/* Word Pool */}
                <div className="flex flex-wrap gap-2.5 justify-center">
                  {wordBankTiles.map((word, idx) => {
                    const isUsed = selectedWords.includes(idx);
                    return (
                      <button
                        key={`pool-${idx}`}
                        type="button"
                        disabled={isUsed || status !== 'idle'}
                        onClick={() => handleToggleWord(idx)}
                        className={`px-4 py-2.5 rounded-xl font-bold transition ${
                          isUsed
                            ? 'bg-slate-200 text-transparent border-2 border-slate-200 shadow-none cursor-default select-none'
                            : 'btn-3d btn-3d-white cursor-pointer'
                        }`}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Exercise Type 3: Listening Comprehension */}
            {exercise.type === 'listening' && (
              <div className="space-y-5 pt-2">
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => exercise.audioText && playExerciseAudio(exercise.audioText, false)}
                    className={`w-24 h-24 rounded-3xl btn-3d btn-3d-blue flex items-center justify-center cursor-pointer ${
                      isAudioPlaying ? 'ring-4 ring-sky-300 scale-105' : ''
                    }`}
                    title="Play normal speed"
                  >
                    <Volume2 className={`w-11 h-11 ${isAudioPlaying ? 'animate-pulse' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => exercise.audioText && playExerciseAudio(exercise.audioText, true)}
                    className="w-16 h-16 rounded-2xl btn-3d btn-3d-white flex flex-col items-center justify-center text-sky-600 cursor-pointer"
                    title="Play slowly"
                  >
                    <Turtle className="w-6 h-6" />
                    <span className="text-[10px] font-extrabold uppercase mt-0.5">Slow</span>
                  </button>
                </div>

                {audioError && (
                  <p className="text-center text-xs font-bold text-rose-500">{audioError}</p>
                )}

                {exercise.promptSub && (
                  <p className="text-center text-sm font-bold text-slate-500">
                    {exercise.promptSub}
                  </p>
                )}

                <input
                  type="text"
                  value={typedAnswer}
                  disabled={status !== 'idle'}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && canCheck) handleCheck();
                  }}
                  placeholder="Type what you hear in English..."
                  className="w-full p-4 rounded-2xl border-2 border-slate-200 bg-slate-50 focus:bg-white focus:border-sky-400 focus:outline-none text-lg font-bold text-slate-800"
                />
              </div>
            )}

            {/* Exercise Type 5: Speaking Practice */}
            {exercise.type === 'speaking' && (
              <div className="space-y-4 pt-2 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2.5 w-full max-w-sm">
                    <button
                      type="button"
                      disabled={status !== 'idle' || isListeningMic}
                      onClick={handleStartMic}
                      className={`flex-1 py-4 px-6 rounded-2xl font-extrabold text-base flex items-center justify-center gap-3 btn-3d cursor-pointer ${
                        isListeningMic ? 'btn-3d-red animate-pulse' : 'btn-3d-blue'
                      }`}
                    >
                      {isListeningMic ? (
                        <>
                          <MicOff className="w-5 h-5" />
                          Listening... Speak now
                        </>
                      ) : (
                        <>
                          <Mic className="w-5 h-5" />
                          Tap to Speak
                        </>
                      )}
                    </button>

                    {exercise.audioText && (
                      <button
                        type="button"
                        onClick={() => playExerciseAudio(exercise.audioText!, true)}
                        className="py-4 px-4 rounded-2xl btn-3d btn-3d-white text-sky-600 flex items-center justify-center cursor-pointer"
                        title="Hear slow pronunciation first"
                      >
                        <Turtle className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {spokenTranscript && (
                    <div className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm">
                      Heard: &ldquo;{spokenTranscript}&rdquo;
                    </div>
                  )}

                  {speakingAnalysis && (
                    <div className="w-full max-w-md rounded-2xl border-2 border-slate-200 bg-slate-50 p-3.5 text-left space-y-2">
                      <div className="flex items-center justify-between text-xs font-black text-slate-600">
                        <span>Word Match</span>
                        <span>{speakingAnalysis.accuracyPct}%</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {speakingAnalysis.wordResults.map((wr, i) => (
                          <span
                            key={`${wr.word}-${i}`}
                            className={`px-2 py-0.5 rounded-lg text-xs font-extrabold ${
                              wr.matched
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-800 underline decoration-wavy'
                            }`}
                          >
                            {wr.word}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {micError && (
                    <p className="text-xs font-bold text-rose-500 max-w-sm">{micError}</p>
                  )}

                  <button
                    type="button"
                    onClick={handleSkip}
                    disabled={status !== 'idle'}
                    className="text-sm font-bold text-slate-400 hover:text-slate-600 underline cursor-pointer"
                  >
                    Can&apos;t speak now? Skip this exercise
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Check / Feedback Drawer */}
      <footer
        className={`border-t-2 transition-colors ${
          status === 'correct'
            ? 'bg-[#d7ffb8] border-[#b8f28b]'
            : status === 'wrong'
            ? 'bg-[#ffdfe0] border-[#ffc1c2]'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="max-w-3xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          {status === 'idle' ? (
            <>
              <button
                type="button"
                onClick={handleSkip}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl font-extrabold uppercase tracking-wide btn-3d btn-3d-white text-slate-500 cursor-pointer"
              >
                Skip
              </button>
              <button
                type="button"
                disabled={!canCheck}
                onClick={handleCheck}
                className={`w-full sm:w-auto px-12 py-3.5 rounded-2xl font-extrabold uppercase tracking-wide transition ${
                  canCheck
                    ? 'btn-3d btn-3d-green cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Check
              </button>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3 w-full sm:w-auto">
                {status === 'correct' ? (
                  <CheckCircle2 className="w-9 h-9 text-[#58a700] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-9 h-9 text-[#ea2b2b] shrink-0 mt-0.5" />
                )}
                <div>
                  <div
                    className={`text-xl font-black flex items-center gap-2 ${
                      status === 'correct' ? 'text-[#58a700]' : 'text-[#ea2b2b]'
                    }`}
                  >
                    {status === 'correct' ? `${praise.en} ${praise.hi}` : 'Correct solution:'}
                    {status === 'correct' && combo >= 2 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-black inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> {combo}x Combo
                      </span>
                    )}
                  </div>
                  {status === 'wrong' && (
                    <p className="font-extrabold text-[#ea2b2b] text-base mt-0.5">
                      {exercise.correctAnswer}
                    </p>
                  )}
                  <p
                    className={`text-sm font-bold mt-1 ${
                      status === 'correct' ? 'text-[#468800]' : 'text-[#c92222]'
                    }`}
                  >
                    {exercise.explanationHi}
                  </p>
                  {speakingAnalysis && (
                    <div className="mt-2 pt-2 border-t border-black/10 text-xs font-bold text-slate-700 space-y-0.5">
                      <p>💡 Fluency Tip: {speakingAnalysis.suggestionEn}</p>
                      <p className="text-slate-600">{speakingAnalysis.suggestionHi}</p>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleContinue}
                className={`w-full sm:w-auto px-10 py-3.5 rounded-2xl font-extrabold uppercase tracking-wide btn-3d cursor-pointer shrink-0 ${
                  status === 'correct' ? 'btn-3d-green' : 'btn-3d-red'
                }`}
              >
                Continue
              </button>
            </>
          )}
        </div>
      </footer>

      {/* Out of Hearts Modal */}
      {outOfHearts && !isPractice && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-5 shadow-2xl"
          >
            <div className="flex justify-center">
              <Mascot mood="sad" size={88} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-800">You ran out of hearts!</h3>
              <p className="text-slate-500 font-semibold text-sm mt-1">
                आपके सभी Hearts समाप्त हो गए हैं। आगे बढ़ने के लिए Gems का उपयोग करें या Practice करें।
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                disabled={gems < 20}
                onClick={() => {
                  if (refillHeartsWithGems()) {
                    sfx.correct();
                    setOutOfHearts(false);
                    handleContinue();
                  }
                }}
                className={`w-full py-3.5 rounded-2xl font-extrabold flex items-center justify-center gap-2 ${
                  gems >= 20
                    ? 'btn-3d btn-3d-blue cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Heart className="w-5 h-5 fill-current" />
                Refill 5 Hearts (20 Gems)
              </button>

              <button
                type="button"
                onClick={onExit}
                className="w-full py-3.5 rounded-2xl font-extrabold btn-3d btn-3d-white text-slate-600 flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Exit &amp; Earn Hearts in Practice
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
