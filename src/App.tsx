import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  Download,
  Dumbbell,
  Flame,
  Gamepad2,
  Gem,
  Heart,
  Home,
  User,
  Volume2,
  Zap,
} from 'lucide-react';
import { AskCoachDrawer } from './components/AskCoachDrawer';
import { CefrWrittenTest } from './components/CefrWrittenTest';
import { CoachMode } from './components/CoachMode';
import { GamesHub } from './components/GamesHub';
import { LessonPlayer } from './components/LessonPlayer';
import { Mascot } from './components/Mascot';
import { NewspaperVocabTest } from './components/NewspaperVocabTest';
import { Onboarding } from './components/Onboarding';
import { Phrasebook } from './components/Phrasebook';
import { PracticeHub } from './components/PracticeHub';
import { ProfileView } from './components/ProfileView';
import { SkillTree } from './components/SkillTree';
import { SuperFluencyStepper } from './components/SuperFluencyStepper';
import { VersionBadgeAndUpdater } from './components/VersionBadgeAndUpdater';
import {
  ReadingPracticeMode,
  SpeakingPracticeMode,
  WritingPracticeMode,
} from './components/UnitPracticeModes';
import { ALL_LESSONS, UNITS } from './data/curriculum';
import { useAppStore } from './store/useAppStore';
import type { CefrLevel, EnglishAccent, PracticeMode } from './types/bhashasetu';
import type { Lesson } from './types/curriculum';
import { sfx } from './utils/sound';
import { speakEnglish } from './utils/speech';

type Tab = 'learn' | 'coach' | 'games' | 'practice' | 'phrasebook' | 'profile';

