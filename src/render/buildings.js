import { makeOffscreen, INK_OUTLINE, SPRITES } from "./terrain.js";
import { TILE, REDUCED_MOTION } from "../data/world.js";
import { ctx } from "../core/canvas.js";
import { lerpRgb, rgbStr } from "./sky.js";
import { progress } from "../core/profile.js";

// Pre-rendered organic stone-rimmed pond frame (transparent water basin interior)
function buildPondRimCache() {
  const w = 128;
  const h = 96;
  const c = makeOffscreen(w, h);
  const g = c.getContext("2d");
  const cx = 64;
  const cy = 48;

  // Helper for organic pond contour radius
  function pondNorm(px, py) {
    const dx = (px - cx) / 53;
    const dy = (py - cy) / 36;
    const ang = Math.atan2(dy, dx);
    const wob = Math.sin(ang * 3 + 0.7) * 0.055 + Math.cos(ang * 5 - 0.4) * 0.035;
    return Math.hypot(dx, dy) + wob;
  }

  // Subtle dark water-edge shadow inside north & west rim
  for (let py = 0; py < h; py += 2) {
    for (let px = 0; px < w; px += 2) {
      const d = pondNorm(px + 1, py + 1);
      if (d <= 0.96 && d > 0.8 && py < cy + 8) {
        g.fillStyle = "rgba(14, 42, 56, 0.34)";
        g.fillRect(px, py, 2, 2);
      } else if (d > 0.95 && d <= 1.15) {
        // Outer mossy earth bank around stone rim
        const edge = d > 1.09;
        g.fillStyle = edge ? "rgba(22, 48, 22, 0.35)" : "#386b30";
        g.fillRect(px, py, 2, 2);
      }
    }
  }

  // Hand-placed 16-bit river stones around perimeter
  const stoneCount = 26;
  for (let i = 0; i < stoneCount; i++) {
    const ang = (i / stoneCount) * Math.PI * 2;
    const wob = Math.sin(ang * 3 + 0.7) * 0.055 + Math.cos(ang * 5 - 0.4) * 0.035;
    const rMul = 1.01 - wob;
    const sx = Math.round(cx + Math.cos(ang) * 53 * rMul);
    const sy = Math.round(cy + Math.sin(ang) * 36 * rMul);
    const rw = 10 + (i % 3) * 3;
    const rh = 7 + ((i + 1) % 2) * 3;
    const x0 = sx - (rw >> 1);
    const y0 = sy - (rh >> 1);
    g.fillStyle = INK_OUTLINE;
    g.fillRect(x0 - 1, y0 - 1, rw + 2, rh + 2);
    g.fillStyle = i % 2 === 0 ? "#6e7874" : "#7e867c";
    g.fillRect(x0, y0, rw, rh);
    g.fillStyle = "#adb5aa";
    g.fillRect(x0 + 1, y0, rw - 2, Math.max(2, rh - 3));
    g.fillStyle = "#d9dfd4";
    g.fillRect(x0 + 2, y0 + 1, Math.max(2, rw - 5), 2);
    g.fillStyle = "#4b5452";
    g.fillRect(x0, y0 + rh - 2, rw, 2);
  }

  // Cattail reeds on top-left and bottom-right banks
  const reeds = [[14, 24], [19, 20], [108, 72], [113, 68]];
  for (const [rx, ry] of reeds) {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(rx - 1, ry - 11, 4, 15);
    g.fillStyle = "#3b8236";
    g.fillRect(rx, ry - 6, 2, 10);
    g.fillRect(rx - 3, ry - 2, 3, 2);
    g.fillRect(rx + 2, ry - 4, 3, 2);
    g.fillStyle = "#7a4424";
    g.fillRect(rx - 1, ry - 11, 4, 5);
    g.fillStyle = "#a86438";
    g.fillRect(rx, ry - 10, 2, 3);
  }
  return c;
}

const POND_RIM_CACHE = buildPondRimCache();

