// Âm thanh nền mùa thường: lá xào xạc, dế, ếch, mèo (100% Web Audio). Tên lớp dùng chung với mùa đông.
export function greenAmbience({ getCtx, out, indoors }) {
  let leafNodes = null;
  const sceneScale = () => (indoors() ? 0.58 : 1.0);

  function startLeaves() {
    if (leafNodes) return;
    const ac = getCtx();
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
      master.connect(out(ac));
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
      const ac = getCtx();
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
    const ac = getCtx();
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
        g.connect(out(ac));
        osc.start(t0);
        osc.stop(t0 + 0.08);
      }
    } catch (_) {}
  }

  function playFrog() {
    const ac = getCtx();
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
        g.connect(out(ac));
        osc.start(t0);
        vib.start(t0);
        osc.stop(t0 + 0.22);
        vib.stop(t0 + 0.22);
      }
    } catch (_) {}
  }

  function playCat() {
    const ac = getCtx();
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
      g.connect(out(ac));
      osc.start(t0);
      osc.stop(t0 + 0.44);
    } catch (_) {}
  }

  function updateLeafVolume() {
    if (!leafNodes) return;
    try {
      const ac = getCtx();
      if (ac) {
        leafNodes.master.gain.setTargetAtTime(0.032 * sceneScale(), ac.currentTime, 0.25);
      }
    } catch (_) {}
  }

  return {
    start: startLeaves,
    stop: stopLeaves,
    refresh: updateLeafVolume,
    play: { crickets: playCricket, frogs: playFrog, cat: playCat },
    gaps: { crickets: [1800, 4600], frogs: [3800, 8200], cat: [7200, 14500] }
  };
}
