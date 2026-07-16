/* ===== Aegis Rising :: Game Data v2 =====
   Original guardian-myth theme (laurel/aegis/owl motifs) — no copyrighted
   character names, places, or costumes are used anywhere in this file.
   All companies, clients, and threat-actor names below are fictional.
*/

// ---------------------------------------------------------------- Career (Story Mode)
const CAREER_STEPS = [
  { id: 'laptop',    chapter: 'Chapter 1 — The Beginning', name: 'Buy a Laptop', cost: 80,
    story: 'Age 18. No gear, no plan, just a browser tab full of "how to become a hacker" threads. You cannot hack the world from a library computer forever.',
    title: 'Student', clickBonus: 1 },
  { id: 'internet',  chapter: 'Chapter 1 — The Beginning', name: 'Get Home Internet', cost: 40,
    story: 'A stable connection of your own — no more coffee-shop packet loss mid-download.',
    title: 'Student', clickBonus: 1 },
  { id: 'homelab',   chapter: 'Chapter 2 — First Lab', name: 'Build a Home Lab', cost: 150,
    story: 'A second-hand router, an old desktop turned into a VM host, and a corner of your bedroom that is now officially "the lab."',
    title: 'Student', clickBonus: 1, unlocksSkill: 'networking' },
  { id: 'courses',   chapter: 'Chapter 2 — First Lab', name: 'Enroll in Online Courses', cost: 200,
    story: 'Structured fundamentals: networking, Linux, the OSI model — the boring parts that make everything after this make sense.',
    title: 'Student', clickBonus: 1, unlocksGenerator: 'courses' },
  { id: 'thm',       chapter: 'Chapter 3 — First Rooms', name: 'First TryHackMe Room', cost: 150,
    story: 'Guided rooms turn theory into muscle memory. Your first root shell feels like magic.',
    title: 'Student', clickBonus: 2 },
  { id: 'htb',       chapter: 'Chapter 3 — First Rooms', name: 'First HackTheBox Machine', cost: 300,
    story: 'No more hints, no more hand-holding. Unguided boxes are where real skill gets forged.',
    title: 'Student', clickBonus: 3, unlocksSkill: 'linux' },
  { id: 'bugbounty', chapter: 'Chapter 4 — Going Public', name: 'First Bug Bounty Submission', cost: 250,
    story: 'One valid report, one bounty check landing in your account — and suddenly this feels like it could be a career.',
    title: 'Bug Bounty Hunter', clickBonus: 2, unlocksGenerator: 'bugbounty' },
  { id: 'internship', chapter: 'Chapter 5 — Getting Paid', name: 'Land a Security Internship', cost: 800,
    story: 'Someone finally pays you, on the books, to break things on purpose.',
    title: 'Security Intern', clickBonus: 3, unlocksGenerator: 'pentest' },
  { id: 'soc',       chapter: 'Chapter 5 — Getting Paid', name: 'Become a SOC Analyst', cost: 2500,
    story: 'Alerts, triage, a real badge, and a queue that never quite empties.',
    title: 'SOC Analyst', clickBonus: 4, unlocksSkill: 'threat-hunting' },
  { id: 'engineer',  chapter: 'Chapter 6 — Leveling Up', name: 'Promotion: Security Engineer', cost: 9000,
    story: 'You design the defenses now, not just watch the dashboard for someone else\'s.',
    title: 'Security Engineer', clickBonus: 6, unlocksGenerator: 'youtube_blog', unlocksSkill: 'cloud' },
  { id: 'consultant', chapter: 'Chapter 7 — Going Independent', name: 'Go Independent: Consultant', cost: 35000,
    story: 'Clients pay a premium for your name on the report. No more asking permission to take a day off.',
    title: 'Independent Consultant', clickBonus: 10, unlocksGenerator: 'consulting' },
  { id: 'founder',   chapter: 'Chapter 8 — The Startup', name: 'Found Your Own Company', cost: 150000,
    story: 'Aegis Cyber Group is born in a spare bedroom. Time to hire, scale, and build real products.',
    title: 'Founder & CEO', clickBonus: 15, unlocksGenerator: 'secproducts', unlocksCompany: true },
  { id: 'ceo',       chapter: 'Chapter 9 — Global Stage', name: 'Become Security Company CEO', cost: 750000,
    story: 'Aegis Cyber Group has departments now, not just employees. The spare bedroom is a memory.',
    title: 'Security Company CEO', clickBonus: 25, unlocksSkill: 'dfir' }
];

