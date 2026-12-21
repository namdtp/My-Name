import { SFX } from "./audio.js";
import { renderRecord } from "./chiptune.js";
import * as christmas from "../data/christmas.js";

// Background Christmas playlist. Silent until start() (called when the user turns sound on).
// Other audio sources (bar record player) call hold(reason)/release(reason) so tracks never overlap.
const BGM_LEVEL = 0.4;
const playlist = () => {
  const list = christmas.christmasPlaylist ?? christmas.christmasRecords ?? [];
  return list.filter((song) => song && Array.isArray(song.bars));
};

export const BGM = (() => {
  let wanted = false;
  const holds = new Set();
  let index = 0;
  let current = null; // { source, gain }
  const cache = new WeakMap();

  function bufferFor(ac, song) {
    let buf = cache.get(song);
    if (!buf) {
      buf = renderRecord(ac, song);
      cache.set(song, buf);
    }
    return buf;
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
      const source = ac.createBufferSource();
      source.buffer = bufferFor(ac, list[index]);
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.linearRampToValueAtTime(BGM_LEVEL, ac.currentTime + 1.5);
      source.connect(gain).connect(ac.destination);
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
