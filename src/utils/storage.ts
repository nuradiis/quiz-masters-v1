// -----------------------------------------------------------------
// localStorage persistence helpers
//  - Single key stores the entire QuizState snapshot
//  - All reads are wrapped in try/catch so a corrupt payload never
//    crashes the app — it simply returns null (fresh start).
// -----------------------------------------------------------------
import type { QuizState } from '../types/quiz.types';

const STORAGE_KEY = 'quiz_state_v1';

export function saveQuizState(state: QuizState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('[localStorage] Failed to save quiz state:', err);
  }
}

export function loadQuizState(): QuizState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as QuizState;
  } catch {
    return null;
  }
}

export function clearQuizState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
