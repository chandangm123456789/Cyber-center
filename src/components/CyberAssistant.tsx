import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  Play,
  Send,
  Sparkles,
  Square,
  Terminal,
  Trash2,
  Wand2,
} from 'lucide-react';
import type {
  AssistantMessage,
  AssistantMode,
  GeneratedCommandPlan,
  ShellType,
} from '../types';

interface CyberAssistantProps {
  pendingPrompt?: string | null;
  onConsumePendingPrompt?: () => void;
  studentContextSummary: string;
  onSendCommandToTerminal: (plan: GeneratedCommandPlan) => void;
  onPlaySound: (kind: 'click' | 'success' | 'alert') => void;
}

const STARTER_PROMPTS: Record<AssistantMode, string[]> = {
  tutor: [
    'Teach me ethical hacking basics step by step',
    'Explain what IP address, subnet, and DNS do',
    'How does WPA3 improve on WPA2 Wi-Fi security?',
    'Explain firewalls using a simple analogy',
  ],
  exercise: [
    'Give me a beginner Windows CMD networking exercise',
    'Give me a Linux log-analysis exercise using grep',
    'Give me a Wi-Fi safety self-audit exercise',
    'Challenge me on checking file integrity with SHA-256',
  ],
  path: [
    'Create a 4-week beginner ethical hacking roadmap',
    'Build a study path for defensive network security',
    'I know basic CMD—what should I learn next?',
    'Plan a learning path for Python & automation',
  ],
  analyst: [
    'Break down Zero-Trust architecture principles',
    'How do honeypot decoy nodes help defenders?',
    'Compare symmetric vs asymmetric encryption',
    'Outline the 6 phases of incident response',
  ],
  commands: [
    'Explain netsh wlan show interfaces and profiles',
    'Compare Windows dir and Linux ls -la',
    'Explain what ping, tracert, and nslookup teach',
    'Explain grep WARNING auth.log flag by flag',
  ],
};

const GENERATOR_PRESETS = [
  'Show my simulated Windows IP address and gateway',
  'Inspect active Wi-Fi adapter security safely on Windows',
  'List all Linux files with permissions and hidden files',
  'Filter WARNING lines from the sample auth.log file',
  'Verify file integrity hash for readme.txt in Linux',
  'List running processes in PowerShell',
];

function renderFormattedLine(line: string, keyPrefix: string) {
  const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, idx) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-[var(--text-primary)]">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={`${keyPrefix}-${idx}`}
          className="rounded border border-[var(--border-subtle)] bg-[var(--accent-dim)] px-1.5 py-0.5 font-mono-cyber text-[12px] text-[var(--accent)]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${keyPrefix}-${idx}`}>{tok}</span>;
  });
}

