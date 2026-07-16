/* ===== Aegis Rising :: Mission Content =====
   Pools for each mini-game mode. All fictional, generated for gameplay. */

// ---------------------------------------------------------------- SOC Triage
// Each round: pool of alerts, some benign, some malicious (isBad:true)
const SOC_ALERT_POOLS = [
  [
    { text: 'Login success — user r.diaz, office IP, normal hours', isBad: false },
    { text: 'Login success — user r.diaz, foreign IP, 2 minutes after prior login from a different country', isBad: true },
    { text: 'Antivirus definitions updated on 40 endpoints', isBad: false },
    { text: 'PowerShell launched with -EncodedCommand from a marketing workstation', isBad: true },
    { text: 'Scheduled backup completed successfully', isBad: false },
    { text: 'New scheduled task created by SYSTEM, runs a script from a temp folder', isBad: true },
    { text: 'Printer offline notification from floor 3', isBad: false },
    { text: 'Password reset requested by helpdesk for a locked-out user', isBad: false }
  ],
  [
    { text: 'Outbound connection to a newly-registered domain, port 443', isBad: true },
    { text: 'VPN client updated to latest version on 12 laptops', isBad: false },
    { text: '150 failed logins in 60 seconds against the same admin account', isBad: true },
    { text: 'Employee onboarding ticket closed by HR', isBad: false },
    { text: 'DNS query volume spike: thousands of short-lived TXT lookups to one domain', isBad: true },
    { text: 'Monthly patch cycle completed on schedule', isBad: false },
    { text: 'File named invoice_2024_FINAL.exe opened from an email attachment', isBad: true },
    { text: 'Guest wifi password rotated per policy', isBad: false }
  ],
  [
    { text: 'Admin account created outside change-management window', isBad: true },
    { text: 'Routine vulnerability scan kicked off by the security team', isBad: false },
    { text: 'Large volume of data staged into a single zip file on a file server', isBad: true },
    { text: 'Conference room badge reader firmware updated', isBad: false },
    { text: 'Service account authenticated from three countries within an hour', isBad: true },
    { text: 'New employee laptop enrolled in MDM', isBad: false },
    { text: 'Security awareness training completion reminder sent', isBad: false },
    { text: 'Firewall rule disabled on the DMZ segment, no ticket on file', isBad: true }
  ]
];

// ---------------------------------------------------------------- Bug Bounty Hunt
const BUGBOUNTY_ROUNDS = [
  { code: `SELECT * FROM users WHERE username='$u' AND password='$p';`, options: ['SQLi', 'XSS', 'SSRF', 'IDOR'], answer: 'SQLi' },
  { code: `<div>Welcome back, {{user_input}}</div>  <!-- rendered without escaping -->`, options: ['XSS', 'SQLi', 'Open Redirect', 'JWT'], answer: 'XSS' },
  { code: `GET /api/invoice?id=1042   -->   also returns invoice id=1043 for another customer`, options: ['IDOR', 'SSRF', 'XSS', 'API Key'], answer: 'IDOR' },
  { code: `POST /fetch-image  { "url": "http://169.254.169.254/latest/meta-data/" }`, options: ['SSRF', 'SQLi', 'XSS', 'Open Redirect'], answer: 'SSRF' },
  { code: `Authorization: Bearer eyJhbGciOiJub25lIn0.eyJyb2xlIjoiYWRtaW4ifQ.`, options: ['JWT', 'IDOR', 'SQLi', 'SSRF'], answer: 'JWT' },
  { code: `GET /login?next=http://evil-lookalike.example.com`, options: ['Open Redirect', 'XSS', 'IDOR', 'API Key'], answer: 'Open Redirect' },
  { code: `AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI... committed in a public repo`, options: ['API Key', 'JWT', 'SSRF', 'XSS'], answer: 'API Key' },
  { code: `GET /account/1001/orders  --> works for any numeric ID with no ownership check`, options: ['IDOR', 'SQLi', 'SSRF', 'JWT'], answer: 'IDOR' }
];

