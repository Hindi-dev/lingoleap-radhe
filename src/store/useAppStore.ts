import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ALL_LESSONS, UNITS } from '../data/curriculum';
import { EBBINGHAUS_DAYS } from '../data/grammarRules';
import type {
  CefrLevel,
  EnglishAccent,
  MistakeItem,
  TutorTurn,
  UserRuleMastery,
} from '../types/bhashasetu';
import type { Exercise } from '../types/curriculum';
import {
  syncTutorTurnToSupabase,
  upsertMistakeBankToSupabase,
} from '../lib/supabaseSync';
import { sfx } from '../utils/sound';
import { setSpeechAccent } from '../utils/speech';

export type StartingLevel = 'A1' | 'A2' | 'B1' | 'B2';

interface AppState {
  hasOnboarded: boolean;
  userName: string;
  dailyGoalXp: number;
  startingLevel: StartingLevel;
  currentCefrLevel: CefrLevel;
  placementScore: number;
  placementStrengths: string[];
  placementWeakAreas: string[];

  showEnglishGloss: boolean;
  showIpa: boolean;
  dailyReminderEnabled: boolean;
  englishAccent: EnglishAccent;

  xp: number;
  dailyXp: number;
  streak: number;
  lastActiveDate: string;
  hearts: number;
  maxHearts: number;
  gems: number;
  soundMuted: boolean;

  /** Map of lessonId -> best accuracy (0-100) */
  completedLessons: Record<string, number>;
  /** Exercises the user got wrong, queued for Practice Hub */
  mistakes: Exercise[];
  /** Spaced-repetition mistake bank */
  mistakeBank: MistakeItem[];
  /** SuperFluency Ebbinghaus rule mastery */
  ruleMastery: Record<string, UserRuleMastery>;
  /** 24/7 AI Tutor conversation log */
  tutorTurns: TutorTurn[];

  // Actions
  completeOnboarding: (name: string, dailyGoalXp: number, level: StartingLevel) => void;
  completePlacementTest: (
    name: string,
    placedLevel: CefrLevel,
    score: number,
    strengths: string[],
    weakAreas: string[],
    missedItems: Omit<MistakeItem, 'repetitions' | 'nextReviewAt'>[]
  ) => void;
  reopenPlacementTest: () => void;
  loseHeart: () => void;
  refillHeartsWithGems: () => boolean;
  earnHeartFromPractice: () => void;
  recordMistake: (exercise: Exercise) => void;
  resolveMistake: (exerciseId: string) => void;
  addMistakeBankItem: (item: Omit<MistakeItem, 'repetitions' | 'nextReviewAt'>) => void;
  reviewMistakeBankItem: (id: string, recalled: boolean) => void;
  completeLesson: (lessonId: string, earnedXp: number, accuracy: number) => void;
  earnGameReward: (earnedXp: number, earnedGems: number) => void;
  toggleSound: () => void;
  toggleEnglishGloss: () => void;
  toggleIpa: () => void;
  toggleDailyReminder: () => void;
  setEnglishAccent: (accent: EnglishAccent) => void;
  recordRuleMastery: (
    ruleId: string,
    step: number,
    passed: boolean,
    score: number
  ) => UserRuleMastery;
  recordTutorTurn: (turn: TutorTurn) => void;
  setDailyGoal: (xp: number) => void;
  resetProgress: () => void;
}

const getTodayStr = () => new Date().toISOString().slice(0, 10);

