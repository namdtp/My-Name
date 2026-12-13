import {
  D,
  christmasRecords,
  BAR_DRINKS as drinks,
  BAR_MOODS as moods,
  BAR_CONVERSATIONS as conversations,
  BAR_THOUGHTS as thoughts,
  BAR_KEEPSAKES as keepsakes,
  BAR_WISHES as wishes,
  BAR_WINDOW_QUOTES as windowQuotes,
  BAR_CLASSIC_RECORDS as records,
  BAR_OBJECTS as objects,
  BAR_RECEIPT_COPY,
  BAR_COPY
} from "../data/content.js";
import { playRecord } from "../core/chiptune.js";
import { SFX } from "../core/audio.js";
import { getVisitorName } from "../core/profile.js";
import { REDUCED_MOTION } from "../data/world.js";
import { drawBar, drawDrink } from "../render/bar.js";
import { getTimeState } from "../render/sky.js";
import { pngActions } from "./png.js";
import { makeReceipt } from "./receipt.js";
import { toggleSound, setAmbientPopOpen } from "./sound-controls.js";

export const barRoom = document.getElementById("room_shop");
const header = barRoom.querySelector("header");
const panel = document.getElementById("bar-panel");
const view = barRoom.querySelector(".bar-view");
const canvas = view.querySelector("canvas");
const g = canvas.getContext("2d");
const sound = document.getElementById("bar-sound");
const explore = document.getElementById("bar-explore");
const bill = document.getElementById("bar-bill");

