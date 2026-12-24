import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Newspaper,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  buildNewspaperVocabQuiz,
  NEWSPAPER_WORDS,
  type VocabQuizQuestion,
} from '../data/newspaperVocab';
import { useAppStore } from '../store/useAppStore';
import { getRandomPraise } from '../utils/praise';
import { sfx } from '../utils/sound';
import { speakEnglish } from '../utils/speech';

interface NewspaperVocabTestProps {
  onExit: () => void;
}

export const NewspaperVocabTest: React.FC<NewspaperVocabTestProps> = ({
  onExit,
}) => {
  const { showIpa, earnGameReward, addMistakeBankItem } = useAppStore();

  const [view, setView] = useState<'study' | 'quiz' | 'result'>('quiz');
  const [questions, setQuestions] = useState<VocabQuizQuestion[]>(() =>
    buildNewspaperVocabQuiz(8)
  );
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [praiseText, setPraiseText] = useState('');

  const current = questions[idx];
  const isCorrect = selected === current?.correctAnswer;

  const handleCheck = () => {
    if (!current || !selected) return;
    setChecked(true);
    if (selected === current.correctAnswer) {
      sfx.correct();
      setScore((s) => s + 1);
      const p = getRandomPraise();
      setPraiseText(`${p.en} ${p.hi}`);
    } else {
      sfx.wrong();
      addMistakeBankItem({
        id: `nw-${current.wordItem.id}`,
        conceptTag: 'newspaper_vocab',
        prompt: `${current.wordItem.word} — ${current.wordItem.meaningHi}`,
        expectedAnswer: current.wordItem.newspaperSentence,
        userAnswer: selected,
        explanationHi: `${current.wordItem.word} (${current.wordItem.meaningHi}): ${current.wordItem.sentenceHi}`,
      });
    }
  };

  const handleNext = () => {
    sfx.tap();
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setSelected(null);
      setChecked(false);
    } else {
      setView('result');
      sfx.complete();
      const pct = Math.round((score / questions.length) * 100);
      if (pct >= 60) {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.65 } });
      }
      earnGameReward(score * 3 + 5, score >= 6 ? 10 : 4);
    }
  };

  const handleRestart = () => {
    sfx.tap();
    setQuestions(buildNewspaperVocabQuiz(8));
    setIdx(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
    setView('quiz');
  };

  if (view === 'study') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="bg-white border-b-2 border-slate-200 px-4 py-4 sticky top-0 z-10">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <button
              type="button"
              onClick={() => setView('quiz')}
              className="inline-flex items-center gap-1.5 text-sm font-black text-slate-600 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> टेस्ट पर वापस जाएं
            </button>
            <span className="text-xs font-black text-indigo-600 uppercase">
              {NEWSPAPER_WORDS.length} Editorial Words
            </span>
          </div>
        </header>

        <main className="max-w-2xl w-full mx-auto px-4 py-6 space-y-3 pb-20">
          {NEWSPAPER_WORDS.map((w) => (
            <div
              key={w.id}
              className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-800">{w.word}</h3>
                    <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase">
                      {w.pos}
                    </span>
                    <span className="text-xs font-bold text-indigo-600">
                      ({w.synonymEn})
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-emerald-700 mt-0.5">
                    {w.meaningHi}
                  </p>
                  {showIpa && (
                    <p className="text-xs font-semibold text-slate-400">
                      {w.ipa} • {w.translitHi}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speakEnglish(w.word)}
                  className="p-2.5 rounded-xl bg-sky-100 text-sky-600 cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs bg-slate-50 rounded-xl p-2.5 border border-slate-100 space-y-0.5">
                <p className="font-bold text-slate-700">📰 {w.newspaperSentence}</p>
                <p className="font-semibold text-slate-500">{w.sentenceHi}</p>
              </div>
            </div>
          ))}
        </main>
      </div>
    );
  }

  if (view === 'result') {
    const pct = Math.round((score / questions.length) * 100);
    const grade =
      pct >= 85
        ? 'Editorial Pro! (संपादकीय विशेषज्ञ)'
        : pct >= 60
        ? 'Sharp Reader! (तेज़ पाठक)'
        : 'Keep Reading! (अभ्यास जारी रखें)';

    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full border-2 border-slate-200 rounded-3xl p-7 text-center space-y-6 shadow-lg"
        >
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-3xl bg-amber-100 flex items-center justify-center">
              <Trophy className="w-11 h-11 text-amber-500" />
            </div>
          </div>
          <div>
            <div className="text-xs font-black uppercase text-indigo-600">
              Indian Newspaper Vocabulary Test
            </div>
            <h2 className="text-2xl font-black text-slate-800 mt-1">{grade}</h2>
            <p className="text-sm font-bold text-slate-500 mt-1">
              आपने {questions.length} में से {score} सही उत्तर दिए ({pct}%)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
              <div className="text-xs font-black uppercase text-amber-600">XP</div>
              <div className="text-2xl font-black text-amber-600">+{score * 3 + 5}</div>
            </div>
            <div className="rounded-2xl border-2 border-sky-300 bg-sky-50 p-4">
              <div className="text-xs font-black uppercase text-sky-600">Gems</div>
              <div className="text-2xl font-black text-sky-600">+{score >= 6 ? 10 : 4}</div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleRestart}
              className="w-full py-3.5 rounded-2xl font-black uppercase btn-3d btn-3d-blue cursor-pointer"
            >
              नया टेस्ट दें (New 8-Word Test)
            </button>
            <button
              type="button"
              onClick={() => setView('study')}
              className="w-full py-3.5 rounded-2xl font-black uppercase btn-3d btn-3d-white cursor-pointer"
            >
              सभी {NEWSPAPER_WORDS.length} शब्द पढ़ें (Study List)
            </button>
            <button
              type="button"
              onClick={onExit}
              className="text-sm font-extrabold text-slate-500 hover:underline pt-1 cursor-pointer"
            >
              वापस जाएं (Exit)
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="max-w-2xl w-full mx-auto px-4 pt-6 pb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-black text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> वापस
        </button>

        <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-300"
            style={{ width: `${Math.round((idx / questions.length) * 100)}%` }}
          />
        </div>

        <button
          type="button"
          onClick={() => setView('study')}
          className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-black text-slate-700 inline-flex items-center gap-1 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" /> Study ({NEWSPAPER_WORDS.length})
        </button>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 space-y-6 pb-20">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-black inline-flex items-center gap-1.5">
            <Newspaper className="w-3.5 h-3.5" /> Indian Daily Newspaper Vocab
          </span>
          <span className="text-xs font-black text-slate-400">
            प्रश्न {idx + 1} / {questions.length}
          </span>
        </div>

        <div className="rounded-3xl border-2 border-slate-200 bg-slate-50 p-5 space-y-3">
          <h2 className="text-lg font-black text-slate-800">{current.promptHi}</h2>
          <div className="flex items-start justify-between gap-3 bg-white rounded-2xl p-4 border border-slate-200">
            <p className="text-lg font-bold text-slate-800 leading-relaxed">
              {current.promptEn}
            </p>
            <button
              type="button"
              onClick={() => speakEnglish(current.wordItem.newspaperSentence)}
              className="p-2.5 rounded-xl bg-sky-100 text-sky-600 shrink-0 cursor-pointer"
              title="Listen"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.options.map((opt) => {
            const active = selected === opt;
            return (
              <button
                key={opt}
                type="button"
                disabled={checked}
                onClick={() => {
                  sfx.tap();
                  setSelected(opt);
                }}
                className={`p-4 rounded-2xl border-2 text-left font-extrabold transition cursor-pointer ${
                  checked && opt === current.correctAnswer
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : checked && active && !isCorrect
                    ? 'border-rose-400 bg-rose-50 text-rose-700'
                    : active
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-800 shadow-[0_4px_0_#818cf8]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-[0_4px_0_#e2e8f0]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {!checked ? (
          <button
            type="button"
            disabled={!selected}
            onClick={handleCheck}
            className={`w-full py-4 rounded-2xl font-black uppercase ${
              selected
                ? 'btn-3d btn-3d-green cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            उत्तर जांचें (Check)
          </button>
        ) : (
          <div
            className={`rounded-2xl p-4 border-2 space-y-2.5 ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            <div className="font-black flex items-center gap-2">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>{praiseText}</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-600" />
                  <span>सही उत्तर: {current.correctAnswer}</span>
                </>
              )}
            </div>

            <div className="text-xs font-bold bg-white/80 rounded-xl p-3 space-y-1 text-slate-700">
              <p className="font-black text-indigo-700 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> {current.wordItem.word} ={' '}
                {current.wordItem.meaningHi} ({current.wordItem.synonymEn})
              </p>
              <p>📰 {current.wordItem.newspaperSentence}</p>
              <p className="text-slate-500">{current.wordItem.sentenceHi}</p>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-full py-3.5 rounded-xl font-black btn-3d btn-3d-blue cursor-pointer"
            >
              {idx + 1 < questions.length ? 'अगला प्रश्न (Next)' : 'परिणाम देखें (Finish)'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
