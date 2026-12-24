import { SFX } from "./audio.js";
import { BGM } from "./bgm.js";
import { renderRecord, renderRecordSoftly } from "./chiptune.js";
import { christmasRecords } from "../data/christmas.js";
import { WINTER } from "../data/season.js";

// Nhạc đi theo chuyến bay của ông già Noel: câu đầu Jingle Bells kèm lục lạc, to dần khi xe tới gần
// và nhỏ dần khi bay xa.
const PEAK = 7;
const BARS = 4; // một câu nhạc khoảng 8,6 giây, lặp lại cho tới khi xe bay khuất

/** Độ to: cả màn (all, 0–1) nổi lên rồi lịm dần, trong mỗi lượt (p, 0–1) lại to nhất lúc xe ở giữa khung. */
export function loudness(all, p) {
  const swell = (x) => Math.sin(Math.PI * Math.min(1, Math.max(0, x)));
  return Math.min(1, swell(all) * 1.25) ** 1.4 * (0.5 + 0.5 * swell(p));
}

let buffer = null;
const excerpt = () => {
  const song = christmasRecords.find(({ title }) => title === "Jingle Bells");
  return { ...song, bars: song.bars.slice(0, BARS) };
};
function addBells(tune, { beats }) {
  // Lục lạc lắc theo từng nửa phách, rung thẳng vào bản nhạc cho đúng nhịp
  const data = tune.getChannelData(0), rate = tune.sampleRate, shakes = BARS * beats * 2;
  for (let n = 0; n < shakes; n++) {
    const from = Math.floor(n * data.length / shakes), level = n % 2 ? 0.0022 : 0.0042;
    for (let i = 0; i < rate * 0.16 && from + i < data.length; i++) {
      const t = i / rate, ring = Math.min(1, i / 60) * Math.exp(-t * 26);
      data[from + i] += level * ring * (Math.sin(t * 19500) + 0.7 * Math.sin(t * 29300 + n) + 0.5 * Math.sin(t * 41200));
    }
  }
  return tune;
}
const tune = (ac) => (buffer ??= addBells(renderRecord(ac, excerpt()), excerpt()));

export const SANTA_MUSIC = (() => {
  let nodes = null;
  let live = false;
  let watch = 0;
  const allowed = () => WINTER && SFX.running && !SFX.mutedByUser; // luật riêng, xem ownRule trong audio.js

  function setLive(next) {
    clearTimeout(watch);
    if (live === next) return;
    live = next;
    // Nhạc nền nhường chỗ trong lúc xe bay
    if (live) BGM.hold("santa"); else BGM.release("santa");
  }

  return {
    get playing() { return live && SFX.running; },
    /** Soạn trước lúc chờ, để khung hình đầu của chuyến bay không bị khựng. */
    prepare() {
      if (!allowed()) return;
      const ac = SFX.getCtx();
      if (ac && !buffer) renderRecordSoftly(ac, excerpt()).then((done) => { buffer ??= addBells(done, excerpt()); }, () => {});
    },
    start() {
      this.stop();
      if (!allowed()) return;
      const ac = SFX.getCtx();
      if (!ac) return;
      try {
        const source = ac.createBufferSource(), far = ac.createBiquadFilter(), gain = ac.createGain();
        const pan = ac.createStereoPanner?.() ?? null;
        source.buffer = tune(ac);
        source.loop = true;
        far.type = "lowpass";
        gain.gain.value = 0;
        source.connect(far).connect(gain);
        (pan ? gain.connect(pan) : gain).connect(SFX.musicBus || ac.destination);
        source.start();
        nodes = { source, far, gain, pan };
      } catch (_) { nodes = null; }
    },
    /** Gọi ở mỗi khung hình. Ngừng gọi (mở hộp thoại, ẩn tab) thì tiếng tự lịm đi. */
    follow({ all, p, dir }) {
      if (!nodes) return;
      const now = SFX.getCtx().currentTime, near = loudness(all, p), { gain, far, pan } = nodes;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(PEAK * near, now, 0.06);
      gain.gain.setTargetAtTime(0, now + 0.35, 0.12);
      far.frequency.setTargetAtTime(700 + 8300 * near, now, 0.06);
      pan?.pan.setTargetAtTime(dir * (Math.max(0, p) * 2 - 1) * 0.75, now, 0.06);
      setLive(true);
      watch = setTimeout(() => setLive(false), 600);
    },
    stop() {
      setLive(false);
      if (!nodes) return;
      const { source, gain } = nodes;
      nodes = null;
      try {
        const now = SFX.getCtx().currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0, now, 0.08);
        source.stop(now + 0.5);
      } catch (_) {}
    }
  };
})();
