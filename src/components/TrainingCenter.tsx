import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  MailWarning,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { LEARNING_MODULES } from '../data/learningData';
import type { LearningModule, ShellType } from '../types';

interface TrainingCenterProps {
  completedModuleIds: string[];
  onCompleteModule: (id: string, xp: number) => void;
  quizScores: Record<string, number>;
  onSaveQuizScore: (moduleId: string, score: number) => void;
  onPracticeCommand: (shell: ShellType, command: string, explanation: string) => void;
  onAskAi: (prompt: string) => void;
  onPlaySound: (kind: 'click' | 'success' | 'alert') => void;
  onNotify: (title: string, message: string, kind?: 'success' | 'info') => void;
}

type TrainingTab = 'modules' | 'passwords' | 'phishing' | 'privacy' | 'quiz';
type LevelFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

interface PhishingSample {
  id: string;
  sender: string;
  subject: string;
  snippet: string;
  urlShown: string;
  verdict: 'phishing' | 'safe';
  clues: string[];
}

const PHISHING_SAMPLES: PhishingSample[] = [
  {
    id: 'phish-1',
    sender: 'security-alert@paypaI-verify-now.example',
    subject: 'URGENT: Account suspended in 2 hours!!',
    snippet:
      'Dear valued user, we detected unusual activity. Click immediately below to confirm your password or lose access forever.',
    urlShown: 'http://paypaI-login-check.example/reset',
    verdict: 'phishing',
    clues: [
      'Uses urgent fear tactics ("2 hours", "lose access forever").',
      'Look-alike domain replaces lowercase "l" with uppercase "I".',
      'Generic greeting ("Dear valued user") instead of your real name.',
      'Asks you to enter your password via an unencrypted http:// link.',
    ],
  },
  {
    id: 'phish-2',
    sender: 'notifications@school-portal.edu',
    subject: 'Monthly Computer Lab Maintenance Schedule',
    snippet:
      'Hello students, routine updates will run Saturday between 10 PM and midnight. No login or action is required from you.',
    urlShown: 'No external action link included',
    verdict: 'safe',
    clues: [
      'Comes from a consistent institutional domain with no typos.',
      'Informational notice — asks for zero passwords or personal details.',
      'Calm, clear tone with no artificial urgency.',
    ],
  },
  {
    id: 'phish-3',
    sender: 'prize-desk@free-giftcards-claim.example',
    subject: 'You won a $500 tech voucher! Claim now',
    snippet:
      'Congratulations! Your email was randomly selected. Share your phone verification code with our support bot to unlock your reward.',
    urlShown: 'https://claim-voucher-fast.example/code',
    verdict: 'phishing',
    clues: [
      'Too-good-to-be-true surprise prize you never entered.',
      'Asks for a verification code (MFA codes must never be shared).',
      'Unrelated third-party domain name.',
    ],
  },
];

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Which password is generally the hardest to guess?',
    options: [
      'Cyber2026!',
      'qwerty123456',
      'purple-comet-runs-quietly-42',
      'myname_birthday',
    ],
    correctIndex: 2,
    explanation:
      'Long random passphrases dramatically increase entropy and resist automated guessing better than short words with a single symbol.',
  },
  {
    id: 'q2',
    question: 'What is a classic warning sign of a phishing email?',
    options: [
      'It arrives on a weekday morning',
      'Urgent threats demanding you click a link immediately',
      'It contains a clear signature from your teacher',
      'It uses plain text without emojis',
    ],
    correctIndex: 1,
    explanation:
      'Phishing messages push urgency and fear so you act before double-checking the sender address or link destination.',
  },
  {
    id: 'q3',
    question: 'Why should you enable Multi-Factor Authentication (MFA)?',
    options: [
      'It makes your Wi-Fi speed faster',
      'It replaces the need for software updates',
      'It adds a second verification factor if your password leaks',
      'It removes all ads from websites',
    ],
    correctIndex: 2,
    explanation:
      'Even if someone guesses or obtains your password, MFA blocks access without the second factor (like an authenticator app or passkey).',
  },
  {
    id: 'q4',
    question: 'What does the 3-2-1 backup rule recommend?',
    options: [
      '3 passwords, 2 emails, 1 browser',
      '3 copies of data, on 2 different media types, with 1 copy offline/offsite',
      'Changing your password every 3, 2, or 1 days',
      'Deleting files after 3 months',
    ],
    correctIndex: 1,
    explanation:
      'Multiple copies stored separately protect school projects and important files from accidental deletion, theft, or ransomware.',
  },
  {
    id: 'q5',
    question: 'What should you do when an app requests unnecessary permissions (e.g., a calculator asking for contacts)?',
    options: [
      'Approve all permissions quickly',
      'Deny the unnecessary permission following least privilege',
      'Share your device password with the app',
      'Disable your device lock screen',
    ],
    correctIndex: 1,
    explanation:
      'Least privilege means granting each app only the minimal access needed for its actual job.',
  },
];

