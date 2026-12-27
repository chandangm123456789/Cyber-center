import { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { SIMULATED_WIFI_NETWORKS } from '../data/learningData';
import type { ShellType } from '../types';

interface WifiLabProps {
  hardenedWifiIds: string[];
  onHardenWifi: (apId: string) => void;
  bestQuizScore: number;
  onSaveWifiQuizScore: (score: number) => void;
  onPracticeCommand: (shell: ShellType, command: string, explanation: string) => void;
  onPlaySound: (kind: 'click' | 'success' | 'alert') => void;
  onNotify: (title: string, message: string, kind?: 'success' | 'info' | 'warning') => void;
}

type WifiTab = 'simulator' | 'concepts' | 'windows' | 'router' | 'quiz';

const WIFI_CONCEPTS = [
  {
    term: 'SSID (Service Set Identifier)',
    detail: 'The human-readable name of a Wi-Fi network you see in your device list (e.g., HomeMesh_5G).',
  },
  {
    term: 'BSSID (Basic Service Set Identifier)',
    detail: 'The unique hardware MAC address identifying a specific access point radio broadcasting that SSID.',
  },
  {
    term: 'WPA2-AES (CCMP)',
    detail: 'Widely supported strong encryption standard. Always choose AES (CCMP) instead of legacy TKIP.',
  },
  {
    term: 'WPA3-SAE',
    detail: 'Latest Wi-Fi security standard using Simultaneous Authentication of Equals to resist offline password guessing.',
  },
  {
    term: 'Encryption vs Authentication',
    detail: 'Authentication proves who is allowed to join (PSK, SAE, or 802.1X). Encryption scrambles data traveling over the air.',
  },
  {
    term: 'Weak Password Risks',
    detail: 'Short or dictionary-based Wi-Fi passwords make networks easier to guess. Use 16+ character random passphrases.',
  },
];

const ROUTER_CHECKLIST = [
  {
    id: 'r-admin',
    title: 'Change Default Router Admin Password',
    desc: 'Replace factory admin credentials with a unique passphrase saved in your password manager.',
  },
  {
    id: 'r-wpa3',
    title: 'Enable WPA3-SAE or WPA2-AES Only',
    desc: 'Turn off Open, WEP, and legacy TKIP modes so every wireless packet stays strongly encrypted.',
  },
  {
    id: 'r-wps',
    title: 'Disable WPS (Wi-Fi Protected Setup)',
    desc: 'WPS PINs can weaken router defenses and are rarely necessary on modern devices.',
  },
  {
    id: 'r-fw',
    title: 'Install Router Firmware Updates',
    desc: 'Manufacturers release updates to patch newly discovered router flaws—check quarterly or enable auto-update.',
  },
  {
    id: 'r-guest',
    title: 'Isolate Visitors & Smart Devices on a Guest Network',
    desc: 'Separating smart bulbs and guest phones keeps your primary computers isolated.',
  },
  {
    id: 'r-remote',
    title: 'Turn Off Remote Admin Management',
    desc: 'Allow router configuration only from inside your home network, not from the public internet.',
  },
];

const WIFI_QUIZ = [
  {
    id: 'wq1',
    question: 'Which wireless security standard offers the strongest built-in protection against offline password guessing?',
    options: ['Open', 'WEP', 'WPA2-TKIP', 'WPA3-SAE'],
    correct: 3,
    explain: 'WPA3-SAE replaces the older PSK handshake with stronger password-authenticated key exchange.',
  },
  {
    id: 'wq2',
    question: 'What does BSSID identify?',
    options: [
      'Your home postal address',
      'The unique hardware radio address (MAC) of a specific access point',
      'The router brand logo',
      'Your browser version',
    ],
    correct: 1,
    explain: 'SSID is the friendly network name; BSSID identifies the physical radio broadcasting it.',
  },
  {
    id: 'wq3',
    question: 'Which Windows command safely lists the NAMES of Wi-Fi networks saved on your own computer without showing passwords?',
    options: [
      'netsh wlan show profiles',
      'ipconfig /all',
      'dir C:\\',
      'ping 127.0.0.1',
    ],
    correct: 0,
    explain: 'netsh wlan show profiles displays profile names only so you can audit and remove old public hotspots.',
  },
  {
    id: 'wq4',
    question: 'Why should you generally disable WPS on a home Wi-Fi router?',
    options: [
      'WPS turns off Wi-Fi completely',
      'WPS PINs can expose the router to automated PIN-guessing risks',
      'WPS slows down monitor refresh rates',
      'WPS deletes saved browser bookmarks',
    ],
    correct: 1,
    explain: 'Disabling WPS removes an unnecessary shortcut around your main passphrase.',
  },
  {
    id: 'wq5',
    question: 'What is the safest habit when connecting to an unencrypted public Wi-Fi hotspot?',
    options: [
      'Disable your firewall and share files',
      'Avoid sensitive logins unless using HTTPS and a trusted VPN, and turn off auto-connect',
      'Reuse your router admin password',
      'Leave remote desktop open',
    ],
    correct: 1,
    explain: 'Open networks lack wireless encryption, so verify HTTPS and avoid leaving auto-connect enabled.',
  },
];

export function WifiLab({
  hardenedWifiIds,
  onHardenWifi,
  bestQuizScore,
  onSaveWifiQuizScore,
  onPracticeCommand,
  onPlaySound,
  onNotify,
}: WifiLabProps) {
  const [tab, setTab] = useState<WifiTab>('simulator');
  const [selectedApId, setSelectedApId] = useState(SIMULATED_WIFI_NETWORKS[0].id);
  const [routerDone, setRouterDone] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const selectedAp = useMemo(
    () => SIMULATED_WIFI_NETWORKS.find((a) => a.id === selectedApId) || SIMULATED_WIFI_NETWORKS[0],
    [selectedApId]
  );
  const isSelectedHardened = hardenedWifiIds.includes(selectedAp.id);

  const quizScore = useMemo(() => {
    let total = 0;
    WIFI_QUIZ.forEach((q) => {
      if (quizAnswers[q.id] === q.correct) total += 1;
    });
    return total;
  }, [quizAnswers]);

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    onSaveWifiQuizScore(quizScore);
    onPlaySound(quizScore >= 4 ? 'success' : 'click');
    onNotify('Wi-Fi Quiz Complete', `Scored ${quizScore} / ${WIFI_QUIZ.length}.`, quizScore >= 4 ? 'success' : 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
            WI-FI SECURITY LEARNING LAB · AUTHORIZED &amp; SIMULATED
          </p>
          <h1
            data-text="WI-FI SECURITY LAB"
            className="glitch-text font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]"
          >
            WI-FI SECURITY LAB
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Analyze fictional wireless networks, learn WPA2/WPA3 protection, and practice safe self-checks on your own device.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-solid)] px-4 py-2 font-mono-cyber text-xs text-[var(--text-secondary)]">
          <Award className="h-4 w-4 text-[var(--accent)]" />
          <span>Hardened:</span>
          <span className="font-bold text-[var(--accent)]">
            {hardenedWifiIds.length} / {SIMULATED_WIFI_NETWORKS.filter((n) => n.riskLevel !== 'low').length}
          </span>
          <span className="mx-1 opacity-40">·</span>
          <span>Quiz Best:</span>
          <span className="font-bold text-[var(--accent-secondary)]">
            {bestQuizScore}/{WIFI_QUIZ.length}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'simulator', label: 'Simulated Analyzer' },
            { id: 'concepts', label: 'Core Concepts' },
            { id: 'windows', label: 'Own-Device Guide' },
            { id: 'router', label: 'Router Hardening' },
            { id: 'quiz', label: 'Wi-Fi Quiz' },
          ] as { id: WifiTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              onPlaySound('click');
            }}
            className={`min-h-[40px] rounded-lg border px-4 py-2 font-mono-cyber text-xs font-medium transition-all whitespace-nowrap ${
              tab === item.id
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                : 'border-[var(--divider-subtle)] bg-[var(--bg-panel-solid)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* SIMULATED ANALYZER */}
      {tab === 'simulator' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="cyber-panel overflow-x-auto rounded-2xl p-5 lg:col-span-7">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Sample Wireless Environment (Fictional)
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Click any fictional access point to inspect its encryption and practice defensive hardening.
            </p>

            <table className="mt-4 w-full min-w-[520px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--divider-subtle)] font-mono-cyber text-[11px] text-[var(--text-muted)]">
                  <th className="py-2 pr-3">SSID</th>
                  <th className="py-2 pr-3">Band / Ch</th>
                  <th className="py-2 pr-3">Security</th>
                  <th className="py-2 pr-3">Signal</th>
                  <th className="py-2 text-right">Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider-subtle)]">
                {SIMULATED_WIFI_NETWORKS.map((ap) => {
                  const isHardened = hardenedWifiIds.includes(ap.id);
                  const effRisk = isHardened ? 'low' : ap.riskLevel;
                  const effSec = isHardened ? 'WPA3-SAE' : ap.security;
                  const riskColor =
                    effRisk === 'critical'
                      ? 'text-[var(--danger)]'
                      : effRisk === 'moderate'
                      ? 'text-[var(--warning)]'
                      : 'text-[var(--accent)]';

                  return (
                    <tr
                      key={ap.id}
                      onClick={() => {
                        setSelectedApId(ap.id);
                        onPlaySound('click');
                      }}
                      className={`cursor-pointer transition-colors ${
                        selectedApId === ap.id
                          ? 'bg-[var(--accent-dim)]'
                          : 'hover:bg-[var(--bg-surface-soft)]'
                      }`}
                    >
                      <td className="py-3 pr-3 font-medium text-[var(--text-primary)]">
                        <span className="inline-flex items-center gap-2">
                          <Wifi className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                          {ap.ssid}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-mono-cyber text-[var(--text-secondary)]">
                        {ap.band} · {ap.channel}
                      </td>
                      <td className="py-3 pr-3 font-mono-cyber text-[var(--text-primary)]">
                        {effSec}
                      </td>
                      <td className="py-3 pr-3 font-mono-cyber text-[var(--text-secondary)]">
                        {ap.signalPct}%
                      </td>
                      <td className={`py-3 text-right font-mono-cyber font-semibold uppercase ${riskColor}`}>
                        {effRisk}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* AP Inspector */}
          <aside className="cyber-panel holo-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono-cyber text-[11px] text-[var(--accent)]">
                  ACCESS POINT AUDIT
                </span>
                {selectedAp.riskLevel === 'low' || isSelectedHardened ? (
                  <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
                ) : (
                  <ShieldAlert className="h-5 w-5 text-[var(--warning)]" />
                )}
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {selectedAp.ssid}
              </h2>
              <p className="font-mono-cyber text-xs text-[var(--text-muted)]">
                BSSID {selectedAp.bssid} · {selectedAp.band} Channel {selectedAp.channel}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[var(--divider-subtle)] py-4 font-mono-cyber text-xs">
                <div>
                  <span className="block text-[10px] text-[var(--text-muted)]">ENCRYPTION</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {isSelectedHardened ? 'WPA3-SAE' : selectedAp.security}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-[var(--text-muted)]">AUTH MODE</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {isSelectedHardened ? 'SAE' : selectedAp.auth}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-[var(--text-muted)]">WPS</span>
                  <span
                    className={`font-semibold ${
                      selectedAp.wpsEnabled && !isSelectedHardened
                        ? 'text-[var(--warning)]'
                        : 'text-[var(--accent)]'
                    }`}
                  >
                    {selectedAp.wpsEnabled && !isSelectedHardened ? 'ENABLED (Risk)' : 'DISABLED'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-[var(--text-muted)]">SIGNAL</span>
                  <span className="font-semibold text-[var(--accent-secondary)]">
                    {selectedAp.signalPct}%
                  </span>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {isSelectedHardened
                  ? 'Hardening applied in simulation! This fictional router now enforces WPA3-SAE with WPS disabled.'
                  : selectedAp.notes}
              </p>

              <div className="mt-4">
                <h3 className="font-mono-cyber text-[11px] uppercase text-[var(--text-muted)]">
                  Recommended Defensive Fixes
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {selectedAp.fixes.map((fix) => (
                    <li key={fix} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span>{fix}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {selectedAp.riskLevel !== 'low' && (
              <button
                type="button"
                disabled={isSelectedHardened}
                onClick={() => onHardenWifi(selectedAp.id)}
                className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] transition-all hover:brightness-110 disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {isSelectedHardened ? 'Hardened (+50 XP Earned)' : 'Apply Security Fix (+50 XP)'}
                </span>
              </button>
            )}
          </aside>
        </div>
      )}

      {/* CONCEPTS */}
      {tab === 'concepts' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {WIFI_CONCEPTS.map((c) => (
            <div key={c.term} className="cyber-panel rounded-2xl p-5">
              <h3 className="font-display text-base font-semibold text-[var(--accent)]">{c.term}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{c.detail}</p>
            </div>
          ))}
        </div>
      )}

      {/* OWN-DEVICE WINDOWS GUIDE */}
      {tab === 'windows' && (
        <div className="cyber-panel rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Inspecting &amp; Managing Wi-Fi on Your Own Windows Computer
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              These safe built-in commands let you review your own adapter security and clean up forgotten saved networks—without retrieving or exposing passwords.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                cmd: 'netsh wlan show interfaces',
                desc: 'Shows your current Wi-Fi signal strength, band (2.4/5/6 GHz), authentication (WPA2/WPA3), and cipher.',
              },
              {
                cmd: 'netsh wlan show profiles',
                desc: 'Lists the names of saved networks stored on your own PC so you can spot old public hotspots.',
              },
              {
                cmd: 'netsh wlan show drivers',
                desc: 'Checks whether your wireless card supports modern WPA3 protection and Wi-Fi 6 standards.',
              },
            ].map((item) => (
              <div
                key={item.cmd}
                className="flex flex-col justify-between rounded-xl border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] p-4"
              >
                <div>
                  <code className="block rounded bg-[#040a12] p-2.5 font-mono-cyber text-xs text-[#00ff88]">
                    {item.cmd}
                  </code>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onPracticeCommand('cmd', item.cmd, item.desc)}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-3 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                >
                  <Play className="h-3 w-3" />
                  <span>Practice in CMD Simulator</span>
                </button>
              </div>
            ))}
          </div>
          <p className="border-t border-[var(--divider-subtle)] pt-3 text-xs text-[var(--text-muted)]">
            Ethical note: Never attempt to view, retrieve, or crack passwords for networks you do not own. To remove an old saved network on Windows, open Settings &gt; Network &amp; internet &gt; Wi-Fi &gt; Manage known networks and click Forget.
          </p>
        </div>
      )}

      {/* ROUTER HARDENING CHECKLIST */}
      {tab === 'router' && (
        <div className="cyber-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Secure Your Own Router Checklist
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Six straightforward upgrades that dramatically strengthen home Wi-Fi safety
              </p>
            </div>
            <span className="font-mono-cyber text-xs font-semibold text-[var(--accent)]">
              {Object.values(routerDone).filter(Boolean).length} / {ROUTER_CHECKLIST.length} Checked
            </span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ROUTER_CHECKLIST.map((item) => {
              const done = !!routerDone[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setRouterDone((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                    onPlaySound('click');
                  }}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    done
                      ? 'border-[var(--border-strong)] bg-[var(--accent-dim)]/55'
                      : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] hover:border-[var(--border-subtle)]'
                  }`}
                >
                  <CheckCircle2
                    className={`h-4 w-4 ${done ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}
                  />
                  <h3 className="font-display mt-2 text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* WI-FI QUIZ */}
      {tab === 'quiz' && (
        <div className="cyber-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--divider-subtle)] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Wi-Fi Security Quiz
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Score 4+ to unlock the Wi-Fi Guardian achievement badge
              </p>
            </div>
            {quizSubmitted && (
              <span className="font-mono-cyber text-sm font-bold text-[var(--accent)]">
                Score: {quizScore} / {WIFI_QUIZ.length}
              </span>
            )}
          </div>

          <div className="mt-6 space-y-6">
            {WIFI_QUIZ.map((q, idx) => (
              <div key={q.id} className="space-y-2 border-b border-[var(--divider-subtle)] pb-5 last:border-b-0">
                <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {idx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => {
                    const picked = quizAnswers[q.id] === oIdx;
                    const right = oIdx === q.correct;
                    let cls =
                      'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:border-[var(--border-subtle)]';
                    if (quizSubmitted) {
                      if (right) cls = 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--text-primary)] font-medium';
                      else if (picked) cls = 'border-[var(--danger)] bg-[var(--danger)]/15 text-[var(--danger)]';
                    } else if (picked) {
                      cls = 'border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--text-primary)] font-medium';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => {
                          setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                          onPlaySound('click');
                        }}
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-xs ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--accent)]">Explanation:</span> {q.explain}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-3 border-t border-[var(--divider-subtle)] pt-5">
            {!quizSubmitted ? (
              <button
                type="button"
                disabled={Object.keys(quizAnswers).length < WIFI_QUIZ.length}
                onClick={handleSubmitQuiz}
                className="inline-flex min-h-[42px] items-center rounded-lg bg-[var(--accent)] px-6 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] disabled:opacity-50"
              >
                Submit Wi-Fi Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-5 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent)]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake Quiz</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
