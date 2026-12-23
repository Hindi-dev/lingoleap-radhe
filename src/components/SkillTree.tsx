import React from 'react';
import { motion } from 'framer-motion';
import { Check, Lock, Play, Star, TrendingUp } from 'lucide-react';
import { ALL_LESSONS, UNITS } from '../data/curriculum';
import { useAppStore } from '../store/useAppStore';
import type { Lesson, Unit } from '../types/curriculum';
import { evaluateAdaptiveProfile } from '../utils/adaptive';
import { sfx } from '../utils/sound';
import { Mascot } from './Mascot';

interface SkillTreeProps {
  onStartLesson: (lesson: Lesson) => void;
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

// Horizontal winding offsets for nodes
const NODE_OFFSETS = [0, -44, 44];

export const SkillTree: React.FC<SkillTreeProps> = ({ onStartLesson }) => {
  const { completedLessons, xp, startingLevel, mistakes } = useAppStore();
  const adaptive = evaluateAdaptiveProfile(
    completedLessons,
    xp,
    startingLevel,
    mistakes.length
  );

  // Determine the first uncompleted lesson globally so it's the "current" active node
  const firstUncompletedId =
    ALL_LESSONS.find((l) => completedLessons[l.id] === undefined)?.id ?? null;

  return (
    <div className="max-w-2xl mx-auto pb-20 space-y-10">
      {/* Adaptive Level Progress Banner */}
      <div className="rounded-3xl border-2 border-slate-200 bg-slate-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#58cc02] text-white font-black flex items-center justify-center shadow-[0_3px_0_#46a302] shrink-0">
            {adaptive.level}
          </div>
          <div>
            <div className="text-sm font-black text-slate-800 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#58cc02]" />
              {adaptive.title} • {adaptive.completedCount}/{ALL_LESSONS.length} Lessons
            </div>
            <div className="text-xs font-semibold text-slate-500">
              {adaptive.titleHi} • Avg Accuracy: {adaptive.avgAccuracy}%
            </div>
          </div>
        </div>
        {adaptive.nextLevel && (
          <div className="w-full sm:w-40 space-y-1">
            <div className="flex justify-between text-[11px] font-black text-slate-500">
              <span>Next: {adaptive.nextLevel}</span>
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
      {UNITS.map((unit) => {
        const theme = UNIT_THEMES[unit.color];

        return (
          <section key={unit.id} className="space-y-8">
            {/* Unit Banner */}
            <div className={`rounded-3xl p-5 sm:p-6 shadow-sm ${theme.banner}`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${theme.badge}`}>
                      UNIT {unit.number} • {unit.level}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black mt-1.5">{unit.title}</h2>
                  <p className="text-sm font-bold opacity-95">{unit.titleHi}</p>
                  <p className="text-xs font-semibold opacity-85 mt-1">{unit.subtitle}</p>
                </div>
                <div className="hidden sm:block shrink-0">
                  <Mascot mood="happy" size={64} />
                </div>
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
                        Start Here!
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
                      title={isLocked ? 'Complete previous lessons to unlock' : lesson.title}
                    >
                      {isCompleted ? (
                        <Check className="w-9 h-9 stroke-[3]" />
                      ) : isCurrent ? (
                        <Play className="w-8 h-8 fill-current ml-1" />
                      ) : (
                        <Lock className="w-7 h-7" />
                      )}
                    </button>

                    {/* Lesson Label */}
                    <div className="mt-3 text-center max-w-[180px]">
                      <div className="text-sm font-extrabold text-slate-800 leading-tight">
                        {lesson.title}
                      </div>
                      <div className="text-xs font-semibold text-slate-500 mt-0.5">
                        {lesson.titleHi}
                      </div>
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
