import { frameLimiter } from "../core/frame-rate.js";
import {
  D,
  GARDEN_PLANTS as plants,
  GARDEN_SEEDS as seeds,
  GARDEN_DREAMS as dreams,
  GARDEN_DISCOVERIES as discoveries,
  GARDEN_COPY
} from "../data/content.js";
import { REDUCED_MOTION } from "../data/world.js";
import { loadGarden, saveGarden } from "../core/garden.js";
import { getVisitorName } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { drawBeds, drawGarden, scenery, beds } from "../render/garden.js";
import { seedCard } from "../render/garden-cards.js";
import { getTimeState } from "../render/sky.js";
import { toggleSound, setAmbientPopOpen } from "./sound-controls.js";
import { pngActions } from "./png.js";
import { camera, painter, stroll } from "./garden-games.js";

export const gardenRoom = document.getElementById("passion");
const header = gardenRoom.querySelector("header");
const sound = document.getElementById("passion-sound");
const exit = document.getElementById("passion-exit");
const plots = document.getElementById("plots");
const scene = plots.querySelector("canvas");
const panel = document.getElementById("garden-panel");
const heading = document.getElementById("garden-heading");
const text = document.getElementById("garden-text");
const tool = document.getElementById("garden-tool");
const buttons = document.getElementById("garden-buttons");

function button(label, action) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.onclick = action;
  return b;
}

