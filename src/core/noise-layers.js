// Các lớp tiếng nền đều đều (white noise), dựng sẵn thành vòng lặp liền mạch.
// Bản mẫu được đưa về cùng độ to, nên chỉ cần chỉnh LEVEL.
const RATE = 22050, SECONDS = 7, SIZE = RATE * SECONDS;
const LEVEL = { pines: 0.0085, hush: 0.011 };
const INDOORS = { pines: 0.45, hush: 1 };

// Tiếng ồn liên tục: chạy dư một đoạn rồi hòa đuôi vào đầu
function steady(data, next) {
  const fade = RATE;
  const head = Array.from({ length: fade }, next);
  for (let i = 0; i < SIZE; i++) {
    const v = next(), k = (SIZE - i) / fade;
    data[i] += k >= 1 ? v : v * Math.sqrt(k) + head[fade - (SIZE - i)] * Math.sqrt(1 - k);
  }
}
const lowpass = (a) => { let y = 0; return (x) => (y += a * (x - y)); };
const white = () => Math.random() * 2 - 1;

const BUILD = {
  // Gió qua hàng cây: ồn trầm, phập phồng theo hai nhịp chậm
  pines(data) {
    const a = lowpass(0.09), b = lowpass(0.2);
    steady(data, () => b(a(white())));
    for (let i = 0; i < SIZE; i++) { const x = 2 * Math.PI * i / SIZE; data[i] *= 0.6 + 0.28 * Math.sin(x) + 0.12 * Math.sin(3 * x + 1); }
  },
  // Tiếng ù êm: ồn nâu, dễ nghe lâu
  hush(data) {
    const lp = lowpass(0.02);
    steady(data, () => lp(white()));
  }
};

export const NOISE_LAYERS = Object.keys(LEVEL);

export function makeNoiseLayers({ getCtx, out, indoors }) {
  const buffers = {}, playing = {};
  const level = (name) => LEVEL[name] * (indoors() ? INDOORS[name] : 1);

  function buffer(ac, name) {
    if (buffers[name]) return buffers[name];
    const buf = ac.createBuffer(1, SIZE, RATE), data = buf.getChannelData(0);
    BUILD[name](data);
    let sum = 0;
    for (const v of data) sum += v * v;
    const scale = 1 / Math.sqrt(sum / SIZE || 1);
    for (let i = 0; i < SIZE; i++) data[i] *= scale;
    return (buffers[name] = buf);
  }

  return {
    start(name) {
      const ac = getCtx();
      if (!ac || playing[name]) return;
      try {
        const source = ac.createBufferSource(), gain = ac.createGain();
        source.buffer = buffer(ac, name);
        source.loop = true;
        gain.gain.setValueAtTime(0, ac.currentTime);
        gain.gain.setTargetAtTime(level(name), ac.currentTime, 0.6);
        source.connect(gain).connect(out(ac));
        source.start(0, Math.random() * SECONDS);
        playing[name] = { source, gain };
      } catch (_) {}
    },
    stop(name) {
      const nodes = playing[name];
      delete playing[name];
      try {
        const now = getCtx().currentTime;
        nodes.gain.gain.cancelScheduledValues(now);
        nodes.gain.gain.setTargetAtTime(0, now, 0.15);
        nodes.source.stop(now + 1);
      } catch (_) {}
    },
    refresh() {
      for (const name of Object.keys(playing)) {
        try { playing[name].gain.gain.setTargetAtTime(level(name), getCtx().currentTime, 0.4); } catch (_) {}
      }
    }
  };
}