// ---------------------------------------------------------------- Phishing Investigation
const PHISHING_CASES = [
  { from: 'IT-Support@0ffice365-verify.com', subject: 'Your mailbox is full — verify now',
    detail: 'SPF: fail | DKIM: none | Link domain does not match sender domain | Urgent tone, generic greeting',
    verdict: 'malicious' },
  { from: 'notifications@github.com', subject: 'Weekly digest for your repositories',
    detail: 'SPF: pass | DKIM: pass | DMARC: pass | Link domain matches sender domain exactly',
    verdict: 'safe' },
  { from: 'ceo@yourcompany.co', subject: 'Urgent — need gift cards purchased now',
    detail: 'Sender domain is a lookalike (.co instead of .com) | Reply-To set to a free webmail address | Pressure and secrecy language',
    verdict: 'malicious' },
  { from: 'billing@stripe.com', subject: 'Your monthly invoice is ready',
    detail: 'SPF: pass | DKIM: pass | DMARC: pass | Links point to stripe.com',
    verdict: 'safe' },
  { from: 'security@paypa1-alerts.com', subject: 'Unusual sign-in attempt on your account',
    detail: 'Domain uses a "1" instead of "l" | SPF: fail | Attachment is an .html file disguised as a PDF',
    verdict: 'malicious' },
  { from: 'no-reply@slack.com', subject: 'New message in #general',
    detail: 'SPF: pass | DKIM: pass | DMARC: pass | Link resolves to slack.com',
    verdict: 'safe' }
];

// ---------------------------------------------------------------- Threat Hunt (log search)
const THREATHUNT_ROUNDS = [
  { log: `10:02 svc_backup authenticated from 10.0.4.2\n10:03 svc_backup authenticated from 41.77.201.9 (Lagos, NG)\n10:04 svc_backup authenticated from 88.12.4.201 (Berlin, DE)`,
    question: 'What technique does this pattern suggest?', options: ['Impossible travel / compromised service account', 'Normal load balancing', 'Scheduled maintenance', 'DNS caching'], answer: 'Impossible travel / compromised service account' },
  { log: `powershell.exe -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQA...`,
    question: 'What is the analyst\'s first move here?', options: ['Decode the Base64 payload to see what it runs', 'Ignore it, PowerShell is normal', 'Reboot the machine', 'Delete the log entry'], answer: 'Decode the Base64 payload to see what it runs' },
  { log: `lsass.exe (PID 692)\n  └─ unusual_tool.exe (PID 4410) — Handle: PROCESS_VM_READ`,
    question: 'What is this process relationship consistent with?', options: ['Credential dumping from LSASS memory', 'A routine Windows update', 'Antivirus signature scan', 'Print spooler activity'], answer: 'Credential dumping from LSASS memory' },
  { log: `DNS: 43 TXT queries/min, all long hex subdomains, all to the same domain`,
    question: 'What technique does this match?', options: ['DNS tunneling / data exfiltration', 'Normal DNS caching', 'CDN load balancing', 'Reverse DNS lookup'], answer: 'DNS tunneling / data exfiltration' },
  { log: `New scheduled task "SysHealthCheck" created by SYSTEM, action: run script from %TEMP%`,
    question: 'What should this trigger?', options: ['Investigate persistence mechanism', 'Approve automatically', 'No action needed', 'Restart the print spooler'], answer: 'Investigate persistence mechanism' }
];

// ---------------------------------------------------------------- Terminal Challenge (fake filesystem)
const TERMINAL_FS = {
  '/': { type: 'dir', children: ['home', 'var', 'etc'] },
  '/home': { type: 'dir', children: ['analyst'] },
  '/home/analyst': { type: 'dir', children: ['notes.txt', 'projects'] },
  '/home/analyst/notes.txt': { type: 'file', content: 'Reminder: check the incident folder under /var/incident for the handoff file.' },
  '/home/analyst/projects': { type: 'dir', children: ['readme.md'] },
  '/home/analyst/projects/readme.md': { type: 'file', content: 'Nothing interesting here. Try /var instead.' },
  '/var': { type: 'dir', children: ['log', 'incident'] },
  '/var/log': { type: 'dir', children: ['auth.log'] },
  '/var/log/auth.log': { type: 'file', content: 'Jul 16 09:14:02 sshd: Accepted password for root from 10.0.0.4\nJul 16 09:15:40 sshd: Failed password for root from 203.0.113.9 (x41)' },
  '/var/incident': { type: 'dir', children: ['handoff.txt', 'flag.txt'] },
  '/var/incident/handoff.txt': { type: 'file', content: 'Case handed off. See flag.txt for the extraction token to close this ticket.' },
  '/var/incident/flag.txt': { type: 'file', content: 'flag{aegis_terminal_cleared}' },
  '/etc': { type: 'dir', children: ['motd'] },
  '/etc/motd': { type: 'file', content: 'Welcome to the Aegis training terminal. Try: ls, cd, cat, find, grep' }
};
const TERMINAL_FLAG = 'flag{aegis_terminal_cleared}';

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
