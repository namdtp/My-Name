import { emitGardenEvent } from "../core/hooks.js";
import { keepPrivate } from "../core/journey.js";
import { animateView } from "../core/frame-rate.js";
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
import { toggleSound, setAmbientPopOpen, syncAudioUi } from "./sound-controls.js";
import { bindSheetSwipe } from "./overlays.js";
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
  let viewfinder, timer, wateringAt, selected, unbindSwipe;
  let stored = true;
  let melody;
  let pending;
  const ui = { screen, tool, scene, exportImage, name, data, save, back: home };

  function save() {
    bedsDirty = true;
    stored = saveGarden();
  }

  function draw(now) {
    if (REDUCED_MOTION && !bedsDirty && state.water < 0 && !viewfinder) return;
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
    const options = [[data.seed ? GARDEN_COPY.cardBtn : GARDEN_COPY.sowBtn, personal], [GARDEN_COPY.journalBtn, journal]];
    if (nextId) options.push([GARDEN_COPY.nextStopBtn(D[nextId].name), () => leave(true)]);
    else options.push([GARDEN_COPY.backMapBtn, () => leave()]);
    const greeting = data.seed ? GARDEN_COPY.greetingBloom : GARDEN_COPY.greetingEmpty;
    screen(GARDEN_COPY.homeTitle(data.watered.length),
      stored ? greeting : GARDEN_COPY.storageBlocked, options);
  }

  function journal() {
    screen(GARDEN_COPY.journalTitle, GARDEN_COPY.journalPrompt, [
      ...plants.map((p, i) => [(data.watered.includes(i) ? "✓ " : "") + p.name, () => visit(i)]),
      [GARDEN_COPY.backBtn, home]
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
      if (i < 5) emitGardenEvent("garden:garden-water", { plant: i });
      if (i < 5 && !data.watered.includes(i)) data.watered.push(i);
      if (i === 5) {
        state.sown = false;
        data.seed = pending;
        emitGardenEvent("garden:seed-sown", { seedType: pending.type, seedName: seeds[pending.type][0] });
        keepPrivate("wish", pending.wish);
      }
      save();
      SFX.wish();
      done();
    }, REDUCED_MOTION ? 0 : 850);
  }

  // Nút chụp lại cũng phải đi qua đây, nếu không khung ngắm sẽ đứng im.
  function openCamera() {
    viewfinder = camera(ui, openCamera);
  }

  function visit(i) {
    if (i < 5 && selected !== i) emitGardenEvent("garden:garden-plant", { plant: i });
    selected = i;
    state.sown = false;
    if (i === 5) return personal();
    const p = plants[i];
    const wet = data.watered.includes(i);
    const actions = [
      openCamera,
      () => painter(ui),
      () => stroll(ui),
      () => {
        data.straight = true;
        emitGardenEvent("garden:garden-tidy");
        save();
        SFX.pick();
        visit(i);
      },
      blossom
    ];
    const finished = i === 3 && data.straight;
    screen(p.title, finished ? p.ending : wet ? p.story : p.intro, [
      !wet || finished ? [GARDEN_COPY.waterBtn, () => water(i, () => visit(i))] : [p.action, actions[i]],
      [GARDEN_COPY.backBtn, home]
    ]);
  }

  function blossom() {
    screen(GARDEN_COPY.blossomTitle, GARDEN_COPY.blossomPrompt, [
      ...dreams.map(([title, story], i) => [(data.buds.includes(i) ? "✿ " : "❀ ") + title, () => {
        if (!data.buds.includes(i)) data.buds.push(i);
        emitGardenEvent("garden:garden-bud", { bud: i });
        save();
        SFX.page();
        screen(title, story, [[GARDEN_COPY.otherBudBtn, blossom], [GARDEN_COPY.backBtn, home]]);
      }]), [GARDEN_COPY.backBtn, home]
    ]);
  }

  function personal() {
    selected = 5;
    if (data.seed) return card();
    const grid = screen(GARDEN_COPY.seedPromptTitle, GARDEN_COPY.seedPromptText, [
      ...seeds.map(([label], i) => [label, () => compose(i)]), [GARDEN_COPY.backBtn, home]
    ]);
    seeds.forEach(([, color], i) => {
      grid.children[i].classList.add("seed-choice");
      grid.children[i].style.setProperty("--petal", color);
    });
  }

  function compose(type) {
    screen(seeds[type][0], GARDEN_COPY.seedComposeHint, [
      [GARDEN_COPY.sowBtn, () => {
        const wish = input.value.trim().replace(/\s+/g, " ");
        if (!wish) {
          text.textContent = GARDEN_COPY.seedEmptyError;
          try { input.focus(); } catch {}
          return;
        }
        pending = { type, name, date: new Date().toLocaleDateString("vi-VN"), wish };
        state.sown = true;
        SFX.plop();
        screen(GARDEN_COPY.sownTitle, wish, [[GARDEN_COPY.waterNowBtn, () => water(5, harvest)], [GARDEN_COPY.cancelBtn, home]]);
      }], [GARDEN_COPY.rechooseBtn, personal]
    ], false);
    const input = document.createElement("textarea");
    input.maxLength = 80;
    input.rows = 3;
    input.placeholder = GARDEN_COPY.seedPlaceholder;
    input.setAttribute("aria-label", GARDEN_COPY.seedInputAria);
    tool.append(input);
  }

  function harvest() {
    screen(GARDEN_COPY.sproutTitle(name), seeds[data.seed.type][2] + (stored ? "" : GARDEN_COPY.storageWarnInline), [
      [GARDEN_COPY.getCardBtn, card], [GARDEN_COPY.backBtn, home]
    ]);
  }

  function card() {
    const image = seedCard(data.seed);
    image.setAttribute("aria-label", seeds[data.seed.type][0] + " · " + data.seed.wish);
    exportImage(image, "hat-giong", GARDEN_COPY.cardTitle, GARDEN_COPY.backBtn, home);
    buttons.append(button(GARDEN_COPY.deleteSeedBtn, () => {
      screen(GARDEN_COPY.deleteConfirmTitle, GARDEN_COPY.deleteConfirmText, [
        [GARDEN_COPY.keepBtn, card], [GARDEN_COPY.confirmDeleteBtn, () => {
          const previous = data.seed;
          data.seed = null;
          keepPrivate("wish", "");
          save();
          if (!stored) {
            data.seed = previous;
            return screen(GARDEN_COPY.deleteFailTitle, GARDEN_COPY.deleteFailText, [[GARDEN_COPY.backBtn, home]]);
          }
          emitGardenEvent("garden:seed-removed");
          home();
        }]
      ], false);
    }));
  }

  function exportImage(image, filename, title, again, retry) {
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const actions = pngActions(image, status, filename + ".png");
    const options = [[GARDEN_COPY.savePngBtn, actions.download], [GARDEN_COPY.shareBtn, actions.share], [again, retry]];
    if (retry !== home) options.push([GARDEN_COPY.backBedsBtn, home]);
    screen(title, "", options, false);
    image.className = "garden-print";
    tool.append(image, status);
  }

  function discover(title, message, effect) {
    emitGardenEvent("garden:garden-find", { find: Object.keys(discoveries).find((key) => discoveries[key].title === title) });
    selected = undefined;
    state.sown = false;
    if (effect && effect !== "tree") state[effect] = REDUCED_MOTION ? Infinity : performance.now() + 3200;
    if (effect === "pet") SFX.meow();
    else if (effect === "tree") SFX.bird();
    else SFX.page();
    screen(title, message, [[GARDEN_COPY.backBtn, home]]);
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
    syncAudioUi();
  }

  function leave(walk = false) {
    if (!gardenRoom.open) return;
    unbindSwipe?.();
    unbindSwipe = null;
    stopDrawing();
    clearTimeout(timer);
    clearInterval(melody);
    gardenRoom.close();
    plots.replaceChildren(scene);
    tool.replaceChildren();
    buttons.replaceChildren();
    gardenRoom.oncancel = gardenRoom.onclick = sound.onclick = exit.onclick = null;
    SFX.close();
    onLeave();
    if (walk) gardenRoom.dispatchEvent(new CustomEvent("garden:next", { detail: nextId }));
  }

  exit.onclick = () => leave();
  sound.onclick = () => { toggleSound(false); syncMelody(); };
  unbindSwipe = bindSheetSwipe(gardenRoom, header, () => leave());
  gardenRoom.oncancel = e => { e.preventDefault(); leave(); };
  gardenRoom.onclick = e => {
    if (e.target !== gardenRoom) return;
    const box = gardenRoom.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) leave();
  };

  syncSound();
  gardenRoom.showModal();
  home();
  const stopDrawing = animateView(gardenRoom, plots, 24, draw, () => Boolean(viewfinder));
}
