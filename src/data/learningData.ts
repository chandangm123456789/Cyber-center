import type {
  AchievementDef,
  CommandEntry,
  LabChallenge,
  LearningModule,
  SimulatedWifiNetwork,
} from '../types';

export function getLevelInfo(xp: number) {
  const thresholds = [
    { level: 1, title: 'Cyber Recruit', min: 0, max: 200 },
    { level: 2, title: 'Terminal Cadet', min: 200, max: 500 },
    { level: 3, title: 'Network Analyst', min: 500, max: 900 },
    { level: 4, title: 'Defense Specialist', min: 900, max: 1400 },
    { level: 5, title: 'Security Architect', min: 1400, max: 2100 },
    { level: 6, title: 'Cyber Sentinel', min: 2100, max: 3000 },
  ];
  const current =
    [...thresholds].reverse().find((t) => xp >= t.min) ?? thresholds[0];
  const span = Math.max(1, current.max - current.min);
  const progressPct = Math.min(100, Math.round(((xp - current.min) / span) * 100));
  return { ...current, xp, progressPct };
}

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'ethical-hacking',
    order: 1,
    title: 'Ethical Hacking Fundamentals',
    category: 'Foundations',
    level: 'Beginner',
    xpReward: 80,
    summary:
      'Understand authorization, the CIA triad (Confidentiality, Integrity, Availability), and how defenders think proactively.',
    lessons: [
      {
        heading: 'Authorization First',
        body: 'Ethical hackers always work with explicit written permission inside defined boundaries. Testing a system you do not own or have permission to audit is illegal and unethical.',
      },
      {
        heading: 'The CIA Triad',
        body: 'Every security control protects Confidentiality (keeping secrets private), Integrity (preventing tampering), or Availability (keeping services online for legitimate users).',
      },
    ],
    practiceCommand: {
      shell: 'bash',
      command: 'whoami',
      explanation: 'Checks your active user identity so you always know what permissions your session holds.',
    },
    takeaways: [
      'Written permission separates ethical security testing from unauthorized intrusion.',
      'Defense focuses on reducing risk across people, processes, and technology.',
    ],
  },
  {
    id: 'networking-fundamentals',
    order: 2,
    title: 'Networking Fundamentals',
    category: 'Networks',
    level: 'Beginner',
    xpReward: 90,
    summary:
      'Learn IP addresses, ports, DNS, TCP/UDP handshakes, and how packets travel between devices.',
    lessons: [
      {
        heading: 'IP Addresses & Subnets',
        body: 'An IP address identifies a device on a network, while a subnet mask groups neighboring devices together. Gateways forward traffic outside the local subnet.',
      },
      {
        heading: 'Ports & DNS',
        body: 'DNS translates human-friendly names into IP addresses. Ports route traffic to specific services (like port 443 for HTTPS web traffic).',
      },
    ],
    practiceCommand: {
      shell: 'cmd',
      command: 'ipconfig',
      explanation: 'Displays your simulated Windows IP address, subnet mask, and default gateway.',
    },
    takeaways: [
      'DNS resolves names to IP addresses before connections start.',
      'Closing unused ports shrinks the attack surface of any host.',
    ],
  },
  {
    id: 'windows-cmd-masterclass',
    order: 3,
    title: 'Windows CMD Masterclass',
    category: 'Systems',
    level: 'Beginner',
    xpReward: 90,
    summary:
      'Master everyday Windows Command Prompt navigation, file inspection, and authorized diagnostics.',
    lessons: [
      {
        heading: 'Navigating Files Safely',
        body: 'Commands like dir, cd, and type let you inspect directories and read plain-text logs quickly without clicking through deep folders.',
      },
      {
        heading: 'System Inspection',
        body: 'Using hostname, whoami, and systeminfo helps administrators verify patch status, OS version, and user context during troubleshooting.',
      },
    ],
    practiceCommand: {
      shell: 'cmd',
      command: 'systeminfo',
      explanation: 'Shows summarized OS build, memory, and patch details on the simulated Windows workstation.',
    },
    takeaways: [
      'Use quotes around folder names that contain spaces.',
      'Combine ipconfig and ping for fast local connectivity checks.',
    ],
  },
  {
    id: 'linux-terminal-masterclass',
    order: 4,
    title: 'Linux Terminal Masterclass',
    category: 'Systems',
    level: 'Beginner',
    xpReward: 100,
    summary:
      'Build confidence with Bash navigation, file permissions (rwx), process monitoring, and log filtering.',
    lessons: [
      {
        heading: 'Everything Is a File',
        body: 'Linux exposes configuration, logs, and even system status cleanly inside directories like /etc and /var/log, making text tools like cat and grep remarkably powerful.',
      },
      {
        heading: 'File Permissions',
        body: 'Each file assigns read (r), write (w), and execute (x) permissions to owner, group, and others. Following least privilege prevents accidental or unauthorized changes.',
      },
    ],
    practiceCommand: {
      shell: 'bash',
      command: 'ls -la',
      explanation: 'Lists all files (including hidden dotfiles) with permissions, owner, and sizes.',
    },
    takeaways: [
      'Use pwd anytime you lose track of your working directory.',
      'Avoid granting broad 777 permissions on shared servers.',
    ],
  },
  {
    id: 'wifi-security',
    order: 5,
    title: 'Wi-Fi Security',
    category: 'Wireless',
    level: 'Beginner',
    xpReward: 100,
    summary:
      'Understand SSID, BSSID, WPA2 vs WPA3, weak password risks, and how to harden your own router.',
    lessons: [
      {
        heading: 'Encryption Standards',
        body: 'Open and WEP networks leave traffic exposed. Modern home and school networks should use WPA2-AES (CCMP) or WPA3-SAE to protect wireless frames.',
      },
      {
        heading: 'Authorized Self-Inspection',
        body: 'On your own Windows computer, you can view active connection details with netsh wlan show interfaces and list your saved network names safely with netsh wlan show profiles.',
      },
    ],
    practiceCommand: {
      shell: 'cmd',
      command: 'netsh wlan show interfaces',
      explanation: 'Inspects signal strength, band, radio type, and security protocol of your active simulated Wi-Fi adapter.',
    },
    takeaways: [
      'Disable WPS and change default router admin passwords immediately.',
      'Practice wireless audits inside the dedicated Wi-Fi Security Lab.',
    ],
  },
  {
    id: 'web-security',
    order: 6,
    title: 'Web Security',
    category: 'Applications',
    level: 'Intermediate',
    xpReward: 110,
    summary:
      'Learn how HTTPS protects requests and how developers stop SQL injection, XSS, and broken access control.',
    lessons: [
      {
        heading: 'Never Trust Raw Input',
        body: 'Injection bugs happen when user text is concatenated directly into database queries or HTML pages. Parameterized queries and output escaping prevent these classes of bugs.',
      },
      {
        heading: 'Secure Cookies & Sessions',
        body: 'Web apps should enforce HTTPS and protect session cookies with HttpOnly, Secure, and SameSite flags.',
      },
    ],
    practiceCommand: {
      shell: 'bash',
      command: 'cat web_security_notes.txt',
      explanation: 'Reads a sample checklist of defensive web headers and safe input rules.',
    },
    takeaways: [
      'Always use parameterized SQL statements instead of string concatenation.',
      'Escape untrusted text before displaying it in a browser.',
    ],
  },
  {
    id: 'password-security',
    order: 7,
    title: 'Password Security',
    category: 'Identity',
    level: 'Beginner',
    xpReward: 80,
    summary:
      'Master passphrase entropy, password managers, hashing with salts, and phishing-resistant MFA.',
    lessons: [
      {
        heading: 'Length Beats Complexity Tricks',
        body: 'A random four-word passphrase is dramatically stronger and easier to remember than a short word with one swapped symbol.',
      },
      {
        heading: 'Hashing & Salting',
        body: 'Well-engineered websites never store plain-text passwords; they store slow salted hashes (like Argon2 or bcrypt) so breaches do not expose reusable credentials.',
      },
    ],
    practiceCommand: {
      shell: 'powershell',
      command: 'Get-Date',
      explanation: 'Simple PowerShell warm-up cmdlet before reviewing your password rotation schedule.',
    },
    takeaways: [
      'Use a unique password for every service—never reuse credentials.',
      'Enable passkeys or authenticator-app MFA wherever supported.',
    ],
  },
  {
    id: 'cryptography',
    order: 8,
    title: 'Cryptography',
    category: 'Defense',
    level: 'Intermediate',
    xpReward: 110,
    summary:
      'Compare symmetric encryption (AES), asymmetric keys (RSA/ECC), cryptographic hashes (SHA-256), and TLS.',
    lessons: [
      {
        heading: 'Symmetric vs Asymmetric',
        body: 'Symmetric ciphers like AES use one shared secret key for high-speed encryption. Asymmetric crypto uses a public/private key pair to exchange secrets safely over untrusted networks.',
      },
      {
        heading: 'Integrity with Hashes',
        body: 'SHA-256 creates a unique digital fingerprint for a file. Changing even one character completely changes the hash value.',
      },
    ],
    practiceCommand: {
      shell: 'bash',
      command: 'sha256sum readme.txt',
      explanation: 'Generates a sample integrity hash so you can verify a file was not modified.',
    },
    takeaways: [
      'Encryption keeps data confidential; hashing proves integrity.',
      'Never invent custom cryptography—rely on audited standards.',
    ],
  },
  {
    id: 'penetration-testing-fundamentals',
    order: 9,
    title: 'Penetration Testing Fundamentals',
    category: 'Methodology',
    level: 'Intermediate',
    xpReward: 120,
    summary:
      'Study the structured lifecycle of an authorized security assessment: scoping, discovery, validation, reporting, and remediation.',
    lessons: [
      {
        heading: 'Scoping & Rules of Engagement',
        body: 'Professional assessments begin with clear scope documents defining allowed targets, testing windows, and emergency contacts.',
      },
      {
        heading: 'Actionable Reporting',
        body: 'A great security report explains impact clearly, provides reproducible evidence, and prioritizes practical fixes for engineers.',
      },
    ],
    practiceCommand: {
      shell: 'bash',
      command: 'scan-demo',
      explanation: 'Runs a safe fictional posture check across simulated lab nodes.',
    },
    takeaways: [
      'Good documentation creates far more value than noisy scans.',
      'Always re-test after fixes are deployed to confirm remediation.',
    ],
  },
  {
    id: 'digital-forensics',
    order: 10,
    title: 'Digital Forensics',
    category: 'Investigation',
    level: 'Advanced',
    xpReward: 130,
    summary:
      'Explore timelines, log preservation, chain of custody, and how analysts reconstruct incidents accurately.',
    lessons: [
      {
        heading: 'Preserve Before Analyzing',
        body: 'Forensic analysts work on verified copies (confirmed with hashes) so original logs and evidence stay untouched.',
      },
      {
        heading: 'Correlating Timelines',
        body: 'Comparing timestamps across authentication logs, firewall alerts, and web servers reveals the exact sequence of events.',
      },
    ],
    practiceCommand: {
      shell: 'bash',
      command: 'grep WARNING auth.log',
      explanation: 'Filters a simulated authentication log to locate suspicious or failed test entries.',
    },
    takeaways: [
      'Consistent UTC timestamps make multi-system log reviews accurate.',
      'Keep clear notes recording every step of an investigation.',
    ],
  },
  {
    id: 'cybersecurity-tools-education',
    order: 11,
    title: 'Cybersecurity Tools Education',
    category: 'Tooling',
    level: 'Intermediate',
    xpReward: 100,
    summary:
      'Learn what standard defensive tools—like packet analyzers, SIEMs, firewalls, and vulnerability scanners—do conceptually.',
    lessons: [
      {
        heading: 'Understand Before Running',
        body: 'Tools only automate concepts you already understand. Knowing how TCP, DNS, and HTTP work lets you interpret any analyzer output correctly.',
      },
      {
        heading: 'Defensive Visibility',
        body: 'SIEM platforms aggregate logs so defenders can spot repeated errors, unusual spikes, and misconfigurations in one timeline.',
      },
    ],
    practiceCommand: {
      shell: 'powershell',
      command: 'Get-Process',
      explanation: 'Lists running processes on the simulated Windows workstation for baseline review.',
    },
    takeaways: [
      'Only run inspection utilities on systems you are authorized to monitor.',
      'Baseline normal behavior so anomalies stand out quickly.',
    ],
  },
  {
    id: 'vulnerability-assessment',
    order: 12,
    title: 'Vulnerability Assessment',
    category: 'Risk',
    level: 'Intermediate',
    xpReward: 110,
    summary:
      'Discover how teams track CVEs, score severity fairly, patch critical exposure first, and verify defenses.',
    lessons: [
      {
        heading: 'Prioritizing Risk',
        body: 'Not every warning carries equal risk. Internet-facing systems running outdated software with known issues move to the front of the patching queue.',
      },
      {
        heading: 'Continuous Hygiene',
        body: 'Asset inventories—knowing what computers, routers, and apps actually exist—are the foundation of every effective vulnerability program.',
      },
    ],
    practiceCommand: {
      shell: 'cmd',
      command: 'netstat',
      explanation: 'Displays active simulated connections and listening services for quick review.',
    },
    takeaways: [
      'Patch management stops the majority of automated opportunistic incidents.',
      'Remove unused services to shrink future patching burden.',
    ],
  },
  {
    id: 'security-awareness',
    order: 13,
    title: 'Security Awareness',
    category: 'Human Factor',
    level: 'Beginner',
    xpReward: 80,
    summary:
      'Recognize social engineering, pretexting, urgency traps, shoulder surfing, and safe reporting habits.',
    lessons: [
      {
        heading: 'Pause & Verify',
        body: 'Social engineering targets human helpfulness and urgency rather than software code. Verifying unusual requests over a second trusted channel stops most scams.',
      },
      {
        heading: 'Blameless Reporting',
        body: 'Teams stay safer when everyone feels comfortable reporting a suspicious click immediately instead of hiding it.',
      },
    ],
    practiceCommand: {
      shell: 'bash',
      command: 'tips',
      explanation: 'Displays quick everyday cybersecurity awareness habits right in the terminal.',
    },
    takeaways: [
      'Hover links and inspect sender domains before trusting urgent notices.',
      'Never share one-time MFA verification codes with anyone.',
    ],
  },
  {
    id: 'python-for-cybersecurity',
    order: 14,
    title: 'Python for Cybersecurity',
    category: 'Automation',
    level: 'Advanced',
    xpReward: 140,
    summary:
      'Use clean Python scripts conceptually for log parsing, hash verification, safe input checks, and defensive automation.',
    lessons: [
      {
        heading: 'Automating Boring Audits',
        body: 'Security engineers write small scripts to parse thousands of log lines, summarize failed logins, and compare SHA-256 checksums against known-good lists.',
      },
      {
        heading: 'Defensive Coding Mindset',
        body: 'Handle errors gracefully, validate file paths, never hardcode secret tokens inside scripts, and load credentials safely from environment variables.',
      },
    ],
    practiceCommand: {
      shell: 'bash',
      command: 'cat log_parser.py',
      explanation: 'Inspects a safe educational Python snippet that counts warning events in a log file.',
    },
    takeaways: [
      'Keep scripts readable, well-commented, and free of hardcoded secrets.',
      'Use standard libraries like hashlib and re for quick defensive utilities.',
    ],
  },
];

