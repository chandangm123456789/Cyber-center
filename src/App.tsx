import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  Cpu,
  FileLock2,
  GraduationCap,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import { CommandLibrary } from './components/CommandLibrary';
import { CommandPalette } from './components/CommandPalette';
import { CustomCursor } from './components/CustomCursor';
import { CyberAssistant } from './components/CyberAssistant';
import { CyberLab } from './components/CyberLab';
import { LoadingScreen } from './components/LoadingScreen';
import { MatrixCanvas } from './components/MatrixCanvas';
import { NetworkMap } from './components/NetworkMap';
import { SecretFiles } from './components/SecretFiles';
import { SettingsAbout } from './components/SettingsAbout';
import { SecurityDashboard } from './components/SecurityDashboard';
import { SystemMonitor, type TelemetryPoint } from './components/SystemMonitor';
import { TerminalModule, type PendingTerminalCommand } from './components/TerminalModule';
import { ToastContainer } from './components/ToastContainer';
import { TrainingCenter } from './components/TrainingCenter';
import { WifiLab } from './components/WifiLab';
import { INITIAL_THREATS, SIMULATED_THREAT_POOL } from './data/cyberData';
import { ACHIEVEMENTS, LEARNING_MODULES, getLevelInfo } from './data/learningData';
import type {
  AnimationLevel,
  ColorMode,
  GeneratedCommandPlan,
  LearnerProgress,
  MatrixCharMode,
  MatrixPaletteMode,
  ModuleId,
  SecurityControlsState,
  ShellType,
  ThemeId,
  ThreatEvent,
  ToastItem,
} from './types';
import { playCyberSound } from './utils/soundEngine';

const PREFS_KEY = 'cyber_nexus_prefs_v2';
const PROGRESS_KEY = 'cyber_nexus_progress_v1';

const DEFAULT_PROGRESS: LearnerProgress = {
  xp: 0,
  completedModuleIds: [],
  completedChallengeIds: [],
  executedCommands: 0,
  quizScores: {},
  hardenedWifiIds: [],
  unlockedAchievements: [],
};

function loadProgress(fallbackQuizScores: Record<string, number>): LearnerProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      return { ...DEFAULT_PROGRESS, quizScores: fallbackQuizScores };
    }
    const p = JSON.parse(raw) as Partial<LearnerProgress>;
    return {
      xp: typeof p.xp === 'number' && Number.isFinite(p.xp) ? Math.max(0, p.xp) : 0,
      completedModuleIds: Array.isArray(p.completedModuleIds) ? p.completedModuleIds : [],
      completedChallengeIds: Array.isArray(p.completedChallengeIds) ? p.completedChallengeIds : [],
      executedCommands:
        typeof p.executedCommands === 'number' && Number.isFinite(p.executedCommands)
          ? Math.max(0, p.executedCommands)
          : 0,
      quizScores:
        p.quizScores && typeof p.quizScores === 'object' ? p.quizScores : fallbackQuizScores,
      hardenedWifiIds: Array.isArray(p.hardenedWifiIds) ? p.hardenedWifiIds : [],
      unlockedAchievements: Array.isArray(p.unlockedAchievements) ? p.unlockedAchievements : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS, quizScores: fallbackQuizScores };
  }
}

function evaluateNewAchievements(state: LearnerProgress): {
  newlyUnlocked: typeof ACHIEVEMENTS;
  bonusXp: number;
} {
  const already = new Set(state.unlockedAchievements);
  const conditions: Record<string, boolean> = {
    'first-cmd': state.executedCommands >= 1,
    'ten-cmds': state.executedCommands >= 10,
    'first-module': state.completedModuleIds.length >= 1,
    'five-modules': state.completedModuleIds.length >= 5,
    'all-modules': state.completedModuleIds.length >= LEARNING_MODULES.length,
    'wifi-guardian':
      state.hardenedWifiIds.length >= 1 || (state.quizScores.wifi ?? 0) >= 4,
    'lab-challenger': state.completedChallengeIds.length >= 3,
    'quiz-ace':
      (state.quizScores.fundamentals ?? 0) >= 5 || (state.quizScores.wifi ?? 0) >= 5,
  };

  const newlyUnlocked = ACHIEVEMENTS.filter((a) => !already.has(a.id) && conditions[a.id]);
  const bonusXp = newlyUnlocked.reduce((sum, a) => sum + a.xpBonus, 0);
  return { newlyUnlocked, bonusXp };
}

interface SavedPrefs {
  theme: ThemeId;
  colorMode: ColorMode;
  animationLevel: AnimationLevel;
  bgMatrixEnabled: boolean;
  scanlinesEnabled: boolean;
  customCursorEnabled: boolean;
  reviewedIds: string[];
  quizScores: Record<string, number>;
}

