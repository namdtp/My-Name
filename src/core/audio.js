import { makeFoley } from "./foley.js";
import { NOISE_LAYERS, makeNoiseLayers } from "./noise-layers.js";
import { currentScene } from "../game/scene-state.js";
import { WINTER } from "../data/season.js";
import { greenAmbience } from "./ambience-green.js";

export const SFX = (() => {
  let ctx = null;
  let enabled = true;    // loa bật sẵn, chủ dự án chọn
  let mutedByUser = false; // khách tự tay tắt loa
  let unlocked = false;  // trình duyệt chỉ cho kêu sau cú chạm đầu tiên
  let played = 0;        // đếm tiếng đã kêu, để nút có tiếng riêng thì không kêu thêm tiếng "tách"
  // Luật riêng của nhạc ông già Noel, bước chân và mèo: không phụ thuộc loa bật hay chưa,
  // chỉ im khi khách tự tay tắt loa.
  let ownRule = false;
  const own = (play) => (...args) => { ownRule = true; try { return play(...args); } finally { ownRule = false; } };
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

  // Trước cú chạm đầu tiên thì bỏ qua, để tiếng không dồn lại rồi kêu cùng lúc.
  const live = () => {
    if (!unlocked || !(enabled || ownRule && !mutedByUser)) return null;
    if (!ownRule) played += 1;
    return ensureCtx();
  };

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
    const ac = live();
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
        else if (!mutedByUser) ctx.resume().catch(() => {});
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

  // ---- Bar barista sounds (grinder, espresso, steam frother, shaker, tea pour, clinks) ----
  // Every sequence goes through its own gain node so it can be faded out (serve now / leave).
  // Everything is quiet and band-limited to stay cozy; muted sound = nothing is allocated.
  let brewNoiseBuf = null;
  function brewNoise(ac) {
    if (brewNoiseBuf && brewNoiseBuf.sampleRate === ac.sampleRate) return brewNoiseBuf;
    const len = Math.floor(ac.sampleRate * 1.2);
    brewNoiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = brewNoiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return brewNoiseBuf;
  }

  function makeBrewBus(ac) {
    const master = ac.createGain();
    master.gain.value = 1;
    master.connect(out(ac));
    const sources = [];
    return {
      ac, master, sources,
      stop() {
        const t = ac.currentTime;
        try {
          master.gain.cancelScheduledValues(t);
          master.gain.setTargetAtTime(0, t, 0.05);
        } catch (_) {}
        setTimeout(() => {
          for (const src of sources) { try { src.stop(); } catch (_) {} }
          try { master.disconnect(); } catch (_) {}
        }, 260);
      }
    };
  }

  // Filtered noise with a soft attack/decay envelope. `sweep` glides the filter frequency.
  function brewNoiseBurst(bus, { at = 0, dur = 0.3, type = "bandpass", freq = 1200, sweep = null, q = 1, gain = 0.02, attack = 0.04 }) {
    const ac = bus.ac;
    const t0 = ac.currentTime + at;
    const src = ac.createBufferSource();
    src.buffer = brewNoise(ac);
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freq, t0);
    if (sweep) filter.frequency.linearRampToValueAtTime(sweep, t0 + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + Math.min(attack, dur * 0.5));
    g.gain.setTargetAtTime(0.0001, t0 + dur * 0.62, Math.max(0.02, dur * 0.18));
    src.connect(filter);
    filter.connect(g);
    g.connect(bus.master);
    src.start(t0, Math.random() * 0.6);
    src.stop(t0 + dur + 0.25);
    bus.sources.push(src);
  }

  function brewTone(bus, freq, dur, { type = "sine", gain = 0.02, at = 0, slideTo = null, attack = 0.012 } = {}) {
    const ac = bus.ac;
    const t0 = ac.currentTime + at;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(bus.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
    bus.sources.push(osc);
  }

  function spoonClink(bus, at = 0, gain = 0.016) {
    brewTone(bus, 3136, 0.16, { at, gain });
    brewTone(bus, 4699, 0.1, { at, gain: gain * 0.5 });
  }

  // Một tràng tiếng động ngắn; im lặng khi loa đang tắt.
  let lastCrunchAt = 0;
  function noise(play, ms) {
    const ac = live();
    if (!ac) return;
    try {
      const bus = makeBrewBus(ac);
      play(bus);
      setTimeout(() => bus.stop(), ms);
    } catch (_) {}
  }

  function grinder(bus, at) {
    // Low, short burr-grinder rumble plus a soft tamp.
    brewNoiseBurst(bus, { at, dur: 0.5, type: "bandpass", freq: 520, sweep: 700, q: 2.2, gain: 0.03, attack: 0.08 });
    brewTone(bus, 74, 0.5, { at, type: "triangle", gain: 0.018, slideTo: 92 });
    brewTone(bus, 150, 0.09, { at: at + 0.56, type: "triangle", gain: 0.03, slideTo: 90 });
  }

  function espressoPump(bus, at) {
    // Warm pump hum, thin crema stream and a few drips into the cup.
    brewTone(bus, 96, 0.78, { at, type: "triangle", gain: 0.014, slideTo: 104 });
    brewNoiseBurst(bus, { at: at + 0.06, dur: 0.7, type: "bandpass", freq: 1500, sweep: 1100, q: 1.4, gain: 0.011, attack: 0.1 });
    for (let i = 0; i < 4; i++) brewTone(bus, 900 + i * 140, 0.05, { at: at + 0.12 + i * 0.17, gain: 0.014, slideTo: 1500 + i * 120 });
  }

  function steamFrother(bus, at) {
    // Hiss that climbs as the milk thickens, with soft bubbling underneath.
    brewNoiseBurst(bus, { at, dur: 0.95, type: "bandpass", freq: 2100, sweep: 3300, q: 1.1, gain: 0.014, attack: 0.1 });
    for (let i = 0; i < 6; i++) {
      brewTone(bus, 260 + Math.random() * 120, 0.07, { at: at + 0.1 + i * 0.13, gain: 0.012, slideTo: 440 + Math.random() * 120 });
    }
  }

  function shaker(bus, at) {
    // Ice and tin: rhythmic soft rattles with tiny glassy ticks.
    for (let i = 0; i < 7; i++) {
      const t = at + i * 0.115;
      brewNoiseBurst(bus, { at: t, dur: 0.09, type: "highpass", freq: 3000, q: 0.7, gain: 0.02, attack: 0.012 });
      if (i % 2 === 0) brewTone(bus, 2400 + Math.random() * 1200, 0.05, { at: t + 0.02, gain: 0.008 });
    }
    brewTone(bus, 220, 0.12, { at: at + 0.85, type: "triangle", gain: 0.02, slideTo: 150 });
  }

  function teaPour(bus, at) {
    // Kettle stream into a cup, then a gentle spoon stir.
    brewNoiseBurst(bus, { at, dur: 0.85, type: "bandpass", freq: 1300, sweep: 1700, q: 1.6, gain: 0.014, attack: 0.1 });
    for (let i = 0; i < 6; i++) brewTone(bus, 500 + i * 85, 0.1, { at: at + 0.1 + i * 0.12, gain: 0.011, slideTo: 760 + i * 90 });
    spoonClink(bus, at + 0.92, 0.014);
    spoonClink(bus, at + 1.1, 0.011);
    spoonClink(bus, at + 1.3, 0.009);
  }

  const BREW_PLANS = {
    espresso: (b) => { grinder(b, 0); espressoPump(b, 0.55); },
    latte:    (b) => { grinder(b, 0); espressoPump(b, 0.5); steamFrother(b, 1.05); },
    milk:     (b) => { steamFrother(b, 0.1); spoonClink(b, 1.25, 0.012); },
    shake:    (b) => { shaker(b, 0.1); },
    tea:      (b) => { teaPour(b, 0.1); }
  };

  const foley = makeFoley({ tone, noise, burst: brewNoiseBurst, ping: brewTone, live, quietly: () => (enabled && unlocked ? ensureCtx() : null), out });
  for (const name of ["step", "meow", "purr"]) foley[name] = own(foley[name]);

  return {
    ...foley,
    get enabled() { return enabled; },
    get mutedByUser() { return mutedByUser; },
    get played() { return played; },
    get running() { return ctx?.state === "running"; },
    /** Gọi ngay trong cú chạm của khách. Trả về true ở lần đầu. */
    unlock() {
      const first = !unlocked;
      unlocked = true;
      if (!mutedByUser && ctx?.state !== "running") ensureCtx();
      return first;
    },
    getCtx() { return ensureCtx(); },
    setEnabled(nextVal) {
      enabled = Boolean(nextVal);
      if (enabled) mutedByUser = false;
      if (enabled) ensureCtx();
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      mutedByUser = !enabled;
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
    // Barista sequence for a drink type; returns { stop() } (or null when muted).
    brew(kind = "milk") {
      if (!enabled) return null;
      const ac = ensureCtx();
      if (!ac) return null;
      try {
        const bus = makeBrewBus(ac);
        (BREW_PLANS[kind] || BREW_PLANS.milk)(bus);
        return { stop: () => bus.stop() };
      } catch (_) {
        return null;
      }
    },
    // Cup set down on the saucer when a drink is served.
    cupClink() {
      if (!enabled) return;
      tone(2637, 0.14, "sine", 0.028, 0);
      tone(3951, 0.09, "sine", 0.012, 0.005);
      tone(210, 0.07, "triangle", 0.025, 0, 150);
    },
    // Quiet background bar life while the bar is open; returns a stop() function.
    barAmbience(isBusy = () => false) {
      let timer = null;
      let alive = true;
      // Nam making something for another guest: quiet machine snippets in the background.
      const SNIPPETS = [
        (bus) => { bus.master.gain.value = 0.4; grinder(bus, 0); espressoPump(bus, 0.55); },
        (bus) => { bus.master.gain.value = 0.35; steamFrother(bus, 0); },
        (bus) => { bus.master.gain.value = 0.4; shaker(bus, 0); },
        (bus) => { bus.master.gain.value = 0.5; teaPour(bus, 0); },
        (bus) => spoonClink(bus, 0, 0.009),
        (bus) => { brewTone(bus, 2637, 0.12, { gain: 0.008 }); brewTone(bus, 190, 0.06, { type: "triangle", gain: 0.012, slideTo: 140 }); }
      ];
      let last = -1;
      const next = () => {
        timer = setTimeout(() => {
          if (!alive) return;
          if (enabled && !(typeof document !== "undefined" && document.hidden) && !musicFocus && !isBusy()) {
            const ac = ensureCtx();
            if (ac) {
              try {
                let i = Math.floor(Math.random() * SNIPPETS.length);
                if (i === last) i = (i + 1) % SNIPPETS.length;
                last = i;
                const bus = makeBrewBus(ac);
                SNIPPETS[i](bus);
                setTimeout(() => bus.stop(), 2600);
              } catch (_) {}
            }
          }
          next();
        }, 4500 + Math.random() * 5000);
      };
      next();
      return () => { alive = false; clearTimeout(timer); };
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
      if (WINTER) jingle();
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, WINTER ? "triangle" : "square", WINTER ? 0.03 : 0.045, i * 0.075));
    },
    jingle,
    gift,
    // Mở quà dưới cây thông: giấy sột soạt, nắp bật, rồi hai tiếng chuông ngân dài.
    treeGift() {
      gift();
      tone(300, 0.1, "triangle", 0.05, 0, 620);
      [[784, 0.35], [1046, 1.05]].forEach(([f, at]) => {
        [[1, 0.045, 2.2], [2, 0.014, 1.3], [2.76, 0.008, 0.7]].forEach(([mult, gain, dur]) => tone(f * mult, dur, "sine", gain, at));
      });
    },
    // Sân tuyết: gió cuốn, tuyết lạo xạo khi lăn, quả cầu chạm đất, tiếng máy ảnh.
    gust() { noise((bus) => { brewNoiseBurst(bus, { dur: 2.2, freq: 420, sweep: 900, q: 0.8, gain: 0.05, attack: 0.9 }); }, 3200); tone(1568, 0.9, "sine", 0.014, 0.5); },
    snowCrunch() {
      const now = performance.now();
      if (!enabled || now - lastCrunchAt < 170) return;
      lastCrunchAt = now;
      noise((bus) => brewNoiseBurst(bus, { dur: 0.1, freq: 1700 + Math.random() * 900, sweep: 900, q: 0.9, gain: 0.022, attack: 0.012 }), 500);
    },
    snowThud() { noise((bus) => brewNoiseBurst(bus, { dur: 0.16, freq: 700, sweep: 300, q: 0.8, gain: 0.05, attack: 0.01 }), 600); tone(150, 0.12, "triangle", 0.05, 0, 80); },
    shutter() { noise((bus) => { brewNoiseBurst(bus, { dur: 0.04, freq: 3200, q: 0.9, gain: 0.05, attack: 0.004 }); brewNoiseBurst(bus, { at: 0.09, dur: 0.05, freq: 2200, q: 0.9, gain: 0.04, attack: 0.004 }); }, 500); },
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
    get sfxBus() { return sfxBus; },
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
  const layers = { leaves: true, crickets: true, frogs: true, cat: true, pines: false, hush: false };
  let windNodes = null;
  let noiseBuf = null;
  const timers = { crickets: null, frogs: null, cat: null };

  const indoors = () => currentScene === "room_home";
  const windScale = () => (indoors() ? 0.3 : 1.0);
  const hearthScale = () => (indoors() ? 2.5 : 1.0);
  const bellScale = () => (indoors() ? 0.5 : 1.0);
  const WIND_LEVEL = 0.07;
  // SFX owns the buses; the ambience must go through its sfxBus to duck under bar records.
  const out = (ac) => SFX.sfxBus || ac.destination;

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
      master.connect(out(ac));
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

  const winter = {
    start: startWind,
    stop: stopWind,
    refresh: updateWindVolume,
    play: { crickets: playBells, frogs: playHearth, cat: playChurchBell },
    gaps: { crickets: [3000, 6500], frogs: [500, 1900], cat: [9000, 17000] }
  };
  const VOICES = WINTER ? winter : greenAmbience({ getCtx: () => SFX.getCtx(), out, indoors });
  const NOISE = makeNoiseLayers({ getCtx: () => SFX.getCtx(), out, indoors });
  const steady = (name) => NOISE_LAYERS.includes(name);
  const PLAY = VOICES.play;
  const GAPS = VOICES.gaps;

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
      if (layers.leaves) VOICES.start();
      // Mỗi lớp dựng ở một nhịp riêng để khung hình không khựng
      NOISE_LAYERS.forEach((name, i) => { if (layers[name]) setTimeout(() => { if (running && layers[name]) NOISE.start(name); }, 120 * (i + 1)); });
      for (const name of Object.keys(PLAY)) {
        if (layers[name]) scheduleLayer(name, ...GAPS[name], PLAY[name]);
      }
    },
    stop() {
      running = false;
      clearAllTimers();
      NOISE_LAYERS.forEach((name) => NOISE.stop(name));
      VOICES.stop();
    },
    updateSceneMood() {
      if (!running) return;
      VOICES.refresh();
      NOISE.refresh();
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
        } else if (steady(name)) {
          NOISE.start(name);
        } else if (name === "leaves") {
          VOICES.start();
        } else {
          scheduleLayer(name, ...GAPS[name], PLAY[name]);
        }
        PLAY[name]?.();
      } else if (steady(name)) {
        NOISE.stop(name);
      } else if (name === "leaves") {
        VOICES.stop();
      } else {
        clearTimeout(timers[name]);
        timers[name] = null;
      }
      return { active: layers[name], wokeMaster };
    }
  };
})();
