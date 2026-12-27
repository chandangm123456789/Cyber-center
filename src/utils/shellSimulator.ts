import { CYBERSECURITY_TIPS, DEMO_SCAN_STEPS, SECRET_FILES } from '../data/cyberData';
import type { SecurityControlsState, ShellType } from '../types';

export interface SimOutputLine {
  text: string;
  kind: 'output' | 'accent' | 'warning' | 'error' | 'system';
}

export interface SimResult {
  lines: SimOutputLine[];
  detectedError?: string;
  hint?: string;
  isScanDemo?: boolean;
  action?: 'clear' | 'matrix' | 'exit' | 'theme' | 'ai' | 'nav';
  actionArg?: string;
}

const VIRTUAL_FILES: Record<string, string> = {
  'readme.txt':
    'CYBER NEXUS 3.0 SAFE VIRTUAL LAB\nAll hosts use fictional RFC-5737 documentation addresses (192.0.2.x).\nPractice CMD, Linux Bash, and PowerShell commands safely!',
  'notes.txt':
    'Study Checklist:\n1. Run ipconfig (CMD) or ip addr (Linux)\n2. Inspect auth.log using grep WARNING auth.log\n3. Check your own saved Wi-Fi profile names with netsh wlan show profiles',
  'auth.log':
    '2026-12-26 02:10:04 INFO    student login ok (sandbox-node-1)\n2026-12-26 02:12:41 WARNING repeated failed test sign-in from sandbox-client-09\n2026-12-26 02:15:19 INFO    firewall rule reloaded cleanly\n2026-12-26 02:19:02 WARNING outdated TLS 1.1 cipher requested by demo-relay-2\n2026-12-26 02:22:30 INFO    key rotation complete (AES-256-GCM)',
  'web_security_notes.txt':
    'Web Defense Essentials:\n- Always use parameterized SQL queries instead of string concatenation.\n- Escape user-supplied HTML output to prevent XSS.\n- Set HttpOnly, Secure, and SameSite flags on session cookies.\n- Enforce HTTPS with HSTS.',
  'log_parser.py':
    '# Safe educational Python log summary snippet\nwith open("auth.log", "r") as fh:\n    warnings = [line.strip() for line in fh if "WARNING" in line]\nprint(f"Found {len(warnings)} warning entries to review.")',
};

export function getShellPrompt(shell: ShellType): string {
  switch (shell) {
    case 'cmd':
      return 'C:\\Users\\Student>';
    case 'powershell':
      return 'PS C:\\Users\\Student>';
    case 'bash':
    default:
      return 'student@cyber-lab:~$';
  }
}

