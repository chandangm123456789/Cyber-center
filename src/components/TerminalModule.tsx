import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  History,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Terminal as TerminalIcon,
  X,
} from 'lucide-react';
import {
  TERMINAL_THEMES,
  type GeneratedCommandPlan,
  type ModuleId,
  type SecurityControlsState,
  type ShellType,
  type TerminalThemeId,
  type ThemeId,
} from '../types';
import {
  getShellPrompt,
  getShellSuggestions,
  simulateShellCommand,
} from '../utils/shellSimulator';

interface TerminalLine {
  id: string;
  text: string;
  kind: 'system' | 'input' | 'output' | 'accent' | 'warning' | 'error';
  copyText?: string;
}

interface TerminalTab {
  id: string;
  label: string;
  shell: ShellType;
  lines: TerminalLine[];
  history: string[];
  lastCommand: string;
  lastError: { cmd: string; message: string; hint: string } | null;
}

export interface PendingTerminalCommand {
  shell: ShellType;
  command: string;
  explanation?: string;
  autoRun?: boolean;
  plan?: GeneratedCommandPlan;
}

interface TerminalModuleProps {
  theme: ThemeId;
  uptimeSeconds: number;
  securityScore: number;
  controls: SecurityControlsState;
  pendingCommand: PendingTerminalCommand | null;
  onConsumePendingCommand: () => void;
  onCommandExecuted: (command: string, shell: ShellType, outputText: string) => void;
  onToggleMatrix: () => void;
  onChangeTheme: (theme: ThemeId) => void;
  onNavigate: (module: ModuleId) => void;
  onAskAi: (prompt: string) => void;
  onExitToBoot: () => void;
  onPlaySound: (kind: 'click' | 'key' | 'scan' | 'success' | 'alert') => void;
  onNotify: (title: string, message: string, kind?: 'success' | 'info' | 'warning') => void;
}

function makeBootLines(shell: ShellType): TerminalLine[] {
  const title =
    shell === 'cmd'
      ? 'WINDOWS CMD SIMULATOR (Safe Sandbox)'
      : shell === 'powershell'
      ? 'POWERSHELL SIMULATOR (Safe Sandbox)'
      : 'LINUX BASH SIMULATOR (Safe Sandbox)';
  return [
    { id: `${shell}-b1-${Date.now()}`, text: title, kind: 'accent' },
    {
      id: `${shell}-b2-${Date.now()}`,
      text: 'Type "help" for safe educational commands. Fictional RFC-5737 hosts only.',
      kind: 'system',
    },
  ];
}

const SHELL_BADGE: Record<ShellType, string> = {
  cmd: 'CMD',
  bash: 'Bash',
  powershell: 'PS',
};

