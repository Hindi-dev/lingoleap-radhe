import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Flame,
  Gamepad2,
  Heart,
  Puzzle,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { ALL_LESSONS, VOCABULARY } from '../data/curriculum';
import { useAppStore } from '../store/useAppStore';
import { sfx } from '../utils/sound';
import { getRandomCompletionPraise, getRandomPraise } from '../utils/praise';
import { normalizeText, speakEnglish } from '../utils/speech';
import { Mascot } from './Mascot';

type ActiveGame = 'menu' | 'match' | 'blitz' | 'scramble';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export const GamesHub: React.FC = () => {
  const [activeGame, setActiveGame] = useState<ActiveGame>('menu');

  if (activeGame === 'match') {
    return <MatchMadnessGame onExit={() => setActiveGame('menu')} />;
  }
  if (activeGame === 'blitz') {
    return <SpeedBlitzGame onExit={() => setActiveGame('menu')} />;
  }
  if (activeGame === 'scramble') {
    return <SentenceScrambleGame onExit={() => setActiveGame('menu')} />;
  }

  const games = [
    {
      id: 'match' as const,
      title: 'Match Madness',
      titleHi: 'सही जोड़ी मिलाओ!',
      desc: 'Tap matching English & Hindi pairs before the 45s timer runs out.',
      reward: '+20 XP • +5 Gems',
      gradient: 'from-purple-500 to-fuchsia-500',
      btnClass: 'btn-3d-blue',
      icon: <Sparkles className="w-7 h-7 text-white" />,
    },
    {
      id: 'blitz' as const,
      title: 'Speed Blitz',
      titleHi: 'तेज़ चुनौती (45s Arcade)',
      desc: 'Answer as many rapid-fire English ↔ Hindi questions as you can!',
      reward: '+2 XP / answer • +5 Gems',
      gradient: 'from-amber-500 to-orange-500',
      btnClass: 'btn-3d-gold',
      icon: <Zap className="w-7 h-7 text-white" />,
    },
    {
      id: 'scramble' as const,
      title: 'Sentence Scramble',
      titleHi: 'शब्द जोड़कर वाक्य बनाओ!',
      desc: 'Build 5 English sentences from scrambled tiles with 3 hearts.',
      reward: '+25 XP • +10 Gems',
      gradient: 'from-emerald-500 to-teal-500',
      btnClass: 'btn-3d-green',
      icon: <Puzzle className="w-7 h-7 text-white" />,
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-24">
      <div className="rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-6 flex items-center justify-between gap-4 shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-black uppercase">
            <Gamepad2 className="w-3.5 h-3.5" /> Play &amp; Learn
          </div>
          <h2 className="text-2xl font-black mt-1.5">Mini-Game Arcade</h2>
          <p className="text-sm font-bold opacity-90 mt-1">
            खेल-खेल में अंग्रेज़ी सीखें और Extra XP व Gems जीतें!
          </p>
        </div>
        <Mascot mood="cheering" size={74} className="shrink-0" />
      </div>

      <div className="grid gap-4">
        {games.map((g) => (
          <motion.div
            key={g.id}
            whileHover={{ y: -2 }}
            className="rounded-3xl border-2 border-slate-200 bg-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${g.gradient} flex items-center justify-center shrink-0 shadow-sm`}
              >
                {g.icon}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-black text-slate-800">{g.title}</h3>
                  <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                    {g.titleHi}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-500 mt-1">{g.desc}</p>
                <span className="inline-block mt-2 text-xs font-black text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                  Reward: {g.reward}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setActiveGame(g.id);
              }}
              className={`w-full sm:w-auto px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-wide btn-3d ${g.btnClass} shrink-0 cursor-pointer`}
            >
              Play
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 1. MATCH MADNESS (English <-> Hindi Pair Matching)
 * ========================================================================== */
const MatchMadnessGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const earnGameReward = useAppStore((s) => s.earnGameReward);

  const [round, setRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [selectedHi, setSelectedHi] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [finished, setFinished] = useState(false);

  const roundPairs = useMemo(() => {
    return shuffle(VOCABULARY).slice(0, 5);
  }, [round]);

  const leftItems = useMemo(() => shuffle(roundPairs), [roundPairs]);
  const rightItems = useMemo(() => shuffle(roundPairs), [roundPairs]);

  useEffect(() => {
    if (finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      if (score > 0) {
        sfx.complete();
        earnGameReward(Math.min(25, score * 2), score >= 6 ? 5 : 2);
      }
      return;
    }
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timeLeft, finished, score, earnGameReward]);

  useEffect(() => {
    if (!selectedEn || !selectedHi) return;
    if (selectedEn === selectedHi) {
      sfx.correct();
      const nextMatched = [...matchedIds, selectedEn];
      setMatchedIds(nextMatched);
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      setSelectedEn(null);
      setSelectedHi(null);

      if (nextMatched.length === roundPairs.length) {
        if (round < 2) {
          setTimeout(() => {
            setMatchedIds([]);
            setRound((r) => r + 1);
          }, 350);
        } else {
          setFinished(true);
          sfx.complete();
          confetti({ particleCount: 80, spread: 70, origin: { y: 0.65 } });
          earnGameReward(20, 5);
        }
      }
    } else {
      sfx.wrong();
      setCombo(0);
      setWrongFlash(true);
      const t = setTimeout(() => {
        setWrongFlash(false);
        setSelectedEn(null);
        setSelectedHi(null);
      }, 350);
      return () => clearTimeout(t);
    }
  }, [selectedEn, selectedHi, matchedIds, roundPairs.length, round, earnGameReward]);

  if (finished) {
    return (
      <GameResultCard
        title={score >= 10 ? 'Match Master!' : 'Time Up!'}
        subtitle={`You matched ${score} pairs!`}
        xp={score >= 10 ? 20 : Math.min(20, score * 2)}
        gems={score >= 10 ? 5 : score >= 5 ? 2 : 0}
        onReplay={() => {
          setRound(1);
          setTimeLeft(45);
          setScore(0);
          setCombo(0);
          setMatchedIds([]);
          setSelectedEn(null);
          setSelectedHi(null);
          setFinished(false);
        }}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center gap-3">
          {combo >= 2 && (
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-black inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-amber-500" /> {combo}x
            </span>
          )}
          <span
            className={`px-3 py-1 rounded-full text-sm font-black inline-flex items-center gap-1.5 ${
              timeLeft <= 10 ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-sky-100 text-sky-700'
            }`}
          >
            <Timer className="w-4 h-4" /> {timeLeft}s
          </span>
        </div>
      </div>

      <div className="text-center">
        <h2 className="text-2xl font-black text-slate-800">Match Madness • Round {round}/2</h2>
        <p className="text-sm font-semibold text-slate-500">
          अंग्रेज़ी और हिन्दी शब्दों की सही जोड़ी चुनें
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          {leftItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selectedEn === item.id;
            return (
              <button
                key={`en-${item.id}`}
                type="button"
                disabled={isMatched}
                onClick={() => {
                  sfx.tap();
                  speakEnglish(item.english);
                  setSelectedEn(item.id);
                }}
                className={`w-full p-4 rounded-2xl border-2 font-extrabold text-sm sm:text-base transition cursor-pointer flex items-center justify-between gap-2 ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-400 opacity-50 cursor-default'
                    : isSelected && wrongFlash
                    ? 'bg-rose-50 border-rose-400 text-rose-600'
                    : isSelected
                    ? 'bg-sky-50 border-sky-400 text-sky-700 shadow-[0_4px_0_#38bdf8]'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 shadow-[0_4px_0_#e2e8f0]'
                }`}
              >
                <span className="text-left">{item.english}</span>
                <Volume2 className="w-4 h-4 text-sky-500 shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          {rightItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selectedHi === item.id;
            return (
              <button
                key={`hi-${item.id}`}
                type="button"
                disabled={isMatched}
                onClick={() => {
                  sfx.tap();
                  setSelectedHi(item.id);
                }}
                className={`w-full p-4 rounded-2xl border-2 font-extrabold text-sm sm:text-base transition cursor-pointer text-left ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-400 opacity-50 cursor-default'
                    : isSelected && wrongFlash
                    ? 'bg-rose-50 border-rose-400 text-rose-600'
                    : isSelected
                    ? 'bg-sky-50 border-sky-400 text-sky-700 shadow-[0_4px_0_#38bdf8]'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 shadow-[0_4px_0_#e2e8f0]'
                }`}
              >
                {item.hindi}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. SPEED BLITZ (45-Second Rapid Quiz)
 * ========================================================================== */
const SpeedBlitzGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const earnGameReward = useAppStore((s) => s.earnGameReward);

  const questions = useMemo(() => {
    const mc = ALL_LESSONS.flatMap((l) => l.exercises).filter(
      (e) => (e.type === 'multiple-choice' || e.type === 'fill-blank') && e.options
    );
    return shuffle(mc);
  }, []);

  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [flash, setFlash] = useState<'none' | 'correct' | 'wrong'>('none');
  const [praiseBanner, setPraiseBanner] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      if (correct > 0) {
        sfx.complete();
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
        earnGameReward(correct * 2, correct >= 5 ? 5 : 2);
      }
      return;
    }
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timeLeft, finished, correct, earnGameReward]);

  const current = questions[idx % questions.length];

  const handleAnswer = (option: string) => {
    if (flash !== 'none' || finished) return;
    const isRight = option === current.correctAnswer;
    if (isRight) {
      sfx.correct();
      setCorrect((c) => c + 1);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      const p = getRandomPraise(nextCombo >= 3);
      setPraiseBanner(`${p.en} ${p.hi}`);
      setFlash('correct');
    } else {
      sfx.wrong();
      setCombo(0);
      setPraiseBanner('Try the next one! कोशिश करते रहो!');
      setFlash('wrong');
    }

    setTimeout(() => {
      setFlash('none');
      setIdx((i) => i + 1);
    }, 260);
  };

  if (finished) {
    return (
      <GameResultCard
        title="Speed Blitz Over!"
        subtitle={`${correct} correct answers • Best Combo: ${bestCombo}x`}
        xp={correct * 2}
        gems={correct >= 5 ? 5 : correct > 0 ? 2 : 0}
        onReplay={() => {
          setIdx(0);
          setTimeLeft(45);
          setCorrect(0);
          setCombo(0);
          setBestCombo(0);
          setFinished(false);
        }}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-black">
            Score: {correct}
          </span>
          {combo >= 2 && (
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-black">
              🔥 {combo}x
            </span>
          )}
          <span
            className={`px-3 py-1 rounded-full text-sm font-black inline-flex items-center gap-1 ${
              timeLeft <= 10 ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-amber-100 text-amber-700'
            }`}
          >
            <Timer className="w-4 h-4" /> {timeLeft}s
          </span>
        </div>
      </div>

      <div
        className={`rounded-3xl border-2 p-6 text-center transition ${
          flash === 'correct'
            ? 'bg-emerald-50 border-emerald-400'
            : flash === 'wrong'
            ? 'bg-rose-50 border-rose-400'
            : 'bg-white border-slate-200'
        }`}
      >
        {praiseBanner && flash !== 'none' && (
          <div
            className={`text-xs font-black uppercase mb-2 ${
              flash === 'correct' ? 'text-emerald-600' : 'text-rose-500'
            }`}
          >
            {praiseBanner}
          </div>
        )}
        <div className="text-xs font-black uppercase text-slate-400">{current.instructionHi}</div>
        <h3 className="text-2xl font-black text-slate-800 mt-2">{current.prompt}</h3>
        {current.promptSub && (
          <p className="text-sm font-bold text-slate-500 mt-1">{current.promptSub}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {current.options?.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleAnswer(opt)}
            className="p-4 rounded-2xl font-extrabold text-base btn-3d btn-3d-white text-left cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. SENTENCE SCRAMBLE RUSH (5-Puzzle Builder with 3 Hearts)
 * ========================================================================== */
const SentenceScrambleGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const earnGameReward = useAppStore((s) => s.earnGameReward);

  const puzzles = useMemo(() => {
    const bankExercises = ALL_LESSONS.flatMap((l) => l.exercises).filter(
      (e) => e.type === 'word-bank' && e.wordBank
    );
    return shuffle(bankExercises).slice(0, 5);
  }, []);

  const [idx, setIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [picked, setPicked] = useState<number[]>([]);
  const [solved, setSolved] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const current = puzzles[idx];
  const tiles = current?.wordBank ?? [];

  const handleCheck = () => {
    if (!current) return;
    const answer = picked.map((i) => tiles[i]).join(' ');
    const valid = [current.correctAnswer, ...(current.acceptedAnswers ?? [])].map(normalizeText);

    if (valid.includes(normalizeText(answer))) {
      sfx.correct();
      if (current.audioText) speakEnglish(current.audioText);
      const nextSolved = solved + 1;
      setSolved(nextSolved);
      setFeedback('correct');

      setTimeout(() => {
        setFeedback(null);
        setPicked([]);
        if (idx + 1 < puzzles.length) {
          setIdx((i) => i + 1);
        } else {
          setFinished(true);
          sfx.complete();
          confetti({ particleCount: 90, spread: 75, origin: { y: 0.65 } });
          earnGameReward(25, 10);
        }
      }, 650);
    } else {
      sfx.wrong();
      const nextLives = lives - 1;
      setLives(nextLives);
      setFeedback('wrong');

      setTimeout(() => {
        setFeedback(null);
        setPicked([]);
        if (nextLives <= 0) {
          setFinished(true);
          if (solved > 0) earnGameReward(solved * 4, 2);
        }
      }, 650);
    }
  };

  if (finished) {
    return (
      <GameResultCard
        title={lives > 0 ? 'Puzzle Champion!' : 'Out of Lives!'}
        subtitle={`You built ${solved} of ${puzzles.length} sentences!`}
        xp={lives > 0 ? 25 : solved * 4}
        gems={lives > 0 ? 10 : solved > 0 ? 2 : 0}
        onReplay={() => {
          setIdx(0);
          setLives(3);
          setPicked([]);
          setSolved(0);
          setFinished(false);
        }}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs font-black text-slate-500">
            Puzzle {idx + 1} / {puzzles.length}
          </span>
          <div className="flex items-center gap-1 text-rose-500">
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`w-5 h-5 ${i < lives ? 'fill-rose-500' : 'text-slate-300'}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 text-center">
        <div className="text-xs font-black uppercase text-emerald-600">Translate into English</div>
        <h3 className="text-2xl font-black text-slate-800 mt-1">{current.prompt}</h3>
      </div>

      <div
        className={`min-h-[76px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap gap-2 items-center transition ${
          feedback === 'correct'
            ? 'bg-emerald-50 border-emerald-400'
            : feedback === 'wrong'
            ? 'bg-rose-50 border-rose-400'
            : 'bg-slate-50 border-slate-300'
        }`}
      >
        {picked.length === 0 ? (
          <span className="text-sm font-semibold text-slate-400 px-2">
            Tap words below to form the sentence...
          </span>
        ) : (
          picked.map((tileIdx) => (
            <button
              key={`tray-${tileIdx}`}
              type="button"
              onClick={() => {
                sfx.tap();
                setPicked((p) => p.filter((x) => x !== tileIdx));
              }}
              className="px-4 py-2 rounded-xl font-bold btn-3d btn-3d-white cursor-pointer"
            >
              {tiles[tileIdx]}
            </button>
          ))
        )}
      </div>

      <div className="flex flex-wrap gap-2.5 justify-center">
        {tiles.map((word, tileIdx) => {
          const used = picked.includes(tileIdx);
          return (
            <button
              key={`tile-${tileIdx}`}
              type="button"
              disabled={used}
              onClick={() => {
                sfx.tap();
                setPicked((p) => [...p, tileIdx]);
              }}
              className={`px-4 py-2.5 rounded-xl font-bold ${
                used
                  ? 'bg-slate-200 text-transparent border-2 border-slate-200 cursor-default select-none'
                  : 'btn-3d btn-3d-white cursor-pointer'
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={picked.length === 0}
        onClick={handleCheck}
        className={`w-full py-4 rounded-2xl font-black uppercase tracking-wide ${
          picked.length > 0
            ? 'btn-3d btn-3d-green cursor-pointer'
            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
        }`}
      >
        Check Sentence
      </button>
    </div>
  );
};

/* ============================================================================
 * SHARED GAME RESULT CARD
 * ========================================================================== */
const GameResultCard: React.FC<{
  title: string;
  subtitle: string;
  xp: number;
  gems: number;
  onReplay: () => void;
  onExit: () => void;
}> = ({ title, subtitle, xp, gems, onReplay, onExit }) => {
  const praise = useMemo(() => getRandomCompletionPraise(), []);
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="max-w-md mx-auto bg-white border-2 border-slate-200 rounded-3xl p-8 text-center space-y-6 mt-6 shadow-lg"
    >
      <div className="flex justify-center">
        <div className="w-20 h-20 rounded-3xl bg-amber-100 flex items-center justify-center">
          <Trophy className="w-11 h-11 text-amber-500" />
        </div>
      </div>
      <div>
        <div className="text-xs font-black uppercase text-emerald-600 mb-1">
          {praise.en} • {praise.hi}
        </div>
        <h2 className="text-3xl font-black text-slate-800">{title}</h2>
        <p className="text-slate-500 font-bold mt-1">{subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
          <div className="text-xs font-black uppercase text-amber-600">XP Earned</div>
          <div className="text-2xl font-black text-amber-600 mt-1">+{xp}</div>
        </div>
        <div className="rounded-2xl border-2 border-sky-300 bg-sky-50 p-4">
          <div className="text-xs font-black uppercase text-sky-600">Gems Earned</div>
          <div className="text-2xl font-black text-sky-600 mt-1">+{gems}</div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onReplay}
          className="flex-1 py-3.5 rounded-2xl font-black uppercase btn-3d btn-3d-blue cursor-pointer"
        >
          Play Again
        </button>
        <button
          type="button"
          onClick={onExit}
          className="flex-1 py-3.5 rounded-2xl font-black uppercase btn-3d btn-3d-white cursor-pointer"
        >
          All Games
        </button>
      </div>
    </motion.div>
  );
};
