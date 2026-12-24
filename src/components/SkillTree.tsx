import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  CalendarClock,
  Check,
  Lock,
  Mic,
  PenTool,
  Play,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { ALL_LESSONS, UNITS } from '../data/curriculum';
import { GRAMMAR_RULES } from '../data/grammarRules';
import { useAppStore } from '../store/useAppStore';
import type { CefrLevel, PracticeMode } from '../types/bhashasetu';
import type { Lesson, Unit } from '../types/curriculum';
import { evaluateAdaptiveProfile } from '../utils/adaptive';
import { sfx } from '../utils/sound';
import { Mascot } from './Mascot';

interface SkillTreeProps {
  onStartLesson: (lesson: Lesson) => void;
  onStartUnitMode: (
    mode: PracticeMode,
    cefrLevel: CefrLevel,
    unitId: string,
    ruleId?: string
  ) => void;
}

const UNIT_THEMES: Record<
  Unit['color'],
  { banner: string; nodeActive: string; nodeShadow: string; badge: string }
> = {
  green: {
    banner: 'bg-[#58cc02] text-white',
    nodeActive: 'bg-[#58cc02] text-white',
    nodeShadow: 'shadow-[0_6px_0_#46a302]',
    badge: 'bg-emerald-700/30 text-white',
  },
  blue: {
    banner: 'bg-[#1cb0f6] text-white',
    nodeActive: 'bg-[#1cb0f6] text-white',
    nodeShadow: 'shadow-[0_6px_0_#1899d6]',
    badge: 'bg-sky-800/30 text-white',
  },
  purple: {
    banner: 'bg-[#ce82ff] text-white',
    nodeActive: 'bg-[#a855f7] text-white',
    nodeShadow: 'shadow-[0_6px_0_#7e22ce]',
    badge: 'bg-purple-900/30 text-white',
  },
  orange: {
    banner: 'bg-[#ff9600] text-white',
    nodeActive: 'bg-[#ff9600] text-white',
    nodeShadow: 'shadow-[0_6px_0_#cc7800]',
    badge: 'bg-amber-900/25 text-white',
  },
};

const CEFR_SECTION_LABELS: Record<string, { hi: string; en: string }> = {
  A1: { hi: 'स्तर A1: नींव (Foundation)', en: 'CEFR A1: Foundation' },
  A2: { hi: 'स्तर A2: दैनिक जीवन (Daily Life)', en: 'CEFR A2: Daily Life' },
  B1: {
    hi: 'स्तर B1: कार्यस्थल और धाराप्रवाह (Workplace & Fluency)',
    en: 'CEFR B1: Workplace & Fluency',
  },
  B2: {
    hi: 'स्तर B2: पेशेवर और उन्नत (Professional & Advanced)',
    en: 'CEFR B2: Professional & Advanced',
  },
};

const NODE_OFFSETS = [0, -44, 44];

