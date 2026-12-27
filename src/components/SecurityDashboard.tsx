import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  KeyRound,
  Lightbulb,
  Plus,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { CYBERSECURITY_TIPS } from '../data/cyberData';
import type { SecurityControlsState, ThreatEvent, ThreatSeverity } from '../types';

interface SecurityDashboardProps {
  securityScore: number;
  controls: SecurityControlsState;
  onToggleControl: (key: keyof SecurityControlsState) => void;
  threats: ThreatEvent[];
  onSimulateThreat: () => void;
  onResolveThreat: (id: string) => void;
  onResolveAll: () => void;
}

const DEFENSE_ITEMS: {
  key: keyof SecurityControlsState;
  title: string;
  subtitle: string;
  spec: string;
  icon: typeof Shield;
}[] = [
  {
    key: 'firewall',
    title: 'Firewall Shield',
    subtitle: 'Simulated perimeter packet filter',
    spec: 'Strict Deny-by-Default',
    icon: Shield,
  },
  {
    key: 'encryption',
    title: 'Encryption Layer',
    subtitle: 'Transport & vault cipher demo',
    spec: 'AES-256-GCM / TLS 1.3',
    icon: KeyRound,
  },
  {
    key: 'ids',
    title: 'Threat Detection',
    subtitle: 'Anomaly & canary monitor',
    spec: 'Real-Time Sample Feed',
    icon: Eye,
  },
  {
    key: 'zeroTrust',
    title: 'Zero-Trust Gate',
    subtitle: 'Continuous identity validation',
    spec: 'Least-Privilege Policy',
    icon: ShieldCheck,
  },
];