export function App() {
  const {
    hasOnboarded,
    userName,
    currentCefrLevel,
    soundMuted,
    showEnglishGloss,
    englishAccent,
    setEnglishAccent,
    streak,
    gems,
    hearts,
    maxHearts,
    dailyXp,
    dailyGoalXp,
    mistakes,
    mistakeBank,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<Tab>('learn');
  const [activeSession, setActiveSession] = useState<{
    lesson: Lesson;
    isPractice: boolean;
  } | null>(null);
  const [activeUnitMode, setActiveUnitMode] = useState<{
    mode: PracticeMode;
    cefrLevel: CefrLevel;
    unitId?: string;
    ruleId?: string;
  } | null>(null);
  const [showNewspaperTest, setShowNewspaperTest] = useState(false);
  const [showCefrWrittenTest, setShowCefrWrittenTest] = useState(false);

  const [installPrompt, setInstallPrompt] = useState<{
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: string }>;
  } | null>(null);

  const greetedRef = useRef(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(
        e as unknown as {
          prompt: () => Promise<void>;
          userChoice: Promise<{ outcome: string }>;
        }
      );
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Announce "Welcome Radhe" whenever the app opens
  useEffect(() => {
    if (soundMuted || greetedRef.current) return;

    const greeting = `Welcome ${userName || 'Radhe'}`;
    const announce = () => {
      if (greetedRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const utterance = new SpeechSynthesisUtterance(greeting);
      utterance.lang = 'en-US';
      utterance.rate = 0.95;
      utterance.onstart = () => {
        greetedRef.current = true;
      };
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    };

    const timer = setTimeout(announce, 350);

    const onFirstInteraction = () => {
      if (!greetedRef.current) {
        announce();
        greetedRef.current = true;
      }
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };

    window.addEventListener('pointerdown', onFirstInteraction);
    window.addEventListener('keydown', onFirstInteraction);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };
  }, [soundMuted, userName]);

  if (!hasOnboarded) {
    return (
      <Onboarding
        onStartRecommendedLesson={(placedLevel) => {
          const targetUnit =
            UNITS.find((u) => u.level === (placedLevel === 'B2' ? 'B1' : placedLevel)) ||
            UNITS[0];
          const firstLesson = targetUnit?.lessons[0] || ALL_LESSONS[0];
          if (firstLesson) {
            setActiveSession({ lesson: firstLesson, isPractice: false });
          }
        }}
      />
    );
  }

  if (activeSession) {
    return (
      <LessonPlayer
        lesson={activeSession.lesson}
        isPractice={activeSession.isPractice}
        onExit={() => setActiveSession(null)}
      />
    );
  }

  if (showCefrWrittenTest) {
    return (
      <>
        <CefrWrittenTest onExit={() => setShowCefrWrittenTest(false)} />
        <AskCoachDrawer />
      </>
    );
  }

  if (showNewspaperTest) {
    return <NewspaperVocabTest onExit={() => setShowNewspaperTest(false)} />;
  }

  if (activeUnitMode) {
    if (activeUnitMode.mode === 'superfluency') {
      return (
        <>
          <SuperFluencyStepper
            unitId={activeUnitMode.unitId}
            cefrLevel={activeUnitMode.cefrLevel}
            initialRuleId={activeUnitMode.ruleId}
            onExit={() => setActiveUnitMode(null)}
          />
          <AskCoachDrawer />
        </>
      );
    }
    if (activeUnitMode.mode === 'reading') {
      return (
        <ReadingPracticeMode
          cefrLevel={activeUnitMode.cefrLevel}
          onExit={() => setActiveUnitMode(null)}
        />
      );
    }
    if (activeUnitMode.mode === 'writing') {
      return (
        <WritingPracticeMode
          cefrLevel={activeUnitMode.cefrLevel}
          onExit={() => setActiveUnitMode(null)}
        />
      );
    }
    if (activeUnitMode.mode === 'speaking') {
      return (
        <SpeakingPracticeMode
          cefrLevel={activeUnitMode.cefrLevel}
          onExit={() => setActiveUnitMode(null)}
        />
      );
    }
    return (
      <CoachMode
        cefrLevel={activeUnitMode.cefrLevel}
        onExit={() => setActiveUnitMode(null)}
      />
    );
  }

  if (activeTab === 'coach') {
    return (
      <CoachMode
        cefrLevel={currentCefrLevel}
        onExit={() => setActiveTab('learn')}
      />
    );
  }

  const dailyPct = Math.min(100, Math.round((dailyXp / Math.max(1, dailyGoalXp)) * 100));
  const reviewCount = mistakes.length + mistakeBank.length;

  const navItems: {
    id: Tab;
    labelHi: string;
    labelEn: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'learn', labelHi: 'सीखें', labelEn: 'Learn', icon: <Home className="w-5 h-5" /> },
    { id: 'coach', labelHi: 'AI गुरु', labelEn: 'Coach', icon: <Bot className="w-5 h-5" /> },
    { id: 'games', labelHi: 'खेल', labelEn: 'Games', icon: <Gamepad2 className="w-5 h-5" /> },
    {
      id: 'practice',
      labelHi: 'अभ्यास',
      labelEn: 'Practice',
      icon: <Dumbbell className="w-5 h-5" />,
      badge: reviewCount > 0 ? reviewCount : undefined,
    },
    { id: 'phrasebook', labelHi: 'शब्दकोश', labelEn: 'Words', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'profile', labelHi: 'प्रोफ़ाइल', labelEn: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r-2 border-slate-200 bg-white px-4 py-6 z-20">
        <div className="flex items-center gap-2.5 px-3 mb-7">
          <Mascot mood="happy" size={38} />
          <div>
            <span className="text-2xl font-black tracking-tight text-[#58cc02]">भाषासेतु</span>
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-rose-500">
              BhashaSetu • For {userName || 'Radhe'} ❤️
            </span>
          </div>
        </div>

        <nav className="space-y-1.5 flex-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sfx.tap();
                  setActiveTab(item.id);
                }}
                className={`w-full px-4 py-2.5 rounded-2xl font-extrabold text-sm flex items-center justify-between transition cursor-pointer ${
                  active
                    ? 'bg-sky-50 text-sky-600 border-2 border-sky-300'
                    : 'text-slate-600 hover:bg-slate-100 border-2 border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>
                    {item.labelHi}
                    {showEnglishGloss && (
                      <span className="text-[11px] font-bold opacity-70 ml-1">
                        ({item.labelEn})
                      </span>
                    )}
                  </span>
                </span>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[11px] font-black">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Daily Goal Card in Sidebar */}
        <div className="rounded-2xl border-2 border-slate-200 p-4 space-y-2 bg-slate-50">
          <div className="flex items-center justify-between text-xs font-black text-slate-600">
            <span className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
              दैनिक लक्ष्य
            </span>
            <span>
              {dailyXp}/{dailyGoalXp} XP
            </span>
          </div>
          <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Top Stats Bar */}
        <header className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs border-b-2 border-slate-100 px-4 py-3">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 md:hidden">
              <Mascot mood="happy" size={30} />
              <span className="font-black text-lg text-[#58cc02]">भाषासेतु</span>
            </div>

            <button
              type="button"
              onClick={() => speakEnglish(`Welcome ${userName || 'Radhe'}`)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-xs font-extrabold hover:bg-rose-100 transition cursor-pointer"
              title="Replay welcome greeting"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Welcome, {userName || 'Radhe'} ❤️
            </button>

            <div className="flex items-center gap-3 ml-auto">
              <select
                value={englishAccent}
                onChange={(e) => {
                  sfx.tap();
                  setEnglishAccent(e.target.value as EnglishAccent);
                }}
                aria-label="Select English Accent"
                className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-black text-slate-700 cursor-pointer"
              >
                <option value="en-IN">🇮🇳 IN</option>
                <option value="en-GB">🇬🇧 UK</option>
                <option value="en-US">🇺🇸 US</option>
              </select>
              <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-black">
                {currentCefrLevel}
              </span>
              {installPrompt && (
                <button
                  type="button"
                  onClick={async () => {
                    await installPrompt.prompt();
                    await installPrompt.userChoice;
                    setInstallPrompt(null);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#58cc02] text-white text-xs font-black shadow-[0_3px_0_#46a302] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Install
                </button>
              )}
              <div className="flex items-center gap-1 font-black text-amber-500" title="Day Streak">
                <Flame className="w-5 h-5 fill-amber-500" />
                <span>{streak}</span>
              </div>
              <div className="flex items-center gap-1 font-black text-sky-500" title="Gems">
                <Gem className="w-5 h-5 fill-sky-400" />
                <span>{gems}</span>
              </div>
              <div className="flex items-center gap-1 font-black text-rose-500" title="Hearts">
                <Heart className="w-5 h-5 fill-rose-500" />
                <span>
                  {hearts}/{maxHearts}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Active Tab View */}
        <main className="flex-1 px-4 pt-6">
          {activeTab === 'learn' && (
            <SkillTree
              onStartLesson={(lesson) =>
                setActiveSession({ lesson, isPractice: false })
              }
              onStartUnitMode={(mode, cefrLevel, unitId, ruleId) =>
                setActiveUnitMode({ mode, cefrLevel, unitId, ruleId })
              }
            />
          )}
          {activeTab === 'games' && <GamesHub />}
          {activeTab === 'practice' && (
            <PracticeHub
              onStartPractice={(lesson) =>
                setActiveSession({ lesson, isPractice: true })
              }
              onStartNewspaperVocab={() => setShowNewspaperTest(true)}
              onStartCefrWrittenTest={() => setShowCefrWrittenTest(true)}
            />
          )}
          {activeTab === 'phrasebook' && <Phrasebook />}
          {activeTab === 'profile' && <ProfileView />}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t-2 border-slate-200 flex items-center justify-around py-2 px-1 z-20">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sfx.tap();
                setActiveTab(item.id);
              }}
              className={`relative flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl font-extrabold text-[10px] cursor-pointer ${
                active ? 'text-sky-600 bg-sky-50' : 'text-slate-400'
              }`}
            >
              {item.icon}
              <span>{item.labelHi}</span>
              {item.badge !== undefined && (
                <span className="absolute -top-1 right-0.5 w-4 h-4 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      {/* Floating 24/7 AI Tutor Drawer accessible from any screen */}
      <AskCoachDrawer />
      <VersionBadgeAndUpdater />
    </div>
  );
}

export default App;
