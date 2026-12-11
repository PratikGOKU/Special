/* =====================================================================
   🎮 games.js — six mini games (all content from CONFIG.games)
   1. How Well Do You Know Me? (quiz)
   2. Catch The Hearts (30-second tap game)
   3. Unlock My Love Letter (3-lock puzzle)
   4. This or That — Couple Edition
   5. Memory Match (our photos)
   6. Love Word Jumble
   Exposes: window.Games.init(api)
   ===================================================================== */
(function () {
  'use strict';

  let api = null;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) api.setText(e, text);
    return e;
  }
  function button(cls, text) {
    const b = el('button', cls, text);
    b.type = 'button';
    return b;
  }
  function head(panel, title, intro) {
    const h = el('div', 'game-head');
    h.appendChild(el('h3', 'game-title', title || ''));
    if (intro) h.appendChild(el('p', 'game-intro', intro));
    panel.appendChild(h);
    return h;
  }
  const center = (node) => api.elCenter(node);
  const loadBest = (k) => { try { return parseInt(localStorage.getItem(k) || '0', 10) || 0; } catch (e) { return 0; } };
  const saveBest = (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) { /* ignore */ } };

  /* =====================================================================
     TABS
     ===================================================================== */
  const panels = {};
  function initTabs() {
    const tabs = $$('.game-tab');
    function activate(tab, focus) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) { p.hidden = !on; p.classList.toggle('is-active', on); }
      });
      if (focus) tab.focus();
      if (tab.dataset.game !== 'catch') CatchGame.abort();
      else CatchGame.resize();
      api.Sound.sfx.tap(tabs.indexOf(tab));
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activate(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
          activate(n, true);
        }
      });
    });
  }

  /* =====================================================================
     GAME 1 — QUIZ
     ===================================================================== */
  const Quiz = {
    mount(panel) {
      this.panel = panel;
      this.cfg = api.cfg.quiz || {};
      this.start();
    },
    start() {
      const p = this.panel, c = this.cfg;
      this.qs = (c.questions || []).filter((q) => q && q.q && Array.isArray(q.options) && q.options.length);
      this.i = 0;
      this.score = 0;
      p.innerHTML = '';
      head(p, c.title, c.intro);
      this.meta = el('div', 'quiz-meta');
      this.countEl = el('span');
      const sc = el('span');
      sc.append('💗 Score: ');
      this.scoreEl = el('b', '', '0');
      sc.appendChild(this.scoreEl);
      this.meta.append(this.countEl, sc);
      this.progress = el('div', 'progress');
      this.bar = el('div', 'progress__bar');
      this.progress.appendChild(this.bar);
      this.body = el('div', 'quiz-body');
      p.append(this.meta, this.progress, this.body);
      if (!this.qs.length) { this.body.appendChild(el('p', 'reaction', 'Add questions in js/config.js 💗')); return; }
      this.render();
    },
    render() {
      const q = this.qs[this.i], n = this.qs.length;
      this.countEl.textContent = `Question ${this.i + 1} / ${n}`;
      this.bar.style.width = (this.i / n) * 100 + '%';
      this.body.innerHTML = '';
      this.body.appendChild(el('h4', 'quiz-q', q.q));
      const grid = el('div', 'quiz-options');
      this.btns = q.options.map((opt, idx) => {
        const b = button('option', opt);
        b.style.setProperty('--d', (idx * 0.07).toFixed(2) + 's');
        b.addEventListener('click', () => this.answer(idx, b));
        grid.appendChild(b);
        return b;
      });
      this.reaction = el('p', 'reaction');
      this.reaction.setAttribute('aria-live', 'polite');
      this.body.append(grid, this.reaction);
    },
    answer(idx, btn) {
      const q = this.qs[this.i], c = this.cfg;
      this.btns.forEach((b) => { b.disabled = true; });
      const ok = idx === q.answer;
      const p = center(btn);
      if (ok) {
        this.score++;
        btn.classList.add('is-right');
        api.setText(this.reaction, q.right || api.pick(c.rightReplies || ['Barobar! 😍']));
        api.FX.hearts(p.x, p.y, { count: 12, power: 0.8 });
        api.Sound.sfx.success();
      } else {
        btn.classList.add('is-wrong');
        if (this.btns[q.answer]) this.btns[q.answer].classList.add('is-right');
        this.btns.forEach((b, i) => { if (i !== idx && i !== q.answer) b.classList.add('is-dim'); });
        api.setText(this.reaction, q.wrong || api.pick(c.wrongReplies || ['Arey! 😜']));
        api.Sound.sfx.wrong();
      }
      this.reaction.classList.remove('is-pop');
      void this.reaction.offsetWidth;
      this.reaction.classList.add('is-pop');
      this.scoreEl.textContent = this.score;
      setTimeout(() => {
        this.i++;
        if (this.i >= this.qs.length) this.result(); else this.render();
      }, ok ? 1300 : 1900);
    },
    result() {
      const n = this.qs.length, s = this.score, c = this.cfg;
      this.bar.style.width = '100%';
      this.meta.style.visibility = 'hidden';
      this.body.innerHTML = '';
      const scaled = Math.round((s / n) * 10);
      const tiers = (c.results || []).slice().sort((a, b) => b.min - a.min);
      const tier = tiers.find((t) => scaled >= t.min) || { title: 'Yay! 💗', text: '' };
      const wrap = el('div', 'result');
      const R = 70, CIRC = 2 * Math.PI * R;
      const ring = el('div', 'result__ring');
      ring.innerHTML = `<svg viewBox="0 0 170 170" aria-hidden="true">
          <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA3CB"/><stop offset="1" stop-color="#E64C8A"/></linearGradient></defs>
          <circle class="track" cx="85" cy="85" r="${R}"/>
          <circle class="bar" cx="85" cy="85" r="${R}" stroke-dasharray="${CIRC.toFixed(1)}" stroke-dashoffset="${CIRC.toFixed(1)}"/>
        </svg>`;
      const score = el('div', 'result__score');
      score.innerHTML = `<div>${s}/${n}<small>score</small></div>`;
      ring.appendChild(score);
      wrap.append(ring, el('h4', 'result__title', tier.title), el('p', 'result__text', tier.text));
      const row = el('div', 'btn-row');
      const again = button('btn btn--primary', '🔁 Punha khel');
      again.addEventListener('click', () => this.start());
      row.appendChild(again);
      wrap.appendChild(row);
      this.body.appendChild(wrap);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        ring.querySelector('.bar').style.strokeDashoffset = (CIRC * (1 - s / n)).toFixed(1);
      }));
      const p = center(ring);
      if (s / n >= 0.7) {
        api.FX.confetti(p.x, p.y, { count: 150, spread: 120 });
        api.FX.fireworks(2200);
        api.Sound.sfx.chime();
      } else {
        api.FX.hearts(p.x, p.y, { count: 18 });
        api.Sound.sfx.sparkle();
      }
    }
  };

  /* =====================================================================
     GAME 2 — CATCH THE HEARTS
     ===================================================================== */
  const CatchGame = (function () {
    let panel, cfg, area, canvas, ctx, overlay, timeEl, scoreEl, bestEl, timeStat;
    let W = 0, H = 0, dpr = 1;
    let running = false, paused = false, raf = 0, last = 0;
    let timeLeft = 30, total = 30, score = 0, best = 0, spawnAcc = 0, items = [], pops = [];
    const BEST_KEY = 'bday-catch-best';
    const KINDS = [
      { e: '💗', v: 1 }, { e: '💖', v: 1 }, { e: '❤️', v: 1 }, { e: '💕', v: 1 }, { e: '💞', v: 1 }
    ];
    const GOLD = { e: '💛', v: 3, gold: true };
    const BROKEN = { e: '💔', v: -2 };
    const spriteCache = {};

    function sprite(emoji) {
      if (spriteCache[emoji]) return spriteCache[emoji];
      const s = 72;
      const c = document.createElement('canvas');
      c.width = c.height = s;
      const x = c.getContext('2d');
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = `${s * 0.78}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      x.fillText(emoji, s / 2, s / 2 + s * 0.04);
      spriteCache[emoji] = c;
      return c;
    }

    function mount(p) {
      panel = p;
      cfg = api.cfg.catchHearts || {};
      total = cfg.seconds || 30;
      best = loadBest(BEST_KEY);
      panel.innerHTML = '';
      head(panel, cfg.title);
      const stats = el('div', 'catch-stats');
      timeStat = el('span', 'stat');
      timeStat.append('⏱ ');
      timeEl = el('b', '', String(total));
      timeStat.append(timeEl, 's');
      const s2 = el('span', 'stat');
      s2.append('💗 ');
      scoreEl = el('b', '', '0');
      s2.appendChild(scoreEl);
      const s3 = el('span', 'stat');
      s3.append('🏆 Best ');
      bestEl = el('b', '', String(best));
      s3.appendChild(bestEl);
      stats.append(timeStat, s2, s3);
      area = el('div', 'catch-area');
      canvas = document.createElement('canvas');
      canvas.setAttribute('aria-label', 'Catch the hearts game area');
      ctx = canvas.getContext('2d');
      area.appendChild(canvas);
      panel.append(stats, area);
      canvas.addEventListener('pointerdown', onTap);
      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && running) pause(true);
        else if (!document.hidden && paused) pause(false);
      });
      showOverlay('start');
    }

    function resize() {
      if (!area || area.offsetParent === null) return;
      const r = area.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!running) drawIdle();
    }

    function drawIdle() {
      ctx.clearRect(0, 0, W, H);
      const pts = [[0.15, 0.25], [0.8, 0.2], [0.35, 0.65], [0.7, 0.7], [0.5, 0.4]];
      pts.forEach(([x, y], i) => {
        const s = 34 + i * 4;
        ctx.globalAlpha = 0.35;
        ctx.drawImage(sprite(KINDS[i % KINDS.length].e), x * W - s / 2, y * H - s / 2, s, s);
      });
      ctx.globalAlpha = 1;
    }

    function showOverlay(kind) {
      const old = area.querySelector('.catch-overlay');
      if (old) old.remove();
      const o = el('div', 'catch-overlay');
      if (kind === 'start') {
        o.appendChild(el('div', 'catch-overlay__emoji', '💗'));
        o.appendChild(el('p', 'catch-overlay__text', cfg.intro || ''));
        const b = button('btn btn--primary btn--lg', cfg.startButton || 'Start 💗');
        b.addEventListener('click', start);
        o.appendChild(b);
      } else {
        const win = score >= (cfg.winScore || 25);
        o.appendChild(el('div', 'catch-overlay__emoji', win ? '🏆' : '🥰'));
        o.appendChild(el('div', 'catch-overlay__score', String(score)));
        o.appendChild(el('h4', 'catch-overlay__title', win ? cfg.winTitle : cfg.loseTitle));
        o.appendChild(el('p', 'catch-overlay__text', win ? cfg.winText : cfg.loseText));
        const b = button('btn btn--primary', cfg.againButton || 'Again 🔁');
        b.addEventListener('click', start);
        o.appendChild(b);
      }
      area.appendChild(o);
      overlay = o;
      requestAnimationFrame(resize);
    }

    function start() {
      if (overlay) { overlay.remove(); overlay = null; }
      resize();
      running = true; paused = false;
      timeLeft = total; score = 0; spawnAcc = 0.3; items = []; pops = [];
      scoreEl.textContent = '0';
      timeEl.textContent = String(total);
      timeStat.classList.remove('is-low');
      api.Sound.sfx.chime();
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    }

    function pause(on) {
      if (on) { paused = true; running = false; cancelAnimationFrame(raf); }
      else if (paused) { paused = false; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    }

    function abort() {
      if (!running && !paused) return;
      running = false; paused = false;
      cancelAnimationFrame(raf);
      items = []; pops = [];
      if (area) showOverlay('start');
    }

    function spawn(progress) {
      const r = Math.random();
      let kind;
      if (r < 0.08 + progress * 0.04) kind = GOLD;
      else if (r < 0.16 + progress * 0.12) kind = BROKEN;
      else kind = api.pick(KINDS);
      const small = W < 500;
      const size = (small ? 44 : 50) + Math.random() * (small ? 12 : 14) - (kind.gold ? 4 : 0);
      const speedScale = H / 420;
      items.push({
        k: kind, x: size / 2 + Math.random() * (W - size), y: -size,
        vy: (95 + progress * 190 + Math.random() * 50) * speedScale * (kind.gold ? 1.25 : 1),
        size, swayA: 12 + Math.random() * 26, swayF: 1 + Math.random() * 2, ph: Math.random() * 6.28, rot: (Math.random() - 0.5) * 0.4, t: 0
      });
    }

    function loop(now) {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      timeLeft -= dt;
      const progress = Math.min(1, 1 - timeLeft / total);
      const interval = 0.78 - progress * 0.48;
      spawnAcc += dt;
      while (spawnAcc > interval) { spawnAcc -= interval; spawn(progress); }

      ctx.clearRect(0, 0, W, H);
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.t += dt;
        it.y += it.vy * dt;
        if (it.y - it.size > H) { items.splice(i, 1); continue; }
        const x = it.x + Math.sin(it.t * it.swayF + it.ph) * it.swayA;
        it.cx = x;
        ctx.save();
        ctx.translate(x, it.y);
        ctx.rotate(it.rot + Math.sin(it.t * 2 + it.ph) * 0.15);
        if (it.k.gold) {
          ctx.shadowColor = 'rgba(242,196,109,0.9)';
          ctx.shadowBlur = 18;
        }
        ctx.drawImage(sprite(it.k.e), -it.size / 2, -it.size / 2, it.size, it.size);
        ctx.restore();
      }
      // pop rings
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        p.t += dt;
        if (p.t > 0.45) { pops.splice(i, 1); continue; }
        const k = p.t / 0.45;
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = p.c;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10 + k * 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      const shown = Math.max(0, Math.ceil(timeLeft));
      if (timeEl.textContent !== String(shown)) {
        timeEl.textContent = String(shown);
        timeStat.classList.toggle('is-low', shown <= 5);
        if (shown <= 5 && shown > 0) api.Sound.sfx.tap(0);
      }
      if (timeLeft <= 0) end();
    }

    function onTap(e) {
      if (!running) return;
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        const dx = x - (it.cx != null ? it.cx : it.x), dy = y - it.y;
        if (dx * dx + dy * dy < Math.pow(it.size * 0.66, 2)) {
          items.splice(i, 1);
          score = Math.max(0, score + it.k.v);
          scoreEl.textContent = String(score);
          const px = r.left + (it.cx != null ? it.cx : it.x), py = r.top + it.y;
          pops.push({ x: x, y: y, t: 0, c: it.k.v < 0 ? '#7D5A6A' : it.k.gold ? '#F2C46D' : '#FF69A6' });
          if (it.k.v < 0) {
            api.FX.text(px, py, '−2 💔', '#7D5A6A');
            api.Sound.sfx.wrong();
            if (navigator.vibrate) try { navigator.vibrate(40); } catch (err) { /* ignore */ }
          } else {
            api.FX.text(px, py, it.k.gold ? '+3 ✨' : '+1', it.k.gold ? '#D9A43A' : '#E64C8A');
            api.FX.hearts(px, py, { count: it.k.gold ? 9 : 4, power: 0.55, size: [10, 20] });
            if (it.k.gold) api.FX.sparkle(px, py, { count: 10 });
            api.Sound.sfx.pop();
          }
          return;
        }
      }
    }

    function end() {
      running = false;
      cancelAnimationFrame(raf);
      items = [];
      ctx.clearRect(0, 0, W, H);
      timeEl.textContent = '0';
      timeStat.classList.remove('is-low');
      if (score > best) { best = score; saveBest(BEST_KEY, best); bestEl.textContent = String(best); }
      showOverlay('end');
      const c = center(area);
      if (score >= (cfg.winScore || 25)) {
        api.FX.confetti(c.x, c.y, { count: 180, spread: 140, power: 1.2 });
        api.FX.fireworks(2600);
        api.Sound.sfx.chime();
      } else {
        api.FX.hearts(c.x, c.y, { count: 20 });
        api.Sound.sfx.sparkle();
      }
    }

    return { mount, abort, resize };
  })();

  /* =====================================================================
     GAME 3 — UNLOCK MY LOVE LETTER
     ===================================================================== */
  const Unlock = {
    mount(panel) {
      this.panel = panel;
      this.cfg = api.cfg.unlock || {};
      this.start();
    },
    start() {
      const p = this.panel, c = this.cfg;
      this.qs = (c.questions || []).filter((q) => q && q.q && Array.isArray(q.options)).slice(0, 3);
      this.i = 0;
      p.innerHTML = '';
      head(p, c.title, c.intro);
      this.locks = el('div', 'locks');
      this.lockEls = this.qs.map(() => {
        const l = el('span', 'lock', '🔒');
        this.locks.appendChild(l);
        return l;
      });
      this.env = el('div', 'lock-envelope');
      this.env.innerHTML = `
        <div class="envelope__back"></div>
        <div class="envelope__paper" aria-hidden="true"><span class="envelope__paper-title">Secret 💌</span><span class="envelope__paper-lines"></span></div>
        <div class="envelope__front"></div>
        <div class="envelope__flap"></div>
        <div class="lock-envelope__pad" aria-hidden="true">🔒</div>`;
      this.qbox = el('div', 'unlock-q');
      p.append(this.locks, this.env, this.qbox);
      if (!this.qs.length) { this.unlockAll(); return; }
      this.render();
    },
    render() {
      const q = this.qs[this.i];
      this.lockEls.forEach((l, i) => l.classList.toggle('is-current', i === this.i));
      this.qbox.innerHTML = '';
      this.qbox.appendChild(el('h4', 'quiz-q', q.q));
      const grid = el('div', 'quiz-options');
      this.btns = q.options.map((opt, idx) => {
        const b = button('option', opt);
        b.style.setProperty('--d', (idx * 0.07).toFixed(2) + 's');
        b.addEventListener('click', () => this.check(idx, b));
        grid.appendChild(b);
        return b;
      });
      this.reaction = el('p', 'reaction');
      this.reaction.setAttribute('aria-live', 'polite');
      this.qbox.append(grid, this.reaction);
    },
    check(idx, btn) {
      const q = this.qs[this.i];
      if (idx === q.answer) {
        this.btns.forEach((b) => { b.disabled = true; });
        btn.classList.add('is-right');
        const lock = this.lockEls[this.i];
        lock.classList.remove('is-current');
        lock.classList.add('is-open');
        lock.textContent = '🔓';
        const c = center(lock);
        api.FX.sparkle(c.x, c.y, { count: 18, power: 1.2 });
        api.Sound.sfx.success();
        api.setText(this.reaction, ['Ek lock ughadla! 🔓', 'Don locks ughadle! 🥳', 'Last lock... ughadla! 🎉'][this.i] || '🔓');
        setTimeout(() => {
          this.i++;
          if (this.i >= this.qs.length) this.unlockAll(); else this.render();
        }, 1000);
      } else {
        btn.disabled = true;
        btn.classList.add('is-wrong');
        this.env.classList.remove('is-wrong');
        void this.env.offsetWidth;
        this.env.classList.add('is-wrong');
        api.setText(this.reaction, this.cfg.wrongReply || 'Nahi ga! 😜');
        api.Sound.sfx.wrong();
      }
    },
    unlockAll() {
      const c = this.cfg;
      this.qbox.innerHTML = '';
      this.env.classList.remove('is-wrong');
      this.env.classList.add('is-unlocked');
      this.env.querySelector('.lock-envelope__pad').textContent = '🔓';
      const p = center(this.env);
      api.FX.confetti(p.x, p.y, { count: 140, spread: 100 });
      api.FX.hearts(p.x, p.y, { count: 18, up: true });
      api.Sound.sfx.chime();
      setTimeout(() => {
        const card = el('div', 'secret-card');
        card.appendChild(el('h4', '', c.secretTitle || 'Unlocked! 💗'));
        const msg = el('p');
        card.appendChild(msg);
        const row = el('div', 'btn-row');
        const again = button('btn btn--ghost btn--sm', c.againButton || 'Again 🔁');
        again.addEventListener('click', () => this.start());
        row.appendChild(again);
        row.style.visibility = 'hidden';
        card.appendChild(row);
        this.qbox.appendChild(card);
        api.typewriter(msg, c.secretMessage || '', {
          speed: 30,
          onDone() { row.style.visibility = 'visible'; api.Sound.sfx.success(); }
        });
      }, 1300);
    }
  };

  /* =====================================================================
     GAME 4 — THIS OR THAT
     ===================================================================== */
  const ToT = {
    mount(panel) {
      this.panel = panel;
      this.cfg = api.cfg.thisOrThat || {};
      this.start();
    },
    start() {
      const p = this.panel, c = this.cfg;
      this.pairs = (c.pairs || []).filter((x) => x && x.a && x.b);
      this.i = 0;
      this.picks = [];
      p.innerHTML = '';
      head(p, c.title, c.intro);
      this.dots = el('div', 'tot-progress');
      this.dotEls = this.pairs.map(() => { const d = el('i'); this.dots.appendChild(d); return d; });
      this.stage = el('div', 'tot-stage');
      p.append(this.dots, this.stage);
      this.render();
    },
    render() {
      const pair = this.pairs[this.i];
      this.dotEls.forEach((d, i) => {
        d.classList.toggle('is-done', i < this.i);
        d.classList.toggle('is-current', i === this.i);
      });
      this.stage.innerHTML = '';
      const cards = el('div', 'tot-cards');
      const make = (side) => {
        const item = pair[side];
        const b = button('tot-card');
        b.appendChild(el('span', 'tot-card__emoji', item.emoji || '💗'));
        b.appendChild(el('span', 'tot-card__label', item.label || ''));
        b.setAttribute('aria-label', item.label || side);
        b.addEventListener('click', () => this.pick(side, b, cards));
        return b;
      };
      cards.append(make('a'), make('b'));
      const vs = el('span', 'tot-vs', 'VS');
      vs.setAttribute('aria-hidden', 'true');
      cards.appendChild(vs);
      this.stage.appendChild(cards);
    },
    pick(side, btn, cards) {
      const pair = this.pairs[this.i];
      $$('.tot-card', cards).forEach((b) => {
        b.disabled = true;
        b.classList.add(b === btn ? 'is-picked' : 'is-dropped');
      });
      this.picks.push({ side, item: pair[side], his: pair.his });
      const c = center(btn);
      api.FX.hearts(c.x, c.y, { count: 12, power: 0.9 });
      api.Sound.sfx.tap(this.i);
      setTimeout(() => {
        this.i++;
        if (this.i >= this.pairs.length) this.end(); else this.render();
      }, 800);
    },
    end() {
      const c = this.cfg;
      this.dotEls.forEach((d) => { d.classList.add('is-done'); d.classList.remove('is-current'); });
      this.stage.innerHTML = '';
      const wrap = el('div', 'result');
      wrap.appendChild(el('div', 'modal__emoji', '💑'));
      wrap.appendChild(el('h4', 'result__title', c.endTitle || 'Yay! 💗'));
      const sum = el('div', 'tot-summary');
      this.picks.forEach((p, i) => {
        const s = el('span', '', `${p.item.emoji || ''} ${p.item.label || ''}`.trim());
        s.style.setProperty('--d', (i * 0.06).toFixed(2) + 's');
        sum.appendChild(s);
      });
      wrap.appendChild(sum);
      const withHis = this.picks.filter((p) => p.his === 'a' || p.his === 'b');
      if (withHis.length) {
        const same = withHis.filter((p) => p.his === p.side).length;
        const pct = Math.round((same / withHis.length) * 100);
        wrap.appendChild(el('p', 'tot-match', `🤝 Apla match: ${pct}% (${same}/${withHis.length}) ${pct >= 70 ? '— made for each other! 😍' : '— opposites attract! 😜'}`));
      }
      wrap.appendChild(el('p', 'result__text', c.endText || ''));
      const row = el('div', 'btn-row');
      const again = button('btn btn--primary', c.againButton || 'Again 🔁');
      again.addEventListener('click', () => this.start());
      row.appendChild(again);
      wrap.appendChild(row);
      this.stage.appendChild(wrap);
      const p = center(wrap);
      api.FX.confetti(p.x, p.y, { count: 140, spread: 120 });
      api.Sound.sfx.chime();
    }
  };

  /* =====================================================================
     GAME 5 — MEMORY MATCH (our photos)
     ===================================================================== */
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  const FALLBACK_EMOJI = ['🌹', '💗', '🎂', '👑', '🍫', '🧸', '💌', '✨'];

  const Memory = {
    mount(panel) {
      this.panel = panel;
      this.cfg = api.cfg.memory || {};
      this.start();
    },
    start() {
      const p = this.panel, c = this.cfg;
      const photos = (c.photos || []).filter(Boolean).slice(0, 8);
      this.total = photos.length;
      this.moves = 0; this.matched = 0; this.open = []; this.lock = false;
      p.innerHTML = '';
      head(p, c.title, c.intro);
      const meta = el('div', 'quiz-meta');
      this.movesEl = el('b', '', '0');
      this.pairsEl = el('b', '', '0');
      const m1 = el('span'); m1.append('👆 Moves: ', this.movesEl);
      const m2 = el('span'); m2.append('💑 Pairs: ', this.pairsEl, ' / ' + this.total);
      meta.append(m1, m2);
      this.grid = el('div', 'memory-grid');
      const deck = shuffle(photos.concat(photos).map((src, i) => ({ src, id: i % photos.length })));
      deck.forEach((d, i) => {
        const b = button('mem-card');
        b.dataset.id = String(d.id);
        b.setAttribute('aria-label', 'Card ' + (i + 1));
        b.style.setProperty('--d', (i * 0.035).toFixed(3) + 's');
        const inner = el('span', 'mem-card__inner');
        const back = el('span', 'mem-card__back');
        back.setAttribute('aria-hidden', 'true');
        back.textContent = '💗';
        const front = el('span', 'mem-card__front');
        const img = document.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        img.draggable = false;
        img.onerror = () => { img.remove(); front.textContent = FALLBACK_EMOJI[d.id % FALLBACK_EMOJI.length]; };
        img.src = d.src;
        front.appendChild(img);
        inner.append(back, front);
        b.appendChild(inner);
        b.addEventListener('click', () => this.flip(b));
        this.grid.appendChild(b);
      });
      this.reaction = el('p', 'reaction');
      this.reaction.setAttribute('aria-live', 'polite');
      p.append(meta, this.grid, this.reaction);
      if (!this.total) this.reaction.textContent = 'Add photos in js/config.js 💗';
    },
    say(text) {
      api.setText(this.reaction, text);
      this.reaction.classList.remove('is-pop');
      void this.reaction.offsetWidth;
      this.reaction.classList.add('is-pop');
    },
    flip(b) {
      if (this.lock || b.classList.contains('is-flipped')) return;
      b.classList.add('is-flipped');
      b.setAttribute('aria-label', 'Photo ' + (Number(b.dataset.id) + 1));
      api.Sound.sfx.tap(this.open.length);
      this.open.push(b);
      if (this.open.length < 2) return;
      this.moves++;
      this.movesEl.textContent = String(this.moves);
      const [a, c] = this.open;
      this.open = [];
      if (a.dataset.id === c.dataset.id) {
        setTimeout(() => {
          [a, c].forEach((x) => { x.classList.add('is-matched'); x.disabled = true; });
          this.matched++;
          this.pairsEl.textContent = String(this.matched);
          const p = center(c);
          api.FX.hearts(p.x, p.y, { count: 10, power: 0.7, size: [12, 24] });
          api.Sound.sfx.success();
          this.say(api.pick(this.cfg.matchReplies || ['💑']));
          if (this.matched === this.total) setTimeout(() => this.win(), 800);
        }, 420);
      } else {
        this.lock = true;
        setTimeout(() => {
          [a, c].forEach((x) => { x.classList.remove('is-flipped'); x.setAttribute('aria-label', 'Hidden card'); });
          this.lock = false;
        }, 950);
      }
    },
    win() {
      const c = this.cfg, p = this.panel;
      const wrap = el('div', 'result');
      wrap.appendChild(el('div', 'modal__emoji', '💑'));
      wrap.appendChild(el('h4', 'result__title', c.winTitle || 'Perfect Match! 💑'));
      wrap.appendChild(el('p', 'result__text', (c.winText || '{moves} moves!').replace('{moves}', String(this.moves))));
      const row = el('div', 'btn-row');
      const again = button('btn btn--primary', c.againButton || 'Again 🔁');
      again.addEventListener('click', () => this.start());
      row.appendChild(again);
      wrap.appendChild(row);
      this.grid.replaceWith(wrap);
      this.reaction.textContent = '';
      const pt = center(wrap);
      api.FX.confetti(pt.x, pt.y, { count: 150, spread: 120 });
      api.Sound.sfx.chime();
    }
  };

  /* =====================================================================
     GAME 6 — LOVE WORD JUMBLE
     ===================================================================== */
  const Words = {
    mount(panel) {
      this.panel = panel;
      this.cfg = api.cfg.words || {};
      this.start();
    },
    start() {
      const p = this.panel, c = this.cfg;
      this.list = (c.list || [])
        .map((w) => ({ word: String((w && w.word) || '').toUpperCase().replace(/[^A-Z]/g, ''), hint: (w && w.hint) || '' }))
        .filter((w) => w.word.length > 1);
      this.i = 0;
      p.innerHTML = '';
      head(p, c.title, c.intro);
      this.dots = el('div', 'tot-progress');
      this.dotEls = this.list.map(() => { const d = el('i'); this.dots.appendChild(d); return d; });
      this.stage = el('div', 'words-stage');
      p.append(this.dots, this.stage);
      if (!this.list.length) { this.stage.appendChild(el('p', 'reaction', 'Add words in js/config.js 💗')); return; }
      this.render();
    },
    render() {
      const w = this.list[this.i], c = this.cfg;
      this.dotEls.forEach((d, i) => { d.classList.toggle('is-done', i < this.i); d.classList.toggle('is-current', i === this.i); });
      this.stage.innerHTML = '';
      this.busy = false;
      this.stage.appendChild(el('p', 'word-hint', w.hint));
      this.slotsEl = el('div', 'word-slots');
      this.slots = w.word.split('').map((_, idx) => {
        const s = button('word-slot');
        s.setAttribute('aria-label', 'Letter ' + (idx + 1));
        s.addEventListener('click', () => this.unplace(idx));
        this.slotsEl.appendChild(s);
        return { el: s, tile: null, locked: false };
      });
      let letters = w.word.split('');
      for (let k = 0; k < 20; k++) { shuffle(letters); if (letters.join('') !== w.word) break; }
      this.tilesEl = el('div', 'word-tiles');
      this.tiles = letters.map((ch, idx) => {
        const t = button('word-tile', ch);
        t.dataset.letter = ch;
        t.style.setProperty('--d', (idx * 0.05).toFixed(2) + 's');
        t.addEventListener('click', () => this.place(t));
        this.tilesEl.appendChild(t);
        return t;
      });
      const row = el('div', 'btn-row word-actions');
      const hint = button('btn btn--ghost btn--sm', c.hintButton || '💡 Hint');
      hint.addEventListener('click', () => this.hint());
      const clear = button('btn btn--ghost btn--sm', c.clearButton || '↺ Clear');
      clear.addEventListener('click', () => this.clear());
      row.append(hint, clear);
      this.reaction = el('p', 'reaction');
      this.reaction.setAttribute('aria-live', 'polite');
      this.stage.append(this.slotsEl, this.tilesEl, row, this.reaction);
    },
    say(text) {
      api.setText(this.reaction, text);
      this.reaction.classList.remove('is-pop');
      void this.reaction.offsetWidth;
      this.reaction.classList.add('is-pop');
    },
    fill(idx, tile, locked) {
      const s = this.slots[idx];
      s.tile = tile;
      s.locked = !!locked;
      s.el.textContent = tile.dataset.letter;
      s.el.classList.add('is-filled');
      s.el.classList.toggle('is-hint', !!locked);
      tile.classList.add('is-used');
      tile.disabled = true;
    },
    place(tile) {
      if (this.busy) return;
      const idx = this.slots.findIndex((s) => !s.tile);
      if (idx < 0) return;
      this.fill(idx, tile, false);
      api.Sound.sfx.tap(idx);
      if (this.slots.every((s) => s.tile)) this.check();
    },
    unplace(idx) {
      const s = this.slots[idx];
      if (this.busy || !s.tile || s.locked) return;
      s.tile.classList.remove('is-used');
      s.tile.disabled = false;
      s.tile = null;
      s.el.textContent = '';
      s.el.classList.remove('is-filled');
    },
    clear() {
      if (this.busy) return;
      this.slots.forEach((_, i) => this.unplace(i));
    },
    hint() {
      if (this.busy) return;
      const word = this.list[this.i].word;
      const j = this.slots.findIndex((s, i) => !s.tile || s.tile.dataset.letter !== word[i]);
      if (j < 0) return;
      if (this.slots[j].tile) this.unplace(j);
      // a free tile with the right letter, or take it back from a wrong slot
      let t = this.tiles.find((x) => !x.classList.contains('is-used') && x.dataset.letter === word[j]);
      if (!t) {
        const k = this.slots.findIndex((s, i) => i !== j && !s.locked && s.tile && s.tile.dataset.letter === word[j]);
        if (k >= 0) { t = this.slots[k].tile; this.unplace(k); }
      }
      if (!t) return;
      this.fill(j, t, true);
      api.Sound.sfx.sparkle();
      if (this.slots.every((s) => s.tile)) this.check();
    },
    check() {
      const w = this.list[this.i];
      const guess = this.slots.map((s) => s.tile.dataset.letter).join('');
      this.busy = true;
      if (guess === w.word) {
        this.slotsEl.classList.add('is-right');
        const p = center(this.slotsEl);
        api.FX.hearts(p.x, p.y, { count: 14, power: 0.8 });
        api.Sound.sfx.success();
        this.say(api.pick(this.cfg.rightReplies || ['Barobar! 🥳']));
        setTimeout(() => {
          this.i++;
          if (this.i >= this.list.length) this.end(); else this.render();
        }, 1400);
      } else {
        this.slotsEl.classList.remove('is-wrong');
        void this.slotsEl.offsetWidth;
        this.slotsEl.classList.add('is-wrong');
        api.Sound.sfx.wrong();
        this.say(this.cfg.wrongReply || 'Oops! 😜');
        setTimeout(() => {
          this.busy = false;
          this.slots.forEach((s, i) => { if (!s.locked) this.unplace(i); });
        }, 750);
      }
    },
    end() {
      const c = this.cfg;
      this.dotEls.forEach((d) => { d.classList.add('is-done'); d.classList.remove('is-current'); });
      this.stage.innerHTML = '';
      const wrap = el('div', 'result');
      wrap.appendChild(el('div', 'modal__emoji', '🔤💗'));
      wrap.appendChild(el('h4', 'result__title', c.endTitle || 'Yay! 🎉'));
      wrap.appendChild(el('p', 'result__text', c.endText || ''));
      const row = el('div', 'btn-row');
      const again = button('btn btn--primary', c.againButton || 'Again 🔁');
      again.addEventListener('click', () => this.start());
      row.appendChild(again);
      wrap.appendChild(row);
      this.stage.appendChild(wrap);
      const p = center(wrap);
      api.FX.confetti(p.x, p.y, { count: 140, spread: 120 });
      api.Sound.sfx.chime();
    }
  };

  window.Games = {
    init(a) {
      api = a;
      const map = { quiz: Quiz, memory: Memory, catch: CatchGame, words: Words, tot: ToT, unlock: Unlock };
      Object.keys(map).forEach((k) => {
        const p = document.getElementById('game-' + k);
        if (p) { panels[k] = p; map[k].mount(p); }
      });
      initTabs();
    }
  };
})();
