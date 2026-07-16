# Aegis Rising :: Cyber Guardian Tycoon (v2)
### Advanced Idle/Tycoon Game — built for `hackertycoon.apisecurityguide.com`

## About the theme
You asked for a Wonder Woman theme. That specific character, her name, her costume,
"Themyscira," the Lasso of Truth, and DC's branding are all copyrighted IP, so instead
of copying them this build leans on the same **general mythology that inspired her** —
Amazon-warrior and Athena-style guardian imagery (aegis shield, laurel wreath, owl,
gold/crimson/sapphire palette) — public-domain Greek myth, not any studio's property.

## What changed in v2 (based on your redesign notes)
Old saves are incompatible — v2 uses a new save key, so it starts fresh.

**Implemented:**
1. **Themed actions** — the manual click button now reads "Analyze Log," "Scan Target,"
   "Hunt Threat," etc. instead of generic "Click."
2. **XP / Level / Reputation / Skill Points** — full stat bar in the header, XP bar
   under it. Leveling up grants Skill Points.
3. **Skill Tree** — 10 skills (Networking → Linux → Windows → Python → Web Security →
   API Security → Cloud → Threat Hunting → Malware Analysis → DFIR), unlocked in order
   with Skill Points. Skills gate real gameplay: Linux unlocks the Terminal mission,
   Python unlocks Bug Bounty Hunt, Web Security unlocks Phishing Investigation, Threat
   Hunting unlocks SOC Triage, Malware Analysis unlocks Threat Hunt.
4. **Career Progression** — extended to 13 chapters (added Home Lab early, and Security
   Company CEO as the final chapter), each with real narrative text (Story Mode framing).
5. **Contracts** (renamed passive income) — each stream now shows a fictional client
   name ("Regional Enterprises Inc.," "SaaS subscribers worldwide," etc.) instead of a
   bare $/sec number.
6. **Random Cyber Incidents** — a 🚨 popup fires every 1–2 minutes once your career is
   underway, with Contain / Investigate / Ignore choices and real consequences
   (money, XP, reputation). Ignoring is the worst option.
7. **SOC Mode** — the SOC Triage mission: 8 alerts, some malicious, flag the right ones.
8. **Bug Bounty Mode** — identify the vulnerability class (SQLi, XSS, IDOR, SSRF, JWT,
   Open Redirect, API Key) in a realistic code/traffic snippet.
9. **Phishing Investigation** — read sender/SPF/DKIM/DMARC/link details, call it safe
   or malicious.
10. **Threat Hunting Mode** — search a log excerpt (impossible travel, encoded
    PowerShell, LSASS dumping, DNS tunneling, persistence) and pick the right technique.
11. *(Malware Investigation folded into Threat Hunt/Bug Bounty content rather than a
    separate mode, to keep the mission count focused and each one deep rather than thin.)*
12. **Real (simulated) Linux Terminal** — `ls`, `cd`, `cat`, `pwd`, `find`, `grep` against
    a small fake filesystem; find the flag file and submit it for a reward.
13. **Company Builder** — employees are now organized into departments (SOC Team, Blue
    Team, Cloud Team, DFIR Team, DevSecOps, Sales & Ops, Research/AI).
14. **Office Upgrades (visual progression)** — Bedroom Setup → Home Lab → Small Office →
    Security Operations Center → Security HQ → Global Company Campus, tied to your
    Office Space upgrade level and shown live in the Company tab.
15. **Certifications** — Security+, eJPT, SC-200, AZ-500, AWS Security, PNPT, OSCP,
    CISSP — one-time purchases with permanent bonuses, gated behind career progress.
16. **Daily Missions** — 4 rotating daily objectives (investigate alerts, bug-bounty
    rounds, a phishing case, an earnings target), resetting at midnight local time,
    tracked via `localStorage` (no account/server needed).
17. **"Weekly boss" equivalent** — a **Major Incident** (named fictional threat actor:
    The Hollow Signal, Cinder Syndicate, Obelisk Ring) fires every 6th regular incident,
    with a bigger reward and its own achievement.
18. **Achievement System** — 15 achievements (First Laptop, First Bug Bounty, Top
    Hunter, Millionaire, Company Founder, SOC Master, API Defender, Cloud Guardian,
    Cyber Legend, Boss Slayer, and the four partner-tier milestones).
19. **Link-outs to your own ecosystem** — a "Missions" tab card links to your real,
    already-live subdomains: the Cyber Escape Room, Phishing Email Challenge, Quiz
    Arena, PasswordLab, and the main Secure Future Academy site. This is the actual
    mechanism for point 26 in your notes (driving players to your other content) —
    it only links to pages that exist.

**Deliberately not implemented, and why:**
- **True multiplayer / global leaderboards** need a server and a database to be
  trustworthy (anything client-side can be edited by the player). This is a static
  zip with no backend, so it can't do this honestly. If you want it, the next step
  is a small backend (e.g., a serverless function + a database) that accepts score
  submissions — happy to help design that separately.
- **A live world map of real attacks** and a **live CVE/breach news feed** would need
  a real-time data source (a threat-intel API, or the NVD API for CVEs) and a backend
  to poll it — a static site can't fetch that safely/reliably client-side without
  exposing API keys. Faking real company names into "breach" headlines would also
  risk misinformation about real organizations, so this build doesn't invent any.
  What's in here instead: fictional client contracts with descriptive names, and the
  Major Incident system for dramatic "attack" moments — same energy, no fabricated
  claims about real companies.
- **CTF-style hidden flags across the whole site** — the Terminal mission already has
  a real `flag{...}` to find and submit, which is the core of this mechanic. Scattering
  additional flags across every tab was cut to keep the release scoped and testable.

## Deploying to hackertycoon.apisecurityguide.com
Fully static — no backend, no build step.
1. Point the `hackertycoon` subdomain's DNS at your host.
2. Upload the contents of this folder (`index.html`, `js/`) to that subdomain's web root.
3. Done — game state, audio, and visuals all run and save client-side via `localStorage`.

## File structure
```
index.html        → markup + all CSS (self-contained theme)
js/data.js         → career steps, skills, contracts, departments, upgrades,
                      certifications, achievements, incidents, daily missions, links
js/missions.js     → content pools for the 5 mini-games (SOC Triage, Bug Bounty Hunt,
                      Phishing Investigation, Threat Hunt, Terminal filesystem)
js/game.js         → engine: tabs, XP/leveling, purchases, income loop, incidents,
                      missions, achievements, save/load, offline earnings
js/audio.js        → synthesized sound effects (Web Audio, no files)
js/particles.js    → gold/sapphire particle background (canvas)
```

## Tuning
- Career, skill, contract, and department costs/values all live at the top of
  `js/data.js`.
- Incident frequency: `INCIDENTS_PER_BOSS` and the delay range in `scheduleIncident()`
  in `js/game.js`.
- Offline-earnings cap: `OFFLINE_CAP_SECONDS` in `js/game.js` (currently 4 hours).
