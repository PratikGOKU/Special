/* =====================================================================
   🔔 audio.js — tiny cute sound effects (no background music).
   - Sounds play only as a reaction to her taps (pop, chime, kiss...).
   - Turn them off completely with  sounds: false  in js/config.js
   - Everything is generated live with the Web Audio API (no files).
   Exposes: window.Sound
   ===================================================================== */
(function () {
  'use strict';

  const AC = window.AudioContext || window.webkitAudioContext;
  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
  let enabled = !(window.CONFIG && window.CONFIG.sounds === false);
  let ctx = null, master, sfxBus, reverbIn;

  function setupCtx() {
    if (ctx || !AC || !enabled) return ctx;
    try { ctx = new AC(); } catch (e) { ctx = null; return null; }
    master = ctx.createGain();
    master.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);

    // soft generated reverb
    const conv = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 1.8);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    conv.buffer = ir;
    reverbIn = ctx.createGain(); reverbIn.gain.value = 0.28;
    reverbIn.connect(conv); conv.connect(master);
    return ctx;
  }

  // Browsers only allow audio after a real tap/click — unlock on the first one.
  function unlock() {
    if (!enabled) return;
    setupCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { if (ctx.state === 'running') ctx.suspend(); }
    else if (enabled) ctx.resume().catch(() => {});
  });

  /* ---------------- Instrument ---------------- */
  function bell(time, freq, dur, vel, wetAmt) {
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, time);
    out.gain.linearRampToValueAtTime(vel, time + 0.006);
    out.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    const partials = [[1, 1, 'sine'], [2.0, 0.32, 'sine'], [3.01, 0.12, 'triangle'], [5.4, 0.05, 'sine']];
    partials.forEach(([mul, amp, type], i) => {
      const o = ctx.createOscillator();
      o.type = type; o.frequency.value = freq * mul;
      const g = ctx.createGain();
      g.gain.setValueAtTime(amp, time);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur / (1 + i * 0.9));
      o.connect(g); g.connect(out);
      o.start(time); o.stop(time + dur + 0.05);
    });
    out.connect(sfxBus);
    const send = ctx.createGain(); send.gain.value = wetAmt == null ? 1 : wetAmt;
    out.connect(send); send.connect(reverbIn);
  }

  // ctx is only ever created inside a real tap (unlock), so no autoplay warnings
  const ready = () => enabled && !!ctx && ctx.state !== 'closed';
  const now = () => ctx.currentTime + 0.01;

  const sfx = {
    pop() {
      if (!ready()) return;
      const t = now(), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(900, t);
      o.frequency.exponentialRampToValueAtTime(220, t + 0.12);
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.16);
    },
    tap(n) { if (ready()) bell(now(), midi(72 + [0, 4, 7, 12][(n || 0) % 4]), 0.9, 0.16, 0.5); },
    chime() { if (!ready()) return; const t = now(); [84, 88, 91, 96].forEach((m, i) => bell(t + i * 0.09, midi(m), 1.4, 0.12, 0.8)); },
    success() { if (!ready()) return; const t = now(); [72, 76, 79, 84].forEach((m, i) => bell(t + i * 0.08, midi(m), 1.2, 0.14, 0.6)); },
    wrong() {
      if (!ready()) return;
      const t = now();
      [[69, 0], [65, 0.14]].forEach(([m, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = midi(m);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(0.12, t + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.25);
        o.connect(g); g.connect(sfxBus); o.start(t + d); o.stop(t + d + 0.3);
      });
    },
    kiss() {
      if (!ready()) return;
      const t = now(), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(500, t);
      o.frequency.exponentialRampToValueAtTime(1500, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.15);
      bell(t + 0.12, midi(96), 0.8, 0.06, 1);
    },
    whoosh() {
      if (!ready()) return;
      const t = now(), len = Math.floor(ctx.sampleRate * 0.8);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(3000, t + 0.6);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      src.connect(bp); bp.connect(g); g.connect(sfxBus); src.start(t); src.stop(t + 0.8);
    },
    sparkle() { if (!ready()) return; const t = now(); for (let i = 0; i < 6; i++) bell(t + i * 0.06, midi(84 + [0, 4, 7, 11, 12, 16][i]), 1, 0.06, 1); },
    /** "Happy Birthday to You" (traditional, public domain) on a music box */
    happyBirthday() {
      if (!ready()) return 0;
      const beat = 0.42, t0 = now() + 0.1;
      const G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79;
      const tune = [
        [G4, 0.75], [G4, 0.25], [A4, 1], [G4, 1], [C5, 1], [B4, 2],
        [G4, 0.75], [G4, 0.25], [A4, 1], [G4, 1], [D5, 1], [C5, 2],
        [G4, 0.75], [G4, 0.25], [G5, 1], [E5, 1], [C5, 1], [B4, 1], [A4, 2],
        [F5, 0.75], [F5, 0.25], [E5, 1], [C5, 1], [D5, 1], [C5, 3]
      ];
      let t = t0;
      tune.forEach(([m, b]) => { bell(t, midi(m), Math.max(1.2, b * beat * 2), 0.17, 0.9); t += b * beat; });
      return t - t0;
    }
  };

  window.Sound = {
    supported: !!AC,
    get enabled() { return enabled; },
    setEnabled(on) { enabled = !!on; if (enabled) unlock(); else if (ctx) ctx.suspend(); },
    sfx
  };
})();
