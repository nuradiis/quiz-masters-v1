// -----------------------------------------------------------------
// LoginScreen — two-column layout: left = identity, right = settings
// -----------------------------------------------------------------
import { useState, type FormEvent } from 'react';
import type { QuizConfig } from '../types/quiz.types';
import { loadQuizState } from '../utils/storage';

interface LoginScreenProps {
  onStart: (username: string, config: QuizConfig) => void;
  onResume: () => void;
  isLoading: boolean;
  error: string | null;
  savedUsername: string | null;
}

const DEFAULT_CONFIG: QuizConfig = {
  amount: 10,
  difficulty: 'any',
  duration: 600,
};

const DIFFICULTIES: { value: QuizConfig['difficulty']; label: string; sub: string }[] = [
  { value: 'any',    label: 'Any',    sub: 'Mixed'  },
  { value: 'easy',   label: 'Easy',   sub: 'Chill'  },
  { value: 'medium', label: 'Medium', sub: 'Fair'   },
  { value: 'hard',   label: 'Hard',   sub: 'Tough'  },
];

export default function LoginScreen({
  onStart,
  onResume,
  isLoading,
  error,
}: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [config, setConfig]     = useState<QuizConfig>(DEFAULT_CONFIG);

  const savedState = loadQuizState();
  const canResume  =
    savedState !== null &&
    !savedState.isFinished &&
    savedState.questions.length > 0 &&
    savedState.currentIndex < savedState.questions.length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    onStart(username.trim(), config);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">

      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[450px]"
          style={{
            background: 'radial-gradient(ellipse, rgba(99,102,241,0.09) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </div>

      {/* ── Outer wrapper: max-width wider to hold two columns ── */}
      <div className="w-full max-w-3xl relative z-10">

        {/* ── Logo + wordmark (above the two-col card) ── */}
        <div className="mb-7">
          <div className="w-9 h-9 rounded-xl border border-indigo-500/30 bg-indigo-500/10
                          flex items-center justify-center mb-4">
            <div className="w-3.5 h-3.5 rounded-[3px] bg-indigo-400" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Quiz<span className="text-indigo-400">Master</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-light tracking-wide">
            Test your knowledge. Beat the clock.
          </p>
        </div>

        {/* ── Resume banner ── */}
        {canResume && (
          <div className="mb-5 px-4 py-3.5 rounded-xl border border-indigo-500/20 bg-indigo-500/5
                          flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-indigo-300 tracking-widest uppercase">
                Session found
              </p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {savedState!.username} · Q{savedState!.currentIndex + 1} of {savedState!.questions.length}
              </p>
            </div>
            <button
              onClick={onResume}
              className="shrink-0 text-xs font-semibold text-indigo-400 hover:text-white
                         transition-colors tracking-widest uppercase"
            >
              Continue
            </button>
          </div>
        )}

        {/* ── Two-column card ── */}
        <form onSubmit={handleSubmit}>
          <div className="card overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr]">

              {/* ─────────── LEFT: Identity + CTA ─────────── */}
              <div className="p-7 flex flex-col justify-between gap-6">

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="username"
                      className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2"
                    >
                      Your name
                    </label>
                    <input
                      id="username"
                      type="text"
                      placeholder="Enter your name to begin"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="input-field"
                      autoComplete="off"
                      maxLength={32}
                    />
                  </div>

                  {/* Summary of current config */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                      Quiz summary
                    </p>
                    <div className="space-y-1.5">
                      {[
                        { label: 'Questions', value: `${config.amount} questions` },
                        { label: 'Difficulty', value: config.difficulty === 'any' ? 'Any difficulty' : config.difficulty.charAt(0).toUpperCase() + config.difficulty.slice(1) },
                        { label: 'Timer', value: `${config.duration / 60} minutes` },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center justify-between text-sm">
                          <span className="text-slate-500">{item.label}</span>
                          <span className="text-slate-300 font-medium">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Error */}
                  {error && (
                    <div className="text-xs text-red-400 border border-red-500/20 bg-red-500/5
                                    rounded-xl px-4 py-3 leading-relaxed">
                      {error}
                    </div>
                  )}

                  <button
                    id="start-quiz-btn"
                    type="submit"
                    disabled={isLoading || !username.trim()}
                    className="btn-primary w-full flex items-center justify-center gap-2.5"
                  >
                    {isLoading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        <span>Fetching…</span>
                      </>
                    ) : (
                      <span>Start Quiz</span>
                    )}
                  </button>
                </div>
              </div>

              {/* ─────────── Vertical divider ─────────── */}
              <div className="hidden md:block w-px bg-slate-800 my-7" />
              {/* Horizontal divider for mobile */}
              <div className="md:hidden h-px bg-slate-800 mx-7" />

              {/* ─────────── RIGHT: Settings ─────────── */}
              <div className="p-7 flex flex-col gap-6">

                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Quiz settings
                </p>

                {/* Questions count */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label
                      htmlFor="amount"
                      className="text-xs font-medium text-slate-500"
                    >
                      Number of questions
                    </label>
                    <span className="text-sm font-bold text-indigo-400 tabular-nums">
                      {config.amount}
                    </span>
                  </div>
                  <input
                    id="amount"
                    type="range"
                    min={5} max={20} step={5}
                    value={config.amount}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, amount: Number(e.target.value) }))
                    }
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-slate-700 mt-1.5 px-0.5">
                    {[5, 10, 15, 20].map((v) => (
                      <span key={v} className={config.amount === v ? 'text-slate-400' : ''}>
                        {v}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Difficulty */}
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-3">
                    Difficulty
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {DIFFICULTIES.map((d) => (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => setConfig((c) => ({ ...c, difficulty: d.value }))}
                        className={`flex flex-col items-center py-2.5 px-1 rounded-xl border
                                    text-center transition-all duration-150
                          ${config.difficulty === d.value
                            ? 'border-indigo-500 bg-indigo-500/15 text-indigo-300'
                            : 'border-slate-800 bg-slate-800/40 text-slate-500 hover:border-slate-700 hover:text-slate-400'
                          }`}
                      >
                        <span className="text-xs font-semibold">{d.label}</span>
                        <span className="text-[10px] mt-0.5 opacity-60">{d.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timer */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label
                      htmlFor="duration"
                      className="text-xs font-medium text-slate-500"
                    >
                      Time limit
                    </label>
                    <span className="text-sm font-bold text-indigo-400 tabular-nums">
                      {config.duration / 60} min
                    </span>
                  </div>
                  <input
                    id="duration"
                    type="range"
                    min={120} max={1200} step={120}
                    value={config.duration}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, duration: Number(e.target.value) }))
                    }
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-slate-700 mt-1.5 px-0.5">
                    <span>2 min</span>
                    <span>10 min</span>
                    <span>20 min</span>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <p className="text-center text-xs text-slate-700 mt-6 tracking-wide">
          Powered by{' '}
          <a
            href="https://opentdb.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-500 transition-colors underline underline-offset-2"
          >
            Open Trivia Database
          </a>
        </p>

      </div>
    </div>
  );
}