export const COMMAND_LIBRARY: CommandEntry[] = [
  // Basic CMD
  {
    id: 'cmd-dir',
    command: 'dir',
    shell: 'cmd',
    category: 'Basic CMD',
    summary: 'Lists files and folders inside the current Windows directory.',
    example: 'dir',
    parts: [{ token: 'dir', desc: 'Displays directory entries, sizes, and timestamps.' }],
    safeNote: 'Read-only directory listing command.',
  },
  {
    id: 'cmd-type',
    command: 'type readme.txt',
    shell: 'cmd',
    category: 'Basic CMD',
    summary: 'Prints the contents of a plain-text file inside the CMD window.',
    example: 'type readme.txt',
    parts: [
      { token: 'type', desc: 'Reads and prints text file content.' },
      { token: 'readme.txt', desc: 'Target sample text file.' },
    ],
    safeNote: 'Read-only inspection of local files.',
  },
  {
    id: 'cmd-whoami',
    command: 'whoami',
    shell: 'cmd',
    category: 'Basic CMD',
    summary: 'Displays your current user account and privilege context.',
    example: 'whoami',
    parts: [{ token: 'whoami', desc: 'Outputs active username.' }],
    safeNote: 'Essential habit to verify session identity.',
  },
  // Windows Networking
  {
    id: 'cmd-ipconfig',
    command: 'ipconfig',
    shell: 'cmd',
    category: 'Windows Networking',
    summary: 'Displays IP address, subnet mask, and default gateway configuration.',
    example: 'ipconfig',
    parts: [{ token: 'ipconfig', desc: 'Inspects local network adapter addressing.' }],
    safeNote: 'Authorized local troubleshooting command.',
  },
  {
    id: 'cmd-ping',
    command: 'ping lab-gateway',
    shell: 'cmd',
    category: 'Windows Networking',
    summary: 'Tests basic reachability and round-trip latency to a host.',
    example: 'ping lab-gateway',
    parts: [
      { token: 'ping', desc: 'Sends small echo checks.' },
      { token: 'lab-gateway', desc: 'Simulated target hostname inside the sandbox.' },
    ],
    safeNote: 'Keep pings directed to authorized lab or local hosts.',
  },
  {
    id: 'cmd-netstat',
    command: 'netstat',
    shell: 'cmd',
    category: 'Windows Networking',
    summary: 'Shows active connections and listening ports on the machine.',
    example: 'netstat',
    parts: [{ token: 'netstat', desc: 'Displays current network socket table.' }],
    safeNote: 'Great for spotting unexpected background services.',
  },
  {
    id: 'cmd-nslookup',
    command: 'nslookup cyber-nexus.lab',
    shell: 'cmd',
    category: 'Windows Networking',
    summary: 'Queries DNS to translate a domain name into its IP address.',
    example: 'nslookup cyber-nexus.lab',
    parts: [
      { token: 'nslookup', desc: 'Runs a DNS resolution check.' },
      { token: 'cyber-nexus.lab', desc: 'Fictional lab domain name.' },
    ],
    safeNote: 'Read-only DNS diagnostic utility.',
  },
  {
    id: 'cmd-tracert',
    command: 'tracert lab-web',
    shell: 'cmd',
    category: 'Windows Networking',
    summary: 'Maps each network router hop between your machine and a destination.',
    example: 'tracert lab-web',
    parts: [
      { token: 'tracert', desc: 'Measures hop-by-hop routing path.' },
      { token: 'lab-web', desc: 'Simulated lab server target.' },
    ],
    safeNote: 'Useful for learning how routing paths behave.',
  },
  // Linux Commands
  {
    id: 'bash-ls',
    command: 'ls -la',
    shell: 'bash',
    category: 'Linux Commands',
    summary: 'Lists all files including hidden ones with full permission flags.',
    example: 'ls -la',
    parts: [
      { token: 'ls', desc: 'Lists directory contents.' },
      { token: '-l', desc: 'Uses long detailed format with permissions.' },
      { token: '-a', desc: 'Includes hidden dotfiles starting with .' },
    ],
    safeNote: 'Safe read-only Linux inspection command.',
  },
  {
    id: 'bash-pwd',
    command: 'pwd',
    shell: 'bash',
    category: 'Linux Commands',
    summary: 'Prints the exact absolute path of your current working directory.',
    example: 'pwd',
    parts: [{ token: 'pwd', desc: 'Print working directory.' }],
    safeNote: 'Always double-check your directory before editing files.',
  },
  {
    id: 'bash-cat',
    command: 'cat auth.log',
    shell: 'bash',
    category: 'Linux Commands',
    summary: 'Reads and prints the contents of a file in the Linux shell.',
    example: 'cat auth.log',
    parts: [
      { token: 'cat', desc: 'Concatenates and outputs file content.' },
      { token: 'auth.log', desc: 'Sample simulated authentication log.' },
    ],
    safeNote: 'Read-only inspection of log entries.',
  },
  {
    id: 'bash-grep',
    command: 'grep WARNING auth.log',
    shell: 'bash',
    category: 'Linux Commands',
    summary: 'Searches text files for lines matching a pattern or severity keyword.',
    example: 'grep WARNING auth.log',
    parts: [
      { token: 'grep', desc: 'Pattern matching text filter.' },
      { token: 'WARNING', desc: 'Keyword to search for.' },
      { token: 'auth.log', desc: 'Simulated log file to inspect.' },
    ],
    safeNote: 'Cornerstone tool for defensive log triage.',
  },
  {
    id: 'bash-uname',
    command: 'uname -a',
    shell: 'bash',
    category: 'Linux Commands',
    summary: 'Displays kernel name, hostname, architecture, and OS version.',
    example: 'uname -a',
    parts: [
      { token: 'uname', desc: 'Prints system kernel information.' },
      { token: '-a', desc: 'Shows all available fields.' },
    ],
    safeNote: 'Helps verify whether a host needs kernel updates.',
  },
  // System Admin
  {
    id: 'cmd-sysinfo',
    command: 'systeminfo',
    shell: 'cmd',
    category: 'System Admin',
    summary: 'Outputs summarized hardware, OS build, and memory details.',
    example: 'systeminfo',
    parts: [{ token: 'systeminfo', desc: 'Aggregates local Windows system metadata.' }],
    safeNote: 'Helpful for asset inventory and patch audits.',
  },
  {
    id: 'ps-process',
    command: 'Get-Process',
    shell: 'powershell',
    category: 'System Admin',
    summary: 'Lists currently running processes with CPU and memory snapshots.',
    example: 'Get-Process',
    parts: [{ token: 'Get-Process', desc: 'PowerShell cmdlet for process inspection.' }],
    safeNote: 'Read-only baseline inspection cmdlet.',
  },
  {
    id: 'ps-netadapter',
    command: 'Get-NetAdapter',
    shell: 'powershell',
    category: 'System Admin',
    summary: 'Shows installed network interfaces, status, and link speeds.',
    example: 'Get-NetAdapter',
    parts: [{ token: 'Get-NetAdapter', desc: 'Inspects network hardware adapters.' }],
    safeNote: 'Authorized local network status check.',
  },
  {
    id: 'bash-ps',
    command: 'ps aux',
    shell: 'bash',
    category: 'System Admin',
    summary: 'Shows a snapshot of running Linux processes and owners.',
    example: 'ps aux',
    parts: [
      { token: 'ps', desc: 'Process status utility.' },
      { token: 'aux', desc: 'Shows all users and detailed columns.' },
    ],
    safeNote: 'Use for spotting unexpected services on your own machine.',
  },
  // Wi-Fi Configuration (Strictly Authorized & Safe)
  {
    id: 'wifi-interfaces',
    command: 'netsh wlan show interfaces',
    shell: 'cmd',
    category: 'Wi-Fi Configuration',
    summary: 'Displays your active Wi-Fi adapter signal strength, band, and encryption.',
    example: 'netsh wlan show interfaces',
    parts: [
      { token: 'netsh', desc: 'Windows network shell utility.' },
      { token: 'wlan', desc: 'Wireless LAN context.' },
      { token: 'show interfaces', desc: 'Displays current adapter state and cipher.' },
    ],
    safeNote: 'Safe read-only check for your own device.',
  },
  {
    id: 'wifi-profiles',
    command: 'netsh wlan show profiles',
    shell: 'cmd',
    category: 'Wi-Fi Configuration',
    summary: 'Lists the names of Wi-Fi networks saved on your own computer.',
    example: 'netsh wlan show profiles',
    parts: [
      { token: 'netsh wlan', desc: 'Windows Wi-Fi settings tool.' },
      { token: 'show profiles', desc: 'Lists saved network names only (no passwords).' },
    ],
    safeNote: 'Helps you spot and clean up old untrusted saved networks.',
  },
  {
    id: 'wifi-drivers',
    command: 'netsh wlan show drivers',
    shell: 'cmd',
    category: 'Wi-Fi Configuration',
    summary: 'Verifies which radio types and security standards (e.g. WPA3) your card supports.',
    example: 'netsh wlan show drivers',
    parts: [
      { token: 'show drivers', desc: 'Lists supported wireless capabilities.' },
    ],
    safeNote: 'Check if your own adapter supports WPA3 protection.',
  },
  // Cybersecurity Education
  {
    id: 'edu-scan',
    command: 'scan-demo',
    shell: 'bash',
    category: 'Cybersecurity Education',
    summary: 'Runs a completely safe simulated posture audit inside Cyber Nexus.',
    example: 'scan-demo',
    parts: [{ token: 'scan-demo', desc: 'Safe exhibition simulator (no real hosts touched).' }],
    safeNote: '100% fictional local educational simulation.',
  },
  {
    id: 'edu-hash',
    command: 'sha256sum readme.txt',
    shell: 'bash',
    category: 'Cybersecurity Education',
    summary: 'Computes a SHA-256 fingerprint to verify a file has not been altered.',
    example: 'sha256sum readme.txt',
    parts: [
      { token: 'sha256sum', desc: 'Calculates cryptographic file digest.' },
      { token: 'readme.txt', desc: 'Sample file inside the virtual lab.' },
    ],
    safeNote: 'Essential for verifying software downloads.',
  },
  {
    id: 'edu-status',
    command: 'status',
    shell: 'cmd',
    category: 'Cybersecurity Education',
    summary: 'Prints active simulated firewall, encryption, and zero-trust posture.',
    example: 'status',
    parts: [{ token: 'status', desc: 'Displays Cyber Nexus defense dashboard summary.' }],
    safeNote: 'Shows local simulation posture only.',
  },
];

