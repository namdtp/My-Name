import { currentScene } from "../game/scene-state.js";

export const SFX = (() => {
  let ctx = null;
  let enabled = false;
  let lastStepAt = 0;
  let lastTypeAt = 0;

  function ensureCtx() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") {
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
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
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
        filter.connect(ctx.destination);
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
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, "square", 0.045, i * 0.075));
    },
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
        g.connect(ac.destination);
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
        g.connect(ac.destination);
        src.start(now);
        src.stop(now + dur + 0.02);
      } catch (_) {}
    }
  };
})();

// Âm thanh thiên nhiên whitenoise nhẹ (Lá xào xạc, Dế, Ếch, Mèo kêu — 100% Web Audio)
export const AMBIENT = (() => {
  let running = false;
  const layers = { leaves: true, crickets: true, frogs: true, cat: true };
  let leafNodes = null;
  const timers = { crickets: null, frogs: null, cat: null };

  function sceneScale() {
    return currentScene === "room_home" ? 0.58 : 1.0;
  }

  function startLeaves() {
    if (leafNodes || !running || !layers.leaves) return;
    const ac = SFX.getCtx();
    if (!ac) return;
    try {
      const len = Math.floor(ac.sampleRate * 3.0);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      // Smooth pink-filtered noise for organic rustling leaves breeze
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 680;
      bp.Q.value = 0.75;

      const lfo = ac.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.17;
      const lfoGain = ac.createGain();
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);

      const master = ac.createGain();
      const now = ac.currentTime;
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.032 * sceneScale(), now + 0.65);

      src.connect(bp);
      bp.connect(master);
      master.connect(ac.destination);
      src.start(now);
      lfo.start(now);
      leafNodes = { src, lfo, master };
    } catch (_) {}
  }

  function stopLeaves() {
    if (!leafNodes) return;
    const nodes = leafNodes;
    leafNodes = null;
    try {
      const ac = SFX.getCtx();
      if (ac) {
        const now = ac.currentTime;
        nodes.master.gain.cancelScheduledValues(now);
        nodes.master.gain.setTargetAtTime(0.0001, now, 0.08);
      }
      setTimeout(() => {
        try { nodes.src.stop(); } catch (_) {}
        try { nodes.lfo.stop(); } catch (_) {}
      }, 220);
    } catch (_) {}
  }

  function playCricket() {
    const ac = SFX.getCtx();
    if (!ac) return;
    try {
      const scale = sceneScale();
      const base = ac.currentTime + 0.02;
      const chirps = 3 + (Math.random() > 0.5 ? 1 : 0);
      for (let i = 0; i < chirps; i++) {
        const t0 = base + i * 0.095;
        const osc = ac.createOscillator();
        const bp = ac.createBiquadFilter();
        const g = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(4120 + Math.random() * 240, t0);
        bp.type = "bandpass";
        bp.frequency.value = 4250;
        bp.Q.value = 3.5;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.015 * scale, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.068);
        osc.connect(bp);
        bp.connect(g);
        g.connect(ac.destination);
        osc.start(t0);
        osc.stop(t0 + 0.08);
      }
    } catch (_) {}
  }

  function playFrog() {
    const ac = SFX.getCtx();
    if (!ac) return;
    try {
      const scale = sceneScale();
      const base = ac.currentTime + 0.02;
      const croaks = Math.random() > 0.35 ? 2 : 1;
      for (let i = 0; i < croaks; i++) {
        const t0 = base + i * 0.27;
        const osc = ac.createOscillator();
        const vib = ac.createOscillator();
        const vibG = ac.createGain();
        const bp = ac.createBiquadFilter();
        const g = ac.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(128, t0);
        osc.frequency.exponentialRampToValueAtTime(192, t0 + 0.08);
        osc.frequency.exponentialRampToValueAtTime(112, t0 + 0.19);

        vib.type = "sine";
        vib.frequency.value = 36;
        vibG.gain.value = 18;
        vib.connect(vibG);
        vibG.connect(osc.frequency);

        bp.type = "bandpass";
        bp.frequency.value = 340;
        bp.Q.value = 4.0;

        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.028 * scale, t0 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.20);

        osc.connect(bp);
        bp.connect(g);
        g.connect(ac.destination);
        osc.start(t0);
        vib.start(t0);
        osc.stop(t0 + 0.22);
        vib.stop(t0 + 0.22);
      }
    } catch (_) {}
  }

  function playCat() {
    const ac = SFX.getCtx();
    if (!ac) return;
    try {
      const scale = sceneScale();
      const t0 = ac.currentTime + 0.02;
      const osc = ac.createOscillator();
      const bp = ac.createBiquadFilter();
      const g = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(540 + Math.random() * 50, t0);
      osc.frequency.exponentialRampToValueAtTime(810 + Math.random() * 60, t0 + 0.14);
      osc.frequency.exponentialRampToValueAtTime(465, t0 + 0.40);

      bp.type = "bandpass";
      bp.frequency.value = 960;
      bp.Q.value = 1.6;

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.028 * scale, t0 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);

      osc.connect(bp);
      bp.connect(g);
      g.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + 0.44);
    } catch (_) {}
  }

  function scheduleLayer(name, minMs, maxMs, playFn) {
    clearTimeout(timers[name]);
    if (!running || !layers[name]) return;
    const wait = minMs + Math.random() * (maxMs - minMs);
    timers[name] = setTimeout(() => {
      if (!running || !layers[name]) return;
      playFn();
      scheduleLayer(name, minMs, maxMs, playFn);
    }, wait);
  }

  function clearAllTimers() {
    for (const k of Object.keys(timers)) {
      clearTimeout(timers[k]);
      timers[k] = null;
    }
  }

  function updateLeafVolume() {
    if (!leafNodes) return;
    try {
      const ac = SFX.getCtx();
      if (ac) {
        leafNodes.master.gain.setTargetAtTime(0.032 * sceneScale(), ac.currentTime, 0.25);
      }
    } catch (_) {}
  }

  return {
    get running() { return running; },
    get layers() { return { ...layers }; },
    hasAnyLayer() { return Object.values(layers).some(Boolean); },
    start() {
      running = true;
      if (layers.leaves) startLeaves();
      if (layers.crickets) scheduleLayer("crickets", 1800, 4600, playCricket);
      if (layers.frogs) scheduleLayer("frogs", 3800, 8200, playFrog);
      if (layers.cat) scheduleLayer("cat", 7200, 14500, playCat);
    },
    stop() {
      running = false;
      clearAllTimers();
      stopLeaves();
    },
    updateSceneMood() {
      if (running) updateLeafVolume();
    },
    toggleLayer(name) {
      if (!(name in layers)) return { active: false, wokeMaster: false };
      let wokeMaster = false;
      if (!SFX.enabled) {
        // Master sound is muted: first click on any nature chip wakes sound & ensures that layer is ON
        layers[name] = true;
        SFX.setEnabled(true);
        wokeMaster = true;
        this.start();
        if (name === "crickets") playCricket();
        if (name === "frogs") playFrog();
        if (name === "cat") playCat();
        return { active: true, wokeMaster };
      }

      layers[name] = !layers[name];
      if (layers[name]) {
        if (!running) {
          this.start();
        } else {
          if (name === "leaves") startLeaves();
          if (name === "crickets") scheduleLayer("crickets", 2800, 5600, playCricket);
          if (name === "frogs") scheduleLayer("frogs", 4600, 8800, playFrog);
          if (name === "cat") scheduleLayer("cat", 8500, 15000, playCat);
        }
        // Play an immediate gentle preview for one-shot layers
        if (name === "crickets") playCricket();
        if (name === "frogs") playFrog();
        if (name === "cat") playCat();
      } else {
        if (name === "leaves") stopLeaves();
        else {
          clearTimeout(timers[name]);
          timers[name] = null;
        }
      }
      return { active: layers[name], wokeMaster };
    }
  };
})();
