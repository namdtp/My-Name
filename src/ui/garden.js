import { plants, seeds, dreams } from "../data/garden.js";
import { D } from "../data/content.js";
import { REDUCED_MOTION } from "../data/world.js";
import { loadGarden, saveGarden } from "../core/garden.js";
import { getVisitorName } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { drawGarden, scenery, beds } from "../render/garden.js";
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
  let frame, last = -Infinity, viewfinder, timer, wateringAt, selected, swipe;
  let stored = true;
  let melody;
  let pending;
  const ui = { screen, tool, scene, exportImage, name, data, save, back: home };

  function save() {
    stored = saveGarden();
  }

  function draw(now) {
    if (!gardenRoom.open) return;
    frame = requestAnimationFrame(draw);
    if ((plots.hidden && !viewfinder) || now-last < 1000/24) return;
    last = now;
    if (state.water >= 0) state.growth = Math.min(1,Math.max(0,(now-wateringAt)/850));
    state.now = now;
    drawGarden(g,base,data,state,REDUCED_MOTION ? 0 : now/1000,period==="night");
    viewfinder?.();
  }

  function screen(title, message, options, showScene = true) {
    viewfinder = null;
    plots.hidden = !showScene;
    plots.inert = state.water >= 0;
    heading.textContent = title;
    text.textContent = message;
    tool.replaceChildren();
    buttons.replaceChildren(...options.map(([label,action]) => button(label,action)));
    panel.scrollTop = 0;
    try { panel.focus({preventScroll:true}); } catch {}
    for (const el of plots.querySelectorAll("[data-bed]")) {
      const i = Number(el.dataset.bed);
      el.classList.toggle("chosen", i === selected);
      el.classList.toggle("watered", i===5 ? Boolean(data.seed) : data.watered.includes(i));
    }
    return buttons;
  }

  function home() {
    state.pet = state.hand = state.bee = 0;
    selected = undefined;
    state.sown = false;
    pending = null;
    const options = [[data.seed ? "Thẻ của bạn" : "Gieo hạt", personal],["Nhật ký", journal]];
    if (nextId) options.push(["Đi tới " + D[nextId].name + " →", () => leave(true)]);
    else options.push(["Về bản đồ", () => leave()]);
    const greeting = data.seed
      ? "Hoa của bạn đã nở rồi! Chạm vào chậu cuối để xem lại thẻ hạt giống nhé."
      : "Chạm một luống cây để cùng mình chăm nhé. Chậu cuối dành cho bạn đấy!";
    screen("Nam · " + data.watered.length + "/5 cây đã tưới",
      stored ? greeting : "Trình duyệt chặn lưu. Vườn chỉ được giữ đến khi bạn tải lại trang.", options);
  }

  function journal() {
    screen("Nhật ký của Nam","Mỗi cây là một điều mình dành thời gian cho mỗi tuần.",[
      ...plants.map((p,i) => [(data.watered.includes(i) ? "✓ " : "")+p.name,() => visit(i)]),
      ["Trở lại",home]
    ]);
  }

  function water(i, done) {
    if (state.water >= 0) return;
    SFX.pour();
    state.water = i;
    state.growingSeed = pending?.type;
    wateringAt = performance.now();
    if (!REDUCED_MOTION) screen("Đang tưới…","Một chút nước cho mầm xanh.",[]);
    timer = setTimeout(() => {
      state.water = -1;
      if (i<5 && !data.watered.includes(i)) data.watered.push(i);
      if (i===5) {
        state.sown = false;
        data.seed = pending;
      }
      save();
      SFX.wish();
      done();
    },REDUCED_MOTION ? 0 : 850);
  }

  function visit(i) {
    selected = i;
    state.sown = false;
    if (i===5) return personal();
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
    const finished = i===3 && data.straight;
    screen(p.title,finished ? p.ending : wet ? p.story : p.intro,[
      !wet || finished ? ["Tưới cây",() => water(i,() => visit(i))] : [p.action,actions[i]],
      ["Trở lại",home]
    ]);
  }

  function blossom() {
    screen("Ba nụ anh đào","Bạn muốn nghe mình kể điều nào?",[
      ...dreams.map(([title,story],i) => [(data.buds.includes(i) ? "✿ " : "❀ ")+title,() => {
        if (!data.buds.includes(i)) data.buds.push(i);
        save();
        SFX.page();
        screen(title,story,[["Nụ khác",blossom],["Trở lại",home]]);
      }]),["Trở lại",home]
    ]);
  }

  function personal() {
    selected = 5;
    if (data.seed) return card();
    const grid = screen("Hạt giống của bạn","Bạn muốn nuôi dưỡng điều gì?",[
      ...seeds.map(([label],i) => [label,() => compose(i)]),["Trở lại",home]
    ]);
    seeds.forEach(([,color],i) => {
      grid.children[i].classList.add("seed-choice");
      grid.children[i].style.setProperty("--petal",color);
    });
  }

  function compose(type) {
    screen(seeds[type][0], "Điều bạn muốn bắt đầu là gì? Lời nhắn chỉ lưu trên trình duyệt này.",[
      ["Gieo hạt",() => {
        const wish = input.value.trim().replace(/\s+/g," ");
        if (!wish) {
          text.textContent = "Hãy viết một điều bạn muốn thử nhé.";
          try { input.focus(); } catch {}
          return;
        }
        pending = { type, name, date:new Date().toLocaleDateString("vi-VN"), wish };
        state.sown = true;
        SFX.plop();
        screen("Hạt đã nằm trong đất",wish,[["Tưới nước",() => water(5,harvest)],["Hủy",home]]);
      }],["Chọn lại",personal]
    ],false);
    const input = document.createElement("textarea");
    input.maxLength = 80;
    input.rows = 3;
    input.placeholder = "Mình muốn…";
    input.setAttribute("aria-label","Điều muốn bắt đầu");
    tool.append(input);
  }

  function harvest() {
    screen("Mầm của " + name,seeds[data.seed.type][2]+(stored ? "" : " Hãy lưu PNG trước khi tải lại."),[
      ["Nhận thẻ",card],["Trở lại",home]
    ]);
  }

  function card() {
    const image = seedCard(data.seed);
    image.setAttribute("aria-label", seeds[data.seed.type][0] + " · " + data.seed.wish);
    exportImage(image,"hat-giong","Thẻ hạt giống","Trở lại",home);
    buttons.append(button("Xóa hạt",() => {
      screen("Xóa hạt giống?","Thẻ và lời nhắn sẽ bị xóa khỏi khu vườn trên máy này.",[
        ["Giữ lại",card],["Xác nhận xóa",() => {
          const previous = data.seed;
          data.seed = null;
          save();
          if (!stored) {
            data.seed = previous;
            return screen("Không thể xóa","Trình duyệt chặn ghi dữ liệu.",[["Trở lại",home]]);
          }
          home();
        }]
      ],false);
    }));
  }

  function exportImage(image, filename, title, again, retry) {
    const status = document.createElement("p");
    status.setAttribute("role","status");
    const actions = pngActions(image,status,filename+".png");
    const options = [["Lưu PNG",actions.download],["Chia sẻ",actions.share],[again,retry]];
    if (retry !== home) options.push(["Về luống cây",home]);
    screen(title,"",options,false);
    image.className = "garden-print";
    tool.append(image,status);
  }

  function discover(title, message, effect) {
    selected = undefined;
    state.sown = false;
    if (effect && effect !== "tree") state[effect] = REDUCED_MOTION ? Infinity : performance.now() + 3200;
    if (effect==="pet") SFX.meow();
    else if (effect==="tree") SFX.bird();
    else SFX.page();
    screen(title,message,[["Trở lại",home]]);
  }

  function hotspot(x,y,w,h,label,action) {
    const b = button("",action);
    b.setAttribute("aria-label",label);
    b.style.cssText = "left:"+x/2.4+"%;top:"+y/1.84+"%;width:"+w/2.4+"%;height:"+h/1.84+"%";
    plots.append(b);
    return b;
  }

  beds.forEach(([x,y],i) => {
    const label = plants[i]?.name || "Của bạn";
    const b = hotspot(x-36,y-37,72,58,label,() => visit(i));
    b.dataset.bed = i;
    const tag = document.createElement("span");
    tag.textContent = label;
    b.append(tag);
  });
  hotspot(0,0,30,38,"Cây lớn",() => discover("Dưới tán cây",period==="night" ? "Ngồi đây một lát, đom đóm sẽ sáng lên giữa những luống hoa." : "Có khi mình ra đây chỉ để ngồi nghe gió lùa qua lá.","tree"));
  hotspot(22,38,31,21,"Nấm",() => discover("Bí mật dưới tán nấm","Bạn tìm ra chỗ trú mưa của ong rồi! Thử chạm vào chú ong cạnh nhà kính nhé."));
  hotspot(54,9,42,48,"Nhà kính",() => visit(1));
  hotspot(96,0,28,50,"Ong",() => discover("Ong tìm mật","Ong thích nhất là luống hướng dương.","bee"));
  hotspot(124,17,30,41,"Nam",journal);
  hotspot(154,32,29,26,"Mướp",() => discover("Mướp","Mướp rướn người đón tay bạn rồi lim dim ngủ.","pet"));
  hotspot(172,0,36,32,"Bươm bướm",() => discover("Đôi cánh tím","Bướm ghé tay Nam một lát rồi lại bay về vườn.","hand"));
  hotspot(183,33,30,26,"Bình tưới",() => {
    const i = data.watered.length===5 ? 0 : plants.findIndex((_,j) => !data.watered.includes(j));
    if (state.sown) return water(5,harvest);
    selected = selected < 5 ? selected : i;
    water(selected,() => visit(selected));
  });

  // Quiet pentatonic phrases with silence between them.
  function syncMelody() {
    clearInterval(melody);
    if (!SFX.enabled) return;
    const notes = [392,493.88,587.33,0,659.25,587.33,0,0,329.63,392,493.88,0,440,392,0,0];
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
    sound.setAttribute("aria-pressed",String(SFX.enabled));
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
    if (walk) gardenRoom.dispatchEvent(new CustomEvent("garden:next",{detail:nextId}));
  }

  exit.onclick = () => leave();
  sound.onclick = () => { toggleSound(false); syncSound(); };
  header.onpointerdown = e => {
    swipe = undefined;
    if (e.target.closest("button")) return;
    swipe = e.clientY;
    header.setPointerCapture(e.pointerId);
  };
  header.onpointerup = e => {
    if (swipe !== undefined && e.clientY - swipe > 65) leave();
    swipe = undefined;
  };
  gardenRoom.oncancel = e => { e.preventDefault(); leave(); };
  gardenRoom.onclick = e => {
    if (e.target !== gardenRoom) return;
    const box = gardenRoom.getBoundingClientRect();
    if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) leave();
  };

  syncSound();
  gardenRoom.showModal();
  home();
  draw(performance.now());
}
