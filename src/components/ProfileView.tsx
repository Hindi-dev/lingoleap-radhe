import React from 'react';
import { Award, Flame, Gem, RefreshCw, RotateCcw, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { ALL_LESSONS } from '../data/curriculum';
import { useAppStore } from '../store/useAppStore';
import { sfx } from '../utils/sound';
import { Mascot } from './Mascot';

const MOCK_LEAGUE = [
  { name: 'Ananya S.', xp: 340, avatar: '🦊' },
  { name: 'Rohan K.', xp: 265, avatar: '🐯' },
  { name: 'Meera P.', xp: 190, avatar: '🐼' },
  { name: 'Vikram D.', xp: 120, avatar: '🦁' },
];

export const ProfileView: React.FC = () => {
  const {
    userName,
    xp,
    dailyXp,
    dailyGoalXp,
    streak,
    gems,
    completedLessons,
    soundMuted,
    toggleSound,
    setDailyGoal,
    resetProgress,
  } = useAppStore();

  const completedCount = Object.keys(completedLessons).length;
  const leaderboard = [
    ...MOCK_LEAGUE,
    { name: `${userName} (You)`, xp, avatar: '🦉', isMe: true },
  ].sort((a, b) => b.xp - a.xp);

  const achievements = [
    {
      title: 'First Step',
      desc: 'Complete your first lesson',
      unlocked: completedCount >= 1,
    },
    {
      title: 'XP Hunter',
      desc: 'Earn 100+ total XP',
      unlocked: xp >= 100,
    },
    {
      title: 'Daily Achiever',
      desc: 'Reach your daily XP goal',
      unlocked: dailyXp >= dailyGoalXp,
    },
    {
      title: 'Unit Master',
      desc: 'Complete 3 or more lessons',
      unlocked: completedCount >= 3,
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      {/* Profile Header */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center">
            <Mascot mood="happy" size={56} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">{userName}</h2>
            <p className="text-sm font-bold text-slate-500">
              Learning English from हिन्दी • {completedCount}/{ALL_LESSONS.length} Lessons
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex items-center gap-3">
          <Flame className="w-7 h-7 text-amber-500 fill-amber-500 shrink-0" />
          <div>
            <div className="text-xl font-black text-slate-800">{streak}</div>
            <div className="text-xs font-bold text-slate-400">Day Streak</div>
          </div>
        </div>
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex items-center gap-3">
          <Zap className="w-7 h-7 text-amber-400 fill-amber-400 shrink-0" />
          <div>
            <div className="text-xl font-black text-slate-800">{xp}</div>
            <div className="text-xs font-bold text-slate-400">Total XP</div>
          </div>
        </div>
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex items-center gap-3">
          <Gem className="w-7 h-7 text-sky-500 fill-sky-400 shrink-0" />
          <div>
            <div className="text-xl font-black text-slate-800">{gems}</div>
            <div className="text-xs font-bold text-slate-400">Gems</div>
          </div>
        </div>
      </div>

      {/* Weekly League */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center gap-2 font-black text-slate-800 text-lg">
          <Trophy className="w-5 h-5 text-amber-500" />
          Bronze League Leaderboard
        </div>
        <div className="divide-y divide-slate-100">
          {leaderboard.map((entry, idx) => (
            <div
              key={entry.name}
              className={`py-2.5 px-3 rounded-xl flex items-center justify-between ${
                'isMe' in entry && entry.isMe ? 'bg-emerald-50 font-black' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-sm font-black text-slate-400">#{idx + 1}</span>
                <span className="text-xl">{entry.avatar}</span>
                <span className="text-sm font-bold text-slate-800">{entry.name}</span>
              </div>
              <span className="text-sm font-black text-amber-600">{entry.xp} XP</span>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center gap-2 font-black text-slate-800 text-lg">
          <Award className="w-5 h-5 text-purple-500" />
          Achievements
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {achievements.map((ach) => (
            <div
              key={ach.title}
              className={`p-3.5 rounded-2xl border-2 ${
                ach.unlocked
                  ? 'border-amber-300 bg-amber-50'
                  : 'border-slate-100 bg-slate-50 opacity-60'
              }`}
            >
              <div className="font-black text-sm text-slate-800">{ach.title}</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">{ach.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Settings */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 space-y-4">
        <h3 className="font-black text-slate-800 text-lg">Settings</h3>

        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-slate-700">Sound Effects</span>
          <button
            type="button"
            onClick={toggleSound}
            className="px-4 py-2 rounded-xl border-2 border-slate-200 font-bold text-sm flex items-center gap-2 hover:bg-slate-50 cursor-pointer"
          >
            {soundMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-500" />}
            {soundMuted ? 'Muted' : 'On'}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-slate-700">Daily XP Goal</span>
          <div className="flex gap-2">
            {[20, 30, 50].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  sfx.tap();
                  setDailyGoal(g);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                  dailyGoalXp === g
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {g} XP
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={async () => {
              if ('caches' in window) {
                const keys = await caches.keys();
                await Promise.all(keys.map((k) => caches.delete(k)));
              }
              if ('serviceWorker' in navigator) {
                const regs = await navigator.serviceWorker.getRegistrations();
                await Promise.all(regs.map((r) => r.update()));
              }
              window.location.reload();
            }}
            className="text-xs font-extrabold text-sky-600 hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Check for App Update
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all learning progress and start over?')) {
                resetProgress();
              }
            }}
            className="text-xs font-extrabold text-rose-500 hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Progress
          </button>
        </div>
      </div>
    </div>
  );
};