function paintBuilding(ctx, b, ts, timeSec, isNearby, isQuestTarget) {
  const x = b.tx * TILE;
  const y = b.ty * TILE;
  const w = b.tw * TILE;
  const h = b.th * TILE;
  const night = ts.nightFactor;

  if (b.id === "home") {
    // Soft ground contact shadow
    ctx.fillStyle = "rgba(18, 38, 18, 0.34)";
    ctx.fillRect(x + 2, y + h - 6, w - 2, 11);
    ctx.fillRect(x + 6, y + h + 3, w - 10, 4);

    // Brick chimney with dark outline + layered pixel smoke
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w - 31, y + 1, 18, 28);
    ctx.fillStyle = "#8a4232";
    ctx.fillRect(x + w - 29, y + 3, 14, 24);
    ctx.fillStyle = "#b35b44";
    ctx.fillRect(x + w - 29, y + 3, 14, 4);
    ctx.fillRect(x + w - 27, y + 9, 5, 3);
    ctx.fillRect(x + w - 21, y + 14, 5, 3);
    ctx.fillRect(x + w - 27, y + 19, 6, 3);
    ctx.fillStyle = "#5c291e";
    ctx.fillRect(x + w - 30, y + 1, 16, 2);
    // Cottage body outline + cream plaster walls + stone foundation
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 6, y + 34, w - 12, h - 32);
    ctx.fillStyle = "#efd6a6";
    ctx.fillRect(x + 8, y + 36, w - 16, h - 36);
    // Warm eave overhang shadow cast on upper wall
    ctx.fillStyle = "#c99f67";
    ctx.fillRect(x + 8, y + 36, w - 16, 6);
    // Corner timber beams
    ctx.fillStyle = "#7a4724";
    ctx.fillRect(x + 8, y + 36, 5, h - 46);
    ctx.fillRect(x + w - 13, y + 36, 5, h - 46);
    ctx.fillStyle = "#a36738";
    ctx.fillRect(x + 9, y + 36, 2, h - 46);
    ctx.fillRect(x + w - 12, y + 36, 2, h - 46);
    // Cobblestone foundation
    ctx.fillStyle = "#77746d";
    ctx.fillRect(x + 8, y + h - 11, w - 16, 11);
    ctx.fillStyle = "#9c988e";
    for (let sx = x + 10; sx < x + w - 14; sx += 12) {
      ctx.fillRect(sx, y + h - 9, 9, 4);
      ctx.fillRect(sx + 4, y + h - 4, 7, 3);
    }

    // Layered 16-bit scalloped terracotta shingle roof
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 1, y + 17, w - 2, 23);
    ctx.fillRect(x + 5, y + 9, w - 10, 12);
    ctx.fillRect(x + 12, y + 4, w - 24, 8);

    ctx.fillStyle = "#8a2d24";
    ctx.fillRect(x + 3, y + 19, w - 6, 19);
    ctx.fillStyle = "#b84334";
    ctx.fillRect(x + 5, y + 15, w - 10, 18);
    ctx.fillStyle = "#d45a44";
    ctx.fillRect(x + 8, y + 10, w - 16, 12);
    ctx.fillStyle = "#eb7e5d";
    ctx.fillRect(x + 14, y + 6, w - 28, 6);
    ctx.fillStyle = "#f7a57c";
    ctx.fillRect(x + 18, y + 6, w - 36, 2);

    // Scalloped shingle rows for 16-bit texture
    for (let row = 0; row < 3; row++) {
      const ry = y + 13 + row * 8;
      const pad = 10 - row * 3;
      for (let rx = x + pad; rx < x + w - pad - 6; rx += 10) {
        ctx.fillStyle = row === 2 ? "#73231b" : "#963327";
        ctx.fillRect(rx, ry + 5, 8, 2);
        ctx.fillStyle = row === 0 ? "#f08d6c" : "#de694f";
        ctx.fillRect(rx + 2, ry + 1, 5, 2);
      }
    }

    // Recessed timber door + stone doorstep
    ctx.fillStyle = "#b8b3a4";
    ctx.fillRect(x + w / 2 - 14, y + h - 3, 28, 5);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w / 2 - 13, y + h - 33, 26, 33);
    ctx.fillStyle = isNearby ? "#b36f36" : "#804921";
    ctx.fillRect(x + w / 2 - 11, y + h - 31, 22, 31);
    ctx.fillStyle = isNearby ? "#cc8445" : "#9c5c2c";
    ctx.fillRect(x + w / 2 - 9, y + h - 29, 8, 27);
    ctx.fillRect(x + w / 2 + 1, y + h - 29, 8, 27);
    ctx.fillStyle = "#5c3014";
    ctx.fillRect(x + w / 2 - 1, y + h - 31, 2, 31);
    ctx.fillStyle = "#ffd65c";
    ctx.fillRect(x + w / 2 + 5, y + h - 17, 3, 3);

    // Porch lantern beside door
    const lx = x + w / 2 + 16;
    const ly = y + h - 27;
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(lx - 1, ly - 1, 7, 9);
    ctx.fillStyle = night > 0.25 ? "#ffe37a" : "#c7d4d9";
    ctx.fillRect(lx, ly + 1, 5, 5);

    // Framed multipane windows + cute blooming flower boxes
    const winCol = night > 0.28 ? "#ffd769" : "#7ec4e6";
    const winHi = night > 0.28 ? "#fff3b0" : "#bfe8fa";
    for (const wx of [x + 17, x + w - 37]) {
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(wx - 2, y + 46, 22, 19);
      ctx.fillStyle = "#6e3d1d";
      ctx.fillRect(wx - 1, y + 47, 20, 17);
      ctx.fillStyle = winCol;
      ctx.fillRect(wx + 1, y + 49, 16, 13);
      ctx.fillStyle = winHi;
      ctx.fillRect(wx + 2, y + 50, 5, 4);
      ctx.fillStyle = "#593016";
      ctx.fillRect(wx + 8, y + 49, 2, 13);
      ctx.fillRect(wx + 1, y + 55, 16, 2);
      // Wooden window flower box
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(wx - 3, y + 63, 24, 8);
      ctx.fillStyle = "#8a4f28";
      ctx.fillRect(wx - 2, y + 65, 22, 5);
      ctx.fillStyle = "#3d8c37";
      ctx.fillRect(wx - 1, y + 61, 20, 4);
      ctx.fillStyle = "#ff6b8a";
      ctx.fillRect(wx + 1, y + 60, 4, 3);
      ctx.fillRect(wx + 13, y + 60, 4, 3);
      ctx.fillStyle = "#ffe066";
      ctx.fillRect(wx + 7, y + 59, 4, 3);
    }
  } else if (b.id === "shop") {
    // Soft ground shadow
    ctx.fillStyle = "rgba(18, 38, 18, 0.34)";
    ctx.fillRect(x + 2, y + h - 6, w - 2, 11);
    ctx.fillRect(x + 6, y + h + 3, w - 10, 4);

    // Cream café walls + stone trim + outline
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 6, y + 32, w - 12, h - 30);
    ctx.fillStyle = "#f5e3ba";
    ctx.fillRect(x + 8, y + 34, w - 16, h - 34);
    // Side wood trim
    ctx.fillStyle = "#6e4225";
    ctx.fillRect(x + 8, y + 34, 4, h - 43);
    ctx.fillRect(x + w - 12, y + 34, 4, h - 43);
    // Warm brick base
    ctx.fillStyle = "#8c573c";
    ctx.fillRect(x + 8, y + h - 10, w - 16, 10);
    ctx.fillStyle = "#ab6f4e";
    for (let bx = x + 10; bx < x + w - 14; bx += 14) {
      ctx.fillRect(bx, y + h - 8, 10, 3);
      ctx.fillRect(bx + 5, y + h - 4, 8, 3);
    }

    // Espresso wood shingled roof with outline
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 2, y + 12, w - 4, 24);
    ctx.fillRect(x + 8, y + 6, w - 16, 10);
    ctx.fillStyle = "#543320";
    ctx.fillRect(x + 4, y + 14, w - 8, 20);
    ctx.fillStyle = "#73472c";
    ctx.fillRect(x + 8, y + 10, w - 16, 12);
    ctx.fillStyle = "#915d3b";
    ctx.fillRect(x + 12, y + 8, w - 24, 5);

    // Striped scalloped café awning + shadow cast on wall
    ctx.fillStyle = "rgba(40, 20, 10, 0.25)";
    ctx.fillRect(x + 8, y + 46, w - 16, 5);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 5, y + 32, w - 10, 16);
    for (let i = 0; i < 8; i++) {
      const ax = x + 7 + i * 14;
      const red = i % 2 === 0;
      ctx.fillStyle = red ? "#d6523b" : "#fff5de";
      ctx.fillRect(ax, y + 34, 14, 10);
      ctx.fillStyle = red ? "#a63826" : "#e3d1ab";
      ctx.fillRect(ax + 1, y + 44, 12, 3);
    }

    // Café door with glass pane
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 18, y + h - 33, 24, 33);
    ctx.fillStyle = isNearby ? "#9e6130" : "#6e401f";
    ctx.fillRect(x + 20, y + h - 31, 20, 31);
    ctx.fillStyle = night > 0.28 ? "#ffda73" : "#95d0eb";
    ctx.fillRect(x + 24, y + h - 27, 12, 11);
    ctx.fillStyle = "#ffd65c";
    ctx.fillRect(x + 35, y + h - 14, 3, 3);

    // Large café display window with cozy interior shelf silhouettes
    const winCol = night > 0.28 ? "#ffd769" : "#92cde8";
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 50, y + 51, 60, 27);
    ctx.fillStyle = "#693b1c";
    ctx.fillRect(x + 52, y + 53, 56, 23);
    ctx.fillStyle = winCol;
    ctx.fillRect(x + 55, y + 56, 50, 17);
    // Interior bottles/cups silhouettes + diagonal glass sheen
    ctx.fillStyle = night > 0.28 ? "#c77a28" : "#5e9eb8";
    ctx.fillRect(x + 55, y + 66, 50, 2);
    ctx.fillRect(x + 60, y + 61, 4, 5);
    ctx.fillRect(x + 67, y + 62, 5, 4);
    ctx.fillRect(x + 84, y + 60, 4, 6);
    ctx.fillRect(x + 92, y + 62, 6, 4);
    ctx.fillStyle = night > 0.28 ? "rgba(255,250,210,0.55)" : "rgba(255,255,255,0.45)";
    ctx.fillRect(x + 58, y + 57, 10, 3);
    ctx.fillRect(x + 74, y + 57, 6, 2);

    // Lit bar sign
    ctx.save();
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w / 2 - 24, y + 11, 48, 17);
    ctx.fillStyle = "#ae6438";
    ctx.fillRect(x + w / 2 - 22, y + 13, 44, 13);
    ctx.fillStyle = "#392031";
    ctx.fillRect(x + w / 2 - 21, y + 14, 42, 11);
    ctx.fillStyle = "#ffe593";
    ctx.textAlign = "center";
    ctx.font = "bold 10px monospace";
    ctx.fillText("• BAR •", x + w / 2, y + 23);
    ctx.restore();

    // Little chalkboard menu A-frame & potted plant beside café entrance
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 2, y + h - 15, 13, 15);
    ctx.fillStyle = "#8a5229";
    ctx.fillRect(x + 3, y + h - 14, 11, 13);
    ctx.fillStyle = "#2b3833";
    ctx.fillRect(x + 5, y + h - 12, 7, 8);
    ctx.fillStyle = "#f7e9c6";
    ctx.fillRect(x + 6, y + h - 10, 5, 1);
    ctx.fillRect(x + 6, y + h - 7, 4, 1);

    // Potted plant on right corner
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w - 16, y + h - 13, 12, 13);
    ctx.fillStyle = "#b85535";
    ctx.fillRect(x + w - 14, y + h - 7, 8, 6);
    ctx.fillStyle = "#3f9c3d";
    ctx.fillRect(x + w - 15, y + h - 12, 10, 5);
    ctx.fillStyle = "#76d156";
    ctx.fillRect(x + w - 13, y + h - 13, 6, 3);
  } else if (b.id === "board") {
    // Ground shadow
    ctx.fillStyle = "rgba(18, 38, 18, 0.34)";
    ctx.fillRect(x + 6, y + h - 6, w - 12, 9);
    // Outlined timber posts
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 10, y + 16, 10, h - 16);
    ctx.fillRect(x + w - 20, y + 16, 10, h - 16);
    ctx.fillStyle = "#6e3f1f";
    ctx.fillRect(x + 12, y + 18, 6, h - 18);
    ctx.fillRect(x + w - 18, y + 18, 6, h - 18);
    ctx.fillStyle = "#965b30";
    ctx.fillRect(x + 12, y + 18, 2, h - 20);
    ctx.fillRect(x + w - 18, y + 18, 2, h - 20);

    // Corkboard frame & parchment notes
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 7, y + 16, w - 14, 32);
    ctx.fillStyle = "#7a4722";
    ctx.fillRect(x + 9, y + 18, w - 18, 28);
    ctx.fillStyle = "#b87c44";
    ctx.fillRect(x + 12, y + 21, w - 24, 22);
    // Pinned notes with text lines & pins
    ctx.fillStyle = "#fff8dc";
    ctx.fillRect(x + 15, y + 24, 14, 15);
    ctx.fillStyle = "#d4c392";
    ctx.fillRect(x + 17, y + 28, 10, 2);
    ctx.fillRect(x + 17, y + 32, 8, 2);
    ctx.fillStyle = "#d9f4ba";
    ctx.fillRect(x + 33, y + 26, 15, 12);
    ctx.fillStyle = "#9fc47a";
    ctx.fillRect(x + 35, y + 30, 10, 2);
    ctx.fillRect(x + 35, y + 34, 7, 2);
    ctx.fillStyle = "#e0483d";
    ctx.fillRect(x + 21, y + 23, 3, 3);
    ctx.fillStyle = "#4b89d9";
    ctx.fillRect(x + 39, y + 25, 3, 3);

    // Outlined shingled little roof
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 2, y + 5, w - 4, 14);
    ctx.fillRect(x + 6, y + 1, w - 12, 6);
    ctx.fillStyle = "#8a4229";
    ctx.fillRect(x + 4, y + 7, w - 8, 10);
    ctx.fillStyle = "#b55d3b";
    ctx.fillRect(x + 8, y + 3, w - 16, 7);
    ctx.fillStyle = "#d97a52";
    ctx.fillRect(x + 12, y + 3, w - 24, 2);

    // Small hanging side lantern
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w - 9, y + 18, 6, 8);
    ctx.fillStyle = night > 0.25 ? "#ffe275" : "#ccd8db";
    ctx.fillRect(x + w - 8, y + 20, 4, 4);
  } else if (b.id === "crops") {
    // Ground shadow + outlined rustic timber raised-bed garden
    ctx.fillStyle = "rgba(18, 38, 18, 0.3)";
    ctx.fillRect(x + 2, y + 10, w - 4, h - 10);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 2, y + 4, w - 4, h - 8);
    ctx.fillStyle = "#8a5229";
    ctx.fillRect(x + 4, y + 6, w - 8, h - 12);
    ctx.fillStyle = "#b3733e";
    ctx.fillRect(x + 4, y + 6, w - 8, 3);
    // Rich dark-loam interior bed
    ctx.fillStyle = "#5c371c";
    ctx.fillRect(x + 9, y + 11, w - 18, h - 22);

    // Corner fence posts on bed frame
    for (const [cxp, cyp] of [[x + 2, y + 3], [x + w - 9, y + 3], [x + 2, y + h - 11], [x + w - 9, y + h - 11]]) {
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(cxp, cyp, 7, 8);
      ctx.fillStyle = "#c7894c";
      ctx.fillRect(cxp + 1, cyp + 1, 5, 5);
    }

    for (let r = 0; r < 3; r++) {
      const ry = y + 16 + r * 24;
      ctx.fillStyle = "#7a4a26";
      ctx.fillRect(x + 13, ry, w - 26, 16);
      ctx.fillStyle = "#945f36";
      ctx.fillRect(x + 15, ry + 2, w - 30, 10);
      for (let c = 0; c < 6; c++) {
        const cxp = x + 21 + c * 21;
        const sway = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 2 + c + r) * 1);
        if (r === 0) {
          // Detailed 16-bit sunflowers
          ctx.fillStyle = "#265924";
          ctx.fillRect(cxp + 3, ry + 5, 4, 9);
          ctx.fillStyle = "#48a63f";
          ctx.fillRect(cxp + 4, ry + 6, 2, 7);
          ctx.fillRect(cxp + 1, ry + 8, 3, 2);
          ctx.fillStyle = INK_OUTLINE;
          ctx.fillRect(cxp - 1 + sway, ry - 4, 12, 11);
          ctx.fillStyle = "#ffca2b";
          ctx.fillRect(cxp + sway, ry - 3, 10, 9);
          ctx.fillStyle = "#ffe875";
          ctx.fillRect(cxp + 1 + sway, ry - 3, 8, 3);
          ctx.fillStyle = "#5c2e14";
          ctx.fillRect(cxp + 3 + sway, ry, 4, 4);
        } else if (r === 1) {
          // Lush strawberry bushes with blossoms & ruby berries
          ctx.fillStyle = "#1d4f22";
          ctx.fillRect(cxp - 1, ry + 2, 13, 10);
          ctx.fillStyle = "#3f9c3d";
          ctx.fillRect(cxp, ry + 2, 11, 8);
          ctx.fillStyle = "#74cc54";
          ctx.fillRect(cxp + 1, ry + 2, 7, 3);
          ctx.fillStyle = "#e6394c";
          ctx.fillRect(cxp + 2, ry + 7, 4, 4);
          ctx.fillRect(cxp + 7, ry + 6, 4, 4);
          ctx.fillStyle = "#ff9ea8";
          ctx.fillRect(cxp + 2, ry + 7, 2, 2);
          ctx.fillStyle = "#fff8dc";
          ctx.fillRect(cxp + 5, ry + 3, 2, 2);
        } else {
          // Carrots peeking from soil with feathery tops
          ctx.fillStyle = "#1f5425";
          ctx.fillRect(cxp + 1 + sway, ry - 2, 9, 7);
          ctx.fillStyle = "#52ba45";
          ctx.fillRect(cxp + 2 + sway, ry - 1, 7, 5);
          ctx.fillStyle = "#8ee060";
          ctx.fillRect(cxp + 3 + sway, ry - 1, 3, 2);
          ctx.fillStyle = INK_OUTLINE;
          ctx.fillRect(cxp + 2, ry + 5, 7, 8);
          ctx.fillStyle = "#f27d24";
          ctx.fillRect(cxp + 3, ry + 5, 5, 7);
          ctx.fillStyle = "#ffad52";
          ctx.fillRect(cxp + 3, ry + 5, 2, 5);
        }
      }
    }

    // Cute wooden garden sign at top entrance
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 75, y - 5, 6, 13);
    ctx.fillRect(x + 66, y - 12, 24, 12);
    ctx.fillStyle = "#7d4924";
    ctx.fillRect(x + 77, y - 3, 2, 10);
    ctx.fillStyle = "#f3d595";
    ctx.fillRect(x + 68, y - 10, 20, 8);
    ctx.fillStyle = "#48a142";
    ctx.fillRect(x + 76, y - 8, 4, 4);
    ctx.fillStyle = "#ffd23f";
    ctx.fillRect(x + 77, y - 9, 2, 2);

    // Tiny metallic watering can sitting on bottom-right corner
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w - 22, y + h - 14, 12, 9);
    ctx.fillStyle = "#5c94b8";
    ctx.fillRect(x + w - 20, y + h - 12, 8, 6);
    ctx.fillStyle = "#91c9eb";
    ctx.fillRect(x + w - 20, y + h - 12, 8, 2);
    ctx.fillRect(x + w - 12, y + h - 11, 3, 2);
  } else if (b.id === "mail") {
    ctx.fillStyle = "rgba(18, 38, 18, 0.34)";
    ctx.fillRect(x + 6, y + h - 5, 20, 7);
    // Outlined post + rounded classic blue mailbox
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 12, y + 14, 8, 18);
    ctx.fillStyle = "#7a4722";
    ctx.fillRect(x + 14, y + 15, 4, 16);
    ctx.fillStyle = "#a36738";
    ctx.fillRect(x + 14, y + 15, 2, 15);

    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 4, y + 2, 24, 16);
    ctx.fillRect(x + 7, y, 18, 4);
    ctx.fillStyle = "#3c6ba8";
    ctx.fillRect(x + 6, y + 4, 20, 12);
    ctx.fillStyle = "#5c92d4";
    ctx.fillRect(x + 8, y + 2, 16, 6);
    ctx.fillStyle = "#94c3f5";
    ctx.fillRect(x + 9, y + 3, 12, 2);
    ctx.fillStyle = "#264673";
    ctx.fillRect(x + 7, y + 8, 10, 2);

    // Red mail flag (raised when quest target)
    ctx.fillStyle = INK_OUTLINE;
    if (isQuestTarget) {
      ctx.fillRect(x + 23, y - 5, 9, 13);
      ctx.fillStyle = "#eb463f";
      ctx.fillRect(x + 24, y - 4, 3, 11);
      ctx.fillRect(x + 24, y - 4, 7, 4);
    } else {
      ctx.fillRect(x + 23, y + 7, 8, 5);
      ctx.fillStyle = "#eb463f";
      ctx.fillRect(x + 24, y + 8, 6, 3);
    }

    // Miniature iron post lantern on left side
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 1, y + 10, 7, 9);
    ctx.fillStyle = night > 0.25 ? "#ffe37a" : "#c7d4d9";
    ctx.fillRect(x + 2, y + 12, 5, 5);
  } else if (b.id === "pond") {
    // Organic curved water basin synchronized with real-time sky
    const waterDeep = lerpRgb([36, 108, 148], ts.top, 0.32 + night * 0.48);
    const waterMid = lerpRgb([58, 152, 194], ts.top, 0.34 + night * 0.45);
    const waterLit = lerpRgb([96, 188, 222], ts.mid, 0.28 + night * 0.45);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x + 64, y + 48, 55, 37, 0, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = rgbStr(waterDeep);
    ctx.fillRect(x + 6, y + 8, w - 12, h - 16);
    ctx.fillStyle = rgbStr(waterMid);
    ctx.beginPath();
    ctx.ellipse(x + 66, y + 51, 49, 31, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgbStr(waterLit);
    ctx.beginPath();
    ctx.ellipse(x + 68, y + 53, 32, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gentle animated pixel shimmer waves
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    for (let i = 0; i < 5; i++) {
      const wx = x + 22 + i * 20 + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 1.7 + i * 1.3) * 3);
      const wy = y + 24 + (i % 3) * 20;
      ctx.fillRect(Math.floor(wx), wy, 10, 2);
    }

    // Twinkling night star reflections in water
    if (night > 0.32) {
      for (let i = 0; i < 5; i++) {
        const tw = REDUCED_MOTION ? 0.7 : 0.45 + 0.55 * Math.sin(timeSec * 3 + i * 1.7);
        ctx.fillStyle = `rgba(255, 248, 196, ${(night * tw * 0.75).toFixed(2)})`;
        ctx.fillRect(x + 28 + i * 17, y + 26 + ((i * 23) % 44), 2, 2);
      }
    }

    // Swimming koi fish with dark underwater shadow & wiggling tail
    for (let k = 0; k < 2; k++) {
      const ang = (REDUCED_MOTION ? 0.5 : timeSec * (0.65 + k * 0.22)) + k * 3.1;
      const kx = Math.floor(x + w * 0.5 + Math.cos(ang) * 26);
      const ky = Math.floor(y + h * 0.5 + Math.sin(ang * 1.35) * 16);
      const tail = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 8 + k * 2) * 1.5);
      ctx.fillStyle = "rgba(12, 34, 48, 0.28)";
      ctx.fillRect(kx - 1, ky + 3, 9, 3);
      ctx.fillStyle = k === 0 ? "#ff8438" : "#fff5e6";
      ctx.fillRect(kx, ky, 7, 4);
      ctx.fillRect(kx - 3, ky + 1 + tail, 3, 2);
      ctx.fillStyle = k === 0 ? "#fff2d6" : "#e84a38";
      ctx.fillRect(kx + 2, ky, 3, 2);
    }

    // Detailed notched lotus pads & layered pink lotus flowers
    const pads = [
      { px: x + 24, py: y + 54, flower: true },
      { px: x + 84, py: y + 24, flower: true },
      { px: x + 66, py: y + 64, flower: false }
    ];
    for (const pad of pads) {
      const dy = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 1.6 + pad.px) * 1);
      // Underside water shadow
      ctx.fillStyle = "rgba(14, 46, 54, 0.35)";
      ctx.fillRect(pad.px, pad.py + 3 + dy, 16, 10);
      // Pad outline + leaf tones
      ctx.fillStyle = "#184724";
      ctx.fillRect(pad.px - 1, pad.py - 1 + dy, 16, 12);
      ctx.fillStyle = "#359446";
      ctx.fillRect(pad.px, pad.py + dy, 14, 10);
      ctx.fillStyle = "#5bc45c";
      ctx.fillRect(pad.px + 2, pad.py + 1 + dy, 8, 4);
      // Characteristic lily pad notch
      ctx.fillStyle = rgbStr(waterMid);
      ctx.fillRect(pad.px + 10, pad.py + 4 + dy, 5, 2);
      if (pad.flower) {
        ctx.fillStyle = "#8a2949";
        ctx.fillRect(pad.px + 2, pad.py - 4 + dy, 10, 8);
        ctx.fillStyle = "#ff85ad";
        ctx.fillRect(pad.px + 3, pad.py - 3 + dy, 8, 6);
        ctx.fillStyle = "#ffc4da";
        ctx.fillRect(pad.px + 4, pad.py - 3 + dy, 6, 3);
        ctx.fillStyle = "#ffe566";
        ctx.fillRect(pad.px + 5, pad.py - 1 + dy, 4, 2);
      }
    }
    ctx.restore();

    // Stamp pre-rendered organic stone border & cattails on top
    ctx.drawImage(POND_RIM_CACHE, x, y);
  }

}