const DEFAULT_PREFS: SavedPrefs = {
  theme: 'matrix',
  colorMode: 'dark',
  animationLevel: 'full',
  bgMatrixEnabled: true,
  scanlinesEnabled: false,
  customCursorEnabled: false,
  reviewedIds: [],
  quizScores: {},
};

function loadPrefs(): SavedPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<SavedPrefs>;
    return {
      theme:
        parsed.theme === 'cyan' || parsed.theme === 'phantom' || parsed.theme === 'matrix'
          ? parsed.theme
          : 'matrix',
      colorMode: parsed.colorMode === 'light' ? 'light' : 'dark',
      animationLevel:
        parsed.animationLevel === 'balanced' || parsed.animationLevel === 'minimal'
          ? parsed.animationLevel
          : 'full',
      bgMatrixEnabled:
        typeof parsed.bgMatrixEnabled === 'boolean' ? parsed.bgMatrixEnabled : true,
      scanlinesEnabled:
        typeof parsed.scanlinesEnabled === 'boolean' ? parsed.scanlinesEnabled : false,
      customCursorEnabled:
        typeof parsed.customCursorEnabled === 'boolean' ? parsed.customCursorEnabled : false,
      reviewedIds: Array.isArray(parsed.reviewedIds) ? parsed.reviewedIds : [],
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

const NAV_ITEMS: { id: ModuleId; label: string; icon: typeof Activity }[] = [
  { id: 'overview', label: 'System Monitor', icon: Activity },
  { id: 'assistant', label: 'AI Hacking Tutor', icon: Bot },
  { id: 'terminal', label: 'Multi-Shell Terminal', icon: Terminal },
  { id: 'training', label: 'Training Center', icon: GraduationCap },
  { id: 'wifi', label: 'Wi-Fi Lab', icon: Wifi },
  { id: 'lab', label: 'Cyber Lab', icon: Cpu },
  { id: 'commands', label: 'Command Library', icon: BookOpen },
  { id: 'security', label: 'Cybersecurity', icon: Shield },
  { id: 'network', label: 'Network Hologram', icon: Network },
  { id: 'files', label: 'Secret Files', icon: FileLock2 },
  { id: 'matrix', label: 'Matrix 2.0', icon: Sparkles },
  { id: 'settings', label: 'Settings & About', icon: Settings },
];

const INITIAL_TELEMETRY: TelemetryPoint[] = Array.from({ length: 24 }, (_, i) => ({
  cpu: 24 + Math.sin(i * 0.45) * 9 + Math.random() * 6,
  ram: 44 + Math.cos(i * 0.3) * 5 + Math.random() * 3,
  rx: 120 + Math.sin(i * 0.55) * 48 + Math.random() * 24,
  tx: 52 + Math.cos(i * 0.4) * 18 + Math.random() * 10,
}));

export default function App() {
  const initialPrefs = useMemo(() => loadPrefs(), []);

  // Loading screen plays on every open/refresh
  const [showBoot, setShowBoot] = useState(true);
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Preferences
  const [theme, setTheme] = useState<ThemeId>(initialPrefs.theme);
  const [colorMode, setColorMode] = useState<ColorMode>(initialPrefs.colorMode);
  const [animationLevel, setAnimationLevel] = useState<AnimationLevel>(initialPrefs.animationLevel);
  const [soundEnabled, setSoundEnabled] = useState(false); // Default OFF
  const [bgMatrixEnabled, setBgMatrixEnabled] = useState(initialPrefs.bgMatrixEnabled);
  const [scanlinesEnabled, setScanlinesEnabled] = useState(initialPrefs.scanlinesEnabled);
  const [customCursorEnabled, setCustomCursorEnabled] = useState(
    initialPrefs.customCursorEnabled
  );
  const [reviewedIds, setReviewedIds] = useState<string[]>(initialPrefs.reviewedIds);
  const [progress, setProgress] = useState<LearnerProgress>(() =>
    loadProgress(initialPrefs.quizScores)
  );
  const quizScores = progress.quizScores;

  // Bridges between AI Tutor / Academy / Labs and Terminal
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const [pendingTerminalCommand, setPendingTerminalCommand] =
    useState<PendingTerminalCommand | null>(null);

  // Matrix 2.0 Full-Screen State
  const [matrixFullscreen, setMatrixFullscreen] = useState(false);
  const [matrixPaused, setMatrixPaused] = useState(false);
  const [matrixSpeed, setMatrixSpeed] = useState(1.15);
  const [matrixDensity, setMatrixDensity] = useState(1.0);
  const [matrixPaletteMode, setMatrixPaletteMode] = useState<MatrixPaletteMode>('dual');
  const [matrixCharMode, setMatrixCharMode] = useState<MatrixCharMode>('mixed');

  // Fullscreen browser state
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Live telemetry & clock
  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>(INITIAL_TELEMETRY);
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const [now, setNow] = useState(() => new Date());

  // Security & threats state
  const [controls, setControls] = useState<SecurityControlsState>({
    firewall: true,
    encryption: true,
    ids: true,
    zeroTrust: true,
  });
  const [threats, setThreats] = useState<ThreatEvent[]>(INITIAL_THREATS);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);

  // Notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const notify = useCallback(
    (title: string, message: string, kind: ToastItem['kind'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, kind }]);
      const timer = window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        toastTimersRef.current.delete(id);
      }, 4200);
      toastTimersRef.current.set(id, timer);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerSound = useCallback(
    (kind: 'click' | 'key' | 'success' | 'alert' | 'scan' | 'unlock') => {
      playCyberSound(kind, soundEnabled);
    },
    [soundEnabled]
  );

  // Sync theme, dark/light class, and animation level onto documentElement
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-motion', animationLevel);
    if (colorMode === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme, colorMode, animationLevel]);

  // Persist preferences
  useEffect(() => {
    try {
      const payload: SavedPrefs = {
        theme,
        colorMode,
        animationLevel,
        bgMatrixEnabled,
        scanlinesEnabled,
        customCursorEnabled,
        reviewedIds,
        quizScores,
      };
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    theme,
    colorMode,
    animationLevel,
    bgMatrixEnabled,
    scanlinesEnabled,
    customCursorEnabled,
    reviewedIds,
    quizScores,
  ]);

  // Persist learner progress (XP, modules, lab challenges, achievements, quiz scores)
  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  // Live digital clock + uptime
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
      setUptimeSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Simulated telemetry loop
  useEffect(() => {
    const id = window.setInterval(() => {
      setTelemetry((prev) => {
        const last = prev[prev.length - 1] ?? INITIAL_TELEMETRY[0];
        const next: TelemetryPoint = {
          cpu: Math.min(92, Math.max(8, last.cpu + (Math.random() - 0.48) * 14)),
          ram: Math.min(86, Math.max(28, last.ram + (Math.random() - 0.5) * 4)),
          rx: Math.min(295, Math.max(45, last.rx + (Math.random() - 0.5) * 46)),
          tx: Math.min(180, Math.max(18, last.tx + (Math.random() - 0.5) * 26)),
        };
        return [...prev.slice(1), next];
      });
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!showBoot) {
          setPaletteOpen((open) => !open);
          triggerSound('click');
        }
      } else if (e.key === 'Escape' && matrixFullscreen) {
        setMatrixFullscreen(false);
        triggerSound('click');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showBoot, matrixFullscreen, triggerSound]);

  // Listen to browser fullscreen changes
  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const securityScore = useMemo(() => {
    const base =
      (controls.firewall ? 25 : 0) +
      (controls.encryption ? 25 : 0) +
      (controls.ids ? 22 : 0) +
      (controls.zeroTrust ? 20 : 0) +
      8;
    const openWarnings = threats.filter((t) => !t.resolved).length;
    return Math.max(12, Math.min(100, base - openWarnings * 4));
  }, [controls, threats]);

  const handleNavigate = useCallback(
    (module: ModuleId) => {
      triggerSound('click');
      if (module === 'matrix') {
        setMatrixFullscreen(true);
        setMobileMenuOpen(false);
        return;
      }
      setActiveModule(module);
      setMobileMenuOpen(false);
    },
    [triggerSound]
  );

  const handleAskAi = useCallback(
    (prompt: string) => {
      triggerSound('click');
      setPendingAiPrompt(prompt);
      setActiveModule('assistant');
    },
    [triggerSound]
  );

  const handlePracticeCommand = useCallback(
    (shell: ShellType, command: string, explanation?: string) => {
      triggerSound('click');
      setPendingTerminalCommand({ shell, command, explanation, autoRun: false });
      setActiveModule('terminal');
    },
    [triggerSound]
  );

  const handleSendPlanToTerminal = useCallback(
    (plan: GeneratedCommandPlan) => {
      triggerSound('click');
      setPendingTerminalCommand({
        shell: plan.shell,
        command: plan.command,
        explanation: plan.taskExplanation,
        autoRun: false,
        plan,
      });
      setActiveModule('terminal');
    },
    [triggerSound]
  );

  const handleToggleFullscreen = useCallback(() => {
    triggerSound('click');
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        notify('Fullscreen Unavailable', 'Your browser declined fullscreen mode.', 'warning');
      });
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, [triggerSound, notify]);

  const handleChangeTheme = useCallback(
    (next: ThemeId) => {
      setTheme(next);
      triggerSound('click');
      const label =
        next === 'matrix' ? 'Matrix Green' : next === 'cyan' ? 'Arctic Cyan' : 'Phantom Violet';
      notify('Accent Updated', `Active neon palette set to ${label}.`, 'success');
    },
    [triggerSound, notify]
  );

  const handleToggleColorMode = useCallback(() => {
    setColorMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      triggerSound('click');
      notify('Appearance Updated', `Switched to ${next === 'dark' ? 'Dark' : 'Light'} Mode.`, 'info');
      return next;
    });
  }, [triggerSound, notify]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playCyberSound('success', true);
      notify('Audio Feedback', next ? 'UI sound effects enabled.' : 'UI sound effects muted.', 'info');
      return next;
    });
  }, [notify]);

  const handleToggleControl = useCallback(
    (key: keyof SecurityControlsState) => {
      setControls((prev) => {
        const nextVal = !prev[key];
        triggerSound(nextVal ? 'success' : 'alert');
        const names: Record<keyof SecurityControlsState, string> = {
          firewall: 'Firewall Shield',
          encryption: 'Encryption Layer',
          ids: 'Threat Detection',
          zeroTrust: 'Zero-Trust Gate',
        };
        notify(
          names[key],
          nextVal ? 'Simulated defense module enabled.' : 'Simulated defense module paused.',
          nextVal ? 'success' : 'warning'
        );
        return { ...prev, [key]: nextVal };
      });
    },
    [triggerSound, notify]
  );

  const handleSimulateThreat = useCallback(() => {
    const sample =
      SIMULATED_THREAT_POOL[Math.floor(Math.random() * SIMULATED_THREAT_POOL.length)];
    const evt: ThreatEvent = {
      ...sample,
      id: `EVT-${Math.floor(1100 + Math.random() * 8800)}`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      resolved: sample.severity === 'info' || sample.severity === 'blocked',
    };
    setThreats((prev) => [evt, ...prev].slice(0, 14));
    triggerSound(evt.severity === 'warning' ? 'alert' : 'scan');
    notify(
      'Simulated Event Logged',
      `${evt.category} on ${evt.targetNode}.`,
      evt.severity === 'warning' ? 'warning' : 'info'
    );
  }, [triggerSound, notify]);

  const handleResolveThreat = useCallback(
    (id: string) => {
      setThreats((prev) => prev.map((t) => (t.id === id ? { ...t, resolved: true } : t)));
      triggerSound('success');
      notify('Notice Resolved', 'Simulated event marked as reviewed and cleared.', 'success');
    },
    [triggerSound, notify]
  );

  const handleResolveAll = useCallback(() => {
    setThreats((prev) => prev.map((t) => ({ ...t, resolved: true })));
    triggerSound('success');
    notify('All Notices Cleared', 'All open simulated advisories have been resolved.', 'success');
  }, [triggerSound, notify]);

  const handleMarkReviewed = useCallback((id: string) => {
    setReviewedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const updateProgressWithAchievements = useCallback(
    (updater: (prev: LearnerProgress) => LearnerProgress) => {
      setProgress((prev) => {
        const nextBase = updater(prev);
        const { newlyUnlocked, bonusXp } = evaluateNewAchievements(nextBase);
        if (newlyUnlocked.length > 0) {
          window.setTimeout(() => {
            newlyUnlocked.forEach((ach) => {
              notify('Achievement Unlocked', `${ach.title} (+${ach.xpBonus} XP)`, 'success');
            });
            playCyberSound('unlock', soundEnabled);
          }, 80);
          return {
            ...nextBase,
            xp: nextBase.xp + bonusXp,
            unlockedAchievements: [
              ...nextBase.unlockedAchievements,
              ...newlyUnlocked.map((a) => a.id),
            ],
          };
        }
        return nextBase;
      });
    },
    [notify, soundEnabled]
  );

  const handleSaveQuizScore = useCallback(
    (moduleId: string, score: number) => {
      updateProgressWithAchievements((prev) => {
        const prevBest = prev.quizScores[moduleId] ?? 0;
        const gained = score > prevBest ? (score - prevBest) * 15 : 0;
        return {
          ...prev,
          xp: prev.xp + gained,
          quizScores: {
            ...prev.quizScores,
            [moduleId]: Math.max(prevBest, score),
          },
        };
      });
    },
    [updateProgressWithAchievements]
  );

  const handleCompleteModule = useCallback(
    (id: string, xpReward: number) => {
      if (progress.completedModuleIds.includes(id)) return;
      updateProgressWithAchievements((prev) => {
        if (prev.completedModuleIds.includes(id)) return prev;
        return {
          ...prev,
          xp: prev.xp + xpReward,
          completedModuleIds: [...prev.completedModuleIds, id],
        };
      });
      notify('Module Completed', `Earned +${xpReward} XP toward your next Cyber Rank.`, 'success');
    },
    [progress.completedModuleIds, updateProgressWithAchievements, notify]
  );

  const handleCompleteChallenge = useCallback(
    (id: string, xpReward: number) => {
      if (progress.completedChallengeIds.includes(id)) return;
      updateProgressWithAchievements((prev) => {
        if (prev.completedChallengeIds.includes(id)) return prev;
        return {
          ...prev,
          xp: prev.xp + xpReward,
          completedChallengeIds: [...prev.completedChallengeIds, id],
        };
      });
      notify('Lab Challenge Solved', `Earned +${xpReward} XP in the Virtual Cyber Lab.`, 'success');
    },
    [progress.completedChallengeIds, updateProgressWithAchievements, notify]
  );

  const handleHardenWifi = useCallback(
    (apId: string) => {
      if (progress.hardenedWifiIds.includes(apId)) return;
      updateProgressWithAchievements((prev) => {
        if (prev.hardenedWifiIds.includes(apId)) return prev;
        return {
          ...prev,
          xp: prev.xp + 50,
          hardenedWifiIds: [...prev.hardenedWifiIds, apId],
        };
      });
      triggerSound('success');
      notify('Access Point Hardened', 'Simulated AP upgraded to WPA3-SAE (+50 XP).', 'success');
    },
    [progress.hardenedWifiIds, updateProgressWithAchievements, triggerSound, notify]
  );

  const handleCommandExecuted = useCallback(
    (_command: string, _shell: ShellType, _outputText: string) => {
      updateProgressWithAchievements((prev) => ({
        ...prev,
        executedCommands: prev.executedCommands + 1,
        xp: prev.xp + 5,
      }));
    },
    [updateProgressWithAchievements]
  );

  const handleResetPrefs = useCallback(() => {
    setTheme('matrix');
    setColorMode('dark');
    setAnimationLevel('full');
    setBgMatrixEnabled(true);
    setScanlinesEnabled(false);
    setCustomCursorEnabled(false);
    setReviewedIds([]);
    setProgress(DEFAULT_PROGRESS);
    setSoundEnabled(false);
    try {
      window.localStorage.removeItem(PREFS_KEY);
      window.localStorage.removeItem(PROGRESS_KEY);
    } catch {
      // Ignore
    }
    notify('Preferences Reset', 'All visual preferences and local progress restored.', 'info');
  }, [notify]);

  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);

  const studentContextSummary = useMemo(
    () =>
      `Level ${levelInfo.level} (${levelInfo.title}), ${progress.xp} XP, ${progress.completedModuleIds.length}/${LEARNING_MODULES.length} modules completed, ${progress.completedChallengeIds.length} lab challenges solved, ${progress.executedCommands} commands practiced.`,
    [levelInfo, progress]
  );

  const currentModuleTitle =
    NAV_ITEMS.find((i) => i.id === activeModule)?.label || 'System Monitor';

  const bgRainActive =
    !showBoot &&
    !matrixFullscreen &&
    bgMatrixEnabled &&
    colorMode === 'dark' &&
    animationLevel !== 'minimal';

  return (
    <div className="relative min-h-screen bg-[var(--bg-void)] text-[var(--text-primary)]">
      {/* Subtle Grid Texture */}
      <div className="cyber-grid-bg pointer-events-none fixed inset-0 z-0 opacity-75" />

      {/* Ambient Background Matrix Rain */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <MatrixCanvas
          theme={theme}
          active={bgRainActive}
          opacity={animationLevel === 'balanced' ? 0.08 : 0.14}
          density={0.85}
          speed={animationLevel === 'balanced' ? 0.55 : 0.78}
        />
      </div>

      {/* Optional CRT Scanline Texture */}
      {scanlinesEnabled && colorMode === 'dark' && (
        <div className="crt-scanlines pointer-events-none fixed inset-0 z-30 opacity-30" />
      )}

      {/* Optional Custom Reticle Cursor */}
      <CustomCursor enabled={customCursorEnabled} />

      {/* Cinematic Loading Screen */}
      {showBoot && (
        <LoadingScreen
          theme={theme}
          onPlaySound={triggerSound}
          onEnter={() => {
            setShowBoot(false);
            notify('Access Granted', 'Welcome to CYBER NEXUS 3.0 Learning Platform.', 'success');
          }}
        />
      )}

      {/* Matrix 2.0 Full-Screen Mode */}
      {matrixFullscreen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#020509]">
          <MatrixCanvas
            theme={theme}
            active={true}
            fullScreen={true}
            paused={matrixPaused}
            speed={matrixSpeed}
            density={matrixDensity}
            paletteMode={matrixPaletteMode}
            charMode={matrixCharMode}
            opacity={1}
          />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div>
              <h2
                data-text="MATRIX 2.0"
                className="glitch-text glitch-active font-display text-2xl font-bold tracking-[0.2em] text-[#00ff88] sm:text-3xl"
                style={{ textShadow: '0 0 24px rgba(0,255,136,0.45)' }}
              >
                MATRIX 2.0
              </h2>
              <p className="font-mono-cyber text-xs text-[#9ed9d1]">
                Neon green &amp; cyan digital rain · Press Esc to exit
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMatrixPaused((p) => !p)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/25 bg-black/75 px-4 py-2 font-mono-cyber text-xs font-semibold text-[#e6f6fb] backdrop-blur-md transition-colors hover:border-[#00e5ff] hover:text-[#00e5ff] whitespace-nowrap"
              >
                {matrixPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                <span>{matrixPaused ? 'Resume' : 'Pause'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMatrixFullscreen(false);
                  triggerSound('click');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#00ff88]/50 bg-black/75 px-5 py-2 font-mono-cyber text-xs font-semibold text-[#00ff88] backdrop-blur-md transition-colors hover:bg-[#00ff88] hover:text-[#030a07] whitespace-nowrap"
              >
                <X className="h-4 w-4" />
                <span>Exit Matrix</span>
              </button>
            </div>
          </div>

          <div className="relative z-10 mx-auto mb-6 flex w-[calc(100%-2.5rem)] max-w-3xl flex-wrap items-center justify-center gap-5 rounded-xl border border-[#00e5ff]/35 bg-black/80 px-6 py-4 backdrop-blur-md">
            <label className="flex items-center gap-2.5 font-mono-cyber text-xs text-[#cbd5e1]">
              <span>Speed</span>
              <input
                type="range"
                min={0.4}
                max={2.6}
                step={0.1}
                value={matrixSpeed}
                onChange={(e) => setMatrixSpeed(Number(e.target.value))}
                className="w-24 accent-[#00ff88]"
              />
              <span className="w-8 text-[#00ff88]">{matrixSpeed.toFixed(1)}x</span>
            </label>

            <label className="flex items-center gap-2.5 font-mono-cyber text-xs text-[#cbd5e1]">
              <span>Density</span>
              <input
                type="range"
                min={0.5}
                max={1.6}
                step={0.1}
                value={matrixDensity}
                onChange={(e) => setMatrixDensity(Number(e.target.value))}
                className="w-24 accent-[#00e5ff]"
              />
            </label>

            <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
              {(
                [
                  { id: 'dual', label: 'Green+Cyan' },
                  { id: 'matrix', label: 'Green' },
                  { id: 'cyan', label: 'Cyan' },
                  { id: 'phantom', label: 'Violet' },
                ] as { id: MatrixPaletteMode; label: string }[]
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setMatrixPaletteMode(p.id)}
                  className={`rounded-md px-2.5 py-1 font-mono-cyber text-[11px] transition-colors whitespace-nowrap ${
                    matrixPaletteMode === p.id
                      ? 'bg-[#00e5ff] font-semibold text-[#02060d]'
                      : 'text-[#cbd5e1] hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
              {(
                [
                  { id: 'mixed', label: 'Mix' },
                  { id: 'binary', label: '0/1' },
                  { id: 'hex', label: 'Hex' },
                ] as { id: MatrixCharMode; label: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setMatrixCharMode(c.id)}
                  className={`rounded-md px-2.5 py-1 font-mono-cyber text-[11px] transition-colors whitespace-nowrap ${
                    matrixCharMode === c.id
                      ? 'bg-[#00ff88] font-semibold text-[#02060d]'
                      : 'text-[#cbd5e1] hover:text-white'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main App Shell */}
      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 flex-col border-r border-[var(--border-subtle)] backdrop-blur-xl transition-[width] duration-200 lg:flex ${
            sidebarCollapsed ? 'w-[76px]' : 'w-[258px]'
          }`}
          style={{ backgroundColor: 'var(--bg-sidebar)' }}
        >
          <div className="flex h-16 items-center justify-between border-b border-[var(--divider-subtle)] px-4">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="flex min-w-0 items-center gap-3 text-left"
            >
              <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" aria-hidden="true">
                <polygon
                  points="20,2 37,11 37,29 20,38 3,29 3,11"
                  fill="var(--accent-dim)"
                  stroke="var(--accent)"
                  strokeWidth="2"
                />
                <path
                  d="M13 26 V14 L27 26 V14"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {!sidebarCollapsed && (
                <span className="font-display truncate text-base font-bold tracking-[0.14em] text-[var(--text-primary)] whitespace-nowrap">
                  CYBER NEXUS
                </span>
              )}
            </button>
            {!sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                aria-label="Collapse sidebar"
                className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )}
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Primary modules">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeModule && item.id !== 'matrix';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--accent-dim)] text-[var(--accent)] ring-1 ring-[var(--border-strong)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                  } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-[var(--divider-subtle)] p-3">
            {sidebarCollapsed ? (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                aria-label="Expand sidebar"
                className="flex min-h-[40px] w-full items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            ) : (
              <div className="space-y-3">
                {/* Compact Learner Rank Bar */}
                <button
                  type="button"
                  onClick={() => handleNavigate('lab')}
                  className="w-full rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] p-2.5 text-left transition-colors hover:border-[var(--border-strong)]"
                >
                  <div className="flex items-center justify-between font-mono-cyber text-[10px]">
                    <span className="font-semibold text-[var(--accent)]">
                      LVL {levelInfo.level} · {levelInfo.title}
                    </span>
                    <span className="text-[var(--text-muted)]">{progress.xp} XP</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-hover)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                      style={{ width: `${levelInfo.progressPct}%` }}
                    />
                  </div>
                </button>

                <div className="flex items-center justify-between px-1 font-mono-cyber text-[11px] text-[var(--text-muted)]">
                  <span>Accent</span>
                  <div className="flex items-center gap-1.5">
                    {(['matrix', 'cyan', 'phantom'] as ThemeId[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleChangeTheme(t)}
                        aria-label={`Switch theme to ${t}`}
                        className={`h-4 w-4 rounded-full border transition-transform ${
                          theme === t
                            ? 'scale-110 border-[var(--text-primary)]'
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                        style={{
                          backgroundColor:
                            t === 'matrix' ? '#00ff88' : t === 'cyan' ? '#00e5ff' : '#b366ff',
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="px-1 font-mono-cyber text-[10px] text-[var(--text-muted)]">
                  Version 3.0 · Safe Educational Lab
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[var(--border-strong)] bg-[var(--bg-panel-solid)] p-4">
              <div className="flex items-center justify-between border-b border-[var(--divider-subtle)] pb-4">
                <span className="font-display text-lg font-bold tracking-[0.14em] text-[var(--accent)]">
                  CYBER NEXUS 3.0
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === activeModule && item.id !== 'matrix';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[var(--accent-dim)] text-[var(--accent)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Right Content Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header
            className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-4 backdrop-blur-xl sm:px-6 lg:px-8"
            style={{ backgroundColor: 'var(--bg-topbar)' }}
          >
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--divider-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0 truncate font-mono-cyber text-xs text-[var(--text-muted)] sm:text-sm">
                <span className="hidden sm:inline">CYBER NEXUS 3.0</span>
                <span className="mx-2 hidden opacity-40 sm:inline">/</span>
                <span className="font-semibold text-[var(--text-primary)]">{currentModuleTitle}</span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden font-mono-cyber text-xs text-[var(--accent)] md:block">
                {now.toLocaleTimeString('en-US', { hour12: false })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setPaletteOpen(true);
                  triggerSound('click');
                }}
                aria-label="Open command palette"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-3 font-mono-cyber text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden rounded border border-[var(--divider-subtle)] px-1 text-[10px] text-[var(--text-muted)] md:inline">
                  Ctrl+K
                </kbd>
              </button>

              <button
                type="button"
                onClick={handleToggleColorMode}
                title={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent)]"
              >
                {colorMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMatrixFullscreen(true);
                  triggerSound('click');
                }}
                title="Launch Matrix 2.0"
                aria-label="Launch Matrix 2.0"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--accent)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--accent-dim)]"
              >
                <Sparkles className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleSound}
                title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                  soundEnabled
                    ? 'border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--accent)]'
                    : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:inline-flex"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
            </div>
          </header>

          {/* Active Module Viewport */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {activeModule === 'overview' && (
              <SystemMonitor
                telemetry={telemetry}
                uptimeSeconds={uptimeSeconds}
                now={now}
                securityScore={securityScore}
                controls={controls}
                threats={threats}
                onNavigate={handleNavigate}
                onTriggerMatrix={() => {
                  triggerSound('click');
                  setMatrixFullscreen(true);
                }}
                onOpenCommandPalette={() => {
                  triggerSound('click');
                  setPaletteOpen(true);
                }}
              />
            )}

            {activeModule === 'assistant' && (
              <CyberAssistant
                pendingPrompt={pendingAiPrompt}
                onConsumePendingPrompt={() => setPendingAiPrompt(null)}
                studentContextSummary={studentContextSummary}
                onSendCommandToTerminal={handleSendPlanToTerminal}
                onPlaySound={triggerSound}
              />
            )}

            {activeModule === 'terminal' && (
              <TerminalModule
                theme={theme}
                uptimeSeconds={uptimeSeconds}
                securityScore={securityScore}
                controls={controls}
                pendingCommand={pendingTerminalCommand}
                onConsumePendingCommand={() => setPendingTerminalCommand(null)}
                onCommandExecuted={handleCommandExecuted}
                onToggleMatrix={() => setMatrixFullscreen((v) => !v)}
                onChangeTheme={handleChangeTheme}
                onNavigate={handleNavigate}
                onAskAi={handleAskAi}
                onExitToBoot={() => setShowBoot(true)}
                onPlaySound={triggerSound}
                onNotify={notify}
              />
            )}

            {activeModule === 'training' && (
              <TrainingCenter
                completedModuleIds={progress.completedModuleIds}
                onCompleteModule={handleCompleteModule}
                quizScores={quizScores}
                onSaveQuizScore={handleSaveQuizScore}
                onPracticeCommand={handlePracticeCommand}
                onAskAi={handleAskAi}
                onPlaySound={triggerSound}
                onNotify={notify}
              />
            )}

            {activeModule === 'wifi' && (
              <WifiLab
                hardenedWifiIds={progress.hardenedWifiIds}
                onHardenWifi={handleHardenWifi}
                bestQuizScore={quizScores.wifi ?? 0}
                onSaveWifiQuizScore={(score) => handleSaveQuizScore('wifi', score)}
                onPracticeCommand={handlePracticeCommand}
                onPlaySound={triggerSound}
                onNotify={notify}
              />
            )}

            {activeModule === 'lab' && (
              <CyberLab
                progress={progress}
                onCompleteChallenge={handleCompleteChallenge}
                onLaunchInTerminal={handlePracticeCommand}
                onPlaySound={triggerSound}
              />
            )}

            {activeModule === 'commands' && (
              <CommandLibrary
                onPracticeCommand={handlePracticeCommand}
                onAskAi={handleAskAi}
                onPlaySound={triggerSound}
              />
            )}

            {activeModule === 'security' && (
              <SecurityDashboard
                securityScore={securityScore}
                controls={controls}
                onToggleControl={handleToggleControl}
                threats={threats}
                onSimulateThreat={handleSimulateThreat}
                onResolveThreat={handleResolveThreat}
                onResolveAll={handleResolveAll}
              />
            )}

            {activeModule === 'network' && (
              <NetworkMap
                theme={theme}
                onPlaySound={triggerSound}
                onNotify={notify}
              />
            )}

            {activeModule === 'files' && (
              <SecretFiles
                reviewedIds={reviewedIds}
                onMarkReviewed={handleMarkReviewed}
                activeFileId={activeFileId}
                onSelectFile={setActiveFileId}
                onPlaySound={triggerSound}
              />
            )}

            {activeModule === 'settings' && (
              <SettingsAbout
                colorMode={colorMode}
                onChangeColorMode={setColorMode}
                theme={theme}
                onChangeTheme={handleChangeTheme}
                animationLevel={animationLevel}
                onChangeAnimationLevel={setAnimationLevel}
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
                bgMatrixEnabled={bgMatrixEnabled}
                onToggleBgMatrix={() => setBgMatrixEnabled((v) => !v)}
                scanlinesEnabled={scanlinesEnabled}
                onToggleScanlines={() => setScanlinesEnabled((v) => !v)}
                customCursorEnabled={customCursorEnabled}
                onToggleCustomCursor={() => setCustomCursorEnabled((v) => !v)}
                isFullscreen={isFullscreen}
                onToggleFullscreen={handleToggleFullscreen}
                onReplayBoot={() => setShowBoot(true)}
                onResetPrefs={handleResetPrefs}
              />
            )}
          </main>
        </div>
      </div>

      {/* Ctrl+K Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        soundEnabled={soundEnabled}
        colorMode={colorMode}
        onNavigate={handleNavigate}
        onOpenFile={(id) => {
          setActiveModule('files');
          setActiveFileId(id);
        }}
        onToggleMatrix={() => setMatrixFullscreen((v) => !v)}
        onToggleSound={handleToggleSound}
        onToggleColorMode={handleToggleColorMode}
        onToggleFullscreen={handleToggleFullscreen}
        onChangeTheme={handleChangeTheme}
        onReplayBoot={() => setShowBoot(true)}
      />

      {/* Animated Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
