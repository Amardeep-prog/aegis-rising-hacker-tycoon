/* ===== Aegis Rising :: Game Engine v2 ===== */
(function () {
  const SAVE_KEY = 'aegisrising_save_v2';
  const OFFLINE_CAP_SECONDS = 4 * 3600;
  const INCIDENTS_PER_BOSS = 6;

  const stage = document.getElementById('stage');
  const tabbar = document.getElementById('tabbar');
  const moneyDisplay = document.getElementById('moneyDisplay');
  const incomeStat = document.getElementById('incomeStat');
  const lifetimeStat = document.getElementById('lifetimeStat');
  const levelStat = document.getElementById('levelStat');
  const repStat = document.getElementById('repStat');
  const spStat = document.getElementById('spStat');
  const jobTitleEl = document.getElementById('jobTitle');
  const xpbar = document.getElementById('xpbar');
  const xpLabel = document.getElementById('xpLabel');
  const toastWrap = document.getElementById('toastWrap');
  const modalWrap = document.getElementById('modalWrap');
  const modalCard = document.getElementById('modalCard');
  const soundToggle = document.getElementById('soundToggle');
  const saveBtn = document.getElementById('saveBtn');
  const resetBtn = document.getElementById('resetBtn');

  const TABS = [
    { id: 'career', label: 'Career' },
    { id: 'skills', label: 'Skill Tree' },
    { id: 'streams', label: 'Contracts' },
    { id: 'upgrades', label: 'Upgrades' },
    { id: 'company', label: 'Company' },
    { id: 'missions', label: 'Missions' },
    { id: 'achievements', label: 'Achievements' }
  ];

  let S = freshState();
  let incidentTimeout = null;

  function freshState() {
    return {
      money: 0, lifetime: 0,
      careerDone: [], unlockedGenerators: [], companyUnlocked: false,
      generators: {}, employees: {}, upgrades: {}, certifications: [], skills: [],
      level: 1, xp: 0, skillPoints: 0, reputation: 0,
      incidentsResolved: 0,
      missionStats: { socRounds: 0, socPerfect: 0, bugRounds: 0, phishRounds: 0, threatRounds: 0,
        terminalSolved: 0, bossesBeaten: 0,
        socRoundsToday: 0, bugRoundsToday: 0, phishRoundsToday: 0, earnedToday: 0 },
      daily: { dateKey: todayKey(), claimed: [] },
      achievementsEarned: [],
      soundOn: true, activeTab: 'career', lastSave: Date.now()
    };
  }
  function todayKey() { return new Date().toDateString(); }

  // ------------------------------------------------------------ derived stats
  function nextStepIndex() { return S.careerDone.length; }
  function isFounder() { return S.companyUnlocked; }
  function upgLevel(id) { return S.upgrades[id] || 0; }
  function skillOwned(id) { return S.skills.includes(id); }
  function nextSkillIndex() { return S.skills.length; }
  function skillEffectSum(key) {
    let s = 0;
    SKILLS.forEach(sk => { if (S.skills.includes(sk.id) && sk.effect && sk.effect[key]) s += sk.effect[key]; });
    return s;
  }
  function certEffectSum(key) {
    let s = 0;
    CERTIFICATIONS.forEach(c => { if (S.certifications.includes(c.id) && c.bonus && c.bonus[key]) s += c.bonus[key]; });
    return s;
  }
  function missionUnlockedByShortId(shortId) {
    return SKILLS.some(sk => sk.unlocksMission === shortId && S.skills.includes(sk.id));
  }
  function skillThatUnlocks(shortId) {
    return SKILLS.find(sk => sk.unlocksMission === shortId);
  }

  function clickPower() {
    const base = 1 + CAREER_STEPS.filter(s => S.careerDone.includes(s.id)).reduce((a, s) => a + s.clickBonus, 0);
    const pct = (upgLevel('research') * 5) + skillEffectSum('click') + certEffectSum('click');
    const mult = 1 + pct / 100;
    const flat = (S.employees['ai-assistant'] || 0) * 5;
    return base * mult + flat;
  }

  function generatorIncomeTotal() {
    const consultMult = 1 + skillEffectSum('consultingIncome') / 100;
    let raw = 0;
    GENERATORS.forEach(g => {
      let r = (S.generators[g.id] || 0) * g.baseIncome;
      if (g.isConsulting) r *= consultMult;
      raw += r;
    });
    const pct = (upgLevel('cloud-lab') * 8) + (upgLevel('servers') * 5) + (upgLevel('research') * 3) +
      skillEffectSum('genIncome') + certEffectSum('genIncome');
    return raw * (1 + pct / 100);
  }

  function employeeIncomeTotal() {
    let raw = 0;
    EMPLOYEES.forEach(e => {
      if (e.id === 'manager' || e.id === 'ai-assistant') return;
      raw += (S.employees[e.id] || 0) * e.baseIncome;
    });
    const managerMult = 1 + (S.employees['manager'] || 0) * 10 / 100;
    const socMult = 1 + upgLevel('company-soc') * 10 / 100;
    return raw * managerMult * socMult;
  }

  function globalMultiplier() {
    const pct = (upgLevel('marketing') * 15) + ((S.employees['ai-assistant'] || 0) * 5) +
      skillEffectSum('global') + certEffectSum('global');
    return 1 + pct / 100;
  }

  function totalPassiveIncome() {
    return (generatorIncomeTotal() + employeeIncomeTotal()) * globalMultiplier();
  }

  function employeeCapacity() { return isFounder() ? 3 + upgLevel('office') * 3 : 0; }
  function employeeCount() { return EMPLOYEES.reduce((a, e) => a + (S.employees[e.id] || 0), 0); }
  function currentTitle() {
    const done = CAREER_STEPS.filter(s => S.careerDone.includes(s.id));
    return done.length === 0 ? 'Student — No Gear' : done[done.length - 1].title;
  }

  // ------------------------------------------------------------ helpers
  function fmtRate(n) { return n < 1000 ? '$' + n.toFixed(n < 10 ? 2 : 1) + '/s' : fmtMoney(n) + '/s'; }
  function toast(title, sub) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<b>${title}</b><span>${sub || ''}</span>`;
    toastWrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = '.4s'; setTimeout(() => el.remove(), 400); }, 3800);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function showModal(html) { modalCard.innerHTML = html; modalWrap.classList.add('show'); }
  function hideModal() { modalWrap.classList.remove('show'); }

  // ------------------------------------------------------------ XP / leveling
  function addXp(amount) {
    S.xp += amount;
    let leveled = false;
    while (S.xp >= xpForLevel(S.level)) {
      S.xp -= xpForLevel(S.level);
      S.level += 1;
      S.skillPoints += 1;
      leveled = true;
    }
    if (leveled) { SFX.unlock ? SFX.unlock() : null; toast('⭐ Level Up!', `You reached Level ${S.level} — +1 Skill Point.`); }
    checkAchievements();
  }
  function addMoney(amount) {
    S.money += amount;
    if (amount > 0) {
      S.lifetime += amount;
      S.missionStats.earnedToday += amount;
    }
    checkAchievements();
  }
  function addRep(n) { S.reputation = Math.max(0, S.reputation + n); }

  // ------------------------------------------------------------ HUD
  function updateHud() {
    moneyDisplay.textContent = fmtMoney(S.money);
    incomeStat.textContent = fmtRate(totalPassiveIncome());
    lifetimeStat.textContent = fmtMoney(S.lifetime);
    levelStat.textContent = S.level;
    repStat.textContent = S.reputation;
    spStat.textContent = S.skillPoints;
    jobTitleEl.textContent = currentTitle();
    const need = xpForLevel(S.level);
    xpbar.style.width = Math.min(100, (S.xp / need) * 100) + '%';
    xpLabel.textContent = `${Math.floor(S.xp)} / ${need} XP`;
    renderTabbar();
  }
  function renderTabbar() {
    tabbar.innerHTML = TABS.map(t => {
      const locked = t.id === 'company' && !isFounder();
      return `<button class="tabbtn ${S.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" ${locked ? 'disabled' : ''}>
        ${locked ? '<span class="lockicon">🔒</span>' : ''}${t.label}</button>`;
    }).join('');
    tabbar.querySelectorAll('.tabbtn').forEach(b => {
      b.addEventListener('click', () => { S.activeTab = b.dataset.tab; renderStage(); });
    });
  }

  // ------------------------------------------------------------ TAB: career
  function renderCareer() {
    const idx = nextStepIndex();
    const verb = pick(CLICK_VERBS);
    let chaptersHtml = '';
    let lastChapter = null;
    CAREER_STEPS.forEach((s, i) => {
      if (s.chapter !== lastChapter) { chaptersHtml += `<h2 class="sectitle" style="margin-top:16px;">${s.chapter}</h2>`; lastChapter = s.chapter; }
      const done = S.careerDone.includes(s.id);
      const isNext = i === idx;
      const locked = i > idx;
      chaptersHtml += `<div class="row ${locked ? 'locked' : ''}">
        <div class="info"><b>${done ? '✔ ' : ''}${s.name}</b><span>${s.story}</span></div>
        <div class="stats">${done ? 'Completed' : isNext ? fmtMoney(s.cost) : 'Locked'}</div>
        ${isNext ? `<button class="buybtn career" data-step="${s.id}" ${S.money < s.cost ? 'disabled' : ''}>Unlock</button>` : ''}
      </div>`;
    });

    const certHtml = CERTIFICATIONS.map(c => {
      const owned = S.certifications.includes(c.id);
      const unlocked = !c.requiresStep || S.careerDone.includes(c.requiresStep);
      if (!unlocked) return `<div class="row locked"><div class="info"><b>🔒 ${c.name}</b><span>${c.desc}</span></div><div class="stats">Locked</div></div>`;
      return `<div class="row"><div class="info"><b>${owned ? '✔ ' : ''}${c.name}</b><span>${c.desc}</span></div>
        <div class="stats">${owned ? 'Owned' : fmtMoney(c.cost)}</div>
        ${owned ? '' : `<button class="buybtn" data-cert="${c.id}" ${S.money < c.cost ? 'disabled' : ''}>Earn Cert</button>`}
      </div>`;
    }).join('');

    stage.innerHTML = `<div class="wrap">
      <div class="card clickzone">
        <h2 class="sectitle">Manual Grind</h2>
        <p class="small">Every click is real analyst work — recon, triage, a quick report.</p>
        <button id="clickBtn">${escapeHtml(verb).toUpperCase()}<br>+<span id="clickPowerLabel"></span></button>
        <div class="clickgain" id="clickGainLabel"></div>
      </div>
      <div class="card">
        <h2 class="sectitle">Career Ladder — Story Mode</h2>
        <p class="subtitle">Every chapter of the journey from student to CEO.</p>
        <div id="careerList">${chaptersHtml}</div>
      </div>
      <div class="card">
        <h2 class="sectitle">Certifications</h2>
        <p class="subtitle">One-time purchases. Permanent bonuses.</p>
        <div id="certList">${certHtml}</div>
      </div>
    </div>`;
    document.getElementById('clickPowerLabel').textContent = fmtMoney(clickPower());
    document.getElementById('clickBtn').addEventListener('click', () => {
      const gain = clickPower();
      addMoney(gain);
      addXp(3);
      SFX.click();
      const lbl = document.getElementById('clickGainLabel');
      lbl.textContent = '+' + fmtMoney(gain);
      lbl.style.opacity = '1';
      setTimeout(() => { lbl.style.opacity = '.4'; }, 250);
      updateHud();
    });
    stage.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => buyCareerStep(b.dataset.step)));
    stage.querySelectorAll('[data-cert]').forEach(b => b.addEventListener('click', () => buyCertification(b.dataset.cert)));
  }

  function buyCareerStep(id) {
    const idx = nextStepIndex();
    const step = CAREER_STEPS[idx];
    if (!step || step.id !== id || S.money < step.cost) { SFX.error(); return; }
    S.money -= step.cost;
    S.careerDone.push(step.id);
    if (step.unlocksGenerator) {
      if (step.unlocksGenerator === 'youtube_blog') S.unlockedGenerators.push('youtube', 'blog');
      else S.unlockedGenerators.push(step.unlocksGenerator);
    }
    if (step.unlocksCompany) S.companyUnlocked = true;
    addXp(60);
    addRep(2);
    SFX.unlock();
    toast('🌟 ' + step.name, 'New title: ' + step.title);
    updateHud();
    renderStage();
  }

  function buyCertification(id) {
    const c = CERTIFICATIONS.find(x => x.id === id);
    if (!c || S.certifications.includes(id) || S.money < c.cost) { SFX.error(); return; }
    S.money -= c.cost;
    S.certifications.push(id);
    addXp(40);
    SFX.buy();
    toast('🎓 Certified: ' + c.name, c.desc);
    updateHud();
    renderStage();
  }

  // ------------------------------------------------------------ TAB: skills
  function renderSkills() {
    const idx = nextSkillIndex();
    const list = SKILLS.map((sk, i) => {
      const done = S.skills.includes(sk.id);
      const isNext = i === idx;
      const locked = i > idx;
      return `<div class="skillnode ${done ? 'done' : ''} ${locked ? 'locked' : ''}">
        <div class="num">${i + 1}</div>
        <div class="info" style="flex:1;"><b>${sk.icon} ${sk.name}</b><span>${sk.desc}</span></div>
        <div class="stats">${done ? 'Learned' : isNext ? sk.cost + ' SP' : 'Locked'}</div>
        ${isNext ? `<button class="buybtn" data-skill="${sk.id}" ${S.skillPoints < sk.cost ? 'disabled' : ''}>Learn</button>` : ''}
      </div>`;
    }).join('');
    stage.innerHTML = `<div class="wrap"><div class="card">
      <h2 class="sectitle">Skill Tree</h2>
      <p class="subtitle">Skill Points available: <b style="color:var(--gold);">${S.skillPoints}</b> — earned by leveling up.
      Skills unlock in order and gate new Missions.</p>
      ${list}
    </div></div>`;
    stage.querySelectorAll('[data-skill]').forEach(b => b.addEventListener('click', () => buySkill(b.dataset.skill)));
  }
  function buySkill(id) {
    const idx = nextSkillIndex();
    const sk = SKILLS[idx];
    if (!sk || sk.id !== id || S.skillPoints < sk.cost) { SFX.error(); return; }
    S.skillPoints -= sk.cost;
    S.skills.push(sk.id);
    SFX.unlock();
    toast('🧠 Skill Learned: ' + sk.name, sk.desc);
    checkAchievements();
    updateHud();
    renderStage();
  }

  // ------------------------------------------------------------ TAB: streams (contracts)
  function renderStreams() {
    const consultMult = 1 + skillEffectSum('consultingIncome') / 100;
    const pct = (upgLevel('cloud-lab') * 8) + (upgLevel('servers') * 5) + (upgLevel('research') * 3) +
      skillEffectSum('genIncome') + certEffectSum('genIncome');
    const mult = 1 + pct / 100;
    const rows = GENERATORS.map(g => {
      const unlocked = S.unlockedGenerators.includes(g.id);
      const count = S.generators[g.id] || 0;
      const cost = costFor(g.baseCost, count, 1.15);
      let income = count * g.baseIncome * mult;
      if (g.isConsulting) income *= consultMult;
      if (!unlocked) return `<div class="row locked"><div class="info"><b>🔒 ??? Contract</b><span>Unlocked via a future Career Ladder step.</span></div><div class="stats">Locked</div></div>`;
      return `<div class="row">
        <div class="info"><b>${g.icon} ${g.name}</b><span>${g.desc} — Client: ${g.client}</span></div>
        <div class="stats">Owned: ${count} &middot; ${fmtRate(income)}</div>
        <button class="buybtn" data-gen="${g.id}" ${S.money < cost ? 'disabled' : ''}>Buy — ${fmtMoney(cost)}</button>
      </div>`;
    }).join('');
    stage.innerHTML = `<div class="wrap"><div class="card">
      <h2 class="sectitle">Contracts</h2>
      <p class="subtitle">Passive revenue streams from real clients — keeps earning while you're away.</p>
      ${rows}
    </div></div>`;
    stage.querySelectorAll('[data-gen]').forEach(b => b.addEventListener('click', () => buyGenerator(b.dataset.gen)));
  }
  function buyGenerator(id) {
    const g = GENERATORS.find(x => x.id === id);
    if (!g || !S.unlockedGenerators.includes(id)) return;
    const count = S.generators[id] || 0;
    const cost = costFor(g.baseCost, count, 1.15);
    if (S.money < cost) { SFX.error(); return; }
    S.money -= cost;
    S.generators[id] = count + 1;
    SFX.buy();
    updateHud();
    renderStage();
  }

  // ------------------------------------------------------------ TAB: upgrades
  function renderUpgrades() {
    const rows = UPGRADES.map(u => {
      const stepOk = !u.requiresStep || S.careerDone.includes(u.requiresStep);
      const companyOk = !u.companyOnly || isFounder();
      const unlocked = stepOk && companyOk;
      const level = upgLevel(u.id);
      const cost = costFor(u.baseCost, level, u.costScale);
      if (!unlocked) return `<div class="row locked"><div class="info"><b>🔒 ${u.name}</b><span>${u.companyOnly ? 'Requires founding your company.' : 'Requires further Career Ladder progress.'}</span></div><div class="stats">Locked</div></div>`;
      return `<div class="row"><div class="info"><b>${u.icon} ${u.name} <span class="tag">Lv.${level}</span></b><span>${u.desc}</span></div>
        <div class="stats">&nbsp;</div>
        <button class="buybtn" data-upg="${u.id}" ${S.money < cost ? 'disabled' : ''}>Buy — ${fmtMoney(cost)}</button>
      </div>`;
    }).join('');
    stage.innerHTML = `<div class="wrap"><div class="card">
      <h2 class="sectitle">Upgrades</h2>
      <p class="subtitle">Permanent multipliers that scale everything you build.</p>
      ${rows}
    </div></div>`;
    stage.querySelectorAll('[data-upg]').forEach(b => b.addEventListener('click', () => buyUpgrade(b.dataset.upg)));
  }
  function buyUpgrade(id) {
    const u = UPGRADES.find(x => x.id === id);
    if (!u) return;
    const level = upgLevel(id);
    const cost = costFor(u.baseCost, level, u.costScale);
    if (S.money < cost) { SFX.error(); return; }
    S.money -= cost;
    S.upgrades[id] = level + 1;
    SFX.buy();
    updateHud();
    renderStage();
  }

  // ------------------------------------------------------------ TAB: company
  function renderCompany() {
    if (!isFounder()) {
      stage.innerHTML = `<div class="wrap"><div class="card center">
        <h2 class="sectitle">🔒 Company Locked</h2>
        <p>Complete <b>Found Your Own Company</b> on the Career Ladder to unlock hiring and departments.</p>
      </div></div>`;
      return;
    }
    const cap = employeeCapacity();
    const count = employeeCount();
    const tier = officeTierLabel(upgLevel('office'));
    const rows = EMPLOYEES.map(e => {
      const owned = S.employees[e.id] || 0;
      const cost = costFor(e.baseCost, owned, 1.15);
      const atCap = count >= cap;
      let incomeLabel;
      if (e.id === 'manager') incomeLabel = `+${e.teamBoostPct}% team income each`;
      else if (e.id === 'ai-assistant') incomeLabel = `+${e.clickBoost} click, +${e.globalBoostPct}% global each`;
      else incomeLabel = fmtRate(e.baseIncome) + ' each';
      return `<div class="row"><div class="info"><b>${e.icon} ${e.name} <span class="tag">${e.dept}</span></b><span>${e.desc}</span></div>
        <div class="stats">Owned: ${owned} &middot; ${incomeLabel}</div>
        <button class="buybtn" data-emp="${e.id}" ${(S.money < cost || atCap) ? 'disabled' : ''}>${atCap ? 'No capacity' : 'Hire — ' + fmtMoney(cost)}</button>
      </div>`;
    }).join('');
    stage.innerHTML = `<div class="wrap"><div class="card">
      <h2 class="sectitle">Your Company — ${escapeHtml(tier)}</h2>
      <p class="subtitle">Headcount: ${count} / ${cap} &middot; Buy Office Space (Upgrades tab) to raise capacity and office tier.</p>
      ${rows}
    </div></div>`;
    stage.querySelectorAll('[data-emp]').forEach(b => b.addEventListener('click', () => hireEmployee(b.dataset.emp)));
  }
  function hireEmployee(id) {
    const e = EMPLOYEES.find(x => x.id === id);
    if (!e || !isFounder() || employeeCount() >= employeeCapacity()) { SFX.error(); return; }
    const owned = S.employees[id] || 0;
    const cost = costFor(e.baseCost, owned, 1.15);
    if (S.money < cost) { SFX.error(); return; }
    S.money -= cost;
    S.employees[id] = owned + 1;
    SFX.buy();
    updateHud();
    renderStage();
  }

  // ------------------------------------------------------------ TAB: missions
  const MISSION_META = {
    soctriage: { name: 'SOC Triage', icon: '🖥️', desc: 'Eight alerts. Some are noise, some are real. Flag the malicious ones.' },
    bugbounty: { name: 'Bug Bounty Hunt', icon: '🐛', desc: 'Spot the vulnerability class in a real-looking code snippet.' },
    phishing: { name: 'Phishing Investigation', icon: '📧', desc: 'Read the headers. Decide: safe, or malicious.' },
    threathunt: { name: 'Threat Hunt', icon: '🎯', desc: 'Search a log excerpt and identify the technique in play.' },
    terminal: { name: 'Terminal Challenge', icon: '⌨️', desc: 'A real (simulated) Linux shell. Find the flag.' }
  };

  function renderMissions() {
    ensureDailyReset();
    const dailyHtml = DAILY_MISSION_TEMPLATES.map(d => {
      const progress = Math.min(d.target, S.missionStats[d.statKey] || 0);
      const done = progress >= d.target;
      const claimed = S.daily.claimed.includes(d.id);
      return `<div class="dailyrow">
        <div class="info"><b>${d.name}</b><span>Progress: ${progress} / ${d.target} &middot; Reward: ${fmtMoney(d.reward.money)} + ${d.reward.xp} XP</span></div>
        ${claimed ? '<span class="tag">Claimed</span>' : `<button class="buybtn" data-daily="${d.id}" ${done ? '' : 'disabled'}>${done ? 'Claim' : 'In Progress'}</button>`}
      </div>`;
    }).join('');

    const missionCards = Object.keys(MISSION_META).map(id => {
      const meta = MISSION_META[id];
      const unlocked = missionUnlockedByShortId(id);
      const gate = skillThatUnlocks(id);
      if (!unlocked) {
        return `<div class="missioncard locked"><b>${meta.icon} ${meta.name}</b><p class="small">🔒 Requires the "${gate ? gate.name : '???'}" skill (Skill Tree tab).</p></div>`;
      }
      return `<div class="missioncard"><b>${meta.icon} ${meta.name}</b><p class="small">${meta.desc}</p>
        <div class="btnrow"><button class="btn" data-mission="${id}">Start</button></div></div>`;
    }).join('');

    const linksHtml = EXTERNAL_LINKS.map(l => `<a class="linkrow" href="${l.url}" target="_blank" rel="noopener">
      <div class="info"><b>${l.label}</b><span>${l.desc}</span></div><span class="tag">Visit ↗</span></a>`).join('');

    stage.innerHTML = `<div class="wrap">
      <div class="card"><h2 class="sectitle">Daily Missions</h2><p class="subtitle">Resets every day.</p>${dailyHtml}</div>
      <div class="card"><h2 class="sectitle">Missions</h2><p class="subtitle">Repeatable challenges. Reward money, XP, and reputation.</p>${missionCards}</div>
      <div class="card"><h2 class="sectitle">Explore More Training</h2><p class="subtitle">More hands-on practice across the Secure Future Academy site.</p>${linksHtml}</div>
    </div>`;
    stage.querySelectorAll('[data-mission]').forEach(b => b.addEventListener('click', () => startMission(b.dataset.mission)));
    stage.querySelectorAll('[data-daily]').forEach(b => b.addEventListener('click', () => claimDaily(b.dataset.daily)));
  }

  function ensureDailyReset() {
    const k = todayKey();
    if (S.daily.dateKey !== k) {
      S.daily = { dateKey: k, claimed: [] };
      S.missionStats.socRoundsToday = 0;
      S.missionStats.bugRoundsToday = 0;
      S.missionStats.phishRoundsToday = 0;
      S.missionStats.earnedToday = 0;
    }
  }
  function claimDaily(id) {
    const d = DAILY_MISSION_TEMPLATES.find(x => x.id === id);
    if (!d || S.daily.claimed.includes(id)) return;
    const progress = S.missionStats[d.statKey] || 0;
    if (progress < d.target) return;
    S.daily.claimed.push(id);
    addMoney(d.reward.money);
    addXp(d.reward.xp);
    SFX.milestone();
    toast('✅ Daily Complete: ' + d.name, `+${fmtMoney(d.reward.money)}, +${d.reward.xp} XP`);
    updateHud();
    renderStage();
  }

  function startMission(id) {
    if (id === 'soctriage') openSocTriage();
    else if (id === 'bugbounty') openBugBounty();
    else if (id === 'phishing') openPhishing();
    else if (id === 'threathunt') openThreatHunt();
    else if (id === 'terminal') openTerminal();
  }

  // ---- SOC Triage
  function openSocTriage() {
    const alerts = shuffle(pick(SOC_ALERT_POOLS));
    let selected = new Set();
    showModal(`
      <h2 class="sectitle">🖥️ SOC Triage</h2>
      <p class="small">Click every alert you believe is malicious, then submit.</p>
      <div id="alertList">${alerts.map((a, i) => `<div class="alertrow" data-i="${i}"><div class="chk"></div><div>${escapeHtml(a.text)}</div></div>`).join('')}</div>
      <div class="feedback" id="socFeedback"></div>
      <div class="btnrow"><button class="btn" id="socSubmit">Submit</button><button class="btn secondary" id="socClose" style="background:#333;color:#fff;">Close</button></div>
    `);
    modalCard.querySelectorAll('.alertrow').forEach(row => {
      row.addEventListener('click', () => {
        const i = parseInt(row.dataset.i, 10);
        if (selected.has(i)) { selected.delete(i); row.classList.remove('selected'); }
        else { selected.add(i); row.classList.add('selected'); }
      });
    });
    document.getElementById('socClose').addEventListener('click', hideModal);
    document.getElementById('socSubmit').addEventListener('click', () => {
      let correct = 0, wrong = 0, missedBad = 0;
      alerts.forEach((a, i) => {
        const picked = selected.has(i);
        if (a.isBad && picked) correct++;
        if (!a.isBad && picked) wrong++;
        if (a.isBad && !picked) missedBad++;
      });
      const perfect = wrong === 0 && missedBad === 0;
      const score = Math.max(0, correct - wrong);
      const reward = 150 + score * 120;
      const xpGain = 30 + score * 15;
      addMoney(reward);
      addXp(xpGain);
      if (perfect) addRep(3); else addRep(1);
      S.missionStats.socRounds++;
      S.missionStats.socRoundsToday++;
      if (perfect) S.missionStats.socPerfect++;
      SFX.correct ? SFX.correct() : SFX.buy();
      checkAchievements();
      updateHud();
      const fb = document.getElementById('socFeedback');
      fb.className = 'feedback good';
      fb.style.display = 'block';
      fb.textContent = (perfect ? 'Perfect triage! ' : `Found ${correct} of ${correct + missedBad} malicious alerts, ${wrong} false positives. `) + `+${fmtMoney(reward)}, +${xpGain} XP`;
      document.getElementById('socSubmit').disabled = true;
      const btnrow = document.querySelector('.btnrow');
      const again = document.createElement('button');
      again.className = 'btn'; again.textContent = 'Next Round';
      again.addEventListener('click', openSocTriage);
      btnrow.prepend(again);
    });
  }

  // ---- Bug Bounty Hunt
  function openBugBounty() {
    const round = pick(BUGBOUNTY_ROUNDS);
    const opts = shuffle(round.options);
    showModal(`
      <h2 class="sectitle">🐛 Bug Bounty Hunt</h2>
      <p class="small">Which vulnerability class does this snippet show?</p>
      <div class="terminal">${escapeHtml(round.code)}</div>
      <div class="choices">${opts.map(o => `<button class="choice" data-o="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}</div>
      <div class="btnrow" id="bugBtnRow"><button class="btn secondary" id="bugClose" style="background:#333;color:#fff;">Close</button></div>
    `);
    document.getElementById('bugClose').addEventListener('click', hideModal);
    modalCard.querySelectorAll('.choice').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.o;
        const correct = chosen === round.answer;
        modalCard.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.o === round.answer) b.classList.add('correct'); });
        if (!correct) btn.classList.add('wrong');
        const reward = correct ? 400 : 60;
        const xpGain = correct ? 60 : 15;
        addMoney(reward); addXp(xpGain);
        S.missionStats.bugRounds++; S.missionStats.bugRoundsToday++;
        if (correct) { addRep(2); SFX.correct ? SFX.correct() : SFX.buy(); } else SFX.error();
        checkAchievements(); updateHud();
        const again = document.createElement('button');
        again.className = 'btn'; again.textContent = 'Next Round';
        again.addEventListener('click', openBugBounty);
        document.getElementById('bugBtnRow').prepend(again);
      });
    });
  }

  // ---- Phishing Investigation
  function openPhishing() {
    const c = pick(PHISHING_CASES);
    showModal(`
      <h2 class="sectitle">📧 Phishing Investigation</h2>
      <div class="terminal">From: ${escapeHtml(c.from)}\nSubject: ${escapeHtml(c.subject)}\n\n${escapeHtml(c.detail)}</div>
      <p class="small">Safe, or malicious?</p>
      <div class="choices">
        <button class="choice" data-v="safe">✅ Safe</button>
        <button class="choice" data-v="malicious">🚨 Malicious</button>
      </div>
      <div class="btnrow" id="phishBtnRow"><button class="btn secondary" id="phishClose" style="background:#333;color:#fff;">Close</button></div>
    `);
    document.getElementById('phishClose').addEventListener('click', hideModal);
    modalCard.querySelectorAll('.choice').forEach(btn => {
      btn.addEventListener('click', () => {
        const correct = btn.dataset.v === c.verdict;
        modalCard.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.v === c.verdict) b.classList.add('correct'); });
        if (!correct) btn.classList.add('wrong');
        const reward = correct ? 350 : 50;
        const xpGain = correct ? 55 : 15;
        addMoney(reward); addXp(xpGain);
        S.missionStats.phishRounds++; S.missionStats.phishRoundsToday++;
        if (correct) { addRep(2); SFX.correct ? SFX.correct() : SFX.buy(); } else SFX.error();
        checkAchievements(); updateHud();
        const again = document.createElement('button');
        again.className = 'btn'; again.textContent = 'Next Round';
        again.addEventListener('click', openPhishing);
        document.getElementById('phishBtnRow').prepend(again);
      });
    });
  }

  // ---- Threat Hunt
  function openThreatHunt() {
    const round = pick(THREATHUNT_ROUNDS);
    const opts = shuffle(round.options);
    showModal(`
      <h2 class="sectitle">🎯 Threat Hunt</h2>
      <div class="terminal">${escapeHtml(round.log)}</div>
      <p class="small">${escapeHtml(round.question)}</p>
      <div class="choices">${opts.map(o => `<button class="choice" data-o="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}</div>
      <div class="btnrow" id="huntBtnRow"><button class="btn secondary" id="huntClose" style="background:#333;color:#fff;">Close</button></div>
    `);
    document.getElementById('huntClose').addEventListener('click', hideModal);
    modalCard.querySelectorAll('.choice').forEach(btn => {
      btn.addEventListener('click', () => {
        const correct = btn.dataset.o === round.answer;
        modalCard.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.o === round.answer) b.classList.add('correct'); });
        if (!correct) btn.classList.add('wrong');
        const reward = correct ? 380 : 55;
        const xpGain = correct ? 58 : 15;
        addMoney(reward); addXp(xpGain);
        S.missionStats.threatRounds++;
        if (correct) { addRep(2); SFX.correct ? SFX.correct() : SFX.buy(); } else SFX.error();
        checkAchievements(); updateHud();
        const again = document.createElement('button');
        again.className = 'btn'; again.textContent = 'Next Round';
        again.addEventListener('click', openThreatHunt);
        document.getElementById('huntBtnRow').prepend(again);
      });
    });
  }

  // ---- Terminal Challenge
  function openTerminal() {
    let cwd = '/home/analyst';
    showModal(`
      <h2 class="sectitle">⌨️ Terminal Challenge</h2>
      <p class="small">Commands: ls, cd &lt;path&gt;, cat &lt;file&gt;, pwd, find &lt;name&gt;, grep &lt;text&gt; &lt;file&gt;, help</p>
      <div class="terminal" id="termOut">Welcome. Type "help" to begin.\n</div>
      <input type="text" id="termIn" placeholder="type a command and press Enter" style="font-family:var(--font-mono);">
      <p class="small" style="margin-top:10px;">Found the flag? Paste it below.</p>
      <input type="text" id="flagIn" placeholder="flag{...}">
      <div class="btnrow"><button class="btn" id="flagSubmit">Submit Flag</button><button class="btn secondary" id="termClose" style="background:#333;color:#fff;">Close</button></div>
    `);
    const out = document.getElementById('termOut');
    const inp = document.getElementById('termIn');
    document.getElementById('termClose').addEventListener('click', hideModal);
    function println(t) { out.textContent += t + '\n'; out.scrollTop = out.scrollHeight; }
    function resolvePath(p) {
      if (p.startsWith('/')) return normalize(p);
      return normalize(cwd + '/' + p);
    }
    function normalize(p) {
      const parts = p.split('/').filter(Boolean);
      const stack = [];
      parts.forEach(part => { if (part === '..') stack.pop(); else if (part !== '.') stack.push(part); });
      return '/' + stack.join('/');
    }
    function runCmd(line) {
      println('$ ' + line);
      const [cmd, ...rest] = line.trim().split(/\s+/);
      if (cmd === 'help') { println('ls | cd <path> | cat <file> | pwd | find <name> | grep <text> <file>'); return; }
      if (cmd === 'pwd') { println(cwd); return; }
      if (cmd === 'ls') {
        const target = rest[0] ? resolvePath(rest[0]) : cwd;
        const node = TERMINAL_FS[target];
        if (!node || node.type !== 'dir') { println('ls: not a directory'); return; }
        println(node.children.join('  '));
        return;
      }
      if (cmd === 'cd') {
        const target = rest[0] ? resolvePath(rest[0]) : '/home/analyst';
        const node = TERMINAL_FS[target];
        if (!node || node.type !== 'dir') { println('cd: no such directory'); return; }
        cwd = target; println('(now in ' + cwd + ')');
        return;
      }
      if (cmd === 'cat') {
        if (!rest[0]) { println('cat: missing file'); return; }
        const target = resolvePath(rest[0]);
        const node = TERMINAL_FS[target];
        if (!node || node.type !== 'file') { println('cat: no such file'); return; }
        println(node.content);
        return;
      }
      if (cmd === 'find') {
        const needle = rest[0] || '';
        const hits = Object.keys(TERMINAL_FS).filter(p => p.split('/').pop().includes(needle));
        println(hits.length ? hits.join('\n') : 'find: no matches');
        return;
      }
      if (cmd === 'grep') {
        const needle = rest[0]; const target = rest[1] ? resolvePath(rest[1]) : null;
        if (!needle || !target) { println('grep: usage grep <text> <file>'); return; }
        const node = TERMINAL_FS[target];
        if (!node || node.type !== 'file') { println('grep: no such file'); return; }
        const lines = node.content.split('\n').filter(l => l.includes(needle));
        println(lines.length ? lines.join('\n') : 'grep: no matches');
        return;
      }
      println(cmd + ': command not found (try "help")');
    }
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter' && inp.value.trim()) { runCmd(inp.value); inp.value = ''; }
    });
    document.getElementById('flagSubmit').addEventListener('click', () => {
      const val = document.getElementById('flagIn').value.trim();
      if (val === TERMINAL_FLAG) {
        addMoney(600); addXp(90); addRep(3);
        S.missionStats.terminalSolved++;
        SFX.milestone();
        checkAchievements(); updateHud();
        println('✔ Flag accepted. +$600, +90 XP');
        toast('✔ Terminal Cleared', '+$600, +90 XP');
      } else {
        SFX.error();
        println('✘ Incorrect flag.');
      }
    });
  }

  // ------------------------------------------------------------ TAB: achievements
  function renderAchievements() {
    const grid = ACHIEVEMENTS.map(a => {
      const earned = S.achievementsEarned.includes(a.id);
      return `<div class="achcard ${earned ? 'earned' : ''}"><div class="ic">${earned ? '🏆' : '🔒'}</div><b>${a.name}</b><span>${a.desc}</span></div>`;
    }).join('');
    stage.innerHTML = `<div class="wrap"><div class="card">
      <h2 class="sectitle">Achievements</h2>
      <p class="subtitle">Lifetime revenue: ${fmtMoney(S.lifetime)} &middot; Reputation: ${S.reputation}</p>
      <div class="achgrid">${grid}</div>
    </div></div>`;
  }
  function checkAchievements() {
    ACHIEVEMENTS.forEach(a => {
      if (!S.achievementsEarned.includes(a.id) && a.check(S)) {
        S.achievementsEarned.push(a.id);
        SFX.milestone();
        toast('🏆 ' + a.name, a.desc);
      }
    });
  }

  // ------------------------------------------------------------ Incidents
  function scheduleIncident() {
    if (incidentTimeout) clearTimeout(incidentTimeout);
    const delay = (60 + Math.random() * 60) * 1000;
    incidentTimeout = setTimeout(triggerIncident, delay);
  }
  function triggerIncident() {
    if (S.careerDone.length < 2 || modalWrap.classList.contains('show')) { scheduleIncident(); return; }
    if (S.incidentsResolved > 0 && S.incidentsResolved % INCIDENTS_PER_BOSS === 0) {
      showMajorIncident();
    } else {
      showIncident();
    }
  }
  function showIncident() {
    const inc = pick(INCIDENTS);
    SFX.error();
    showModal(`
      <h2 class="sectitle" style="color:var(--bad);">🚨 Alert</h2>
      <p>${escapeHtml(inc.title)}</p>
      <p class="small">How do you respond?</p>
      <div class="choices">
        <button class="choice" data-c="contain">🛡️ Contain</button>
        <button class="choice" data-c="investigate">🔎 Investigate</button>
        <button class="choice" data-c="ignore">🙈 Ignore</button>
      </div>
    `);
    modalCard.querySelectorAll('.choice').forEach(btn => {
      btn.addEventListener('click', () => {
        const choice = btn.dataset.c;
        let money = 0, xp = 0, rep = 0, msg = '';
        if (choice === inc.category) { money = 300 + S.level * 40; xp = 60; rep = 3; msg = 'Handled cleanly.'; SFX.correct ? SFX.correct() : SFX.buy(); }
        else if (choice === 'ignore') { money = -Math.min(S.money * 0.05, 500); xp = 5; rep = -2; msg = 'It got worse.'; SFX.error(); }
        else { money = 100 + S.level * 15; xp = 25; rep = 1; msg = 'Partial response — not the ideal call, but it worked out.'; SFX.buy(); }
        addMoney(money); addXp(xp); addRep(rep);
        S.incidentsResolved++;
        checkAchievements(); updateHud();
        toast(money >= 0 ? '✔ Incident Resolved' : '⚠ Incident Escalated', `${msg} ${fmtMoney(money)}, ${xp} XP`);
        hideModal();
        scheduleIncident();
      }, { once: true });
    });
  }
  function showMajorIncident() {
    const boss = pick(MAJOR_INCIDENTS);
    SFX.error();
    showModal(`
      <h2 class="sectitle" style="color:var(--bad);">🔥 Major Incident — ${escapeHtml(boss.actor)}</h2>
      <p>${escapeHtml(boss.title)}</p>
      <p class="small">This one needs your full attention. Choose your response.</p>
      <div class="choices">
        <button class="choice" data-c="full">🛡️ Full containment protocol</button>
        <button class="choice" data-c="partial">🔎 Partial isolation, monitor closely</button>
        <button class="choice" data-c="wait">⏳ Wait and gather more intel</button>
      </div>
    `);
    modalCard.querySelectorAll('.choice').forEach(btn => {
      btn.addEventListener('click', () => {
        const correct = btn.dataset.c === 'full';
        const money = correct ? 2500 + S.level * 150 : 300;
        const xp = correct ? 200 : 40;
        addMoney(money); addXp(xp); addRep(correct ? 6 : 1);
        S.incidentsResolved++;
        if (correct) S.missionStats.bossesBeaten++;
        checkAchievements(); updateHud();
        toast(correct ? '🏆 Major Incident Beaten' : '⚠ Contained, but costly', `${fmtMoney(money)}, ${xp} XP`);
        hideModal();
        scheduleIncident();
      }, { once: true });
    });
  }

  // ------------------------------------------------------------ router
  function renderStage() {
    if (S.activeTab === 'career') renderCareer();
    else if (S.activeTab === 'skills') renderSkills();
    else if (S.activeTab === 'streams') renderStreams();
    else if (S.activeTab === 'upgrades') renderUpgrades();
    else if (S.activeTab === 'company') renderCompany();
    else if (S.activeTab === 'missions') renderMissions();
    else if (S.activeTab === 'achievements') renderAchievements();
    updateHud();
  }

  // ------------------------------------------------------------ income loop
  let tickHandle = null;
  function startLoop() {
    if (tickHandle) clearInterval(tickHandle);
    tickHandle = setInterval(() => {
      const inc = totalPassiveIncome() * 0.2;
      if (inc > 0) addMoney(inc);
      updateHud();
      if (['streams', 'company'].includes(S.activeTab)) renderStage();
      else updateHud();
    }, 200);
  }

  // ------------------------------------------------------------ save/load
  function saveGame(silent) {
    S.lastSave = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(S));
    if (!silent) toast('💾 Saved', 'Your progress has been recorded.');
  }
  function loadGame() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    try { S = Object.assign(freshState(), JSON.parse(raw)); return true; } catch (e) { return false; }
  }
  function applyOfflineEarnings() {
    const elapsed = Math.max(0, (Date.now() - S.lastSave) / 1000);
    const capped = Math.min(elapsed, OFFLINE_CAP_SECONDS);
    if (capped < 5) return;
    const rate = totalPassiveIncome();
    const earned = rate * capped;
    if (earned <= 0) return;
    addMoney(earned);
    showModal(`
      <h2 class="sectitle">Welcome Back</h2>
      <p>While you were away for ${fmtDuration(capped)}, your company earned:</p>
      <h1 class="title" style="text-align:center;margin:14px 0;">${fmtMoney(earned)}</h1>
      <div class="btnrow center"><button class="btn" id="closeModalBtn">Continue</button></div>
    `);
    document.getElementById('closeModalBtn').addEventListener('click', hideModal);
  }
  function fmtDuration(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  // ------------------------------------------------------------ controls
  soundToggle.addEventListener('click', () => {
    S.soundOn = !S.soundOn;
    SFX.setEnabled(S.soundOn);
    soundToggle.classList.toggle('off', !S.soundOn);
  });
  saveBtn.addEventListener('click', () => saveGame(false));
  resetBtn.addEventListener('click', () => {
    showModal(`
      <h2 class="sectitle">Reset Everything?</h2>
      <p>This wipes all career progress, skills, contracts, employees, upgrades, missions stats, and achievements. This cannot be undone.</p>
      <div class="btnrow center">
        <button class="btn secondary" id="cancelResetBtn" style="background:#333;color:#fff;">Cancel</button>
        <button class="btn" id="confirmResetBtn">Reset</button>
      </div>
    `);
    document.getElementById('cancelResetBtn').addEventListener('click', hideModal);
    document.getElementById('confirmResetBtn').addEventListener('click', () => {
      localStorage.removeItem(SAVE_KEY);
      S = freshState();
      hideModal();
      renderStage();
      scheduleIncident();
    });
  });

  window.addEventListener('beforeunload', () => saveGame(true));
  setInterval(() => saveGame(true), 15000);

  // ------------------------------------------------------------ boot
  const hadSave = loadGame();
  SFX.setEnabled(S.soundOn);
  soundToggle.classList.toggle('off', !S.soundOn);
  renderStage();
  if (hadSave) applyOfflineEarnings();
  startLoop();
  scheduleIncident();
})();