// ---------------------------------------------------------------- Skill Tree (linear chain, gates content)
const SKILLS = [
  { id: 'networking',     name: 'Networking',      icon: '🌐', cost: 1,
    desc: '+5% click power. The foundation everything else sits on.', effect: { click: 5 } },
  { id: 'linux',           name: 'Linux',           icon: '🐧', cost: 1,
    desc: 'Unlocks the Terminal mission in the Missions tab.', unlocksMission: 'terminal' },
  { id: 'windows',         name: 'Windows',         icon: '🪟', cost: 2,
    desc: '+5% income from all Contracts.', effect: { genIncome: 5 } },
  { id: 'python',          name: 'Python',          icon: '🐍', cost: 2,
    desc: 'Unlocks the Bug Bounty Hunt mission.', unlocksMission: 'bugbounty' },
  { id: 'websec',          name: 'Web Security',    icon: '🕸️', cost: 3,
    desc: 'Unlocks the Phishing Investigation mission.', unlocksMission: 'phishing' },
  { id: 'apisec',          name: 'API Security',    icon: '🔌', cost: 3,
    desc: '+10% income from Consulting-type contracts.', effect: { consultingIncome: 10 } },
  { id: 'cloud',           name: 'Cloud',           icon: '☁️', cost: 4,
    desc: '+8% income from all Contracts.', effect: { genIncome: 8 } },
  { id: 'threat-hunting',  name: 'Threat Hunting',  icon: '🎯', cost: 4,
    desc: 'Unlocks the SOC Triage mission.', unlocksMission: 'soctriage' },
  { id: 'malware',         name: 'Malware Analysis', icon: '🧬', cost: 5,
    desc: 'Unlocks the Threat Hunt (log-search) mission.', unlocksMission: 'threathunt' },
  { id: 'dfir',            name: 'DFIR',            icon: '🔬', cost: 5,
    desc: '+20% global income. The full skill chain, mastered.', effect: { global: 20 } }
];

// ---------------------------------------------------------------- Contracts (renamed income streams)
const GENERATORS = [
  { id: 'bugbounty',   name: 'Bug Bounty Hunting', icon: '🐛', requiresStep: 'bugbounty', client: 'Public bounty platforms',
    baseCost: 300,   baseIncome: 1,   desc: 'Automated recon + manual triage on public programs.' },
  { id: 'courses',     name: 'Selling Courses',    icon: '🎓', requiresStep: 'courses', client: 'Self-hosted course platform',
    baseCost: 800,   baseIncome: 3,   desc: 'Your own course platform, selling while you sleep.' },
  { id: 'pentest',     name: 'Freelance Pentests', icon: '🛡️', requiresStep: 'internship', client: 'Small-business clients',
    baseCost: 1500,  baseIncome: 5,   desc: 'Scoped engagements for small businesses.' },
  { id: 'blog',        name: 'Security Blog',      icon: '📝', requiresStep: 'engineer', client: 'Ad + affiliate revenue',
    baseCost: 2500,  baseIncome: 8,   desc: 'Ad revenue and affiliate links from write-ups.' },
  { id: 'youtube',     name: 'YouTube Channel',    icon: '🎥', requiresStep: 'engineer', client: 'Ad revenue + sponsors',
    baseCost: 4000,  baseIncome: 12,  desc: 'Walkthroughs and CTF videos, monetized.' },
  { id: 'consulting',  name: 'Enterprise Consulting', icon: '💼', requiresStep: 'consultant', client: 'Regional Enterprises Inc.', isConsulting: true,
    baseCost: 15000, baseIncome: 40,  desc: 'Retainer contracts with mid-size firms.' },
  { id: 'secproducts', name: 'Security Products',  icon: '🧩', requiresStep: 'founder', client: 'SaaS subscribers worldwide', isConsulting: true,
    baseCost: 80000, baseIncome: 200, desc: 'Your own SaaS: detection rules, scanners, dashboards.' }
];

