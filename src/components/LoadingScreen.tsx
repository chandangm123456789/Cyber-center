import { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { ThemeId } from '../types';
import { MatrixCanvas } from './MatrixCanvas';

interface LoadingScreenProps {
  theme: ThemeId;
  onEnter: () => void;
  onPlaySound: (kind: 'click' | 'success') => void;
}

const BOOT_PHASES = [
  { at: 0, text: 'INITIALIZING CYBER SYSTEM...' },
  { at: 32, text: 'LOADING ENCRYPTED INTERFACE MODULES...' },
  { at: 58, text: 'ESTABLISHING SECURE CONNECTION...' },
  { at: 84, text: 'SYNCHRONIZING SIMULATED TELEMETRY...' },
  { at: 100, text: 'COMMAND CENTER READY FOR ACCESS' },
];

export function LoadingScreen({ theme, onEnter, onPlaySound }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 2600;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const linear = Math.min(elapsed / duration, 1);
      // Smooth staged easing so it feels like a real system initialization
      const eased = 1 - Math.pow(1 - linear, 2.1);
      const value = Math.round(eased * 100);
      setProgress(value);
      if (linear < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const currentPhase = [...BOOT_PHASES].reverse().find((p) => progress >= p.at)?.text || BOOT_PHASES[0].text;
  const ready = progress >= 100;

  const handleEnter = () => {
    if (entered) return;
    setEntered(true);
    onPlaySound('success');
    window.setTimeout(() => onEnter(), 260);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && ready) {
        e.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[var(--bg-void)] px-6 transition-opacity duration-300 ${
        entered ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Ambient Matrix rain */}
      <div className="absolute inset-0">
        <MatrixCanvas theme={theme} active={true} opacity={0.28} density={0.9} speed={1.05} />
      </div>

      {/* Radial vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(3,6,10,0.45) 0%, rgba(3,6,10,0.88) 72%, rgba(2,4,8,0.98) 100%)',
        }}
      />

      {/* Animated scanning line */}
      <div
        aria-hidden="true"
        className="animate-scanline pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--accent) 45%, #ffffff 50%, var(--accent) 55%, transparent 100%)',
          boxShadow: '0 0 24px 3px var(--accent-glow)',
        }}
      />

      {/* Main boot frame */}
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {/* Custom Geometric Cyber Nexus Emblem */}
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
          <div
            className="absolute inset-0 rounded-full opacity-35 blur-2xl"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          <svg
            viewBox="0 0 100 100"
            className="relative h-24 w-24"
            aria-hidden="true"
          >
            <polygon
              points="50,6 90,28 90,72 50,94 10,72 10,28"
              fill="rgba(7, 13, 22, 0.85)"
              stroke="var(--accent)"
              strokeWidth="2.2"
            />
            <polygon
              points="50,18 79,34 79,66 50,82 21,66 21,34"
              fill="none"
              stroke="var(--accent-secondary)"
              strokeWidth="1.2"
              strokeDasharray="6 4"
              opacity="0.8"
            />
            <path
              d="M34 62 V38 L66 62 V38"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="50" cy="50" r="3.5" fill="var(--text-primary)" />
          </svg>
        </div>

        {/* Brand headline with glitch */}
        <h1
          data-text="CYBER NEXUS"
          className="glitch-text glitch-active font-display text-4xl font-bold tracking-[0.18em] text-[var(--text-primary)] sm:text-6xl"
          style={{ textShadow: '0 0 28px rgba(var(--accent-rgb), 0.35)' }}
        >
          CYBER NEXUS
        </h1>

        <p className="font-mono-cyber mt-3 text-xs tracking-[0.32em] text-[var(--accent)] sm:text-sm">
          THE DIGITAL COMMAND CENTER
        </p>

        {/* Boot status & progress bar */}
        <div className="cyber-panel mt-10 w-full rounded-xl p-6 text-left sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono-cyber text-xs text-[var(--text-secondary)] sm:text-sm">
              {currentPhase}
            </span>
            <span className="font-mono-cyber text-lg font-bold text-[var(--accent)] sm:text-xl">
              {String(progress).padStart(3, '0')}%
            </span>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
            <div
              className="h-full rounded-full transition-[width] duration-75 ease-out"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, var(--accent-secondary), var(--accent))',
                boxShadow: '0 0 18px var(--accent-glow)',
              }}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2 border-t border-white/10 pt-4 font-mono-cyber text-[11px] text-[var(--text-muted)] sm:grid-cols-3">
            <div className="flex items-center justify-between sm:block">
              <span>INITIALIZING CYBER SYSTEM...</span>
              <span className={`block sm:mt-0.5 ${progress >= 32 ? 'text-[var(--accent)]' : ''}`}>
                {progress >= 32 ? 'COMPLETE' : 'RUNNING'}
              </span>
            </div>
            <div className="flex items-center justify-between sm:block">
              <span>SECURE CONNECTION</span>
              <span className={`block sm:mt-0.5 ${progress >= 72 ? 'text-[var(--accent)]' : ''}`}>
                {progress >= 72 ? 'ENCRYPTED (DEMO)' : progress >= 32 ? 'HANDSHAKING' : 'QUEUED'}
              </span>
            </div>
            <div className="flex items-center justify-between sm:block">
              <span>SIMULATION MODE</span>
              <span className="block text-[var(--accent-secondary)] sm:mt-0.5">
                SAFE · LOCAL ONLY
              </span>
            </div>
          </div>
        </div>

        {/* Enter CTA */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleEnter}
            className={`group inline-flex min-h-[48px] items-center gap-2.5 rounded-lg px-8 py-3 font-display text-sm font-semibold tracking-[0.14em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] whitespace-nowrap ${
              ready
                ? 'bg-[var(--accent)] text-[#030a07] shadow-[0_0_28px_var(--accent-glow)] hover:brightness-110'
                : 'border border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#030a07]'
            }`}
          >
            <span>{ready ? 'ENTER COMMAND CENTER' : 'SKIP & ENTER COMMAND CENTER'}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>

          <p className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Educational simulation using fictional data only</span>
          </p>
        </div>
      </div>
    </div>
  );
}
