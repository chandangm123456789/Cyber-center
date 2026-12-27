import { useEffect, useRef } from 'react';
import type { MatrixCharMode, MatrixPaletteMode, ThemeId } from '../types';

interface MatrixCanvasProps {
  theme: ThemeId;
  active: boolean;
  fullScreen?: boolean;
  paused?: boolean;
  speed?: number; // 0.4 to 2.6
  density?: number; // 0.5 to 1.6
  paletteMode?: MatrixPaletteMode;
  charMode?: MatrixCharMode;
  opacity?: number;
  className?: string;
}

const CHAR_SETS: Record<MatrixCharMode, string> = {
  mixed:
    '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEF0123456789<>{}[]/*+-=',
  binary: '0101011001101001',
  hex: '0123456789ABCDEF',
};

const PALETTES: Record<
  MatrixPaletteMode,
  { primary: string; secondary: string; bright: string }
> = {
  dual: {
    primary: '#00ff88',
    secondary: '#00e5ff',
    bright: '#e8fffb',
  },
  matrix: {
    primary: '#00ff88',
    secondary: '#22d3ee',
    bright: '#dcffef',
  },
  cyan: {
    primary: '#00e5ff',
    secondary: '#38bdf8',
    bright: '#e0fbff',
  },
  phantom: {
    primary: '#b366ff',
    secondary: '#00e5ff',
    bright: '#f3e5ff',
  },
};

export function MatrixCanvas({
  theme,
  active,
  fullScreen = false,
  paused = false,
  speed = 1,
  density = 1,
  paletteMode,
  charMode = 'mixed',
  opacity = 0.22,
  className = '',
}: MatrixCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced && !fullScreen) return;

    const resolvedMode: MatrixPaletteMode = paletteMode ?? (fullScreen ? 'dual' : theme);
    const palette = PALETTES[resolvedMode] ?? PALETTES.dual;
    const chars = CHAR_SETS[charMode];

    let animId = 0;
    let width = 0;
    let height = 0;
    let fontSize = fullScreen ? 16 : 14;
    let columns = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let streamHue: number[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = fullScreen ? window.innerWidth : parent?.clientWidth || window.innerWidth;
      height = fullScreen ? window.innerHeight : parent?.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fontSize = Math.max(11, Math.round((fullScreen ? 16 : 14) / Math.sqrt(density)));
      columns = Math.ceil(width / fontSize);
      drops = Array.from({ length: columns }, () => Math.random() * -50);
      speeds = Array.from({ length: columns }, () => 0.45 + Math.random() * 0.9);
      // Alternate neon green and cyan streams cleanly in dual mode
      streamHue = Array.from({ length: columns }, (_, i) => (i % 3 === 0 ? 1 : 0));
      ctx.fillStyle = fullScreen ? '#020509' : 'rgba(3, 6, 10, 1)';
      ctx.fillRect(0, 0, width, height);
    };

    resize();
    window.addEventListener('resize', resize);

    let lastTime = 0;
    const frameInterval = fullScreen ? 30 : 54;

    const draw = (time: number) => {
      animId = window.requestAnimationFrame(draw);
      if (pausedRef.current || time - lastTime < frameInterval) return;
      lastTime = time;

      ctx.fillStyle = fullScreen ? 'rgba(2, 5, 10, 0.085)' : 'rgba(3, 6, 10, 0.075)';
      ctx.fillRect(0, 0, width, height);

      ctx.font = `${fullScreen ? 600 : 500} ${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < columns; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        const isCyanStream = resolvedMode === 'dual' && streamHue[i] === 1;
        const colColor = isCyanStream ? palette.secondary : palette.primary;
        const isHead = Math.random() > 0.72;

        if (fullScreen && isHead) {
          ctx.fillStyle = palette.bright;
          ctx.shadowColor = colColor;
          ctx.shadowBlur = 10;
        } else {
          ctx.fillStyle = colColor;
          ctx.shadowBlur = fullScreen ? 4 : 0;
          ctx.shadowColor = colColor;
        }

        ctx.fillText(char, x, y);
        ctx.shadowBlur = 0;

        if (y > height && Math.random() > 0.972) {
          drops[i] = Math.random() * -12;
          if (Math.random() > 0.7) {
            streamHue[i] = streamHue[i] === 1 ? 0 : 1;
          }
        } else {
          drops[i] += speeds[i] * speed * (fullScreen ? 0.95 : 0.72);
        }
      }
    };

    animId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [active, theme, fullScreen, speed, density, paletteMode, charMode]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block ${className}`}
      style={{ opacity }}
    />
  );
}