export const SIMULATED_WIFI_NETWORKS: SimulatedWifiNetwork[] = [
  {
    id: 'ap-home',
    ssid: 'HomeMesh_5G',
    bssid: '02:AB:44:10:9F:01',
    band: '5 GHz',
    channel: 36,
    signalPct: 92,
    security: 'WPA2-AES',
    auth: 'PSK',
    wpsEnabled: true,
    riskLevel: 'moderate',
    notes: 'Uses strong AES encryption, but WPS is still turned on and could expose the router to PIN guessing.',
    fixes: ['Disable WPS in router settings', 'Upgrade to WPA3-SAE if all devices support it'],
  },
  {
    id: 'ap-cafe',
    ssid: 'CoffeeShop_Open',
    bssid: '02:CD:88:21:4A:12',
    band: '2.4 GHz',
    channel: 6,
    signalPct: 68,
    security: 'Open',
    auth: 'None',
    wpsEnabled: false,
    riskLevel: 'critical',
    notes: 'Unencrypted open network! Anyone nearby could observe unencrypted traffic or impersonate the hotspot name.',
    fixes: ['Avoid sensitive logins without HTTPS/VPN', 'Enable Enhanced Open (OWE) or WPA3 for guest access'],
  },
  {
    id: 'ap-legacy',
    ssid: 'Legacy_Router_02',
    bssid: '02:EF:11:7C:3B:04',
    band: '2.4 GHz',
    channel: 1,
    signalPct: 54,
    security: 'WEP',
    auth: 'Shared Key',
    wpsEnabled: true,
    riskLevel: 'critical',
    notes: 'WEP is completely obsolete and offers almost no protection against modern analysis tools.',
    fixes: ['Retire WEP immediately', 'Switch router to WPA2-AES or WPA3-SAE', 'Update router firmware'],
  },
  {
    id: 'ap-lab',
    ssid: 'Lab_WPA3_Core',
    bssid: '02:99:30:F1:5E:88',
    band: '6 GHz',
    channel: 45,
    signalPct: 86,
    security: 'WPA3-SAE',
    auth: 'SAE',
    wpsEnabled: false,
    riskLevel: 'low',
    notes: 'Exemplary configuration using WPA3 Simultaneous Authentication of Equals (SAE) with WPS disabled.',
    fixes: ['Maintain scheduled firmware updates'],
  },
  {
    id: 'ap-tkip',
    ssid: 'OldOffice_Net',
    bssid: '02:77:65:AA:09:20',
    band: '2.4 GHz',
    channel: 11,
    signalPct: 47,
    security: 'WPA2-TKIP',
    auth: 'PSK',
    wpsEnabled: false,
    riskLevel: 'moderate',
    notes: 'TKIP is a legacy compatibility cipher that reduces security and speed compared to AES (CCMP).',
    fixes: ['Disable TKIP fallback and enforce AES (CCMP) only'],
  },
  {
    id: 'ap-iot',
    ssid: 'Campus_Guest_Iso',
    bssid: '02:55:92:18:D4:77',
    band: '5 GHz',
    channel: 149,
    signalPct: 79,
    security: 'WPA2-AES',
    auth: '802.1X',
    wpsEnabled: false,
    riskLevel: 'low',
    notes: 'Well-isolated enterprise guest network using per-user authentication and strong AES encryption.',
    fixes: ['Continue periodic access reviews'],
  },
];