const PRIVACY_TIPS = [
  {
    id: 'priv-1',
    title: 'Audit App Permissions Quarterly',
    detail: 'Disable microphone, camera, and location access for apps that do not actively need them.',
  },
  {
    id: 'priv-2',
    title: 'Turn On Automatic Security Updates',
    detail: 'Keep your OS, browser, and phone patched so known vulnerabilities stay closed.',
  },
  {
    id: 'priv-3',
    title: 'Use Encrypted Connections (HTTPS)',
    detail: 'Avoid entering sensitive details on unencrypted public forms or unknown open Wi-Fi hotspots.',
  },
  {
    id: 'priv-4',
    title: 'Limit Oversharing on Public Profiles',
    detail: 'Avoid posting pet names, birthdays, school badges, or travel plans that reveal security-question clues.',
  },
  {
    id: 'priv-5',
    title: 'Lock Devices Automatically',
    detail: 'Set a short screen auto-lock timer with a PIN or biometric unlock when away from your desk.',
  },
  {
    id: 'priv-6',
    title: 'Back Up Important Work Offline',
    detail: 'Export critical coding projects or notes to an encrypted drive so you can recover quickly.',
  },
];

function evaluatePassword(pw: string) {
  let score = 0;
  const checks = [
    { label: 'At least 12 characters', ok: pw.length >= 12 },
    { label: 'Uppercase & lowercase letters', ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
    { label: 'Includes numbers', ok: /\d/.test(pw) },
    { label: 'Includes symbols or separators', ok: /[^a-zA-Z0-9]/.test(pw) },
    { label: 'No common easy pattern', ok: pw.length > 0 && !/(password|123456|qwerty|admin)/i.test(pw) },
  ];
  if (pw.length >= 8) score += 20;
  if (pw.length >= 12) score += 20;
  if (pw.length >= 16) score += 15;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 15;
  if (/\d/.test(pw)) score += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) score += 20;
  if (/(password|123456|qwerty|admin)/i.test(pw)) score = Math.max(10, score - 40);

  const clamped = pw.length === 0 ? 0 : Math.min(100, score);
  const label =
    clamped === 0
      ? 'Enter a sample phrase'
      : clamped >= 80
      ? 'Strong'
      : clamped >= 55
      ? 'Moderate'
      : 'Weak';
  const color =
    clamped === 0
      ? 'var(--text-muted)'
      : clamped >= 80
      ? 'var(--accent)'
      : clamped >= 55
      ? 'var(--warning)'
      : 'var(--danger)';

  return { score: clamped, label, color, checks };
}

