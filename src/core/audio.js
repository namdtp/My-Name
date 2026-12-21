import { currentScene } from "../game/scene-state.js";

export const SFX = (() => {
  let ctx = null;
  let enabled = false;
  let lastStepAt = 0;
  let lastTypeAt = 0;
  // Mix buses: effects/ambient go through sfxBus, bar records through musicBus.
  // While a record plays (music focus) sfxBus is ducked and musicBus boosted.
  const SFX_DUCK = 0.18;
  const MUSIC_BOOST = 1.7;
  let sfxBus = null;
  let musicBus = null;
  let musicFocus = false;
  let toMusic = false;

  function applyMix() {
    if (!ctx || !sfxBus || !musicBus) return;
    const t = ctx.currentTime;
    sfxBus.gain.setTargetAtTime(musicFocus ? SFX_DUCK : 1, t, 0.12);
    musicBus.gain.setTargetAtTime(musicFocus ? MUSIC_BOOST : 1, t, 0.12);
  }

  function out(ac) { return (toMusic ? musicBus : sfxBus) || ac.destination; }

  function ensureCtx() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          ctx = new AC();
          // Limiter keeps the boosted music from clipping.
          const limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -10;
          limiter.knee.value = 12;
          limiter.ratio.value = 8;
          limiter.connect(ctx.destination);
          sfxBus = ctx.createGain();
          musicBus = ctx.createGain();
          sfxBus.connect(limiter);
          musicBus.connect(limiter);
          sfxBus.gain.value = musicFocus ? SFX_DUCK : 1;
          musicBus.gain.value = musicFocus ? MUSIC_BOOST : 1;
        }
      }
      if (ctx && ctx.state === "suspended" && !(typeof document !== "undefined" && document.hidden)) {
        ctx.resume().catch(() => {});
      }
    } catch (_) {
      return null;
    }
    return ctx;
  }

  function tone(freq, dur, type = "square", gain = 0.045, delay = 0, slideTo = null) {
    if (!enabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(out(ac));
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  }

  // Pause everything (ambient, BGM, bar record) while the tab is hidden; resume only if sound is on.
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      try {
        if (!ctx) return;
        if (document.hidden) ctx.suspend().catch(() => {});
        else if (enabled) ctx.resume().catch(() => {});
      } catch (_) {}
    });
  }

  function jingle() {
    // Sleigh-bell arpeggio: bright sines with a quiet octave shimmer.
    [1568, 1976, 2349, 2637, 3136].forEach((f, i) => {
      tone(f, 0.38, "sine", 0.03, i * 0.06);
      tone(f * 2, 0.16, "sine", 0.008, i * 0.06 + 0.01);
    });
  }

  function gift() {
    // Unwrap sparkle: a rising glitter run plus a short paper rustle.
    [1175, 1397, 1568, 1760, 2093, 2349, 2794, 3136].forEach((f, i) => {
      tone(f, 0.2, "sine", 0.026, 0.06 + i * 0.05, f * 1.06);
    });
    tone(3520, 0.5, "triangle", 0.012, 0.48);
    if (!enabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    try {
      const dur = 0.12;
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 2600;
      const g = ac.createGain();
      const now = ac.currentTime;
      g.gain.setValueAtTime(0.05, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(hp);
      hp.connect(g);
      g.connect(out(ac));
      src.start(now);
      src.stop(now + dur + 0.01);
    } catch (_) {}
  }

  return {
    get enabled() { return enabled; },
    getCtx() { return ensureCtx(); },
    setEnabled(nextVal) {
      enabled = Boolean(nextVal);
      if (enabled) ensureCtx();
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      if (enabled) {
        ensureCtx();
        tone(523, 0.08, "triangle", 0.06, 0);
        tone(659, 0.1, "triangle", 0.06, 0.07);
      }
      return enabled;
    },
    pick() {
      tone(620, 0.045, "triangle", 0.04, 0, 740);
    },
    page() {
      tone(460, 0.045, "triangle", 0.032, 0, 680);
      tone(740, 0.055, "sine", 0.028, 0.04, 520);
    },
    wish() {
      [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.14, "sine", 0.036, i * 0.055));
    },
    door() {
      tone(330, 0.07, "triangle", 0.055, 0, 440);
      tone(494, 0.09, "triangle", 0.05, 0.06);
    },
    step() {
      const now = performance.now();
      if (!enabled || now - lastStepAt < 230) return;
      lastStepAt = now;
      tone(145 + Math.random() * 35, 0.035, "triangle", 0.028);
    },
    type() {
      const now = performance.now();
      if (!enabled || now - lastTypeAt < 58) return;
      lastTypeAt = now;
      tone(560 + Math.random() * 140, 0.022, "square", 0.014);
    },
    open() {
      tone(440, 0.07, "triangle", 0.06, 0);
      tone(660, 0.09, "triangle", 0.06, 0.06);
    },
    close() {
      tone(420, 0.06, "triangle", 0.045, 0, 280);
    },
    meow(pitch = 1) {
      tone(620 * pitch, 0.12, "triangle", 0.065, 0, 880 * pitch);
      tone(880 * pitch, 0.16, "triangle", 0.055, 0.1, 520 * pitch);
    },
    pour() {
      for (let i = 0; i < 10; i++) {
        tone(290 + i * 19, 0.09, "sine", 0.023, i * 0.055, 460 + i * 21);
      }
      tone(1760, 0.18, "sine", 0.025, 0.48);
      tone(2093, 0.22, "sine", 0.019, 0.58);
    },
    rain() {
      if (!enabled || !ensureCtx()) return null;
      try {
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() - 0.5) * 0.04;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1800;
        source.connect(filter);
        filter.connect(musicBus || ctx.destination);
        source.start();
        return source;
      } catch (_) {
        return null;
      }
    },
    gardenNote(freq) {
      tone(freq, 1.8, "triangle", 0.011);
      tone(freq * 2, 0.7, "sine", 0.002, 0.04);
    },
    bird() {
      tone(1350, 0.16, "sine", 0.017, 0, 2180);
      tone(1870, 0.23, "sine", 0.014, 0.18, 1410);
    },
    plop() {
      tone(360, 0.08, "sine", 0.06, 0, 180);
      tone(220, 0.12, "sine", 0.05, 0.07, 480);
    },
    secret() {
      jingle();
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, "triangle", 0.03, i * 0.075));
    },
    jingle,
    gift,
    fanfare() {
      const notes = [
        [523, 0.11, 0], [659, 0.11, 0.11], [784, 0.11, 0.22],
        [1046, 0.24, 0.34], [784, 0.11, 0.6], [1046, 0.34, 0.72]
      ];
      notes.forEach(([f, d, t]) => tone(f, d, "triangle", 0.07, t));
    },
    pianoNote(freq = 523.25) {
      tone(freq, 0.34, "triangle", 0.065, 0);
      tone(freq * 2, 0.18, "sine", 0.022, 0);
    },
    // Bar record piano note: routed to the music bus so it is boosted while music has focus.
    recordNote(freq = 523.25) {
      toMusic = true;
      try { this.pianoNote(freq); } finally { toMusic = false; }
    },
    get musicBus() { return musicBus; },
    get musicFocus() { return musicFocus; },
    setMusicFocus(on) {
      musicFocus = Boolean(on);
      applyMix();
    },
    pianoArpeggio() {
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => {
        tone(f, 0.26, "triangle", 0.048, i * 0.09);
      });
    },
    pieceMove(capture = false) {
      if (capture) {
        tone(280, 0.055, "triangle", 0.06, 0, 170);
        tone(520, 0.05, "sine", 0.032, 0.03, 410);
      } else {
        tone(340, 0.045, "triangle", 0.05, 0, 240);
      }
    },
    hammerThud(hit = true) {
      if (!enabled) return;
      const ac = ensureCtx();
      if (!ac) return;
      // Crisp wooden mallet impact (hollow mallet body + snappy wooden clack)
      tone(hit ? 520 : 360, 0.038, "triangle", 0.06, 0, hit ? 145 : 115);
      tone(hit ? 230 : 175, 0.085, "sine", 0.095, 0.002, hit ? 68 : 56);
      try {
        const dur = 0.028;
        const len = Math.max(1, Math.floor(ac.sampleRate * dur));
        const buf = ac.createBuffer(1, len, ac.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
        }
        const src = ac.createBufferSource();
        src.buffer = buf;
        const bp = ac.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(hit ? 1350 : 880, ac.currentTime);
        bp.Q.value = 1.6;
        const g = ac.createGain();
        const now = ac.currentTime;
        g.gain.setValueAtTime(hit ? 0.11 : 0.075, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(bp);
        bp.connect(g);
        g.connect(out(ac));
        src.start(now);
        src.stop(now + dur + 0.01);
      } catch (_) {}
    },
    moleSqueak(isGold = false) {
      // Adorable 8-bit mouse squeak ("chít chít!") right after mallet strike
      if (isGold) {
        tone(1260, 0.06, "sine", 0.055, 0.03, 2120);
        tone(1520, 0.07, "triangle", 0.045, 0.085, 2320);
        [988, 1318, 1760].forEach((f, i) => tone(f, 0.11, "triangle", 0.036, 0.11 + i * 0.045));
      } else {
        tone(1040, 0.055, "sine", 0.055, 0.032, 1680);
        tone(1420, 0.065, "triangle", 0.042, 0.082, 1920);
        tone(1540, 0.055, "sine", 0.032, 0.14, 960);
      }
    },
    bombExplode() {
      if (!enabled) return;
      const ac = ensureCtx();
      if (!ac) return;
      // Sub-bass boom drop
      tone(148, 0.34, "sawtooth", 0.07, 0, 34);
      tone(94, 0.38, "triangle", 0.085, 0.01, 28);
      // Filtered retro noise burst for crunchy fireball blast
      try {
        const dur = 0.44;
        const len = Math.floor(ac.sampleRate * dur);
        const buf = ac.createBuffer(1, len, ac.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, 1.35);
          data[i] = (Math.random() * 2 - 1) * env;
        }
        const src = ac.createBufferSource();
        src.buffer = buf;
        const filter = ac.createBiquadFilter();
        filter.type = "lowpass";
        const now = ac.currentTime;
        filter.frequency.setValueAtTime(1850, now);
        filter.frequency.exponentialRampToValueAtTime(120, now + dur);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(filter);
        filter.connect(g);
        g.connect(out(ac));
        src.start(now);
        src.stop(now + dur + 0.02);
      } catch (_) {}
    }
  };
})();