function unlockUnitsUpToLevel(level: CefrLevel): Record<string, number> {
  const completed: Record<string, number> = {};
  const levelOrder: Record<CefrLevel, number> = { A1: 1, A2: 2, B1: 3, B2: 4 };
  const targetRank = levelOrder[level];

  UNITS.forEach((unit) => {
    const unitRank = levelOrder[unit.level as CefrLevel] ?? 1;
    if (unitRank < targetRank) {
      unit.lessons.forEach((lesson) => {
        completed[lesson.id] = 100;
      });
    }
  });
  return completed;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hasOnboarded: false,
      userName: 'Radhe',
      dailyGoalXp: 30,
      startingLevel: 'A1',
      currentCefrLevel: 'A1',
      placementScore: 0,
      placementStrengths: [],
      placementWeakAreas: [],

      showEnglishGloss: true,
      showIpa: true,
      dailyReminderEnabled: false,
      englishAccent: 'en-IN',

      xp: 0,
      dailyXp: 0,
      streak: 1,
      lastActiveDate: getTodayStr(),
      hearts: 5,
      maxHearts: 5,
      gems: 50,
      soundMuted: false,

      completedLessons: {},
      mistakes: [],
      mistakeBank: [],
      ruleMastery: {},
      tutorTurns: [],

      completeOnboarding: (name, dailyGoalXp, level) => {
        const completed = unlockUnitsUpToLevel(level);
        set({
          hasOnboarded: true,
          userName: name.trim() || 'Radhe',
          dailyGoalXp,
          startingLevel: level,
          currentCefrLevel: level,
          completedLessons: completed,
          lastActiveDate: getTodayStr(),
        });
      },

      completePlacementTest: (
        name,
        placedLevel,
        score,
        strengths,
        weakAreas,
        missedItems
      ) => {
        const completed = unlockUnitsUpToLevel(placedLevel);
        const now = Date.now();
        const seededBank: MistakeItem[] = missedItems.map((m) => ({
          ...m,
          repetitions: 0,
          nextReviewAt: now,
        }));

        set((state) => {
          const existingIds = new Set(state.mistakeBank.map((m) => m.id));
          const mergedBank = [
            ...state.mistakeBank,
            ...seededBank.filter((m) => !existingIds.has(m.id)),
          ];
          return {
            hasOnboarded: true,
            userName: name.trim() || state.userName || 'Radhe',
            startingLevel: placedLevel,
            currentCefrLevel: placedLevel,
            placementScore: score,
            placementStrengths: strengths,
            placementWeakAreas: weakAreas,
            completedLessons: { ...state.completedLessons, ...completed },
            mistakeBank: mergedBank,
            xp: state.xp + 25,
            dailyXp: state.dailyXp + 25,
            lastActiveDate: getTodayStr(),
          };
        });
      },

      reopenPlacementTest: () => set({ hasOnboarded: false }),

      loseHeart: () =>
        set((state) => ({
          hearts: Math.max(0, state.hearts - 1),
        })),

      refillHeartsWithGems: () => {
        const { gems, maxHearts, hearts } = get();
        if (gems < 20 || hearts >= maxHearts) return false;
        set({ gems: gems - 20, hearts: maxHearts });
        return true;
      },

      earnHeartFromPractice: () =>
        set((state) => ({
          hearts: Math.min(state.maxHearts, state.hearts + 1),
          xp: state.xp + 10,
          dailyXp: state.dailyXp + 10,
        })),

      recordMistake: (exercise) =>
        set((state) => {
          const nextMistakes = state.mistakes.some((m) => m.id === exercise.id)
            ? state.mistakes
            : [...state.mistakes, exercise];

          const bankId = `mb-${exercise.id}`;
          const nextBank = state.mistakeBank.some((m) => m.id === bankId)
            ? state.mistakeBank
            : [
                ...state.mistakeBank,
                {
                  id: bankId,
                  conceptTag: exercise.type,
                  prompt: exercise.prompt,
                  expectedAnswer: exercise.correctAnswer,
                  explanationHi: exercise.explanationHi,
                  repetitions: 0,
                  nextReviewAt: Date.now(),
                },
              ];

          return { mistakes: nextMistakes, mistakeBank: nextBank };
        }),

      resolveMistake: (exerciseId) =>
        set((state) => ({
          mistakes: state.mistakes.filter((m) => m.id !== exerciseId),
        })),

      addMistakeBankItem: (item) =>
        set((state) => {
          if (state.mistakeBank.some((m) => m.id === item.id)) return state;
          return {
            mistakeBank: [
              ...state.mistakeBank,
              { ...item, repetitions: 0, nextReviewAt: Date.now() },
            ],
          };
        }),

      reviewMistakeBankItem: (id, recalled) =>
        set((state) => {
          if (!recalled) {
            return {
              mistakeBank: state.mistakeBank.map((m) =>
                m.id === id
                  ? { ...m, repetitions: 0, nextReviewAt: Date.now() + 5 * 60 * 1000 }
                  : m
              ),
            };
          }
          const updated = state.mistakeBank
            .map((m) => {
              if (m.id !== id) return m;
              const reps = m.repetitions + 1;
              if (reps >= 3) return null; // Mastered!
              const delayMs = reps === 1 ? 12 * 60 * 60 * 1000 : 3 * 24 * 60 * 60 * 1000;
              return { ...m, repetitions: reps, nextReviewAt: Date.now() + delayMs };
            })
            .filter(Boolean) as MistakeItem[];
          return {
            mistakeBank: updated,
            xp: state.xp + 5,
            dailyXp: state.dailyXp + 5,
          };
        }),

      completeLesson: (lessonId, earnedXp, accuracy) =>
        set((state) => {
          const today = getTodayStr();
          const isNewDay = state.lastActiveDate !== today;
          const prevBest = state.completedLessons[lessonId] ?? 0;
          const isFirstTime = prevBest === 0;
          const nextCompleted = {
            ...state.completedLessons,
            [lessonId]: Math.max(prevBest, accuracy),
          };

          // Auto-promote CEFR level as units are completed
          const completedCount = Object.keys(nextCompleted).length;
          let nextCefr = state.currentCefrLevel;
          if (completedCount >= Math.floor(ALL_LESSONS.length * 0.8)) nextCefr = 'B2';
          else if (completedCount >= Math.floor(ALL_LESSONS.length * 0.5)) nextCefr = 'B1';
          else if (completedCount >= 5) nextCefr = 'A2';

          return {
            xp: state.xp + earnedXp,
            dailyXp: (isNewDay ? 0 : state.dailyXp) + earnedXp,
            streak: isNewDay ? state.streak + 1 : Math.max(1, state.streak),
            lastActiveDate: today,
            gems: state.gems + (isFirstTime ? 15 : 5),
            completedLessons: nextCompleted,
            currentCefrLevel: nextCefr,
          };
        }),

      earnGameReward: (earnedXp, earnedGems) =>
        set((state) => {
          const today = getTodayStr();
          const isNewDay = state.lastActiveDate !== today;
          return {
            xp: state.xp + earnedXp,
            dailyXp: (isNewDay ? 0 : state.dailyXp) + earnedXp,
            streak: isNewDay ? state.streak + 1 : Math.max(1, state.streak),
            lastActiveDate: today,
            gems: state.gems + earnedGems,
          };
        }),

      toggleSound: () =>
        set((state) => {
          const next = !state.soundMuted;
          sfx.setMuted(next);
          return { soundMuted: next };
        }),

      toggleEnglishGloss: () =>
        set((state) => ({ showEnglishGloss: !state.showEnglishGloss })),

      toggleIpa: () => set((state) => ({ showIpa: !state.showIpa })),

      toggleDailyReminder: () =>
        set((state) => ({ dailyReminderEnabled: !state.dailyReminderEnabled })),

      setEnglishAccent: (englishAccent) => {
        setSpeechAccent(englishAccent);
        set({ englishAccent });
      },

      recordRuleMastery: (ruleId, step, passed, score) => {
        const prev = get().ruleMastery[ruleId];
        const nextStage = passed
          ? Math.min(EBBINGHAUS_DAYS.length - 1, (prev?.repetitionStage ?? -1) + 1)
          : 0; // Reset to Stage 0 (Day 1) if failed
        const days = EBBINGHAUS_DAYS[nextStage];
        const now = Date.now();
        const nextReviewAt = now + days * 24 * 60 * 60 * 1000;

        const updated: UserRuleMastery = {
          ruleId,
          currentStep: step,
          repetitionStage: nextStage,
          nextReviewAt,
          lastScore: score,
          updatedAt: now,
        };

        set((state) => ({
          ruleMastery: {
            ...state.ruleMastery,
            [ruleId]: updated,
          },
        }));
        return updated;
      },

      recordTutorTurn: (turn) => {
        void syncTutorTurnToSupabase(turn);
        if (turn.mistakeTag && turn.mistakeTag !== 'none') {
          void upsertMistakeBankToSupabase({
            mistakeTag: turn.mistakeTag,
            prompt: turn.userTranscript,
            expectedAnswer: turn.aiReply,
            userAnswer: turn.userTranscript,
            explanationHi: turn.hindiCorrection || 'व्याकरण सुधार अभ्यास',
          });
        }
        set((state) => ({
          tutorTurns: [...state.tutorTurns.slice(-49), turn],
        }));
      },

      setDailyGoal: (dailyGoalXp) => set({ dailyGoalXp }),

      resetProgress: () =>
        set({
          hasOnboarded: false,
          currentCefrLevel: 'A1',
          placementScore: 0,
          placementStrengths: [],
          placementWeakAreas: [],
          xp: 0,
          dailyXp: 0,
          streak: 1,
          lastActiveDate: getTodayStr(),
          hearts: 5,
          gems: 50,
          completedLessons: {},
          mistakes: [],
          mistakeBank: [],
        }),
    }),
    {
      name: 'bhashasetu-en-hi-v2',
      onRehydrateStorage: () => (state) => {
        if (state) {
          sfx.setMuted(state.soundMuted);
          if (state.englishAccent) setSpeechAccent(state.englishAccent);
        }
      },
    }
  )
);