export function TrainingCenter({
  completedModuleIds,
  onCompleteModule,
  quizScores,
  onSaveQuizScore,
  onPracticeCommand,
  onAskAi,
  onPlaySound,
  onNotify,
}: TrainingCenterProps) {
  const [activeTab, setActiveTab] = useState<TrainingTab>('modules');

  // 14 Modules state
  const [moduleSearch, setModuleSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('All');
  const [selectedModule, setSelectedModule] = useState<LearningModule | null>(null);

  const filteredModules = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    return LEARNING_MODULES.filter((mod) => {
      if (levelFilter !== 'All' && mod.level !== levelFilter) return false;
      if (!q) return true;
      return (
        mod.title.toLowerCase().includes(q) ||
        mod.category.toLowerCase().includes(q) ||
        mod.summary.toLowerCase().includes(q) ||
        mod.practiceCommand.command.toLowerCase().includes(q)
      );
    });
  }, [moduleSearch, levelFilter]);

  // Password lab (100% local in-memory, never leaves browser)
  const [samplePw, setSamplePw] = useState('silver-falcon-orbits-26');
  const [showPw, setShowPw] = useState(true);
  const pwEval = useMemo(() => evaluatePassword(samplePw), [samplePw]);

  // Phishing examples state
  const [phishGuesses, setPhishGuesses] = useState<Record<string, 'phishing' | 'safe'>>({});

  // Privacy checklist
  const [privacyDone, setPrivacyDone] = useState<Record<string, boolean>>({});

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const quizScore = useMemo(() => {
    let correct = 0;
    QUIZ_QUESTIONS.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    return correct;
  }, [answers]);

  const bestScore = quizScores.fundamentals ?? 0;

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    onSaveQuizScore('fundamentals', quizScore);
    onPlaySound(quizScore >= 4 ? 'success' : 'click');
    onNotify(
      'Quiz Completed',
      `You scored ${quizScore} / ${QUIZ_QUESTIONS.length} on Cybersecurity Fundamentals.`,
      quizScore >= 4 ? 'success' : 'info'
    );
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
    onPlaySound('click');
  };

  const modulePct = Math.round((completedModuleIds.length / LEARNING_MODULES.length) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
            CYBER ACADEMY · 14 LEARNING MODULES & LABS
          </p>
          <h1
            data-text="TRAINING CENTER"
            className="glitch-text font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]"
          >
            TRAINING CENTER
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Guided lessons from beginner ethical hacking to forensics and Python, plus hands-on safety labs and quizzes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-solid)] px-3.5 py-2 font-mono-cyber text-xs text-[var(--text-secondary)]">
            <GraduationCap className="h-4 w-4 text-[var(--accent)]" />
            <span>Modules:</span>
            <span className="font-bold text-[var(--accent)]">
              {completedModuleIds.length} / {LEARNING_MODULES.length}
            </span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-solid)] px-3.5 py-2 font-mono-cyber text-xs text-[var(--text-secondary)]">
            <Award className="h-4 w-4 text-[var(--accent-secondary)]" />
            <span>Best Quiz:</span>
            <span className="font-bold text-[var(--accent-secondary)]">
              {bestScore} / {QUIZ_QUESTIONS.length}
            </span>
          </div>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'modules', label: '14 Learning Modules', icon: GraduationCap },
            { id: 'passwords', label: 'Password Safety', icon: KeyRound },
            { id: 'phishing', label: 'Phishing Lab', icon: MailWarning },
            { id: 'privacy', label: 'Digital Privacy', icon: Lock },
            { id: 'quiz', label: 'Interactive Quiz', icon: BookOpen },
          ] as { id: TrainingTab; label: string; icon: typeof KeyRound }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                onPlaySound('click');
              }}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-4 py-2 font-mono-cyber text-xs font-medium transition-all whitespace-nowrap ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border-[var(--divider-subtle)] bg-[var(--bg-panel-solid)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 14 LEARNING MODULES */}
      {activeTab === 'modules' && (
        <section className="space-y-5">
          {/* Progress + Filter Bar */}
          <div className="cyber-panel rounded-2xl p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between font-mono-cyber text-xs">
                  <span className="text-[var(--text-secondary)]">Academy Progress</span>
                  <span className="font-bold text-[var(--accent)]">
                    {completedModuleIds.length} of {LEARNING_MODULES.length} completed ({modulePct}%)
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-hover)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                    style={{ width: `${modulePct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-[210px] flex-1 sm:flex-none">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={moduleSearch}
                    onChange={(e) => setModuleSearch(e.target.value)}
                    placeholder="Filter modules..."
                    className="w-full rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] p-1">
                  {(['All', 'Beginner', 'Intermediate', 'Advanced'] as LevelFilter[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setLevelFilter(lvl);
                        onPlaySound('click');
                      }}
                      className={`rounded-md px-2.5 py-1 font-mono-cyber text-[11px] transition-colors whitespace-nowrap ${
                        levelFilter === lvl
                          ? 'bg-[var(--accent)] font-semibold text-[var(--accent-contrast)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Module Cards Grid */}
          {filteredModules.length === 0 ? (
            <div className="cyber-panel rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
              No learning modules match that filter. Try clearing the search or choosing &ldquo;All&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredModules.map((mod) => {
                const done = completedModuleIds.includes(mod.id);
                const levelTone =
                  mod.level === 'Beginner'
                    ? 'text-[var(--accent)]'
                    : mod.level === 'Intermediate'
                    ? 'text-[var(--accent-secondary)]'
                    : 'text-[var(--warning)]';

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      setSelectedModule(mod);
                      onPlaySound('click');
                    }}
                    className={`cyber-panel flex h-full flex-col justify-between rounded-2xl p-5 text-left transition-all hover:border-[var(--border-strong)] ${
                      done ? 'border-[var(--border-strong)]' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono-cyber text-[11px]">
                        <span className="text-[var(--text-muted)]">
                          {String(mod.order).padStart(2, '0')} · {mod.category}
                        </span>
                        <span className={`font-semibold ${levelTone}`}>{mod.level}</span>
                      </div>

                      <h3 className="font-display mt-2.5 text-lg font-semibold leading-snug text-[var(--text-primary)]">
                        {mod.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {mod.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--divider-subtle)] pt-3 font-mono-cyber text-[11px]">
                      <span className="text-[var(--text-muted)]">+{mod.xpReward} XP</span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Completed
                        </span>
                      ) : (
                        <span className="text-[var(--accent-secondary)]">Open Lesson →</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* PASSWORD SAFETY */}
      {activeTab === 'passwords' && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="cyber-panel holo-panel rounded-2xl p-6 lg:col-span-7">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Local Password Strength Lab
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Test fictional passphrases locally in your browser. Nothing typed here is saved or sent anywhere.
            </p>

            <div className="mt-5 flex items-center gap-2">
              <input
                type={showPw ? 'text' : 'password'}
                value={samplePw}
                onChange={(e) => setSamplePw(e.target.value)}
                placeholder="Type a fictional sample passphrase..."
                className="w-full rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-3 font-mono-cyber text-sm text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide passphrase' : 'Show passphrase'}
                className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:text-[var(--accent)]"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between font-mono-cyber text-xs">
                <span className="text-[var(--text-secondary)]">Estimated Strength</span>
                <span className="font-bold" style={{ color: pwEval.color }}>
                  {pwEval.label} ({pwEval.score}/100)
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-hover)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pwEval.score}%`, backgroundColor: pwEval.color }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {pwEval.checks.map((c) => (
                <div
                  key={c.label}
                  className="flex items-center gap-2 text-xs text-[var(--text-secondary)]"
                >
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      c.ok ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] opacity-50'
                    }`}
                  />
                  <span>{c.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="cyber-panel rounded-2xl p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Why Passphrases Beat Short Tricks
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              <p>
                Adding a single exclamation mark to a short word like{' '}
                <code className="font-mono-cyber text-[var(--accent)]">Dragon!</code> is easy for
                automated wordlists to guess.
              </p>
              <p>
                Joining four unrelated words—like{' '}
                <code className="font-mono-cyber text-[var(--accent)]">maple-orbit-velvet-72</code>
                —creates far more possible combinations while staying easy for humans to remember.
              </p>
              <p className="border-t border-[var(--divider-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                Always pair unique passwords with a trusted password manager and Multi-Factor Authentication.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* PHISHING LAB */}
      {activeTab === 'phishing' && (
        <section className="space-y-4">
          {PHISHING_SAMPLES.map((sample) => {
            const guess = phishGuesses[sample.id];
            const isCorrect = guess === sample.verdict;
            return (
              <div key={sample.id} className="cyber-panel rounded-2xl p-6">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="font-mono-cyber text-xs text-[var(--text-muted)]">
                      From: <span className="text-[var(--text-primary)]">{sample.sender}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                      {sample.subject}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">{sample.snippet}</p>
                    <div className="font-mono-cyber text-xs text-[var(--accent-secondary)]">
                      Link Preview: {sample.urlShown}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPhishGuesses((prev) => ({ ...prev, [sample.id]: 'phishing' }));
                        onPlaySound(sample.verdict === 'phishing' ? 'success' : 'alert');
                      }}
                      className={`min-h-[40px] rounded-lg border px-4 py-2 font-mono-cyber text-xs font-semibold transition-colors whitespace-nowrap ${
                        guess === 'phishing'
                          ? 'border-[var(--danger)] bg-[var(--danger)]/15 text-[var(--danger)]'
                          : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:border-[var(--danger)]/60'
                      }`}
                    >
                      Mark Phishing
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhishGuesses((prev) => ({ ...prev, [sample.id]: 'safe' }));
                        onPlaySound(sample.verdict === 'safe' ? 'success' : 'alert');
                      }}
                      className={`min-h-[40px] rounded-lg border px-4 py-2 font-mono-cyber text-xs font-semibold transition-colors whitespace-nowrap ${
                        guess === 'safe'
                          ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]'
                          : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      Looks Legit
                    </button>
                  </div>
                </div>

                {guess && (
                  <div
                    className={`mt-4 rounded-xl border p-4 text-xs ${
                      isCorrect
                        ? 'border-[var(--border-strong)] bg-[var(--accent-dim)]/50'
                        : 'border-[var(--warning)]/50 bg-[var(--warning)]/10'
                    }`}
                  >
                    <div className="font-mono-cyber font-semibold uppercase text-[var(--text-primary)]">
                      {isCorrect ? 'Correct!' : 'Good try — review the clues:'} Classified as{' '}
                      {sample.verdict}
                    </div>
                    <ul className="mt-2 space-y-1 text-[var(--text-secondary)]">
                      {sample.clues.map((clue) => (
                        <li key={clue} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                          <span>{clue}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* DIGITAL PRIVACY */}
      {activeTab === 'privacy' && (
        <section className="cyber-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Digital Privacy Checklist
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Practical everyday habits to keep your personal devices and accounts safer
              </p>
            </div>
            <span className="font-mono-cyber text-xs font-semibold text-[var(--accent)]">
              {Object.values(privacyDone).filter(Boolean).length} / {PRIVACY_TIPS.length} Completed
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {PRIVACY_TIPS.map((item) => {
              const done = !!privacyDone[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPrivacyDone((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                    onPlaySound('click');
                  }}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    done
                      ? 'border-[var(--border-strong)] bg-[var(--accent-dim)]/55'
                      : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] hover:border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <ShieldCheck
                      className={`h-4 w-4 ${done ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}
                    />
                    <span className="font-mono-cyber text-[10px] uppercase text-[var(--text-muted)]">
                      {done ? 'Done' : 'Check off'}
                    </span>
                  </div>
                  <h3 className="font-display mt-2.5 text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* INTERACTIVE QUIZ */}
      {activeTab === 'quiz' && (
        <section className="cyber-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--divider-subtle)] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Cybersecurity Fundamentals Quiz
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Answer all 5 questions to calculate your defensive awareness score
              </p>
            </div>
            {quizSubmitted && (
              <div className="font-mono-cyber text-sm font-bold text-[var(--accent)]">
                Score: {quizScore} / {QUIZ_QUESTIONS.length}
              </div>
            )}
          </div>

          <div className="mt-6 space-y-6">
            {QUIZ_QUESTIONS.map((q, qIdx) => {
              const selected = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="space-y-2.5 border-b border-[var(--divider-subtle)] pb-5 last:border-b-0 last:pb-0"
                >
                  <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => {
                      const isPicked = selected === oIdx;
                      const isCorrect = oIdx === q.correctIndex;
                      let stateStyle =
                        'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:border-[var(--border-subtle)]';
                      if (quizSubmitted) {
                        if (isCorrect) {
                          stateStyle =
                            'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--text-primary)] font-medium';
                        } else if (isPicked && !isCorrect) {
                          stateStyle =
                            'border-[var(--danger)] bg-[var(--danger)]/15 text-[var(--danger)]';
                        }
                      } else if (isPicked) {
                        stateStyle =
                          'border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--text-primary)] font-medium';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => {
                            setAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                            onPlaySound('click');
                          }}
                          className={`rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${stateStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-xs text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--accent)]">Explanation:</span>{' '}
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--divider-subtle)] pt-5">
            {!quizSubmitted ? (
              <button
                type="button"
                disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
                onClick={handleSubmitQuiz}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-2.5 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] transition-all hover:brightness-110 disabled:opacity-50"
              >
                <span>Submit Quiz</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-5 py-2.5 font-mono-cyber text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake Quiz</span>
              </button>
            )}
            <span className="text-xs text-[var(--text-muted)]">
              {Object.keys(answers).length} / {QUIZ_QUESTIONS.length} answered
            </span>
          </div>
        </section>
      )}

      {/* Module Lesson Reader Modal */}
      {selectedModule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedModule(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedModule.title}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cyber-panel animate-modal-in flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-[var(--border-strong)] bg-[var(--bg-panel-solid)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--divider-subtle)] p-6">
              <div>
                <p className="font-mono-cyber text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                  Module {String(selectedModule.order).padStart(2, '0')} · {selectedModule.category} ·{' '}
                  {selectedModule.level}
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {selectedModule.title}
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  {selectedModule.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedModule(null)}
                aria-label="Close lesson modal"
                className="rounded-lg p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* Lessons */}
              <div className="space-y-4">
                {selectedModule.lessons.map((lesson) => (
                  <div
                    key={lesson.heading}
                    className="rounded-xl border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] p-4"
                  >
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {lesson.heading}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {lesson.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Practice Command Box */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[#040a12] p-4">
                <div className="flex items-center justify-between gap-2 font-mono-cyber text-[11px] uppercase text-[#7eb2c2]">
                  <span>Recommended Practice · {selectedModule.practiceCommand.shell.toUpperCase()}</span>
                </div>
                <code className="mt-2 block font-mono-cyber text-sm font-semibold text-[#00ff88]">
                  {selectedModule.practiceCommand.command}
                </code>
                <p className="mt-1.5 text-xs text-[#c7dfe8]">
                  {selectedModule.practiceCommand.explanation}
                </p>
              </div>

              {/* Takeaways */}
              <div>
                <h4 className="font-mono-cyber text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Key Takeaways
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-[var(--text-secondary)]">
                  {selectedModule.takeaways.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--divider-subtle)] p-5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onPracticeCommand(
                      selectedModule.practiceCommand.shell,
                      selectedModule.practiceCommand.command,
                      selectedModule.practiceCommand.explanation
                    );
                    setSelectedModule(null);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-4 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Practice in Terminal</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onAskAi(
                      `Teach me "${selectedModule.title}" in practical beginner-friendly steps, including a safe hands-on exercise for ${selectedModule.practiceCommand.shell}.`
                    );
                    setSelectedModule(null);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2 font-mono-cyber text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>Ask AI Tutor</span>
                </button>
              </div>

              {completedModuleIds.includes(selectedModule.id) ? (
                <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-dim)] px-4 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent)]">
                  <CheckCircle2 className="h-4 w-4" />
                  Completed
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onCompleteModule(selectedModule.id, selectedModule.xpReward);
                    onPlaySound('success');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] transition-all hover:brightness-110 whitespace-nowrap"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Mark Complete (+{selectedModule.xpReward} XP)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
