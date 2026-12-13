import { christmasRecords } from "../data/christmas.js";
import { playRecord } from "../core/chiptune.js";
import { SFX } from "../core/audio.js";
import { getVisitorName } from "../core/profile.js";
import { REDUCED_MOTION } from "../data/world.js";
import { D } from "../data/content.js";
import { drinks, moods, conversations, thoughts, keepsakes, wishes } from "../data/bar.js";
import { drawBar, drawDrink } from "../render/bar.js";
import { getTimeState } from "../render/sky.js";
import { pngActions } from "./png.js";
import { makeReceipt } from "./receipt.js";
import { toggleSound, setAmbientPopOpen } from "./sound-controls.js";

export const barRoom = document.getElementById("room_shop");
const panel = document.getElementById("bar-panel");
const view = barRoom.querySelector(".bar-view");
const canvas = view.querySelector("canvas");
const g = canvas.getContext("2d");
const sound = document.getElementById("bar-sound");
const explore = document.getElementById("bar-explore");
const bill = document.getElementById("bar-bill");
const records = [
  ["Lofi bên cửa sổ", [261, 329, 392, 493, 440, 392, 329, 293], 530],
  ["Indie chiều muộn", [392, 440, 523, 659, 587, 523, 440, 329], 395],
  ["Vườn pixel", [523, 659, 784, 659, 880, 784, 587, 392], 270]
];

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
      button.textContent = label;
      button.onclick = action;
      grid.append(button);
    }
    panel.append(heading, text, grid);
    panel.scrollTop = 0;
    explore.hidden = !tools;
    bill.hidden = !tools || !state.drink || state.pouring;
    barRoom.querySelector("footer").hidden = explore.hidden && bill.hidden;
    panel.focus({ preventScroll: true });
    return grid;
  }

  function welcome() {
    screen("Nam", "Chào " + visitor + "! Ghế giữa còn trống đấy. Hôm nay Nam mời bạn một ly, ngồi chơi chút nhé?", [
      ["Ngồi xuống", sit]
    ]);
  }

  function sit() {
    state.seated = true;
    resume = sit;
    screen("Nam", "Hôm nay bạn thế nào?", moods.map(([label, reply, suggestion]) =>
      [label, () => menu(reply, suggestion)]
    ));
  }

  function menu(reply, suggestion) {
    resume = () => menu(reply, suggestion);
    const grid = screen("Thực đơn · Nam mời", reply, drinks.map(drink => [drink.name, () => mix(drink)]));
    for (const [i, button] of Array.from(grid.children).entries()) {
      const icon = document.createElement("canvas");
      icon.width = 44;
      icon.height = 48;
      const context = icon.getContext("2d");
      context.translate(22, 43);
      drawDrink(context, drinks[i]);
      button.prepend(icon);
      const subtitle = document.createElement("small");
      subtitle.textContent = drinks[i].title;
      button.append(subtitle);
      if (i === suggestion) {
        button.classList.add("recommended");
        subtitle.textContent = "★ Nam gợi ý";
      }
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
    screen("Ngồi thêm một lát", "Bạn còn muốn nghe chuyện gì?", [state.drink, ...conversations].map(topic =>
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
    const actions = pngActions(receipt, status, "quay-bar-cua-nam.png");
    const options = [["Lưu PNG", actions.download], ["Chia sẻ", actions.share], ["Ngồi thêm", back]];
    if (nextId) options.push(["Đi tới " + D[nextId].name, () => leave(true)]);
    const grid = screen("Hóa đơn của " + visitor, state.drink.name + " · Tổng cộng 0 đ", options, false);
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
    options.push([classic ? "Giáng sinh 8-bit" : "Đĩa khác", () => showRecords(!classic)]);
    if (state.playing) options.push(["Dừng nhạc", () => {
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

  const objects = {
    vinyl: "Đĩa nhạc", radio: "Radio", photo: "Ảnh kỷ niệm",
    journal: "Sổ tay", window: "Cửa sổ", cat: "Vuốt Mướp"
  };

  function inspect(id) {
    if (state.pouring) return;
    if (id === "nam") return state.seated ? resume() : sit();
    if (id === "vinyl") {
      showRecords();
    } else if (id === "radio") {
      SFX.page();
      detail("Radio · Lời nhắn ngẫu nhiên", thoughts[Math.floor(Math.random() * thoughts.length)]);
    } else if (id === "window") {
      const messages = {
        morning: "Nắng vừa chạm đến bậc cửa. Cứ bắt đầu ngày mới theo nhịp của bạn.",
        day: "Bóng cây đang ngắn lại. Nghỉ tay, uống một ngụm nước nhé.",
        sunset: "Còn kịp nhìn một vệt nắng cuối ngày qua vườn đấy.",
        night: "Đèn bên kia vườn còn sáng. Hôm nay bạn đã làm đủ rồi."
      };
      detail("Ngoài cửa sổ", messages[getTimeState().period]);
    } else {
      if (id === "cat") SFX.meow();
      detail(...keepsakes[id]);
      state.petting = id === "cat";
    }
  }

  explore.onclick = () => {
    const options = Object.entries(objects).map(([id, label]) => [label, () => inspect(id)]);
    options.push(["Quay lại", resume]);
    screen("Khám phá quầy", "Bạn cũng có thể chạm vào đồ vật trong quán.", options, false);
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
    barRoom.close();
    cancelAnimationFrame(animation);
    panel.replaceChildren();
    for (const button of barRoom.querySelectorAll("button")) button.onclick = null;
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
