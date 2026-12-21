import React from 'react';
import { Dumbbell, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { ALL_LESSONS } from '../data/curriculum';
import { useAppStore } from '../store/useAppStore';
import type { Lesson } from '../types/curriculum';
import { sfx } from '../utils/sound';
import { Mascot } from './Mascot';

interface PracticeHubProps {
  onStartPractice: (lesson: Lesson) => void;
}

export const PracticeHub: React.FC<PracticeHubProps> = ({ onStartPractice }) => {
  const { mistakes, hearts, maxHearts, gems, refillHeartsWithGems } = useAppStore();

  const handleStartMistakes = () => {
    sfx.tap();
    const practiceLesson: Lesson = {
      id: 'practice-mistakes',
      unitId: 'practice',
      title: 'Mistake Review',
      titleHi: 'गलतियों का अभ्यास',
      description: 'Review exercises you missed earlier.',
      xpReward: 10,
      exercises: mistakes.slice(0, 5),
    };
    onStartPractice(practiceLesson);
  };

  const handleStartQuickPractice = () => {
    sfx.tap();
    // Pick 5 mixed exercises from the curriculum
    const allExercises = ALL_LESSONS.flatMap((l) => l.exercises);
    const shuffled = [...allExercises].sort(() => Math.random() - 0.5).slice(0, 5);
    const practiceLesson: Lesson = {
      id: 'practice-quick',
      unitId: 'practice',
      title: 'Daily Mix Practice',
      titleHi: 'त्वरित अभ्यास',
      description: 'Sharpen your English skills and earn +1 Heart.',
      xpReward: 10,
      exercises: shuffled,
    };
    onStartPractice(practiceLesson);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      <div className="rounded-3xl bg-gradient-to-r from-sky-500 to-indigo-500 text-white p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black">Practice Hub</h2>
          <p className="text-sm font-bold opacity-90 mt-1">
            अभ्यास करें, अपनी गलतियों को सुधारें और +1 Heart पाएं!
          </p>
        </div>
        <Mascot mood="happy" size={72} className="shrink-0" />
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
              Complete any practice session to restore +1 Heart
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
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800">Mistake Review</h3>
              <p className="text-sm font-semibold text-slate-500">
                {mistakes.length > 0
                  ? `You have ${mistakes.length} saved mistake${mistakes.length > 1 ? 's' : ''} to review.`
                  : 'कोई गलती बाकी नहीं है! आप बहुत अच्छा कर रहे हैं।'}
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
          onClick={handleStartMistakes}
          className={`w-full py-3.5 rounded-2xl font-extrabold uppercase tracking-wide ${
            mistakes.length > 0
              ? 'btn-3d btn-3d-gold cursor-pointer'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          Review Mistakes (+1 Heart)
        </button>
      </div>

      {/* Quick Mixed Practice */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Dumbbell className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              Quick 5-Question Practice
              <Sparkles className="w-4 h-4 text-emerald-500" />
            </h3>
            <p className="text-sm font-semibold text-slate-500">
              Practice random English–Hindi questions to stay sharp and earn +1 Heart.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStartQuickPractice}
          className="w-full py-3.5 rounded-2xl font-extrabold uppercase tracking-wide btn-3d btn-3d-green cursor-pointer"
        >
          Start Quick Practice (+1 Heart &amp; +10 XP)
        </button>
      </div>
    </div>
  );
};
