import { useId, useMemo } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bot,
  Cpu,
  GraduationCap,
  HardDrive,
  Lock,
  Network,
  Shield,
  Terminal,
  Wifi,
} from 'lucide-react';
import type { ModuleId, SecurityControlsState, ThreatEvent } from '../types';

export interface TelemetryPoint {
  cpu: number;
  ram: number;
  rx: number;
  tx: number;
}

interface SystemMonitorProps {
  telemetry: TelemetryPoint[];
  uptimeSeconds: number;
  now: Date;
  securityScore: number;
  controls: SecurityControlsState;
  threats: ThreatEvent[];
  onNavigate: (module: ModuleId) => void;
  onTriggerMatrix: () => void;
  onOpenCommandPalette: () => void;
}

function formatUptime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function Sparkline({
  data,
  secondaryData,
  max = 100,
  color = 'var(--accent)',
  secondaryColor = 'var(--accent-secondary)',
  height = 56,
}: {
  data: number[];
  secondaryData?: number[];
  max?: number;
  color?: string;
  secondaryColor?: string;
  height?: number;
}) {
  const width = 220;
  const gradId = useId();

  const buildPath = (series: number[]) => {
    if (series.length < 2) return { line: '', area: '' };
    const points = series.map((v, i) => {
      const x = (i / (series.length - 1)) * width;
      const y = height - Math.min(Math.max(v / max, 0), 1) * (height - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const line = `M ${points.join(' L ')}`;
    return { line, area: `${line} L ${width},${height} L 0,${height} Z` };
  };

  const primary = useMemo(() => buildPath(data), [data, max, height]);
  const secondary = useMemo(
    () => (secondaryData ? buildPath(secondaryData) : null),
    [secondaryData, max, height]
  );

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="h-[56px] w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {primary.area && <path d={primary.area} fill={`url(#${gradId})`} />}
      {primary.line && (
        <path
          d={primary.line}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {secondary?.line && (
        <path
          d={secondary.line}
          fill="none"
          stroke={secondaryColor}
          strokeWidth="1.5"
          strokeDasharray="4 3"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function SystemMonitor({
  telemetry,
  uptimeSeconds,
  now,
  securityScore,
  controls,
  threats,
  onNavigate,
  onTriggerMatrix,
  onOpenCommandPalette,
}: SystemMonitorProps) {
  const latest = telemetry[telemetry.length - 1] ?? { cpu: 28, ram: 46, rx: 142, tx: 64 };
  const cpuSeries = telemetry.map((t) => t.cpu);
  const ramSeries = telemetry.map((t) => t.ram);
  const rxSeries = telemetry.map((t) => t.rx);
  const txSeries = telemetry.map((t) => t.tx);

  const activeDefenseCount = Object.values(controls).filter(Boolean).length;
  const unresolvedCount = threats.filter((t) => !t.resolved).length;

  const formattedClock = now.toLocaleTimeString('en-US', { hour12: false });
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - securityScore / 100);

  return (
    <div className="space-y-6">
      {/* Hero Focal Header */}
      <section className="cyber-panel holo-panel relative overflow-hidden rounded-2xl p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: 'var(--accent)' }}
        />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
              CYBER NEXUS 3.0 · AI LEARNING COMMAND CENTER
            </p>
            <h1
              data-text="SYSTEM MONITOR"
              className="glitch-text font-display mt-2 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)] sm:text-4xl"
            >
              SYSTEM MONITOR
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Real-time local telemetry dashboard paired with an AI Hacking Tutor, multi-shell
              CMD/Bash/PowerShell simulator, 14 learning modules, Wi-Fi Security Lab, and Virtual Cyber Lab.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] transition-all hover:brightness-110 whitespace-nowrap"
              >
                <Bot className="h-4 w-4" />
                <span>AI Hacking Tutor</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('terminal')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-5 py-2.5 font-mono-cyber text-xs font-medium text-[var(--accent)] transition-all hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] whitespace-nowrap"
              >
                <Terminal className="h-4 w-4" />
                <span>Multi-Shell Terminal</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2.5 font-mono-cyber text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <Cpu className="h-4 w-4" />
                <span>Cyber Lab</span>
              </button>
              <button
                type="button"
                onClick={onTriggerMatrix}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2.5 font-mono-cyber text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <span>Matrix 2.0</span>
              </button>
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2.5 font-mono-cyber text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <span>Commands</span>
                <kbd className="rounded border border-[var(--divider-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                  Ctrl+K
                </kbd>
              </button>
            </div>
          </div>

          {/* Live Digital Clock & Status */}
          <div className="flex flex-col items-start border-t border-[var(--divider-subtle)] pt-5 lg:items-end lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <span className="font-mono-cyber text-xs text-[var(--text-muted)]">{formattedDate}</span>
            <div
              className="font-mono-cyber mt-1 text-4xl font-bold tracking-wider text-[var(--accent)] sm:text-5xl"
              style={{ textShadow: '0 0 22px rgba(var(--accent-rgb), 0.3)' }}
            >
              {formattedClock}
            </div>
            <div className="mt-2 flex items-center gap-2 font-mono-cyber text-xs text-[var(--text-secondary)]">
              <span
                className="inline-block h-2 w-2 rounded-full animate-pulse"
                style={{
                  backgroundColor: unresolvedCount > 0 ? 'var(--warning)' : 'var(--accent)',
                  boxShadow: `0 0 10px ${unresolvedCount > 0 ? 'var(--warning)' : 'var(--accent)'}`,
                }}
              />
              <span>
                {unresolvedCount > 0
                  ? `ACTIVE · ${unresolvedCount} ADVISORY NOTICE`
                  : 'ALL SIMULATED SYSTEMS NOMINAL'}
              </span>
            </div>
            <span className="font-mono-cyber mt-1 text-xs text-[var(--text-muted)]">
              Uptime {formatUptime(uptimeSeconds)}
            </span>
          </div>
        </div>
      </section>

      {/* Primary Telemetry Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="cyber-panel cyber-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-cyber text-xs text-[var(--text-secondary)]">CPU Load</span>
            <Cpu className="h-4 w-4 text-[var(--accent)]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-cyber text-3xl font-bold text-[var(--text-primary)]">
              {latest.cpu.toFixed(1)}%
            </span>
            <span className="font-mono-cyber text-xs text-[var(--text-muted)]">8 vCores (Sim)</span>
          </div>
          <div className="mt-3">
            <Sparkline data={cpuSeries} max={100} color="var(--accent)" />
          </div>
        </article>

        <article className="cyber-panel cyber-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-cyber text-xs text-[var(--text-secondary)]">RAM Usage</span>
            <HardDrive className="h-4 w-4 text-[var(--accent-secondary)]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-cyber text-3xl font-bold text-[var(--text-primary)]">
              {latest.ram.toFixed(1)}%
            </span>
            <span className="font-mono-cyber text-xs text-[var(--text-muted)]">
              {((latest.ram / 100) * 32).toFixed(1)} / 32 GB
            </span>
          </div>
          <div className="mt-3">
            <Sparkline data={ramSeries} max={100} color="var(--accent-secondary)" />
          </div>
        </article>

        <article className="cyber-panel cyber-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-cyber text-xs text-[var(--text-secondary)]">
              Network Rx / Tx
            </span>
            <Wifi className="h-4 w-4 text-[var(--accent-tertiary)]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-cyber text-3xl font-bold text-[var(--text-primary)]">
              {latest.rx.toFixed(0)}{' '}
              <span className="text-sm font-medium text-[var(--text-secondary)]">Mbps</span>
            </span>
            <span className="font-mono-cyber text-xs text-[var(--text-muted)]">
              Tx {latest.tx.toFixed(0)}
            </span>
          </div>
          <div className="mt-3">
            <Sparkline
              data={rxSeries}
              secondaryData={txSeries}
              max={320}
              color="var(--accent-tertiary)"
              secondaryColor="var(--accent-secondary)"
            />
          </div>
        </article>

        <article className="cyber-panel cyber-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-cyber text-xs text-[var(--text-secondary)]">Session Uptime</span>
            <Activity className="h-4 w-4 text-[var(--accent)]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-cyber text-3xl font-bold text-[var(--text-primary)]">
              {formatUptime(uptimeSeconds)}
            </span>
          </div>
          <div className="mt-4 space-y-2 border-t border-[var(--divider-subtle)] pt-3 font-mono-cyber text-xs">
            <div className="flex items-center justify-between text-[var(--text-secondary)]">
              <span>Defenses Active</span>
              <span className="text-[var(--accent)]">{activeDefenseCount} / 4</span>
            </div>
            <div className="flex items-center justify-between text-[var(--text-secondary)]">
              <span>Sample Latency</span>
              <span className="text-[var(--text-primary)]">3.2 ms</span>
            </div>
          </div>
        </article>
      </section>

      {/* Split Panel: Security Score + Recent Feed & Modules */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="cyber-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-wide text-[var(--text-primary)]">
                Security Posture Score
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Calculated from active simulated defenses
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="inline-flex items-center gap-1 font-mono-cyber text-xs text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              <span>Manage</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="my-6 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <div className="relative h-36 w-36 shrink-0">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--divider-subtle)"
                  strokeWidth="10"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={ringRadius}
                  fill="none"
                  stroke={
                    securityScore >= 80
                      ? 'var(--accent)'
                      : securityScore >= 55
                      ? 'var(--warning)'
                      : 'var(--danger)'
                  }
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-cyber text-3xl font-bold text-[var(--text-primary)]">
                  {securityScore}
                </span>
                <span className="font-mono-cyber text-[10px] text-[var(--text-muted)]">/ 100</span>
              </div>
            </div>

            <div className="w-full space-y-2.5 text-xs">
              {[
                { label: 'Perimeter Firewall', on: controls.firewall },
                { label: 'AES-256 Encryption', on: controls.encryption },
                { label: 'Intrusion Detection', on: controls.ids },
                { label: 'Zero-Trust Access', on: controls.zeroTrust },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between border-b border-[var(--divider-subtle)] pb-2 last:border-b-0 last:pb-0"
                >
                  <span className="text-[var(--text-secondary)]">{row.label}</span>
                  <span
                    className={`font-mono-cyber font-semibold ${
                      row.on ? 'text-[var(--accent)]' : 'text-[var(--warning)]'
                    }`}
                  >
                    {row.on ? 'ENABLED' : 'OFFLINE'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="border-t border-[var(--divider-subtle)] pt-3 text-xs text-[var(--text-muted)]">
            Toggle protection modules in Cybersecurity to see the score update dynamically.
          </p>
        </div>

        <div className="cyber-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-wide text-[var(--text-primary)]">
                Recent Detection Feed
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Latest simulated sandbox events across virtual nodes
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="inline-flex items-center gap-1 font-mono-cyber text-xs text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              <span>Full Log</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-[var(--divider-subtle)]">
            {threats.slice(0, 4).map((evt) => {
              const colorClass =
                evt.severity === 'blocked'
                  ? 'text-[var(--accent)]'
                  : evt.severity === 'mitigated'
                  ? 'text-[var(--accent-secondary)]'
                  : evt.severity === 'warning'
                  ? 'text-[var(--warning)]'
                  : 'text-[var(--info)]';

              return (
                <div
                  key={evt.id}
                  className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      {evt.category}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-mono-cyber">{evt.timestamp}</span>
                      <span aria-hidden="true">·</span>
                      <span>{evt.sourceLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{evt.targetNode}</span>
                    </div>
                  </div>
                  <div
                    className={`shrink-0 font-mono-cyber text-xs font-semibold uppercase ${colorClass}`}
                  >
                    {evt.severity}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Module Links */}
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--divider-subtle)] pt-5 sm:grid-cols-4">
            {[
              { id: 'training' as ModuleId, label: 'Training', icon: GraduationCap, color: 'text-[var(--accent)]' },
              { id: 'network' as ModuleId, label: '3D Hologram', icon: Network, color: 'text-[var(--accent-secondary)]' },
              { id: 'files' as ModuleId, label: 'Secret Files', icon: Lock, color: 'text-[var(--accent-tertiary)]' },
              { id: 'security' as ModuleId, label: 'Defense Hub', icon: Shield, color: 'text-[var(--accent)]' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="group flex items-center justify-between gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-3.5 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--accent-dim)]"
                >
                  <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                    <Icon className={`h-4 w-4 shrink-0 ${item.color}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
