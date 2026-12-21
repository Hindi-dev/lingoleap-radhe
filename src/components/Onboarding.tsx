import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, Sparkles } from 'lucide-react';
import { type StartingLevel, useAppStore } from '../store/useAppStore';
import { sfx } from '../utils/sound';
import { Mascot } from './Mascot';

const GOALS = [
  { xp: 20, label: 'Casual', desc: '5 min / day', descHi: 'आराम से शुरू करें' },
  { xp: 30, label: 'Regular', desc: '10 min / day', descHi: 'रोज़ाना अभ्यास (Recommended)' },
  { xp: 50, label: 'Serious', desc: '15 min / day', descHi: 'तेज़ी से सीखें' },
];

const LEVELS: { id: StartingLevel; title: string; titleHi: string; desc: string }[] = [
  {
    id: 'A1',
    title: 'Beginner (A1)',
    titleHi: 'बिल्कुल शुरुआत से',
    desc: 'Start with greetings, polite words, and basic sentences.',
  },
  {
    id: 'A2',
    title: 'Elementary (A2)',
    titleHi: 'थोड़ी-बहुत अंग्रेज़ी आती है',
    desc: 'Skip basics and jump into food, travel, and daily routines.',
  },
  {
    id: 'B1',
    title: 'Intermediate (B1)',
    titleHi: 'बोलचाल और व्याकरण सुधारें',
    desc: 'Focus on tenses, workplace English, and idioms.',
  },
];

export const Onboarding: React.FC = () => {
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [name, setName] = useState('Radhe');
  const [goalXp, setGoalXp] = useState(30);
  const [level, setLevel] = useState<StartingLevel>('A1');

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    sfx.complete();
    completeOnboarding(name, goalXp, level);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-sky-50 flex items-center justify-center p-4">
      <motion.form
        onSubmit={handleStart}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6"
      >
        <div className="flex items-center gap-4">
          <Mascot mood="cheering" size={76} className="shrink-0" />
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-600 text-xs font-extrabold uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Dedicated to Radhe ❤️
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 mt-1">
              Welcome, Radhe!
            </h1>
            <p className="text-slate-500 font-semibold text-sm">
              हिन्दी से आसान और मज़ेदार तरीके से अंग्रेज़ी सीखें।
            </p>
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-extrabold text-slate-700 mb-1.5">
            Your Name / आपका नाम
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Aarav, Priya..."
            className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none font-bold text-slate-800"
          />
        </div>

        {/* Daily Goal */}
        <div>
          <label className="block text-sm font-extrabold text-slate-700 mb-2">
            Daily Learning Goal / रोज़ाना लक्ष्य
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
                  <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{g.descHi}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Starting Level */}
        <div>
          <label className="block text-sm font-extrabold text-slate-700 mb-2">
            Choose Your Starting Level / अपना स्तर चुनें
          </label>
          <div className="space-y-2.5">
            {LEVELS.map((lvl) => {
              const active = level === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setLevel(lvl.id);
                  }}
                  className={`w-full p-3.5 rounded-2xl border-2 text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                    active
                      ? 'border-sky-400 bg-sky-50 shadow-[0_3px_0_#38bdf8]'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="font-black text-slate-800 text-sm">
                      {lvl.title} <span className="text-sky-600 font-bold">• {lvl.titleHi}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-500 mt-0.5">{lvl.desc}</div>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center ${
                      active ? 'border-sky-500 bg-sky-500' : 'border-slate-300'
                    }`}
                  >
                    {active && <span className="w-2.5 h-2.5 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-4 rounded-2xl font-black text-lg uppercase tracking-wide btn-3d btn-3d-green flex items-center justify-center gap-2 cursor-pointer"
        >
          Start Learning English
          <ArrowRight className="w-5 h-5" />
        </button>
      </motion.form>
    </div>
  );
};
