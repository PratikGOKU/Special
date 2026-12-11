/* =====================================================================
   💗 animations.js — ambient background, confetti / fireworks FX,
   custom cursor, scroll reveal, typewriter & small helpers.
   Exposes: window.Anim
   ===================================================================== */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isSmall = () => window.innerWidth < 700;

  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  const PINKS = ['#FF69A6', '#FF8FBF', '#FFB3D1', '#F8C8DC', '#E64C8A', '#FFD1E3'];
  const CONFETTI = ['#FF69A6', '#FF8FBF', '#FFB3D1', '#FFFFFF', '#F2C46D', '#E64C8A', '#C9A7FF', '#9EE3FF'];
  const HEART_PATH = 'M50 88C20 66 2 48 2 28 2 12 14 2 28 2c10 0 18 6 22 14C54 8 62 2 72 2c14 0 26 10 26 26 0 20-18 38-48 60z';
  const heartPath2D = typeof Path2D !== 'undefined' ? new Path2D(HEART_PATH) : null;

  /* ---------------- Text helpers ---------------- */
  const EMOJI_RE = /(\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?)*)/u;

  /** Puts text into el; wraps emoji in <span class="emo"> and turns \n into <br>. */
  function setText(el, text) {
    if (!el) return;
    el.textContent = '';
    const lines = String(text).split('\n');
    lines.forEach((line, li) => {
      if (li > 0) el.appendChild(document.createElement('br'));
      line.split(EMOJI_RE).forEach((part, i) => {
        if (!part) return;
        if (i % 2 === 1) {
          const s = document.createElement('span');
          s.className = 'emo';
          s.textContent = part;
          el.appendChild(s);
        } else {
          el.appendChild(document.createTextNode(part));
        }
      });
    });
  }

  function graphemes(text) {
    if (window.Intl && Intl.Segmenter) {
      return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (s) => s.segment);
    }
    return Array.from(text);
  }

  /** Typewriter effect. Returns { skip(), cancel() } */
  function typewriter(el, text, opts) {
    const o = Object.assign({ speed: 30, onDone: null, startDelay: 250 }, opts);
    const parts = graphemes(text);
    el.textContent = '';
    const node = document.createTextNode('');
    const caret = document.createElement('span');
    caret.className = 'caret';
    el.append(node, caret);
    let i = 0, timer = null, finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      node.data = text;
      setTimeout(() => caret.remove(), 1200);
      if (o.onDone) o.onDone();
    }
    function step() {
      if (i >= parts.length) return finish();
      const g = parts[i++];
      node.data += g;
      let d = o.speed * rand(0.65, 1.35);
      if (g === '.' || g === '!' || g === '?') d = o.speed * 8;
      else if (g === ',') d = o.speed * 5;
      else if (g === '\n') d = o.speed * 4;
      timer = setTimeout(step, d);
    }
    if (reduceMotion) finish();
    else timer = setTimeout(step, o.startDelay);
    return {
      skip: finish,
      cancel() { finished = true; clearTimeout(timer); caret.remove(); }
    };
  }

  function elCenter(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, top: r.top };
  }

  /* ---------------- Sprite factory ---------------- */
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function heartSprite(color, size) {
    const c = makeCanvas(size, size);
    const x = c.getContext('2d');
    if (!heartPath2D) return c;
    x.translate(size / 2, size / 2);
    const s = (size * 0.86) / 100;
    x.scale(s, s);
    x.translate(-50, -46);
    const g = x.createLinearGradient(0, 0, 100, 92);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.25, color);
    g.addColorStop(1, color);
    x.fillStyle = g;
    x.fill(heartPath2D);
    return c;
  }

  function starSprite(size) {
    const c = makeCanvas(size, size);
    const x = c.getContext('2d');
    const m = size / 2;
    const glow = x.createRadialGradient(m, m, 0, m, m, m);
    glow.addColorStop(0, 'rgba(255,255,255,1)');
    glow.addColorStop(0.25, 'rgba(255,214,230,0.8)');
    glow.addColorStop(1, 'rgba(255,214,230,0)');
    x.fillStyle = glow;
    x.fillRect(0, 0, size, size);
    x.fillStyle = '#FFFFFF';
    x.beginPath();
    const r1 = m * 0.9, r2 = m * 0.12;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? r1 : r2;
      const a = (Math.PI / 4) * i - Math.PI / 2;
      x.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
    return c;
  }

  function bokehSprite(color, size) {
    const c = makeCanvas(size, size);
    const x = c.getContext('2d');
    const m = size / 2;
    const g = x.createRadialGradient(m, m, 0, m, m, m);
    g.addColorStop(0, color);
    g.addColorStop(0.6, color.replace(/[\d.]+\)$/, '0.25)'));
    g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);
    return c;
  }

  function petalSprite(c1, c2, size) {
    const c = makeCanvas(size, size);
    const x = c.getContext('2d');
    const m = size / 2;
    x.translate(m, m);
    const g = x.createLinearGradient(0, -m, 0, m);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(0, m * 0.9);
    x.bezierCurveTo(-m * 0.95, m * 0.35, -m * 0.75, -m * 0.75, -m * 0.18, -m * 0.88);
    x.lineTo(0, -m * 0.7);
    x.lineTo(m * 0.18, -m * 0.88);
    x.bezierCurveTo(m * 0.75, -m * 0.75, m * 0.95, m * 0.35, 0, m * 0.9);
    x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.45)';
    x.lineWidth = size * 0.03;
    x.beginPath();
    x.moveTo(0, m * 0.75);
    x.quadraticCurveTo(-m * 0.08, 0, 0, -m * 0.55);
    x.stroke();
    return c;
  }

  let SPR = null;
  function sprites() {
    if (SPR) return SPR;
    SPR = {
      hearts: PINKS.map((c) => heartSprite(c, 64)),
      heartsBright: ['#FF69A6', '#FF4F96', '#FF8FBF', '#E64C8A', '#FFB3D1'].map((c) => heartSprite(c, 64)),
      star: starSprite(48),
      bokeh: ['rgba(255,182,210,0.9)', 'rgba(255,255,255,0.9)', 'rgba(255,143,191,0.8)'].map((c) => bokehSprite(c, 128)),
      petals: [
        petalSprite('#FFD1E3', '#FF8FBF', 48),
        petalSprite('#FFE4EE', '#FFB3D1', 48),
        petalSprite('#FF9CC6', '#E64C8A', 48)
      ]
    };
    return SPR;
  }

  /* =====================================================================
     AMBIENT BACKGROUND (floating hearts, twinkling stars, bokeh, petals)
     ===================================================================== */
  const Ambient = (function () {
    const canvas = document.getElementById('ambient');
    if (!canvas) return { start() {}, setPetals() {} };
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    let hearts = [], stars = [], bokeh = [], petals = [];
    let petalsOn = false, running = false, last = 0, rafId = 0;

    function resize() {
      dpr = Math.min(DPR(), 1.5);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      populate();
    }

    function newHeart(initial) {
      const S = sprites();
      return {
        x: rand(0, W), y: initial ? rand(0, H) : H + rand(20, 80),
        size: rand(10, isSmall() ? 20 : 26), speed: rand(14, 36),
        swayA: rand(8, 34), swayF: rand(0.4, 1.1), phase: rand(0, Math.PI * 2),
        alpha: rand(0.22, 0.55), img: pick(S.hearts), rot: rand(-0.3, 0.3)
      };
    }
    function newStar() {
      return { x: rand(0, W), y: rand(0, H), size: rand(6, 14), tw: rand(0.6, 2.2), phase: rand(0, 6.28), base: rand(0.15, 0.5) };
    }
    function newBokeh() {
      const S = sprites();
      return { x: rand(0, W), y: rand(0, H), size: rand(60, 170), vx: rand(-6, 6), vy: rand(-5, 5), alpha: rand(0.08, 0.2), img: pick(S.bokeh) };
    }
    function newPetal(initial) {
      const S = sprites();
      return {
        x: rand(-20, W + 20), y: initial ? rand(-H, 0) : rand(-60, -20),
        size: rand(12, 22), vy: rand(28, 62), vx: rand(-14, 22),
        rot: rand(0, 6.28), vr: rand(-1.6, 1.6), flip: rand(0, 6.28), vf: rand(1, 3),
        swayA: rand(10, 30), swayF: rand(0.6, 1.4), phase: rand(0, 6.28), img: pick(S.petals), alpha: rand(0.7, 0.95)
      };
    }

    function populate() {
      const area = W * H;
      const k = reduceMotion ? 0.35 : 1;
      const nh = Math.round(clamp(area / 42000, 9, 26) * k);
      const ns = Math.round(clamp(area / 24000, 14, 46) * k);
      const nb = Math.round((isSmall() ? 5 : 8) * k);
      while (hearts.length < nh) hearts.push(newHeart(true));
      hearts.length = nh;
      while (stars.length < ns) stars.push(newStar());
      stars.length = ns;
      while (bokeh.length < nb) bokeh.push(newBokeh());
      bokeh.length = nb;
    }

    function frame(t) {
      if (!running) return;
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      const time = t / 1000;
      ctx.clearRect(0, 0, W, H);

      // bokeh
      for (const b of bokeh) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < -200) b.x = W + 100; if (b.x > W + 200) b.x = -100;
        if (b.y < -200) b.y = H + 100; if (b.y > H + 200) b.y = -100;
        ctx.globalAlpha = b.alpha;
        ctx.drawImage(b.img, b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
      }
      // stars
      const S = sprites();
      for (const s of stars) {
        const a = s.base + (Math.sin(time * s.tw + s.phase) * 0.5 + 0.5) * 0.6;
        ctx.globalAlpha = clamp(a, 0, 1);
        ctx.drawImage(S.star, s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
      }
      // hearts
      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];
        h.y -= h.speed * dt;
        const x = h.x + Math.sin(time * h.swayF + h.phase) * h.swayA;
        if (h.y < -40) hearts[i] = newHeart(false);
        ctx.globalAlpha = h.alpha;
        ctx.save();
        ctx.translate(x, h.y);
        ctx.rotate(h.rot + Math.sin(time * h.swayF + h.phase) * 0.25);
        ctx.drawImage(h.img, -h.size / 2, -h.size / 2, h.size, h.size);
        ctx.restore();
      }
      // petals
      if (petalsOn || petals.length) {
        const target = petalsOn ? Math.round((isSmall() ? 12 : 22) * (reduceMotion ? 0.3 : 1)) : 0;
        if (petals.length < target && Math.random() < 0.3) petals.push(newPetal(false));
        for (let i = petals.length - 1; i >= 0; i--) {
          const p = petals[i];
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(time * p.swayF + p.phase) * p.swayA) * dt;
          p.rot += p.vr * dt; p.flip += p.vf * dt;
          if (p.y > H + 40) {
            if (petals.length > target) { petals.splice(i, 1); continue; }
            Object.assign(p, newPetal(false));
          }
          ctx.globalAlpha = p.alpha;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.7 + 0.3);
          ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }

    function start() {
      if (running) return;
      running = true;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }
    function stop() { running = false; cancelAnimationFrame(rafId); }

    resize();
    let rt = 0;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

    return {
      start,
      stop,
      setPetals(on) {
        petalsOn = !!on;
        if (on && petals.length === 0) for (let i = 0; i < 6; i++) petals.push(newPetal(true));
      }
    };
  })();

  /* =====================================================================
     FX — confetti, heart bursts, sparkles, fireworks (top layer)
     ===================================================================== */
  const FX = (function () {
    const canvas = document.getElementById('fx');
    const noop = () => {};
    if (!canvas) return { confetti: noop, hearts: noop, sparkle: noop, fireworks: noop, rain: noop, trail: noop };
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, parts = [], rockets = [], running = false, last = 0;
    const MAX = () => (isSmall() ? 380 : 700);

    function resize() {
      dpr = DPR();
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function kick() {
      if (running) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(loop);
    }

    function add(p) {
      if (parts.length >= MAX()) parts.shift();
      parts.push(p);
    }

    function loop(t) {
      const dt = Math.min(0.033, (t - last) / 1000 || 0.016);
      last = t;
      ctx.clearRect(0, 0, W, H);

      // rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.vy += 260 * dt;
        r.x += r.vx * dt; r.y += r.vy * dt;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();
        ctx.globalAlpha = 1;
        for (let k = 0; k < r.trail.length; k++) {
          const tp = r.trail[k];
          ctx.globalAlpha = (k / r.trail.length) * 0.8;
          ctx.fillStyle = r.color;
          ctx.beginPath(); ctx.arc(tp.x, tp.y, 2.2 * (k / r.trail.length) + 0.6, 0, 6.283); ctx.fill();
        }
        if (r.vy >= -30 || r.y <= r.targetY) {
          explode(r.x, r.y, r.color, r.kind);
          rockets.splice(i, 1);
        }
      }

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt;
        if (p.life <= 0 || p.y > H + 60) { parts.splice(i, 1); continue; }
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rot += p.vr * dt;
        const fade = p.fade ? clamp(p.life / p.fade, 0, 1) : 1;
        ctx.globalAlpha = fade * (p.alpha || 1);

        if (p.type === 'confetti') {
          p.tilt += p.vt * dt;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillStyle = p.color;
          if (p.shape === 0) ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          else { ctx.beginPath(); ctx.arc(0, 0, p.size / 3, 0, 6.283); ctx.fill(); }
          ctx.restore();
        } else if (p.type === 'heart') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          const s = p.size * (p.grow ? 1 + (1 - fade) * 0.4 : 1);
          ctx.drawImage(p.img, -s / 2, -s / 2, s, s);
          ctx.restore();
        } else if (p.type === 'spark') {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + fade * 0.6), 0, 6.283); ctx.fill();
          ctx.shadowBlur = 0;
        } else if (p.type === 'star') {
          const s = p.size * (0.5 + fade * 0.7);
          ctx.drawImage(sprites().star, p.x - s / 2, p.y - s / 2, s, s);
        } else if (p.type === 'text') {
          ctx.font = '600 ' + p.size + 'px Poppins, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
        }
      }
      ctx.globalAlpha = 1;

      if (parts.length || rockets.length) requestAnimationFrame(loop);
      else { running = false; ctx.clearRect(0, 0, W, H); }
    }

    function confetti(x, y, o) {
      o = Object.assign({ count: 110, angle: -90, spread: 70, power: 1, colors: CONFETTI }, o);
      const n = Math.round(o.count * (reduceMotion ? 0.3 : 1) * (isSmall() ? 0.75 : 1));
      for (let i = 0; i < n; i++) {
        const a = ((o.angle + rand(-o.spread / 2, o.spread / 2)) * Math.PI) / 180;
        const v = rand(380, 820) * o.power;
        add({
          type: 'confetti', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 620, drag: 0.94,
          rot: rand(0, 6.28), vr: rand(-8, 8), tilt: rand(0, 6.28), vt: rand(4, 10),
          size: rand(7, 13), color: pick(o.colors), shape: Math.random() < 0.72 ? 0 : 1,
          life: rand(2.2, 3.6), fade: 0.8
        });
      }
      kick();
    }

    function hearts(x, y, o) {
      o = Object.assign({ count: 16, power: 1, size: [16, 34], up: false }, o);
      const n = Math.round(o.count * (reduceMotion ? 0.4 : 1));
      const S = sprites();
      for (let i = 0; i < n; i++) {
        const a = o.up ? rand(-Math.PI * 0.85, -Math.PI * 0.15) : rand(0, Math.PI * 2);
        const v = rand(120, 360) * o.power;
        add({
          type: 'heart', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: o.up ? -40 : 160, drag: 0.93,
          rot: rand(-0.5, 0.5), vr: rand(-2, 2), size: rand(o.size[0], o.size[1]),
          img: pick(S.heartsBright), life: rand(1.2, 2), fade: 0.9, grow: true
        });
      }
      kick();
    }

    function sparkle(x, y, o) {
      o = Object.assign({ count: 14, colors: ['#FFFFFF', '#FFD1E3', '#FF8FBF', '#F2C46D'], power: 1 }, o);
      for (let i = 0; i < o.count; i++) {
        const a = rand(0, Math.PI * 2), v = rand(60, 260) * o.power;
        add({ type: i % 3 === 0 ? 'star' : 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, drag: 0.92, rot: 0, vr: 0, size: i % 3 === 0 ? rand(14, 24) : rand(2, 4), color: pick(o.colors), life: rand(0.6, 1.2), fade: 0.8 });
      }
      kick();
    }

    function text(x, y, str, color) {
      add({ type: 'text', text: str, x, y, vx: 0, vy: -90, g: 0, drag: 0.96, rot: 0, vr: 0, size: 22, color: color || '#E64C8A', life: 0.9, fade: 0.6 });
      kick();
    }

    function trail(x, y) {
      const S = sprites();
      add({ type: 'heart', x, y, vx: rand(-20, 20), vy: rand(-50, -20), g: -10, drag: 0.95, rot: rand(-0.4, 0.4), vr: 0, size: rand(7, 12), img: pick(S.hearts), life: 0.7, fade: 0.7, alpha: 0.75 });
      kick();
    }

    function explode(x, y, color, kind) {
      const S = sprites();
      const n = Math.round((isSmall() ? 46 : 70) * (reduceMotion ? 0.4 : 1));
      const palette = [color, '#FFFFFF', '#FFD1E3'];
      if (kind === 'heart' && heartPath2D) {
        // heart-shaped firework
        for (let i = 0; i < n; i++) {
          const t = (i / n) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          add({ type: 'spark', x, y, vx: hx * 14, vy: hy * 14, g: 40, drag: 0.93, rot: 0, vr: 0, size: rand(2, 3.4), color: pick(palette), life: rand(1.3, 1.9), fade: 1 });
        }
      } else {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05);
          const v = rand(150, 300);
          add({ type: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 70, drag: 0.94, rot: 0, vr: 0, size: rand(1.8, 3.2), color: pick(palette), life: rand(1.1, 1.8), fade: 1 });
        }
      }
      for (let i = 0; i < 6; i++) {
        const a = rand(0, Math.PI * 2), v = rand(60, 160);
        add({ type: 'heart', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 90, drag: 0.95, rot: rand(-0.5, 0.5), vr: rand(-1, 1), size: rand(12, 22), img: pick(S.heartsBright), life: 1.6, fade: 1 });
      }
    }

    function rocket(x) {
      const tx = x != null ? x : rand(W * 0.12, W * 0.88);
      const targetY = rand(H * 0.12, H * 0.42);
      rockets.push({
        x: tx, y: H + 10, vx: rand(-30, 30), vy: -Math.sqrt(2 * 260 * (H - targetY)) * rand(0.98, 1.05),
        targetY, color: pick(['#FF69A6', '#FF8FBF', '#F2C46D', '#C9A7FF', '#FF4F96', '#9EE3FF']),
        kind: Math.random() < 0.35 ? 'heart' : 'ring', trail: []
      });
      kick();
    }

    /** Fireworks show for `ms` milliseconds. Returns stop() */
    function fireworks(ms, every) {
      if (reduceMotion) { rocket(); return () => {}; }
      const gap = every || (isSmall() ? 650 : 420);
      let stopped = false;
      rocket(); setTimeout(() => !stopped && rocket(), 200);
      const id = setInterval(() => { if (!document.hidden) rocket(); }, gap);
      const end = setTimeout(stop, ms || 4000);
      function stop() { stopped = true; clearInterval(id); clearTimeout(end); }
      return stop;
    }

    /** Confetti falling from the top edge */
    function rain(ms) {
      const until = performance.now() + (ms || 2500);
      const id = setInterval(() => {
        if (performance.now() > until) return clearInterval(id);
        for (let i = 0; i < (isSmall() ? 4 : 7); i++) {
          add({ type: 'confetti', x: rand(0, W), y: -10, vx: rand(-40, 40), vy: rand(80, 200), g: 120, drag: 0.99, rot: rand(0, 6.28), vr: rand(-6, 6), tilt: rand(0, 6.28), vt: rand(3, 8), size: rand(7, 12), color: pick(CONFETTI), shape: Math.random() < 0.7 ? 0 : 1, life: 6, fade: 1 });
        }
        kick();
      }, 70);
    }

    return { confetti, hearts, sparkle, fireworks, rocket, rain, text, trail };
  })();

  /* =====================================================================
     CUSTOM CURSOR (desktop with a fine pointer only)
     ===================================================================== */
  function initCursor() {
    if (!finePointer || reduceMotion) return;
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    document.body.append(dot, ring);
    let mx = -100, my = -100, rx = -100, ry = -100, lastTrail = 0, px = 0, py = 0, shown = false;
    const HOVER = 'a, button, [role="button"], .photo-card, .balloon, .tot-card, .option, .coupon, input, label';

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; document.documentElement.classList.add('has-cursor'); rx = mx; ry = my; }
      const now = performance.now();
      const dist = Math.hypot(mx - px, my - py);
      if (now - lastTrail > 70 && dist > 24) { FX.trail(mx, my); lastTrail = now; px = mx; py = my; }
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      ring.classList.toggle('is-hover', !!(e.target.closest && e.target.closest(HOVER)));
    });
    window.addEventListener('pointerdown', () => ring.classList.add('is-down'));
    window.addEventListener('pointerup', () => ring.classList.remove('is-down'));
    document.addEventListener('mouseleave', () => { document.documentElement.classList.remove('has-cursor'); shown = false; });

    (function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(loop);
    })();
  }

  /* =====================================================================
     SCROLL REVEAL
     ===================================================================== */
  let revealObserver = null;
  function observeReveal(root) {
    const els = (root || document).querySelectorAll('[data-reveal]:not(.is-visible)');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-visible')); return; }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            revealObserver.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    }
    els.forEach((el) => revealObserver.observe(el));
  }

  window.Anim = {
    reduceMotion, finePointer, isSmall, rand, randInt, pick, clamp,
    setText, graphemes, typewriter, elCenter,
    Ambient, FX, initCursor, observeReveal, PINKS
  };
})();
