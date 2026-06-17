// -----------------------------------------------------------------
// App.tsx — root component with splash screen gate
// -----------------------------------------------------------------
import { useState } from 'react';
import { useQuizState } from './hooks/useQuizState';
import SplashScreen    from './components/SplashScreen';
import LoginScreen     from './components/LoginScreen';
import QuizBoard, { QuizBoardSkeleton } from './components/QuizBoard';
import ResultScreen    from './components/ResultScreen';

export default function App() {
  // Splash only shows once per session (not on every re-render/resume)
  const [splashDone, setSplashDone] = useState(false);

  const {
    screen,
    quizState,
    isLoading,
    error,
    savedUsername,
    startQuiz,
    resumeQuiz,
    submitAnswer,
    finishQuiz,
    resetQuiz,
  } = useQuizState();

  // Show animated splash screen on initial load
  if (!splashDone) {
    return <SplashScreen onComplete={() => setSplashDone(true)} />;
  }

  if (screen === 'login') {
    return (
      <LoginScreen
        onStart={startQuiz}
        onResume={resumeQuiz}
        isLoading={isLoading}
        error={error}
        savedUsername={savedUsername}
      />
    );
  }

  if (screen === 'quiz') {
    if (isLoading || !quizState) return <QuizBoardSkeleton />;
    return (
      <QuizBoard
        quizState={quizState}
        onAnswer={submitAnswer}
        onFinish={finishQuiz}
      />
    );
  }

  if (screen === 'result' && quizState) {
    return <ResultScreen quizState={quizState} onReset={resetQuiz} />;
  }

  return null;
}
