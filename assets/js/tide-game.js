(() => {
  'use strict';

  const doc = document;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = doc.getElementById('tideGame');
  if (!root) return;

  const canvas = doc.getElementById('tgCanvas');
  const ctx = canvas.getContext('2d');
  const radarCanvas = doc.getElementById('tgRadar');
  const rctx = radarCanvas ? radarCanvas.getContext('2d') : null;
  const $ = (id) => doc.getElementById(id);

  const SFX = () => window.WYSound || null;

  /* ---------------- 数据：8 枚记忆碎片 = 8 件真实作品 ---------------- */
  const SHARDS = [
    { id: 'chaoluo', name: '潮落见村', tag: '3D 交互 · 国一', fact: '145,216 三角面 · 30 座宅院 · 60 FPS', color: '#5cf2e2', x: 340, y: 260 },
    { id: 'zhiyan', name: '智研琼州', tag: 'AI 研学平台', fact: '53 个页面 · 9 次迭代 · 覆盖 18 个市县', color: '#9b8dff', x: 1100, y: 200 },
    { id: 'qingmei', name: '清美数字展馆', tag: '数字空间', fact: '323 个对象 · 74 秒漫游 · 自检 16/16 PASS', color: '#ff7a52', x: 1870, y: 290 },
    { id: 'wanning', name: '万宁滨海专题', tag: '规划研究', fact: '万字研究 v5 · 12 项指标 · 3 幅规划图', color: '#7be6ff', x: 420, y: 730 },
    { id: 'aae', name: 'AAE 官网文章', tag: '国际传播', fact: '16 篇语料编码 · 官网署名 Wenlai Ye 发表', color: '#f4d48c', x: 1790, y: 720 },
    { id: 'drama', name: 'AI 短剧三季', tag: 'AI 影像', fact: '3 季 36 集 · 1080×1920 全部成片', color: '#ff6a45', x: 330, y: 1180 },
    { id: 'maps', name: '临高 QGIS 图件', tag: '空间制图', fact: '2 份样本 · 6 个手法 · 3 套落地成图', color: '#5cf2e2', x: 1110, y: 1200 },
    { id: 'wechat', name: '公众号选题库', tag: '内容研究', fact: '59 组选题 · 6 张知识地图信息卡', color: '#9b8dff', x: 1860, y: 1160 }
  ];

  const WORLD_W = 2200;
  const WORLD_H = 1400;
  const GAME_SECONDS = 100;
  const SONAR_CD = 3.2;
  const BEST_KEY = 'wy-tide-best';

  /* ---------------- 静态地形（固定种子，可复现） ---------------- */
  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = mulberry32(1605);

  const ROCKS = [
    [760, 470, 78], [1460, 460, 84], [730, 950, 80], [1470, 950, 82],
    [1100, 450, 68], [1100, 960, 72], [530, 1070, 66], [1680, 1080, 70]
  ].map(([x, y, r]) => {
    const pts = [];
    const n = 11;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * (0.82 + rand() * 0.32);
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.88]);
    }
    return { x, y, r, pts };
  });

  const VORTEX_DEFS = [
    { bx: 700, by: 670, orbit: 70, speed: 0.24, phase: 0, r: 56 },
    { bx: 1520, by: 700, orbit: 85, speed: 0.2, phase: 2.1, r: 58 },
    { bx: 1100, by: 320, orbit: 90, speed: 0.26, phase: 4.2, r: 54 }
  ];

  const HOUSES = [];
  for (let i = 0; i < 32; i += 1) {
    const ring = i < 12 ? 210 : i < 24 ? 390 : 580;
    const a = (i / 12) * Math.PI * 2 + (i % 3) * 0.3 + (i >= 12 ? 0.26 : 0);
    const dist = ring + (rand() - 0.5) * 90;
    const hx = Math.min(WORLD_W - 160, Math.max(160, WORLD_W / 2 + Math.cos(a) * dist * 1.28));
    const hy = Math.min(WORLD_H - 140, Math.max(140, WORLD_H / 2 + Math.sin(a) * dist * 0.92));
    HOUSES.push({
      x: hx,
      y: hy,
      w: 44 + rand() * 30,
      h: 32 + rand() * 20,
      rot: (rand() - 0.5) * 0.9,
      threshold: Math.floor((i * 8) / 32) + 1,
      lit: 0.1,
      hue: rand()
    });
  }

  const CONTOURS = [];
  [[1100, 700, 260], [1100, 700, 420], [1100, 700, 610], [520, 420, 230], [1720, 430, 240], [540, 1080, 220], [1720, 1070, 230]].forEach(([cx, cy, rad], idx) => {
    const pts = [];
    for (let i = 0; i <= 48; i += 1) {
      const a = (i / 48) * Math.PI * 2;
      const wobble = 1 + 0.12 * Math.sin(a * 3 + idx) + 0.08 * Math.cos(a * 5 - idx);
      pts.push([cx + Math.cos(a) * rad * wobble * 1.2, cy + Math.sin(a) * rad * wobble * 0.85]);
    }
    CONTOURS.push(pts);
  });

  /* ---------------- 游戏状态 ---------------- */
  const G = {
    open: false,
    state: 'start',
    time: 0,
    elapsed: 0,
    timeLeft: GAME_SECONDS,
    lastWarnSec: -1,
    score: 0,
    combo: 0,
    maxCombo: 0,
    lastPickup: -99,
    hull: 100,
    invuln: 0,
    shake: 0,
    tideLevel: 0,
    sonarCd: 0,
    sonarReveal: 0,
    cineT: 0,
    camX: WORLD_W / 2,
    camY: WORLD_H / 2,
    zoom: 1,
    vw: window.innerWidth,
    vh: window.innerHeight,
    dpr: 1,
    lastFrame: 0,
    raf: 0,
    uiTick: 0,
    surgeTimer: 3,
    surgeOn: false,
    shards: [],
    pearls: [],
    vortices: [],
    waves: [],
    particles: [],
    texts: [],
    player: { x: WORLD_W / 2, y: WORLD_H / 2, vx: 0, vy: 0, angle: -Math.PI / 2 }
  };

  const keys = new Set();
  const pointer = { down: false, x: 0, y: 0 };
  const joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };

  /* ---------------- DOM 引用 ---------------- */
  const elScore = $('tgScore');
  const elTime = $('tgTime');
  const elCombo = $('tgCombo');
  const elShardCount = $('tgShardCount');
  const elShardList = $('tgShardList');
  const elTideLabel = $('tgTideLabel');
  const elTidePct = $('tgTidePct');
  const elTideBar = $('tgTideBar');
  const elHullText = $('tgHullText');
  const elHullBar = $('tgHullBar');
  const elSonarText = $('tgSonarText');
  const elSonarBar = $('tgSonarBar');
  const elSonarBtn = $('tgSonarBtn');
  const elToasts = $('tgToasts');
  const elFlash = $('tgFlash');
  const elJoy = $('tgJoy');
  const elJoyKnob = $('tgJoyKnob');
  const screens = {
    start: $('tgStartScreen'),
    pause: $('tgPauseScreen'),
    result: $('tgResultScreen')
  };

  function getBest() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch (e) { return 0; }
  }
  function setBest(v) {
    try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) { /* 忽略 */ }
  }

  function syncBestLabels() {
    const b = getBest();
    const line = $('tgBestLine');
    if (line) line.textContent = b > 0 ? `最佳纪录 · ${b.toLocaleString()} 分` : '最佳纪录 · 尚未出航';
    const playBest = doc.getElementById('playBest');
    if (playBest) playBest.textContent = b > 0 ? `最佳纪录 · ${b.toLocaleString()} 分` : '最佳纪录 · 等你挑战';
  }

  function buildShardSidebar() {
    if (!elShardList) return;
    elShardList.innerHTML = '';
    G.shards.forEach((s) => {
      const li = doc.createElement('li');
      li.style.setProperty('--c', s.color);
      li.innerHTML = `<i aria-hidden="true"></i><span>${s.name}</span>`;
      li.dataset.id = s.id;
      elShardList.appendChild(li);
    });
  }

  function syncShardSidebar() {
    const got = G.shards.filter((s) => s.got).length;
    if (elShardCount) elShardCount.textContent = `${got}/8`;
    if (elShardList) {
      G.shards.forEach((s) => {
        const li = elShardList.querySelector(`[data-id="${s.id}"]`);
        if (li) li.classList.toggle('is-got', s.got);
      });
    }
  }

  function toast(title, text, color) {
    if (!elToasts) return;
    const div = doc.createElement('div');
    div.className = 'tg-toast';
    if (color) div.style.setProperty('--c', color);
    const b = doc.createElement('b');
    b.textContent = title;
    const sp = doc.createElement('span');
    sp.textContent = text;
    div.appendChild(b);
    div.appendChild(sp);
    elToasts.appendChild(div);
    while (elToasts.children.length > 2) elToasts.firstElementChild.remove();
    window.setTimeout(() => div.remove(), 3400);
  }

  /* ---------------- 生命周期 ---------------- */
  function resetRun() {
    G.time = 0;
    G.elapsed = 0;
    G.timeLeft = GAME_SECONDS;
    G.lastWarnSec = -1;
    G.score = 0;
    G.combo = 0;
    G.maxCombo = 0;
    G.lastPickup = -99;
    G.hull = 100;
    G.invuln = 0;
    G.shake = 0;
    G.sonarCd = 0;
    G.sonarReveal = 0;
    G.cineT = 0;
    G.surgeTimer = 3;
    G.surgeOn = false;
    G.shards = SHARDS.map((s) => ({ ...s, got: false, bob: rand() * 6 }));
    G.pearls = [];
    for (let i = 0; i < 16; i += 1) spawnPearl();
    G.vortices = VORTEX_DEFS.map((v) => ({ ...v, x: v.bx, y: v.by }));
    G.waves = [];
    G.particles = [];
    G.texts = [];
    G.player = { x: WORLD_W / 2, y: WORLD_H / 2, vx: 0, vy: 0, angle: -Math.PI / 2 };
    G.camX = G.player.x;
    G.camY = G.player.y;
    keys.clear();
    pointer.down = false;
    resetJoy();
    buildShardSidebar();
    syncShardSidebar();
    if (elToasts) elToasts.innerHTML = '';
    updateHUD(true);
  }

  function spawnPearl() {
    for (let tries = 0; tries < 20; tries += 1) {
      const x = 150 + rand() * (WORLD_W - 300);
      const y = 150 + rand() * (WORLD_H - 300);
      const badRock = ROCKS.some((r) => Math.hypot(x - r.x, y - r.y) < r.r + 50);
      const badShard = SHARDS.some((s) => Math.hypot(x - s.x, y - s.y) < 110);
      if (!badRock && !badShard) {
        G.pearls.push({ x, y, active: true, timer: 0, phase: rand() * 6 });
        return;
      }
    }
  }

  function showOnly(name) {
    Object.keys(screens).forEach((k) => {
      if (screens[k]) screens[k].hidden = k !== name;
    });
  }

  function openGame() {
    if (G.open) return;
    G.open = true;
    window.__tideGameActive = true;
    root.hidden = false;
    root.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('game-open');
    const w = SFX();
    if (w) {
      w.unlockSilent();
      if (w.preference !== 'off' && !w.enabled) w.enable();
    }
    resize();
    resetRun();
    G.state = 'start';
    showOnly('start');
    syncBestLabels();
    syncSoundBtn();
    if (G.raf) cancelAnimationFrame(G.raf);
    G.lastFrame = performance.now();
    G.raf = requestAnimationFrame(loop);
    const startBtn = $('tgStartBtn');
    if (startBtn) window.setTimeout(() => startBtn.focus(), 60);
  }

  function closeGame() {
    if (!G.open) return;
    G.open = false;
    window.__tideGameActive = false;
    if (G.raf) cancelAnimationFrame(G.raf);
    G.raf = 0;
    root.hidden = true;
    root.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('game-open');
    keys.clear();
    pointer.down = false;
    resetJoy();
    const w = SFX();
    if (w) {
      w.tideSet(0);
      w.close();
    }
  }

  function startRun() {
    resetRun();
    G.state = 'playing';
    showOnly(null);
    const w = SFX();
    if (w) {
      w.unlockSilent();
      if (w.preference !== 'off' && !w.enabled) w.enable();
      w.launch();
    }
    toast('MISSION / 开始下潜', '100 秒内集齐 8 枚记忆碎片，把海底村庄点亮。', '#5cf2e2');
  }

  function togglePause(force) {
    if (!G.open) return;
    if (G.state === 'playing' && force !== false) {
      G.state = 'paused';
      showOnly('pause');
      const w = SFX();
      if (w) w.tideSet(0);
    } else if (G.state === 'paused' && force !== true) {
      G.state = 'playing';
      showOnly(null);
      G.lastFrame = performance.now();
      const w = SFX();
      if (w) w.click();
    }
  }

  function openCaseFromGame(workId) {
    closeGame();
    window.setTimeout(() => {
      const trigger = doc.querySelector(`.work-card [data-work="${workId}"]`) || doc.querySelector(`[data-work="${workId}"]`);
      if (trigger) trigger.click();
      else {
        const works = doc.getElementById('works');
        if (works) works.scrollIntoView({ behavior: 'smooth' });
      }
    }, 120);
  }

  function finish(win, reason) {
    G.state = 'result';
    showOnly('result');
    const w = SFX();
    if (w) {
      w.tideSet(0);
      if (win) w.win();
      else w.lose();
    }
    if (win) {
      const bonus = Math.round(G.timeLeft * 15 + G.hull * 5);
      G.score += bonus;
      G.bonus = bonus;
    } else {
      G.bonus = 0;
    }
    const prevBest = getBest();
    if (G.score > prevBest) setBest(G.score);
    syncBestLabels();

    const rank = win
      ? (G.timeLeft >= 45 && G.hull >= 80 ? 'S' : G.timeLeft >= 25 ? 'A' : 'B')
      : (G.shards.filter((s) => s.got).length >= 5 ? 'B' : G.shards.filter((s) => s.got).length >= 3 ? 'C' : 'D');

    const kicker = $('tgResultKicker');
    const title = $('tgResultTitle');
    if (kicker) kicker.textContent = win ? 'VILLAGE AWAKENED / 村庄苏醒' : 'RUN COMPLETE / 本次下潜结束';
    if (title) title.textContent = win ? '海底村庄，已被你点亮。' : (reason === 'hull' ? '船体受损，被迫上浮。' : '潮汐上涨，时间到。');
    const rankEl = $('tgRank');
    if (rankEl) {
      rankEl.textContent = rank;
      rankEl.style.borderColor = win ? '#5cf2e2' : '#ff7a52';
      rankEl.style.color = win ? '#5cf2e2' : '#ff7a52';
    }
    if ($('tgFinalScore')) $('tgFinalScore').textContent = G.score.toLocaleString();
    const gotCount = G.shards.filter((s) => s.got).length;
    if ($('tgFinalShards')) $('tgFinalShards').textContent = `${gotCount}/8`;
    if ($('tgFinalCombo')) $('tgFinalCombo').textContent = `×${Math.max(1, G.maxCombo)}`;
    if ($('tgBestScore')) $('tgBestScore').textContent = getBest().toLocaleString();
    if ($('tgResultSub')) {
      $('tgResultSub').textContent = win
        ? `剩余时间奖励已计入总分（时间 + 船体加成 ${G.bonus} 分）。点击碎片可直接打开对应的真实作品案例。`
        : '每枚碎片都对应一份真实交付。点击已收集的碎片查看案例，或再来一局挑战全部 8 枚。';
    }
    const wrap = $('tgResultShards');
    if (wrap) {
      wrap.innerHTML = '';
      G.shards.forEach((s) => {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'tg-chip' + (s.got ? '' : ' is-locked');
        btn.style.setProperty('--c', s.color);
        btn.textContent = s.got ? `${s.name} ↗` : `${s.name}（未收集）`;
        if (s.got) btn.addEventListener('click', () => openCaseFromGame(s.id));
        wrap.appendChild(btn);
      });
    }
    const retryBtn = $('tgRetryBtn');
    if (retryBtn) retryBtn.focus();
  }

  /* ---------------- 音效状态同步 ---------------- */
  function syncSoundBtn() {
    const w = SFX();
    const btn = $('tgSoundBtn');
    if (!btn) return;
    const on = !!(w && w.enabled);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? '关闭音效' : '开启音效');
  }

  window.addEventListener('wy:sound', () => {
    syncSoundBtn();
    if (SFX() && !SFX().enabled) SFX().tideSet(0);
  });

  /* ---------------- 操控 ---------------- */
  function triggerSonar() {
    if (G.state !== 'playing' || G.sonarCd > 0) return;
    G.sonarCd = SONAR_CD;
    G.sonarReveal = 4.6;
    G.waves.push({ x: G.player.x, y: G.player.y, r: 10, max: 1350, life: 1.55, t: 0, strong: true });
    const w = SFX();
    if (w) w.ping();
  }

  window.addEventListener('keydown', (e) => {
    if (!G.open) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      e.preventDefault();
      e.stopPropagation();
      if (G.state === 'playing' || G.state === 'paused') togglePause();
      else closeGame();
      return;
    }
    if (k === 'p') {
      e.preventDefault();
      e.stopPropagation();
      if (G.state === 'playing' || G.state === 'paused') togglePause();
      return;
    }
    if (G.state !== 'playing') return;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (k === ' ' || k === 'q') {
      if (!e.repeat) triggerSonar();
      return;
    }
    keys.add(k);
  }, true);

  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  window.addEventListener('blur', () => {
    keys.clear();
    pointer.down = false;
    resetJoy();
  });

  doc.addEventListener('visibilitychange', () => {
    if (doc.hidden && G.state === 'playing') togglePause(true);
  });

  /* 指针 / 触屏 */
  canvas.addEventListener('pointerdown', (e) => {
    if (G.state !== 'playing') return;
    if (e.button === 2) {
      triggerSonar();
      return;
    }
    if (e.pointerType === 'touch') {
      if (!joy.active) {
        joy.active = true;
        joy.id = e.pointerId;
        joy.ox = e.clientX;
        joy.oy = e.clientY;
        joy.dx = 0;
        joy.dy = 0;
        if (elJoy) {
          elJoy.style.left = e.clientX + 'px';
          elJoy.style.top = e.clientY + 'px';
          elJoy.classList.add('is-on');
        }
      }
    } else {
      pointer.down = true;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!G.open) return;
    if (joy.active && e.pointerId === joy.id) {
      const dx = e.clientX - joy.ox;
      const dy = e.clientY - joy.oy;
      const d = Math.hypot(dx, dy);
      const maxR = 46;
      const scale = d > maxR ? maxR / d : 1;
      joy.dx = (dx * scale) / maxR;
      joy.dy = (dy * scale) / maxR;
      if (elJoyKnob) elJoyKnob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
    } else if (pointer.down) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }
  });

  function endPointer(e) {
    if (joy.active && e.pointerId === joy.id) resetJoy();
    pointer.down = false;
  }
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);
  root.addEventListener('contextmenu', (e) => e.preventDefault());

  function resetJoy() {
    joy.active = false;
    joy.id = null;
    joy.dx = 0;
    joy.dy = 0;
    if (elJoy) elJoy.classList.remove('is-on');
    if (elJoyKnob) elJoyKnob.style.transform = 'translate(0px, 0px)';
  }

  /* 阻止背景滚轮（捕获阶段，先于 main.js 惯性滚轮处理） */
  window.addEventListener('wheel', (e) => {
    if (G.open) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, { passive: false, capture: true });

  function resize() {
    G.vw = window.innerWidth;
    G.vh = window.innerHeight;
    G.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(G.vw * G.dpr);
    canvas.height = Math.floor(G.vh * G.dpr);
    ctx.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
    G.zoom = Math.max(0.52, Math.min(Math.min(G.vw / 1180, G.vh / 760), 1.06));
  }
  window.addEventListener('resize', resize);

  /* 绑定 UI 按钮 */
  doc.querySelectorAll('[data-open-tide]').forEach((btn) => btn.addEventListener('click', () => {
    const w = SFX();
    if (w) w.open();
    openGame();
  }));
  doc.querySelectorAll('[data-tg-close]').forEach((btn) => btn.addEventListener('click', closeGame));
  const bind = (id, fn) => { const b = $(id); if (b) b.addEventListener('click', fn); };
  bind('tgStartBtn', startRun);
  bind('tgPauseBtn', () => togglePause());
  bind('tgCloseBtn', closeGame);
  bind('tgResumeBtn', () => togglePause(false));
  bind('tgRestartBtn1', startRun);
  bind('tgRetryBtn', startRun);
  bind('tgSonarBtn', triggerSonar);
  bind('tgOpenChaoluoBtn', () => openCaseFromGame('chaoluo'));
  bind('tgSoundBtn', () => {
    const w = SFX();
    if (w) w.toggle();
    syncSoundBtn();
  });
  syncBestLabels();
  syncSoundBtn();

  /* ---------------- 物理与更新 ---------------- */
  function spawnBurst(x, y, color, n, speed) {
    for (let i = 0; i < n; i += 1) {
      if (G.particles.length > 460) break;
      const a = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random() * 0.7) * (speed || 220);
      G.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0.5 + Math.random() * 0.5, t: 0, color, r: 1.5 + Math.random() * 2.5
      });
    }
  }

  function addText(x, y, text, color) {
    G.texts.push({ x, y, text, color, t: 0, life: 1.4 });
  }

  function collectShard(s) {
    s.got = true;
    G.combo = (G.time - G.lastPickup < 7) ? G.combo + 1 : 1;
    G.lastPickup = G.time;
    G.maxCombo = Math.max(G.maxCombo, G.combo);
    const mult = Math.min(G.combo, 5);
    const isLow = G.tideLevel < 0.38;
    const pts = 300 * mult * (isLow ? 2 : 1);
    G.score += pts;
    spawnBurst(s.x, s.y, s.color, 44, 300);
    addText(s.x, s.y - 26, `+${pts}${isLow ? ' 退潮×2' : ''}`, s.color);
    toast(`记忆碎片 ${G.shards.filter((q) => q.got).length}/8 · ${s.name}`, s.fact, s.color);
    const w = SFX();
    if (w) w.collect(Math.min(G.combo, 8));
    syncShardSidebar();

    if (G.shards.every((q) => q.got)) {
      G.state = 'cinematic';
      G.cineT = 0;
      G.cineStart = performance.now();
      G.waves.push({ x: WORLD_W / 2, y: WORLD_H / 2, r: 20, max: 1800, life: 2.6, t: 0, strong: true });
      const ww = SFX();
      if (ww) ww.win();
      toast('全部记忆碎片已集齐', '1605 年的村庄正在浮出水面……', '#f4d48c');
    }
  }

  function update(dt) {
    G.time += dt;

    if (G.state === 'start') {
      const t = G.time * 0.12;
      G.camX += (WORLD_W / 2 + Math.cos(t) * 420 - G.camX) * Math.min(1, dt * 1.5);
      G.camY += (WORLD_H / 2 + Math.sin(t * 1.3) * 260 - G.camY) * Math.min(1, dt * 1.5);
      G.tideLevel = 0.35 + 0.3 * Math.sin(G.time * 0.4);
      G.surgeTimer -= dt;
      if (G.surgeTimer <= 0) {
        G.surgeTimer = 2.8;
        G.waves.push({ x: WORLD_W / 2, y: WORLD_H / 2, r: 20, max: 900, life: 2.6, t: 0, strong: false });
      }
      updateWorldVisuals(dt);
      return;
    }

    if (G.state === 'paused' || G.state === 'result') return;

    if (G.state === 'cinematic') {
      G.cineT = (performance.now() - G.cineStart) / 1000;
      G.camX += (WORLD_W / 2 - G.camX) * Math.min(1, dt * 2);
      G.camY += (WORLD_H / 2 - G.camY) * Math.min(1, dt * 2);
      G.tideLevel = Math.max(0, G.tideLevel - dt * 0.35);
      HOUSES.forEach((h) => { h.lit += (1 - h.lit) * Math.min(1, dt * 2.5); });
      if (Math.random() < dt * 18) {
        const rx = WORLD_W / 2 + (Math.random() - 0.5) * 900;
        const ry = WORLD_H / 2 + (Math.random() - 0.5) * 520;
        spawnBurst(rx, ry, Math.random() > 0.5 ? '#5cf2e2' : '#f4d48c', 12, 140);
      }
      updateParticles(dt);
      if (G.cineT > 3.2) finish(true);
      return;
    }

    // playing
    G.elapsed += dt;
    G.timeLeft -= dt;
    const warnSec = Math.ceil(G.timeLeft);
    if (warnSec <= 10 && warnSec >= 1 && warnSec !== G.lastWarnSec) {
      G.lastWarnSec = warnSec;
      const w = SFX();
      if (w) w.warn();
    }
    if (G.timeLeft <= 0) {
      G.timeLeft = 0;
      finish(false, 'time');
      return;
    }

    // 潮汐周期：26 秒一轮，起始为退潮窗口
    const phase = (G.elapsed % 26) / 26;
    G.tideLevel = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
    const isLow = G.tideLevel < 0.38;

    const prevCd = G.sonarCd;
    G.sonarCd = Math.max(0, G.sonarCd - dt);
    G.sonarReveal = Math.max(0, G.sonarReveal - dt);
    G.invuln = Math.max(0, G.invuln - dt);
    G.shake = Math.max(0, G.shake - dt * 26);
    if (G.time - G.lastPickup > 7 && G.combo > 0) G.combo = 0;

    // 声呐就绪提示
    if (prevCd > 0 && G.sonarCd === 0) {
      const w = SFX();
      if (w) w.sonarReady();
    }

    // 环境声呐波
    G.surgeTimer -= dt;
    if (G.surgeTimer <= 0) {
      G.surgeTimer = 4.5;
      G.waves.push({ x: G.player.x, y: G.player.y, r: 12, max: 330, life: 1.4, t: 0, strong: false });
    }

    // 输入
    let ix = 0;
    let iy = 0;
    if (keys.has('w') || keys.has('arrowup')) iy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) iy += 1;
    if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
    if (keys.has('d') || keys.has('arrowright')) ix += 1;
    if (joy.active) {
      ix += joy.dx;
      iy += joy.dy;
    }
    if (pointer.down) {
      const wx = (pointer.x - G.vw / 2) / G.zoom + G.camX;
      const wy = (pointer.y - G.vh / 2) / G.zoom + G.camY;
      const dx = wx - G.player.x;
      const dy = wy - G.player.y;
      const d = Math.hypot(dx, dy);
      if (d > 18) {
        ix += (dx / d) * Math.min(1, d / 110);
        iy += (dy / d) * Math.min(1, d / 110);
      }
    }
    const il = Math.hypot(ix, iy);
    if (il > 1) { ix /= il; iy /= il; }

    const p = G.player;
    const acc = 1850 * (isLow ? 1.16 : 1);
    p.vx += ix * acc * dt;
    p.vy += iy * acc * dt;

    // 暗流拉力
    G.vortices.forEach((v) => {
      v.x = v.bx + Math.cos(G.elapsed * v.speed * 2 + v.phase) * v.orbit;
      v.y = v.by + Math.sin(G.elapsed * v.speed * 2.4 + v.phase) * v.orbit;
      const dx = v.x - p.x;
      const dy = v.y - p.y;
      const d = Math.hypot(dx, dy);
      const pullR = 270 + G.tideLevel * 50;
      if (d < pullR && d > 1) {
        const f = Math.pow(1 - d / pullR, 1.35) * (880 + G.tideLevel * 320);
        p.vx += (dx / d) * f * dt;
        p.vy += (dy / d) * f * dt;
        // 切向旋转水流
        p.vx += (-dy / d) * f * 0.42 * dt;
        p.vy += (dx / d) * f * 0.42 * dt;
      }
      if (d < v.r + 22 && G.invuln <= 0) {
        G.hull = Math.max(0, G.hull - 22);
        G.invuln = 1.35;
        G.shake = 14;
        p.vx -= (dx / (d || 1)) * 560;
        p.vy -= (dy / (d || 1)) * 560;
        spawnBurst(p.x, p.y, '#ff6a45', 30, 260);
        addText(p.x, p.y - 30, '暗流冲击 -22', '#ff7a52');
        const w = SFX();
        if (w) w.hit();
        if (elFlash) {
          elFlash.classList.add('is-hit');
          window.setTimeout(() => elFlash.classList.remove('is-hit'), 120);
        }
        if (G.hull <= 0) {
          finish(false, 'hull');
          return;
        }
      }
    });

    // 涨潮流体整体漂移
    const drift = Math.max(0, G.tideLevel - 0.5) * 2 * 48;
    p.vx += Math.cos(G.elapsed * 0.23) * drift * dt * 3;
    p.vy += Math.sin(G.elapsed * 0.19) * drift * dt * 3;

    const drag = Math.exp(-3.5 * dt);
    p.vx *= drag;
    p.vy *= drag;
    const spd = Math.hypot(p.vx, p.vy);
    const maxSpd = (isLow ? 520 : 445) * (G.sonarReveal > 0 ? 1.06 : 1);
    if (spd > maxSpd) {
      p.vx = (p.vx / spd) * maxSpd;
      p.vy = (p.vy / spd) * maxSpd;
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < 55) { p.x = 55; p.vx = Math.max(0, p.vx); }
    if (p.x > WORLD_W - 55) { p.x = WORLD_W - 55; p.vx = Math.min(0, p.vx); }
    if (p.y < 55) { p.y = 55; p.vy = Math.max(0, p.vy); }
    if (p.y > WORLD_H - 55) { p.y = WORLD_H - 55; p.vy = Math.min(0, p.vy); }

    // 礁石碰撞
    ROCKS.forEach((r) => {
      const dx = p.x - r.x;
      const dy = p.y - r.y;
      const d = Math.hypot(dx, dy);
      const minD = r.r + 30;
      if (d < minD && d > 0.01) {
        p.x = r.x + (dx / d) * minD;
        p.y = r.y + (dy / d) * minD;
        const dot = (p.vx * dx + p.vy * dy) / d;
        if (dot < 0) {
          p.vx -= (dx / d) * dot * 1.35;
          p.vy -= (dy / d) * dot * 1.35;
        }
      }
    });

    if (spd > 20) {
      const targetA = Math.atan2(p.vy, p.vx);
      let diff = targetA - p.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.angle += diff * Math.min(1, dt * 9);
      if (Math.random() < dt * 42) {
        G.particles.push({
          x: p.x - Math.cos(p.angle) * 30, y: p.y - Math.sin(p.angle) * 30,
          vx: -Math.cos(p.angle) * 60 + (Math.random() - 0.5) * 40,
          vy: -Math.sin(p.angle) * 60 + (Math.random() - 0.5) * 40 - 20,
          life: 0.6 + Math.random() * 0.4, t: 0, color: 'rgba(160,240,245,0.55)', r: 1.4 + Math.random() * 2
        });
      }
    }

    // 收集碎片
    G.shards.forEach((s) => {
      if (!s.got && Math.hypot(s.x - p.x, s.y - p.y) < 56) collectShard(s);
    });
    if (G.state !== 'playing') return;

    // 珍珠
    G.pearls.forEach((pl) => {
      if (pl.active) {
        if (Math.hypot(pl.x - p.x, pl.y - p.y) < 40) {
          pl.active = false;
          pl.timer = 8;
          const pts = isLow ? 60 : 30;
          G.score += pts;
          spawnBurst(pl.x, pl.y, '#d9fbff', 10, 140);
          addText(pl.x, pl.y - 14, `+${pts}`, '#d9fbff');
          const w = SFX();
          if (w) w.pearl();
        }
      } else {
        pl.timer -= dt;
        if (pl.timer <= 0) {
          // 换一个位置重新出现
          pl.x = 150 + rand() * (WORLD_W - 300);
          pl.y = 150 + rand() * (WORLD_H - 300);
          pl.active = true;
        }
      }
    });

    // 镜头跟随（带速度预判）
    const lookX = p.x + p.vx * 0.26;
    const lookY = p.y + p.vy * 0.26;
    const halfW = G.vw / 2 / G.zoom;
    const halfH = G.vh / 2 / G.zoom;
    const targetCamX = Math.max(Math.min(halfW, WORLD_W / 2), Math.min(WORLD_W - Math.min(halfW, WORLD_W / 2), lookX));
    const targetCamY = Math.max(Math.min(halfH, WORLD_H / 2), Math.min(WORLD_H - Math.min(halfH, WORLD_H / 2), lookY));
    const lerpK = 1 - Math.exp(-5.2 * dt);
    G.camX += (targetCamX - G.camX) * lerpK;
    G.camY += (targetCamY - G.camY) * lerpK;

    // 海浪声随潮位变化（约每 0.25 秒更新一次）
    if (Math.floor(G.uiTick) % 3 === 0) {
      const w = SFX();
      if (w) w.tideSet(G.tideLevel);
    }

    updateWorldVisuals(dt);
    updateHUD(false);
  }

  function updateWorldVisuals(dt) {
    // 房屋点亮插值
    const got = G.shards.filter((s) => s.got).length;
    HOUSES.forEach((h) => {
      const target = got >= h.threshold ? 1 : 0.1;
      h.lit += (target - h.lit) * Math.min(1, dt * 3);
    });
    updateParticles(dt);
    G.waves.forEach((w) => {
      w.t += dt;
      w.r = 12 + (w.max - 12) * (w.t / w.life);
    });
    G.waves = G.waves.filter((w) => w.t < w.life);
  }

  function updateParticles(dt) {
    G.particles.forEach((pt) => {
      pt.t += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.exp(-2.2 * dt);
      pt.vy *= Math.exp(-2.2 * dt);
    });
    G.particles = G.particles.filter((pt) => pt.t < pt.life);
    G.texts.forEach((t) => {
      t.t += dt;
      t.y -= 34 * dt;
    });
    G.texts = G.texts.filter((t) => t.t < t.life);
  }

  function updateHUD(force) {
    G.uiTick += 1;
    if (!force && G.uiTick % 5 !== 0) {
      // 进度条每帧更新（CSS transform 便宜）
      if (elTideBar) elTideBar.style.transform = `scaleX(${G.tideLevel.toFixed(3)})`;
      if (elSonarBar) elSonarBar.style.transform = `scaleX(${(1 - G.sonarCd / SONAR_CD).toFixed(3)})`;
      return;
    }
    if (elScore) elScore.textContent = String(G.score).padStart(5, '0');
    if (elTime) {
      elTime.textContent = String(Math.ceil(G.timeLeft));
      elTime.classList.toggle('is-warn', G.timeLeft <= 15);
    }
    if (elCombo) {
      const mult = Math.min(G.combo, 5);
      elCombo.textContent = `连击 ×${mult}`;
      elCombo.classList.toggle('is-on', mult > 1);
    }
    if (elTideBar) elTideBar.style.transform = `scaleX(${G.tideLevel.toFixed(3)})`;
    const isLow = G.tideLevel < 0.38;
    if (elTideLabel) {
      elTideLabel.textContent = isLow ? '退潮窗口 · 双倍积分' : (G.tideLevel > 0.66 ? '涨潮期 · 暗流增强' : '潮位转换中');
      elTideLabel.style.color = isLow ? '#5cf2e2' : (G.tideLevel > 0.66 ? '#ff7a52' : '#d6eff2');
    }
    if (elTidePct) elTidePct.textContent = `${Math.round(G.tideLevel * 100)}%`;
    if (elHullBar) elHullBar.style.transform = `scaleX(${(G.hull / 100).toFixed(3)})`;
    if (elHullText) elHullText.textContent = `${G.hull}%`;
    if (elSonarBar) elSonarBar.style.transform = `scaleX(${(1 - G.sonarCd / SONAR_CD).toFixed(3)})`;
    if (elSonarText) elSonarText.textContent = G.sonarCd > 0 ? `${G.sonarCd.toFixed(1)}s` : '就绪';
    if (elSonarBtn) elSonarBtn.classList.toggle('is-cd', G.sonarCd > 0);
  }

  /* ---------------- 渲染 ---------------- */
  function render() {
    const vw = G.vw;
    const vh = G.vh;
    ctx.save();
    ctx.clearRect(0, 0, vw, vh);

    const bg = ctx.createLinearGradient(0, 0, 0, vh);
    bg.addColorStop(0, '#04161f');
    bg.addColorStop(1, '#020a11');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, vw, vh);

    let sx = 0;
    let sy = 0;
    if (G.shake > 0 && !reduceMotion) {
      sx = (Math.random() - 0.5) * G.shake;
      sy = (Math.random() - 0.5) * G.shake;
    }

    ctx.translate(vw / 2 + sx, vh / 2 + sy);
    ctx.scale(G.zoom, G.zoom);
    ctx.translate(-G.camX, -G.camY);

    drawSeabed();
    drawHouses();
    drawRocks();
    drawVortices();
    drawPearls();
    drawRelics();
    if (G.state !== 'start') {
      drawPlayer();
    }
    drawParticles();
    drawWaves();

    ctx.restore();

    // 水雾暗场（屏幕空间）
    if (G.state !== 'start' && G.state !== 'cinematic' && G.state !== 'result') {
      drawFog();
      drawSonarReveals();
      drawOffscreenArrows();
      ctx.save();
      ctx.translate(vw / 2, vh / 2);
      ctx.scale(G.zoom, G.zoom);
      ctx.translate(-G.camX, -G.camY);
      drawCompass();
      ctx.restore();
    }

    drawSurfaceLight();
  }

  function drawSeabed() {
    // 网格（只画视口内）
    const halfW = G.vw / 2 / G.zoom + 120;
    const halfH = G.vh / 2 / G.zoom + 120;
    const x0 = Math.max(0, Math.floor((G.camX - halfW) / 110) * 110);
    const x1 = Math.min(WORLD_W, G.camX + halfW);
    const y0 = Math.max(0, Math.floor((G.camY - halfH) / 110) * 110);
    const y1 = Math.min(WORLD_H, G.camY + halfH);
    ctx.strokeStyle = 'rgba(92,242,226,0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 110) {
      ctx.moveTo(x, Math.max(0, y0));
      ctx.lineTo(x, Math.min(WORLD_H, y1));
    }
    for (let y = y0; y <= y1; y += 110) {
      ctx.moveTo(Math.max(0, x0), y);
      ctx.lineTo(Math.min(WORLD_W, x1), y);
    }
    ctx.stroke();

    // 海底等深线
    ctx.strokeStyle = 'rgba(92,242,226,0.09)';
    ctx.lineWidth = 1.4;
    CONTOURS.forEach((pts) => {
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    });

    // 世界边界发光框
    ctx.strokeStyle = 'rgba(92,242,226,0.32)';
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 10]);
    ctx.strokeRect(24, 24, WORLD_W - 48, WORLD_H - 48);
    ctx.setLineDash([]);
  }

  function drawHouses() {
    const cine = G.state === 'cinematic' ? Math.min(1, G.cineT / 2.4) : 0;
    HOUSES.forEach((h, i) => {
      ctx.save();
      const lift = cine * (14 + (i % 5) * 5);
      ctx.translate(h.x, h.y - lift);
      ctx.rotate(h.rot);
      const lit = h.lit;
      if (lit > 0.15) {
        const glowR = h.w * 2.2;
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, glowR);
        g.addColorStop(0, `rgba(92,242,226,${(0.16 * lit).toFixed(3)})`);
        g.addColorStop(1, 'rgba(92,242,226,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
      // 地基轮廓
      ctx.strokeStyle = `rgba(92,242,226,${(0.08 + lit * 0.5).toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.strokeRect(-h.w / 2, -h.h / 2, h.w, h.h);
      // 屋脊线（人字屋顶示意）
      ctx.beginPath();
      ctx.moveTo(-h.w / 2, -h.h / 2);
      ctx.lineTo(0, 0);
      ctx.lineTo(h.w / 2, -h.h / 2);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, h.h / 2);
      ctx.strokeStyle = `rgba(92,242,226,${(0.05 + lit * 0.38).toFixed(3)})`;
      ctx.stroke();
      // 暖色窗光
      if (lit > 0.25) {
        ctx.fillStyle = `rgba(244,212,140,${(lit * 0.85).toFixed(3)})`;
        ctx.fillRect(-h.w * 0.3, -h.h * 0.28, 5, 5);
        ctx.fillRect(h.w * 0.16, -h.h * 0.28, 5, 5);
        ctx.fillRect(-h.w * 0.07, h.h * 0.14, 5, 5);
      }
      ctx.restore();
    });
  }

  function drawRocks() {
    ROCKS.forEach((r) => {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.beginPath();
      r.pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      const g = ctx.createRadialGradient(-r.r * 0.3, -r.r * 0.3, 4, 0, 0, r.r * 1.1);
      g.addColorStop(0, '#12343c');
      g.addColorStop(1, '#06181f');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(92,242,226,0.24)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawVortices() {
    G.vortices.forEach((v) => {
      ctx.save();
      ctx.translate(v.x, v.y);
      const pullR = 270 + G.tideLevel * 50;
      const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, pullR);
      rg.addColorStop(0, 'rgba(255,106,69,0.22)');
      rg.addColorStop(0.3, 'rgba(255,106,69,0.09)');
      rg.addColorStop(1, 'rgba(255,106,69,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, pullR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,122,82,0.32)';
      ctx.setLineDash([5, 9]);
      ctx.beginPath();
      ctx.arc(0, 0, pullR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const spin = G.time * 2.6;
      for (let arm = 0; arm < 3; arm += 1) {
        ctx.beginPath();
        for (let k = 0; k < 26; k += 1) {
          const t = k / 25;
          const a = spin + arm * ((Math.PI * 2) / 3) + t * 4.2;
          const rr = 6 + t * v.r * 1.75;
          const px = Math.cos(a) * rr;
          const py = Math.sin(a) * rr;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = 'rgba(255,122,82,0.68)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,106,69,0.85)';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawPearls() {
    G.pearls.forEach((pl) => {
      if (!pl.active) return;
      const bob = Math.sin(G.time * 3 + pl.phase) * 3;
      ctx.save();
      ctx.translate(pl.x, pl.y + bob);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 18);
      g.addColorStop(0, 'rgba(220,252,255,0.8)');
      g.addColorStop(1, 'rgba(160,245,250,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eaffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawRelics() {
    G.shards.forEach((s, i) => {
      if (s.got) return;
      const bob = Math.sin(G.time * 2.2 + s.bob) * 6;
      const x = s.x;
      const y = s.y + bob;
      ctx.save();
      ctx.translate(x, y);

      // 外环光晕
      const pulse = 0.85 + 0.15 * Math.sin(G.time * 3 + i);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 90 * pulse);
      g.addColorStop(0, hexAlpha(s.color, 0.35));
      g.addColorStop(0.5, hexAlpha(s.color, 0.1));
      g.addColorStop(1, hexAlpha(s.color, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 90 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // 双旋转弧
      ctx.strokeStyle = hexAlpha(s.color, 0.75);
      ctx.lineWidth = 1.8;
      const rot = G.time * 1.1 + i;
      ctx.beginPath();
      ctx.arc(0, 0, 34, rot, rot + 2.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 34, rot + Math.PI, rot + Math.PI + 2.1);
      ctx.stroke();

      // 核心菱形
      ctx.rotate(G.time * 0.8);
      ctx.fillStyle = s.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(14, 0);
      ctx.lineTo(0, 18);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.rotate(-(G.time * 0.8));

      // 标签（近处或声呐揭示时显示）
      const near = Math.hypot(s.x - G.player.x, s.y - G.player.y) < 340 || G.sonarReveal > 0 || G.state === 'start';
      if (near) {
        ctx.font = '600 13px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(s.name).width + 20;
        ctx.fillStyle = 'rgba(3,16,24,0.85)';
        ctx.fillRect(-tw / 2, 44, tw, 26);
        ctx.strokeStyle = hexAlpha(s.color, 0.6);
        ctx.lineWidth = 1;
        ctx.strokeRect(-tw / 2, 44, tw, 26);
        ctx.fillStyle = '#eafcfb';
        ctx.fillText(s.name, 0, 62);
      }
      ctx.restore();
    });
  }

  function drawPlayer() {
    const p = G.player;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);

    // 探照灯锥
    if (G.state !== 'start') {
      const lightLen = 330;
      const lg = ctx.createRadialGradient(0, 0, 8, 0, 0, lightLen);
      lg.addColorStop(0, 'rgba(180,255,246,0.24)');
      lg.addColorStop(0.45, 'rgba(92,242,226,0.1)');
      lg.addColorStop(1, 'rgba(92,242,226,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.arc(0, 0, lightLen, -0.48, 0.48);
      ctx.closePath();
      ctx.fill();
    }

    // 推进器尾焰
    const spd = Math.hypot(p.vx, p.vy);
    if (spd > 30) {
      const flame = 14 + Math.min(26, spd * 0.04) + Math.sin(G.time * 40) * 4;
      const fg = ctx.createLinearGradient(-28, 0, -28 - flame, 0);
      fg.addColorStop(0, 'rgba(92,242,226,0.85)');
      fg.addColorStop(1, 'rgba(92,242,226,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(-26, -7);
      ctx.lineTo(-28 - flame, 0);
      ctx.lineTo(-26, 7);
      ctx.closePath();
      ctx.fill();
    }

    // 艇身
    ctx.fillStyle = '#0c2f39';
    ctx.strokeStyle = '#8ff8ef';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 侧翼推进器
    ctx.fillStyle = '#13505c';
    ctx.strokeStyle = 'rgba(143,248,239,0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-14, -25, 22, 7, 3);
    ctx.roundRect(-14, 18, 22, 7, 3);
    ctx.fill();
    ctx.stroke();

    // 驾驶舱玻璃罩
    const dome = ctx.createLinearGradient(-6, -10, 18, 10);
    dome.addColorStop(0, '#d9fffb');
    dome.addColorStop(0.5, '#5cf2e2');
    dome.addColorStop(1, '#166e74');
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.ellipse(9, 0, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // 航行灯
    const blink = Math.sin(G.time * 8) > 0;
    ctx.fillStyle = blink ? '#ff6a45' : 'rgba(255,106,69,0.3)';
    ctx.beginPath();
    ctx.arc(-20, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // 无敌护盾
    if (G.invuln > 0 && Math.sin(G.time * 24) > -0.3) {
      ctx.strokeStyle = 'rgba(92,242,226,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 44, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawParticles() {
    G.particles.forEach((pt) => {
      const a = 1 - pt.t / pt.life;
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * a + 0.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    G.texts.forEach((t) => {
      const a = 1 - t.t / t.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = '700 20px "Cascadia Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = t.color;
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 8;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    });
  }

  function drawWaves() {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    G.waves.forEach((w) => {
      const p = w.t / w.life;
      const alpha = (1 - p) * (w.strong ? 0.55 : 0.25);
      ctx.strokeStyle = `rgba(92,242,226,${alpha.toFixed(3)})`;
      ctx.lineWidth = w.strong ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.stroke();
      if (w.strong) {
        ctx.strokeStyle = `rgba(155,141,255,${(alpha * 0.5).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w.x, w.y, Math.max(1, w.r * 0.86), 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  function drawFog() {
    const p = G.player;
    const psx = (p.x - G.camX) * G.zoom + G.vw / 2;
    const psy = (p.y - G.camY) * G.zoom + G.vh / 2;
    const baseR = (560 - G.tideLevel * 170 + (G.sonarReveal > 0 ? 330 : 0)) * G.zoom;
    const darkBase = 0.26 + G.tideLevel * 0.52 - (G.sonarReveal > 0 ? 0.34 : 0);
    const dark = Math.max(0.12, darkBase);
    const g = ctx.createRadialGradient(psx, psy, baseR * 0.42, psx, psy, baseR * 1.45);
    g.addColorStop(0, 'rgba(1,8,14,0)');
    g.addColorStop(0.62, `rgba(1,8,14,${(dark * 0.45).toFixed(3)})`);
    g.addColorStop(1, `rgba(1,8,14,${dark.toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, G.vw, G.vh);
  }

  function drawSonarReveals() {
    if (G.sonarReveal <= 0) return;
    const fade = Math.min(1, G.sonarReveal / 1.2);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    G.shards.forEach((s) => {
      if (s.got) return;
      const sx = (s.x - G.camX) * G.zoom + G.vw / 2;
      const sy = (s.y - G.camY) * G.zoom + G.vh / 2;
      const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 64);
      g.addColorStop(0, hexAlpha(s.color, 0.42 * fade));
      g.addColorStop(1, hexAlpha(s.color, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, 64, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hexAlpha(s.color, 0.85 * fade);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, 22 + (1 - fade) * 12, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawCompass() {
    const uncollected = G.shards.filter((s) => !s.got);
    if (!uncollected.length) return;
    let nearest = uncollected[0];
    let bestD = Infinity;
    uncollected.forEach((s) => {
      const d = Math.hypot(s.x - G.player.x, s.y - G.player.y);
      if (d < bestD) { bestD = d; nearest = s; }
    });
    const ang = Math.atan2(nearest.y - G.player.y, nearest.x - G.player.x);
    const r = 62;
    const px = G.player.x;
    const py = G.player.y;
    ctx.save();
    ctx.strokeStyle = hexAlpha(nearest.color, 0.35);
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.translate(px + Math.cos(ang) * r, py + Math.sin(ang) * r);
    ctx.rotate(ang);
    ctx.fillStyle = nearest.color;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-5, -5.5);
    ctx.lineTo(-5, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawOffscreenArrows() {
    const vw = G.vw;
    const vh = G.vh;
    const compact = vw < 980;
    const padX = compact ? 46 : 236;
    const topPad = 86;
    const bottomPad = compact ? 126 : 150;

    G.shards.forEach((s) => {
      if (s.got) return;
      const sx = (s.x - G.camX) * G.zoom + vw / 2;
      const sy = (s.y - G.camY) * G.zoom + vh / 2;
      if (sx > padX && sx < vw - (compact ? 46 : 190) && sy > topPad && sy < vh - bottomPad) return;

      const cx = vw / 2;
      const cy = vh / 2;
      const dx = sx - cx;
      const dy = sy - cy;
      const ang = Math.atan2(dy, dx);
      const maxX = (vw / 2) - padX;
      const maxY = (vh / 2) - bottomPad;
      const scale = Math.min(
        maxX / (Math.abs(Math.cos(ang)) || 0.001),
        maxY / (Math.abs(Math.sin(ang)) || 0.001)
      );
      const ex = cx + Math.cos(ang) * scale;
      const ey = cy + Math.sin(ang) * scale;

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-6, -7);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-6, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (!compact) {
        ctx.font = '11px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(220,246,248,0.78)';
        ctx.fillText(s.name, ex, ey + 24);
      }
    });
  }

  function drawSurfaceLight() {
    // 海面投射下来的光束（涨潮时略暗）
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const alpha = 0.05 * (1 - G.tideLevel * 0.5);
    for (let i = 0; i < 4; i += 1) {
      const bx = ((i * 0.27 + G.time * 0.012) % 1.2 - 0.1) * G.vw;
      const g = ctx.createLinearGradient(bx, 0, bx + 180, G.vh);
      g.addColorStop(0, `rgba(92,242,226,${alpha.toFixed(3)})`);
      g.addColorStop(1, 'rgba(92,242,226,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 110, 0);
      ctx.lineTo(bx + 290, G.vh);
      ctx.lineTo(bx + 120, G.vh);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRadar() {
    if (!rctx || G.state === 'result') return;
    const w = radarCanvas.width;
    const h = radarCanvas.height;
    rctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const R = w / 2 - 10;

    // 网格圆
    rctx.strokeStyle = 'rgba(92,242,226,0.18)';
    rctx.lineWidth = 1.5;
    [0.35, 0.68, 1].forEach((k) => {
      rctx.beginPath();
      rctx.arc(cx, cy, R * k, 0, Math.PI * 2);
      rctx.stroke();
    });
    rctx.beginPath();
    rctx.moveTo(cx - R, cy);
    rctx.lineTo(cx + R, cy);
    rctx.moveTo(cx, cy - R);
    rctx.lineTo(cx, cy + R);
    rctx.stroke();

    // 世界边界映射
    const s = R / (WORLD_W * 0.56);
    const mapX = (x) => cx + (x - G.camX) * s;
    const mapY = (y) => cy + (y - G.camY) * s;

    // 暗流
    G.vortices.forEach((v) => {
      const vx = mapX(v.x);
      const vy = mapY(v.y);
      if (Math.hypot(vx - cx, vy - cy) > R - 8) return;
      rctx.fillStyle = 'rgba(255,106,69,0.85)';
      rctx.beginPath();
      rctx.arc(vx, vy, 6, 0, Math.PI * 2);
      rctx.fill();
    });

    // 碎片
    const bright = G.sonarReveal > 0 || G.tideLevel < 0.38;
    G.shards.forEach((sh) => {
      if (sh.got) return;
      const x = mapX(sh.x);
      const y = mapY(sh.y);
      const d = Math.hypot(x - cx, y - cy);
      if (d > R - 8) return;
      rctx.save();
      rctx.globalAlpha = bright ? 1 : 0.38;
      rctx.fillStyle = sh.color;
      rctx.translate(x, y);
      rctx.rotate(Math.PI / 4);
      rctx.fillRect(-6, -6, 12, 12);
      rctx.restore();
    });

    // 玩家
    const px = Math.max(cx - R + 10, Math.min(cx + R - 10, mapX(G.player.x)));
    const py = Math.max(cy - R + 10, Math.min(cy + R - 10, mapY(G.player.y)));
    rctx.fillStyle = '#ffffff';
    rctx.beginPath();
    rctx.arc(px, py, 6, 0, Math.PI * 2);
    rctx.fill();
    rctx.strokeStyle = '#ffffff';
    rctx.lineWidth = 2;
    rctx.beginPath();
    rctx.moveTo(px, py);
    rctx.lineTo(px + Math.cos(G.player.angle) * 16, py + Math.sin(G.player.angle) * 16);
    rctx.stroke();

    // 雷达扫描线
    const sweepA = (G.time * 1.9) % (Math.PI * 2);
    const grad = rctx.createConicGradient ? rctx.createConicGradient(sweepA, cx, cy) : null;
    if (grad) {
      grad.addColorStop(0, 'rgba(92,242,226,0.3)');
      grad.addColorStop(0.16, 'rgba(92,242,226,0)');
      grad.addColorStop(1, 'rgba(92,242,226,0)');
      rctx.fillStyle = grad;
      rctx.beginPath();
      rctx.arc(cx, cy, R, 0, Math.PI * 2);
      rctx.fill();
    }
  }

  function hexAlpha(hex, a) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  }

  function loop(now) {
    if (!G.open) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - G.lastFrame) / 1000));
    G.lastFrame = now;
    update(dt);
    render();
    drawRadar();
    G.raf = requestAnimationFrame(loop);
  }

  /* 测试钩子（不影响玩法） */
  window.__tideGame = {
    open: openGame,
    close: closeGame,
    start: startRun,
    getState: () => ({
      open: G.open,
      state: G.state,
      score: G.score,
      hull: G.hull,
      timeLeft: Math.round(G.timeLeft * 10) / 10,
      tideLevel: Math.round(G.tideLevel * 100) / 100,
      shardsGot: G.shards.filter((s) => s.got).length,
      sonarCd: Math.round(G.sonarCd * 100) / 100,
      combo: G.combo,
      player: { x: Math.round(G.player.x), y: Math.round(G.player.y) }
    }),
    teleport: (x, y) => {
      G.player.x = x;
      G.player.y = y;
      G.player.vx = 0;
      G.player.vy = 0;
    },
    shardPos: (i) => ({ x: G.shards[i].x, y: G.shards[i].y }),
    forceDamage: (n) => { G.hull = Math.max(0, G.hull - n); if (G.hull <= 0) finish(false, 'hull'); },
    forceTime: (sec) => { G.timeLeft = sec; }
  };
})();
