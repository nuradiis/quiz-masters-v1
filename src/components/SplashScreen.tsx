// -----------------------------------------------------------------
// SplashScreen — animated intro screen
// Shows app name + creator credit, then fades out automatically
// -----------------------------------------------------------------
import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState<'enter' | 'visible' | 'exit'>('enter');

  useEffect(() => {
    // enter → visible
    const t1 = setTimeout(() => setPhase('visible'), 100);
    // visible → exit (start fade-out after 2.4s)
    const t2 = setTimeout(() => setPhase('exit'), 2500);
    // exit → done (remove splash after 0.7s transition)
    const t3 = setTimeout(() => onComplete(), 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950"
      style={{
        opacity: phase === 'enter' ? 0 : phase === 'exit' ? 0 : 1,
        transition: 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-40 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
            filter: 'blur(40px)',
          }}
        />
      </div>

      {/* Logo mark — geometric */}
      <div
        className="relative mb-8"
        style={{
          transform: phase === 'visible' ? 'translateY(0)' : 'translateY(16px)',
          transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="w-16 h-16 rounded-2xl border border-indigo-500/40 bg-indigo-500/10 flex items-center justify-center">
          <div className="w-6 h-6 rounded-sm bg-indigo-400" />
        </div>
        {/* Corner accents */}
        <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-indigo-400/60 rounded-tr" />
        <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-indigo-400/60 rounded-bl" />
      </div>

      {/* App name */}
      <div
        style={{
          transform: phase === 'visible' ? 'translateY(0)' : 'translateY(20px)',
          opacity: phase === 'visible' ? 1 : 0,
          transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s, opacity 0.8s ease 0.1s',
        }}
      >
        <h1 className="text-4xl font-black tracking-tight text-white text-center">
          Quiz<span className="text-indigo-400">Master</span>
        </h1>
      </div>

      {/* Tagline */}
      <div
        style={{
          transform: phase === 'visible' ? 'translateY(0)' : 'translateY(20px)',
          opacity: phase === 'visible' ? 1 : 0,
          transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s, opacity 0.8s ease 0.2s',
        }}
      >
        <p className="text-slate-500 text-sm mt-2 text-center tracking-widest uppercase font-medium">
          Test your knowledge
        </p>
      </div>

      {/* Divider */}
      <div
        className="my-10 w-px bg-gradient-to-b from-transparent via-slate-700 to-transparent"
        style={{
          height: phase === 'visible' ? '48px' : '0px',
          opacity: phase === 'visible' ? 1 : 0,
          transition: 'height 0.6s ease 0.4s, opacity 0.6s ease 0.4s',
        }}
      />

      {/* Creator credit */}
      <div
        style={{
          opacity: phase === 'visible' ? 1 : 0,
          transition: 'opacity 0.6s ease 0.6s',
        }}
      >
        <p className="text-slate-600 text-xs text-center tracking-wider uppercase">
          Created by
        </p>
        <p className="text-slate-400 text-sm font-medium text-center mt-1 tracking-wide">
          Nur Adi Supriyantomo
        </p>
      </div>

      {/* Loading bar */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-24 h-px bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full"
          style={{
            width: phase === 'visible' ? '100%' : '0%',
            transition: 'width 2.2s cubic-bezier(0.4, 0, 0.2, 1) 0.2s',
          }}
        />
      </div>
    </div>
  );
}
