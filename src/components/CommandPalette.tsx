import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  Cpu,
  FileLock2,
  GraduationCap,
  Maximize2,
  Moon,
  Network,
  Palette,
  RotateCcw,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { SECRET_FILES } from '../data/cyberData';
import type { ColorMode, ModuleId, ThemeId } from '../types';

interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  icon: typeof Activity;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  colorMode: ColorMode;
  onNavigate: (module: ModuleId) => void;
  onOpenFile: (id: string) => void;
  onToggleMatrix: () => void;
  onToggleSound: () => void;
  onToggleColorMode: () => void;
  onToggleFullscreen: () => void;
  onChangeTheme: (theme: ThemeId) => void;
  onReplayBoot: () => void;
}

export function CommandPalette({
  open,
  onClose,
  soundEnabled,
  colorMode,
  onNavigate,
  onOpenFile,
  onToggleMatrix,
  onToggleSound,
  onToggleColorMode,
  onToggleFullscreen,
  onChangeTheme,
  onReplayBoot,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items: CommandItem[] = useMemo(
    () => [
      { id: 'nav-overview', label: 'System Monitor', group: 'Navigation', hint: 'Overview', icon: Activity, action: () => onNavigate('overview') },
      { id: 'nav-assistant', label: 'AI Hacking Tutor', group: 'Navigation', hint: 'Tutor & Generator', icon: Bot, action: () => onNavigate('assistant') },
      { id: 'nav-terminal', label: 'Multi-Shell Terminal', group: 'Navigation', hint: 'CMD / Bash / PS', icon: Terminal, action: () => onNavigate('terminal') },
      { id: 'nav-training', label: 'Training Center (14 Modules)', group: 'Navigation', hint: 'Lessons & quiz', icon: GraduationCap, action: () => onNavigate('training') },
      { id: 'nav-wifi', label: 'Wi-Fi Security Lab', group: 'Navigation', hint: 'Safe simulator', icon: Wifi, action: () => onNavigate('wifi') },
      { id: 'nav-lab', label: 'Virtual Cyber Lab', group: 'Navigation', hint: 'Challenges & XP', icon: Cpu, action: () => onNavigate('lab') },
      { id: 'nav-commands', label: 'Command Library', group: 'Navigation', hint: '6 categories', icon: BookOpen, action: () => onNavigate('commands') },
      { id: 'nav-security', label: 'Cybersecurity Dashboard', group: 'Navigation', hint: 'Score & threats', icon: Shield, action: () => onNavigate('security') },
      { id: 'nav-network', label: 'Network Hologram (3D)', group: 'Navigation', hint: 'Orbit map', icon: Network, action: () => onNavigate('network') },
      { id: 'nav-files', label: 'Secret Files Archive', group: 'Navigation', hint: '4 dossiers', icon: FileLock2, action: () => onNavigate('files') },
      { id: 'nav-settings', label: 'Settings & About', group: 'Navigation', hint: 'Preferences', icon: Settings, action: () => onNavigate('settings') },
      { id: 'act-matrix', label: 'Launch Matrix 2.0 Full-Screen', group: 'Actions', hint: 'Neon rain', icon: Sparkles, action: onToggleMatrix },
      { id: 'act-mode', label: colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode', group: 'Actions', hint: 'Appearance', icon: colorMode === 'dark' ? Sun : Moon, action: onToggleColorMode },
      { id: 'act-sound', label: soundEnabled ? 'Mute UI Sound Effects' : 'Enable UI Sound Effects', group: 'Actions', hint: 'Web Audio', icon: soundEnabled ? VolumeX : Volume2, action: onToggleSound },
      { id: 'act-fullscreen', label: 'Toggle Fullscreen Mode', group: 'Actions', hint: 'Display', icon: Maximize2, action: onToggleFullscreen },
      { id: 'act-boot', label: 'Replay Cinematic Loading Screen', group: 'Actions', hint: 'Boot FX', icon: RotateCcw, action: onReplayBoot },
      { id: 'thm-matrix', label: 'Accent: Matrix Green', group: 'Themes', icon: Palette, action: () => onChangeTheme('matrix') },
      { id: 'thm-cyan', label: 'Accent: Arctic Cyan', group: 'Themes', icon: Palette, action: () => onChangeTheme('cyan') },
      { id: 'thm-phantom', label: 'Accent: Phantom Violet', group: 'Themes', icon: Palette, action: () => onChangeTheme('phantom') },
      ...SECRET_FILES.map((f) => ({
        id: `file-${f.id}`,
        label: `Open Dossier: ${f.codeName}`,
        group: 'Secret Files',
        hint: f.sector,
        icon: FileLock2,
        action: () => onOpenFile(f.id),
      })),
    ],
    [
      soundEnabled,
      colorMode,
      onNavigate,
      onOpenFile,
      onToggleMatrix,
      onToggleSound,
      onToggleColorMode,
      onToggleFullscreen,
      onChangeTheme,
      onReplayBoot,
    ]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.hint && i.hint.toLowerCase().includes(q))
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx) => (idx + 1) % Math.max(filtered.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx) => (idx - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].action();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="cyber-panel animate-modal-in w-full max-w-xl overflow-hidden rounded-2xl border-[var(--border-strong)] bg-[var(--bg-panel-solid)]"
      >
        <div className="flex items-center gap-3 border-b border-[var(--divider-subtle)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to module, AI assistant, training, theme, or file..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="rounded border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-1.5 py-0.5 font-mono-cyber text-[10px] text-[var(--text-muted)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">
              No matching commands found.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'bg-[var(--accent-dim)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate font-medium text-[var(--text-primary)]">
                      {item.label}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono-cyber text-[11px] text-[var(--text-muted)]">
                    {item.hint || item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
