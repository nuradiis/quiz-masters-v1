// -----------------------------------------------------------------
// QuizBoard — icon-free, ultra-clean quiz interface
// -----------------------------------------------------------------
import { useEffect, useRef, useState } from 'react';
import type { QuizState } from '../types/quiz.types';
import Timer from './Timer';

interface QuizBoardProps {
  quizState: QuizState;
  onAnswer: (answer: string) => void;
  onFinish: () => void;
}

// Skeleton shown while API call is in flight
export function QuizBoardSkeleton() {
  return (
    <div className="min-h-screen flex flex-col p-5 sm:p-8 max-w-2xl mx-auto w-full">
      <div className="flex items-center justify-between mb-8">
        <div className="h-8 w-32 skeleton rounded-xl" />
        <div className="h-8 w-24 skeleton rounded-xl" />
      </div>
      <div className="h-1.5 skeleton rounded-full mb-10" />
      <div className="h-5 w-28 skeleton rounded mb-4" />
      <div className="h-7 w-3/4 skeleton rounded mb-2" />
      <div className="h-7 w-1/2 skeleton rounded mb-10" />
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-14 skeleton rounded-xl" />
        ))}
      </div>
    </div>
  );
}

// Option label letters
const LABELS = ['A', 'B', 'C', 'D'];

export default function QuizBoard({ quizState, onAnswer, onFinish }: QuizBoardProps) {
  const { questions, currentIndex, answers, remainingSeconds, username } = quizState;
  const currentQuestion = questions[currentIndex];

  const [selected, setSelected] = useState<string | null>(null);
  const [animKey, setAnimKey]   = useState(0);

  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
  }, []);

  useEffect(() => {
    setSelected(null);
    setAnimKey((k) => k + 1);
  }, [currentIndex]);

  if (!currentQuestion) return null;

  const totalQuestions = questions.length;
  const answeredCount  = answers.length;
  const progressPct    = (answeredCount / totalQuestions) * 100;

  const handleSelect = (option: string) => {
    if (selected !== null) return;
    setSelected(option);
    feedbackTimerRef.current = setTimeout(() => onAnswer(option), 650);
  };

  const optionClass = (option: string): string => {
    if (!selected) return 'answer-option';
    if (option === currentQuestion.correctAnswer) return 'answer-option correct';
    if (option === selected)                       return 'answer-option incorrect';
    return 'answer-option revealed';
  };

  const difficultyStyle: Record<string, string> = {
    easy:   'text-emerald-400 border-emerald-500/30 bg-emerald-500/5',
    medium: 'text-amber-400   border-amber-500/30   bg-amber-500/5',
    hard:   'text-red-400     border-red-500/30     bg-red-500/5',
  };

  return (
    <div className="min-h-screen flex flex-col">

      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-64 rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
      </div>

      <div className="max-w-2xl mx-auto w-full flex flex-col flex-1 p-5 sm:p-8 relative z-10">

        {/* ---- Topbar ---- */}
        <header className="flex items-center justify-between mb-6 gap-4">

          {/* Left: avatar + name */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-800 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-indigo-400 leading-none">
                {username.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-sm font-medium text-slate-400 truncate">{username}</span>
          </div>

          {/* Right: counter + timer + submit */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 gap-1">
              <span className="font-bold text-white text-sm tabular-nums">
                {Math.min(currentIndex + 1, totalQuestions)}
              </span>
              <span className="text-slate-600 text-sm">/</span>
              <span className="text-slate-500 text-sm tabular-nums">{totalQuestions}</span>
            </div>

            <Timer remainingSeconds={remainingSeconds} />

            <button
              id="finish-early-btn"
              onClick={onFinish}
              className="text-xs text-slate-600 hover:text-slate-300 border border-slate-800
                         hover:border-slate-600 px-3 py-2 rounded-xl transition-all duration-200 tracking-wide"
            >
              Submit
            </button>
          </div>
        </header>

        {/* ---- Progress ---- */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-slate-600 mb-2 tabular-nums">
            <span>{answeredCount} answered</span>
            <span>{totalQuestions - answeredCount} left</span>
          </div>
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{ width: `${progressPct}%` }}
              role="progressbar"
              aria-valuenow={answeredCount}
              aria-valuemax={totalQuestions}
            />
          </div>
        </div>

        {/* ---- Question card ---- */}
        <div key={animKey} className="flex-1 flex flex-col animate-fade-slide-in">

          {/* Meta row */}
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            <span className="text-xs text-slate-600 font-medium">
              {currentQuestion.category}
            </span>
            <span className="w-px h-3 bg-slate-700" />
            <span
              className={`text-xs font-semibold border rounded-md px-2 py-0.5 capitalize tracking-wide
                ${difficultyStyle[currentQuestion.difficulty] ?? 'text-slate-400 border-slate-700'}`}
            >
              {currentQuestion.difficulty}
            </span>

            {/* Mobile: question counter */}
            <span className="sm:hidden ml-auto text-xs text-slate-600 tabular-nums">
              {Math.min(currentIndex + 1, totalQuestions)}/{totalQuestions}
            </span>
          </div>

          {/* Question text */}
          <h2 className="text-xl sm:text-2xl font-semibold text-white leading-relaxed mb-8 tracking-tight">
            {currentQuestion.question}
          </h2>

          {/* Answer options */}
          <div className="space-y-2.5 mt-auto" role="radiogroup" aria-label="Answer options">
            {currentQuestion.options.map((option, idx) => (
              <button
                key={idx}
                id={`answer-option-${idx}`}
                onClick={() => handleSelect(option)}
                className={optionClass(option)}
                aria-pressed={selected === option}
              >
                <span className="flex items-center gap-3.5">
                  {/* Letter label */}
                  <span
                    className={`shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center
                                 text-xs font-bold tracking-wider transition-all duration-200
                      ${selected && option === currentQuestion.correctAnswer
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : selected && option === selected
                        ? 'bg-red-500 border-red-500 text-white'
                        : 'border-slate-700 text-slate-500'
                      }`}
                  >
                    {LABELS[idx]}
                  </span>
                  <span className="text-sm leading-relaxed">{option}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
