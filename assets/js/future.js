(() => {
  'use strict';

  const doc = document;
  const html = doc.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const $ = (sel, root = doc) => root.querySelector(sel);
  const $$ = (sel, root = doc) => Array.from(root.querySelectorAll(sel));

  /* =========================================================
     1. 音效引擎（Web Audio 合成，无外部音频文件）
     ========================================================= */
  const Sound = (() => {
    const KEY = 'wy-sound';
    let ctx = null;
    let master = null;
    let ambientGain = null;
    let ambientStarted = false;
    let enabled = false;
    let noiseBuf = null;

    const store = {
      get() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
      },
      set(v) {
        try { localStorage.setItem(KEY, v); } catch (e) { /* 忽略隐私模式限制 */ }
      }
    };

    function build() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
      } catch (e) {
        return false;
      }
      master = ctx.createGain();
      master.gain.value = 0.9;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20;
      comp.knee.value = 14;
      comp.ratio.value = 3.5;
      comp.attack.value = 0.004;
      comp.release.value = 0.18;
      master.connect(comp);
      comp.connect(ctx.destination);
      return true;
    }

    function ready() {
      if (!ctx) return false;
      if (enabled && ctx.state === 'suspended') ctx.resume();
      return enabled;
    }

    function tone(opt) {
      if (!ctx) return;
      const t0 = ctx.currentTime + (opt.delay || 0);
      const dur = opt.dur || 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opt.type || 'sine';
      osc.frequency.setValueAtTime(opt.f || 880, t0);
      if (opt.to) osc.frequency.exponentialRampToValueAtTime(opt.to, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(opt.gain || 0.05, t0 + (opt.attack || 0.008));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    }

    function noiseBuffer() {
      if (noiseBuf) return noiseBuf;
      const len = Math.floor(ctx.sampleRate * 0.4);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      return noiseBuf;
    }

    function noise(opt) {
      if (!ctx) return;
      const t0 = ctx.currentTime + (opt.delay || 0);
      const dur = opt.dur || 0.06;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer();
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = opt.freq || 2200;
      bp.Q.value = opt.q || 1.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(opt.gain || 0.03, t0 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(master);
      src.start(t0);
      src.stop(t0 + dur + 0.06);
    }

    function startAmbient() {
      if (!ctx) return;
      if (ambientStarted) {
        ambientGain.gain.setTargetAtTime(0.055, ctx.currentTime, 0.8);
        return;
      }
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;
      filter.Q.value = 0.6;
      ambientGain = ctx.createGain();
      ambientGain.gain.value = 0.0001;

      [55, 82.41, 110, 164.81].forEach((freq, index) => {
        const osc = ctx.createOscillator();
        osc.type = index > 1 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = index > 1 ? 0.1 : 0.28;
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.014;
      lfo.connect(lfoGain);
      lfoGain.connect(ambientGain.gain);
      lfo.start();

      filter.connect(ambientGain);
      ambientGain.connect(master);
      ambientGain.gain.setTargetAtTime(0.055, ctx.currentTime, 1.4);
      ambientStarted = true;
    }

    function paint() {
      const btn = $('#soundToggle');
      if (btn) {
        btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        btn.setAttribute('aria-label', enabled ? '关闭界面音效' : '开启界面音效');
        const text = $('.sound-text', btn);
        if (text) text.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
      }
      window.dispatchEvent(new CustomEvent('wy:sound', { detail: { enabled } }));
    }

    let surfGain = null;
    let surfFilter = null;
    function ensureSurf() {
      if (!ctx || surfGain) return;
      const len = Math.floor(ctx.sampleRate * 3);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.02 * w) / 1.02;
        data[i] = last * 3.2;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      surfFilter = ctx.createBiquadFilter();
      surfFilter.type = 'lowpass';
      surfFilter.frequency.value = 320;
      surfFilter.Q.value = 0.5;
      surfGain = ctx.createGain();
      surfGain.gain.value = 0;
      src.connect(surfFilter);
      surfFilter.connect(surfGain);
      surfGain.connect(master);
      src.start();
    }

    function unlockSilent() {
      if (!ctx && !build()) return false;
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }

    function enable() {
      if (!ctx && !build()) return false;
      if (ctx.state === 'suspended') ctx.resume();
      enabled = true;
      master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.14);
      startAmbient();
      store.set('on');
      paint();
      return true;
    }

    function disable() {
      enabled = false;
      if (ctx && master) master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
      store.set('off');
      paint();
    }

    function toggle() {
      if (enabled) disable();
      else if (enable()) tone({ f: 620, to: 980, dur: 0.1, type: 'triangle', gain: 0.06 });
    }

    return {
      get enabled() { return enabled; },
      get preference() { return store.get(); },
      paint,
      unlockSilent,
      enable,
      disable,
      toggle,
      hover() {
        if (!ready()) return;
        tone({ f: 1480, to: 1980, dur: 0.05, type: 'sine', gain: 0.02 });
      },
      tick() {
        if (!ready()) return;
        noise({ dur: 0.05, gain: 0.05, freq: 2800, q: 2.2 });
      },
      click() {
        if (!ready()) return;
        tone({ f: 520, to: 790, dur: 0.07, type: 'triangle', gain: 0.07 });
        tone({ f: 1040, to: 1380, dur: 0.06, gain: 0.026, delay: 0.035 });
      },
      nav() {
        if (!ready()) return;
        tone({ f: 132, to: 68, dur: 0.18, type: 'sine', gain: 0.06 });
      },
      open() {
        if (!ready()) return;
        tone({ f: 180, to: 940, dur: 0.42, type: 'sawtooth', gain: 0.038 });
        noise({ dur: 0.34, gain: 0.02, freq: 1100, q: 0.8 });
      },
      close() {
        if (!ready()) return;
        tone({ f: 900, to: 200, dur: 0.3, type: 'triangle', gain: 0.045 });
      },
      boot() {
        if (!ready()) return;
        tone({ f: 300, to: 620, dur: 0.55, type: 'sine', gain: 0.03 });
        tone({ f: 620, to: 1240, dur: 0.4, type: 'sine', gain: 0.018, delay: 0.16 });
      },
      ping() {
        if (!ready()) return;
        const t0 = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1240, t0);
        osc.frequency.exponentialRampToValueAtTime(1180, t0 + 0.8);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.09, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.05);
        const delay = ctx.createDelay(1);
        delay.delayTime.value = 0.29;
        const fb = ctx.createGain();
        fb.gain.value = 0.36;
        const wet = ctx.createGain();
        wet.gain.value = 0.42;
        osc.connect(gain);
        gain.connect(master);
        gain.connect(delay);
        delay.connect(fb);
        fb.connect(delay);
        delay.connect(wet);
        wet.connect(master);
        osc.start(t0);
        osc.stop(t0 + 1.1);
        window.setTimeout(() => {
          try { osc.disconnect(); gain.disconnect(); delay.disconnect(); fb.disconnect(); wet.disconnect(); } catch (e) { /* 已释放 */ }
        }, 2600);
      },
      collect(combo) {
        if (!ready()) return;
        const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
        const f = scale[Math.max(0, Math.min(scale.length - 1, (combo || 1) - 1))];
        tone({ f, dur: 0.46, type: 'triangle', gain: 0.075, attack: 0.006 });
        tone({ f: f * 2, dur: 0.34, gain: 0.028, delay: 0.02 });
        tone({ f: f * 1.5, dur: 0.4, gain: 0.02, delay: 0.07 });
      },
      pearl() {
        if (!ready()) return;
        tone({ f: 1318, to: 1760, dur: 0.16, type: 'sine', gain: 0.03 });
      },
      hit() {
        if (!ready()) return;
        tone({ f: 140, to: 42, dur: 0.3, type: 'sawtooth', gain: 0.08 });
        noise({ dur: 0.24, gain: 0.09, freq: 260, q: 0.7 });
      },
      launch() {
        if (!ready()) return;
        tone({ f: 320, to: 86, dur: 0.75, type: 'sine', gain: 0.08 });
        noise({ dur: 0.6, gain: 0.04, freq: 520, q: 0.8 });
      },
      sonarReady() {
        if (!ready()) return;
        tone({ f: 1760, dur: 0.06, gain: 0.022 });
      },
      warn() {
        if (!ready()) return;
        tone({ f: 920, to: 880, dur: 0.07, type: 'square', gain: 0.018 });
      },
      win() {
        if (!ready()) return;
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
          tone({ f, dur: 0.75, type: 'triangle', gain: 0.06, delay: i * 0.11 });
          tone({ f: f * 0.5, dur: 0.9, gain: 0.03, delay: i * 0.11 });
        });
      },
      lose() {
        if (!ready()) return;
        [440, 392, 329.63, 261.63].forEach((f, i) => {
          tone({ f, dur: 0.5, type: 'triangle', gain: 0.05, delay: i * 0.16 });
        });
      },
      tideSet(level) {
        if (!ctx || !master) return;
        if (!enabled) {
          if (surfGain) surfGain.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
          return;
        }
        ensureSurf();
        const lv = Math.max(0, Math.min(1, level));
        surfGain.gain.setTargetAtTime(0.012 + lv * 0.11, ctx.currentTime, 0.35);
        surfFilter.frequency.setTargetAtTime(200 + lv * 480, ctx.currentTime, 0.35);
      }
    };
  })();

  window.WYSound = Sound;

  /* 音效开关按钮 */
  const soundBtn = $('#soundToggle');
  if (soundBtn) {
    Sound.paint();
    soundBtn.addEventListener('click', (event) => {
      event.preventDefault();
      Sound.toggle();
    });
  }

  /* 首次交互解锁音频上下文（浏览器策略要求手势） */
  let gestureDone = false;
  function firstGesture(event) {
    if (gestureDone) return;
    if (event && event.target && event.target.closest && event.target.closest('#soundToggle')) return;
    gestureDone = true;
    Sound.unlockSilent();
    if (Sound.preference !== 'off') {
      Sound.enable();
      Sound.boot();
    }
    doc.removeEventListener('pointerdown', firstGesture, true);
    doc.removeEventListener('keydown', firstGesture, true);
    doc.removeEventListener('wheel', firstGesture, true);
  }
  doc.addEventListener('pointerdown', firstGesture, true);
  doc.addEventListener('keydown', firstGesture, true);
  doc.addEventListener('wheel', firstGesture, true);

  /* 交互音效 */
  let lastHoverEl = null;
  let lastHoverAt = 0;
  doc.addEventListener('pointerover', (event) => {
    if (!Sound.enabled) return;
    const target = event.target instanceof Element
      ? event.target.closest('a, button, .work-card, .coords-item, .honor-item, .lab-card')
      : null;
    if (!target || target === lastHoverEl) return;
    lastHoverEl = target;
    const now = performance.now();
    if (now - lastHoverAt < 60) return;
    lastHoverAt = now;
    Sound.hover();
  });

  doc.addEventListener('click', (event) => {
    if (!Sound.enabled) return;
    const target = event.target instanceof Element ? event.target.closest('a, button') : null;
    if (!target || target.id === 'soundToggle') return;
    if (target.classList.contains('filter-btn')) Sound.tick();
    else if (target.closest('.main-nav, .mobile-nav, .hud-rail, .footer-nav')) Sound.nav();
    else Sound.click();
  });

  /* 案例弹窗开关音 */
  const modal = $('#workModal');
  if (modal) {
    let modalOpen = modal.classList.contains('is-open');
    new MutationObserver(() => {
      const next = modal.classList.contains('is-open');
      if (next === modalOpen) return;
      modalOpen = next;
      if (!Sound.enabled) return;
      if (next) Sound.open();
      else Sound.close();
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  }

  /* 点击能量环 */
  if (!reduce && finePointer) {
    doc.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const ring = doc.createElement('span');
      ring.className = 'click-ripple';
      ring.style.left = event.clientX + 'px';
      ring.style.top = event.clientY + 'px';
      doc.body.appendChild(ring);
      window.setTimeout(() => ring.remove(), 760);
    });
  }

  /* =========================================================
     2. 开机序列
     ========================================================= */
  const boot = $('#boot');
  const bootLog = $('#bootLog');
  const bootBar = $('#bootBar');
  let bootFinished = false;

  function finishBoot() {
    if (bootFinished) return;
    bootFinished = true;
    if (bootBar) bootBar.style.transform = 'scaleX(1)';
    window.setTimeout(() => {
      if (boot) {
        boot.classList.add('is-done');
        window.setTimeout(() => boot.remove(), 900);
      }
      html.classList.remove('is-booting');
      doc.body.classList.add('is-booted');
      try { sessionStorage.setItem('wy-booted', '1'); } catch (e) { /* 忽略 */ }
    }, 240);
  }

  if (boot) {
    let alreadyBooted = false;
    try { alreadyBooted = sessionStorage.getItem('wy-booted') === '1'; } catch (e) { alreadyBooted = false; }

    if (alreadyBooted || reduce) {
      boot.remove();
    } else {
      html.classList.add('is-booting');
      const lines = [
        '> mount /archive/hologram ......... ok',
        '> index 10 case files ............ ok',
        '> calibrate tide field 66.28% .... ok',
        '> audio engine ................ standby',
        '> access granted'
      ];
      let lineIndex = 0;
      let progress = 0;

      const tickBar = window.setInterval(() => {
        progress = Math.min(progress + 4 + Math.random() * 5, 96);
        if (bootBar) bootBar.style.transform = 'scaleX(' + (progress / 100).toFixed(3) + ')';
      }, 90);

      function typeLine() {
        if (lineIndex >= lines.length) {
          window.clearInterval(tickBar);
          finishBoot();
          return;
        }
        const text = lines[lineIndex];
        lineIndex += 1;
        let charIndex = 0;
        (function typeChar() {
          if (charIndex < text.length) {
            bootLog.textContent += text.charAt(charIndex);
            charIndex += 1;
            window.setTimeout(typeChar, 7);
          } else {
            bootLog.textContent += '\n';
            window.setTimeout(typeLine, 110);
          }
        })();
      }
      if (bootLog) bootLog.textContent = '';
      typeLine();
      window.setTimeout(finishBoot, 4600);
    }
  }

  /* =========================================================
     3. 背景粒子场
     ========================================================= */
  (function initField() {
    const canvas = $('#fieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = 0;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    let camX = 0;
    let camY = 0;

    function spawn() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z: 0.25 + Math.random() * 0.75,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        r: 0.7 + Math.random() * 1.6
      };
    }

    function build() {
      const count = width < 760 ? 34 : width < 1200 ? 58 : 82;
      particles = new Array(count).fill(0).map(spawn);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      if (reduce) draw();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const shift = (window.scrollY * 0.04) % (height || 1);
      ctx.lineWidth = 0.6;

      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 > 16000) continue;
          const alpha = (1 - dist2 / 16000) * 0.15 * Math.min(a.z, b.z);
          ctx.strokeStyle = 'rgba(92,242,226,' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(a.x + camX * 26 * a.z, a.y + camY * 26 * a.z);
          ctx.lineTo(b.x + camX * 26 * b.z, b.y + camY * 26 * b.z);
          ctx.stroke();
        }
      }

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const px = p.x + camX * 26 * p.z;
        const py = ((p.y + camY * 26 * p.z - shift) % height + height) % height;
        const radius = p.r * (0.6 + p.z * 1.2) * 4.2;
        const glow = ctx.createRadialGradient(px, py, 0, px, py, radius);
        glow.addColorStop(0, 'rgba(160,252,246,' + (0.5 * p.z).toFixed(3) + ')');
        glow.addColorStop(1, 'rgba(92,242,226,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function step() {
      if (!visible) {
        rafId = 0;
        return;
      }
      camX += (pointerX - camX) * 0.045;
      camY += (pointerY - camY) * 0.045;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;
      }

      draw();
      rafId = window.requestAnimationFrame(step);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (event) => {
      pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    doc.addEventListener('visibilitychange', () => {
      visible = !doc.hidden;
      if (visible && !reduce && !rafId) step();
    });

    resize();
    if (!reduce) step();
  })();

  /* =========================================================
     4. HUD：时钟、滚动读数、分区轨道
     ========================================================= */
  (function initHud() {
    const clock = $('#hudClock');
    const scrollOut = $('#hudScroll');
    const rail = $('#hudRail');
    const sections = $$('main section[id]');
    const labels = {
      hero: 'HERO',
      about: 'ABOUT',
      works: 'WORKS',
      journey: 'JOURNEY',
      coordinates: 'FIELD',
      honors: 'HONORS',
      toolkit: 'TOOLKIT',
      voices: 'VOICES',
      contact: 'CONTACT'
    };

    if (rail && sections.length) {
      sections.forEach((section) => {
        const link = doc.createElement('a');
        link.href = '#' + section.id;
        const label = doc.createElement('span');
        label.textContent = labels[section.id] || section.id.toUpperCase();
        link.appendChild(label);
        rail.appendChild(link);
      });

      const links = $$('a', rail);
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
            });
          });
        }, { rootMargin: '-45% 0px -45% 0px' });
        sections.forEach((section) => observer.observe(section));
      }
    }

    if (clock) {
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Shanghai',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      const tickClock = () => { clock.textContent = formatter.format(new Date()); };
      tickClock();
      window.setInterval(tickClock, 1000);
    }

    if (scrollOut) {
      let pending = false;
      const update = () => {
        pending = false;
        const max = doc.documentElement.scrollHeight - window.innerHeight;
        const y = window.scrollY;
        const ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
        scrollOut.textContent = String(Math.round(ratio * 100)).padStart(3, '0');
        doc.body.classList.toggle('hud-on', y > window.innerHeight * 0.8 && y < max - 140);
      };
      window.addEventListener('scroll', () => {
        if (pending) return;
        pending = true;
        window.requestAnimationFrame(update);
      }, { passive: true });
      window.addEventListener('resize', update);
      update();
    }
  })();

  /* =========================================================
     5. 章节标签解码动效
     ========================================================= */
  (function initDecode() {
    if (reduce || !('IntersectionObserver' in window)) return;
    const labels = $$('.section-label');
    if (!labels.length) return;
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ%/+#01';

    function decode(node) {
      const textNode = node.lastChild;
      if (!textNode || textNode.nodeType !== 3) return;
      const final = textNode.data;
      let frame = 0;
      const total = 14;
      const timer = window.setInterval(() => {
        frame += 1;
        let out = '';
        for (let i = 0; i < final.length; i += 1) {
          const ch = final.charAt(i);
          if (ch === ' ') {
            out += ' ';
          } else if (frame / total > i / final.length) {
            out += ch;
          } else {
            out += glyphs.charAt(Math.floor(Math.random() * glyphs.length));
          }
        }
        textNode.data = out;
        if (frame >= total) {
          window.clearInterval(timer);
          textNode.data = final;
        }
      }, 26);
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        window.setTimeout(() => decode(entry.target), 120);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });

    labels.forEach((label) => observer.observe(label));
  })();
})();
