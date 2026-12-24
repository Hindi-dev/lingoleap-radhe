import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Flame, Sparkles } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { CefrLevel } from '../types/bhashasetu';
import { sfx } from '../utils/sound';
import { Mascot } from './Mascot';
import { PlacementTest } from './PlacementTest';

interface OnboardingProps {
  onStartRecommendedLesson?: (level: CefrLevel) => void;
}

const GOALS = [
  { xp: 20, label: 'आराम से', desc: '5 मिनट / दिन', en: 'Casual' },
  { xp: 30, label: 'नियमित', desc: '10 मिनट / दिन', en: 'Regular' },
  { xp: 50, label: 'तेज़ लक्ष्य', desc: '15 मिनट / दिन', en: 'Serious' },
];

export const Onboarding: React.FC<OnboardingProps> = ({
  onStartRecommendedLesson,
}) => {
  const { userName, showEnglishGloss, completeOnboarding } = useAppStore();
  const [name, setName] = useState(userName || 'Radhe');
  const [goalXp, setGoalXp] = useState(30);
  const [takingTest, setTakingTest] = useState(false);

  if (takingTest) {
    return (
      <PlacementTest
        learnerName={name}
        onBack={() => setTakingTest(false)}
        onCompleteRouteToLesson={(level) => onStartRecommendedLesson?.(level)}
      />
    );
  }

  const handleStartBasics = () => {
    sfx.complete();
    completeOnboarding(name, goalXp, 'A1');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-sky-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6"
      >
        <div className="flex items-center gap-4">
          <Mascot mood="cheering" size={76} className="shrink-0" />
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-600 text-xs font-extrabold uppercase">
              <Sparkles className="w-3.5 h-3.5" /> भाषासेतु (BhashaSetu) • For Radhe ❤️
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 mt-1">
              नमस्ते {name || 'Radhe'}!
            </h1>
            <p className="text-slate-500 font-semibold text-sm">
              हिन्दी से अंग्रेज़ी सीखने का आसान और स्मार्ट रास्ता।
              {showEnglishGloss && (
                <span className="block text-xs text-slate-400">
                  Your Hindi-to-English bridge to fluency
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-extrabold text-slate-700 mb-1.5">
            आपका नाम {showEnglishGloss && <span className="text-slate-400">(Your Name)</span>}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="जैसे: राधे, आरव..."
            className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none font-bold text-slate-800"
          />
        </div>

        {/* Daily Goal */}
        <div>
          <label className="block text-sm font-extrabold text-slate-700 mb-2">
            रोज़ाना लक्ष्य {showEnglishGloss && <span className="text-slate-400">(Daily Goal)</span>}
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {GOALS.map((g) => {
              const active = goalXp === g.xp;
              return (
                <button
                  key={g.xp}
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setGoalXp(g.xp);
                  }}
                  className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 shadow-[0_3px_0_#10b981]'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1 font-black text-slate-800 text-sm">
                    <Flame className={`w-4 h-4 ${active ? 'text-amber-500' : 'text-slate-400'}`} />
                    {g.label}
                  </div>
                  <div className="text-xs font-extrabold text-emerald-600 mt-0.5">{g.desc}</div>
                  {showEnglishGloss && (
                    <div className="text-[11px] font-semibold text-slate-400">{g.en}</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Two Entry Choices */}
        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={handleStartBasics}
            className="w-full py-4 px-5 rounded-2xl font-black text-base btn-3d btn-3d-green flex items-center justify-between cursor-pointer"
          >
            <div className="text-left">
              <div>शुरुआत से सीखें (Level A1)</div>
              {showEnglishGloss && (
                <div className="text-xs font-bold opacity-90">Start from Basics (Level A1)</div>
              )}
            </div>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              setTakingTest(true);
            }}
            className="w-full py-4 px-5 rounded-2xl font-black text-base btn-3d btn-3d-blue flex items-center justify-between cursor-pointer"
          >
            <div className="text-left">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 shrink-0" />
                5-मिनट का लेवल टेस्ट दें
              </div>
              {showEnglishGloss && (
                <div className="text-xs font-bold opacity-90">
                  Take a 5-Minute Adaptive Level Check (A1–B2)
                </div>
              )}
            </div>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
