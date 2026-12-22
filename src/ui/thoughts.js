import { NIGHT_THOUGHTS, THOUGHT_GROUPS, THOUGHTS_COPY, MEMORY_COPY } from "../data/content.js";
import { nightJazz } from "../data/night-jazz.js";
import { REDUCED_MOTION } from "../data/world.js";
import { emitGardenEvent } from "../core/hooks.js";
import { SFX } from "../core/audio.js";
import { BGM } from "../core/bgm.js";
import { playRecord } from "../core/chiptune.js";
import { drawThoughtRoom } from "../render/thoughts.js";
import { openMemoryRoom } from "./memory-room.js";

// Sáu chỗ trôi trong cảnh 240 × 200. Đọc xong một suy nghĩ thì suy nghĩ kế tiếp trôi vào chỗ đó.
const PLACES = [[6, 8], [126, 16], [2, 48], [130, 56], [8, 88], [122, 96]];
const SIZE = [108, 30];

export function openThoughtRoom() {
  const queue = NIGHT_THOUGHTS.map((thought, index) => ({ ...thought, index }));
  const motes = [];
  let read = 0;
  let stopJazz = null;
  let closed = false;

  function music() {
    stopJazz?.();
    stopJazz = null;
    const ctx = SFX.enabled ? SFX.getCtx() : null;
    if (!ctx) return;
    BGM.hold("thoughts");
    SFX.setMusicFocus(true);
    stopJazz = playRecord(ctx, nightJazz, SFX.musicBus || ctx.destination);
  }

  const room = openMemoryRoom({
    kind: "thoughts", title: THOUGHTS_COPY.title, width: 240, height: 200, scale: 2, label: THOUGHTS_COPY.sceneLabel,
    draw: (g, time) => drawThoughtRoom(g, time, motes),
    onSound: music,
    onClose() {
      closed = true;
      stopJazz?.();
      SFX.setMusicFocus(false);
      BGM.release("thoughts");
    }
  });
  if (!room) return;
  music();

  function drift(place) {
    const thought = queue.shift();
    if (!thought) return;
    const [x, y] = PLACES[place];
    const group = THOUGHT_GROUPS[thought.group];
    const button = room.spot(x, y, ...SIZE, `${group.icon} ${group.name}`, () => readThought(button, thought, place), "thought");
    button.style.setProperty("--drift", `${-(place * 1.7)}s`);
  }

  function readThought(button, thought, place) {
    if (button.disabled) return;
    button.disabled = true;
    button.classList.add("fading");
    read += 1;
    SFX.wish();
    const [x, y] = PLACES[place];
    if (!REDUCED_MOTION) {
      const born = performance.now() / 1000;
      for (let i = 0; i < 26; i++) motes.push({ x: x + Math.random() * SIZE[0], y: y + Math.random() * SIZE[1], vx: Math.random() * 8 - 4, vy: -4 - Math.random() * 12, born, life: 1.4 + Math.random() * 1.8 });
    }
    emitGardenEvent("garden:night-thoughts", { count: read });
    const group = THOUGHT_GROUPS[thought.group];
    const last = read === NIGHT_THOUGHTS.length;
    room.screen(`${group.icon} ${group.name}`, thought.draft ? MEMORY_COPY.draftThought : thought.text, last ? [[THOUGHTS_COPY.endBtn, ending]] : []);
    setTimeout(() => {
      if (closed) return; // khung hộp thoại này dùng chung, đừng thả suy nghĩ vào hộp khác
      button.remove();
      drift(place);
    }, REDUCED_MOTION ? 200 : 1800);
  }

  function ending() {
    room.screen(THOUGHTS_COPY.endTitle, THOUGHTS_COPY.endText, [[THOUGHTS_COPY.leaveBtn, room.close]]);
  }

  PLACES.forEach((_, place) => drift(place));
  room.screen(THOUGHTS_COPY.introTitle, THOUGHTS_COPY.introText);
}