function FormattedMessage({
  content,
  onTryCommand,
}: {
  content: string;
  onTryCommand: (shell: ShellType, command: string) => void;
}) {
  const blocks = content.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const langMatch = block.slice(3, -3).match(/^([a-z]+)\n/i);
          const lang = (langMatch?.[1] || 'bash').toLowerCase();
          const detectedShell: ShellType =
            lang.includes('cmd') || lang.includes('bat')
              ? 'cmd'
              : lang.includes('ps') || lang.includes('power')
              ? 'powershell'
              : 'bash';
          const codeBody = block.slice(3, -3).replace(/^[a-z]+\n/i, '').trim();
          const firstCmdLine = codeBody
            .split('\n')
            .map((l) => l.trim())
            .find((l) => l && !l.startsWith('#') && !l.startsWith('REM'));

          return (
            <div
              key={`blk-${bIdx}`}
              className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[#040a12]"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono-cyber text-[10px] text-[#94b8ad]">
                <span className="uppercase">{detectedShell}</span>
                {firstCmdLine && (
                  <button
                    type="button"
                    onClick={() => onTryCommand(detectedShell, firstCmdLine)}
                    className="inline-flex items-center gap-1 rounded bg-[var(--accent-dim)] px-2 py-0.5 font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                  >
                    <Terminal className="h-3 w-3" />
                    <span>Send to Terminal</span>
                  </button>
                )}
              </div>
              <pre className="overflow-x-auto p-3 font-mono-cyber text-xs text-[#c8eadb]">
                <code>{codeBody}</code>
              </pre>
            </div>
          );
        }
        const lines = block.split('\n');
        return (
          <div key={`blk-${bIdx}`} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return null;
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <div key={`ln-${lIdx}`} className="flex items-start gap-2 pl-1">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                    <span>{renderFormattedLine(trimmed.slice(2), `${bIdx}-${lIdx}`)}</span>
                  </div>
                );
              }
              return <p key={`ln-${lIdx}`}>{renderFormattedLine(trimmed, `${bIdx}-${lIdx}`)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

const WELCOME_MESSAGE: AssistantMessage = {
  id: 'welcome',
  role: 'assistant',
  timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
  content:
    'Welcome to the **AI Hacking Tutor**! I teach ethical cybersecurity step by step, create personalized learning paths, explain every CMD, Bash, or PowerShell command, and generate hands-on exercises you can run right inside the **Interactive Terminal**.\n\nTry the **AI Command Generator** tab above to convert any task into a safe educational command with part-by-part breakdown.',
};

export function CyberAssistant({
  pendingPrompt,
  onConsumePendingPrompt,
  studentContextSummary,
  onSendCommandToTerminal,
  onPlaySound,
}: CyberAssistantProps) {
  const [subTab, setSubTab] = useState<'chat' | 'generator'>('chat');

  // Chat state
  const [messages, setMessages] = useState<AssistantMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<AssistantMode>('tutor');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Command Generator state
  const [genTask, setGenTask] = useState('');
  const [genShell, setGenShell] = useState<ShellType>('bash');
  const [genLevel, setGenLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [genPlan, setGenPlan] = useState<GeneratedCommandPlan | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isStreaming]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || isStreaming) return;
    setSubTab('chat');
    setErrorMsg(null);
    onPlaySound('click');

    const nowTime = new Date().toLocaleTimeString('en-US', { hour12: false });
    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: nowTime,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholderMsg: AssistantMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: nowTime,
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          mode,
          history: historyPayload,
          studentContext: studentContextSummary,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || `Request failed with status ${response.status}.`);
      }

      if (!response.body) {
        throw new Error('Streaming response is unavailable in this browser.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split('\n\n');
        buffer = chunks.pop() || '';

        for (const chunk of chunks) {
          const line = chunk.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          let parsed: { type?: string; text?: string; error?: string };
          try {
            parsed = JSON.parse(jsonStr) as {
              type?: string;
              text?: string;
              error?: string;
            };
          } catch {
            continue;
          }

          if (parsed.type === 'delta' && parsed.text) {
            accumulated += parsed.text;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
            );
          } else if (parsed.type === 'error') {
            throw new Error(parsed.error || 'Tutor returned an error.');
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error('No reply received from the AI Hacking Tutor.');
      }

      onPlaySound('success');
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: m.content || 'Response paused by student.' }
              : m
          )
        );
      } else {
        const friendly = err instanceof Error ? err.message : 'Unable to reach AI Tutor.';
        setErrorMsg(friendly);
        onPlaySound('alert');
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: friendly, isError: true } : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.trim()) {
      const p = pendingPrompt;
      onConsumePendingPrompt?.();
      sendMessage(p);
    }
  }, [pendingPrompt]);

  const handleGenerateCommand = async (taskText?: string) => {
    const taskToUse = (taskText ?? genTask).trim();
    if (!taskToUse || genLoading) return;
    if (taskText) setGenTask(taskText);

    setGenLoading(true);
    setGenError(null);
    setGenPlan(null);
    onPlaySound('click');

    try {
      const res = await fetch('/api/tutor/generate-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: taskToUse, shell: genShell, level: genLevel }),
      });
      const data = (await res.json()) as GeneratedCommandPlan & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate command.');
      }
      const normalizedShell: ShellType =
        data.shell === 'cmd' || data.shell === 'powershell' || data.shell === 'bash'
          ? data.shell
          : genShell;
      setGenPlan({
        ...data,
        shell: normalizedShell,
        parts: Array.isArray(data.parts) ? data.parts : [],
      });
      onPlaySound('success');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate command.');
      onPlaySound('alert');
    } finally {
      setGenLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    onPlaySound('click');
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  const handleTryFromChat = (shell: ShellType, command: string) => {
    onSendCommandToTerminal({
      shell,
      command,
      taskExplanation: 'Sent directly from AI Hacking Tutor chat.',
      parts: [],
      expectedOutputNote: 'Run inside the safe simulator to see output.',
      hint: 'Click Execute or press Enter.',
      safetyNote: 'Authorized educational simulation only.',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
            AI HACKING TUTOR &amp; COMMAND GENERATOR · GEMINI API
          </p>
          <h1
            data-text="AI HACKING TUTOR"
            className="glitch-text font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]"
          >
            AI HACKING TUTOR
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Learn ethical hacking step by step, get personalized paths, and generate safe commands sent straight to the terminal.
          </p>
        </div>

        {/* Sub-tab switch */}
        <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-surface-soft)] p-1 ring-1 ring-[var(--divider-subtle)]">
          <button
            type="button"
            onClick={() => {
              setSubTab('chat');
              onPlaySound('click');
            }}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 font-mono-cyber text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'chat'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            <span>Tutor Chat</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('generator');
              onPlaySound('click');
            }}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 font-mono-cyber text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'generator'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Command Generator</span>
          </button>
        </div>
      </div>

      {/* CHAT MODE */}
      {subTab === 'chat' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-surface-soft)] p-1 ring-1 ring-[var(--divider-subtle)]">
              {(
                [
                  { id: 'tutor', label: 'Step-by-Step' },
                  { id: 'exercise', label: 'Exercises' },
                  { id: 'path', label: 'Learning Path' },
                  { id: 'commands', label: 'Command Help' },
                  { id: 'analyst', label: 'Analyst' },
                ] as { id: AssistantMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    onPlaySound('click');
                  }}
                  className={`rounded-md px-3 py-1.5 font-mono-cyber text-[11px] font-medium transition-colors whitespace-nowrap ${
                    mode === tab.id
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                setMessages([WELCOME_MESSAGE]);
                setErrorMsg(null);
                onPlaySound('click');
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-3 py-1.5 font-mono-cyber text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Chat</span>
            </button>
          </div>

          <div className="cyber-panel holo-panel flex flex-col overflow-hidden rounded-2xl border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-5 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-dim)] text-[var(--accent)]">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Nexus Ethical Hacking Tutor
                  </div>
                  <div className="font-mono-cyber text-[10px] text-[var(--text-muted)]">
                    Mode: {mode} · Authorized Defensive Learning
                  </div>
                </div>
              </div>
              <span className="font-mono-cyber text-[11px] text-[var(--accent)]">
                {isStreaming ? 'Typing...' : 'Ready'}
              </span>
            </div>

            <div className="h-[430px] space-y-4 overflow-y-auto p-5 sm:h-[460px]">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[92%] rounded-2xl px-4 py-3 sm:max-w-[80%] ${
                        isUser
                          ? 'border border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--text-primary)]'
                          : msg.isError
                          ? 'border border-[var(--danger)]/50 bg-[var(--danger)]/10 text-[var(--text-primary)]'
                          : 'border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-4 font-mono-cyber text-[10px] text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1.5 uppercase">
                          {msg.isError && <AlertTriangle className="h-3 w-3 text-[var(--danger)]" />}
                          {isUser ? 'Student' : 'AI Tutor'}
                        </span>
                        <div className="flex items-center gap-2">
                          <span>{msg.timestamp}</span>
                          {!isUser && msg.content && !msg.isError && (
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              aria-label="Copy reply"
                              className="rounded p-0.5 hover:text-[var(--accent)]"
                            >
                              {copiedId === msg.id ? (
                                <Check className="h-3 w-3 text-[var(--accent)]" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                      {msg.content ? (
                        <FormattedMessage content={msg.content} onTryCommand={handleTryFromChat} />
                      ) : (
                        <div className="flex items-center gap-1.5 py-1 font-mono-cyber text-xs text-[var(--accent)]">
                          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                          <span>Preparing lesson...</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={listEndRef} />
            </div>

            <div className="flex flex-wrap gap-2 border-t border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-5 py-3">
              {STARTER_PROMPTS[mode].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => sendMessage(prompt)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-solid)] px-3 py-1.5 text-left text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent)] disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-3 border-t border-[var(--divider-subtle)] bg-[var(--bg-panel-solid)] p-4"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a cybersecurity question, request a hint, or ask for a learning path..."
                className="w-full min-w-0 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
              />
              {isStreaming ? (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-[var(--danger)]/50 bg-[var(--danger)]/15 px-5 py-2.5 font-mono-cyber text-xs font-semibold text-[var(--danger)] whitespace-nowrap"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] hover:brightness-110 disabled:opacity-50 whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              )}
            </form>
          </div>
          {errorMsg && (
            <p className="font-mono-cyber text-xs text-[var(--warning)]">
              Check your Gemini API key in Settings &gt; Secrets if you encounter a connection error.
            </p>
          )}
        </>
      )}

      {/* AI COMMAND GENERATOR */}
      {subTab === 'generator' && (
        <div className="space-y-5">
          <section className="cyber-panel holo-panel rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Describe Your Learning Task
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              The AI Tutor explains the task, builds a safe educational command, breaks down every token, and sends it straight to your simulated terminal.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <label className="mb-1.5 block font-mono-cyber text-[11px] text-[var(--text-muted)]">
                  What do you want to learn or inspect?
                </label>
                <input
                  type="text"
                  value={genTask}
                  onChange={(e) => setGenTask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGenerateCommand();
                  }}
                  placeholder="e.g., Check my simulated Wi-Fi encryption settings"
                  className="w-full rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1.5 block font-mono-cyber text-[11px] text-[var(--text-muted)]">
                  Target Shell
                </label>
                <select
                  value={genShell}
                  onChange={(e) => setGenShell(e.target.value as ShellType)}
                  className="w-full rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-panel-solid)] px-3 py-3 font-mono-cyber text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                >
                  <option value="cmd">Windows CMD</option>
                  <option value="bash">Linux Bash</option>
                  <option value="powershell">PowerShell</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1.5 block font-mono-cyber text-[11px] text-[var(--text-muted)]">
                  Experience Level
                </label>
                <select
                  value={genLevel}
                  onChange={(e) =>
                    setGenLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')
                  }
                  className="w-full rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-panel-solid)] px-3 py-3 font-mono-cyber text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={genLoading || !genTask.trim()}
                onClick={() => handleGenerateCommand()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-2.5 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] hover:brightness-110 disabled:opacity-50 whitespace-nowrap"
              >
                <Wand2 className="h-4 w-4" />
                <span>{genLoading ? 'Generating...' : 'Generate Command'}</span>
              </button>
              <span className="text-xs text-[var(--text-muted)]">or pick a preset:</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {GENERATOR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleGenerateCommand(preset)}
                  className="rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent)]"
                >
                  {preset}
                </button>
              ))}
            </div>

            {genError && (
              <div className="mt-4 rounded-xl border border-[var(--danger)]/50 bg-[var(--danger)]/10 p-3 font-mono-cyber text-xs text-[var(--danger)]">
                {genError}
              </div>
            )}
          </section>

          {genPlan && (
            <section className="cyber-panel rounded-2xl border-[var(--border-strong)] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-mono-cyber text-xs text-[var(--accent)]">
                    GENERATED {genPlan.shell.toUpperCase()} COMMAND
                  </span>
                  <h3 className="font-display mt-1 text-xl font-bold text-[var(--text-primary)]">
                    {genPlan.taskExplanation}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('gen-cmd', genPlan.command)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2 font-mono-cyber text-xs text-[var(--text-secondary)] hover:text-[var(--accent)]"
                  >
                    {copiedId === 'gen-cmd' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span>Copy</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSendCommandToTerminal(genPlan)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] hover:brightness-110"
                  >
                    <Play className="h-4 w-4" />
                    <span>Load &amp; Practice in Terminal</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[#040a12] p-4 font-mono-cyber text-sm text-[#00ff88]">
                {genPlan.command}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] p-4">
                  <h4 className="font-mono-cyber text-xs font-semibold uppercase text-[var(--accent)]">
                    Part-by-Part Breakdown
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-[var(--text-secondary)]">
                    {genPlan.parts.map((part, idx) => (
                      <li key={`${part.token}-${idx}`} className="flex items-start gap-2">
                        <code className="shrink-0 rounded bg-[var(--accent-dim)] px-1.5 py-0.5 font-mono-cyber font-semibold text-[var(--accent)]">
                          {part.token}
                        </code>
                        <span>{part.explanation}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 rounded-xl border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] p-4 text-xs">
                  <div>
                    <h4 className="font-mono-cyber font-semibold uppercase text-[var(--accent-secondary)]">
                      What to Look For
                    </h4>
                    <p className="mt-1 text-[var(--text-secondary)]">{genPlan.expectedOutputNote}</p>
                  </div>
                  <div>
                    <h4 className="font-mono-cyber font-semibold uppercase text-[var(--accent)]">
                      Tutor Hint
                    </h4>
                    <p className="mt-1 text-[var(--text-secondary)]">{genPlan.hint}</p>
                  </div>
                  <div>
                    <h4 className="font-mono-cyber font-semibold uppercase text-[var(--warning)]">
                      Safety Note
                    </h4>
                    <p className="mt-1 text-[var(--text-muted)]">{genPlan.safetyNote}</p>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
