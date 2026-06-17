// -----------------------------------------------------------------
// ResultScreen — two-column layout: left = score ring, right = stats
// -----------------------------------------------------------------
import type { QuizState } from '../types/quiz.types';

interface ResultScreenProps {
  quizState: QuizState;
  onReset: () => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

export default function ResultScreen({ quizState, onReset }: ResultScreenProps) {
  const { username, questions, answers, remainingSeconds, startedAt } = quizState;

  const total      = questions.length;
  const correct    = answers.filter((a) => a.isCorrect).length;
  const incorrect  = answers.filter((a) => !a.isCorrect).length;
  const unanswered = total - answers.length;
  const scorePct   = Math.round((correct / total) * 100);

  // Elapsed time
  const elapsedSec = Math.round((Date.now() - new Date(startedAt).getTime()) / 1000);
  const eMins      = Math.floor(elapsedSec / 60);
  const eSecs      = elapsedSec % 60;

  const getRank = (): { label: string; sub: string; colour: string; ringColour: string } => {
    if (scorePct >= 90) return { label: 'Outstanding',    sub: 'You nailed it.',           colour: 'text-amber-400',   ringColour: '#f59e0b' };
    if (scorePct >= 70) return { label: 'Great Job',      sub: 'Well above average.',      colour: 'text-emerald-400', ringColour: '#34d399' };
    if (scorePct >= 50) return { label: 'Good Effort',    sub: 'More than half correct.',  colour: 'text-indigo-400',  ringColour: '#818cf8' };
    if (scorePct >= 30) return { label: 'Keep Studying',  sub: 'Room to improve.',         colour: 'text-amber-400',   ringColour: '#f59e0b' };
    return                     { label: 'Try Again',      sub: 'Practice makes perfect.',  colour: 'text-red-400',     ringColour: '#f87171' };
  };
  const rank = getRank();

  // SVG ring
  const R = 44;
  const C = 2 * Math.PI * R;
  const offset = C - (scorePct / 100) * C;

  const stats: { label: string; value: number; colour: string; bar: string }[] = [
    { label: 'Correct answers', value: correct,   colour: 'text-emerald-400', bar: 'bg-emerald-500' },
    { label: 'Wrong answers',   value: incorrect, colour: 'text-red-400',     bar: 'bg-red-500'     },
    { label: 'Not answered',    value: unanswered, colour: 'text-slate-500',  bar: 'bg-slate-600'   },
    { label: 'Total questions', value: total,      colour: 'text-white',      bar: 'bg-indigo-500'  },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-6">

      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px]"
          style={{
            background: 'radial-gradient(ellipse, rgba(99,102,241,0.08) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </div>

      <div className="w-full max-w-3xl relative z-10">

        {/* ── Page header ── */}
        <div className="mb-7">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Result</p>
          <h1 className="text-3xl font-black tracking-tight text-white">Quiz Complete</h1>
          <p className="text-slate-500 text-sm mt-1">{username}</p>
        </div>

        {/* ── Two-column card ── */}
        <div className="card overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr]">

            {/* ─────────── LEFT: Score ring + rank ─────────── */}
            <div className="p-7 flex flex-col items-center justify-center gap-5">

              {/* Ring */}
              <div className="relative w-36 h-36">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50" cy="50" r={R}
                    fill="none" stroke="#1e293b" strokeWidth="7"
                  />
                  <circle
                    cx="50" cy="50" r={R}
                    fill="none"
                    stroke={rank.ringColour}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={C}
                    strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1)' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-white tabular-nums">{scorePct}%</span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">score</span>
                </div>
              </div>

              {/* Rank label */}
              <div className="text-center">
                <p className={`text-xl font-bold tracking-tight ${rank.colour}`}>{rank.label}</p>
                <p className="text-slate-500 text-sm mt-1">{rank.sub}</p>
              </div>

              {/* Time row */}
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <span className="tabular-nums">
                  Time &nbsp;{pad(eMins)}:{pad(eSecs)}
                </span>
                {remainingSeconds > 0 && (
                  <>
                    <span className="w-px h-3 bg-slate-800" />
                    <span className="text-emerald-600/70 tabular-nums">
                      {pad(Math.floor(remainingSeconds / 60))}:{pad(remainingSeconds % 60)} left
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* ─────────── Divider ─────────── */}
            <div className="hidden md:block w-px bg-slate-800 my-7" />
            <div className="md:hidden h-px bg-slate-800 mx-7" />

            {/* ─────────── RIGHT: Stats breakdown ─────────── */}
            <div className="p-7 flex flex-col justify-center gap-1">

              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">
                Breakdown
              </p>

              {stats.map((s, idx) => (
                <div
                  key={s.label}
                  className={`flex items-center justify-between py-3.5 gap-4
                    ${idx < stats.length - 1 ? 'border-b border-slate-800/80' : 'border-t border-slate-800/80 mt-1 pt-4'}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Color dot */}
                    <span className={`shrink-0 w-1.5 h-1.5 rounded-full ${s.bar}`} />
                    <span className="text-sm text-slate-400 font-medium truncate">{s.label}</span>
                  </div>
                  <span className={`text-sm font-bold tabular-nums shrink-0 ${s.colour}`}>
                    {s.value}
                    <span className="text-slate-700 font-normal text-xs ml-1">
                      {idx < 3 ? `/ ${total}` : ''}
                    </span>
                  </span>
                </div>
              ))}

              {/* Play again — inside right panel */}
              <button
                id="play-again-btn"
                onClick={onReset}
                className="btn-primary w-full flex items-center justify-center mt-6 py-3.5 text-sm tracking-wide"
              >
                Play Again
              </button>
            </div>

          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-700 mt-6 tracking-wide">
          QuizMaster · by Nur Adi Supriyantomo
        </p>

      </div>
    </div>
  );
}