export const LAB_CHALLENGES: LabChallenge[] = [
  {
    id: 'chal-win-ip',
    title: 'Inspect Workstation Addressing',
    environment: 'Windows VM',
    difficulty: 'Beginner',
    xpReward: 70,
    objective: 'Run the Windows network command in CMD to discover the simulated workstation IP address.',
    hint: 'Use the standard Windows configuration command starting with "ip".',
    shell: 'cmd',
    suggestedCommand: 'ipconfig',
    answerCheck: '192.0.2',
    explanation: 'You located the sandbox RFC-5737 test subnet IP (192.0.2.42) using ipconfig.',
  },
  {
    id: 'chal-win-wifi',
    title: 'Audit Your Own Saved Wi-Fi Profiles',
    environment: 'Windows VM',
    difficulty: 'Beginner',
    xpReward: 80,
    objective: 'List saved Wi-Fi profile names safely (no passwords) on the simulated Windows machine.',
    hint: 'Try netsh wlan show profiles.',
    shell: 'cmd',
    suggestedCommand: 'netsh wlan show profiles',
    answerCheck: 'profiles',
    explanation: 'Listing saved profile names lets you clean up forgotten or insecure public hotspots.',
  },
  {
    id: 'chal-linux-logs',
    title: 'Spot Suspicious Auth Warnings',
    environment: 'Linux VM',
    difficulty: 'Beginner',
    xpReward: 90,
    objective: 'Filter the simulated Linux auth.log file to find WARNING entries.',
    hint: 'Use grep with the keyword WARNING and filename auth.log.',
    shell: 'bash',
    suggestedCommand: 'grep WARNING auth.log',
    answerCheck: 'WARNING',
    explanation: 'grep quickly isolates anomaly lines inside huge server logs for defenders.',
  },
  {
    id: 'chal-linux-hash',
    title: 'Verify File Integrity',
    environment: 'Linux VM',
    difficulty: 'Intermediate',
    xpReward: 100,
    objective: 'Generate a SHA-256 fingerprint for readme.txt inside the simulated Linux shell.',
    hint: 'Use sha256sum readme.txt.',
    shell: 'bash',
    suggestedCommand: 'sha256sum readme.txt',
    answerCheck: 'sha256sum',
    explanation: 'Matching cryptographic hashes guarantees a file has not been altered.',
  },
  {
    id: 'chal-net-dns',
    title: 'Verify Lab DNS Resolution',
    environment: 'Network',
    difficulty: 'Beginner',
    xpReward: 75,
    objective: 'Resolve the fictional internal domain cyber-nexus.lab to its sandbox address.',
    hint: 'Run nslookup cyber-nexus.lab in CMD or Bash.',
    shell: 'cmd',
    suggestedCommand: 'nslookup cyber-nexus.lab',
    answerCheck: 'nslookup',
    explanation: 'DNS lookup diagnostics verify whether name resolution points to expected servers.',
  },
  {
    id: 'chal-web-sql',
    title: 'Fix Sample Vulnerable Login',
    environment: 'Web App',
    difficulty: 'Intermediate',
    xpReward: 120,
    objective: 'Inspect the simulated web login challenge below and toggle parameterized queries to harden it.',
    hint: 'Switch from string concatenation to prepared statements inside the Web Server lab tab.',
    shell: 'bash',
    suggestedCommand: 'cat web_security_notes.txt',
    answerCheck: 'parameterized',
    explanation: 'Parameterized queries separate SQL instructions from user text so inputs can never alter query logic.',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-cmd',
    title: 'Shell Initiated',
    description: 'Run your first command in the simulated multi-shell terminal.',
    xpBonus: 25,
  },
  {
    id: 'ten-cmds',
    title: 'Command Explorer',
    description: 'Execute 10 safe educational commands across CMD, Bash, or PowerShell.',
    xpBonus: 50,
  },
  {
    id: 'first-module',
    title: 'Academy Student',
    description: 'Complete your first Cybersecurity Learning Module.',
    xpBonus: 40,
  },
  {
    id: 'five-modules',
    title: 'Defense Scholar',
    description: 'Complete 5 of the 14 Cybersecurity Learning Modules.',
    xpBonus: 100,
  },
  {
    id: 'all-modules',
    title: 'Cyber Master',
    description: 'Complete all 14 Cybersecurity Learning Modules.',
    xpBonus: 250,
  },
  {
    id: 'wifi-guardian',
    title: 'Wi-Fi Guardian',
    description: 'Harden vulnerable simulated access points or score 4+ on the Wi-Fi Quiz.',
    xpBonus: 75,
  },
  {
    id: 'lab-challenger',
    title: 'Lab Challenger',
    description: 'Solve 3 hands-on challenges inside the Virtual Cyber Lab.',
    xpBonus: 90,
  },
  {
    id: 'quiz-ace',
    title: 'Quiz Ace',
    description: 'Achieve a perfect 5/5 score on a cybersecurity quiz.',
    xpBonus: 80,
  },
];
