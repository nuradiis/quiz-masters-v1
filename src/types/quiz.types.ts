// -----------------------------------------------------------------
// Shared TypeScript types for the Quiz Application
// -----------------------------------------------------------------

/** Raw question shape returned by the OpenTDB API */
export interface OpenTDBQuestion {
  type: string;
  difficulty: string;
  category: string;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
}

/** A question after we normalise it (shuffled options, decoded HTML) */
export interface QuizQuestion {
  id: string;                 // stable index-based id
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;           // HTML-entity-decoded
  options: string[];          // shuffled choices (decoded)
  correctAnswer: string;      // decoded
}

/** One recorded answer from the user */
export interface UserAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
}

/** Everything persisted to localStorage */
export interface QuizState {
  username: string;
  questions: QuizQuestion[];
  currentIndex: number;
  answers: UserAnswer[];
  remainingSeconds: number;
  isFinished: boolean;
  startedAt: string;          // ISO timestamp, for display
}

/** Screen enum for routing between views */
export type Screen = 'login' | 'quiz' | 'result';

/** Config knobs surfaced in the UI */
export interface QuizConfig {
  amount: number;             // number of questions (default 10)
  difficulty: 'easy' | 'medium' | 'hard' | 'any';
  duration: number;           // total seconds (default 600 = 10 min)
}
