import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client. Reads GEMINI_API_KEY exclusively from server env.
function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const MODE_INSTRUCTIONS: Record<string, string> = {
  tutor:
    'You are the CYBER NEXUS AI Hacking Tutor, a patient, inspiring ethical cybersecurity mentor guiding students from beginner to advanced levels. Explain concepts step-by-step using everyday analogies, give safe educational terminal commands inside fenced code blocks (labeled cmd, bash, or powershell), explain what every part of each command does, and end with one small practice prompt or hint.',
  exercise:
    'You are the CYBER NEXUS AI Tutor in Exercise Mode. Create a short, hands-on educational cybersecurity exercise that the student can practice right inside the safe simulated Windows CMD, Linux Bash, or PowerShell terminal. Include the goal, a step-by-step hint, and a safe example command in a fenced code block.',
  path:
    'You are the CYBER NEXUS AI Tutor in Learning Path Mode. Build a personalized, motivating 4-stage study roadmap using the platform modules (Ethical Hacking Fundamentals, Networking, Windows CMD, Linux Terminal, Wi-Fi Security, Web Security, Password Security, Cryptography, Penetration Testing, Digital Forensics, Tools Education, Vulnerability Assessment, Security Awareness, Python for Cybersecurity).',
  analyst:
    'You are the CYBER NEXUS AI Assistant in Analyst Mode inside an educational cybersecurity command center. Provide crisp, structured defensive explanations covering defense-in-depth, risks, mitigations, and industry best practices.',
  commands:
    'You are the CYBER NEXUS AI Assistant specializing in explaining Windows CMD, Linux Bash, PowerShell, and safe simulated terminal commands (help, dir, ls, ipconfig, ifconfig, ping, tracert, netstat, nslookup, netsh wlan show interfaces, netsh wlan show profiles, whoami, systeminfo, uname -a, ps aux, grep, chmod, scan-demo, matrix). Break down every flag and explain the output simply.',
};

const SAFETY_POLICY =
  'Strict safety rule: Stay strictly educational, ethical, and defensive. Never provide instructions for unauthorized access, real-world hacking, retrieving or cracking other people\'s Wi-Fi or account passwords, malware, phishing kits, credential theft, or exploit payloads. When students ask about Wi-Fi security or vulnerabilities, teach authorized inspection on their own devices, conceptual understanding, and concrete defensive hardening.';

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

