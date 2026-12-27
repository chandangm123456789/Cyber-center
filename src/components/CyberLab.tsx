import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Cpu,
  Globe,
  Monitor,
  Play,
  Server,
  ShieldCheck,
  Terminal,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENTS, LAB_CHALLENGES, getLevelInfo } from '../data/learningData';
import type { LearnerProgress, ShellType } from '../types';

interface CyberLabProps {
  progress: LearnerProgress;
  onCompleteChallenge: (id: string, xp: number) => void;
  onLaunchInTerminal: (shell: ShellType, command: string, explanation: string) => void;
  onPlaySound: (kind: 'click' | 'success' | 'alert') => void;
}

type LabView = 'challenges' | 'machines' | 'webapp' | 'achievements';

export function CyberLab({
  progress,
  onCompleteChallenge,
  onLaunchInTerminal,
  onPlaySound,
}: CyberLabProps) {
  const [view, setView] = useState<LabView>('challenges');
  const [useParameterized, setUseParameterized] = useState(false);
  const [testInput, setTestInput] = useState("alex' OR '1'='1");
  const [escapeOutput, setEscapeOutput] = useState(false);
  const [commentInput, setCommentInput] = useState('<b>Hello lab!</b>');

  const levelInfo = getLevelInfo(progress.xp);

  const handleSolveWebChallenge = () => {
    if (useParameterized && escapeOutput) {
      onCompleteChallenge('chal-web-sql', 120);
      onPlaySound('success');
    } else {
      onPlaySound('alert');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + XP Level Strip */}
      <div className="cyber-panel holo-panel flex flex-col justify-between gap-5 rounded-2xl p-6 lg:flex-row lg:items-center">
        <div>
          <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
            VIRTUAL CYBER LAB · SAFE PRACTICE RANGE
          </p>
          <h1
            data-text="CYBER LAB"
            className="glitch-text font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]"
          >
            CYBER LAB
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Explore simulated Windows &amp; Linux machines, inspect a learning web app, complete challenges, and earn XP.
          </p>
        </div>

        <div className="w-full max-w-xs space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-4">
          <div className="flex items-center justify-between font-mono-cyber text-xs">
            <span className="font-semibold text-[var(--accent)]">
              Level {levelInfo.level} · {levelInfo.title}
            </span>
            <span className="text-[var(--text-primary)]">{levelInfo.xp} XP</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-hover)]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${levelInfo.progressPct}%`,
                background: 'linear-gradient(90deg, var(--accent-secondary), var(--accent))',
              }}
            />
          </div>
          <div className="flex justify-between font-mono-cyber text-[10px] text-[var(--text-muted)]">
            <span>{progress.completedChallengeIds.length} / {LAB_CHALLENGES.length} Challenges</span>
            <span>{progress.unlockedAchievements.length} / {ACHIEVEMENTS.length} Badges</span>
          </div>
        </div>
      </div>

      {/* View Switcher */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'challenges', label: 'Security Challenges', icon: ShieldCheck },
            { id: 'machines', label: 'Virtual Machines', icon: Server },
            { id: 'webapp', label: 'Sample Web App Lab', icon: Globe },
            { id: 'achievements', label: 'Achievements', icon: Trophy },
          ] as { id: LabView; label: string; icon: typeof ShieldCheck }[]
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setView(tab.id);
                onPlaySound('click');
              }}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 font-mono-cyber text-xs font-medium transition-all whitespace-nowrap ${
                view === tab.id
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'border-[var(--divider-subtle)] bg-[var(--bg-panel-solid)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* CHALLENGES */}
      {view === 'challenges' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {LAB_CHALLENGES.map((chal) => {
            const done = progress.completedChallengeIds.includes(chal.id);
            return (
              <div
                key={chal.id}
                className={`cyber-panel flex flex-col justify-between rounded-2xl p-6 ${
                  done ? 'border-[var(--border-strong)]' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-mono-cyber text-[11px]">
                    <span className="text-[var(--accent-secondary)]">
                      {chal.environment} · {chal.difficulty}
                    </span>
                    <span className={done ? 'font-bold text-[var(--accent)]' : 'text-[var(--text-muted)]'}>
                      {done ? 'Solved' : `+${chal.xpReward} XP`}
                    </span>
                  </div>
                  <h2 className="font-display mt-2 text-xl font-bold text-[var(--text-primary)]">
                    {chal.title}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{chal.objective}</p>
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--accent)]">Hint:</span> {chal.hint}
                  </p>
                  {done && (
                    <p className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--accent-dim)]/50 p-3 text-xs text-[var(--text-primary)]">
                      {chal.explanation}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--divider-subtle)] pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchInTerminal(chal.shell, chal.suggestedCommand, chal.objective)
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-3.5 py-1.5 font-mono-cyber text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Open in {chal.shell.toUpperCase()}</span>
                  </button>
                  {!done && (
                    <button
                      type="button"
                      onClick={() => {
                        onCompleteChallenge(chal.id, chal.xpReward);
                        onPlaySound('success');
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] hover:brightness-110"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Mark Complete</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIRTUAL MACHINES */}
      {view === 'machines' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[
            {
              name: 'WIN-LAB-WS01',
              os: 'Simulated Windows Workstation',
              ip: '192.0.2.42 (RFC-5737)',
              shell: 'cmd' as ShellType,
              cmd: 'systeminfo',
              icon: Monitor,
              services: ['Firewall: Active', 'Wi-Fi Adapter: HomeMesh_5G', 'Defender Baseline: Verified'],
            },
            {
              name: 'linux-lab-01',
              os: 'Simulated Linux Server',
              ip: '198.51.100.14 (RFC-5737)',
              shell: 'bash' as ShellType,
              cmd: 'uname -a',
              icon: Cpu,
              services: ['SSH: Key-Only Auth', 'Auth Log: 2 sample warnings', 'Hash Tool: sha256sum ready'],
            },
            {
              name: 'PS-ADMIN-CONSOLE',
              os: 'PowerShell Automation Sandbox',
              ip: '192.0.2.10 (RFC-5737)',
              shell: 'powershell' as ShellType,
              cmd: 'Get-NetAdapter',
              icon: Server,
              services: ['NetAdapter inspection ready', 'Process listing ready', 'Read-only educational policy'],
            },
            {
              name: 'WEB-SANDBOX-01',
              os: 'Simulated Learning Web Server',
              ip: '198.51.100.10 (RFC-5737)',
              shell: 'bash' as ShellType,
              cmd: 'cat web_security_notes.txt',
              icon: Globe,
              services: ['HTTPS Demo Proxy: 443', 'SQLi / XSS Teaching View', 'Safe Mock Database Only'],
            },
          ].map((vm) => {
            const Icon = vm.icon;
            return (
              <div key={vm.name} className="cyber-panel holo-panel rounded-2xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono-cyber text-[11px] text-[var(--accent)]">{vm.ip}</span>
                    <h2 className="font-display mt-1 text-2xl font-bold text-[var(--text-primary)]">
                      {vm.name}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">{vm.os}</p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-dim)] text-[var(--accent)]">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <ul className="mt-4 space-y-1.5 border-y border-[var(--divider-subtle)] py-4 font-mono-cyber text-xs text-[var(--text-secondary)]">
                  {vm.services.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => onLaunchInTerminal(vm.shell, vm.cmd, `Connected to ${vm.name} virtual lab.`)}
                  className="mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] hover:brightness-110"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Connect via {vm.shell.toUpperCase()}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* SAMPLE WEB APP SECURITY LAB */}
      {view === 'webapp' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* SQL Injection Teaching Simulator */}
          <div className="cyber-panel rounded-2xl p-6 space-y-4">
            <div>
              <span className="font-mono-cyber text-[11px] text-[var(--accent)]">
                SAFE DEFENSIVE DEMO · NO REAL DATABASE
              </span>
              <h2 className="font-display mt-1 text-xl font-bold text-[var(--text-primary)]">
                1. Parameterized Query vs String Concatenation
              </h2>
            </div>

            <div>
              <label className="mb-1 block font-mono-cyber text-[11px] text-[var(--text-muted)]">
                Sample Username Input
              </label>
              <input
                type="text"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                className="w-full rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-3 py-2 font-mono-cyber text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="rounded-xl border border-[var(--divider-subtle)] bg-[#040a12] p-4 font-mono-cyber text-xs">
              {useParameterized ? (
                <div className="space-y-1 text-[#00ff88]">
                  <div>SELECT id, role FROM users WHERE name = ?</div>
                  <div className="text-[#8fc4b5]">Params: [&quot;{testInput}&quot;]  (Safely bound as data)</div>
                </div>
              ) : (
                <div className="space-y-1 text-[#fb7185]">
                  <div>{`SELECT id, role FROM users WHERE name = '${testInput}'`}</div>
                  <div className="text-[#fbbf24]">Warning: Quotes break out of the string and alter SQL logic!</div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setUseParameterized((v) => !v);
                onPlaySound('click');
              }}
              className={`min-h-[40px] w-full rounded-lg border px-4 py-2 font-mono-cyber text-xs font-semibold ${
                useParameterized
                  ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]'
                  : 'border-[var(--warning)]/60 bg-[var(--warning)]/10 text-[var(--warning)]'
              }`}
            >
              {useParameterized ? 'Defense Active: Parameterized Queries ON' : 'Enable Parameterized Queries (Fix)'}
            </button>
          </div>

          {/* XSS Output Escaping Teaching Simulator */}
          <div className="cyber-panel rounded-2xl p-6 space-y-4">
            <div>
              <span className="font-mono-cyber text-[11px] text-[var(--accent-secondary)]">
                SAFE DEFENSIVE DEMO · REACT AUTO-ESCAPES
              </span>
              <h2 className="font-display mt-1 text-xl font-bold text-[var(--text-primary)]">
                2. Output Escaping Against XSS
              </h2>
            </div>

            <div>
              <label className="mb-1 block font-mono-cyber text-[11px] text-[var(--text-muted)]">
                Sample Comment Text
              </label>
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                className="w-full rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-3 py-2 font-mono-cyber text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="rounded-xl border border-[var(--divider-subtle)] bg-[#040a12] p-4 font-mono-cyber text-xs">
              {escapeOutput ? (
                <div className="space-y-1 text-[#00ff88]">
                  <div>Escaped Safely:</div>
                  <div className="text-[#c8eadb]">
                    {commentInput.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
                  </div>
                </div>
              ) : (
                <div className="space-y-1 text-[#fbbf24]">
                  <div>Unescaped Warning:</div>
                  <div className="text-[#fb7185]">Raw HTML tags would be interpreted by the browser!</div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setEscapeOutput((v) => !v);
                  onPlaySound('click');
                }}
                className={`min-h-[40px] flex-1 rounded-lg border px-4 py-2 font-mono-cyber text-xs font-semibold ${
                  escapeOutput
                    ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]'
                    : 'border-[var(--warning)]/60 bg-[var(--warning)]/10 text-[var(--warning)]'
                }`}
              >
                {escapeOutput ? 'Output Escaping ON' : 'Enable Output Escaping (Fix)'}
              </button>
              <button
                type="button"
                onClick={handleSolveWebChallenge}
                disabled={!(useParameterized && escapeOutput)}
                className="min-h-[40px] rounded-lg bg-[var(--accent)] px-4 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] disabled:opacity-40 whitespace-nowrap"
              >
                Verify Both Fixes (+120 XP)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACHIEVEMENTS */}
      {view === 'achievements' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`cyber-panel rounded-2xl p-5 transition-all ${
                  unlocked ? 'border-[var(--accent)] bg-[var(--accent-dim)]/35' : 'opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award
                    className={`h-6 w-6 ${unlocked ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}
                  />
                  <span className="font-mono-cyber text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                    {unlocked ? 'Unlocked' : `+${ach.xpBonus} XP`}
                  </span>
                </div>
                <h3 className="font-display mt-3 text-base font-bold text-[var(--text-primary)]">
                  {ach.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{ach.description}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