// Winter ambience (100% Web Audio). Layer keys stay `leaves`, `crickets`, `frogs`, `cat`
// because index.html chips use them: wind, sleigh bells, hearth fire, distant church bell.
export const AMBIENT = (() => {
  let running = false;
  const layers = { leaves: true, crickets: true, frogs: true, cat: true };
  let windNodes = null;
  let noiseBuf = null;
  const timers = { crickets: null, frogs: null, cat: null };

  const indoors = () => currentScene === "room_home";
  const windScale = () => (indoors() ? 0.3 : 1.0);
  const hearthScale = () => (indoors() ? 1.0 : 0.4);
  const bellScale = () => (indoors() ? 0.5 : 1.0);
  const WIND_LEVEL = 0.07;

  function whiteNoise(ac) {
    if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
    const len = Math.floor(ac.sampleRate * 1.5);
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  // Cold wind: looping pink noise through a low-pass, slow LFO gusts on level and cutoff.
  function startWind() {
    if (windNodes || !running || !layers.leaves) return;
    const ac = SFX.getCtx();
    if (!ac) return;
    try {
      const len = Math.floor(ac.sampleRate * 4.0);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 520;
      lp.Q.value = 0.6;

      const gust = ac.createGain();
      gust.gain.value = 0.6;

      const lfo = ac.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.09;
      const lfoLevel = ac.createGain();
      lfoLevel.gain.value = 0.4;
      const lfoCut = ac.createGain();
      lfoCut.gain.value = 190;
      lfo.connect(lfoLevel);
      lfoLevel.connect(gust.gain);
      lfo.connect(lfoCut);
      lfoCut.connect(lp.frequency);

      const master = ac.createGain();
      const now = ac.currentTime;
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(WIND_LEVEL * windScale(), now + 1.2);

      src.connect(lp);
      lp.connect(gust);
      gust.connect(master);
      master.connect(sfxBus || ac.destination);
      src.start(now);
      lfo.start(now);
      windNodes = { src, lfo, master };
    } catch (_) {}
  }

  function stopWind() {
    if (!windNodes) return;
    const nodes = windNodes;
    windNodes = null;
    try {
      const ac = SFX.getCtx();
      if (ac) {
        const now = ac.currentTime;
        nodes.master.gain.cancelScheduledValues(now);
        nodes.master.gain.setTargetAtTime(0.0001, now, 0.08);
      }
    } catch (_) {}
    setTimeout(() => {
      try { nodes.src.stop(); } catch (_) {}
      try { nodes.lfo.stop(); } catch (_) {}
    }, 260);
  }

  // Soft sleigh-bell jingle: a few clustered high partials, quick decay.
  function playBells() {
    const ac = SFX.getCtx();
    if (!ac) return;
    try {
      const scale = bellScale();
      const base = ac.currentTime + 0.02;
      const shakes = 3 + Math.floor(Math.random() * 4);
      let t0 = base;
      for (let i = 0; i < shakes; i++) {
        const root = 2300 + Math.random() * 1500;
        for (const mult of [1, 1.51, 2.12]) {
          const osc = ac.createOscillator();
          const g = ac.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(root * mult, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.011 * scale / mult, t0 + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2 + Math.random() * 0.1);
          osc.connect(g);
          g.connect(out(ac));
          osc.start(t0);
          osc.stop(t0 + 0.34);
        }
        t0 += 0.05 + Math.random() * 0.09;
      }
    } catch (_) {}
  }

  // Hearth: short filtered noise pops, sometimes a small burst of several.
  function playHearth() {
    const ac = SFX.getCtx();
    if (!ac) return;
    try {
      const scale = hearthScale();
      const buf = whiteNoise(ac);
      const pops = 1 + Math.floor(Math.random() * 4);
      let t0 = ac.currentTime + 0.02;
      for (let i = 0; i < pops; i++) {
        const dur = 0.012 + Math.random() * 0.035;
        const src = ac.createBufferSource();
        src.buffer = buf;
        const bp = ac.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 900 + Math.random() * 2600;
        bp.Q.value = 1.2;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime((0.03 + Math.random() * 0.05) * scale, t0 + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(bp);
        bp.connect(g);
        g.connect(out(ac));
        src.start(t0, Math.random() * 1.0);
        src.stop(t0 + dur + 0.01);
        t0 += 0.03 + Math.random() * 0.12;
      }
    } catch (_) {}
  }

  // Distant church bell: low strike with inharmonic partials and a long soft tail.
  function playChurchBell() {
    const ac = SFX.getCtx();
    if (!ac) return;
    try {
      const scale = bellScale();
      const t0 = ac.currentTime + 0.02;
      const fund = 196 + Math.random() * 40;
      const strikes = Math.random() > 0.5 ? 2 : 1;
      for (let s = 0; s < strikes; s++) {
        const at = t0 + s * 1.6;
        [[0.5, 0.5], [1, 1], [1.19, 0.4], [1.5, 0.28], [2, 0.3], [2.74, 0.12]].forEach(([mult, amp]) => {
          const osc = ac.createOscillator();
          const g = ac.createGain();
          osc.type = "sine";
          osc.frequency.value = fund * mult;
          g.gain.setValueAtTime(0.0001, at);
          g.gain.linearRampToValueAtTime(0.02 * amp * scale, at + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 2.4 / (0.6 + mult * 0.5));
          osc.connect(g);
          g.connect(out(ac));
          osc.start(at);
          osc.stop(at + 3.3);
        });
      }
    } catch (_) {}
  }

  const PLAY = { crickets: playBells, frogs: playHearth, cat: playChurchBell };
  const GAPS = { crickets: [3000, 6500], frogs: [500, 1900], cat: [9000, 17000] };

  function scheduleLayer(name, minMs, maxMs, playFn) {
    clearTimeout(timers[name]);
    if (!running || !layers[name]) return;
    const wait = minMs + Math.random() * (maxMs - minMs);
    timers[name] = setTimeout(() => {
      if (!running || !layers[name]) return;
      if (!document.hidden) playFn();
      scheduleLayer(name, minMs, maxMs, playFn);
    }, wait);
  }

  function clearAllTimers() {
    for (const k of Object.keys(timers)) {
      clearTimeout(timers[k]);
      timers[k] = null;
    }
  }

  function updateWindVolume() {
    if (!windNodes) return;
    try {
      const ac = SFX.getCtx();
      if (ac) windNodes.master.gain.setTargetAtTime(WIND_LEVEL * windScale(), ac.currentTime, 0.4);
    } catch (_) {}
  }

  return {
    get running() { return running; },
    get layers() { return { ...layers }; },
    hasAnyLayer() { return Object.values(layers).some(Boolean); },
    start() {
      running = true;
      if (layers.leaves) startWind();
      for (const name of Object.keys(PLAY)) {
        if (layers[name]) scheduleLayer(name, ...GAPS[name], PLAY[name]);
      }
    },
    stop() {
      running = false;
      clearAllTimers();
      stopWind();
    },
    updateSceneMood() {
      if (running) updateWindVolume();
    },
    toggleLayer(name) {
      if (!(name in layers)) return { active: false, wokeMaster: false };
      let wokeMaster = false;
      if (!SFX.enabled) {
        // Master sound is muted: first click on any chip wakes sound and turns that layer ON.
        layers[name] = true;
        SFX.setEnabled(true);
        wokeMaster = true;
        this.start();
        PLAY[name]?.();
        return { active: true, wokeMaster };
      }

      layers[name] = !layers[name];
      if (layers[name]) {
        if (!running) {
          this.start();
        } else if (name === "leaves") {
          startWind();
        } else {
          scheduleLayer(name, ...GAPS[name], PLAY[name]);
        }
        PLAY[name]?.();
      } else if (name === "leaves") {
        stopWind();
      } else {
        clearTimeout(timers[name]);
        timers[name] = null;
      }
      return { active: layers[name], wokeMaster };
    }
  };
})();