function buildConversationInput(
  history: ChatMessageInput[],
  latestMessage: string,
  studentContext?: string
): string {
  const trimmed = history
    .filter(
      (m) =>
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .slice(-8);

  const contextBlock = studentContext?.trim()
    ? `Student progress & context:\n${studentContext.trim().slice(0, 600)}\n\n`
    : '';

  if (trimmed.length === 0) {
    return `${contextBlock}${latestMessage}`;
  }

  const transcript = trimmed
    .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content.trim().slice(0, 1200)}`)
    .join('\n\n');

  return `${contextBlock}Previous conversation:\n${transcript}\n\nLatest student question:\n${latestMessage}`;
}

function formatApiErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message:
        'Your Gemini API key could not be verified. Please check your key in the Settings > Secrets panel.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Gemini API quota is temporarily reached. Please wait a moment and try again, or verify your plan in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: 'Unable to reach the Gemini AI service right now. Please try again in a moment.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'cyber-nexus-v3',
      aiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  // Streaming SSE endpoint for the AI Hacking Tutor
  app.post('/api/assistant/chat', async (req: Request, res: Response) => {
    const { message, mode = 'tutor', history = [], studentContext = '' } = req.body ?? {};

    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    const cleanMessage = message.trim().slice(0, 2000);
    const safeMode = typeof mode === 'string' && mode in MODE_INSTRUCTIONS ? mode : 'tutor';
    const safeHistory = Array.isArray(history) ? (history as ChatMessageInput[]) : [];
    const safeContext = typeof studentContext === 'string' ? studentContext : '';

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Please add your Gemini API key in the Settings > Secrets panel.',
      });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    try {
      const systemInstruction = `${MODE_INSTRUCTIONS[safeMode]} ${SAFETY_POLICY}`;
      const promptInput = buildConversationInput(safeHistory, cleanMessage, safeContext);

      const stream = await ai.interactions.create({
        model: 'gemini-helium',
        input: promptInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        stream: true,
        store: false,
      });

      let emittedAny = false;
      for await (const event of stream) {
        if (
          event.event_type === 'step.delta' &&
          event.delta &&
          event.delta.type === 'text' &&
          event.delta.text
        ) {
          emittedAny = true;
          writeEvent({ type: 'delta', text: event.delta.text });
        }
      }

      if (!emittedAny) {
        writeEvent({
          type: 'error',
          error: 'The tutor returned an empty response. Please try rephrasing your question.',
        });
      } else {
        writeEvent({ type: 'done' });
      }
      res.end();
    } catch (err) {
      const info = formatApiErrorMessage(err);
      writeEvent({ type: 'error', error: info.message });
      res.end();
    }
  });

  // Structured AI Command Generator (returns JSON breakdown ready to load in Terminal)
  app.post('/api/tutor/generate-command', async (req: Request, res: Response) => {
    const { task, shell = 'bash', level = 'beginner' } = req.body ?? {};

    if (typeof task !== 'string' || !task.trim()) {
      res.status(400).json({ error: 'Please describe the learning task first.' });
      return;
    }

    const safeShell =
      shell === 'cmd' || shell === 'powershell' || shell === 'bash' ? shell : 'bash';
    const cleanTask = task.trim().slice(0, 500);

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Please add your Gemini API key in the Settings > Secrets panel.',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Student level: ${level}\nTarget shell: ${safeShell}\nTask: ${cleanTask}\n\nGenerate ONE safe educational or authorized system-administration command that works cleanly in our simulated ${safeShell} terminal. Prefer standard commands like: CMD (ipconfig, dir, ping, tracert, netstat, nslookup, whoami, systeminfo, hostname, netsh wlan show interfaces, netsh wlan show profiles, type readme.txt, scan-demo), Bash (ls -la, pwd, cat notes.txt, ifconfig, ip addr, ping, traceroute, netstat -tuln, whoami, uname -a, ps aux, grep, chmod, scan-demo), PowerShell (Get-ChildItem, Get-NetAdapter, Get-Process, Get-Date, Get-NetIPAddress, Test-Connection, whoami, systeminfo, scan-demo). Never output password-dumping flags like "key=clear" or unauthorized attack commands.`,
        system_instruction: `You are the CYBER NEXUS AI Command Generator. Respond with valid JSON explaining the task, the exact safe command, each token/flag, what the output teaches, a helpful hint, and a brief safety note. ${SAFETY_POLICY}`,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              shell: { type: 'string', description: 'One of cmd, bash, or powershell' },
              command: { type: 'string', description: 'Single safe educational command line' },
              taskExplanation: { type: 'string', description: 'Plain-English explanation of the goal' },
              parts: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    token: { type: 'string' },
                    explanation: { type: 'string' },
                  },
                  required: ['token', 'explanation'],
                },
              },
              expectedOutputNote: {
                type: 'string',
                description: 'What the student should look for in the simulated output',
              },
              hint: { type: 'string', description: 'Helpful next step or learning tip' },
              safetyNote: {
                type: 'string',
                description: 'Brief ethical/authorization reminder',
              },
            },
            required: [
              'shell',
              'command',
              'taskExplanation',
              'parts',
              'expectedOutputNote',
              'hint',
              'safetyNote',
            ],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'The command generator returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      const info = formatApiErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Non-streaming quick command explanation helper
  app.post('/api/assistant/explain', async (req: Request, res: Response) => {
    const { command, shell = 'bash' } = req.body ?? {};
    if (typeof command !== 'string' || !command.trim()) {
      res.status(400).json({ error: 'Command text is required.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Please add your Gemini API key in the Settings > Secrets panel.',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Explain this ${shell} educational command in 3 short sentences for a beginner: "${command.trim().slice(0, 140)}"`,
        system_instruction: `${MODE_INSTRUCTIONS.commands} ${SAFETY_POLICY}`,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const explanation = interaction.output_text?.trim();
      if (!explanation) {
        res.status(502).json({ error: 'No explanation was returned. Please try again.' });
        return;
      }
      res.json({ explanation });
    } catch (err) {
      const info = formatApiErrorMessage(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Mount Vite middleware in development or serve built dist/ in production
  const distDir = path.resolve(__dirname, 'dist');
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CYBER NEXUS 3.0 server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CYBER NEXUS server:', err);
  process.exit(1);
});
