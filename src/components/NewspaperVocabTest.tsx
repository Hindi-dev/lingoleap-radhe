import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Newspaper,
  Search,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { NEWSPAPER_WORDS } from '../data/newspaperVocab';
import {
  NEWSPAPER_CATEGORIES,
  NEWSPAPER_VOCAB_500,
  type NewspaperCsvWord,
} from '../data/newspaperVocab500';
import { useAppStore } from '../store/useAppStore';
import { getRandomPraise } from '../utils/praise';
import { sfx } from '../utils/sound';
import { speakEnglish } from '../utils/speech';

interface NewspaperVocabTestProps {
  onExit: () => void;
}

interface QuizItem {
  id: string;
  wordItem: NewspaperCsvWord;
  promptHi: string;
  promptEn: string;
  options: string[];
  correctAnswer: string;
  exampleSentence?: string;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

const EXAMPLE_BY_WORD = new Map(
  NEWSPAPER_WORDS.map((w) => [w.word.toLowerCase(), w.newspaperSentence])
);

function buildQuizFrom500(
  category: string,
  level: string,
  count: number = 10
): QuizItem[] {
  let pool = NEWSPAPER_VOCAB_500.filter((w) => {
    const matchCat = category === 'All' || w.category === category;
    const matchLvl = level === 'All' || w.cefrLevel === level;
    return matchCat && matchLvl;
  });

  if (pool.length < 4) {
    pool = NEWSPAPER_VOCAB_500;
  }

  const chosen = shuffle(pool).slice(0, Math.min(count, pool.length));

  return chosen.map((item, idx) => {
    const sameCatPool = NEWSPAPER_VOCAB_500.filter(
      (w) => w.id !== item.id && w.category === item.category
    );
    const distractorSource =
      sameCatPool.length >= 3
        ? sameCatPool
        : NEWSPAPER_VOCAB_500.filter((w) => w.id !== item.id);
    const distractors = shuffle(distractorSource).slice(0, 3);
    const exampleSentence = EXAMPLE_BY_WORD.get(item.word.toLowerCase());

    const mode = idx % 3;
    if (mode === 0) {
      // English word -> Hindi meaning
      return {
        id: `q500-${item.id}-hi`,
        wordItem: item,
        promptHi: 'इस अंग्रेज़ी शब्द का सही हिन्दी अर्थ चुनें:',
        promptEn: `${item.word} (${item.englishMeaning})`,
        options: shuffle([
          item.hindiMeaning,
          ...distractors.map((d) => d.hindiMeaning),
        ]),
        correctAnswer: item.hindiMeaning,
        exampleSentence,
      };
    }

    if (mode === 1) {
      // English definition -> Word
      return {
        id: `q500-${item.id}-def`,
        wordItem: item,
        promptHi: 'इस अर्थ के लिए सही अंग्रेज़ी अख़बार शब्द चुनें:',
        promptEn: `"${item.englishMeaning}"`,
        options: shuffle([item.word, ...distractors.map((d) => d.word)]),
        correctAnswer: item.word,
        exampleSentence,
      };
    }

    // Hindi meaning -> English word
    return {
      id: `q500-${item.id}-en`,
      wordItem: item,
      promptHi: 'इस हिन्दी अर्थ के लिए सही अंग्रेज़ी शब्द चुनें:',
      promptEn: item.hindiMeaning,
      options: shuffle([item.word, ...distractors.map((d) => d.word)]),
      correctAnswer: item.word,
      exampleSentence,
    };
  });
}

export const NewspaperVocabTest: React.FC<NewspaperVocabTestProps> = ({
  onExit,
}) => {
  const { earnGameReward, addMistakeBankItem } = useAppStore();

  const [view, setView] = useState<'quiz' | 'study' | 'result'>('quiz');
  const [category, setCategory] = useState<string>('All');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [studyQuery, setStudyQuery] = useState('');

  const [questions, setQuestions] = useState<QuizItem[]>(() =>
    buildQuizFrom500('All', 'All', 10)
  );
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [praiseText, setPraiseText] = useState('');

  const current = questions[idx];
  const isCorrect = selected === current?.correctAnswer;

  const regenerateQuiz = (nextCat: string, nextLvl: string) => {
    setCategory(nextCat);
    setLevelFilter(nextLvl);
    setQuestions(buildQuizFrom500(nextCat, nextLvl, 10));
    setIdx(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
  };

  const filteredStudyWords = useMemo(() => {
    const q = studyQuery.trim().toLowerCase();
    return NEWSPAPER_VOCAB_500.filter((w) => {
      const matchCat = category === 'All' || w.category === category;
      const matchLvl = levelFilter === 'All' || w.cefrLevel === levelFilter;
      const matchQuery =
        !q ||
        w.word.toLowerCase().includes(q) ||
        w.englishMeaning.toLowerCase().includes(q) ||
        w.hindiMeaning.includes(q);
      return matchCat && matchLvl && matchQuery;
    });
  }, [category, levelFilter, studyQuery]);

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
        prompt: `${current.wordItem.word} — ${current.wordItem.hindiMeaning}`,
        expectedAnswer: current.wordItem.word,
        userAnswer: selected,
        explanationHi: `${current.wordItem.word} (${current.wordItem.englishMeaning}) = ${current.wordItem.hindiMeaning}`,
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
      earnGameReward(score * 3 + 5, score >= 7 ? 10 : 4);
    }
  };

