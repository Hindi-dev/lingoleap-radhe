import { ALL_LESSONS, UNITS } from '../data/curriculum';
import type { StartingLevel } from '../store/useAppStore';
import type { Exercise } from '../types/curriculum';

export type AdaptiveLevelId = 'A1' | 'A1+' | 'A2' | 'A2+' | 'B1' | 'B1+';

export interface AdaptiveProfile {
  level: AdaptiveLevelId;
  title: string;
  titleHi: string;
  nextLevel: AdaptiveLevelId | null;
  progressToNextPct: number;
  avgAccuracy: number;
  completedCount: number;
  recommendation: string;
  recommendationHi: string;
  targetCefr: 'A1' | 'A2' | 'B1';
}

/** Extra B1+ stretch exercises unlocked dynamically as the learner progresses */
export const B1_PLUS_EXERCISES: Exercise[] = [
  {
    id: 'adapt-b1p-1',
    type: 'multiple-choice',
    instruction: 'Choose the correct Passive Voice sentence',
    instructionHi: 'सही Passive Voice वाक्य चुनें',
    prompt: 'यह पत्र कल लिखा गया था।',
    audioText: 'This letter was written yesterday.',
    options: [
      'This letter was written yesterday.',
      'This letter wrote yesterday.',
      'This letter is writing yesterday.',
      'This letter has wrote yesterday.',
    ],
    correctAnswer: 'This letter was written yesterday.',
    explanationHi: 'Past Passive में "was/were + verb का तीसरा रूप (written)" लगता है।',
  },
  {
    id: 'adapt-b1p-2',
    type: 'fill-blank',
    instruction: 'Choose Present Perfect (experience)',
    instructionHi: 'अनुभव बताने के लिए सही शब्द भरें',
    prompt: 'I ___ never visited London.',
    promptSub: 'मैं कभी लंदन नहीं गया हूँ।',
    audioText: 'I have never visited London.',
    options: ['have', 'am', 'did', 'was'],
    correctAnswer: 'have',
    explanationHi: 'जीवन के अनुभव बताने के लिए Present Perfect ("have/has + V3") का उपयोग होता है।',
  },
  {
    id: 'adapt-b1p-3',
    type: 'word-bank',
    instruction: 'Build the Reported Speech sentence',
    instructionHi: 'अप्रत्यक्ष कथन (Reported Speech) बनाएं',
    prompt: 'उसने कहा कि वह व्यस्त थी।',
    audioText: 'She said that she was busy.',
    wordBank: ['She', 'said', 'that', 'she', 'was', 'busy', 'is'],
    correctAnswer: 'She said that she was busy',
    acceptedAnswers: ['She said that she was busy.', 'She said she was busy'],
    explanationHi: 'Reported speech में "said" के बाद वाक्य Past tense ("was") में बदल जाता है।',
  },
  {
    id: 'adapt-b1p-4',
    type: 'listening',
    instruction: 'Listen and type the advanced sentence',
    instructionHi: 'सुनें और लिखें',
    prompt: 'Tap to listen',
    promptSub: 'हिन्दी अर्थ: मैं दो घंटे से पढ़ाई कर रहा हूँ',
    audioText: 'I have been studying for two hours',
    correctAnswer: 'I have been studying for two hours',
    acceptedAnswers: ['I have been studying for two hours.'],
    explanationHi: 'जो काम पहले शुरू होकर अभी भी चल रहा हो, उसके लिए "have been + -ing" और "for" लगता है।',
  },
  {
    id: 'adapt-b1p-5',
    type: 'fill-blank',
    instruction: 'Choose the right preposition of time',
    instructionHi: 'सही समय सूचक शब्द चुनें',
    prompt: 'We have lived here ___ 2020.',
    promptSub: 'हम 2020 से यहाँ रह रहे हैं।',
    audioText: 'We have lived here since 2020.',
    options: ['since', 'for', 'from', 'by'],
    correctAnswer: 'since',
    explanationHi: 'निश्चित शुरुआती समय (2020, Monday, morning) के लिए "since" और अवधि (2 hours) के लिए "for" लगता है।',
  },
  {
    id: 'adapt-b1p-6',
    type: 'speaking',
    instruction: 'Speak this fluent sentence aloud',
    instructionHi: 'यह धाराप्रवाह वाक्य बोलें',
    prompt: 'I am looking forward to learning more.',
    promptSub: 'मैं और अधिक सीखने के लिए उत्सुक हूँ।',
    audioText: 'I am looking forward to learning more.',
    correctAnswer: 'I am looking forward to learning more.',
    acceptedAnswers: ['I am looking forward to learning more'],
    explanationHi: '"Look forward to" के बाद verb में "-ing" (learning) लगता है!',
  },
];