// ---------------------------------------------------------------- Company Departments (renamed employees)
const EMPLOYEES = [
  { id: 'soc-analyst',    name: 'SOC Analyst',     dept: 'SOC Team',      icon: '🖥️', baseCost: 2000,  baseIncome: 6,
    desc: 'Watches the queue so you do not have to.' },
  { id: 'threat-hunter',  name: 'Threat Hunter',   dept: 'Blue Team',     icon: '🎯', baseCost: 5000,  baseIncome: 15,
    desc: 'Goes looking for trouble before it finds you.' },
  { id: 'cloud-engineer', name: 'Cloud Engineer',  dept: 'Cloud Team',    icon: '☁️', baseCost: 8000,  baseIncome: 22,
    desc: 'Keeps the infrastructure fast, cheap, and locked down.' },
  { id: 'dfir',           name: 'DFIR Specialist', dept: 'DFIR Team',     icon: '🔬', baseCost: 12000, baseIncome: 32,
    desc: 'Forensics and incident response when things go wrong.' },
  { id: 'developer',      name: 'Developer',       dept: 'DevSecOps',     icon: '💻', baseCost: 20000, baseIncome: 50,
    desc: 'Ships the product features your clients keep requesting.' },
  { id: 'manager',        name: 'Manager',         dept: 'Sales & Ops',   icon: '🧭', baseCost: 50000, baseIncome: 0,
    desc: 'No direct output — but boosts every other department\'s income by 10% per Manager.',
    teamBoostPct: 10 },
  { id: 'ai-assistant',   name: 'AI Assistant',    dept: 'Research / AI', icon: '🤖', baseCost: 100000, baseIncome: 0,
    desc: 'No direct output — but adds +5 click power and +5% global income per unit.',
    clickBoost: 5, globalBoostPct: 5 }
];

// ---------------------------------------------------------------- Upgrades
const UPGRADES = [
  { id: 'cloud-lab', name: 'Cloud Lab', icon: '☁️', baseCost: 3000, costScale: 1.4,
    desc: 'Each level: +8% income from all Contracts.', requiresStep: 'htb', effect: 'genIncome', amount: 8 },
  { id: 'research', name: 'R&D Fund', icon: '🔎', baseCost: 8000, costScale: 1.4,
    desc: 'Each level: +5% click power and +3% Contract output.', requiresStep: 'engineer', effect: 'both', amount: 5 },
  { id: 'office', name: 'Office Space', icon: '🏢', baseCost: 10000, costScale: 1.5,
    desc: 'Each level: +3 maximum department headcount, and raises your office tier.', requiresStep: 'founder', effect: 'capacity', amount: 3, companyOnly: true },
  { id: 'servers', name: 'Server Fleet', icon: '🖧', baseCost: 15000, costScale: 1.4,
    desc: 'Each level: +5% income from all Contracts.', requiresStep: 'founder', effect: 'genIncome', amount: 5, companyOnly: true },
  { id: 'company-soc', name: 'Company SOC', icon: '🛰️', baseCost: 25000, costScale: 1.4,
    desc: 'Each level: +10% income from all Departments.', requiresStep: 'founder', effect: 'empIncome', amount: 10, companyOnly: true },
  { id: 'marketing', name: 'Marketing', icon: '📣', baseCost: 20000, costScale: 1.4,
    desc: 'Each level: +15% global income (everything).', requiresStep: 'founder', effect: 'global', amount: 15, companyOnly: true }
];

// ---------------------------------------------------------------- Office visual tiers
const OFFICE_TIERS = [
  { min: 0,  label: 'Bedroom Setup' },
  { min: 1,  label: 'Home Lab' },
  { min: 3,  label: 'Small Office' },
  { min: 6,  label: 'Security Operations Center' },
  { min: 10, label: 'Security HQ' },
  { min: 16, label: 'Global Company Campus' }
];
function officeTierLabel(level) {
  let label = OFFICE_TIERS[0].label;
  OFFICE_TIERS.forEach(t => { if (level >= t.min) label = t.label; });
  return label;
}