export function getShellSuggestions(shell: ShellType): { cmd: string; desc: string }[] {
  const shared = [
    { cmd: 'help', desc: 'Show commands for active shell' },
    { cmd: 'status', desc: 'Simulated defense posture report' },
    { cmd: 'scan-demo', desc: 'Safe fictional cybersecurity scan' },
    { cmd: 'ai ', desc: 'Ask AI Hacking Tutor a question' },
    { cmd: 'clear', desc: 'Clear current terminal tab' },
    { cmd: 'matrix', desc: 'Launch Matrix 2.0 full-screen rain' },
    { cmd: 'tips', desc: 'Show cybersecurity best practices' },
    { cmd: 'files', desc: 'List fictional classified dossiers' },
  ];

  if (shell === 'cmd') {
    return [
      { cmd: 'dir', desc: 'List files in current folder' },
      { cmd: 'ipconfig', desc: 'View simulated IP configuration' },
      { cmd: 'netsh wlan show interfaces', desc: 'Inspect active simulated Wi-Fi details' },
      { cmd: 'netsh wlan show profiles', desc: 'List saved Wi-Fi names (no passwords)' },
      { cmd: 'netsh wlan show drivers', desc: 'Check WPA3/driver support' },
      { cmd: 'type readme.txt', desc: 'Read sample text file' },
      { cmd: 'ping lab-gateway', desc: 'Test simulated gateway reachability' },
      { cmd: 'tracert lab-web', desc: 'Trace simulated router hops' },
      { cmd: 'netstat', desc: 'List simulated active ports' },
      { cmd: 'nslookup cyber-nexus.lab', desc: 'Resolve fictional lab domain' },
      { cmd: 'systeminfo', desc: 'Show simulated Windows OS details' },
      { cmd: 'whoami', desc: 'Show current operator identity' },
      ...shared,
    ];
  }

  if (shell === 'powershell') {
    return [
      { cmd: 'Get-ChildItem', desc: 'List files in current folder' },
      { cmd: 'Get-Content readme.txt', desc: 'Read sample text file' },
      { cmd: 'Get-NetAdapter', desc: 'Inspect simulated network adapters' },
      { cmd: 'Get-NetIPAddress', desc: 'View simulated IP addresses' },
      { cmd: 'Get-Process', desc: 'List running simulated processes' },
      { cmd: 'Get-Date', desc: 'Display current date and time' },
      { cmd: 'Test-Connection lab-gateway', desc: 'Ping simulated gateway' },
      { cmd: 'whoami', desc: 'Show active session user' },
      { cmd: 'systeminfo', desc: 'Show OS summary' },
      ...shared,
    ];
  }

  return [
    { cmd: 'ls -la', desc: 'List all files & permissions' },
    { cmd: 'pwd', desc: 'Print current directory path' },
    { cmd: 'cat auth.log', desc: 'Read sample auth log' },
    { cmd: 'cat web_security_notes.txt', desc: 'Read web defense checklist' },
    { cmd: 'grep WARNING auth.log', desc: 'Filter warning entries in auth.log' },
    { cmd: 'sha256sum readme.txt', desc: 'Compute sample integrity hash' },
    { cmd: 'ip addr', desc: 'Show simulated Linux IP details' },
    { cmd: 'ifconfig', desc: 'Show simulated interface summary' },
    { cmd: 'ps aux', desc: 'Inspect running simulated processes' },
    { cmd: 'uname -a', desc: 'Print simulated kernel version' },
    { cmd: 'ping lab-gateway', desc: 'Send simulated echo test' },
    { cmd: 'traceroute lab-web', desc: 'Trace hops to lab server' },
    { cmd: 'netstat -tuln', desc: 'Show listening simulated sockets' },
    { cmd: 'whoami', desc: 'Print active username' },
    ...shared,
  ];
}

