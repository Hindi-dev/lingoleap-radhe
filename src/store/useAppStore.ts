import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ALL_LESSONS } from '../data/curriculum';
import type { Exercise } from '../types/curriculum';
import { sfx } from '../utils/sound';

export type StartingLevel = 'A1' | 'A2' | 'B1';

interface AppState {
  hasOnboarded: boolean;
  userName: string;
  dailyGoalXp: number;
  startingLevel: StartingLevel;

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

  // Actions
  completeOnboarding: (name: string, dailyGoalXp: number, level: StartingLevel) => void;
  loseHeart: () => void;
  refillHeartsWithGems: () => boolean;
  earnHeartFromPractice: () => void;
  recordMistake: (exercise: Exercise) => void;
  resolveMistake: (exerciseId: string) => void;
  completeLesson: (lessonId: string, earnedXp: number, accuracy: number) => void;
  earnGameReward: (earnedXp: number, earnedGems: number) => void;
  toggleSound: () => void;
  setDailyGoal: (xp: number) => void;
  resetProgress: () => void;
}

const getTodayStr = () => new Date().toISOString().slice(0, 10);

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hasOnboarded: false,
      userName: 'Radhe',
      dailyGoalXp: 30,
      startingLevel: 'A1',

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

      completeOnboarding: (name, dailyGoalXp, level) => {
        const completed: Record<string, number> = {};
        // If user picks A2 or B1, pre-unlock earlier units so they can jump right in
        if (level === 'A2' || level === 'B1') {
          ALL_LESSONS.filter((l) => l.unitId === 'unit-1').forEach((l) => {
            completed[l.id] = 100;
          });
        }
        if (level === 'B1') {
          ALL_LESSONS.filter((l) => l.unitId === 'unit-2').forEach((l) => {
            completed[l.id] = 100;
          });
        }
        set({
          hasOnboarded: true,
          userName: name.trim() || 'Radhe',
          dailyGoalXp,
          startingLevel: level,
          completedLessons: completed,
          lastActiveDate: getTodayStr(),
        });
      },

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
          if (state.mistakes.some((m) => m.id === exercise.id)) return state;
          return { mistakes: [...state.mistakes, exercise] };
        }),

      resolveMistake: (exerciseId) =>
        set((state) => ({
          mistakes: state.mistakes.filter((m) => m.id !== exerciseId),
        })),

      completeLesson: (lessonId, earnedXp, accuracy) =>
        set((state) => {
          const today = getTodayStr();
          const isNewDay = state.lastActiveDate !== today;
          const prevBest = state.completedLessons[lessonId] ?? 0;
          const isFirstTime = prevBest === 0;

          return {
            xp: state.xp + earnedXp,
            dailyXp: (isNewDay ? 0 : state.dailyXp) + earnedXp,
            streak: isNewDay ? state.streak + 1 : Math.max(1, state.streak),
            lastActiveDate: today,
            gems: state.gems + (isFirstTime ? 15 : 5),
            completedLessons: {
              ...state.completedLessons,
              [lessonId]: Math.max(prevBest, accuracy),
            },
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

      setDailyGoal: (dailyGoalXp) => set({ dailyGoalXp }),

      resetProgress: () =>
        set({
          hasOnboarded: false,
          xp: 0,
          dailyXp: 0,
          streak: 1,
          lastActiveDate: getTodayStr(),
          hearts: 5,
          gems: 50,
          completedLessons: {},
          mistakes: [],
        }),
    }),
    {
      name: 'lingoleap-en-hi-v1',
      onRehydrateStorage: () => (state) => {
        if (state) {
          sfx.setMuted(state.soundMuted);
        }
      },
    }
  )
);