export function TerminalModule({
  theme,
  uptimeSeconds,
  securityScore,
  controls,
  pendingCommand,
  onConsumePendingCommand,
  onCommandExecuted,
  onToggleMatrix,
  onChangeTheme,
  onNavigate,
  onAskAi,
  onExitToBoot,
  onPlaySound,
  onNotify,
}: TerminalModuleProps) {
  const [tabs, setTabs] = useState<TerminalTab[]>([
    {
      id: 'tab-cmd',
      label: 'CMD 1',
      shell: 'cmd',
      lines: makeBootLines('cmd'),
      history: ['ipconfig', 'netsh wlan show interfaces', 'help'],
      lastCommand: 'ipconfig',
      lastError: null,
    },
    {
      id: 'tab-bash',
      label: 'Bash 1',
      shell: 'bash',
      lines: makeBootLines('bash'),
      history: ['ls -la', 'grep WARNING auth.log', 'scan-demo'],
      lastCommand: 'ls -la',
      lastError: null,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-cmd');
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [termThemeId, setTermThemeId] = useState<TerminalThemeId>('phosphor');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activePlan, setActivePlan] = useState<GeneratedCommandPlan | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [lastOutputSummary, setLastOutputSummary] = useState<string>('');

  const outputRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) || tabs[0],
    [tabs, activeTabId]
  );

  const termTheme = useMemo(
    () => TERMINAL_THEMES.find((t) => t.id === termThemeId) || TERMINAL_THEMES[0],
    [termThemeId]
  );

  const shellCatalog = useMemo(
    () => getShellSuggestions(activeTab.shell),
    [activeTab.shell]
  );

  const suggestions = useMemo(() => {
    const q = input.trim().toLowerCase();
    if (!q) return [];
    return shellCatalog.filter((c) => c.cmd.toLowerCase().includes(q)).slice(0, 6);
  }, [input, shellCatalog]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [activeTab.lines, activeTabId]);

  const updateTab = (tabId: string, updater: (tab: TerminalTab) => TerminalTab) => {
    setTabs((prev) => prev.map((t) => (t.id === tabId ? updater(t) : t)));
  };

  const addTab = (shell: ShellType) => {
    const id = `tab-${Date.now()}`;
    const count = tabs.filter((t) => t.shell === shell).length + 1;
    const label = `${SHELL_BADGE[shell]} ${count}`;
    setTabs((prev) => [
      ...prev,
      {
        id,
        label,
        shell,
        lines: makeBootLines(shell),
        history: [],
        lastCommand: 'help',
        lastError: null,
      },
    ]);
    setActiveTabId(id);
    setHistoryIndex(-1);
    onPlaySound('click');
  };

  const closeTab = (tabId: string) => {
    if (tabs.length <= 1) return;
    const remaining = tabs.filter((t) => t.id !== tabId);
    setTabs(remaining);
    if (activeTabId === tabId) {
      setActiveTabId(remaining[0].id);
    }
    onPlaySound('click');
  };

  const executeInTab = (raw: string, targetTabId?: string, overrideShell?: ShellType) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const tabId = targetTabId || activeTab.id;
    const tabObj = tabs.find((t) => t.id === tabId) || activeTab;
    const shell = overrideShell || tabObj.shell;
    const prompt = getShellPrompt(shell);

    setShowSuggestions(false);
    setHistoryIndex(-1);

    const result = simulateShellCommand(trimmed, shell, {
      uptimeSeconds,
      securityScore,
      controls,
      theme,
    });

    if (result.action === 'clear') {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      setIsScanning(false);
      updateTab(tabId, (t) => ({
        ...t,
        lines: [{ id: `clr-${Date.now()}`, text: 'Terminal buffer cleared.', kind: 'system' }],
        lastError: null,
      }));
      onPlaySound('click');
      return;
    }

    if (result.action === 'matrix') {
      onToggleMatrix();
      return;
    }
    if (result.action === 'exit') {
      onExitToBoot();
      return;
    }
    if (result.action === 'theme') {
      const next = result.actionArg as ThemeId;
      if (next === 'matrix' || next === 'cyan' || next === 'phantom') {
        onChangeTheme(next);
        onPlaySound('success');
      } else {
        updateTab(tabId, (t) => ({
          ...t,
          lines: [
            ...t.lines,
            { id: `thm-${Date.now()}`, text: 'Usage: theme <matrix | cyan | phantom>', kind: 'warning' },
          ],
        }));
      }
      return;
    }
    if (result.action === 'ai') {
      if (result.actionArg) onAskAi(result.actionArg);
      else onNavigate('assistant');
      return;
    }
    if (result.action === 'nav' && result.actionArg) {
      onNavigate(result.actionArg as ModuleId);
      return;
    }

    const inputLine: TerminalLine = {
      id: `in-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: `${prompt} ${trimmed}`,
      kind: 'input',
      copyText: trimmed,
    };

    if (result.isScanDemo) {
      setIsScanning(true);
      onPlaySound('scan');
      updateTab(tabId, (t) => ({
        ...t,
        history: [trimmed, ...t.history.filter((h) => h !== trimmed)].slice(0, 15),
        lastCommand: trimmed,
        lastError: null,
        lines: [
          ...t.lines,
          inputLine,
          { id: `sc-0-${Date.now()}`, text: 'Running safe simulated posture audit...', kind: 'accent' },
        ],
      }));

      result.lines.forEach((step, idx) => {
        const tid = window.setTimeout(() => {
          const isLast = idx === result.lines.length - 1;
          updateTab(tabId, (t) => ({
            ...t,
            lines: [
              ...t.lines,
              {
                id: `sc-${idx}-${Date.now()}`,
                text: `[${String(idx + 1).padStart(2, '0')}/${String(result.lines.length).padStart(2, '0')}] ${step.text}`,
                kind: isLast ? 'accent' : 'output',
              },
            ],
          }));
          if (isLast) {
            setIsScanning(false);
            onPlaySound('success');
            onNotify('Demo Scan Complete', 'All 8 simulated nodes verified.', 'success');
            onCommandExecuted(trimmed, shell, result.lines.map((l) => l.text).join('\n'));
          }
        }, (idx + 1) * 340);
        timersRef.current.push(tid);
      });
      return;
    }

    const outLines: TerminalLine[] = result.lines.map((l, idx) => ({
      id: `out-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      text: l.text,
      kind: l.kind,
    }));

    const outputText = result.lines.map((l) => l.text).join('\n');
    setLastOutputSummary(outputText);

    updateTab(tabId, (t) => ({
      ...t,
      history: [trimmed, ...t.history.filter((h) => h !== trimmed)].slice(0, 15),
      lastCommand: trimmed,
      lastError: result.detectedError
        ? { cmd: trimmed, message: result.detectedError, hint: result.hint || '' }
        : null,
      lines: [...t.lines, inputLine, ...outLines],
    }));

    if (result.detectedError) {
      onPlaySound('alert');
    } else {
      onPlaySound('click');
      onCommandExecuted(trimmed, shell, outputText);
    }
  };

  // Receive commands sent from AI Command Generator, Command Library, Learning Modules, or Cyber Lab
  useEffect(() => {
    if (!pendingCommand) return;
    const { shell, command, explanation, autoRun, plan } = pendingCommand;
    onConsumePendingCommand();

    // Find an existing tab matching that shell, or create one
    const matchingTab = tabs.find((t) => t.shell === shell);
    let targetId = matchingTab?.id;
    if (!targetId) {
      targetId = `tab-${Date.now()}`;
      const newTab: TerminalTab = {
        id: targetId,
        label: `${SHELL_BADGE[shell]} ${tabs.filter((t) => t.shell === shell).length + 1}`,
        shell,
        lines: makeBootLines(shell),
        history: [],
        lastCommand: command,
        lastError: null,
      };
      setTabs((prev) => [...prev, newTab]);
    }

    setActiveTabId(targetId);
    setInput(command);
    if (plan) setActivePlan(plan);
    else if (explanation) {
      setActivePlan({
        shell,
        command,
        taskExplanation: explanation,
        parts: [],
        expectedOutputNote: 'Review the output after pressing Execute.',
        hint: 'Press Execute (or Enter) to run this safely inside the simulator.',
        safetyNote: 'Authorized educational simulation only.',
      });
    }

    if (autoRun) {
      window.setTimeout(() => {
        executeInTab(command, targetId, shell);
        setInput('');
      }, 80);
    } else {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [pendingCommand]);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    onPlaySound('click');
    window.setTimeout(() => setCopiedKey((p) => (p === key ? null : p)), 1500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeInTab(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (activeTab.history.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, activeTab.history.length - 1);
      setHistoryIndex(nextIdx);
      setInput(activeTab.history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(activeTab.history[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setInput(suggestions[0].cmd);
        setShowSuggestions(false);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    } else if (e.key.length === 1) {
      onPlaySound('key');
    }
  };

  const lineColor = (kind: TerminalLine['kind']) => {
    switch (kind) {
      case 'input':
        return termTheme.prompt;
      case 'accent':
        return termTheme.accent;
      case 'warning':
        return '#f59e0b';
      case 'error':
        return '#fb7185';
      case 'system':
        return termTheme.muted;
      default:
        return termTheme.text;
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
            MULTI-SHELL SIMULATOR · CMD · BASH · POWERSHELL
          </p>
          <h1
            data-text="INTERACTIVE TERMINAL"
            className="glitch-text font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]"
          >
            INTERACTIVE TERMINAL
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Practice Windows CMD, Linux Bash, and PowerShell safely across multiple tabs with smart error hints.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onAskAi(
                `Explain the ${activeTab.shell.toUpperCase()} command "${activeTab.lastCommand}" and its output step by step.`
              )
            }
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] transition-all hover:brightness-110 whitespace-nowrap"
          >
            <Bot className="h-4 w-4" />
            <span>Explain with AI</span>
          </button>
          <button
            type="button"
            onClick={() => executeInTab('clear')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2 font-mono-cyber text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* AI Loaded Command Guidance Banner */}
      {activePlan && (
        <div className="cyber-panel holo-panel rounded-2xl border-[var(--border-strong)] p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="font-mono-cyber text-[11px] text-[var(--accent)]">
                LOADED FOR PRACTICE · {activePlan.shell.toUpperCase()}
              </div>
              <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                {activePlan.taskExplanation}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <code className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] px-2.5 py-1 font-mono-cyber text-xs text-[var(--accent)]">
                  {activePlan.command}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy('plan', activePlan.command)}
                  className="inline-flex items-center gap-1 rounded border border-[var(--divider-subtle)] px-2.5 py-1 font-mono-cyber text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent)]"
                >
                  {copiedKey === 'plan' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    executeInTab(activePlan.command);
                    setInput('');
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[var(--accent)] px-3 py-1 font-mono-cyber text-[11px] font-semibold text-[var(--accent-contrast)] hover:brightness-110"
                >
                  <Play className="h-3 w-3" />
                  <span>Execute</span>
                </button>
                {lastOutputSummary && (
                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `Explain what this simulated ${activePlan.shell} output teaches me:\nCommand: ${activePlan.command}\nOutput:\n${lastOutputSummary.slice(0, 600)}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--accent-dim)] px-3 py-1 font-mono-cyber text-[11px] font-medium text-[var(--accent)]"
                  >
                    <Bot className="h-3 w-3" />
                    <span>Explain Result</span>
                  </button>
                )}
              </div>
              {activePlan.parts.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3 border-t border-[var(--divider-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                  {activePlan.parts.map((p, idx) => (
                    <span key={`${p.token}-${idx}`}>
                      <code className="font-mono-cyber font-semibold text-[var(--accent)]">{p.token}</code>: {p.explanation}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActivePlan(null)}
              aria-label="Dismiss guidance"
              className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Shell Tabs + Theme Switcher */}
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const active = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono-cyber text-xs transition-colors ${
                  active
                    ? 'border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--accent)] font-semibold'
                    : 'border-[var(--divider-subtle)] bg-[var(--bg-panel-solid)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveTabId(tab.id);
                    setHistoryIndex(-1);
                    onPlaySound('click');
                  }}
                  className="whitespace-nowrap"
                >
                  {tab.label}
                </button>
                {tabs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => closeTab(tab.id)}
                    aria-label={`Close ${tab.label}`}
                    className="rounded p-0.5 opacity-60 hover:bg-white/10 hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => addTab('cmd')}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-2.5 py-1.5 font-mono-cyber text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent)] whitespace-nowrap"
          >
            <Plus className="h-3 w-3" />
            <span>CMD</span>
          </button>
          <button
            type="button"
            onClick={() => addTab('bash')}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-2.5 py-1.5 font-mono-cyber text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent)] whitespace-nowrap"
          >
            <Plus className="h-3 w-3" />
            <span>Bash</span>
          </button>
          <button
            type="button"
            onClick={() => addTab('powershell')}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-2.5 py-1.5 font-mono-cyber text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent)] whitespace-nowrap"
          >
            <Plus className="h-3 w-3" />
            <span>PowerShell</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Palette className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          {TERMINAL_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTermThemeId(t.id);
                onPlaySound('click');
              }}
              className={`rounded-md border px-2.5 py-1 font-mono-cyber text-[11px] transition-colors whitespace-nowrap ${
                t.id === termThemeId
                  ? 'border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--accent)] font-semibold'
                  : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.name.split(' ')[1] || t.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Terminal + History */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-9">
          <div
            onClick={() => inputRef.current?.focus()}
            className="relative overflow-hidden rounded-2xl border border-[var(--border-strong)] shadow-xl"
            style={{ backgroundColor: termTheme.bg }}
          >
            {/* Title Bar */}
            <div
              className="flex items-center justify-between border-b border-white/10 px-4 py-2.5"
              style={{ backgroundColor: termTheme.headerBg }}
            >
              <div className="flex items-center gap-2.5">
                <TerminalIcon className="h-4 w-4" style={{ color: termTheme.accent }} />
                <span className="font-mono-cyber text-xs" style={{ color: termTheme.text }}>
                  {activeTab.label} ({activeTab.shell.toUpperCase()}) — {termTheme.name}
                </span>
              </div>
              <span className="font-mono-cyber text-[11px]" style={{ color: termTheme.muted }}>
                {isScanning ? 'SCANNING...' : 'SAFE SANDBOX'}
              </span>
            </div>

            {/* Output Buffer */}
            <div
              ref={outputRef}
              className="h-[410px] overflow-y-auto p-5 font-mono-cyber text-xs leading-relaxed sm:h-[440px] sm:text-[13px]"
            >
              {activeTab.lines.map((line) => (
                <div
                  key={line.id}
                  className="group flex items-start justify-between gap-2 py-0.5"
                >
                  <span
                    className="whitespace-pre-wrap break-words"
                    style={{
                      color: lineColor(line.kind),
                      fontWeight: line.kind === 'input' ? 600 : 400,
                    }}
                  >
                    {line.text}
                  </span>
                  {line.copyText && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(line.id, line.copyText!);
                      }}
                      title="Copy command"
                      aria-label="Copy command"
                      className="shrink-0 rounded p-1 opacity-0 transition-opacity hover:bg-white/10 group-hover:opacity-100"
                      style={{ color: termTheme.muted }}
                    >
                      {copiedKey === line.id ? (
                        <Check className="h-3 w-3" style={{ color: termTheme.accent }} />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Live Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div
                className="mx-4 mb-2 rounded-lg border border-white/15 p-1.5 backdrop-blur-md"
                style={{ backgroundColor: termTheme.headerBg }}
              >
                {suggestions.map((s) => (
                  <button
                    key={s.cmd}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setInput(s.cmd);
                      setShowSuggestions(false);
                      inputRef.current?.focus();
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-1.5 text-left font-mono-cyber text-xs hover:bg-white/10"
                  >
                    <span style={{ color: termTheme.accent }}>{s.cmd.trim()}</span>
                    <span className="truncate text-[11px]" style={{ color: termTheme.muted }}>
                      {s.desc}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/10 px-4 py-3 sm:px-5"
              style={{ backgroundColor: termTheme.inputBg }}
            >
              <span
                className="shrink-0 font-mono-cyber text-xs font-semibold sm:text-[13px]"
                style={{ color: termTheme.prompt }}
              >
                {getShellPrompt(activeTab.shell)}
              </span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => window.setTimeout(() => setShowSuggestions(false), 120)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                autoComplete="off"
                aria-label="Terminal command input"
                placeholder={`Type a ${activeTab.shell.toUpperCase()} command (try help)...`}
                className="w-full min-w-0 bg-transparent font-mono-cyber text-xs focus:outline-none sm:text-[13px]"
                style={{ color: termTheme.text }}
              />
              {input.trim() && (
                <button
                  type="button"
                  onClick={() => handleCopy('input-cmd', input)}
                  aria-label="Copy current command"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/15 hover:bg-white/10"
                  style={{ color: termTheme.muted }}
                >
                  {copiedKey === 'input-cmd' ? (
                    <Check className="h-3.5 w-3.5" style={{ color: termTheme.accent }} />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
              <button
                type="submit"
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-md px-3.5 py-1 font-mono-cyber text-xs font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: termTheme.accent,
                  color: termThemeId === 'blueprint' ? '#ffffff' : '#030a07',
                }}
              >
                <Play className="h-3 w-3" />
                <span>Execute</span>
              </button>
            </form>
          </div>

          {/* Error Detection & AI Hint Strip */}
          {activeTab.lastError && (
            <div className="cyber-panel flex flex-col justify-between gap-3 rounded-xl border-[var(--warning)]/50 bg-[var(--warning)]/10 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5 text-xs">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    Error Detected: {activeTab.lastError.message}
                  </div>
                  <p className="mt-0.5 text-[var(--text-secondary)]">{activeTab.lastError.hint}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onAskAi(
                    `I got an error in the simulated ${activeTab.shell.toUpperCase()} terminal.\nCommand: "${activeTab.lastError!.cmd}"\nError: ${activeTab.lastError!.message}\nPlease explain what went wrong, give me a hint, and show the corrected safe command.`
                  )
                }
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] whitespace-nowrap"
              >
                <Bot className="h-3.5 w-3.5" />
                <span>Ask AI Tutor to Fix</span>
              </button>
            </div>
          )}
        </div>

        {/* History + Quick Commands Sidebar */}
        <aside className="cyber-panel rounded-2xl p-5 lg:col-span-3">
          <div className="flex items-center gap-2 border-b border-[var(--divider-subtle)] pb-3">
            <History className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              History ({activeTab.label})
            </h2>
          </div>
          <div className="mt-3 max-h-[240px] space-y-1.5 overflow-y-auto">
            {activeTab.history.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No commands yet in this tab.</p>
            ) : (
              activeTab.history.map((item, idx) => (
                <button
                  key={`${item}-${idx}`}
                  type="button"
                  onClick={() => {
                    executeInTab(item);
                    inputRef.current?.focus();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-3 py-2 text-left font-mono-cyber text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent)]"
                >
                  <span className="truncate">{item}</span>
                  <Play className="h-3 w-3 shrink-0 opacity-60" />
                </button>
              ))
            )}
          </div>

          <div className="mt-5 border-t border-[var(--divider-subtle)] pt-4">
            <h3 className="font-mono-cyber text-[11px] uppercase text-[var(--text-muted)]">
              Quick {activeTab.shell.toUpperCase()} Practice
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {shellCatalog.slice(0, 6).map((c) => (
                <button
                  key={c.cmd}
                  type="button"
                  onClick={() => {
                    setInput(c.cmd);
                    inputRef.current?.focus();
                  }}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] px-2 py-1 font-mono-cyber text-[11px] text-[var(--accent)] hover:border-[var(--border-strong)]"
                >
                  {c.cmd.trim()}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
