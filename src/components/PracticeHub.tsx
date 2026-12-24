import React from 'react';
import {
  BookCheck,
  Dumbbell,
  FileText,
  Flame,
  Headphones,
  Heart,
  HelpCircle,
  Newspaper,
  Play,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { ALL_LESSONS, UNITS } from '../data/curriculum';
import { useAppStore } from '../store/useAppStore';
import type { Exercise, Lesson } from '../types/curriculum';
import {
  buildAdaptivePracticeExercises,
  evaluateAdaptiveProfile,
} from '../utils/adaptive';
import { sfx } from '../utils/sound';
import { Mascot } from './Mascot';

interface PracticeHubProps {
  onStartPractice: (lesson: Lesson) => void;
  onStartNewspaperVocab?: () => void;
  onStartCefrWrittenTest?: () => void;
}

function pickRandom(exercises: Exercise[], count: number): Exercise[] {
  return [...exercises].sort(() => Math.random() - 0.5).slice(0, count);
}

export const PracticeHub: React.FC<PracticeHubProps> = ({
  onStartPractice,
  onStartNewspaperVocab,
  onStartCefrWrittenTest,
}) => {
  const {
    mistakes,
    hearts,
    maxHearts,
    gems,
    xp,
    completedLessons,
    startingLevel,
    refillHeartsWithGems,
  } = useAppStore();

  const adaptive = evaluateAdaptiveProfile(
    completedLessons,
    xp,
    startingLevel,
    mistakes.length
  );

  const launchDrill = (
    id: string,
    title: string,
    titleHi: string,
    description: string,
    pool: Exercise[],
    count: number = 6
  ) => {
    sfx.tap();
    const selected = pickRandom(pool, count);
    onStartPractice({
      id,
      unitId: 'practice',
      title,
      titleHi,
      description,
      xpReward: 10,
      exercises: selected,
    });
  };

  const allExercises = ALL_LESSONS.flatMap((l) => l.exercises);

  const tensesPool = UNITS.filter((u) => u.id === 'unit-3' || u.id === 'unit-1')
    .flatMap((u) => u.lessons)
    .flatMap((l) => l.exercises);

  const articlesPrepPool = ALL_LESSONS.filter((l) =>
    ['u3-l3', 'u4g-l1', 'u5u-l3'].includes(l.id)
  ).flatMap((l) => l.exercises);

  const modalsCondPool = ALL_LESSONS.filter((l) =>
    ['u4g-l2', 'u4g-l3', 'u5u-l1', 'u5u-l2'].includes(l.id)
  ).flatMap((l) => l.exercises);

  const audioSpeakPool = allExercises.filter(
    (e) => e.type === 'listening' || e.type === 'speaking'
  );

  const topicDrills = [
    {
      id: 'drill-mega',
      title: 'Daily 7-Question Mega Mix',
      titleHi: 'सभी विषयों का मिश्रित अभ्यास',
      desc: 'A fun randomized mix across all 18 English–Hindi lessons.',
      icon: <Sparkles className="w-6 h-6" />,
      badge: '7 Qs • +1 ❤️',
      color: 'bg-emerald-100 text-emerald-600',
      btnClass: 'btn-3d-green',
      pool: allExercises,
      count: 7,
    },
    {
      id: 'drill-tenses',
      title: 'Tenses & Verbs Drill',
      titleHi: 'काल (Present, Past, Future) अभ्यास',
      desc: 'Master is/am/are, past tense actions, and future plans.',
      icon: <Zap className="w-6 h-6" />,
      badge: '6 Qs • Grammar',
      color: 'bg-purple-100 text-purple-600',
      btnClass: 'btn-3d-blue',
      pool: tensesPool,
      count: 6,
    },
    {
      id: 'drill-articles',
      title: 'Articles, Prepositions & Error Fix',
      titleHi: 'A/An/The, In/On/At और आम गलतियाँ',
      desc: 'Practice tricky articles, prepositions, and common Indian-English fixes.',
      icon: <BookCheck className="w-6 h-6" />,
      badge: '6 Qs • Accuracy',
      color: 'bg-sky-100 text-sky-600',
      btnClass: 'btn-3d-blue',
      pool: articlesPrepPool,
      count: 6,
    },
    {
      id: 'drill-modals',
      title: 'Modals, Questions & Conditionals',
      titleHi: 'Can/Should, Wh-सवाल और If-वाक्य',
      desc: 'Practice polite requests, connectors, and conditional sentences.',
      icon: <HelpCircle className="w-6 h-6" />,
      badge: '6 Qs • Usage',
      color: 'bg-amber-100 text-amber-600',
      btnClass: 'btn-3d-gold',
      pool: modalsCondPool,
      count: 6,
    },
    {
      id: 'drill-audio',
      title: 'Listening & Speaking Boost',
      titleHi: 'सुनने और बोलने का विशेष अभ्यास',
      desc: 'Train your ear and pronunciation with pure audio & mic challenges.',
      icon: <Headphones className="w-6 h-6" />,
      badge: '6 Qs • Fluency',
      color: 'bg-rose-100 text-rose-600',
      btnClass: 'btn-3d-red',
      pool: audioSpeakPool,
      count: 6,
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-24">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white p-6 flex items-center justify-between gap-4 shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-black uppercase">
            <Flame className="w-3.5 h-3.5" /> Unlimited Practice
          </div>
          <h2 className="text-2xl font-black mt-1">Practice Hub</h2>
          <p className="text-sm font-bold opacity-90 mt-1">
            बिना Heart खोए व्याकरण, बोलचाल और सुनने का अभ्यास करें!
          </p>
        </div>
        <Mascot mood="happy" size={72} className="shrink-0" />
      </div>

      {/* CEFR Written Level-Check Test Generator Card */}
      {onStartCefrWrittenTest && (
        <div className="rounded-3xl border-2 border-teal-300 bg-gradient-to-br from-teal-50 via-white to-emerald-50 p-5 space-y-3 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-[0_3px_0_#0f766e]">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-800">
                  CEFR लिखित स्तर परीक्षण (Written Test Generator)
                </h3>
                <p className="text-xs font-bold text-teal-700">
                  नवीनतम CEFR दिशानिर्देशों (A1–C1) पर आधारित नया लिखित टेस्ट जनरेट करें, प्रिंट/कॉपी करें और तुरंत स्कोर पाएं!
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onStartCefrWrittenTest();
            }}
            className="w-full py-3.5 rounded-2xl font-black uppercase tracking-wide btn-3d btn-3d-green cursor-pointer"
          >
            CEFR लिखित टेस्ट जनरेट करें (Generate Written Test)
          </button>
        </div>
      )}

      {/* Newspaper Vocabulary Enhancement Test Card */}
      {onStartNewspaperVocab && (
        <div className="rounded-3xl border-2 border-indigo-300 bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-5 space-y-3 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-[0_3px_0_#4338ca]">
                <Newspaper className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-800">
                  अख़बार शब्दावली टेस्ट (Newspaper Vocab Test)
                </h3>
                <p className="text-xs font-bold text-indigo-700">
                  भारतीय अंग्रेज़ी अख़बारों (The Hindu, Indian Express, TOI) के 500 प्रमुख शब्द (10 श्रेणियाँ, A2–C1) सीखें और टेस्ट दें!
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onStartNewspaperVocab();
            }}
            className="w-full py-3.5 rounded-2xl font-black uppercase tracking-wide btn-3d btn-3d-blue cursor-pointer"
          >
            शब्दावली टेस्ट शुरू करें (Start Vocab Test)
          </button>
        </div>
      )}

      {/* Adaptive Smart Practice Card */}
      <div className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-6 space-y-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#58cc02] text-white flex items-center justify-center font-black text-lg shadow-[0_3px_0_#46a302] shrink-0">
              {adaptive.level}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-slate-800">{adaptive.title}</h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-black">
                  <TrendingUp className="w-3 h-3" /> {adaptive.avgAccuracy}% Accuracy
                </span>
              </div>
              <p className="text-xs font-bold text-emerald-700">{adaptive.titleHi}</p>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
            <span>
              {adaptive.nextLevel
                ? `Progress to ${adaptive.nextLevel}`
                : 'Maximum Level Reached!'}
            </span>
            <span>{adaptive.progressToNextPct}%</span>
          </div>
          <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#58cc02] rounded-full transition-all duration-500"
              style={{ width: `${adaptive.progressToNextPct}%` }}
            />
          </div>
        </div>

        <div className="text-xs font-semibold text-slate-600 bg-white/80 rounded-2xl p-3 border border-slate-200">
          <p className="font-bold text-slate-800">{adaptive.recommendation}</p>
          <p className="text-slate-500 mt-0.5">{adaptive.recommendationHi}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.tap();
            const exercises = buildAdaptivePracticeExercises(adaptive, mistakes);
            onStartPractice({
              id: `adaptive-${adaptive.level}`,
              unitId: 'practice',
              title: `Adaptive Practice (${adaptive.level})`,
              titleHi: `${adaptive.level} स्तर के अनुसार अभ्यास`,
              description: adaptive.recommendation,
              xpReward: 15,
              exercises,
            });
          }}
          className="w-full py-4 rounded-2xl font-black uppercase tracking-wide btn-3d btn-3d-green cursor-pointer flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          Start {adaptive.level} Smart Practice (+1 ❤️)
        </button>
      </div>

      {/* Heart Status Card */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-500 flex items-center justify-center">
            <Heart className="w-7 h-7 fill-rose-500" />
          </div>
          <div>
            <div className="font-black text-slate-800 text-lg">
              Hearts: {hearts} / {maxHearts}
            </div>
            <div className="text-xs font-bold text-slate-500">
              Finish any drill below to restore +1 Heart &amp; earn +10 XP
            </div>
          </div>
        </div>

        {hearts < maxHearts && (
          <button
            type="button"
            disabled={gems < 20}
            onClick={() => {
              if (refillHeartsWithGems()) sfx.correct();
            }}
            className={`px-5 py-2.5 rounded-xl font-extrabold text-sm ${
              gems >= 20
                ? 'btn-3d btn-3d-blue cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Full Refill (20 Gems)
          </button>
        )}
      </div>

      {/* Mistake Review Card */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800">Mistake Review</h3>
              <p className="text-sm font-semibold text-slate-500">
                {mistakes.length > 0
                  ? `You have ${mistakes.length} saved mistake${mistakes.length > 1 ? 's' : ''} to fix.`
                  : 'कोई गलती बाकी नहीं है! नीचे दिए गए Topic Drills खेलें।'}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-black">
            {mistakes.length} items
          </span>
        </div>

        <button
          type="button"
          disabled={mistakes.length === 0}
          onClick={() =>
            launchDrill(
              'practice-mistakes',
              'Mistake Review',
              'गलतियों का अभ्यास',
              'Review exercises you missed earlier.',
              mistakes,
              5
            )
          }
          className={`w-full py-3.5 rounded-2xl font-extrabold uppercase tracking-wide ${
            mistakes.length > 0
              ? 'btn-3d btn-3d-gold cursor-pointer'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          Review Mistakes (+1 Heart)
        </button>
      </div>

      {/* Topic-Focused Grammar & Usage Drills */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <Dumbbell className="w-5 h-5 text-slate-600" />
          <h3 className="text-lg font-black text-slate-800">
            Grammar &amp; Usage Drills ({topicDrills.length} Modes)
          </h3>
        </div>

        {topicDrills.map((drill) => (
          <div
            key={drill.id}
            className="rounded-3xl border-2 border-slate-200 bg-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl ${drill.color} flex items-center justify-center shrink-0`}
              >
                {drill.icon}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-black text-slate-800 text-base">{drill.title}</h4>
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {drill.badge}
                  </span>
                </div>
                <p className="text-xs font-bold text-indigo-600 mt-0.5">{drill.titleHi}</p>
                <p className="text-xs font-semibold text-slate-500 mt-1">{drill.desc}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                launchDrill(
                  drill.id,
                  drill.title,
                  drill.titleHi,
                  drill.desc,
                  drill.pool,
                  drill.count
                )
              }
              className={`w-full sm:w-auto px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wide btn-3d ${drill.btnClass} shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Practice
            </button>
          </div>
        ))}
      </div>

      {/* Practice Any Lesson Directly */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 space-y-4">
        <div>
          <h3 className="text-lg font-black text-slate-800">
            Practice Any Lesson ({ALL_LESSONS.length} Lessons)
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            Jump directly into any topic to revise without losing hearts!
          </p>
        </div>

        <div className="space-y-4">
          {UNITS.map((unit) => (
            <div key={unit.id} className="space-y-2">
              <div className="text-xs font-black uppercase tracking-wider text-slate-400">
                Unit {unit.number} ({unit.level}) • {unit.title}
              </div>
              <div className="flex flex-wrap gap-2">
                {unit.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      onStartPractice({
                        ...lesson,
                        id: `practice-${lesson.id}`,
                      });
                    }}
                    className="px-3.5 py-2 rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-extrabold text-slate-800">{lesson.title}</div>
                    <div className="text-[11px] font-semibold text-slate-500">{lesson.titleHi}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