export function evaluateAdaptiveProfile(
  completedLessons: Record<string, number>,
  xp: number,
  startingLevel: StartingLevel,
  mistakesCount: number
): AdaptiveProfile {
  const entries = Object.values(completedLessons);
  const completedCount = entries.length;
  const avgAccuracy =
    completedCount > 0
      ? Math.round(entries.reduce((sum, acc) => sum + acc, 0) / completedCount)
      : 100;

  // Base score combines completed lessons, XP, and accuracy
  const baseLevelScore =
    completedCount * 15 +
    Math.floor(xp / 15) +
    (startingLevel === 'B1' ? 40 : startingLevel === 'A2' ? 20 : 0) -
    Math.min(15, mistakesCount * 2);

  if (baseLevelScore >= 170 && avgAccuracy >= 75) {
    return {
      level: 'B1+',
      title: 'Fluent Explorer',
      titleHi: 'धाराप्रवाह स्तर (उच्च)',
      nextLevel: null,
      progressToNextPct: 100,
      avgAccuracy,
      completedCount,
      targetCefr: 'B1',
      recommendation: 'Tackling Passive Voice, Present Perfect, and Reported Speech.',
      recommendationHi: 'आपकी प्रगति शानदार है! अब Passive Voice और Present Perfect का अभ्यास करें।',
    };
  }

  if (baseLevelScore >= 120) {
    return {
      level: 'B1',
      title: 'Intermediate Speaker',
      titleHi: 'मध्यम स्तर (B1)',
      nextLevel: 'B1+',
      progressToNextPct: Math.min(95, Math.round(((baseLevelScore - 120) / 50) * 100)),
      avgAccuracy,
      completedCount,
      targetCefr: 'B1',
      recommendation: 'Focus on Conditionals, Workplace English, and Idioms.',
      recommendationHi: 'Conditionals, Office English और मुहावरों के साथ अपने स्तर को B1+ पर ले जाएं।',
    };
  }

  if (baseLevelScore >= 80) {
    return {
      level: 'A2+',
      title: 'Confident Builder',
      titleHi: 'उन्नत प्रारंभिक स्तर (A2+)',
      nextLevel: 'B1',
      progressToNextPct: Math.min(95, Math.round(((baseLevelScore - 80) / 40) * 100)),
      avgAccuracy,
      completedCount,
      targetCefr: 'A2',
      recommendation: 'Mastering Modals, Questions, and Connectors with B1 previews.',
      recommendationHi: 'Modals और Connectors मजबूत करें—जल्द ही B1 स्तर अनलॉक होगा!',
    };
  }

  if (baseLevelScore >= 45) {
    return {
      level: 'A2',
      title: 'Elementary Learner',
      titleHi: 'प्रारंभिक स्तर (A2)',
      nextLevel: 'A2+',
      progressToNextPct: Math.min(95, Math.round(((baseLevelScore - 45) / 35) * 100)),
      avgAccuracy,
      completedCount,
      targetCefr: 'A2',
      recommendation: 'Building Past/Future Tenses, Articles, and Prepositions.',
      recommendationHi: 'Past/Future Tenses और Articles का अभ्यास करके आगे बढ़ें।',
    };
  }

  if (baseLevelScore >= 20) {
    return {
      level: 'A1+',
      title: 'Rising Beginner',
      titleHi: 'बढ़ता शुरुआती स्तर (A1+)',
      nextLevel: 'A2',
      progressToNextPct: Math.min(95, Math.round(((baseLevelScore - 20) / 25) * 100)),
      avgAccuracy,
      completedCount,
      targetCefr: 'A1',
      recommendation: 'Strengthening daily conversations, food, and travel phrases.',
      recommendationHi: 'रोज़मर्रा की बातचीत मजबूत हो रही है—अब A2 के लिए तैयार हों!',
    };
  }

  return {
    level: 'A1',
    title: 'Foundation Starter',
    titleHi: 'शुरुआती स्तर (A1)',
    nextLevel: 'A1+',
    progressToNextPct: Math.max(10, Math.min(95, Math.round((baseLevelScore / 20) * 100))),
    avgAccuracy,
    completedCount,
    targetCefr: 'A1',
    recommendation: 'Starting with core greetings, polite words, and basic sentences.',
    recommendationHi: 'बुनियादी अभिवादन और आसान वाक्यों से मजबूत शुरुआत करें।',
  };
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

/**
 * Generates a 6-question adaptive practice set matched to the user's current level,
 * prioritizing saved mistakes first, then level-appropriate exercises, plus 1-2 stretch questions.
 */
export function buildAdaptivePracticeExercises(
  profile: AdaptiveProfile,
  mistakes: Exercise[]
): Exercise[] {
  const picked: Exercise[] = [];
  const usedIds = new Set<string>();

  const addUnique = (items: Exercise[], maxCount: number) => {
    for (const item of items) {
      if (picked.length >= maxCount) break;
      if (!usedIds.has(item.id)) {
        usedIds.add(item.id);
        picked.push(item);
      }
    }
  };

  // 1. Include up to 2 saved mistakes for targeted reinforcement
  if (mistakes.length > 0) {
    addUnique(shuffle(mistakes), 2);
  }

  const a1Pool = UNITS.filter((u) => u.level === 'A1')
    .flatMap((u) => u.lessons)
    .flatMap((l) => l.exercises);
  const a2Pool = UNITS.filter((u) => u.level === 'A2')
    .flatMap((u) => u.lessons)
    .flatMap((l) => l.exercises);
  const b1Pool = UNITS.filter((u) => u.level === 'B1')
    .flatMap((u) => u.lessons)
    .flatMap((l) => l.exercises);

  // 2. Add level-matched + gradual stretch material
  switch (profile.level) {
    case 'A1':
      addUnique(shuffle(a1Pool), 5);
      addUnique(shuffle(a2Pool), 6); // 1 gentle A2 preview
      break;
    case 'A1+':
      addUnique(shuffle(a1Pool), 4);
      addUnique(shuffle(a2Pool), 6); // 2 A2 stretch questions
      break;
    case 'A2':
      addUnique(shuffle(a2Pool), 5);
      addUnique(shuffle(b1Pool), 6); // 1 B1 preview
      break;
    case 'A2+':
      addUnique(shuffle(a2Pool), 4);
      addUnique(shuffle(b1Pool), 6); // 2 B1 stretch questions
      break;
    case 'B1':
      addUnique(shuffle(b1Pool), 4);
      addUnique(shuffle(B1_PLUS_EXERCISES), 6); // 2 B1+ stretch questions
      break;
    case 'B1+':
      addUnique(shuffle(B1_PLUS_EXERCISES), 4);
      addUnique(shuffle(b1Pool), 6);
      break;
  }

  // Fallback fill if needed
  if (picked.length < 6) {
    addUnique(shuffle(ALL_LESSONS.flatMap((l) => l.exercises)), 6);
  }

  return picked;
}
