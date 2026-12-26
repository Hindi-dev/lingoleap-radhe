import React, { useState } from 'react';
import {
  Award,
  Compass,
  Flame,
  Gem,
  RefreshCw,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ALL_LESSONS } from '../data/curriculum';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAppStore } from '../store/useAppStore';
import type { EnglishAccent } from '../types/bhashasetu';
import { sfx } from '../utils/sound';
import { speakEnglish } from '../utils/speech';
import { Mascot } from './Mascot';
import {
  applyAppUpdate,
  CURRENT_APP_VERSION,
  fetchLatestDeployedVersion,
} from './VersionBadgeAndUpdater';

const MOCK_LEAGUE = [
  { name: 'Ananya S.', xp: 340, avatar: '🦊' },
  { name: 'Rohan K.', xp: 265, avatar: '🐯' },
  { name: 'Meera P.', xp: 190, avatar: '🐼' },
  { name: 'Vikram D.', xp: 120, avatar: '🦁' },
];

export const ProfileView: React.FC = () => {
  const {
    userName,
    currentCefrLevel,
    placementScore,
    xp,
    dailyXp,
    dailyGoalXp,
    streak,
    gems,
    completedLessons,
    mistakeBank,
    soundMuted,
    showEnglishGloss,
    showIpa,
    dailyReminderEnabled,
    englishAccent,
    toggleSound,
    toggleEnglishGloss,
    toggleIpa,
    toggleDailyReminder,
    setEnglishAccent,
    setDailyGoal,
    reopenPlacementTest,
    resetProgress,
  } = useAppStore();

  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const completedCount = Object.keys(completedLessons).length;
  const leaderboard = [
    ...MOCK_LEAGUE,
    { name: `${userName} (आप)`, xp, avatar: '🦉', isMe: true },
  ].sort((a, b) => b.xp - a.xp);

  const achievements = [
    {
      title: 'पहला कदम (First Step)',
      desc: 'अपना पहला पाठ पूरा करें',
      unlocked: completedCount >= 1,
    },
    {
      title: 'XP विजेता (XP Hunter)',
      desc: '100+ कुल XP कमाएं',
      unlocked: xp >= 100,
    },
    {
      title: 'दैनिक लक्ष्य (Daily Achiever)',
      desc: 'आज का XP लक्ष्य पूरा करें',
      unlocked: dailyXp >= dailyGoalXp,
    },
    {
      title: 'CEFR मील का पत्थर',
      desc: 'स्तर A2 या उससे ऊपर पहुँचें',
      unlocked: currentCefrLevel !== 'A1',
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-24">
      {/* Profile Header */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center">
            <Mascot mood="happy" size={56} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-slate-800">{userName}</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#58cc02] text-white text-xs font-black">
                CEFR {currentCefrLevel}
              </span>
            </div>
            <p className="text-sm font-bold text-slate-500 mt-0.5">
              हिन्दी → अंग्रेज़ी • {completedCount}/{ALL_LESSONS.length} पाठ पूरे
              {placementScore > 0 && ` • टेस्ट स्कोर: ${placementScore}%`}
            </p>
            <p className="text-[11px] font-bold text-slate-400 mt-0.5">
              सिंक मोड: {isSupabaseConfigured ? 'Supabase Cloud Connected' : 'Local Seeded Mode'} •
              Mistake Bank: {mistakeBank.length}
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
            <div className="text-xs font-bold text-slate-400">लगातार दिन</div>
          </div>
        </div>
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex items-center gap-3">
          <Zap className="w-7 h-7 text-amber-400 fill-amber-400 shrink-0" />
          <div>
            <div className="text-xl font-black text-slate-800">{xp}</div>
            <div className="text-xs font-bold text-slate-400">कुल XP</div>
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
          साप्ताहिक लीग (Bronze League)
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
          उपलब्धियाँ (Badges)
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
        <h3 className="font-black text-slate-800 text-lg">सेटिंग्स (Settings)</h3>

        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-slate-700">ध्वनि प्रभाव (Sound Effects)</span>
          <button
            type="button"
            onClick={toggleSound}
            className="px-4 py-2 rounded-xl border-2 border-slate-200 font-bold text-sm flex items-center gap-2 hover:bg-slate-50 cursor-pointer"
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-500" />
            )}
            {soundMuted ? 'बंद (Muted)' : 'चालू (On)'}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-slate-700">
            अंग्रेज़ी उपशीर्षक (English Glosses)
          </span>
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              toggleEnglishGloss();
            }}
            className={`px-4 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
              showEnglishGloss
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {showEnglishGloss ? 'चालू (ON)' : 'बंद (OFF)'}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-slate-700">
            IPA और उच्चारण मदद (IPA / Transliteration)
          </span>
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              toggleIpa();
            }}
            className={`px-4 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
              showIpa ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {showIpa ? 'चालू (ON)' : 'बंद (OFF)'}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="font-bold text-sm text-slate-700">
            अंग्रेज़ी उच्चारण लहजा (English Accent)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'en-IN', label: '🇮🇳 Indian' },
                { id: 'en-GB', label: '🇬🇧 British' },
                { id: 'en-US', label: '🇺🇸 American' },
              ] as { id: EnglishAccent; label: string }[]
            ).map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  sfx.tap();
                  setEnglishAccent(acc.id);
                  speakEnglish('Hello! Welcome to BhashaSetu.');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                  englishAccent === acc.id
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-slate-700">
            दैनिक अभ्यास रिमाइंडर (Daily Practice Reminder)
          </span>
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              toggleDailyReminder();
            }}
            className={`px-4 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
              dailyReminderEnabled
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {dailyReminderEnabled ? 'चालू (ON)' : 'बंद (OFF)'}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-slate-700">दैनिक XP लक्ष्य</span>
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
            onClick={() => {
              sfx.tap();
              reopenPlacementTest();
            }}
            className="text-xs font-extrabold text-indigo-600 hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            लेवल टेस्ट दोबारा दें (Retake Level Check)
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={async () => {
                setUpdateStatus('जाँच हो रही है...');
                const remote = await fetchLatestDeployedVersion();
                if (
                  remote &&
                  remote.commit !== 'dev' &&
                  CURRENT_APP_VERSION.commit !== 'dev' &&
                  remote.commit !== CURRENT_APP_VERSION.commit
                ) {
                  setUpdateStatus(`नया वर्ज़न ${remote.version} मिला — अपडेट हो रहा है...`);
                  await applyAppUpdate();
                } else {
                  setUpdateStatus(`आप नवीनतम वर्ज़न पर हैं (${CURRENT_APP_VERSION.version})`);
                }
              }}
              className="text-xs font-extrabold text-sky-600 hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              ऐप अपडेट जांचें (Check Update)
            </button>
            <span className="text-[11px] font-bold text-slate-400">
              App Version: {CURRENT_APP_VERSION.version}
            </span>
          </div>
          {updateStatus && (
            <p className="text-[11px] font-bold text-sky-700">{updateStatus}</p>
          )}

          <button
            type="button"
            onClick={() => {
              if (window.confirm('क्या आप अपनी पूरी प्रगति रीसेट करना चाहते हैं?')) {
                resetProgress();
              }
            }}
            className="text-xs font-extrabold text-rose-500 hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            प्रगति रीसेट करें
          </button>
        </div>
      </div>
    </div>
  );
};
