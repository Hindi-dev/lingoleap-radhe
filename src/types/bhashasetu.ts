export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type PracticeMode = 'reading' | 'writing' | 'speaking' | 'coach';

export interface WordGloss {
  word: string;
  meaningHi: string;
  ipa?: string;
  translitHi?: string;
}

export interface ReadingPassage {
  id: string;
  unitId: string;
  cefrLevel: CefrLevel;
  scenario: string;
  titleHi: string;
  titleEn: string;
  passageEn: string;
  /** Word-level dictionary for tap-to-translate */
  glossary: Record<string, { meaningHi: string; ipa: string; translitHi: string }>;
  questionEn: string;
  questionHi: string;
  options: string[];
  correctAnswer: string;
  explanationHi: string;
}

export interface WritingPrompt {
  id: string;
  unitId: string;
  cefrLevel: CefrLevel;
  promptHi: string;
  hintHi: string;
  wordTiles: string[];
  expectedAnswer: string;
  acceptedAnswers?: string[];
  whyItWorksHi: string;
  conceptTag: string;
}

export interface SpeakingDrill {
  id: string;
  unitId: string;
  cefrLevel: CefrLevel;
  contextHi: string;
  targetEn: string;
  ipa?: string;
  translitHi?: string;
  meaningHi: string;
  focusTipHi: string;
}

export interface PlacementQuestion {
  id: string;
  section: 'grammar' | 'reading' | 'writing' | 'speaking';
  cefrLevel: CefrLevel;
  promptHi: string;
  passageEn?: string;
  questionEn?: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  conceptTag: string;
  explanationHi: string;
}

export interface MistakeItem {
  id: string;
  conceptTag: string;
  prompt: string;
  expectedAnswer: string;
  userAnswer?: string;
  explanationHi: string;
  repetitions: number;
  nextReviewAt: number; // epoch ms
}

export interface CoachScenario {
  id: string;
  titleHi: string;
  titleEn: string;
  descriptionHi: string;
  minLevel: CefrLevel;
  openingEn: string;
  openingHi: string;
}