// Cache each facade at native pixel resolution. Keep water, smoke, highlights
// and progress markers live. Only the latest lighting/door variant is retained.
const facades = new Map();
const cropFrames = new Map();

export function drawBuilding(b, ts, timeSec, isNearby, isQuestTarget) {
  const x = b.tx * TILE;
  const y = b.ty * TILE;
  const w = b.tw * TILE;
  const h = b.th * TILE;
  const night = ts.nightFactor;

  if (b.isPond) {
    paintBuilding(ctx, b, ts, timeSec, isNearby, isQuestTarget);
  } else {
    const crops = b.id === "crops";
    const cache = crops ? cropFrames : facades;
    // The eight diagonals of the flower bed each sway by -1, 0 or 1 pixel.
    let key = b.id;
    if (crops) {
      key = 0;
      if (!REDUCED_MOTION) {
        for (let i = 0; i < 8; i++) key = key * 3 + 1 + Math.round(Math.sin(timeSec * 2 + i));
      }
    }
    const variant = crops ? 0 : (night > 0.28 ? 2 : night > 0.25 ? 1 : 0)
      + (isNearby ? 4 : 0) + (isQuestTarget ? 8 : 0);
    let item = cache.get(key);
    const pad = 16;
    if (!item || item.variant !== variant) {
      const image = makeOffscreen(w + pad * 2, h + pad * 2);
      const g = image.getContext("2d");
      g.translate(pad - x, pad - y);
      paintBuilding(g, b, ts, timeSec, isNearby, isQuestTarget);
      item = { image, variant };
      cache.set(key, item);
    }
    ctx.drawImage(item.image, x - pad, y - pad);
  }

  if (b.id === "home" && !REDUCED_MOTION) {
    for (let s = 0; s < 3; s++) {
      const p = ((timeSec * 0.48 + s * 0.33) % 1);
      const sx = Math.floor(x + w - 24 + Math.sin(p * 5 + s) * 4);
      const sy = Math.floor(y - 3 - p * 20);
      const sz = 4 + Math.floor(p * 4);
      ctx.fillStyle = `rgba(255, 250, 238, ${((1 - p) * 0.58).toFixed(2)})`;
      ctx.fillRect(sx, sy, sz, sz - 1);
    }
  }

  // Crisp 16-bit golden pixel corner brackets when player is in interaction range
  if (isNearby) {
    const pulse = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 6) * 1);
    const bx0 = x - 1 - pulse;
    const by0 = y - 1 - pulse;
    const bx1 = x + w + 1 + pulse;
    const by1 = y + h + 1 + pulse;
    const arm = 10;
    const corners = [
      [bx0, by0, 1, 1],
      [bx1, by0, -1, 1],
      [bx0, by1, 1, -1],
      [bx1, by1, -1, -1]
    ];
    for (const [cxp, cyp, sx, sy] of corners) {
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(sx > 0 ? cxp - 1 : cxp - arm - 1, cyp - 1, arm + 2, 4);
      ctx.fillRect(cxp - 1, sy > 0 ? cyp - 1 : cyp - arm - 1, 4, arm + 2);
      ctx.fillStyle = "#ffe46b";
      ctx.fillRect(sx > 0 ? cxp : cxp - arm, cyp, arm, 2);
      ctx.fillRect(cxp, sy > 0 ? cyp : cyp - arm, 2, arm);
    }
  }

  // Decluttered floating quest / visited indicators above the 5 story buildings
  if (!b.isPond) {
    const visited = progress.visited.includes(b.id);
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 4.2 + b.tx) * 2.5);
    const mx = Math.floor(x + w / 2);
    const my = (b.id === "crops" ? y - 20 : y - 9) + bob;

    if (isQuestTarget) {
      // Single primary pulsing golden beacon for the suggested next stop
      ctx.fillStyle = "rgba(255, 214, 70, 0.32)";
      ctx.fillRect(mx - 10, my - 10, 20, 20);
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(mx - 8, my - 8, 16, 15);
      ctx.fillRect(mx - 3, my + 7, 6, 3);
      ctx.fillStyle = "#ffd247";
      ctx.fillRect(mx - 6, my - 6, 12, 11);
      ctx.fillStyle = "#fff1a8";
      ctx.fillRect(mx - 6, my - 6, 12, 3);
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(mx - 1, my - 5, 2, 5);
      ctx.fillRect(mx - 1, my + 2, 2, 2);
    } else if (!visited) {
      // Subtle cream-gold sparkle diamond (no loud duplicate '!' clutter)
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(mx - 4, my - 2, 8, 4);
      ctx.fillRect(mx - 2, my - 4, 4, 8);
      ctx.fillStyle = "#fff0a8";
      ctx.fillRect(mx - 2, my - 2, 4, 4);
    } else {
      // Calm emerald checkmark seal
      ctx.fillStyle = "#193f19";
      ctx.fillRect(mx - 6, my - 6, 12, 12);
      ctx.fillStyle = "#6cd45d";
      ctx.fillRect(mx - 4, my - 4, 8, 8);
      ctx.fillStyle = "#133313";
      ctx.fillRect(mx - 2, my, 2, 2);
      ctx.fillRect(mx, my + 1, 2, 2);
      ctx.fillRect(mx + 1, my - 2, 2, 3);
    }
  }
}