export function SecurityDashboard({
  securityScore,
  controls,
  onToggleControl,
  threats,
  onSimulateThreat,
  onResolveThreat,
  onResolveAll,
}: SecurityDashboardProps) {
  const [filter, setFilter] = useState<'all' | ThreatSeverity>('all');
  const [checkedTips, setCheckedTips] = useState<Record<string, boolean>>({});

  const filteredThreats = useMemo(() => {
    if (filter === 'all') return threats;
    return threats.filter((t) => t.severity === filter);
  }, [threats, filter]);

  const counts = useMemo(
    () => ({
      blocked: threats.filter((t) => t.severity === 'blocked').length,
      mitigated: threats.filter((t) => t.severity === 'mitigated').length,
      open: threats.filter((t) => !t.resolved).length,
    }),
    [threats]
  );

  const ringRadius = 62;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - securityScore / 100);
  const postureLabel =
    securityScore >= 85
      ? 'Strong Defense'
      : securityScore >= 60
      ? 'Moderate Coverage'
      : 'Needs Attention';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
            CYBERSECURITY DASHBOARD · SAMPLE DATA
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]">
            DEFENSE OPERATIONS
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Test simulated firewall, encryption, and detection policies and review practical safety guidance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSimulateThreat}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] transition-all hover:brightness-110 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Simulate Event</span>
          </button>
          {counts.open > 0 && (
            <button
              type="button"
              onClick={onResolveAll}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-4 py-2 font-mono-cyber text-xs font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] whitespace-nowrap"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Resolve All ({counts.open})</span>
            </button>
          )}
        </div>
      </div>

      {/* Security Control Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DEFENSE_ITEMS.map((item) => {
          const enabled = controls[item.key];
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onToggleControl(item.key)}
              className={`cyber-panel flex flex-col justify-between rounded-xl p-5 text-left transition-all ${
                enabled ? 'border-[var(--border-strong)]' : 'border-[var(--warning)]/40 opacity-90'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: enabled ? 'var(--accent-dim)' : 'rgba(251, 191, 36, 0.14)',
                    color: enabled ? 'var(--accent)' : 'var(--warning)',
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span
                  className={`font-mono-cyber text-xs font-semibold ${
                    enabled ? 'text-[var(--accent)]' : 'text-[var(--warning)]'
                  }`}
                >
                  {enabled ? 'ACTIVE' : 'OFF'}
                </span>
              </div>

              <div className="mt-4">
                <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.subtitle}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--divider-subtle)] pt-3 font-mono-cyber text-[11px] text-[var(--text-muted)]">
                <span>{item.spec}</span>
                <span className="text-[var(--text-secondary)]">Click to toggle</span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Score Breakdown + Threat Detection Log */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Security Score Visualization */}
        <div className="cyber-panel rounded-2xl p-6 lg:col-span-4">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Security Score
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Live composite rating from active controls and open notices
          </p>

          <div className="my-6 flex flex-col items-center">
            <div className="relative h-44 w-44">
              <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--divider-subtle)"
                  strokeWidth="12"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={ringRadius}
                  fill="none"
                  stroke={
                    securityScore >= 85
                      ? 'var(--accent)'
                      : securityScore >= 60
                      ? 'var(--warning)'
                      : 'var(--danger)'
                  }
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono-cyber text-4xl font-bold text-[var(--text-primary)]">
                  {securityScore}
                </span>
                <span className="mt-0.5 font-mono-cyber text-xs text-[var(--accent)]">
                  {postureLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-[var(--divider-subtle)] pt-4 text-center">
            <div>
              <div className="font-mono-cyber text-xl font-bold text-[var(--accent)]">
                {counts.blocked}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Blocked</div>
            </div>
            <div>
              <div className="font-mono-cyber text-xl font-bold text-[var(--accent-secondary)]">
                {counts.mitigated}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Mitigated</div>
            </div>
            <div>
              <div className="font-mono-cyber text-xl font-bold text-[var(--warning)]">
                {counts.open}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Open</div>
            </div>
          </div>
        </div>

        {/* Threat Detection Demo Table */}
        <div className="cyber-panel rounded-2xl p-6 lg:col-span-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Threat Detection Demo
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Fictional sandbox events generated locally for demonstration
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-surface-soft)] p-1 ring-1 ring-[var(--divider-subtle)]">
              {(['all', 'blocked', 'mitigated', 'warning', 'info'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-md px-3 py-1.5 font-mono-cyber text-[11px] font-medium capitalize transition-colors whitespace-nowrap ${
                    filter === tab
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--divider-subtle)] font-mono-cyber text-[11px] text-[var(--text-muted)]">
                  <th className="py-2.5 pr-3 font-medium">Time</th>
                  <th className="py-2.5 pr-3 font-medium">Event</th>
                  <th className="py-2.5 pr-3 font-medium">Target Node</th>
                  <th className="py-2.5 pr-3 font-medium">Severity</th>
                  <th className="py-2.5 text-right font-medium">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider-subtle)]">
                {filteredThreats.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[var(--text-muted)]">
                      No simulated events match this filter.
                    </td>
                  </tr>
                ) : (
                  filteredThreats.map((evt) => {
                    const sevColor =
                      evt.severity === 'blocked'
                        ? 'text-[var(--accent)]'
                        : evt.severity === 'mitigated'
                        ? 'text-[var(--accent-secondary)]'
                        : evt.severity === 'warning'
                        ? 'text-[var(--warning)]'
                        : 'text-[var(--info)]';

                    return (
                      <tr key={evt.id} className="transition-colors hover:bg-[var(--bg-surface-soft)]">
                        <td className="py-3 pr-3 font-mono-cyber text-[var(--text-muted)]">
                          {evt.timestamp}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-medium text-[var(--text-primary)]">{evt.category}</div>
                          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                            {evt.sourceLabel} · {evt.action}
                          </div>
                        </td>
                        <td className="py-3 pr-3 font-mono-cyber text-[var(--text-secondary)]">
                          {evt.targetNode}
                        </td>
                        <td className={`py-3 pr-3 font-mono-cyber font-semibold uppercase ${sevColor}`}>
                          {evt.severity}
                        </td>
                        <td className="py-3 text-right">
                          {evt.resolved ? (
                            <span className="font-mono-cyber text-[11px] text-[var(--text-muted)]">
                              Resolved
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onResolveThreat(evt.id)}
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--accent-dim)] px-2.5 py-1 font-mono-cyber text-[11px] font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] whitespace-nowrap"
                            >
                              <ShieldAlert className="h-3 w-3" />
                              <span>Resolve</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Cybersecurity Tips Checklist */}
      <section className="cyber-panel rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <Lightbulb className="h-5 w-5 text-[var(--accent)]" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Practical Cybersecurity Tips
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Interactive defensive hygiene checklist — click any item to mark reviewed
              </p>
            </div>
          </div>
          <span className="font-mono-cyber text-xs text-[var(--accent)]">
            {Object.values(checkedTips).filter(Boolean).length} / {CYBERSECURITY_TIPS.length} Reviewed
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {CYBERSECURITY_TIPS.map((tip) => {
            const done = !!checkedTips[tip.id];
            return (
              <button
                key={tip.id}
                type="button"
                onClick={() =>
                  setCheckedTips((prev) => ({ ...prev, [tip.id]: !prev[tip.id] }))
                }
                className={`rounded-xl border p-4 text-left transition-all ${
                  done
                    ? 'border-[var(--border-strong)] bg-[var(--accent-dim)]/60'
                    : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] hover:border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono-cyber text-[11px]">
                  <span className="text-[var(--accent)]">{tip.category}</span>
                  <span className={done ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}>
                    {done ? 'Reviewed' : 'Mark done'}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-sm font-semibold text-[var(--text-primary)]">
                  {tip.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {tip.detail}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
