// -----------------------------------------------------------------
// useQuizState — the centralised quiz state machine
//
// Responsibilities:
//  1. Bootstrap from localStorage on mount (resume support)
//  2. Fetch questions from OpenTDB when starting fresh
//  3. Run the countdown timer via setInterval (cleans up on unmount)
//  4. Persist the FULL state to localStorage on every meaningful change
//     so a refresh/close always restores the exact position
//  5. Expose actions: startQuiz, submitAnswer, finishQuiz, resetQuiz
//
// localStorage sync strategy:
//  - A single `useEffect` watches [state] and calls saveQuizState()
//    whenever anything changes.  This is simpler and more reliable than
//    sprinkling save() calls inside each action.
// -----------------------------------------------------------------
import { useCallback, useEffect, useRef, useState } from 'react';
import type { QuizConfig, QuizQuestion, QuizState, Screen, UserAnswer } from '../types/quiz.types';
import { fetchQuizQuestions } from '../utils/api';
import { clearQuizState, loadQuizState, saveQuizState } from '../utils/storage';

// ---- internal state shape (what the hook manages) ---------------
interface HookState {
  screen: Screen;
  quizState: QuizState | null;
  isLoading: boolean;
  error: string | null;
}

interface UseQuizStateReturn {
  screen: Screen;
  quizState: QuizState | null;
  isLoading: boolean;
  error: string | null;
  savedUsername: string | null;
  startQuiz: (username: string, config: QuizConfig) => Promise<void>;
  resumeQuiz: () => void;
  submitAnswer: (answer: string) => void;
  finishQuiz: () => void;
  resetQuiz: () => void;
}

const DEFAULT_DURATION_SECONDS = 600; // 10 minutes

export function useQuizState(): UseQuizStateReturn {
  // --------------- local state ----------------------------------
  const [hookState, setHookState] = useState<HookState>({
    screen: 'login',
    quizState: null,
    isLoading: false,
    error: null,
  });

  // Stable ref so the timer interval closure always has the latest quizState
  const quizStateRef = useRef<QuizState | null>(null);
  quizStateRef.current = hookState.quizState;

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // --------------- helper: update quizState inside hookState ----
  const setQuizState = useCallback((updater: (prev: QuizState) => QuizState) => {
    setHookState((prev) => {
      if (!prev.quizState) return prev;
      return { ...prev, quizState: updater(prev.quizState) };
    });
  }, []);

  // --------------- persist to localStorage on every change ------
  // This single effect is the ONLY place we call saveQuizState,
  // which keeps the persistence logic in one easy-to-reason-about spot.
  useEffect(() => {
    if (hookState.quizState) {
      saveQuizState(hookState.quizState);
    }
  }, [hookState.quizState]);

  // --------------- timer management -----------------------------
  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer(); // prevent duplicate intervals
    timerRef.current = setInterval(() => {
      const current = quizStateRef.current;
      if (!current) return;

      if (current.remainingSeconds <= 1) {
        // Time's up — force finish
        stopTimer();
        setHookState((prev) => {
          if (!prev.quizState) return prev;
          const finished: QuizState = { ...prev.quizState, remainingSeconds: 0, isFinished: true };
          saveQuizState(finished); // immediate save before state propagates
          return { ...prev, screen: 'result', quizState: finished };
        });
      } else {
        setQuizState((qs) => ({ ...qs, remainingSeconds: qs.remainingSeconds - 1 }));
      }
    }, 1000);
  }, [stopTimer, setQuizState]);

  // Clean up timer on unmount
  useEffect(() => () => stopTimer(), [stopTimer]);

  // --------------- bootstrap from localStorage ------------------
  // We check for a saved state ONCE on mount.
  // If found AND not finished, we surface it; the user can resume.
  const [savedUsername, setSavedUsername] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadQuizState();
    if (saved) {
      setSavedUsername(saved.username);
    }
  }, []);

  // --------------- actions --------------------------------------

  /** Start a brand-new quiz. Fetches questions, resets all state. */
  const startQuiz = useCallback(
    async (username: string, config: QuizConfig) => {
      clearQuizState();
      setHookState({ screen: 'quiz', quizState: null, isLoading: true, error: null });

      try {
        const questions: QuizQuestion[] = await fetchQuizQuestions(config);
        const newState: QuizState = {
          username,
          questions,
          currentIndex: 0,
          answers: [],
          remainingSeconds: config.duration ?? DEFAULT_DURATION_SECONDS,
          isFinished: false,
          startedAt: new Date().toISOString(),
        };
        setHookState({ screen: 'quiz', quizState: newState, isLoading: false, error: null });
        startTimer();
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to fetch questions.';
        setHookState({ screen: 'login', quizState: null, isLoading: false, error: msg });
      }
    },
    [startTimer],
  );

  /** Resume a previously saved quiz session from localStorage */
  const resumeQuiz = useCallback(() => {
    const saved = loadQuizState();
    if (!saved || saved.isFinished) return;

    setHookState({ screen: 'quiz', quizState: saved, isLoading: false, error: null });
    startTimer();
  }, [startTimer]);

  /** Record the user's answer and advance to the next question */
  const submitAnswer = useCallback(
    (selectedAnswer: string) => {
      setHookState((prev) => {
        if (!prev.quizState) return prev;
        const qs = prev.quizState;
        const currentQ = qs.questions[qs.currentIndex];
        if (!currentQ) return prev;

        const newAnswer: UserAnswer = {
          questionId: currentQ.id,
          selectedAnswer,
          isCorrect: selectedAnswer === currentQ.correctAnswer,
        };

        const newAnswers = [...qs.answers, newAnswer];
        const nextIndex = qs.currentIndex + 1;
        const allAnswered = nextIndex >= qs.questions.length;

        const updatedQS: QuizState = {
          ...qs,
          answers: newAnswers,
          currentIndex: nextIndex,
          isFinished: allAnswered,
        };

        // If all questions answered, stop timer and move to results
        if (allAnswered) {
          stopTimer();
          saveQuizState(updatedQS);
          return { ...prev, screen: 'result', quizState: updatedQS };
        }

        return { ...prev, quizState: updatedQS };
      });
    },
    [stopTimer],
  );

  /** Manually close/submit the quiz early */
  const finishQuiz = useCallback(() => {
    stopTimer();
    setHookState((prev) => {
      if (!prev.quizState) return prev;
      const finished: QuizState = { ...prev.quizState, isFinished: true };
      saveQuizState(finished);
      return { ...prev, screen: 'result', quizState: finished };
    });
  }, [stopTimer]);

  /** Clear everything and return to the login screen */
  const resetQuiz = useCallback(() => {
    stopTimer();
    clearQuizState();
    setSavedUsername(null);
    setHookState({ screen: 'login', quizState: null, isLoading: false, error: null });
  }, [stopTimer]);

  return {
    screen: hookState.screen,
    quizState: hookState.quizState,
    isLoading: hookState.isLoading,
    error: hookState.error,
    savedUsername,
    startQuiz,
    resumeQuiz,
    submitAnswer,
    finishQuiz,
    resetQuiz,
  };
}
