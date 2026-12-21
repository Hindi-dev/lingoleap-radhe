export type ExerciseType =
  | 'multiple-choice'
  | 'word-bank'
  | 'listening'
  | 'fill-blank'
  | 'speaking';

export interface Exercise {
  id: string;
  type: ExerciseType;
  /** Instruction shown at top of exercise (bilingual) */
  instruction: string;
  instructionHi: string;
  /** Main prompt text (e.g. Hindi sentence to translate, or English sentence with blank) */
  prompt: string;
  /** Optional secondary hint or Hindi meaning */
  promptSub?: string;
  /** Text to speak via Web Speech API */
  audioText?: string;
  /** Options for multiple-choice or fill-blank */
  options?: string[];
  /** Word bank tiles for word-bank exercises (includes distractors) */
  wordBank?: string[];
  /** Correct answer (exact string for MC/fill-blank, or joined sentence for word-bank/listening/speaking) */
  correctAnswer: string;
  /** Additional accepted answers (e.g. contractions or slight variations) */
  acceptedAnswers?: string[];
  /** Explanation shown in feedback drawer */
  explanationHi: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  title: string;
  titleHi: string;
  description: string;
  xpReward: number;
  exercises: Exercise[];
}

export interface Unit {
  id: string;
  number: number;
  level: 'A1' | 'A2' | 'B1';
  title: string;
  titleHi: string;
  subtitle: string;
  color: 'green' | 'blue' | 'purple' | 'orange';
  lessons: Lesson[];
}

export interface VocabItem {
  id: string;
  unitId: string;
  english: string;
  hindi: string;
  pronunciationHi: string;
  exampleEn: string;
  exampleHi: string;
  category: string;
}
