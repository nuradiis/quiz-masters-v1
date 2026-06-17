// -----------------------------------------------------------------
// Timer — clean typographic display, no emoji
// -----------------------------------------------------------------

interface TimerProps {
  remainingSeconds: number;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export default function Timer({ remainingSeconds }: TimerProps) {
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;

  const isWarning = remainingSeconds <= 120 && remainingSeconds > 60;
  const isDanger  = remainingSeconds <= 60;

  const colourClass = isDanger
    ? 'text-red-400'
    : isWarning
    ? 'text-amber-400'
    : 'text-slate-200';

  const ringClass = isDanger
    ? 'border-red-500/40 bg-red-500/5 timer-warning'
    : isWarning
    ? 'border-amber-500/40 bg-amber-500/5'
    : 'border-slate-700 bg-slate-800/80';

  return (
    <div
      className={`flex items-center gap-2.5 px-4 py-2 rounded-xl border ${ringClass} transition-all duration-500`}
      aria-label={`Time remaining: ${mins} minutes ${secs} seconds`}
      role="timer"
    >
      {/* Pulse dot instead of emoji */}
      <span
        className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${
          isDanger ? 'bg-red-400 animate-pulse' : isWarning ? 'bg-amber-400 animate-pulse' : 'bg-slate-500'
        }`}
      />
      <span className={`font-mono font-semibold text-base tabular-nums leading-none ${colourClass}`}>
        {pad(mins)}:{pad(secs)}
      </span>
    </div>
  );
}
