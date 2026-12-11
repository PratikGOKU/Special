/* =====================================================================
   💗 main.js — wires every section together.
   Content comes from js/config.js (window.CONFIG).
   ===================================================================== */
(function () {
  'use strict';

  const C = window.CONFIG || {};
  const A = window.Anim;
  const { FX, Ambient, setText, typewriter, rand, pick, clamp, elCenter, reduceMotion } = A;
  const S = window.Sound;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
  const wait = (ms) => new Promise((res) => setTimeout(res, reduceMotion ? Math.min(ms, 80) : ms));
  const NS = 'http://www.w3.org/2000/svg';
  const HEART = 'M50 88C20 66 2 48 2 28 2 12 14 2 28 2c10 0 18 6 22 14C54 8 62 2 72 2c14 0 26 10 26 26 0 20-18 38-48 60z';

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /** Jump to top without the smooth-scroll animation (works in older browsers too) */
  function jumpTop() {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  }

  /* ---------------- Config → page text ---------------- */
  function bindConfig() {
    $$('[data-cfg]').forEach((el) => {
      const v = get(el.dataset.cfg);
      if (typeof v === 'string' && v.trim()) setText(el, v);
    });
  }

  /* ---------------- Toast ---------------- */
  let toastTimer = 0;
  function toast(msg, ms) {
    const t = $('#toast');
    setText(t, msg);
    t.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-shown'), ms || 2600);
  }

  /* ---------------- Modals ---------------- */
  const focusStack = [];
  const anyOverlayOpen = () => $$('.modal:not([hidden]), .lightbox:not([hidden]), .final-overlay:not([hidden])').length > 0;
  function openModal(m) {
    focusStack.push(document.activeElement);
    m.hidden = false;
    document.body.classList.add('modal-open');
    const f = m.querySelector('.btn--primary') || m.querySelector('button');
    if (f) setTimeout(() => f.focus({ preventScroll: true }), 60);
  }
  function closeModal(m) {
    if (!m || m.hidden) return;
    m.hidden = true;
    if (!anyOverlayOpen()) document.body.classList.remove('modal-open');
    const prev = focusStack.pop();
    if (prev && prev.focus) prev.focus({ preventScroll: true });
    m.dispatchEvent(new CustomEvent('closed'));
  }
  function initModals() {
    $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(m); }));
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = $$('.final-overlay:not([hidden]), .lightbox:not([hidden]), .modal:not([hidden])');
      if (open.length) {
        const top = open[open.length - 1];
        if (top.id === 'lightbox') closeLightbox();
        else if (top.id === 'finalOverlay') closeFinal();
        else closeModal(top);
      }
    });
  }

  /* =====================================================================
     1. INTRO
     ===================================================================== */
  let opened = false;
  function initIntro() {
    const charger = $('#heartCharger'), level = $('#heartLevel'), count = $('#heartCount');
    const task = $('#taskText'), openBtn = $('#openSurprise');
    const steps = get('intro.taskSteps') || [];
    let taps = 0;

    charger.addEventListener('click', () => {
      const c = elCenter(charger);
      if (taps >= 3) { FX.hearts(c.x, c.y, { count: 8 }); return; }
      taps++;
      level.style.transform = `translateY(${(92 * (1 - taps / 3)).toFixed(1)}px)`;
      count.textContent = taps + '/3';
      charger.classList.remove('is-tapped');
      void charger.offsetWidth;
      charger.classList.add('is-tapped');
      FX.hearts(c.x, c.y, { count: 6 + taps * 4, power: 0.85 });
      S.sfx.tap(taps);
      if (steps[taps - 1]) setText(task, steps[taps - 1]);
      if (taps === 3) {
        charger.classList.add('is-full');
        count.textContent = '';
        openBtn.disabled = false;
        FX.sparkle(c.x, c.y, { count: 26, power: 1.4 });
        setTimeout(() => openBtn.focus({ preventScroll: true }), 250);
      }
    });
    openBtn.addEventListener('click', openSurprise);
  }

  function openSurprise() {
    if (opened) return;
    opened = true;
    const btn = $('#openSurprise');
    const c = elCenter(btn);
    const wipe = $('#heartWipe');
    S.sfx.whoosh();
    FX.hearts(c.x, c.y, { count: 22, power: 1.2 });
    wipe.style.left = c.x + 'px';
    wipe.style.top = c.y + 'px';
    const scale = (Math.hypot(window.innerWidth, window.innerHeight) * 3.2) / 120;
    wipe.classList.add('is-growing');
    void wipe.offsetWidth;
    wipe.style.transform = `scale(${scale.toFixed(2)})`;

    setTimeout(() => {
      document.body.classList.add('is-open');
      document.body.classList.remove('is-locked');
      $('#intro').classList.add('is-leaving');
      $('#main').removeAttribute('aria-hidden');
      jumpTop();
      A.observeReveal();
      wipe.classList.remove('is-growing');
      wipe.classList.add('is-fading');
      setTimeout(() => {
        const w = window.innerWidth, h = window.innerHeight;
        FX.confetti(w * 0.12, h * 0.7, { angle: -65, spread: 50, power: 1.15 });
        FX.confetti(w * 0.88, h * 0.7, { angle: -115, spread: 50, power: 1.15 });
        FX.rain(1800);
        S.sfx.chime();
      }, 420);
      setTimeout(() => {
        const intro = $('#intro');
        if (intro) intro.remove();
        wipe.hidden = true;
      }, 1600);
    }, reduceMotion ? 60 : 1000);
  }

  /* =====================================================================
     NAV + SCROLL
     ===================================================================== */
  function initNav() {
    const toggle = $('#navToggle'), links = $('#navLinks');
    const setOpen = (open) => {
      links.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setOpen(!links.classList.contains('is-open')));
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('click', (e) => { if (!e.target.closest('#nav')) setOpen(false); });

    const map = {};
    $$('[data-nav]').forEach((a) => { map[a.dataset.nav] = a; });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          Object.values(map).forEach((a) => a.classList.remove('is-active'));
          if (map[en.target.id]) map[en.target.id].classList.add('is-active');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(map).forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  function initScroll() {
    const bar = $('#scrollProgress');
    let ticking = false;
    function update() {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? clamp(window.scrollY / max, 0, 1) : 0})`;
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* =====================================================================
     2. HERO — countdown, photos, balloons, cake
     ===================================================================== */
  function initCountdown() {
    const chip = $('#countdownChip');
    const b = C.birthday || { day: 12, month: 12 };
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const bday = new Date(now.getFullYear(), b.month - 1, b.day);
    const diff = Math.round((bday - today) / 86400000);
    const label = `${b.day} ${bday.toLocaleString('en-US', { month: 'long' })}`;
    let txt;
    if (diff === 0) txt = `🎉 ${label} · Aaj tujha divas ahe!`;
    else if (diff === 1) txt = `🥳 Udyach tujha birthday! · ${label}`;
    else if (diff > 1 && diff <= 60) txt = `⏳ Birthday la fakt ${diff} divas baki! · ${label}`;
    else txt = `💗 ${label} · Celebration kadhich sampnar nahi!`;
    setText(chip, txt);
  }

  function initHeroPhotos() {
    const photos = get('hero.photos') || [];
    [['#heroPhotoL', photos[0]], ['#heroPhotoR', photos[1]]].forEach(([sel, src]) => {
      const img = $(sel);
      if (!src) { img.closest('figure').remove(); return; }
      img.src = src;
      img.onerror = () => img.closest('figure').remove();
    });
  }

  function initBalloons() {
    const wrap = $('#balloons');
    const colors = [
      ['#FFC2DA', '#FF69A6'], ['#FFE6F0', '#FF9CC6'], ['#FFE7B8', '#F2B45A'],
      ['#EDE2FF', '#B79BF2'], ['#FFFFFF', '#F4BFD5'], ['#FF9CC6', '#E64C8A']
    ];
    const small = window.innerWidth < 700;
    const spots = small
      ? [[-3, 70, 48], [84, 76, 44], [-5, 34, 42], [88, 40, 46], [6, 6, 38], [80, 8, 40]]
      : [[4, 58, 70], [12, 26, 58], [2, 8, 52], [87, 62, 66], [92, 32, 56], [80, 10, 60], [7, 84, 44], [91, 86, 42]];
    spots.forEach(([x, y, s], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'balloon';
      b.tabIndex = -1;
      b.setAttribute('aria-hidden', 'true');
      const [c1, c2] = colors[i % colors.length];
      b.style.cssText = `--x:${x}%;--y:${y}%;--s:${s}px;--c1:${c1};--c2:${c2};--dur:${rand(4.5, 7).toFixed(2)}s;--delay:${(-rand(0, 5)).toFixed(2)}s`;
      b.innerHTML = '<span class="balloon__string"></span>';
      b.addEventListener('click', () => {
        if (b.classList.contains('is-popped')) return;
        const c = elCenter(b);
        b.classList.remove('is-respawn');
        b.classList.add('is-popped');
        FX.confetti(c.x, c.y, { count: 36, spread: 360, power: 0.55, colors: [c1, c2, '#FFFFFF'] });
        FX.text(c.x, c.y - 10, pick(['Pop! 💥', 'Yay! 🎉', '💗', 'Boom! 🎈']));
        S.sfx.pop();
        setTimeout(() => { b.classList.remove('is-popped'); b.classList.add('is-respawn'); }, 3200);
      });
      wrap.appendChild(b);
    });
  }

  function initCake() {
    const cake = $('#cake'), hint = $('#cakeHint'), relight = $('#relightBtn');
    let state = 'lit';
    cake.addEventListener('click', () => {
      const r = cake.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height * 0.22;
      if (state === 'lit') {
        state = 'wishing';
        cake.classList.add('is-wishing');
        setText(hint, get('hero.wishHint') || '🤫✨');
        FX.sparkle(x, y, { count: 16 });
        S.sfx.sparkle();
        return;
      }
      if (state === 'wishing') {
        state = 'out';
        cake.classList.remove('is-wishing');
        cake.classList.add('is-out');
        S.sfx.whoosh();
        setTimeout(() => {
          FX.confetti(x, y, { count: 170, spread: 110, power: 1.1 });
          FX.hearts(x, y, { count: 14, up: true });
          S.sfx.happyBirthday();
          setText(hint, get('hero.cakeDone'));
          relight.hidden = false;
        }, 380);
        return;
      }
      FX.hearts(x, y, { count: 8, up: true });
    });
    relight.addEventListener('click', () => {
      state = 'lit';
      cake.classList.remove('is-out');
      setText(hint, get('hero.cakeHint'));
      relight.hidden = true;
      S.sfx.chime();
    });
  }

  /* =====================================================================
     3. ROSE — SVG bloom + bouquet
     ===================================================================== */
  function svg(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const PETAL = 'M0 0C-26-8-38-44-22-64C-12-76-2-70 0-64C2-70 12-76 22-64C38-44 26-8 0 0Z';
  const LEAF = 'M0 0C18-16 50-18 70 0C50 18 18 16 0 0Z';
  const RINGS = [
    { n: 7, s: 1.22, off: 0, fill: 'rgOuter', s0: 0.45 },
    { n: 6, s: 1.0, off: 26, fill: 'rgOuter2', s0: 0.54 },
    { n: 5, s: 0.8, off: 8, fill: 'rgMid', s0: 0.68 },
    { n: 5, s: 0.6, off: 44, fill: 'rgMid', s0: 0.9 },
    { n: 4, s: 0.42, off: 18, fill: 'rgInner', s0: 1 },
    { n: 3, s: 0.28, off: 70, fill: 'rgInner', s0: 1 }
  ];

  function grad(defs, id, stops, attrs) {
    const g = svg(attrs && attrs.radial ? 'radialGradient' : 'linearGradient', Object.assign({ id }, attrs && attrs.radial ? {} : { x1: 0, y1: 1, x2: 0, y2: 0 }, attrs && attrs.a), defs);
    stops.forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, g));
  }

  function roseRings(parent, animated) {
    let k = 0;
    RINGS.forEach((ring) => {
      const rg = svg('g', { filter: 'url(#rShadow)' }, parent);
      for (let i = 0; i < ring.n; i++) {
        const ang = ring.off + (360 / ring.n) * i;
        const holder = svg('g', { transform: `rotate(${ang.toFixed(1)}) scale(${ring.s})` }, rg);
        const p = svg('path', { d: PETAL, fill: `url(#${ring.fill})`, stroke: 'rgba(110,10,50,0.28)', 'stroke-width': 0.9 }, holder);
        if (animated) {
          p.setAttribute('class', 'petal');
          p.style.setProperty('--s0', ring.s0);
          p.style.setProperty('--d', (k * 0.075).toFixed(3) + 's');
        }
        k++;
      }
    });
    const core = svg('g', { class: animated ? 'core' : '' }, parent);
    svg('circle', { r: 10, fill: 'url(#rgCore)' }, core);
    svg('path', { d: 'M-5 2C-7-4 0-9 5-4C8-1 4 5-1 4C-3 3-3 0 0-1', stroke: '#4d0622', 'stroke-width': 1.5, fill: 'none', 'stroke-linecap': 'round' }, core);
  }

  function buildRose() {
    const root = $('#roseSvg');
    const defs = svg('defs', {}, root);
    grad(defs, 'rgOuter', [[0, '#B0124F'], [0.5, '#EE4A8B'], [1, '#FFA3CB']]);
    grad(defs, 'rgOuter2', [[0, '#A5104A'], [0.55, '#E83F84'], [1, '#FF8FBF']]);
    grad(defs, 'rgMid', [[0, '#930D42'], [0.55, '#DC3276'], [1, '#FF7DB3']]);
    grad(defs, 'rgInner', [[0, '#7C0A37'], [0.6, '#C8256A'], [1, '#F2609C']]);
    grad(defs, 'rgCore', [[0, '#B3164F'], [1, '#5E0729']], { radial: true });
    grad(defs, 'rgLeaf', [[0, '#2F8F5B'], [1, '#86D094']], { a: { x1: 0, y1: 0, x2: 1, y2: 0 } });
    grad(defs, 'rgStem', [[0, '#2E7D4F'], [1, '#5FB36F']]);
    grad(defs, 'rgWrapBack', [[0, '#FDE0EA'], [1, '#FFFFFF']]);
    grad(defs, 'rgWrapFront', [[0, '#F8C8DC'], [1, '#FFF6FA']]);
    grad(defs, 'rgRibbon', [[0, '#E64C8A'], [1, '#FF9CC6']], { a: { x1: 0, y1: 0, x2: 1, y2: 1 } });
    const f = svg('filter', { id: 'rShadow', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs);
    svg('feDropShadow', { dx: 0, dy: 2, stdDeviation: 2.4, 'flood-color': '#5c0a2e', 'flood-opacity': 0.3 }, f);
    const head = svg('g', { id: 'roseHead' }, defs);
    roseRings(head, false);

    const sway = svg('g', { class: 'sway' }, root);

    // back wrap + bouquet (hidden until accepted)
    svg('path', { class: 'wrap-back', d: 'M34 168Q200 112 366 168L238 466H162Z', fill: 'url(#rgWrapBack)', stroke: 'rgba(255,105,166,0.3)', 'stroke-width': 1.5 }, sway);
    const leafSpots = [[64, 206, 195, 1.1], [336, 206, -15, 1.1], [98, 124, 225, 0.95], [302, 124, -45, 0.95], [200, 70, -90, 0.85], [52, 272, 160, 0.9], [348, 272, 20, 0.9]];
    leafSpots.forEach(([x, y, r, s], i) => {
      const g = svg('g', { class: 'bq' }, sway);
      g.style.setProperty('--d', (0.05 * i).toFixed(2) + 's');
      const t = svg('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${s})` }, g);
      svg('path', { d: LEAF, fill: 'url(#rgLeaf)' }, t);
      svg('path', { d: 'M4 0H62', stroke: 'rgba(255,255,255,0.45)', 'stroke-width': 1.5, fill: 'none' }, t);
    });
    [[72, 150], [328, 150], [138, 58], [262, 58], [60, 300], [340, 300]].forEach(([x, y], i) => {
      const g = svg('g', { class: 'bq' }, sway);
      g.style.setProperty('--d', (0.3 + 0.06 * i).toFixed(2) + 's');
      [[0, 0, 5], [9, -6, 4], [-8, -7, 4], [6, 8, 3.5], [-7, 7, 3.5], [0, -13, 3]].forEach(([dx, dy, r]) => {
        svg('circle', { cx: x + dx, cy: y + dy, r, fill: '#FFFFFF', stroke: 'rgba(255,143,191,0.6)', 'stroke-width': 1 }, g);
      });
    });
    [[118, 170, 0.6], [282, 170, 0.6], [152, 104, 0.54], [248, 104, 0.54], [200, 80, 0.48], [86, 240, 0.5], [314, 240, 0.5]].forEach(([x, y, s], i) => {
      const g = svg('g', { class: 'bq' }, sway);
      g.style.setProperty('--d', (0.15 + 0.1 * i).toFixed(2) + 's');
      svg('use', { href: '#roseHead', transform: `translate(${x} ${y}) scale(${s}) rotate(${i * 23})` }, g);
    });

    // single stem (visible before bouquet)
    const stem = svg('g', { class: 'stem' }, sway);
    svg('path', { class: 'stem-line', d: 'M200 250C194 310 212 370 202 470', stroke: 'url(#rgStem)', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, stem);
    [[199, 335, 200], [204, 398, -22]].forEach(([x, y, r]) => {
      const t = svg('g', { transform: `translate(${x} ${y}) rotate(${r})` }, stem);
      const leaf = svg('g', { class: 'leaf' }, t);
      svg('path', { d: LEAF, fill: 'url(#rgLeaf)' }, leaf);
      svg('path', { d: 'M4 0H62', stroke: 'rgba(255,255,255,0.45)', 'stroke-width': 1.5, fill: 'none' }, leaf);
    });

    // the main, animated rose
    const main = svg('g', { transform: 'translate(200 190)' }, sway);
    roseRings(main, true);

    // front wrap + bow
    const front = svg('g', { class: 'wrap-front' }, sway);
    front.style.setProperty('--d', '0.2s');
    svg('path', { d: 'M46 250Q200 336 354 250L240 472H160Z', fill: 'url(#rgWrapFront)', stroke: 'rgba(230,76,138,0.35)', 'stroke-width': 1.5 }, front);
    svg('path', { d: 'M200 293V470M124 280L178 470M276 280L222 470', stroke: 'rgba(230,76,138,0.16)', 'stroke-width': 1.5, fill: 'none' }, front);
    const bow = svg('g', { class: 'bow' }, sway);
    bow.style.setProperty('--d', '0.7s');
    const bt = svg('g', { transform: 'translate(200 392)' }, bow);
    svg('path', { d: 'M-4 6L-26 56L-14 51L-8 60Z M4 6L26 56L14 51L8 60Z', fill: 'url(#rgRibbon)' }, bt);
    svg('ellipse', { cx: -26, cy: -4, rx: 25, ry: 13, transform: 'rotate(-18 -26 -4)', fill: 'none', stroke: 'url(#rgRibbon)', 'stroke-width': 9 }, bt);
    svg('ellipse', { cx: 26, cy: -4, rx: 25, ry: 13, transform: 'rotate(18 26 -4)', fill: 'none', stroke: 'url(#rgRibbon)', 'stroke-width': 9 }, bt);
    svg('rect', { x: -10, y: -11, width: 20, height: 20, rx: 7, fill: '#E64C8A' }, bt);
  }

  function initRose() {
    buildRose();
    const stage = $('#roseStage'), heartsBox = $('#roseHearts');
    const accept = $('#acceptRose'), msg = $('#roseMessage');
    let accepted = false, heartTimer = 0, stageVisible = false;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { stageVisible = en[0].isIntersecting; }).observe(stage);
    }
    function spawnHeart() {
      if (!stageVisible || document.hidden) return;
      const h = document.createElement('span');
      h.className = 'float-heart';
      h.textContent = pick(['💗', '💖', '💕', '🌹', '💞', '✨', '❤️']);
      h.style.left = rand(14, 82) + '%';
      h.style.setProperty('--fs', rand(14, 28).toFixed(0) + 'px');
      h.style.setProperty('--dx', rand(-60, 60).toFixed(0) + 'px');
      h.style.setProperty('--rot', rand(-40, 40).toFixed(0) + 'deg');
      h.style.setProperty('--dur', rand(2.8, 4.2).toFixed(2) + 's');
      heartsBox.appendChild(h);
      setTimeout(() => h.remove(), 4400);
    }

    accept.addEventListener('click', async () => {
      if (accepted) return;
      accepted = true;
      accept.disabled = true;
      stage.classList.add('is-visible', 'is-bloomed');
      S.sfx.chime();
      for (let i = 0; i < 6; i++) setTimeout(spawnHeart, i * 140);
      heartTimer = setInterval(spawnHeart, 520);
      await wait(2700);
      const c = elCenter(stage);
      FX.sparkle(c.x, c.y - c.h * 0.1, { count: 30, power: 1.6 });
      FX.hearts(c.x, c.y - c.h * 0.1, { count: 18, power: 1.1 });
      stage.classList.add('is-bouquet');
      S.sfx.sparkle();
      await wait(1500);
      accept.hidden = true;
      msg.hidden = false;
      setText(msg, get('rose.acceptedMessage'));
      FX.confetti(c.x, c.y, { count: 90, spread: 120, power: 0.9 });
      S.sfx.success();
    });

    // Kiss popup
    const modal = $('#kissModal'), title = $('#kissTitle'), text = $('#kissText'), cnt = $('#kissCount');
    const more = $('#kissMore'), lips = $('#kissLips');
    const replies = get('rose.kiss.replies') || [];
    let kisses = 0;
    setText(more, get('rose.kiss.more') || 'Ajun ek! 🙈');
    setText($('#kissClose'), get('rose.kiss.close') || 'Close 💗');

    function kissMarks(n) {
      const card = modal.querySelector('.modal__card');
      for (let i = 0; i < n; i++) {
        const k = document.createElement('span');
        k.className = 'kiss-mark';
        k.textContent = pick(['💋', '😘', '💗', '💋', '💕']);
        k.style.left = rand(8, 86) + '%';
        k.style.top = rand(10, 80) + '%';
        k.style.setProperty('--fs', rand(18, 34).toFixed(0) + 'px');
        k.style.setProperty('--dx', rand(-50, 50).toFixed(0) + 'px');
        k.style.setProperty('--dy', rand(-110, -40).toFixed(0) + 'px');
        k.style.setProperty('--rot', rand(-30, 30).toFixed(0) + 'deg');
        k.style.animationDelay = (i * 0.07).toFixed(2) + 's';
        card.appendChild(k);
        setTimeout(() => k.remove(), 2400);
      }
    }
    function restartLips() { lips.style.animation = 'none'; void lips.offsetWidth; lips.style.animation = ''; }

    $('#kissBtn').addEventListener('click', () => {
      kisses = 1;
      cnt.textContent = kisses;
      setText(title, get('rose.kiss.title') || 'Mwahhh! 😘');
      setText(text, get('rose.kiss.message') || '');
      openModal(modal);
      kissMarks(9);
      S.sfx.kiss();
      const c = elCenter($('#kissBtn'));
      FX.hearts(c.x, c.y, { count: 14 });
    });
    more.addEventListener('click', () => {
      kisses++;
      cnt.textContent = kisses;
      if (replies.length) setText(text, replies[(kisses - 2) % replies.length]);
      restartLips();
      kissMarks(7);
      S.sfx.kiss();
      const c = elCenter(lips);
      FX.hearts(c.x, c.y, { count: 10, power: 0.9 });
    });
  }

  /* =====================================================================
     4. GALLERY + LIGHTBOX
     ===================================================================== */
  const photos = (get('gallery.photos') || []).filter((p) => p && p.src);
  const liked = new Set();
  const cardLikes = [];
  let lbIndex = 0, lbOpen = false;

  function initGallery() {
    const g = $('#gallery');
    photos.forEach((p, i) => {
      const card = document.createElement('figure');
      card.className = 'photo-card';
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--delay', ((i % 3) * 0.08).toFixed(2) + 's');
      card.style.setProperty('--tilt', (i % 2 ? 1.2 : -1.2) + 'deg');
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Open photo ${i + 1}`);

      const media = document.createElement('div');
      media.className = 'photo-card__media';
      const img = document.createElement('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = `Our memory ${i + 1}`;
      if (p.w && p.h) { img.width = p.w; img.height = p.h; }
      img.addEventListener('load', () => media.classList.add('is-loaded'));
      img.addEventListener('error', () => { console.warn('[gallery] Photo not found:', p.thumb || p.src); card.remove(); });
      img.src = p.thumb || p.src;
      media.appendChild(img);

      const num = document.createElement('span');
      num.className = 'photo-card__num';
      num.textContent = '#' + String(i + 1).padStart(2, '0');
      const zoom = document.createElement('span');
      zoom.className = 'photo-card__zoom';
      zoom.textContent = 'Tap to view 🔍';
      const like = document.createElement('button');
      like.type = 'button';
      like.className = 'photo-card__like';
      like.setAttribute('aria-label', 'Love this photo');
      like.setAttribute('aria-pressed', 'false');
      like.innerHTML = '<span class="off">💗</span>';
      like.addEventListener('click', (e) => { e.stopPropagation(); toggleLike(i, like); });
      cardLikes[i] = like;
      media.append(num, zoom, like);

      card.appendChild(media);
      if (p.caption) {
        const cap = document.createElement('figcaption');
        cap.className = 'photo-card__caption';
        setText(cap, p.caption);
        card.appendChild(cap);
      }
      card.addEventListener('click', () => openLightbox(i));
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); } });
      g.appendChild(card);
    });
  }

  function toggleLike(i, fromEl) {
    const on = !liked.has(i);
    if (on) liked.add(i); else liked.delete(i);
    const btn = cardLikes[i];
    if (btn) {
      btn.classList.toggle('is-liked', on);
      btn.setAttribute('aria-pressed', String(on));
    }
    if (lbOpen && i === lbIndex) $('#lbLove').classList.toggle('is-liked', on);
    if (on) {
      const c = elCenter(fromEl || btn);
      FX.hearts(c.x, c.y, { count: 12, power: 0.8 });
      S.sfx.pop();
    }
  }

  function showPhoto(i) {
    const n = photos.length;
    lbIndex = (i + n) % n;
    const p = photos[lbIndex];
    const img = $('#lbImg');
    img.classList.add('is-switching');
    const pre = new Image();
    pre.onload = pre.onerror = () => {
      img.src = p.src;
      img.alt = `Our memory ${lbIndex + 1}`;
      requestAnimationFrame(() => img.classList.remove('is-switching'));
    };
    pre.src = p.src;
    setText($('#lbCaption'), p.caption || '');
    $('#lbCount').textContent = `${lbIndex + 1} / ${n}`;
    $('#lbLove').classList.toggle('is-liked', liked.has(lbIndex));
    [1, -1].forEach((d) => { const q = photos[(lbIndex + d + n) % n]; if (q) new Image().src = q.src; });
  }
  function openLightbox(i) {
    const lb = $('#lightbox');
    focusStack.push(document.activeElement);
    lbOpen = true;
    lb.hidden = false;
    document.body.classList.add('modal-open');
    showPhoto(i);
    setTimeout(() => $('#lbClose').focus({ preventScroll: true }), 50);
  }
  function closeLightbox() {
    const lb = $('#lightbox');
    if (lb.hidden) return;
    lb.hidden = true;
    lbOpen = false;
    if (!anyOverlayOpen()) document.body.classList.remove('modal-open');
    const prev = focusStack.pop();
    if (prev && prev.focus) prev.focus({ preventScroll: true });
  }
  function initLightbox() {
    const lb = $('#lightbox');
    $('#lbClose').addEventListener('click', closeLightbox);
    $('#lbPrev').addEventListener('click', () => { showPhoto(lbIndex - 1); S.sfx.tap(1); });
    $('#lbNext').addEventListener('click', () => { showPhoto(lbIndex + 1); S.sfx.tap(2); });
    $('#lbLove').addEventListener('click', (e) => toggleLike(lbIndex, e.currentTarget));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.id === 'lbFigure') closeLightbox(); });
    document.addEventListener('keydown', (e) => {
      if (!lbOpen) return;
      if (e.key === 'ArrowLeft') showPhoto(lbIndex - 1);
      else if (e.key === 'ArrowRight') showPhoto(lbIndex + 1);
    });
    let sx = 0, sy = 0, tracking = false;
    lb.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; tracking = true; });
    lb.addEventListener('pointerup', (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
    });
    let lastTap = 0;
    $('#lbImg').addEventListener('click', (e) => {
      const now = Date.now();
      if (now - lastTap < 320) toggleLike(lbIndex, e.currentTarget);
      lastTap = now;
    });
  }

  /* =====================================================================
     5. LITTLE MOMENT — stickman scene: I walk in, give her a rose,
        and kiss her forehead 🌹😘  (pure SVG + JS, no libraries)
     ===================================================================== */
  function initScene() {
    const stage = $('#sceneStage'), svg = $('#sceneSvg');
    if (!stage || !svg) return;
    const cap = $('#sceneCaption'), replay = $('#sceneReplay');
    const bBoy = $('#bubbleBoy'), bGirl = $('#bubbleGirl');
    const lBoy = $('#labelBoy'), lGirl = $('#labelGirl');
    const cfg = get('scene') || {};
    const captions = cfg.captions || [];
    const CAP_AT = [0, 1.4, 4.2, 6.2, 10.0, 13.0];
    const END = 14.4;

    // ---- geometry (viewBox units)
    const GROUND = 270;
    const BOY = { torso: 66, neck: 22, leg: 62, up: 24, fore: 22, hipY: GROUND - 62 };
    const GIRL = { torso: 54, neck: 20, leg: 50, up: 22, fore: 20, hipY: GROUND - 50, x: 410 };
    const D2R = Math.PI / 180;
    const cl01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const sm = (a, b, t) => { const k = cl01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
    const L = (a, b, k) => a + (b - a) * k;
    const rot = (x, y, deg) => { const r = deg * D2R, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };

    /* ---------- build the SVG ---------- */
    const mk = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach((k) => n.setAttribute(k, attrs[k]));
      if (parent) parent.appendChild(n);
      return n;
    };
    svg.innerHTML = `
      <defs>
        <linearGradient id="scSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFD9E8"/><stop offset=".55" stop-color="#FFE9F1"/><stop offset="1" stop-color="#FFF5F8"/>
        </linearGradient>
        <radialGradient id="scSun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#FFF1C9"/><stop offset=".55" stop-color="#FFD3A8"/><stop offset="1" stop-color="#FFB3C9" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="scGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FBC2D8"/><stop offset="1" stop-color="#F7A6C7"/>
        </linearGradient>
        <linearGradient id="scDress" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FF9CC6"/><stop offset="1" stop-color="#FF69A6"/>
        </linearGradient>
        <linearGradient id="scBigGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFC1DB"/><stop offset="1" stop-color="#FF7FB4"/>
        </linearGradient>
      </defs>
      <rect x="-200" y="-20" width="1040" height="360" fill="url(#scSky)"/>
      <circle cx="486" cy="96" r="70" fill="url(#scSun)"/>
      <circle cx="486" cy="96" r="30" fill="#FFE7B8" opacity=".9"/>
      <g class="sc-cloud"><ellipse cx="120" cy="70" rx="34" ry="13"/><ellipse cx="146" cy="62" rx="22" ry="14"/><ellipse cx="98" cy="66" rx="18" ry="10"/></g>
      <g class="sc-cloud sc-cloud--2"><ellipse cx="300" cy="44" rx="28" ry="10"/><ellipse cx="320" cy="38" rx="18" ry="11"/></g>
      <g class="sc-cloud sc-cloud--3"><ellipse cx="590" cy="120" rx="30" ry="11"/><ellipse cx="610" cy="113" rx="18" ry="11"/></g>
      <path d="M-200 252 Q 40 186 220 240 Q 360 204 480 238 Q 600 198 840 244 L 840 340 L -200 340 Z" fill="#FBD3E3" opacity=".75"/>
      <path d="M-200 270 Q 160 256 320 268 T 840 262 L 840 340 L -200 340 Z" fill="url(#scGround)"/>
      <g id="scFlowers"></g>
      <g id="scBig" opacity="0"><g class="sc-big-inner"><path d="${HEART}" fill="url(#scBigGrad)" opacity=".5"/></g></g>
      <g id="scRoseBack"></g>
      <g id="scBoy"></g>
      <g id="scGirl"></g>
      <g id="scRoseFront"></g>
      <g id="scFloat" class="sc-float-wrap"></g>
      <text id="scKissMark" x="0" y="0" text-anchor="middle" dominant-baseline="central" font-size="16" opacity="0">💋</text>`;

    // little flowers on the ground
    const flowers = $('#scFlowers', svg);
    [[40, '#FF8FBF'], [96, '#FFFFFF'], [160, '#FF69A6'], [238, '#FFD1E3'], [472, '#FF8FBF'], [540, '#FFFFFF'], [604, '#FF69A6']].forEach(([x, c], i) => {
      const y = GROUND + 4 + (i % 2) * 4;
      mk('line', { x1: x, y1: y, x2: x, y2: y - 14, stroke: '#4CC38A', 'stroke-width': 2, 'stroke-linecap': 'round' }, flowers);
      [0, 72, 144, 216, 288].forEach((a) => {
        const [dx, dy] = rot(0, -4.2, a);
        mk('circle', { cx: x + dx, cy: y - 16 + dy, r: 3.2, fill: c, stroke: 'rgba(194,24,91,.25)', 'stroke-width': 0.6 }, flowers);
      });
      mk('circle', { cx: x, cy: y - 16, r: 2.2, fill: '#F2C46D' }, flowers);
    });

    // floating hearts (shown after the kiss)
    const floatG = $('#scFloat', svg);
    [[318, 156, 0], [468, 140, 0.6], [342, 104, 1.2], [446, 92, 1.8], [298, 206, 2.4], [482, 200, 3]].forEach(([x, y, d]) => {
      const g = mk('g', { transform: `translate(${x} ${y})` }, floatG);
      const anim = mk('g', { class: 'sc-float' }, g); // CSS animates this group (no transform attribute on it)
      mk('path', { d: HEART, fill: '#FF69A6', transform: 'translate(-7 -6.4) scale(.14)' }, anim);
      anim.style.animationDelay = d + 's';
    });

    /** Builds one stick figure. Returns handles to every moving joint. */
    function figure(root, D, girl) {
      const f = {};
      f.g = mk('g', {}, root);
      f.legB = mk('g', {}, f.g);
      mk('line', { x1: 0, y1: 0, x2: 0, y2: D.leg, class: 'sc-line' }, f.legB);
      mk('line', { x1: 0, y1: D.leg, x2: 7, y2: D.leg, class: 'sc-line' }, f.legB);
      f.legF = mk('g', {}, f.g);
      mk('line', { x1: 0, y1: 0, x2: 0, y2: D.leg, class: 'sc-line' }, f.legF);
      mk('line', { x1: 0, y1: D.leg, x2: 7, y2: D.leg, class: 'sc-line' }, f.legF);
      f.body = mk('g', {}, f.g);
      const sh = mk('g', { transform: `translate(0 ${-D.torso})` }, f.body);
      const arm = () => {
        const a = mk('g', {}, sh);
        mk('line', { x1: 0, y1: 0, x2: 0, y2: D.up, class: 'sc-line' }, a);
        const e = mk('g', { transform: `translate(0 ${D.up})` }, a);
        const fore = mk('g', {}, e);
        mk('line', { x1: 0, y1: 0, x2: 0, y2: D.fore, class: 'sc-line' }, fore);
        return { a, fore };
      };
      f.armB = arm();
      mk('line', { x1: 0, y1: 0, x2: 0, y2: -D.torso, class: 'sc-line' }, f.body);
      if (girl) mk('path', { d: `M-3 ${-D.torso + 8} L-21 6 Q0 13 21 6 L3 ${-D.torso + 8} Z`, class: 'sc-dress' }, f.body);
      else mk('path', { d: `M-1 ${-D.torso + 30} l3 -4 l3 4 l-3 4 Z`, fill: '#FF69A6' }, f.body); // tiny heart-ish button
      const hd = mk('g', { transform: `translate(0 ${-D.neck})` }, sh);
      const R = girl ? 16 : 18;
      if (girl) mk('path', { d: 'M-2 -16 C-17 -16 -21 -2 -20 12 C-19 24 -16 32 -10 37 C-9 25 -6 12 -2 4 Z', class: 'sc-hair' }, hd);
      mk('circle', { cx: 0, cy: 0, r: R, class: 'sc-head' }, hd);
      if (girl) {
        mk('path', { d: 'M-16 -3 C-16 -15 -4 -20 6 -17 C13 -15 17 -9 16 -3 C10 -9 2 -11 -6 -8 C-10 -7 -14 -5 -16 -3 Z', class: 'sc-hair' }, hd);
        const bow = mk('g', { transform: 'translate(-9 -15) rotate(-20)' }, hd);
        mk('path', { d: 'M0 0 L-8 -5 L-8 5 Z M0 0 L8 -5 L8 5 Z', fill: '#FF69A6', stroke: '#C2185B', 'stroke-width': 1 }, bow);
        mk('circle', { cx: 0, cy: 0, r: 2.4, fill: '#C2185B' }, bow);
      } else {
        mk('path', { d: 'M-18 -2 C-19 -16 -8 -22 2 -21 C12 -20 19 -12 18 -4 L12 -9 L6 -6 L0 -10 L-6 -6 L-12 -9 Z', class: 'sc-hair' }, hd);
      }
      f.eyesOpen = mk('g', {}, hd);
      mk('circle', { cx: 4, cy: -1, r: 2.2, class: 'sc-eye' }, f.eyesOpen);
      mk('circle', { cx: 11, cy: -1, r: 2.2, class: 'sc-eye' }, f.eyesOpen);
      f.eyesHappy = mk('g', { opacity: 0 }, hd);
      mk('path', { d: 'M1.5 0 Q4 -4 6.5 0 M8.5 0 Q11 -4 13.5 0', class: 'sc-smile' }, f.eyesHappy);
      mk('path', { d: girl ? 'M5 6 Q9 10 12.5 5.5' : 'M5 7 Q10 11 14 6', class: 'sc-smile' }, hd);
      f.blush = mk('g', { opacity: girl ? 0 : 0.35 }, hd);
      mk('ellipse', { cx: 1, cy: 6, rx: 3.6, ry: 2.2, class: 'sc-blush' }, f.blush);
      mk('ellipse', { cx: 14.5, cy: 5, rx: 3, ry: 2, class: 'sc-blush' }, f.blush);
      f.armF = arm();
      return f;
    }
    const boy = figure($('#scBoy', svg), BOY, false);
    const girl = figure($('#scGirl', svg), GIRL, true);

    // the rose 🌹 (origin = where the hand holds it)
    const rose = mk('g', {});
    mk('line', { x1: 0, y1: 6, x2: 0, y2: -30, stroke: '#2E9E68', 'stroke-width': 3, 'stroke-linecap': 'round' }, rose);
    mk('ellipse', { cx: -6, cy: -14, rx: 6, ry: 2.8, fill: '#4CC38A', transform: 'rotate(-30 -6 -14)' }, rose);
    mk('ellipse', { cx: 6, cy: -20, rx: 5, ry: 2.4, fill: '#4CC38A', transform: 'rotate(30 6 -20)' }, rose);
    mk('path', { d: 'M-9 -34 Q-12 -46 -3 -47 Q0 -52 4 -47 Q12 -46 9 -34 Q0 -27 -9 -34 Z', fill: '#E0245E', stroke: '#A3123E', 'stroke-width': 1.2 }, rose);
    mk('path', { d: 'M-4 -40 Q0 -45 4 -40 Q1 -37 -2 -39', fill: 'none', stroke: '#A3123E', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, rose);
    const roseBack = $('#scRoseBack', svg), roseFront = $('#scRoseFront', svg);
    roseBack.appendChild(rose);
    const big = $('#scBig', svg), kissMark = $('#scKissMark', svg);

    /* ---------- forward kinematics helpers ---------- */
    // hand position in world coords for a figure pose
    function hand(D, P, which) {
      const s = P[which].sh, e = P[which].el;
      const [ex, ey] = rot(0, D.up, s);
      const [fx, fy] = rot(0, D.fore, s + e);
      const [lx, ly] = rot(ex + fx, -D.torso + ey + fy, P.lean);
      return [P.x + P.dir * lx, P.hipY + ly];
    }
    function headPos(D, P) {
      const [lx, ly] = rot(0, -D.torso - D.neck, P.lean);
      return [P.x + P.dir * lx, P.hipY + ly];
    }
    const lerpArm = (a, b, k) => ({ sh: L(a.sh, b.sh, k), el: L(a.el, b.el, k) });

    /* ---------- the choreography: pose at time t (seconds) ---------- */
    const A_BEHIND = { sh: 16, el: 14 }, A_BEHIND2 = { sh: 10, el: 12 };
    const A_OFFER = { sh: -60, el: -20 }, A_RELAX = { sh: -8, el: -12 }, A_RELAX2 = { sh: 6, el: -8 };
    const A_HUG = { sh: -74, el: 12 };
    const G_IDLE = { sh: -14, el: -24 }, G_IDLE2 = { sh: 10, el: -12 };
    const G_CHIN = { sh: -30, el: -130 }, G_CHIN2 = { sh: -20, el: -140 };
    const G_REACH = { sh: -80, el: -10 };
    const G_HOLD = { sh: -5, el: -50 }, G_HOLD2 = { sh: 0, el: -60 }; // rose held close to her heart

    function pose(t) {
      // --- boy position & walking
      let bx, amp = 0;
      const k1 = cl01((t - 1.2) / 3.6);
      const e1 = k1 < 0.5 ? 2 * k1 * k1 : 1 - Math.pow(-2 * k1 + 2, 2) / 2;
      bx = L(startX, 320, Math.min(1, e1 * 0.15 + k1 * 0.85));
      if (t > 1.2 && t < 4.8) amp = Math.min(1, (t - 1.2) / 0.25, (4.8 - t) / 0.35);
      if (t >= 9.2) {
        const k2 = cl01((t - 9.2) / 1.2);
        bx = L(320, 365, k2 * k2 * (3 - 2 * k2));
        if (t < 10.4) amp = Math.sin(Math.PI * k2) * 0.75;
      }
      const phase = ((bx - startX) / 66) * Math.PI * 2;
      const swing = 26 * amp * Math.sin(phase);
      const B = { x: bx, dir: 1, hipY: BOY.hipY - 2.5 * amp * Math.abs(Math.cos(phase)), lean: 0, legF: swing, legB: -swing };

      // boy arms
      let aF = A_BEHIND, aB = A_BEHIND2;
      if (t >= 5.5) { const k = sm(5.5, 6.3, t); aF = lerpArm(A_BEHIND, A_OFFER, k); aB = lerpArm(A_BEHIND2, A_RELAX2, k); }
      if (t >= 8.6) aF = lerpArm(A_OFFER, A_RELAX, sm(8.6, 9.2, t));
      if (t >= 9.2 && t < 10.4) { const s = 12 * amp * Math.sin(phase); aF = { sh: A_RELAX.sh - s, el: A_RELAX.el }; aB = { sh: A_RELAX2.sh + s, el: A_RELAX2.el }; }
      if (t >= 10.4) aF = lerpArm(A_RELAX, A_HUG, sm(10.4, 11.1, t));
      B.armF = aF; B.armB = aB;
      B.lean = 15 * sm(10.4, 11.1, t) - 9 * sm(12.6, 13.4, t);
      if (t >= 12.6) B.armF = lerpArm(A_HUG, { sh: -84, el: 8 }, sm(12.6, 13.4, t));

      // --- girl
      const G = { x: GIRL.x, dir: -1, hipY: GIRL.hipY, lean: Math.sin(t * 1.8) * 1.2 * (1 - sm(10, 10.4, t)), legF: 4, legB: -5 };
      let gF = G_IDLE, gB = G_IDLE2;
      if (t >= 6.4) { const k = sm(6.4, 7.0, t); gF = lerpArm(G_IDLE, G_CHIN, k); gB = lerpArm(G_IDLE2, G_CHIN2, k); }
      if (t >= 7.5) gF = lerpArm(G_CHIN, G_REACH, sm(7.5, 8.1, t));
      if (t >= 8.6) { const k = sm(8.6, 9.4, t); gF = lerpArm(G_REACH, G_HOLD, k); gB = lerpArm(G_CHIN2, G_HOLD2, k); }
      G.armF = gF; G.armB = gB;

      // --- rose
      let rp, rr, front = t >= 5.5;
      const bBack = hand(BOY, B, 'armB'), bFront = hand(BOY, B, 'armF'), gFront = hand(GIRL, G, 'armF');
      if (t < 5.5) { rp = bBack; rr = -40; }
      else if (t < 6.3) { const k = sm(5.5, 6.3, t); rp = [L(bBack[0], bFront[0], k), L(bBack[1], bFront[1], k) - Math.sin(Math.PI * k) * 22]; rr = L(-40, 24, k); }
      else if (t < 8.0) { rp = bFront; rr = 24; }
      else if (t < 8.6) { const k = sm(8.0, 8.6, t); rp = [L(bFront[0], gFront[0], k), L(bFront[1], gFront[1], k) - Math.sin(Math.PI * k) * 10]; rr = L(24, -18, k); }
      else { rp = gFront; rr = L(-18, 12, sm(8.6, 9.4, t)); }

      return {
        B, G, rose: { x: rp[0], y: rp[1], r: rr, front },
        girlBlush: sm(6.4, 7.0, t), girlHappy: t >= 10.9 && t < 13.4, boyHappy: t >= 11.1 && t < 12.9,
        kiss: sm(11.2, 11.4, t) * (1 - sm(13.2, 14.0, t)),
        big: sm(12.8, 13.9, t)
      };
    }

    /* ---------- render a pose ---------- */
    const tf = (n, v) => n.setAttribute('transform', v);
    function place(fig, D, P) {
      tf(fig.g, `translate(${P.x.toFixed(2)} ${P.hipY.toFixed(2)}) scale(${P.dir} 1)`);
      tf(fig.body, `rotate(${P.lean.toFixed(2)})`);
      tf(fig.legF, `rotate(${P.legF.toFixed(2)})`);
      tf(fig.legB, `rotate(${P.legB.toFixed(2)})`);
      tf(fig.armF.a, `rotate(${P.armF.sh.toFixed(2)})`);
      tf(fig.armF.fore, `rotate(${P.armF.el.toFixed(2)})`);
      tf(fig.armB.a, `rotate(${P.armB.sh.toFixed(2)})`);
      tf(fig.armB.fore, `rotate(${P.armB.el.toFixed(2)})`);
    }
    let vb = [0, 0, 640, 320], startX = -70;
    const pct = (x, y) => [((x - vb[0]) / vb[2]) * 100, ((y - vb[1]) / vb[3]) * 100];
    function overlayAt(node, x, y) {
      const [px, py] = pct(x, y);
      node.style.left = px.toFixed(2) + '%';
      node.style.top = py.toFixed(2) + '%';
    }
    let lastState = null;
    function render(s) {
      lastState = s;
      place(boy, BOY, s.B);
      place(girl, GIRL, s.G);
      const parent = s.rose.front ? roseFront : roseBack;
      if (rose.parentNode !== parent) parent.appendChild(rose);
      tf(rose, `translate(${s.rose.x.toFixed(2)} ${s.rose.y.toFixed(2)}) rotate(${s.rose.r.toFixed(2)}) scale(.85)`);
      girl.blush.setAttribute('opacity', s.girlBlush.toFixed(2));
      girl.eyesOpen.setAttribute('opacity', s.girlHappy ? 0 : 1);
      girl.eyesHappy.setAttribute('opacity', s.girlHappy ? 1 : 0);
      boy.eyesOpen.setAttribute('opacity', s.boyHappy ? 0 : 1);
      boy.eyesHappy.setAttribute('opacity', s.boyHappy ? 1 : 0);
      // forehead kiss mark
      const gh = headPos(GIRL, s.G);
      kissMark.setAttribute('x', (gh[0] - 7).toFixed(1));
      kissMark.setAttribute('y', (gh[1] - 11).toFixed(1));
      kissMark.setAttribute('opacity', s.kiss.toFixed(2));
      // big heart behind them
      const bs = 1.9 * (0.4 + 0.6 * s.big);
      tf(big, `translate(${(388 - 50 * bs).toFixed(1)} ${(168 - 46 * bs).toFixed(1)}) scale(${bs.toFixed(3)})`);
      big.setAttribute('opacity', s.big.toFixed(2));
      // overlays: bubbles + name labels above heads
      const bh = headPos(BOY, s.B);
      overlayAt(bBoy, bh[0], bh[1] - 30);
      overlayAt(lBoy, bh[0] - 24, bh[1] - 26);
      overlayAt(bGirl, gh[0], gh[1] - 28);
      overlayAt(lGirl, gh[0] + 28, gh[1] - 22);
    }

    /* ---------- timeline events ---------- */
    function toScreen(x, y) {
      const r = svg.getBoundingClientRect();
      return [r.left + ((x - vb[0]) / vb[2]) * r.width, r.top + ((y - vb[1]) / vb[3]) * r.height];
    }
    const show = (n, on) => n.classList.toggle('is-shown', !!on);
    let capIdx = -1;
    function setCaption(i) {
      if (i === capIdx || !captions[i]) return;
      capIdx = i;
      cap.classList.add('is-swapping');
      setTimeout(() => { setText(cap, captions[i]); cap.classList.remove('is-swapping'); }, reduceMotion ? 0 : 280);
    }
    function overlays(t) {
      show(lGirl, t < 5.2 || t >= 13.2);
      show(lBoy, (t > 2.2 && t < 5.2) || t >= 13.2);
      const boyTxt = t >= 11.2 && t < 12.9 ? cfg.kissSays : t >= 6.0 && t < 8.5 ? cfg.boySays : '';
      if (boyTxt && bBoy.dataset.t !== boyTxt) { bBoy.dataset.t = boyTxt; setText(bBoy, boyTxt); }
      show(bBoy, !!boyTxt);
      show(bGirl, t >= 7.3 && t < 9.8);
      let ci = 0;
      CAP_AT.forEach((at, i) => { if (t >= at) ci = i; });
      setCaption(ci);
    }
    const EVENTS = [
      [6.0, () => { const p = toScreen(lastState.rose.x, lastState.rose.y - 40); FX.sparkle(p[0], p[1], { count: 14 }); S.sfx.sparkle(); }],
      [7.3, () => { const h = headPos(GIRL, lastState.G); const p = toScreen(h[0], h[1] - 20); FX.hearts(p[0], p[1], { count: 8, power: 0.5, size: [10, 18], up: true }); }],
      [8.3, () => S.sfx.tap(2)],
      [11.25, () => { const h = headPos(GIRL, lastState.G); const p = toScreen(h[0] + 30, h[1] - 6); FX.hearts(p[0], p[1], { count: 9, power: 0.5, size: [10, 18], up: true }); S.sfx.kiss(); }],
      [12.9, () => { stage.classList.add('is-love'); S.sfx.chime(); }],
      [13.3, () => { const p = toScreen(388, 150); FX.confetti(p[0], p[1], { count: 70, spread: 110, power: 0.8 }); }]
    ];

    let t = 0, raf = 0, last = 0, fired = 0, playing = false, started = false;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t = Math.min(END, t + dt);
      render(pose(t));
      overlays(t);
      while (fired < EVENTS.length && t >= EVENTS[fired][0]) { EVENTS[fired][1](); fired++; }
      if (t < END) raf = requestAnimationFrame(frame);
      else finish();
    }
    function finish() {
      playing = false;
      replay.hidden = false;
      stage.classList.add('is-love');
    }
    function play() {
      cancelAnimationFrame(raf);
      started = true;
      replay.hidden = true;
      stage.classList.remove('is-love');
      t = 0; fired = 0; capIdx = -1;
      if (reduceMotion) {
        t = END; fired = EVENTS.length;
        render(pose(END)); overlays(END); finish();
        return;
      }
      playing = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    // fit: wide stage on desktop, zoomed-in crop on phones
    function fit() {
      const narrow = stage.clientWidth < 560;
      vb = narrow ? [196, 58, 322, 262] : [0, 0, 640, 320];
      startX = vb[0] - 60;
      svg.setAttribute('viewBox', vb.join(' '));
      stage.style.aspectRatio = (vb[2] / vb[3]).toFixed(4);
      if (lastState) render(lastState);
    }
    fit();
    window.addEventListener('resize', fit);
    render(pose(0));
    overlays(0);
    replay.addEventListener('click', () => { S.sfx.tap(1); play(); });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((en) => {
        if (en[0].isIntersecting && !started) { io.disconnect(); setTimeout(play, 350); }
      }, { threshold: 0.55 });
      io.observe(stage);
    } else play();
  }

  /* =====================================================================
     7. LOVE LETTER
     ===================================================================== */
  function initLetter() {
    const env = $('#envelope'), btn = $('#openLetter'), seal = $('#envelopeSeal');
    const paper = $('#letterPaper'), body = $('#letterBody'), sign = $('#letterSign');
    const skip = $('#skipLetter'), replay = $('#replayLetter');
    let tw = null, isOpen = false;

    function startTyping() {
      sign.classList.remove('is-shown');
      skip.hidden = false;
      replay.hidden = true;
      tw = typewriter(body, get('letter.message') || '', {
        speed: 32,
        onDone() {
          sign.classList.add('is-shown');
          skip.hidden = true;
          replay.hidden = false;
          setTimeout(() => {
            const c = elCenter(sign);
            FX.hearts(c.x, c.y, { count: 16, up: true });
            S.sfx.success();
          }, 500);
        }
      });
    }
    async function openLetter() {
      if (isOpen) return;
      isOpen = true;
      btn.hidden = true;
      env.style.animation = 'none';
      env.classList.add('is-open');
      S.sfx.whoosh();
      const c = elCenter(env);
      FX.hearts(c.x, c.y, { count: 14, up: true });
      await wait(1800);
      env.classList.add('is-gone');
      await wait(650);
      env.hidden = true;
      paper.hidden = false;
      paper.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      S.sfx.chime();
      startTyping();
    }
    btn.addEventListener('click', openLetter);
    seal.addEventListener('click', openLetter);
    skip.addEventListener('click', () => tw && tw.skip());
    replay.addEventListener('click', () => { if (tw) tw.cancel(); startTyping(); });
  }

  /* =====================================================================
     8. GIFT
     ===================================================================== */
  function initGift() {
    const stage = $('#giftStage'), gift = $('#giftBox'), btn = $('#unwrapBtn');
    const msg = $('#giftMessage'), modal = $('#giftModal');
    let done = false;

    async function unwrap() {
      if (done) return;
      done = true;
      btn.disabled = true;
      gift.classList.add('is-shaking');
      [0, 220, 440, 660].forEach((d, i) => setTimeout(() => S.sfx.tap(i), d));
      await wait(950);
      gift.classList.remove('is-shaking');
      gift.classList.add('is-untied');
      S.sfx.whoosh();
      await wait(650);
      gift.classList.add('is-open');
      stage.classList.add('is-open');
      const r = gift.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height * 0.3;
      FX.sparkle(x, y, { count: 40, power: 2 });
      FX.confetti(x, y, { count: 160, spread: 80, power: 1.15 });
      FX.hearts(x, y, { count: 18, up: true, power: 1.2 });
      S.sfx.chime();
      await wait(450);
      msg.hidden = false;
      setText(msg, get('gift.message') || '');
      btn.hidden = true;
      await wait(1700);
      setText($('#giftModalText'), get('gift.popup') || '');
      openModal(modal);
      FX.rain(2200);
      S.sfx.success();
    }
    gift.addEventListener('click', unwrap);
    btn.addEventListener('click', unwrap);
    modal.addEventListener('closed', () => {
      const box = $('#coupons');
      if (!box.hidden) return;
      box.hidden = false;
      renderCoupons();
      setTimeout(() => box.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }), 200);
    });
  }

  function renderCoupons() {
    const grid = $('#couponGrid');
    const list = get('gift.coupons') || [];
    const KEY = 'bday-coupons-v1';
    let state = {};
    try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { state = {}; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ } };

    list.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'coupon' + (state[i] ? ' is-redeemed' : '');
      b.style.setProperty('--d', (i * 0.08).toFixed(2) + 's');
      b.setAttribute('aria-pressed', String(!!state[i]));
      b.innerHTML = `
        <span class="coupon__inner">
          <span class="coupon__face">
            <span class="coupon__emoji"></span>
            <span class="coupon__title"></span>
            <span class="coupon__text"></span>
            <span class="coupon__tag">Tap to redeem 🎟️</span>
          </span>
          <span class="coupon__face coupon__face--back">
            <span class="coupon__emoji">✅</span>
            <span class="coupon__title coupon__title--back"></span>
            <span class="coupon__text coupon__text--back"></span>
          </span>
        </span>`;
      b.querySelector('.coupon__emoji').textContent = c.emoji || '💗';
      setText(b.querySelector('.coupon__title'), c.title || '');
      setText(b.querySelector('.coupon__text'), c.text || '');
      setText(b.querySelector('.coupon__title--back'), c.title || '');
      setText(b.querySelector('.coupon__text--back'), get('gift.redeemed') || 'Redeemed ✅');
      b.querySelector('.coupon__title--back').style.color = '#fff';
      b.querySelector('.coupon__text--back').style.color = 'rgba(255,255,255,0.92)';
      b.addEventListener('click', () => {
        state[i] = !state[i];
        save();
        b.classList.toggle('is-redeemed', state[i]);
        b.setAttribute('aria-pressed', String(state[i]));
        if (state[i]) {
          const p = elCenter(b);
          FX.confetti(p.x, p.y, { count: 50, spread: 360, power: 0.5 });
          S.sfx.success();
          toast('🎟️ ' + (c.title || 'Coupon') + ' redeemed! Screenshot pathav 😘');
        }
      });
      grid.appendChild(b);
    });
  }

  /* =====================================================================
     9. FINALE + LAST SURPRISE
     ===================================================================== */
  let finalTw = null;
  function initFinale() {
    const floatBox = $('#finaleFloat');
    const emojis = ['🌹', '💗', '🌹', '💖', '🌸', '💕', '🌹', '✨', '❤️'];
    const n = window.innerWidth < 700 ? 12 : 22;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      const dur = rand(9, 16);
      s.textContent = emojis[i % emojis.length];
      s.style.left = rand(2, 96).toFixed(1) + '%';
      s.style.setProperty('--fs', rand(18, 36).toFixed(0) + 'px');
      s.style.setProperty('--dur', dur.toFixed(1) + 's');
      s.style.setProperty('--delay', (-rand(0, dur)).toFixed(1) + 's');
      s.style.setProperty('--sway', rand(-60, 60).toFixed(0) + 'px');
      s.style.setProperty('--rot', rand(-40, 40).toFixed(0) + 'deg');
      floatBox.appendChild(s);
    }

    const finale = $('#finale');
    let firstShow = true, lastShow = 0, stopFw = null;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        const en = entries[0];
        if (en.isIntersecting && en.intersectionRatio > 0.35) {
          const now = Date.now();
          if (firstShow || now - lastShow > 20000) {
            if (stopFw) stopFw();
            stopFw = FX.fireworks(firstShow ? 6500 : 3500);
            if (firstShow) { FX.rain(2600); S.sfx.chime(); }
            firstShow = false;
            lastShow = now;
          }
        } else if (stopFw && !en.isIntersecting) {
          stopFw();
          stopFw = null;
        }
      }, { threshold: [0, 0.35, 0.6] }).observe(finale);
    }

    $('#lastSurpriseBtn').addEventListener('click', openFinal);
    $('#closeFinal').addEventListener('click', closeFinal);
    $('#replayAll').addEventListener('click', () => {
      jumpTop();
      location.reload();
    });
    setText($('#replayAll'), get('finale.replay') || 'Replay 🔁');
    setText($('#closeFinal'), get('finale.close') || 'Close 💗');
  }

  function openFinal() {
    const ov = $('#finalOverlay'), actions = $('#finalActions');
    const img = $('#finalPhoto');
    const src = get('finale.surprisePhoto');
    const fig = img.closest('figure');
    if (src) { img.src = src; fig.hidden = false; img.onerror = () => { fig.hidden = true; }; } else fig.hidden = true;
    setText($('#finalCaption'), get('finale.surpriseCaption') || '💗');
    actions.classList.remove('is-shown');
    focusStack.push(document.activeElement);
    ov.hidden = false;
    ov.scrollTop = 0;
    document.body.classList.add('modal-open');
    S.sfx.chime();
    FX.fireworks(4500, 520);
    FX.rain(2600);
    setTimeout(() => {
      if (finalTw) finalTw.cancel();
      finalTw = typewriter($('#finalText'), get('finale.surpriseMessage') || '', {
        speed: 36,
        startDelay: 900,
        onDone() {
          actions.classList.add('is-shown');
          const w = window.innerWidth, h = window.innerHeight;
          FX.hearts(w / 2, h * 0.55, { count: 26, power: 1.4 });
          S.sfx.success();
          $('#closeFinal').focus({ preventScroll: true });
        }
      });
    }, 300);
    ov.addEventListener('click', skipFinalOnce);
  }
  function skipFinalOnce(e) {
    // tapping the text area finishes the typing instantly
    if (finalTw && e.target.closest('#finalText')) finalTw.skip();
  }
  function closeFinal() {
    const ov = $('#finalOverlay');
    if (ov.hidden) return;
    if (finalTw) finalTw.skip();
    ov.hidden = true;
    ov.removeEventListener('click', skipFinalOnce);
    if (!anyOverlayOpen()) document.body.classList.remove('modal-open');
    const prev = focusStack.pop();
    if (prev && prev.focus) prev.focus({ preventScroll: true });
  }

  /* =====================================================================
     Petals, little extras
     ===================================================================== */
  function initPetals() {
    if (!('IntersectionObserver' in window)) return;
    const vis = { home: false, finale: false };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { vis[en.target.id] = en.isIntersecting; });
      Ambient.setPetals(vis.home || vis.finale);
    });
    ['home', 'finale'].forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  function initClickHearts() {
    // A tiny heart burst when clicking empty space (mouse only)
    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || !opened) return;
      if (e.target.closest('button, a, .photo-card, .game-shell, .modal, .lightbox, .final-overlay, input, .nav')) return;
      FX.hearts(e.clientX, e.clientY, { count: 6, power: 0.55, size: [10, 20] });
    });
  }

  /* =====================================================================
     BOOT
     ===================================================================== */
  function boot() {
    jumpTop();
    bindConfig();
    initModals();
    initIntro();
    initNav();
    initCountdown();
    initHeroPhotos();
    initBalloons();
    initCake();
    initRose();
    initGallery();
    initLightbox();
    initScene();
    initLetter();
    initGift();
    initFinale();
    initPetals();
    initClickHearts();
    initScroll();
    if (window.Games) window.Games.init({ cfg: C.games || {}, FX, Sound: S, setText, toast, elCenter, typewriter, rand, pick, reduceMotion, wait });
    A.initCursor();
    Ambient.start();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