export const SkillTree: React.FC<SkillTreeProps> = ({
  onStartLesson,
  onStartUnitMode,
}) => {
  const {
    completedLessons,
    xp,
    startingLevel,
    currentCefrLevel,
    showEnglishGloss,
    mistakes,
    ruleMastery,
  } = useAppStore();

  const dueRules = GRAMMAR_RULES.filter((r) => {
    const m = ruleMastery[r.id];
    return !m || m.nextReviewAt <= Date.now();
  }).slice(0, 3);

  const adaptive = evaluateAdaptiveProfile(
    completedLessons,
    xp,
    startingLevel,
    mistakes.length
  );

  const firstUncompletedId =
    ALL_LESSONS.find((l) => completedLessons[l.id] === undefined)?.id ?? null;

  let lastCefrRendered = '';

  return (
    <div className="max-w-2xl mx-auto pb-24 space-y-8">
      {/* Adaptive Level Progress Banner */}
      <div className="rounded-3xl border-2 border-slate-200 bg-slate-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#58cc02] text-white font-black flex items-center justify-center shadow-[0_3px_0_#46a302] shrink-0">
            {currentCefrLevel}
          </div>
          <div>
            <div className="text-sm font-black text-slate-800 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#58cc02]" />
              {adaptive.titleHi} • {adaptive.completedCount}/{ALL_LESSONS.length} पाठ
            </div>
            {showEnglishGloss && (
              <div className="text-xs font-semibold text-slate-500">
                {adaptive.title} • Avg Accuracy: {adaptive.avgAccuracy}%
              </div>
            )}
          </div>
        </div>
        {adaptive.nextLevel && (
          <div className="w-full sm:w-40 space-y-1">
            <div className="flex justify-between text-[11px] font-black text-slate-500">
              <span>अगला स्तर: {adaptive.nextLevel}</span>
              <span>{adaptive.progressToNextPct}%</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#58cc02] rounded-full transition-all duration-500"
                style={{ width: `${adaptive.progressToNextPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Daily 20-Min Review Queue (Spaced Repetition) */}
      <div className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-purple-50 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-black text-slate-800 text-sm sm:text-base">
            <CalendarClock className="w-5 h-5 text-indigo-600" />
            <span>दैनिक 20-मिनट समीक्षा (Daily 20-Min Review)</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-black">
            {dueRules.length} Due
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {dueRules.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                sfx.tap();
                onStartUnitMode('superfluency', r.cefrLevel, r.unitId, r.id);
              }}
              className="px-3 py-2 rounded-xl border-2 border-indigo-200 bg-white hover:bg-indigo-50 text-left transition cursor-pointer"
            >
              <div className="text-xs font-black text-indigo-700 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {r.title}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">{r.titleHi}</div>
            </button>
          ))}
        </div>
      </div>

      {UNITS.map((unit) => {
        const theme = UNIT_THEMES[unit.color];
        const showCefrDivider = unit.level !== lastCefrRendered;
        lastCefrRendered = unit.level;
        const cefrMeta = CEFR_SECTION_LABELS[unit.level];

        return (
          <section key={unit.id} className="space-y-7">
            {showCefrDivider && cefrMeta && (
              <div className="flex items-center gap-3 pt-2">
                <div className="h-0.5 flex-1 bg-slate-200" />
                <span className="px-3.5 py-1 rounded-full bg-slate-800 text-white text-xs font-black tracking-wide">
                  {cefrMeta.hi}
                </span>
                <div className="h-0.5 flex-1 bg-slate-200" />
              </div>
            )}

            {/* Unit Banner + 4 In-Unit Practice Modes */}
            <div className={`rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 ${theme.banner}`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${theme.badge}`}>
                    यूनिट {unit.number} • CEFR {unit.level}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black mt-1.5">{unit.titleHi}</h2>
                  {showEnglishGloss && (
                    <p className="text-sm font-bold opacity-95">{unit.title}</p>
                  )}
                  <p className="text-xs font-semibold opacity-85 mt-1">{unit.subtitle}</p>
                </div>
                <div className="hidden sm:block shrink-0">
                  <Mascot mood="happy" size={62} />
                </div>
              </div>

              {/* 5 Practice Modes inside every unit (4 original + SuperFluency 5-Step) */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onStartUnitMode('superfluency', unit.level as CefrLevel, unit.id);
                  }}
                  className="col-span-2 sm:col-span-1 px-3 py-2 rounded-xl bg-amber-300 hover:bg-amber-200 text-amber-950 text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" /> SuperFluency
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onStartUnitMode('reading', unit.level as CefrLevel, unit.id);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" /> पठन (Read)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onStartUnitMode('writing', unit.level as CefrLevel, unit.id);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <PenTool className="w-3.5 h-3.5" /> लेखन (Write)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onStartUnitMode('speaking', unit.level as CefrLevel, unit.id);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" /> बोलना (Speak)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onStartUnitMode('coach', unit.level as CefrLevel, unit.id);
                  }}
                  className="px-3 py-2 rounded-xl bg-white text-slate-800 hover:bg-slate-100 text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <Bot className="w-3.5 h-3.5 text-indigo-600" /> AI गुरु (Coach)
                </button>
              </div>
            </div>

            {/* Winding Lesson Nodes */}
            <div className="flex flex-col items-center gap-8 py-2">
              {unit.lessons.map((lesson, idx) => {
                const bestAccuracy = completedLessons[lesson.id];
                const isCompleted = bestAccuracy !== undefined;
                const isCurrent = lesson.id === firstUncompletedId;
                const isLocked = !isCompleted && !isCurrent;
                const offsetX = NODE_OFFSETS[idx % NODE_OFFSETS.length];

                return (
                  <div
                    key={lesson.id}
                    className="relative flex flex-col items-center"
                    style={{ transform: `translateX(${offsetX}px)` }}
                  >
                    {isCurrent && (
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 1.8 }}
                        className="mb-2 px-3 py-1 rounded-xl bg-white border-2 border-slate-200 shadow-sm text-xs font-black uppercase text-[#58cc02]"
                      >
                        यहाँ से शुरू करें!
                      </motion.div>
                    )}

                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (isLocked) return;
                        sfx.tap();
                        onStartLesson(lesson);
                      }}
                      className={`w-20 h-20 rounded-full flex items-center justify-center transition transform active:translate-y-1 ${
                        isCompleted
                          ? 'bg-[#ffc800] text-amber-950 shadow-[0_6px_0_#e5a500] hover:brightness-105 cursor-pointer'
                          : isCurrent
                          ? `${theme.nodeActive} ${theme.nodeShadow} hover:brightness-105 cursor-pointer ring-8 ring-emerald-100`
                          : 'bg-slate-200 text-slate-400 shadow-[0_6px_0_#cbd5e1] cursor-not-allowed'
                      }`}
                      title={
                        isLocked
                          ? 'पिछले पाठ पूरे करके इसे खोलें'
                          : lesson.titleHi
                      }
                    >
                      {isCompleted ? (
                        <Check className="w-9 h-9 stroke-[3]" />
                      ) : isCurrent ? (
                        <Play className="w-8 h-8 fill-current ml-1" />
                      ) : (
                        <Lock className="w-7 h-7" />
                      )}
                    </button>

                    <div className="mt-3 text-center max-w-[190px]">
                      <div className="text-sm font-extrabold text-slate-800 leading-tight">
                        {lesson.titleHi}
                      </div>
                      {showEnglishGloss && (
                        <div className="text-xs font-semibold text-slate-500 mt-0.5">
                          {lesson.title}
                        </div>
                      )}
                      {isCompleted && (
                        <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[11px] font-black">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {bestAccuracy}%
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
