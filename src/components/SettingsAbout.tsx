import {
  Check,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  THEME_OPTIONS,
  type AnimationLevel,
  type ColorMode,
  type ThemeId,
} from '../types';

interface SettingsAboutProps {
  colorMode: ColorMode;
  onChangeColorMode: (mode: ColorMode) => void;
  theme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  animationLevel: AnimationLevel;
  onChangeAnimationLevel: (level: AnimationLevel) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  bgMatrixEnabled: boolean;
  onToggleBgMatrix: () => void;
  scanlinesEnabled: boolean;
  onToggleScanlines: () => void;
  customCursorEnabled: boolean;
  onToggleCustomCursor: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onReplayBoot: () => void;
  onResetPrefs: () => void;
}

export function SettingsAbout({
  colorMode,
  onChangeColorMode,
  theme,
  onChangeTheme,
  animationLevel,
  onChangeAnimationLevel,
  soundEnabled,
  onToggleSound,
  bgMatrixEnabled,
  onToggleBgMatrix,
  scanlinesEnabled,
  onToggleScanlines,
  customCursorEnabled,
  onToggleCustomCursor,
  isFullscreen,
  onToggleFullscreen,
  onReplayBoot,
  onResetPrefs,
}: SettingsAboutProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
          CYBER NEXUS 3.0 · PREFERENCES & INFORMATION
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]">
          SETTINGS & ABOUT
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Configure dark or light appearance, accent palettes, animation intensity, audio, and display mode.
        </p>
      </div>

      {/* Dark / Light Mode & Animation Level */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="cyber-panel rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Appearance Mode
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Switch cleanly between obsidian Dark Mode and high-contrast Light Mode.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChangeColorMode('dark')}
              className={`flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl border px-4 py-3 font-mono-cyber text-xs font-semibold transition-all ${
                colorMode === 'dark'
                  ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]'
                  : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Moon className="h-4 w-4" />
              <span>Dark Mode</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeColorMode('light')}
              className={`flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl border px-4 py-3 font-mono-cyber text-xs font-semibold transition-all ${
                colorMode === 'light'
                  ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]'
                  : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sun className="h-4 w-4" />
              <span>Light Mode</span>
            </button>
          </div>
        </div>

        <div className="cyber-panel rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Animation Controls
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Tune ambient effects, glitch text, and background rain intensity for comfort or performance.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'full', label: 'Full FX' },
                { id: 'balanced', label: 'Balanced' },
                { id: 'minimal', label: 'Minimal' },
              ] as { id: AnimationLevel; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeAnimationLevel(opt.id)}
                className={`min-h-[52px] rounded-xl border px-3 py-3 font-mono-cyber text-xs font-semibold transition-all ${
                  animationLevel === opt.id
                    ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]'
                    : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Accent Palette */}
      <section className="cyber-panel rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Neon Accent Palette
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          Updates glowing borders, telemetry charts, hologram nodes, and interactive controls across the app.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {THEME_OPTIONS.map((opt) => {
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTheme(opt.id)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-dim)]'
                    : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] hover:border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: opt.primaryHex }}
                    />
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: opt.secondaryHex }}
                    />
                  </div>
                  {active && <Check className="h-4 w-4 text-[var(--accent)]" />}
                </div>
                <div className="font-display mt-3 text-base font-semibold text-[var(--text-primary)]">
                  {opt.name}
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{opt.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Feature Toggles */}
      <section className="cyber-panel rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Display & Audio Controls
        </h2>
        <div className="mt-4 divide-y divide-[var(--divider-subtle)]">
          {[
            {
              title: 'Synthesized UI Sound Effects',
              desc: 'Subtle Web Audio feedback for clicks, terminal keys, scans, and dossiers (Default OFF).',
              enabled: soundEnabled,
              onToggle: onToggleSound,
              icon: soundEnabled ? Volume2 : VolumeX,
            },
            {
              title: 'Ambient Matrix Rain Backdrop',
              desc: 'Subtle falling character canvas rendered behind command center modules.',
              enabled: bgMatrixEnabled,
              onToggle: onToggleBgMatrix,
            },
            {
              title: 'CRT Scanline Texture',
              desc: 'Very light horizontal scanline overlay for retro-futuristic depth.',
              enabled: scanlinesEnabled,
              onToggle: onToggleScanlines,
            },
            {
              title: 'Custom Reticle Cursor',
              desc: 'Smooth glowing tracking ring on desktop mouse devices.',
              enabled: customCursorEnabled,
              onToggle: onToggleCustomCursor,
            },
          ].map((row) => (
            <div
              key={row.title}
              className="flex items-center justify-between gap-4 py-4 first:pt-2 last:pb-0"
            >
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">{row.title}</div>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">{row.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={row.enabled}
                onClick={row.onToggle}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                  row.enabled
                    ? 'border-[var(--accent)] bg-[var(--accent-dim)]'
                    : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full transition-transform ${
                    row.enabled
                      ? 'translate-x-6 bg-[var(--accent)]'
                      : 'translate-x-1 bg-[var(--text-muted)]'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--divider-subtle)] pt-5">
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-4 py-2 font-mono-cyber text-xs font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] whitespace-nowrap"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}</span>
          </button>

          <button
            type="button"
            onClick={onReplayBoot}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2 font-mono-cyber text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Replay Loading Screen</span>
          </button>

          <button
            type="button"
            onClick={onResetPrefs}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2 font-mono-cyber text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--danger)]/50 hover:text-[var(--danger)] whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" />
            <span>Reset Preferences</span>
          </button>
        </div>
      </section>

      {/* About Section */}
      <section className="cyber-panel rounded-2xl p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-dim)] text-[var(--accent)]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              About Cyber Nexus 3.0
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
              CYBER NEXUS 3.0 — AI Cybersecurity Learning &amp; Hacker Simulation Platform combines
              an AI Hacking Tutor and Command Generator, a multi-tab CMD/Bash/PowerShell terminal
              simulator, 14 guided learning modules, a Wi-Fi Security Learning Lab, a Virtual Cyber
              Lab with XP and achievements, a searchable Command Library, 3D Network Hologram, and
              Matrix 2.0. All labs are strictly educational, defensive, and simulated.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono-cyber text-xs text-[var(--text-muted)]">
              <span>Version 3.0</span>
              <span aria-hidden="true">·</span>
              <span>Server-Side Gemini AI</span>
              <span aria-hidden="true">·</span>
              <span>No Real Scanning or Exploits</span>
              <span aria-hidden="true">·</span>
              <span>Educational Demo</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