// ---------------------------------------------------------------- Certifications
const CERTIFICATIONS = [
  { id: 'security-plus', name: 'Security+',  cost: 1000,  requiresStep: 'thm',        bonus: { click: 5 },  desc: '+5% click power.' },
  { id: 'ejpt',           name: 'eJPT',       cost: 3000,  requiresStep: 'htb',        bonus: { click: 8 },  desc: '+8% click power.' },
  { id: 'sc-200',         name: 'SC-200',     cost: 6000,  requiresStep: 'soc',        bonus: { genIncome: 6 }, desc: '+6% Contract income.' },
  { id: 'az-500',         name: 'AZ-500',     cost: 10000, requiresStep: 'engineer',   bonus: { genIncome: 8 }, desc: '+8% Contract income.' },
  { id: 'aws-security',   name: 'AWS Security', cost: 14000, requiresStep: 'engineer', bonus: { genIncome: 8 }, desc: '+8% Contract income.' },
  { id: 'pnpt',           name: 'PNPT',       cost: 25000, requiresStep: 'consultant', bonus: { click: 12 }, desc: '+12% click power.' },
  { id: 'oscp',           name: 'OSCP',       cost: 60000, requiresStep: 'consultant', bonus: { click: 20 }, desc: '+20% click power.' },
  { id: 'cissp',          name: 'CISSP',      cost: 150000, requiresStep: 'founder',   bonus: { global: 10 }, desc: '+10% global income.' }
];

// ---------------------------------------------------------------- Click action verbs (flavor)
const CLICK_VERBS = ['Analyze Log', 'Scan Target', 'Hunt Threat', 'Review Alerts', 'Find Vulnerability', 'Submit Report'];

// ---------------------------------------------------------------- Random incidents
const INCIDENTS = [
  { id: 'ransomware', title: 'Ransomware detected on a client endpoint.', category: 'contain' },
  { id: 'phishing-wave', title: 'A phishing wave is hitting client inboxes.', category: 'investigate' },
  { id: 'leaked-creds', title: 'Employee credentials found in a public breach dump.', category: 'contain' },
  { id: 'ddos', title: 'A client\'s API gateway is under a DDoS burst.', category: 'contain' },
  { id: 'insider', title: 'Unusual data access pattern from an internal account.', category: 'investigate' },
  { id: 'misconfig', title: 'A client\'s cloud storage bucket was found publicly listable.', category: 'contain' },
  { id: 'supplychain', title: 'A vendor dependency just disclosed a critical CVE.', category: 'investigate' },
  { id: 'bec', title: 'A business-email-compromise attempt targeted your finance client.', category: 'investigate' }
];
const MAJOR_INCIDENTS = [
  { id: 'shadow-signal', actor: 'The Hollow Signal', title: 'A coordinated intrusion is spreading across three client networks at once.' },
  { id: 'cinder-syndicate', actor: 'Cinder Syndicate', title: 'A ransomware affiliate is auctioning access to one of your biggest clients.' },
  { id: 'obelisk-ring', actor: 'Obelisk Ring', title: 'A supply-chain compromise just hit a tool half your clients depend on.' }
];

