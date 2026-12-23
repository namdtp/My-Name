import { SFX } from "./audio.js";
import { renderRecordSoftly } from "./chiptune.js";
import * as christmas from "../data/christmas.js";
import { WINTER } from "../data/season.js";

// Background Christmas playlist. Silent until start() (called when the user turns sound on).
// Other audio sources (bar record player) call hold(reason)/release(reason) so tracks never overlap.
// Records are synthesised very quietly, so this gain lifts the playlist to about -34 LUFS:
// clearly above the winter ambience (about -41) and still gentle.
const BGM_LEVEL = 4.2;
const playlist = () => {
  if (!WINTER) return []; // Nhạc nền Noel chỉ có trong mùa đông.
  const list = christmas.christmasPlaylist ?? christmas.christmasRecords ?? [];
  return list.filter((song) => song && Array.isArray(song.bars));
};

export const BGM = (() => {
  let wanted = false;
  const holds = new Set();
  let index = 0;
  let current = null; // { source, gain }
  const cache = new WeakMap();

  let rendering = false;

  // Dựng bản nhạc ở nền rồi mới phát. Trả null khi chưa xong.
  function bufferFor(ac, song) {
    if (cache.has(song)) return cache.get(song);
    if (!rendering) {
      rendering = true;
      renderRecordSoftly(ac, song).then((buf) => cache.set(song, buf), () => {}).finally(() => {
        rendering = false;
        if (cache.has(song)) playNext();
      });
    }
    return null;
  }

  function halt() {
    if (!current) return;
    const { source, gain } = current;
    current = null;
    source.onended = null;
    try {
      const ac = SFX.getCtx();
      if (ac) gain.gain.setTargetAtTime(0, ac.currentTime, 0.05);
      source.stop((ac ? ac.currentTime : 0) + 0.25);
    } catch (_) {
      try { source.stop(); } catch (_) {}
    }
  }

  function playNext() {
    if (!wanted || holds.size || current || !SFX.enabled) return;
    const list = playlist();
    if (!list.length) return;
    const ac = SFX.getCtx();
    if (!ac) return;
    try {
      index %= list.length;
      const buffer = bufferFor(ac, list[index]);
      if (!buffer) return;
      const source = ac.createBufferSource();
      source.buffer = buffer;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.linearRampToValueAtTime(BGM_LEVEL, ac.currentTime + 1.5);
      source.connect(gain).connect(SFX.musicBus || ac.destination); // through the limiter
      const entry = { source, gain };
      source.onended = () => {
        if (current !== entry) return;
        current = null;
        index += 1;
        playNext();
      };
      current = entry;
      source.start();
    } catch (_) {
      current = null;
    }
  }

  return {
    get playing() { return Boolean(current); },
    get held() { return holds.size > 0; },
    start() { wanted = true; playNext(); },
    stop() { wanted = false; halt(); },
    // Pause for another audio source; the current track restarts after the last release().
    hold(reason = "other") { holds.add(reason); halt(); },
    release(reason = "other") {
      if (!holds.delete(reason)) return;
      playNext();
    }
  };
})();