export function openGarden(onLeave, nextId) {
  if (gardenRoom.open) return;
  setAmbientPopOpen(false);
  const name = getVisitorName();
  const data = loadGarden();
  const state = { water: -1, sown: false };
  const period = getTimeState().period;
  const base = scene.cloneNode();
  scenery(base.getContext("2d"), period);
  const g = scene.getContext("2d");
  const layer = scene.cloneNode();
  const layerCtx = layer.getContext("2d");
  let bedsDirty = true;
  const shouldDraw = frameLimiter(24);
  let frame, viewfinder, timer, wateringAt, selected, swipe;
  let stored = true;
  let melody;
  let pending;
  const ui = { screen, tool, scene, exportImage, name, data, save, back: home };

  function save() {
    bedsDirty = true;
    stored = saveGarden();
  }

  function draw(now) {
    if (!gardenRoom.open) return;
    frame = requestAnimationFrame(draw);
    if ((plots.hidden && !viewfinder) || !shouldDraw(now)) return;
    if (state.water >= 0) state.growth = Math.min(1, Math.max(0, (now - wateringAt) / 850));
    state.now = now;
    // Rebuild the six beds only when the garden changes or a plant is growing.
    if (bedsDirty || state.water >= 0) {
      drawBeds(layerCtx, base, data, state);
      bedsDirty = false;
    }
    drawGarden(g, layer, state, REDUCED_MOTION ? 0 : now / 1000, period === "night");
    viewfinder?.();
  }

  function screen(title, message, options, showScene = true) {
    bedsDirty = true;
    viewfinder = null;
    plots.hidden = !showScene;
    plots.inert = state.water >= 0;
    heading.textContent = title;
    text.textContent = message;
    tool.replaceChildren();
    buttons.replaceChildren(...options.map(([label, action]) => button(label, action)));
    panel.scrollTop = 0;
    try { panel.focus({ preventScroll: true }); } catch {}
    for (const el of plots.querySelectorAll("[data-bed]")) {
      const i = Number(el.dataset.bed);
      el.classList.toggle("chosen", i === selected);
      el.classList.toggle("watered", i === 5 ? Boolean(data.seed) : data.watered.includes(i));
    }
    return buttons;
  }

  function home() {
    state.pet = state.hand = state.bee = 0;
    selected = undefined;
    state.sown = false;
    pending = null;
    const options = [[data.seed ? "🌸 Thẻ của sốp" : "🌱 Gieo hạt", personal], ["📖 Nhật ký", journal]];
    if (nextId) options.push(["Đi tới " + D[nextId].name + " →", () => leave(true)]);
    else options.push(["Ra vườn", () => leave()]);
    const greeting = data.seed ? GARDEN_COPY.greetingBloom : GARDEN_COPY.greetingEmpty;
    screen("🌿 Nam · Đã tưới " + data.watered.length + "/5 cây",
      stored ? greeting : GARDEN_COPY.storageBlocked, options);
  }

  function journal() {
    screen(GARDEN_COPY.journalTitle, GARDEN_COPY.journalPrompt, [
      ...plants.map((p, i) => [(data.watered.includes(i) ? "✓ " : "") + p.name, () => visit(i)]),
      ["Trở lại", home]
    ]);
  }

  function water(i, done) {
    if (state.water >= 0) return;
    SFX.pour();
    state.water = i;
    state.growingSeed = pending?.type;
    wateringAt = performance.now();
    if (!REDUCED_MOTION) screen(GARDEN_COPY.wateringTitle, GARDEN_COPY.wateringText, []);
    timer = setTimeout(() => {
      state.water = -1;
      if (i < 5 && !data.watered.includes(i)) data.watered.push(i);
      if (i === 5) {
        state.sown = false;
        data.seed = pending;
      }
      save();
      SFX.wish();
      done();
    }, REDUCED_MOTION ? 0 : 850);
  }

  function visit(i) {
    selected = i;
    state.sown = false;
    if (i === 5) return personal();
    const p = plants[i];
    const wet = data.watered.includes(i);
    const actions = [
      () => { viewfinder = camera(ui); },
      () => painter(ui),
      () => stroll(ui),
      () => {
        data.straight = true;
        save();
        SFX.pick();
        visit(i);
      },
      blossom
    ];
    const finished = i === 3 && data.straight;
    screen(p.title, finished ? p.ending : wet ? p.story : p.intro, [
      !wet || finished ? ["💧 Tưới cây", () => water(i, () => visit(i))] : [p.action, actions[i]],
      ["Trở lại", home]
    ]);
  }

  function blossom() {
    screen(GARDEN_COPY.blossomTitle, GARDEN_COPY.blossomPrompt, [
      ...dreams.map(([title, story], i) => [(data.buds.includes(i) ? "✿ " : "❀ ") + title, () => {
        if (!data.buds.includes(i)) data.buds.push(i);
        save();
        SFX.page();
        screen(title, story, [["Xem nụ khác", blossom], ["Trở lại", home]]);
      }]), ["Trở lại", home]
    ]);
  }

  function personal() {
    selected = 5;
    if (data.seed) return card();
    const grid = screen(GARDEN_COPY.seedPromptTitle, GARDEN_COPY.seedPromptText, [
      ...seeds.map(([label], i) => [label, () => compose(i)]), ["Trở lại", home]
    ]);
    seeds.forEach(([, color], i) => {
      grid.children[i].classList.add("seed-choice");
      grid.children[i].style.setProperty("--petal", color);
    });
  }

  function compose(type) {
    screen(seeds[type][0], GARDEN_COPY.seedComposeHint, [
      ["🌱 Gieo hạt", () => {
        const wish = input.value.trim().replace(/\s+/g, " ");
        if (!wish) {
          text.textContent = GARDEN_COPY.seedEmptyError;
          try { input.focus(); } catch {}
          return;
        }
        pending = { type, name, date: new Date().toLocaleDateString("vi-VN"), wish };
        state.sown = true;
        SFX.plop();
        screen(GARDEN_COPY.seedSownTitle, `${GARDEN_COPY.seedSownHint} “${wish}”`, [
          ["💧 Tưới nước", () => water(5, harvest)],
          ["Hủy", home]
        ]);
      }], ["Chọn lại", personal]
    ], false);
    const input = document.createElement("textarea");
    input.maxLength = 80;
    input.rows = 3;
    input.placeholder = GARDEN_COPY.seedPlaceholder;
    input.setAttribute("aria-label", "Điều muốn làm");
    tool.append(input);
  }

  function harvest() {
    screen("Mầm của " + name, seeds[data.seed.type][2] + (stored ? "" : " " + GARDEN_COPY.storageBlocked), [
      ["Nhận thẻ", card], ["Trở lại", home]
    ]);
  }

  function card() {
    const image = seedCard(data.seed);
    image.setAttribute("aria-label", seeds[data.seed.type][0] + " · " + data.seed.wish);
    exportImage(image, "hat-giong", "Thẻ của sốp", "Trở lại", home, GARDEN_COPY.seedShareNotice);
    buttons.append(button("Xóa hạt", () => {
      screen("Xóa hạt giống?", "Thẻ và lời nhắn trong trình duyệt này sẽ bị xóa. Ảnh đã tải về vẫn còn.", [
        ["Giữ lại", card], ["Xác nhận xóa", () => {
          const previous = data.seed;
          data.seed = null;
          save();
          if (!stored) {
            data.seed = previous;
            return screen("Chưa xóa được", "Trình duyệt đang chặn thay đổi dữ liệu.", [["Trở lại", home]]);
          }
          home();
        }]
      ], false);
    }));
  }

  function exportImage(image, filename, title, again, retry, noteText = "") {
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const actions = pngActions(image, status, filename + ".png");
    const options = [["Lưu PNG", actions.download], ["Chia sẻ", actions.share], [again, retry]];
    if (retry !== home) options.push(["Về luống cây", home]);
    screen(title, noteText, options, false);
    image.className = "garden-print";
    tool.append(image, status);
  }

  function discover(title, message, effect) {
    selected = undefined;
    state.sown = false;
    if (effect && effect !== "tree") state[effect] = REDUCED_MOTION ? Infinity : performance.now() + 3200;
    if (effect === "pet") SFX.meow();
    else if (effect === "tree") SFX.bird();
    else SFX.page();
    screen(title, message, [["Trở lại", home]]);
  }

  function hotspot(x, y, w, h, label, action) {
    const b = button("", action);
    b.setAttribute("aria-label", label);
    b.style.cssText = "left:" + x / 2.4 + "%;top:" + y / 1.84 + "%;width:" + w / 2.4 + "%;height:" + h / 1.84 + "%";
    plots.append(b);
    return b;
  }

  beds.forEach(([x, y], i) => {
    const label = plants[i]?.name || GARDEN_COPY.personalBedLabel;
    const b = hotspot(x - 36, y - 37, 72, 58, label, () => visit(i));
    b.dataset.bed = i;
    const tag = document.createElement("span");
    tag.textContent = label;
    b.append(tag);
  });
  hotspot(0, 0, 30, 38, "Cây lớn", () => discover(
    discoveries.tree.title,
    period === "night" ? discoveries.tree.night : discoveries.tree.day,
    "tree"
  ));
  hotspot(22, 38, 31, 21, "Nấm", () => discover(discoveries.mushroom.title, discoveries.mushroom.text));
  hotspot(54, 9, 42, 48, "Nhà kính", () => visit(1));
  hotspot(96, 0, 28, 50, "Ong", () => discover(discoveries.bee.title, discoveries.bee.text, "bee"));
  hotspot(124, 17, 30, 41, "Nam", journal);
  hotspot(154, 32, 29, 26, discoveries.cat.title, () => discover(discoveries.cat.title, discoveries.cat.text, "pet"));
  hotspot(172, 0, 36, 32, "Bươm bướm", () => discover(discoveries.butterfly.title, discoveries.butterfly.text, "hand"));
  hotspot(183, 33, 30, 26, "Bình tưới", () => {
    const i = data.watered.length === 5 ? 0 : plants.findIndex((_, j) => !data.watered.includes(j));
    if (state.sown) return water(5, harvest);
    selected = selected < 5 ? selected : i;
    water(selected, () => visit(selected));
  });

  // Quiet pentatonic phrases with silence between them.
  function syncMelody() {
    clearInterval(melody);
    if (!SFX.enabled) return;
    const notes = [392, 493.88, 587.33, 0, 659.25, 587.33, 0, 0, 329.63, 392, 493.88, 0, 440, 392, 0, 0];
    let beat = 0;
    melody = setInterval(() => {
      if (document.hidden) return;
      const pitch = notes[beat++ % notes.length];
      if (pitch) SFX.gardenNote(pitch);
    }, 850);
  }

  function syncSound() {
    syncMelody();
    sound.textContent = SFX.enabled ? "🔊" : "🔇";
    sound.setAttribute("aria-pressed", String(SFX.enabled));
  }

  function leave(walk = false) {
    if (!gardenRoom.open) return;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    clearInterval(melody);
    gardenRoom.close();
    plots.replaceChildren(scene);
    tool.replaceChildren();
    buttons.replaceChildren();
    header.onpointerdown = header.onpointerup = gardenRoom.oncancel = gardenRoom.onclick = sound.onclick = exit.onclick = null;
    SFX.close();
    onLeave();
    if (walk) gardenRoom.dispatchEvent(new CustomEvent("garden:next", { detail: nextId }));
  }

  exit.onclick = () => leave();
  sound.onclick = () => { toggleSound(false); syncSound(); };
  header.onpointerdown = e => {
    swipe = undefined;
    if (e.target.closest("button")) return;
    swipe = e.clientY;
    try { header.setPointerCapture(e.pointerId); } catch {}
  };
  header.onpointerup = e => {
    if (swipe !== undefined && e.clientY - swipe > 65) leave();
    swipe = undefined;
  };
  gardenRoom.oncancel = e => { e.preventDefault(); leave(); };
  gardenRoom.onclick = e => {
    if (e.target !== gardenRoom) return;
    const box = gardenRoom.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) leave();
  };

  syncSound();
  gardenRoom.showModal();
  home();
  draw(performance.now());
}