// ---------------------------------------------------------------- Achievements
const ACHIEVEMENTS = [
  { id: 'ach-laptop',    name: 'First Laptop',       desc: 'Bought your first laptop.',            check: S => S.careerDone.includes('laptop') },
  { id: 'ach-bugbounty', name: 'First Bug Bounty',   desc: 'Landed your first bug bounty.',         check: S => S.careerDone.includes('bugbounty') },
  { id: 'ach-internship', name: 'First Internship',  desc: 'Landed a security internship.',         check: S => S.careerDone.includes('internship') },
  { id: 'ach-hunter',    name: 'Top Hunter',         desc: 'Scored a perfect SOC Triage round 5 times.', check: S => (S.missionStats.socPerfect || 0) >= 5 },
  { id: 'ach-millionaire', name: 'Millionaire',      desc: 'Earned $1,000,000 lifetime.',           check: S => S.lifetime >= 1000000 },
  { id: 'ach-founder',   name: 'Company Founder',    desc: 'Founded your own company.',             check: S => S.companyUnlocked },
  { id: 'ach-socmaster', name: 'SOC Master',         desc: 'Completed 25 SOC Triage rounds.',       check: S => (S.missionStats.socRounds || 0) >= 25 },
  { id: 'ach-apidefender', name: 'API Defender',     desc: 'Completed 20 Bug Bounty Hunt rounds.',  check: S => (S.missionStats.bugRounds || 0) >= 20 },
  { id: 'ach-cloudguardian', name: 'Cloud Guardian', desc: 'Unlocked the Cloud skill node.',         check: S => S.skills.includes('cloud') },
  { id: 'ach-legend',    name: 'Cyber Legend',       desc: 'Reached $100,000,000 lifetime revenue.', check: S => S.lifetime >= 100000000 },
  { id: 'ach-msft',      name: 'Microsoft Partner',  desc: 'Reached $1M lifetime revenue.',          check: S => S.lifetime >= 1000000 },
  { id: 'ach-google',    name: 'Google Partner',     desc: 'Reached $5M lifetime revenue.',          check: S => S.lifetime >= 5000000 },
  { id: 'ach-mssp',      name: 'Enterprise MSSP',    desc: 'Reached $25M lifetime revenue.',         check: S => S.lifetime >= 25000000 },
  { id: 'ach-f500',      name: 'Fortune 500 Vendor', desc: 'Reached $100M lifetime revenue.',        check: S => S.lifetime >= 100000000 },
  { id: 'ach-bossslayer', name: 'Boss Slayer',       desc: 'Beat a Major Incident.',                 check: S => (S.missionStats.bossesBeaten || 0) >= 1 }
];

// ---------------------------------------------------------------- Daily missions
const DAILY_MISSION_TEMPLATES = [
  { id: 'daily-soc',    name: 'Investigate 5 alerts',        statKey: 'socRoundsToday',    target: 5,  reward: { money: 500,  xp: 80 } },
  { id: 'daily-bounty',  name: 'Complete 3 bug bounty rounds', statKey: 'bugRoundsToday',    target: 3,  reward: { money: 800,  xp: 100 } },
  { id: 'daily-phish',   name: 'Complete 1 phishing case',     statKey: 'phishRoundsToday',  target: 1,  reward: { money: 400,  xp: 60 } },
  { id: 'daily-earn',    name: 'Earn $5,000 today',            statKey: 'earnedToday',       target: 5000, reward: { money: 1000, xp: 120 } }
];

// ---------------------------------------------------------------- External links (real, existing subdomains)
const EXTERNAL_LINKS = [
  { label: 'Cyber Escape Room', url: 'https://escape.apisecurityguide.com', desc: 'Hands-on incident-response puzzles.' },
  { label: 'Phishing Email Challenge', url: 'https://phishing.apisecurityguide.com', desc: 'Practice spotting phishing at scale.' },
  { label: 'Quiz Arena', url: 'https://quiz.apisecurityguide.com', desc: 'Test your knowledge against the clock.' },
  { label: 'PasswordLab', url: 'https://passwordlab.apisecurityguide.com', desc: 'See how password cracking really works.' },
  { label: 'Secure Future Academy', url: 'https://apisecurityguide.com', desc: 'Full courses and guides.' }
];

function costFor(baseCost, count, scale) { return Math.ceil(baseCost * Math.pow(scale || 1.15, count)); }
function fmtMoney(n) {
  n = Math.floor(n);
  const neg = n < 0; if (neg) n = Math.abs(n);
  if (n < 1000) return (neg ? '-' : '') + '$' + n;
  const units = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
  let u = 0;
  let v = n;
  while (v >= 1000 && u < units.length - 1) { v /= 1000; u++; }
  return (neg ? '-' : '') + '$' + v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0) + units[u];
}
function xpForLevel(level) { return Math.round(500 * Math.pow(1.18, level - 1)); }