export function simulateShellCommand(
  rawInput: string,
  shell: ShellType,
  ctx: { uptimeSeconds: number; securityScore: number; controls: SecurityControlsState; theme: string }
): SimResult {
  const trimmed = rawInput.trim();
  const lower = trimmed.toLowerCase();
  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = parts.slice(1).join(' ');

  // Safety guard: explicitly block password extraction flags with educational guidance
  if (lower.includes('key=clear') || (lower.includes('dump') && lower.includes('password'))) {
    return {
      lines: [
        {
          text: '[SAFETY BLOCK] Retrieving or displaying stored Wi-Fi/account passwords is disabled in this learning platform.',
          kind: 'warning',
        },
        {
          text: 'Authorized tip: Run "netsh wlan show profiles" to review saved network names and remove old untrusted networks safely.',
          kind: 'system',
        },
      ],
      detectedError: 'Blocked password-extraction flag',
      hint: 'Use "netsh wlan show profiles" or "netsh wlan show interfaces" to inspect your own Wi-Fi safely.',
    };
  }

  // Global built-in commands
  if (cmd === 'clear' || cmd === 'cls') {
    return { lines: [], action: 'clear' };
  }
  if (cmd === 'matrix') {
    return {
      lines: [{ text: 'Launching Matrix 2.0 full-screen canvas... Press Esc to exit.', kind: 'accent' }],
      action: 'matrix',
    };
  }
  if (cmd === 'exit') {
    return {
      lines: [{ text: 'Returning to initialization screen...', kind: 'warning' }],
      action: 'exit',
    };
  }
  if (cmd === 'ai') {
    return { lines: [], action: 'ai', actionArg: arg };
  }
  if (cmd === 'theme') {
    return { lines: [], action: 'theme', actionArg: arg.toLowerCase() };
  }
  if (cmd === 'train' || cmd === 'wifi' || cmd === 'lab' || cmd === 'network' || cmd === 'commands') {
    const map: Record<string, string> = {
      train: 'training',
      wifi: 'wifi',
      lab: 'lab',
      network: 'network',
      commands: 'commands',
    };
    return { lines: [], action: 'nav', actionArg: map[cmd] };
  }
  if (cmd === 'date' || cmd === 'get-date') {
    return {
      lines: [
        {
          text: new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          kind: 'accent',
        },
      ],
    };
  }
  if (cmd === 'time') {
    return {
      lines: [{ text: `Local Clock: ${new Date().toLocaleTimeString('en-US', { hour12: false })}`, kind: 'accent' }],
    };
  }
  if (cmd === 'whoami') {
    const label =
      shell === 'bash' ? 'student (cyber-lab)' : 'CYBER-LAB\\Student (Authorized Demo)';
    return { lines: [{ text: label, kind: 'accent' }] };
  }
  if (cmd === 'hostname') {
    return { lines: [{ text: shell === 'bash' ? 'linux-lab-01' : 'WIN-LAB-WS01', kind: 'output' }] };
  }
  if (cmd === 'tips') {
    return {
      lines: [
        { text: 'CYBERSECURITY SAFETY TIPS:', kind: 'accent' },
        ...CYBERSECURITY_TIPS.slice(0, 4).map((t, i) => ({
          text: `  ${i + 1}. ${t.title} — ${t.detail}`,
          kind: 'output' as const,
        })),
      ],
    };
  }
  if (cmd === 'files') {
    return {
      lines: [
        { text: 'FICTIONAL CLASSIFIED ARCHIVE:', kind: 'accent' },
        ...SECRET_FILES.map((f) => ({
          text: `  • ${f.codeName} — ${f.title} [${f.integrityHash}]`,
          kind: 'output' as const,
        })),
      ],
    };
  }
  if (cmd === 'status') {
    const h = Math.floor(ctx.uptimeSeconds / 3600);
    const m = Math.floor((ctx.uptimeSeconds % 3600) / 60);
    const s = ctx.uptimeSeconds % 60;
    const up = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return {
      lines: [
        { text: `SYSTEM STATUS (${shell.toUpperCase()} SIMULATOR):`, kind: 'accent' },
        { text: `  Session Uptime     : ${up}`, kind: 'output' },
        { text: `  Security Score     : ${ctx.securityScore} / 100`, kind: 'output' },
        { text: `  Active Theme       : ${ctx.theme.toUpperCase()}`, kind: 'output' },
        { text: `  Firewall Shield    : ${ctx.controls.firewall ? 'ENABLED' : 'OFFLINE'}`, kind: ctx.controls.firewall ? 'output' : 'warning' },
        { text: `  Encryption Layer   : ${ctx.controls.encryption ? 'AES-256-GCM' : 'OFFLINE'}`, kind: ctx.controls.encryption ? 'output' : 'warning' },
        { text: `  Threat Detection   : ${ctx.controls.ids ? 'ACTIVE' : 'OFFLINE'}`, kind: ctx.controls.ids ? 'output' : 'warning' },
        { text: `  Zero-Trust Gate    : ${ctx.controls.zeroTrust ? 'ENFORCED' : 'OFFLINE'}`, kind: ctx.controls.zeroTrust ? 'output' : 'warning' },
      ],
    };
  }
  if (cmd === 'scan-demo') {
    return {
      lines: DEMO_SCAN_STEPS.map((s) => ({ text: s, kind: 'output' })),
      isScanDemo: true,
    };
  }
  if (cmd === 'about') {
    return {
      lines: [
        { text: 'CYBER NEXUS 3.0 — AI Cybersecurity Learning & Simulation Platform', kind: 'accent' },
        { text: 'Multi-shell safe simulator: Windows CMD, Linux Bash, and PowerShell.', kind: 'output' },
        { text: 'All networks, logs, and hosts use fictional RFC-5737 documentation data.', kind: 'system' },
      ],
    };
  }
  if (cmd === 'help') {
    const list = getShellSuggestions(shell);
    return {
      lines: [
        { text: `SUPPORTED ${shell.toUpperCase()} EDUCATIONAL COMMANDS:`, kind: 'accent' },
        ...list.map((c) => ({ text: `  ${c.cmd.padEnd(28, ' ')} ${c.desc}`, kind: 'output' as const })),
      ],
    };
  }

  // Wi-Fi authorized safe inspection commands
  if (lower.startsWith('netsh wlan show interfaces')) {
    return {
      lines: [
        { text: 'There is 1 simulated wireless interface on this workstation:', kind: 'accent' },
        { text: '  Name                   : Wi-Fi (Virtual Adapter)', kind: 'output' },
        { text: '  State                  : connected', kind: 'output' },
        { text: '  SSID                   : HomeMesh_5G (Fictional)', kind: 'output' },
        { text: '  BSSID                  : 02:ab:44:10:9f:01', kind: 'output' },
        { text: '  Band / Channel         : 5 GHz / Channel 36', kind: 'output' },
        { text: '  Authentication         : WPA2-Personal (Upgrade to WPA3 if supported)', kind: 'output' },
        { text: '  Cipher                 : CCMP (AES)', kind: 'output' },
        { text: '  Signal                 : 92%', kind: 'accent' },
      ],
    };
  }
  if (lower.startsWith('netsh wlan show profiles')) {
    return {
      lines: [
        { text: 'Saved Wi-Fi Profiles on this simulated computer (names only):', kind: 'accent' },
        { text: '  All User Profile     : HomeMesh_5G', kind: 'output' },
        { text: '  All User Profile     : Lab_WPA3_Core', kind: 'output' },
        { text: '  All User Profile     : Campus_Guest_Iso', kind: 'output' },
        { text: 'Tip: On your own Windows PC, delete unused public networks via Settings > Network > Manage known networks.', kind: 'system' },
      ],
    };
  }
  if (lower.startsWith('netsh wlan show drivers')) {
    return {
      lines: [
        { text: 'Simulated Wireless Driver Capabilities:', kind: 'accent' },
        { text: '  Radio types supported  : 802.11ax (Wi-Fi 6), 802.11ac, 802.11n', kind: 'output' },
        { text: '  Authentication support : Open, WPA2-Personal, WPA3-Personal (SAE)', kind: 'output' },
        { text: '  Cipher support         : CCMP (AES), GCMP-256', kind: 'output' },
      ],
    };
  }

  // Networking commands (safe fictional RFC-5737 addresses)
  if (cmd === 'ipconfig' || cmd === 'ip' || cmd === 'ifconfig' || cmd === 'get-netipaddress') {
    if (cmd === 'ipconfig' && shell === 'bash') {
      return {
        lines: [{ text: 'bash: ipconfig: command not found', kind: 'error' }],
        detectedError: 'Used Windows CMD command inside Linux Bash.',
        hint: 'In Linux Bash, use "ip addr" or "ifconfig" instead of "ipconfig".',
      };
    }
    return {
      lines: [
        { text: 'Simulated Ethernet/Wi-Fi Adapter (RFC-5737 Test Range):', kind: 'accent' },
        { text: '  IPv4 Address    : 192.0.2.42', kind: 'output' },
        { text: '  Subnet Mask     : 255.255.255.0', kind: 'output' },
        { text: '  Default Gateway : 192.0.2.1', kind: 'output' },
        { text: '  DNS Server      : 198.51.100.53 (Sandbox DNS)', kind: 'output' },
      ],
    };
  }

  if (cmd === 'get-netadapter') {
    return {
      lines: [
        { text: 'Name       Status   LinkSpeed   MacAddress (Sample)', kind: 'accent' },
        { text: 'Wi-Fi      Up       866 Mbps    02-AB-44-10-9F-01', kind: 'output' },
        { text: 'Ethernet0  Up       1 Gbps      02-00-5E-10-00-42', kind: 'output' },
      ],
    };
  }

  if (cmd === 'ping' || cmd === 'test-connection') {
    const target = arg || 'lab-gateway';
    return {
      lines: [
        { text: `Simulated ping check to ${target} [192.0.2.1] (no external packets sent):`, kind: 'accent' },
        { text: '  Reply from 192.0.2.1: bytes=32 time=2ms TTL=64', kind: 'output' },
        { text: '  Reply from 192.0.2.1: bytes=32 time=3ms TTL=64', kind: 'output' },
        { text: '  Reply from 192.0.2.1: bytes=32 time=2ms TTL=64', kind: 'output' },
        { text: 'Summary: 3 sent, 3 received, 0% loss (average 2.3ms)', kind: 'system' },
      ],
    };
  }

  if (cmd === 'tracert' || cmd === 'traceroute') {
    const target = arg || 'lab-web';
    return {
      lines: [
        { text: `Simulated route trace to ${target} [198.51.100.10]:`, kind: 'accent' },
        { text: '  1   1 ms   1 ms   192.0.2.1     (Lab Gateway)', kind: 'output' },
        { text: '  2   3 ms   2 ms   198.51.100.1  (Primary Firewall)', kind: 'output' },
        { text: '  3   4 ms   4 ms   198.51.100.10 (Simulated Web Server)', kind: 'output' },
        { text: 'Trace complete.', kind: 'system' },
      ],
    };
  }

  if (cmd === 'nslookup') {
    const host = arg || 'cyber-nexus.lab';
    return {
      lines: [
        { text: 'Server:  sandbox-dns.lab  (198.51.100.53)', kind: 'system' },
        { text: `Name:    ${host}`, kind: 'accent' },
        { text: 'Address: 198.51.100.10 (Simulated Documentation IP)', kind: 'output' },
      ],
    };
  }

  if (cmd === 'netstat') {
    return {
      lines: [
        { text: 'Proto  Local Address        State        Service (Simulated)', kind: 'accent' },
        { text: 'TCP    192.0.2.42:443       LISTENING    HTTPS Web Server', kind: 'output' },
        { text: 'TCP    192.0.2.42:22        LISTENING    SSH (Key Auth Only)', kind: 'output' },
        { text: 'UDP    192.0.2.42:53        OPEN         Local DNS Resolver', kind: 'output' },
      ],
    };
  }

  // System info & processes
  if (cmd === 'systeminfo' || cmd === 'uname') {
    return {
      lines:
        shell === 'bash' || cmd === 'uname'
          ? [{ text: 'Linux linux-lab-01 6.8.0-sandbox #1 SMP x86_64 GNU/Linux', kind: 'accent' }]
          : [
              { text: 'Host Name          : WIN-LAB-WS01 (Simulated)', kind: 'accent' },
              { text: 'OS Name            : Sandbox Workstation Enterprise', kind: 'output' },
              { text: 'OS Version         : Educational Build 26.12', kind: 'output' },
              { text: 'Total Memory       : 32,768 MB', kind: 'output' },
              { text: 'Firewall Policy    : Enabled (Deny-by-Default)', kind: 'output' },
            ],
    };
  }

  if (cmd === 'get-process' || cmd === 'ps') {
    return {
      lines: [
        { text: 'PID    USER       CPU%   MEM%   PROCESS (Simulated)', kind: 'accent' },
        { text: '1024   system     1.2    2.4    firewall_guard', kind: 'output' },
        { text: '1180   student    0.8    1.9    cyber_shell', kind: 'output' },
        { text: '1342   service    2.1    3.2    tls_proxy', kind: 'output' },
        { text: '1508   system     0.4    1.1    log_collector', kind: 'output' },
      ],
    };
  }

  // Filesystem commands
  if (cmd === 'pwd') {
    return {
      lines: [
        {
          text: shell === 'bash' ? '/home/student/cyber-lab' : 'C:\\Users\\Student',
          kind: 'accent',
        },
      ],
    };
  }

  if (cmd === 'dir' || cmd === 'ls' || cmd === 'get-childitem') {
    if (cmd === 'ls' && shell === 'cmd') {
      return {
        lines: [{ text: "'ls' is not recognized as an internal or external command.", kind: 'error' }],
        detectedError: 'Used Linux "ls" command inside Windows CMD.',
        hint: 'In Windows CMD, use "dir" to list files instead of "ls".',
      };
    }
    const files = Object.keys(VIRTUAL_FILES);
    return {
      lines: [
        { text: shell === 'bash' ? 'Directory /home/student/cyber-lab:' : 'Directory of C:\\Users\\Student:', kind: 'accent' },
        ...files.map((name) => ({
          text:
            shell === 'bash'
              ? `-rw-r--r--  1 student student  ${String(VIRTUAL_FILES[name].length).padStart(4, ' ')}  ${name}`
              : `2026-12-26  02:30 AM   ${String(VIRTUAL_FILES[name].length).padStart(5, ' ')}  ${name}`,
          kind: 'output' as const,
        })),
      ],
    };
  }

  if (cmd === 'cat' || cmd === 'type' || cmd === 'get-content') {
    const file = arg.trim();
    if (!file) {
      return {
        lines: [{ text: `Usage: ${cmd} <filename>  (try: ${cmd} readme.txt)`, kind: 'warning' }],
        detectedError: `Missing filename argument for "${cmd}".`,
        hint: `Specify a virtual file such as "readme.txt" or "auth.log".`,
      };
    }
    const content = VIRTUAL_FILES[file];
    if (!content) {
      return {
        lines: [{ text: `File not found in virtual lab: ${file}`, kind: 'error' }],
        detectedError: `File "${file}" does not exist in the simulated directory.`,
        hint: `Run "${shell === 'bash' ? 'ls -la' : 'dir'}" to view available sample files.`,
      };
    }
    return {
      lines: content.split('\n').map((l) => ({ text: l, kind: 'output' })),
    };
  }

  if (cmd === 'grep') {
    const tokens = arg.split(/\s+/);
    const pattern = tokens[0];
    const file = tokens[1];
    if (!pattern || !file) {
      return {
        lines: [{ text: 'Usage: grep <KEYWORD> <filename>  (example: grep WARNING auth.log)', kind: 'warning' }],
        detectedError: 'Incomplete grep arguments.',
        hint: 'Try: grep WARNING auth.log',
      };
    }
    const content = VIRTUAL_FILES[file];
    if (!content) {
      return {
        lines: [{ text: `grep: ${file}: No such file in virtual lab`, kind: 'error' }],
        detectedError: `File "${file}" not found.`,
        hint: 'Run "ls -la" to inspect available sample logs.',
      };
    }
    const hits = content.split('\n').filter((l) => l.toLowerCase().includes(pattern.toLowerCase()));
    return {
      lines:
        hits.length > 0
          ? hits.map((h) => ({ text: h, kind: 'accent' as const }))
          : [{ text: `No matches found for "${pattern}" in ${file}.`, kind: 'system' }],
    };
  }

  if (cmd === 'sha256sum') {
    const file = arg.trim() || 'readme.txt';
    if (!VIRTUAL_FILES[file]) {
      return {
        lines: [{ text: `sha256sum: ${file}: No such file`, kind: 'error' }],
        detectedError: `File "${file}" not found.`,
        hint: 'Try: sha256sum readme.txt',
      };
    }
    const sampleHash = '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069';
    return {
      lines: [
        { text: `${sampleHash}  ${file}  (educational demo hash)`, kind: 'accent' },
        { text: 'Compare hashes with the trusted publisher checksum to confirm integrity.', kind: 'system' },
      ],
    };
  }

  if (cmd === 'chmod') {
    const mode = parts[1];
    const file = parts[2];
    if (!mode || !file) {
      return {
        lines: [{ text: 'Usage: chmod <permissions> <filename>  (example: chmod 600 notes.txt)', kind: 'warning' }],
        detectedError: 'Incomplete chmod arguments.',
        hint: 'Specify a permission mode and virtual file, e.g., chmod 600 notes.txt',
      };
    }
    if (!VIRTUAL_FILES[file]) {
      return {
        lines: [{ text: `chmod: cannot access '${file}': No such file in virtual lab`, kind: 'error' }],
        detectedError: `File "${file}" not found.`,
        hint: 'Run "ls -la" to inspect available sample files.',
      };
    }
    return {
      lines: [
        { text: `Simulated permissions updated: ${file} -> mode ${mode}`, kind: 'accent' },
        { text: 'Tip: 600 restricts a file to owner read/write only (principle of least privilege).', kind: 'system' },
      ],
    };
  }

  if (cmd === 'python' || cmd === 'python3') {
    const script = parts[1] || '';
    if (script === 'log_parser.py') {
      return {
        lines: [
          { text: 'Running safe virtual script: log_parser.py', kind: 'system' },
          { text: 'Found 2 warning entries to review.', kind: 'accent' },
        ],
      };
    }
    return {
      lines: [
        { text: 'Simulated Python 3.12 sandbox — try: python3 log_parser.py', kind: 'system' },
      ],
    };
  }

  if (cmd === 'echo') {
    return {
      lines: [{ text: arg || '', kind: 'output' }],
    };
  }

  if (cmd === 'cd') {
    return {
      lines: [{ text: `Working directory remains ${shell === 'bash' ? '/home/student/cyber-lab' : 'C:\\Users\\Student'} (single-folder sandbox).`, kind: 'system' }],
    };
  }

  // Fallback with helpful cross-shell detection
  return {
    lines: [
      {
        text: `${shell === 'cmd' ? `'${cmd}' is not recognized as a valid CMD command.` : shell === 'powershell' ? `${cmd} : The term '${cmd}' is not recognized as a cmdlet.` : `bash: ${cmd}: command not found`}`,
        kind: 'error',
      },
      {
        text: 'Hint: Type "help" to list valid commands, or click "Ask AI Tutor to Fix" below.',
        kind: 'system',
      },
    ],
    detectedError: `Unknown ${shell.toUpperCase()} command "${trimmed}".`,
    hint: `Check spelling or type "help" to inspect safe commands supported in ${shell.toUpperCase()}.`,
  };
}
