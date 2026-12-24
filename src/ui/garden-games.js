import {
  GARDEN_INKS as inks,
  GARDEN_INK_LABELS as inkLabels,
  GARDEN_WALKS as walks,
  GARDEN_COPY as copy
} from "../data/content.js";
import { drawing, photo } from "../render/garden-cards.js";
import { paintPixels, scenery } from "../render/garden.js";
import { SFX } from "../core/audio.js";
import { emitGardenEvent } from "../core/hooks.js";

function pad(width, height, label, move, key) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", label);
  const drag = e => {
    const box = canvas.getBoundingClientRect();
    move((e.clientX-box.left)*width/box.width, (e.clientY-box.top)*height/box.height);
  };
  canvas.onpointerdown = e => {
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    drag(e);
  };
  canvas.onpointermove = e => {
    if (canvas.hasPointerCapture(e.pointerId)) drag(e);
  };
  canvas.onkeydown = e => {
    const dir = { ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0] }[e.key];
    if (!dir && !["Enter"," "].includes(e.key)) return;
    e.preventDefault();
    key(dir);
  };
  return canvas;
}

const clamp = (x, max) => Math.max(0, Math.min(max, Math.floor(x)));

export function camera(ui, retake) {
  const { screen, tool, scene, exportImage, name, back } = ui;
  let x = 66, y = 31;
  function snap() {
    SFX.pick();
    emitGardenEvent("garden:garden-photo");
    exportImage(photo(scene,x,y,name), "khoanh-khac", copy.photoTitle, copy.retakeBtn, retake);
  }
  screen(copy.cameraTitle, copy.cameraDesc, [
    [copy.snapBtn, snap], [copy.backBtn, back]
  ], false);
  const view = pad(240,184,"Khung ngắm", (a,b) => {
    x = clamp(a-54,132);
    y = clamp(b-42,100);
  }, dir => {
    if (!dir) return snap();
    x = clamp(x+dir[0]*6,132);
    y = clamp(y+dir[1]*6,100);
  });
  tool.append(view);
  const g = view.getContext("2d");
  function draw() {
    g.drawImage(scene,0,0);
    g.fillStyle = "#10252b9c";
    g.fillRect(0,0,240,184);
    g.drawImage(scene,x,y,108,84,x,y,108,84);
    g.strokeStyle = "#fff7d9";
    g.lineWidth = 2;
    g.strokeRect(x-1,y-1,110,86);
    g.fillStyle = "#fff7d9";
    g.fillRect(x+50,y+42,9,1);
    g.fillRect(x+54,y+38,1,9);
  }
  draw();
  return draw;
}

export function painter({ screen, tool, exportImage, back, data, save }) {
  let color = 1, cursor = 0;
  const pixels = [...data.pixels];
  const restore = () => {
    screen(copy.painterTitle, copy.painterDesc, [
      [copy.hangBtn, () => {
        data.pixels = pixels;
        emitGardenEvent("garden:garden-drawing");
        save();
        back();
      }],
      [copy.savePngBtn, () => exportImage(drawing(pixels),"tranh-pixel",copy.drawingTitle,copy.keepDrawingBtn,restore)],
      [copy.backBtn, back]
    ], false);
    tool.append(canvas,palette);
  };
  const palette = document.createElement("div");
  palette.className = "garden-inks";
  [...inks,null].forEach((ink,i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.style.backgroundColor = ink || "#ffeed1";
    b.setAttribute("aria-label", inkLabels[i] || "");
    if (!ink) b.textContent = "×";
    b.onclick = () => {
      color = ink ? i+1 : 0;
      for (const choice of palette.children) choice.setAttribute("aria-pressed", String(choice===b));
    };
    palette.append(b);
  });
  palette.firstChild.click();
  const canvas = pad(240,240,"Bảng vẽ 8 × 8. Dùng mũi tên và phím cách để tô.", (x,y) => {
    cursor = clamp(y/30,7)*8 + clamp(x/30,7);
    pixels[cursor] = color;
    draw();
  }, dir => {
    if (!dir) pixels[cursor] = color;
    else cursor = clamp(cursor%8+dir[0],7) + clamp(Math.floor(cursor/8)+dir[1],7)*8;
    draw(true);
  });
  function draw(keyboard = false) {
    const g = canvas.getContext("2d");
    g.fillStyle = "#fffbe8";
    g.fillRect(0,0,240,240);
    paintPixels(g,pixels,0,0,30);
    g.fillStyle = "#71422344";
    for(let i=0;i<240;i+=30) {
      g.fillRect(i,0,1,240);
      g.fillRect(0,i,240,1);
    }
    if (keyboard) {
      g.strokeStyle = "#ff9942";
      g.lineWidth = 3;
      g.strokeRect((cursor%8)*30+2,Math.floor(cursor/8)*30+2,26,26);
    }
  }
  restore();
  draw();
}

export function stroll({ screen, tool, back }) {
  function choose() {
    screen(copy.strollTitle, copy.strollDesc, [
      ...walks.map(([label,title,text],i) => [label, () => {
        SFX.step();
        emitGardenEvent("garden:garden-walk", { walk: i });
        screen(title, text, [[copy.strollOtherBtn, choose], [copy.backBtn, back]], false);
        const canvas = document.createElement("canvas");
        canvas.width = 240;
        canvas.height = 184;
        canvas.setAttribute("aria-label",label);
        scenery(canvas.getContext("2d"),"day",i);
        tool.append(canvas);
      }]), [copy.backBtn, back]
    ]);
  }
  choose();
}