  if (view === 'study') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="bg-white border-b-2 border-slate-200 px-4 py-4 sticky top-0 z-10">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setView('quiz')}
              className="inline-flex items-center gap-1.5 text-sm font-black text-slate-600 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> टेस्ट पर वापस जाएं
            </button>
            <span className="text-xs font-black text-indigo-600">
              {filteredStudyWords.length} / {NEWSPAPER_VOCAB_500.length} Words
            </span>
          </div>
        </header>

        <main className="max-w-2xl w-full mx-auto px-4 py-5 space-y-4 pb-20">
          {/* Search + Filters */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={studyQuery}
              onChange={(e) => setStudyQuery(e.target.value)}
              placeholder="Search 500 newspaper words (English or Hindi)..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-slate-200 bg-white focus:border-indigo-400 focus:outline-none text-sm font-bold text-slate-800"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-extrabold text-slate-700"
            >
              <option value="All">All Categories (10)</option>
              {NEWSPAPER_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-extrabold text-slate-700"
            >
              <option value="All">All Levels</option>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B2">B2</option>
              <option value="C1">C1</option>
            </select>
          </div>

          <div className="space-y-2.5">
            {filteredStudyWords.slice(0, 100).map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-black text-slate-800">{w.word}</h3>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                      {w.cefrLevel}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                      {w.category}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 mt-0.5">
                    {w.englishMeaning}
                  </p>
                  <p className="text-sm font-extrabold text-emerald-700 mt-1">
                    {w.hindiMeaning}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakEnglish(w.word)}
                  className="p-2.5 rounded-xl bg-sky-100 text-sky-600 cursor-pointer shrink-0"
                  title="Listen"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {filteredStudyWords.length > 100 && (
              <p className="text-center text-xs font-bold text-slate-400 py-2">
                Showing first 100 matches — use Search or Category filter to narrow down.
              </p>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (view === 'result') {
    const pct = Math.round((score / questions.length) * 100);
    const grade =
      pct >= 80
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
              500-Word Newspaper Vocabulary Test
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
              <div className="text-2xl font-black text-sky-600">+{score >= 7 ? 10 : 4}</div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                regenerateQuiz(category, levelFilter);
                setView('quiz');
              }}
              className="w-full py-3.5 rounded-2xl font-black uppercase btn-3d btn-3d-blue cursor-pointer"
            >
              नया 10-शब्द टेस्ट दें (New Test)
            </button>
            <button
              type="button"
              onClick={() => setView('study')}
              className="w-full py-3.5 rounded-2xl font-black uppercase btn-3d btn-3d-white cursor-pointer"
            >
              500 शब्द पढ़ें (Study List)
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
      <header className="max-w-2xl w-full mx-auto px-4 pt-6 pb-3 flex items-center justify-between gap-3">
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
          <BookOpen className="w-3.5 h-3.5" /> 500 Words
        </button>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-3 space-y-5 pb-20">
        {/* Category & Level Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <select
              value={category}
              onChange={(e) => regenerateQuiz(e.target.value, levelFilter)}
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 bg-slate-50 text-xs font-extrabold text-slate-700"
            >
              <option value="All">All Categories (500 Words)</option>
              {NEWSPAPER_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={levelFilter}
              onChange={(e) => regenerateQuiz(category, e.target.value)}
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 bg-slate-50 text-xs font-extrabold text-slate-700"
            >
              <option value="All">All CEFR</option>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B2">B2</option>
              <option value="C1">C1</option>
            </select>
          </div>
          <span className="text-xs font-black text-slate-400">
            प्रश्न {idx + 1} / {questions.length}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-black inline-flex items-center gap-1.5">
            <Newspaper className="w-3.5 h-3.5" /> {current.wordItem.category}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black">
            CEFR {current.wordItem.cefrLevel}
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
              onClick={() => speakEnglish(current.wordItem.word)}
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
                <Sparkles className="w-3.5 h-3.5" /> {current.wordItem.word} (
                {current.wordItem.englishMeaning}) = {current.wordItem.hindiMeaning}
              </p>
              {current.exampleSentence && <p>📰 {current.exampleSentence}</p>}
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
