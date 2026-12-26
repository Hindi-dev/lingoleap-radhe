export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type EnglishAccent = 'en-IN' | 'en-GB' | 'en-US';

export type PracticeMode = 'reading' | 'writing' | 'speaking' | 'coach' | 'superfluency';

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

export interface GrammarRule {
  id: string;
  unitId: string;
  cefrLevel: CefrLevel;
  title: string;
  titleHi: string;
  patternBlocks: string[];
  patternFormula: string;
  hindiExplanation: string;
  exampleEn: string;
  exampleHi: string;
  /** Step 2: 2 rapid-fire jumbles/listening drills strictly for this rule */
  drills: {
    id: string;
    type: 'jumble' | 'listening';
    promptHi: string;
    audioText: string;
    wordTiles?: string[];
    expectedAnswer: string;
    acceptedAnswers?: string[];
  }[];
  /** Step 3: Guided AI Chat prompt eliciting the rule */
  guidedPromptEn: string;
  guidedPromptHi: string;
  targetPatternRegex: string;
  /** Step 4: 60-second Free Speaking prompt */
  freeSpeakPromptEn: string;
  freeSpeakPromptHi: string;
  usedWellLabel: string;
  needsPracticeLabel: string;
}

export interface UserRuleMastery {
  ruleId: string;
  currentStep: number; // 1..5
  repetitionStage: number; // 0..5 -> Ebbinghaus [1, 2, 4, 7, 14, 30] days
  nextReviewAt: number; // epoch ms
  lastScore: number; // 0..100
  updatedAt: number;
}

export type MistakeTag =
  | 'none'
  | 'tenses'
  | 'articles'
  | 'prepositions'
  | 'subject_verb'
  | 'hinglish_grammar'
  | 'fluency';

export interface TutorTurn {
  id: string;
  sessionId: string;
  userTranscript: string;
  aiReply: string;
  hindiCorrection?: string;
  targetRuleUsed: boolean;
  mistakeTag?: MistakeTag;
  createdAt: number;
}

export interface WritingFeedbackResult {
  isCorrect: boolean;
  corrected: string;
  whyItWorksHi: string;
  feedbackHi: string;
  mistake_tag: MistakeTag;
  source: 'gemini-edge' | 'local-fallback';
}
