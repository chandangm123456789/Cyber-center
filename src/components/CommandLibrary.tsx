import { useMemo, useState } from 'react';
import { Bot, Check, Copy, Play, Search } from 'lucide-react';
import { COMMAND_LIBRARY } from '../data/learningData';
import type { CommandCategory, ShellType } from '../types';

interface CommandLibraryProps {
  onPracticeCommand: (shell: ShellType, command: string, explanation: string) => void;
  onAskAi: (prompt: string) => void;
  onPlaySound: (kind: 'click') => void;
}

const CATEGORIES: ('All' | CommandCategory)[] = [
  'All',
  'Basic CMD',
  'Windows Networking',
  'Linux Commands',
  'System Admin',
  'Wi-Fi Configuration',
  'Cybersecurity Education',
];

export function CommandLibrary({
  onPracticeCommand,
  onAskAi,
  onPlaySound,
}: CommandLibraryProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | CommandCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMAND_LIBRARY.filter((entry) => {
      if (category !== 'All' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.command.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.shell.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  const handleCopy = (id: string, cmd: string) => {
    navigator.clipboard?.writeText(cmd).catch(() => {});
    setCopiedId(id);
    onPlaySound('click');
    window.setTimeout(() => setCopiedId((p) => (p === id ? null : p)), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
          AUTHORIZED COMMAND REFERENCE · 6 CATEGORIES
        </p>
        <h1
          data-text="COMMAND LIBRARY"
          className="glitch-text font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]"
        >
          COMMAND LIBRARY
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Search safe CMD, Linux, PowerShell, Wi-Fi inspection, and cybersecurity commands—copy or send directly to the simulator.
        </p>
      </div>

      {/* Search + Category Filter */}
      <div className="space-y-3">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands (e.g., ipconfig, grep, netsh, sha256sum)..."
            className="w-full rounded-xl border border-[var(--divider-subtle)] bg-[var(--bg-panel-solid)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                onPlaySound('click');
              }}
              className={`rounded-lg border px-3 py-1.5 font-mono-cyber text-[11px] font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'border-[var(--divider-subtle)] bg-[var(--bg-panel-solid)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="cyber-panel rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
          No commands match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="cyber-panel cyber-panel-interactive flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center justify-between font-mono-cyber text-[10px]">
                  <span className="text-[var(--text-muted)]">{entry.category}</span>
                  <span className="uppercase font-semibold text-[var(--accent-secondary)]">
                    {entry.shell}
                  </span>
                </div>
                <code className="mt-2.5 block rounded-lg border border-[var(--border-subtle)] bg-[#040a12] px-3 py-2 font-mono-cyber text-xs text-[#00ff88]">
                  {entry.command}
                </code>
                <p className="mt-2.5 text-sm text-[var(--text-secondary)]">{entry.summary}</p>
                <div className="mt-3 space-y-1 text-xs text-[var(--text-muted)]">
                  {entry.parts.map((p) => (
                    <div key={p.token}>
                      <code className="font-mono-cyber text-[var(--accent)]">{p.token}</code> — {p.desc}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--divider-subtle)] pt-3.5">
                <button
                  type="button"
                  onClick={() => handleCopy(entry.id, entry.example)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-2.5 py-1 font-mono-cyber text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent)]"
                >
                  {copiedId === entry.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPracticeCommand(entry.shell, entry.example, entry.summary)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[var(--accent)] px-3 py-1 font-mono-cyber text-[11px] font-semibold text-[var(--accent-contrast)] hover:brightness-110"
                >
                  <Play className="h-3 w-3" />
                  <span>Try It</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskAi(`Explain the ${entry.shell.toUpperCase()} command "${entry.command}" for a beginner with one safe example.`)
                  }
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--accent-dim)] px-2.5 py-1 font-mono-cyber text-[11px] text-[var(--accent)]"
                >
                  <Bot className="h-3 w-3" />
                  <span>Ask AI</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
