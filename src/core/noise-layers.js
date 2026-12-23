// Các lớp tiếng nền đều đều (white noise), dựng sẵn thành vòng lặp liền mạch.
// Bản mẫu được đưa về cùng độ to, nên chỉ cần chỉnh LEVEL.
const RATE = 22050, SECONDS = 7, SIZE = RATE * SECONDS;
const LEVEL = { stream: 0.0075, pines: 0.0085, flakes: 0.0045, hush: 0.011 };
const INDOORS = { stream: 0, pines: 0.45, flakes: 0.35, hush: 1 };
const rand = (a, b) => a + Math.random() * (b - a);

// Hạt âm rải ngẫu nhiên; chỉ số quay vòng nên chỗ nối không nghe thấy
function scatter(data, count, len, sample) {
  for (let n = 0; n < count; n++) {
    const from = Math.floor(Math.random() * SIZE), size = Math.floor(rand(...len) * RATE), at = sample();
    for (let i = 0; i < size; i++) data[(from + i) % SIZE] += at(i / RATE, i / size);
  }
}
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
  // Suối: nền nước êm và rất nhiều bọt khí nhỏ
  stream(data) {
    const lp = lowpass(0.16);
    steady(data, () => lp(white()) * 0.16);
    scatter(data, 60 * SECONDS, [0.015, 0.07], () => {
      const f = rand(380, 1500), a = rand(0.02, 0.3) ** 1.3;
      return (t, k) => a * Math.sin(2 * Math.PI * f * t * (1 + k * 0.3)) * Math.min(1, k * 8) * (1 - k) ** 2;
    });
  },
  // Gió qua hàng cây: ồn trầm, phập phồng theo hai nhịp chậm
  pines(data) {
    const a = lowpass(0.09), b = lowpass(0.2);
    steady(data, () => b(a(white())));
    for (let i = 0; i < SIZE; i++) { const x = 2 * Math.PI * i / SIZE; data[i] *= 0.6 + 0.28 * Math.sin(x) + 0.12 * Math.sin(3 * x + 1); }
  },
  // Tuyết hoặc mưa: hạt li ti chạm xuống
  flakes(data) {
    const lp = lowpass(0.5);
    steady(data, () => lp(white()) * 0.05);
    scatter(data, 170 * SECONDS, [0.002, 0.008], () => { const a = rand(0.1, 0.75) ** 2, soft = lowpass(rand(0.25, 0.8)); return (_, k) => soft(white()) * a * (1 - k) ** 2; });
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
