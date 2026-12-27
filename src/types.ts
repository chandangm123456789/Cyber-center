export type ThemeId = 'matrix' | 'cyan' | 'phantom';
export type ColorMode = 'dark' | 'light';
export type AnimationLevel = 'full' | 'balanced' | 'minimal';
export type MatrixPaletteMode = 'dual' | 'matrix' | 'cyan' | 'phantom';
export type MatrixCharMode = 'mixed' | 'binary' | 'hex';
export type ShellType = 'cmd' | 'bash' | 'powershell';

export type ModuleId =
  | 'overview'
  | 'assistant'
  | 'terminal'
  | 'training'
  | 'wifi'
  | 'lab'
  | 'commands'
  | 'security'
  | 'network'
  | 'files'
  | 'matrix'
  | 'settings';

export type ThreatSeverity = 'blocked' | 'mitigated' | 'warning' | 'info';

export interface ThreatEvent {
  id: string;
  timestamp: string;
  sourceLabel: string;
  category: string;
  targetNode: string;
  action: string;
  severity: ThreatSeverity;
  resolved: boolean;
}

export interface SecretFile {
  id: string;
  codeName: string;
  title: string;
  classification: string;
  sector: string;
  updated: string;
  integrityHash: string;
  summary: string;
  accent: 'primary' | 'secondary' | 'tertiary';
  objectives: string[];
  sections: {
    heading: string;
    body: string;
  }[];
  specs: {
    label: string;
    value: string;
  }[];
}

export interface NetworkNode {
  id: string;
  label: string;
  role: string;
  x: number;
  y: number;
  x3: number;
  y3: number;
  z3: number;
  status: 'protected' | 'monitoring' | 'elevated';
  latencyMs: number;
  throughputMbps: number;
  integrity: number;
}

export interface NetworkLink {
  from: string;
  to: string;
  encrypted: boolean;
}

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  kind: 'success' | 'info' | 'warning' | 'alert';
}

export interface SecurityControlsState {
  firewall: boolean;
  encryption: boolean;
  ids: boolean;
  zeroTrust: boolean;
}

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  description: string;
  primaryHex: string;
  secondaryHex: string;
  bgHex: string;
}

export const THEME_OPTIONS: ThemeMeta[] = [
  {
    id: 'matrix',
    name: 'Matrix Green',
    description: 'Classic phosphor emerald with cyan telemetry',
    primaryHex: '#00ff88',
    secondaryHex: '#00d9ff',
    bgHex: '#03060a',
  },
  {
    id: 'cyan',
    name: 'Arctic Cyan',
    description: 'Crisp deep-navy interface with electric blue glow',
    primaryHex: '#00e5ff',
    secondaryHex: '#00ff9d',
    bgHex: '#02060d',
  },
  {
    id: 'phantom',
    name: 'Phantom Violet',
    description: 'Obsidian command grid with ultraviolet neon',
    primaryHex: '#b366ff',
    secondaryHex: '#00e5ff',
    bgHex: '#05030d',
  },
];

export type TerminalThemeId = 'phosphor' | 'cyan' | 'amber' | 'violet' | 'blueprint';

export interface TerminalThemeMeta {
  id: TerminalThemeId;
  name: string;
  bg: string;
  headerBg: string;
  inputBg: string;
  accent: string;
  text: string;
  muted: string;
  prompt: string;
}

export const TERMINAL_THEMES: TerminalThemeMeta[] = [
  {
    id: 'phosphor',
    name: 'Phosphor Green',
    bg: '#020608',
    headerBg: '#060e14',
    inputBg: '#030a0f',
    accent: '#00ff88',
    text: '#c8eadb',
    muted: '#6c8f80',
    prompt: '#00ff88',
  },
  {
    id: 'cyan',
    name: 'Cyber Cyan',
    bg: '#020812',
    headerBg: '#061224',
    inputBg: '#040c1a',
    accent: '#00e5ff',
    text: '#cbe9f5',
    muted: '#6d93a8',
    prompt: '#00e5ff',
  },
  {
    id: 'amber',
    name: 'Retro Amber',
    bg: '#0c0802',
    headerBg: '#171005',
    inputBg: '#110b03',
    accent: '#ffb84d',
    text: '#f5dfc0',
    muted: '#9e825a',
    prompt: '#ffb84d',
  },
  {
    id: 'violet',
    name: 'Phantom Violet',
    bg: '#070411',
    headerBg: '#110924',
    inputBg: '#0c061b',
    accent: '#c084fc',
    text: '#eadcff',
    muted: '#8f79b0',
    prompt: '#c084fc',
  },
  {
    id: 'blueprint',
    name: 'Light Blueprint',
    bg: '#f2f7fa',
    headerBg: '#e2edf4',
    inputBg: '#e9f2f7',
    accent: '#0369a1',
    text: '#0f273b',
    muted: '#537188',
    prompt: '#047857',
  },
];

export type AssistantMode = 'tutor' | 'exercise' | 'path' | 'analyst' | 'commands';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
}

export interface GeneratedCommandPlan {
  shell: ShellType;
  command: string;
  taskExplanation: string;
  parts: { token: string; explanation: string }[];
  expectedOutputNote: string;
  hint: string;
  safetyNote: string;
}

export interface LearningModule {
  id: string;
  order: number;
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  xpReward: number;
  summary: string;
  lessons: {
    heading: string;
    body: string;
  }[];
  practiceCommand: {
    shell: ShellType;
    command: string;
    explanation: string;
  };
  takeaways: string[];
}

export type CommandCategory =
  | 'Basic CMD'
  | 'Windows Networking'
  | 'Linux Commands'
  | 'System Admin'
  | 'Wi-Fi Configuration'
  | 'Cybersecurity Education';

export interface CommandEntry {
  id: string;
  command: string;
  shell: ShellType;
  category: CommandCategory;
  summary: string;
  example: string;
  parts: { token: string; desc: string }[];
  safeNote: string;
}

export interface SimulatedWifiNetwork {
  id: string;
  ssid: string;
  bssid: string;
  band: '2.4 GHz' | '5 GHz' | '6 GHz';
  channel: number;
  signalPct: number;
  security: 'Open' | 'WEP' | 'WPA2-TKIP' | 'WPA2-AES' | 'WPA3-SAE';
  auth: 'None' | 'Shared Key' | 'PSK' | 'SAE' | '802.1X';
  wpsEnabled: boolean;
  riskLevel: 'critical' | 'moderate' | 'low';
  notes: string;
  fixes: string[];
}

export interface LabChallenge {
  id: string;
  title: string;
  environment: 'Windows VM' | 'Linux VM' | 'Network' | 'Web App';
  difficulty: 'Beginner' | 'Intermediate';
  xpReward: number;
  objective: string;
  hint: string;
  shell: ShellType;
  suggestedCommand: string;
  answerCheck: string; // educational keyword to confirm understanding
  explanation: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
}

export interface LearnerProgress {
  xp: number;
  completedModuleIds: string[];
  completedChallengeIds: string[];
  executedCommands: number;
  quizScores: Record<string, number>;
  hardenedWifiIds: string[];
  unlockedAchievements: string[];
}