export function drawTree(t, timeSec) {
  if (t.kind === "oak") {
    ctx.drawImage(SPRITES.oak, Math.round(t.x - 38), Math.round(t.y - 68));
    if (REDUCED_MOTION) return;
    // Stagger two drifting leaves without allocating persistent particles.
    for (let i = 0; i < 2; i++) {
      const phase = (timeSec / 6 + i * 0.5) % 1;
      if (phase > 0.72) continue;
      const x = Math.round(t.x - 19 + i * 34 + phase * 21 + Math.sin(phase * 13) * 6);
      const y = Math.round(t.y - 34 + phase * 66);
      ctx.globalAlpha = Math.min(1, phase * 12, (0.72 - phase) * 10);
      ctx.fillStyle = "#5a702b";
      ctx.fillRect(x, y, 4, 2);
      ctx.fillStyle = "#e7d755";
      ctx.fillRect(x + (Math.sin(phase * 19) > 0 ? 0 : 2), y - 1, 2, 2);
    }
    ctx.globalAlpha = 1;
  } else if (t.kind === "bush") {
    ctx.drawImage(SPRITES.bush, Math.round(t.x - 14), Math.round(t.y - 16));
  } else {
    ctx.drawImage(SPRITES.pine, Math.round(t.x - 21), Math.round(t.y - 49));
  }
}