export function openBar(onLeave, nextId) {
  if (barRoom.open) return;
  setAmbientPopOpen(false);
  const visitor = getVisitorName();
  const state = { seated: false, drink: null, fill: 0, pouring: false, playing: false, petting: false };
  let resume = welcome;
  let animation;
  let lastDraw = -Infinity;
  let stopMusic;
  let started;
  let receipt;
  let swipe;
  const wish = wishes[Math.floor(Math.random() * wishes.length)];
  const heard = new Set();

  function render(now) {
    if (!barRoom.open) return;
    animation = requestAnimationFrame(render);
    if (view.hidden || now - lastDraw < 1000 / 30) return;
    lastDraw = now;
    if (state.pouring) {
      state.fill = Math.min(1, (now - started) / 1800);
      if (state.fill >= 1) serve();
    }
    drawBar(g, { ...state, time: REDUCED_MOTION ? 0 : now / 1000 });
  }

  function stopRecord() {
    stopMusic?.();
    stopMusic = null;
    state.playing = false;
  }

  function updateSound() {
    sound.textContent = SFX.enabled ? "🔊" : "🔇";
    sound.setAttribute("aria-pressed", String(SFX.enabled));
  }

  function screen(title, message, options, tools = true) {
    state.petting = false;
    panel.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = title;
    const text = document.createElement("p");
    text.textContent = message;
    const grid = document.createElement("div");
    grid.className = "bar-options";
    for (const [label, action] of options) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.onclick = action;
      grid.append(button);
    }
    panel.append(heading, text, grid);
    panel.scrollTop = 0;
    explore.hidden = !tools;
    bill.hidden = !tools || !state.drink || state.pouring;
    barRoom.querySelector("footer").hidden = explore.hidden && bill.hidden;
    try { panel.focus({ preventScroll: true }); } catch {}
    return grid;
  }

  function welcome() {
    screen("Nam", BAR_COPY.welcome(visitor), [
      ["Ngồi xuống", sit]
    ]);
  }

  function sit() {
    state.seated = true;
    resume = sit;
    screen("Nam", BAR_COPY.sitPrompt, moods.map(([label, reply, suggestion]) =>
      [label, () => menu(reply, suggestion)]
    ));
  }

  function menu(reply, suggestion) {
    resume = () => menu(reply, suggestion);
    const grid = screen(BAR_COPY.menuTitle, reply, drinks.map(drink => [drink.name, () => mix(drink)]));
    grid.classList.add("bar-drinks-grid");
    for (const [i, button] of Array.from(grid.children).entries()) {
      const drink = drinks[i];
      button.classList.add("bar-drink-btn");
      button.textContent = "";

      const icon = document.createElement("canvas");
      icon.width = 44;
      icon.height = 48;
      icon.setAttribute("aria-hidden", "true");
      const context = icon.getContext("2d");
      context.translate(22, 43);
      drawDrink(context, drink);

      const meta = document.createElement("span");
      meta.className = "bar-drink-meta";
      const nameEl = document.createElement("span");
      nameEl.className = "bar-drink-name";
      nameEl.textContent = drink.name;
      const subtitle = document.createElement("small");
      subtitle.textContent = i === suggestion ? BAR_COPY.recommendedBadge : drink.title;
      meta.append(nameEl, subtitle);

      button.append(icon, meta);
      if (i === suggestion) button.classList.add("recommended");
    }
  }

  function mix(drink) {
    state.drink = drink;
    state.pouring = true;
    started = performance.now();
    SFX.pour();
    if (REDUCED_MOTION) return serve();
    screen(drink.name, drink.recipe, [["Nhận ly ngay", serve]], false);
  }

  function serve() {
    state.pouring = false;
    state.fill = 1;
    SFX.pianoArpeggio();
    const pool = [...drinks, ...conversations];
    const first = state.drink.surprise ? pool[Math.floor(Math.random() * pool.length)] : state.drink;
    tell(first);
  }

  function tell(topic) {
    resume = () => tell(topic);
    const label = state.drink.name + " · " + topic.title;
    screen(label, topic.story, topic.answers.map(([answer, reply]) => [answer, () => {
      heard.add(topic);
      SFX.page();
      resume = () => screen("Nam", reply, [["Kể thêm đi", topics]]);
      resume();
    }]));
  }

  function topics() {
    resume = topics;
    screen(BAR_COPY.topicsTitle, BAR_COPY.topicsPrompt, [state.drink, ...conversations].map(topic =>
      [(heard.has(topic) ? "✓ " : "") + topic.title, () => tell(topic)]
    ));
  }

  function showBill() {
    if (!receipt) receipt = makeReceipt(visitor, state.drink, wish);
    view.hidden = true;
    const back = () => {
      view.hidden = false;
      topics();
    };
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const actions = pngActions(receipt, status, BAR_RECEIPT_COPY.fileName);
    const options = [["Lưu PNG", actions.download], ["Chia sẻ", actions.share], ["Ngồi thêm", back]];
    if (nextId) options.push(["Đi tới " + D[nextId].name + " →", () => leave(true)]);
    const grid = screen("Hóa đơn của " + visitor, state.drink.name + " · Tổng cộng " + BAR_RECEIPT_COPY.price, options, false);
    receipt.setAttribute("aria-label", state.drink.note + " " + wish);
    receipt.className = "bar-receipt";
    grid.before(receipt);
    panel.append(status);
  }

  function showRecords(classic = false) {
    const shelf = classic ? records : christmasRecords;
    const titles = shelf.map(record => classic ? record[0] : record.title);
    const active = titles.indexOf(state.playing);
    const options = titles.map((title, i) => [
      (i === active ? "♫ " : "▶ ") + title, () => listen(shelf[i], classic)
    ]);
    options.push([classic ? "🎄 Giáng sinh 8-bit" : "💿 Đĩa khác", () => showRecords(!classic)]);
    if (state.playing) options.push(["⏹ Dừng nhạc", () => {
      stopRecord();
      showRecords(classic);
    }]);
    options.push(["Quay lại", resume]);
    const grid = screen(classic ? "Máy phát đĩa" : "Giáng sinh 8-bit",
      state.playing && active < 0 ? "Đang phát · " + state.playing : "", options, false);
    if (active >= 0) grid.children[active].setAttribute("aria-current", "true");
    grid.dataset.records = classic ? "classic" : "christmas";
  }

  function listen(record, classic) {
    stopRecord();
    if (!SFX.enabled) toggleSound(false);
    updateSound();
    const ctx = SFX.getCtx();
    if (!ctx) return detail("Máy phát đĩa", "Trình duyệt này chưa hỗ trợ phát nhạc.");
    if (classic) {
      const [title, notes, tempo] = record;
      const rain = record === records[0] ? SFX.rain() : null;
      let beat = 0;
      const play = () => SFX.pianoNote(notes[beat++ % notes.length]);
      play();
      const timer = setInterval(play, tempo);
      stopMusic = () => {
        clearInterval(timer);
        rain?.stop();
      };
      state.playing = title;
    } else {
      stopMusic = playRecord(ctx, record);
      state.playing = record.title;
    }
    showRecords(classic);
  }

  function detail(title, text) {
    screen(title, text, [["Quay lại", resume]], false);
  }

  function inspect(id) {
    if (state.pouring) return;
    if (id === "nam") return state.seated ? resume() : sit();
    if (id === "vinyl") {
      showRecords();
    } else if (id === "radio") {
      SFX.page();
      detail(BAR_COPY.radioTitle, thoughts[Math.floor(Math.random() * thoughts.length)]);
    } else if (id === "window") {
      detail(BAR_COPY.windowTitle, windowQuotes[getTimeState().period]);
    } else {
      if (id === "cat") SFX.meow();
      detail(...keepsakes[id]);
      state.petting = id === "cat";
    }
  }

  explore.onclick = () => {
    const options = Object.entries(objects).map(([id, label]) => [label, () => inspect(id)]);
    options.push(["Quay lại", resume]);
    screen(BAR_COPY.exploreTitle, BAR_COPY.explorePrompt, options, false);
  };
  for (const button of view.querySelectorAll("button")) {
    button.onclick = () => inspect(button.dataset.object);
  }
  sound.onclick = () => {
    stopRecord();
    toggleSound(false);
    updateSound();
    const shelf = panel.querySelector("[data-records]");
    if (shelf) showRecords(shelf.dataset.records === "classic");
  };
  bill.onclick = showBill;
  document.getElementById("bar-exit").onclick = () => leave();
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
  barRoom.onclick = event => {
    if (event.target !== barRoom) return;
    const rect = barRoom.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) leave();
  };
  barRoom.oncancel = event => {
    event.preventDefault();
    leave();
  };

  // Native close events are queued and can arrive after a new visit has begun.
  function leave(walkNext = false) {
    if (!barRoom.open) return;
    barRoom.close();
    cancelAnimationFrame(animation);
    panel.replaceChildren();
    for (const button of barRoom.querySelectorAll("button")) button.onclick = null;
    header.onpointerdown = header.onpointerup = null;
    barRoom.onclick = null;
    barRoom.oncancel = null;
    stopRecord();
    SFX.close();
    onLeave();
    if (walkNext) barRoom.dispatchEvent(new CustomEvent("bar:next", { detail: nextId }));
  }

  view.hidden = false;
  updateSound();
  barRoom.showModal();
  welcome();
  render(performance.now());
}
