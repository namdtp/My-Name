import { makeOffscreen, hash2, INK_OUTLINE } from "./terrain.js";
import { ROOM_W, ROOM_H } from "../data/world.js";

function drawPottedPlant(g, cx, cy, style = "palm") {
  // Soft oval floor shadow
  g.fillStyle = "rgba(38, 22, 12, 0.28)";
  g.fillRect(cx - 10, cy + 7, 20, 4);
  g.fillRect(cx - 8, cy + 5, 16, 7);

  // White ribbed ceramic planter pot
  g.fillStyle = INK_OUTLINE;
  g.fillRect(cx - 8, cy - 3, 16, 12);
  g.fillRect(cx - 7, cy + 9, 14, 2);
  g.fillStyle = "#e8ecf2";
  g.fillRect(cx - 7, cy - 2, 14, 10);
  g.fillStyle = "#c2cad6";
  g.fillRect(cx - 7, cy + 4, 14, 4);
  g.fillRect(cx + 3, cy - 2, 4, 10);
  g.fillStyle = "#ffffff";
  g.fillRect(cx - 5, cy - 1, 3, 7);
  // Rich potting soil rim
  g.fillStyle = "#54331d";
  g.fillRect(cx - 6, cy - 2, 12, 3);

  if (style === "palm") {
    // Trunk stem
    g.fillStyle = INK_OUTLINE;
    g.fillRect(cx - 3, cy - 12, 6, 11);
    g.fillStyle = "#966138";
    g.fillRect(cx - 2, cy - 11, 4, 10);
    g.fillStyle = "#ba7e4c";
    g.fillRect(cx - 1, cy - 11, 2, 9);
    // Fanning lush green palm fronds
    const fronds = [
      [-13, -18, 9, 3], [-10, -22, 8, 3], [-3, -25, 6, 4],
      [4, -22, 8, 3],   [5, -18, 9, 3],   [-11, -13, 8, 3], [4, -13, 8, 3]
    ];
    for (const [dx, dy, w, h] of fronds) {
      g.fillStyle = INK_OUTLINE;
      g.fillRect(cx + dx - 1, cy + dy - 1, w + 2, h + 2);
    }
    for (const [dx, dy, w, h] of fronds) {
      g.fillStyle = "#3f8f3f";
      g.fillRect(cx + dx, cy + dy, w, h);
      g.fillStyle = "#7ed65c";
      g.fillRect(cx + dx + 1, cy + dy, Math.max(2, w - 3), 1);
    }
  } else {
    // Broad tropical leaves (reference bottom-right plant)
    const leaves = [
      [-11, -19, 8, 6], [-5, -26, 7, 10], [3, -24, 8, 9],
      [6, -15, 8, 6],   [-9, -11, 7, 6]
    ];
    for (const [dx, dy, w, h] of leaves) {
      g.fillStyle = INK_OUTLINE;
      g.fillRect(cx + dx - 1, cy + dy - 1, w + 2, h + 2);
    }
    for (const [dx, dy, w, h] of leaves) {
      g.fillStyle = "#489941";
      g.fillRect(cx + dx, cy + dy, w, h);
      g.fillStyle = "#95e665";
      g.fillRect(cx + dx + 1, cy + dy + 1, Math.max(2, w - 3), Math.max(1, h - 3));
    }
    // Center stems
    g.fillStyle = "#2b6b30";
    g.fillRect(cx - 1, cy - 16, 2, 15);
  }
}

function buildRoomHomeCache() {
  const c = makeOffscreen(ROOM_W, ROOM_H);
  const g = c.getContext("2d");

  // Clean pitch-black cutaway void outside living room (matching reference image)
  g.fillStyle = "#08070d";
  g.fillRect(0, 0, ROOM_W, ROOM_H);

  // 1. Cutaway Wooden Outer Wall Frame (Main Room: x 18..258, y 26..294 + Right Entryway Vestibule: x 254..304, y 112..216)
  // Outer dark silhouette
  g.fillStyle = "#140e12";
  g.fillRect(17, 25, 242, 270);
  g.fillRect(253, 111, 52, 106);

  // Crisp mid-tone warm wood wall rim (cutaway cross-section)
  g.fillStyle = "#8c5734";
  g.fillRect(18, 26, 240, 268);
  g.fillRect(254, 112, 50, 104);
  g.fillStyle = "#b57a4c";
  g.fillRect(19, 27, 238, 2);
  g.fillRect(19, 27, 2, 266);
  g.fillRect(255, 113, 48, 2);

  // Inner cutaway recess dark edge
  g.fillStyle = "#26160e";
  g.fillRect(21, 29, 234, 262);
  g.fillRect(254, 115, 47, 98);

  // 2. Botanical Sage-Green Back Wall (Main: x 22..254, y 30..98; Vestibule: x 254..300, y 116..168)
  g.fillStyle = "#4d7d60";
  g.fillRect(22, 30, 232, 68);
  g.fillRect(254, 116, 46, 52);

  // Subtle corner shading & plaster dither near ceiling rim (reference wall patina!)
  g.fillStyle = "#3e694f";
  g.fillRect(22, 30, 232, 4);
  g.fillRect(22, 30, 5, 68);
  g.fillRect(249, 30, 5, 68);
  g.fillRect(254, 116, 46, 4);
  g.fillRect(296, 116, 4, 52);
  for (let x = 26; x < 250; x += 6) {
    if (hash2(x, 33) > 0.45) {
      g.fillStyle = "#447055";
      g.fillRect(x, 34, 3, 2);
    }
  }
  for (let x = 258; x < 296; x += 5) {
    if (hash2(x, 120) > 0.45) {
      g.fillStyle = "#447055";
      g.fillRect(x, 120, 3, 2);
    }
  }

  // Crisp baseboard molding trim between sage wall & oak floor
  g.fillStyle = "#2b190f";
  g.fillRect(22, 95, 232, 3);
  g.fillStyle = "#e3d6b8";
  g.fillRect(22, 96, 232, 2);
  g.fillStyle = "#2b190f";
  g.fillRect(254, 165, 46, 3);
  g.fillStyle = "#e3d6b8";
  g.fillRect(254, 166, 46, 2);

  // 3. Vertical Honey-Oak Hardwood Floorboards (Main: x 22..254, y 98..290; Vestibule: x 254..300, y 168..212)
  const plankCols = ["#c78b52", "#be8148", "#d1955c", "#c2854c", "#b87b44"];
  for (let col = 0; col < 35; col++) {
    const px = 22 + col * 8;
    const pw = Math.min(8, 300 - px);
    if (pw <= 0) break;
    const isVestibule = px >= 254;
    const yStart = isVestibule ? 168 : 98;
    const yEnd = isVestibule ? 212 : 290;
    const stagger = (col % 2) * 18 + (col % 3) * 9;
    let y = yStart - stagger;
    let idx = 0;
    while (y < yEnd) {
      const ph = 28 + Math.floor(hash2(col, idx) * 16);
      const sy = Math.max(yStart, y);
      const ey = Math.min(yEnd, y + ph);
      if (ey > sy) {
        g.fillStyle = plankCols[Math.floor(hash2(col * 3 + 7, idx + 11) * plankCols.length)];
        g.fillRect(px, sy, pw, ey - sy);
        // Subtle sunlit vertical grain highlight
        g.fillStyle = "rgba(255, 235, 198, 0.14)";
        g.fillRect(px + 1, sy, 1, ey - sy);
        // Clean plank seams
        g.fillStyle = "#7a4a26";
        g.fillRect(px, sy, 1, ey - sy);
        if (y >= yStart) g.fillRect(px, sy, pw, 1);
      }
      y += ph;
      idx++;
    }
  }
  // Soft wall ambient occlusion on floor edges
  g.fillStyle = "rgba(32, 18, 10, 0.22)";
  g.fillRect(22, 98, 232, 4);
  g.fillRect(22, 98, 3, 192);
  g.fillRect(254, 168, 46, 3);

  // 4. Right Entryway Vestibule Props (matching reference image: hooks, yellow raincoat, satchel, welcome mat)
  // Dark button hook & brass coat hook with yellow jacket/hoodie hanging on sage wall
  g.fillStyle = INK_OUTLINE;
  g.fillRect(267, 140, 5, 5);
  g.fillStyle = "#525866";
  g.fillRect(268, 141, 3, 3);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(281, 138, 6, 5);
  g.fillRect(277, 143, 14, 17);
  g.fillStyle = "#e8b931";
  g.fillRect(278, 144, 12, 15);
  g.fillStyle = "#ffe066";
  g.fillRect(280, 144, 4, 13);
  g.fillStyle = "#b8821d";
  g.fillRect(285, 147, 2, 12);
  // Warm tan satchel / bag resting near vestibule entrance
  g.fillStyle = INK_OUTLINE;
  g.fillRect(257, 169, 18, 10);
  g.fillStyle = "#bd743c";
  g.fillRect(258, 170, 16, 8);
  g.fillStyle = "#de9557";
  g.fillRect(259, 170, 14, 3);
  g.fillStyle = "#ffd966";
  g.fillRect(265, 174, 2, 2);
  // Cream chevron woven welcome mat (x: 258..296, y: 184..206)
  g.fillStyle = "#a38258";
  g.fillRect(257, 183, 40, 24);
  g.fillStyle = "#f2ebd7";
  g.fillRect(258, 184, 38, 22);
  g.fillStyle = "#d4c39e";
  for (let rx = 260; rx < 294; rx += 4) {
    for (let ry = 186; ry < 204; ry += 4) {
      g.fillRect(rx, ry, 2, 2);
      g.fillRect(rx + 2, ry + 2, 2, 2);
    }
  }
  // Open bright threshold strip along far right doorway edge (x: 299..304, y: 168..212)
  g.fillStyle = "#c8eb88";
  g.fillRect(299, 168, 5, 44);
  g.fillStyle = "#eef7ba";
  g.fillRect(300, 170, 3, 40);

  // 5. Wall Gallery Art + Nam's Todolist Board on Sage Back Wall (above Sofa)
  // Left small framed botanical print (x: 112..126, y: 46..64)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(112, 46, 14, 18);
  g.fillStyle = "#f5f0e1";
  g.fillRect(113, 47, 12, 16);
  g.fillStyle = "#4d8759";
  g.fillRect(115, 49, 8, 12);
  g.fillStyle = "#a3e089";
  g.fillRect(117, 51, 4, 6);
  // Tall minimalist sunrise print (x: 129..142, y: 38..62)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(129, 38, 13, 24);
  g.fillStyle = "#f5f0e1";
  g.fillRect(130, 39, 11, 22);
  g.fillStyle = "#d99252";
  g.fillRect(132, 41, 7, 10);
  g.fillStyle = "#a3b5c4";
  g.fillRect(132, 51, 7, 8);
  // Nam's Interactive Todolist Board framed neatly right above center of Sofa (x: 145..170, y: 39..75)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(145, 39, 25, 36);
  g.fillStyle = "#8c562c";
  g.fillRect(146, 40, 23, 34);
  g.fillStyle = "#c78b4e";
  g.fillRect(148, 42, 19, 30);
  g.fillStyle = "#fff9e6";
  g.fillRect(149, 43, 17, 28);
  // Red thumbtack & green/amber checklist rows
  g.fillStyle = "#d94338";
  g.fillRect(156, 42, 3, 2);
  g.fillStyle = "#b07136";
  g.fillRect(151, 46, 13, 2);
  for (let r = 0; r < 3; r++) {
    const ry = 50 + r * 4;
    g.fillStyle = "#3ea847";
    g.fillRect(151, ry, 2, 2);
    g.fillStyle = "#7a6855";
    g.fillRect(155, ry + 1, 9 - (r % 2), 1);
  }
  for (let r = 0; r < 2; r++) {
    const ry = 62 + r * 4;
    g.fillStyle = "#e09b2d";
    g.fillRect(151, ry, 2, 2);
    g.fillStyle = "#523d2d";
    g.fillRect(155, ry + 1, 8, 1);
  }
  // Right small framed mountain/sunset print (x: 173..191, y: 47..71)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(173, 47, 18, 24);
  g.fillStyle = "#f5f0e1";
  g.fillRect(174, 48, 16, 22);
  g.fillStyle = "#e88a54";
  g.fillRect(179, 52, 6, 6);
  g.fillStyle = "#91a2b5";
  g.fillRect(176, 60, 12, 8);
  g.fillStyle = "#6c7c91";
  g.fillRect(178, 58, 8, 4);

  // 6. Back-Left: Tall Narrow Wooden Bookshelf (x: 25..47, y: 54..116 — matching reference left shelf!)
  g.fillStyle = "rgba(32, 18, 10, 0.28)";
  g.fillRect(26, 114, 21, 5);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(25, 54, 22, 62);
  g.fillStyle = "#8a562d";
  g.fillRect(26, 55, 20, 60);
  g.fillStyle = "#b87c49";
  g.fillRect(26, 55, 20, 6);
  // 4 neat colorful book cubbies
  const shelfRows = [64, 77, 90, 103];
  const bookPalette = ["#c94f4f", "#4e83b5", "#e0a943", "#499962", "#895da6", "#d97043", "#3b7d78", "#f0dfb0"];
  shelfRows.forEach((sy, rIdx) => {
    g.fillStyle = "#362015";
    g.fillRect(28, sy, 16, 10);
    g.fillStyle = "#a3693a";
    g.fillRect(28, sy + 10, 16, 2);
    for (let b = 0; b < 5; b++) {
      const bx = 29 + b * 3;
      const bh = 7 + ((b + rIdx) % 3);
      g.fillStyle = bookPalette[(b + rIdx * 3) % bookPalette.length];
      g.fillRect(bx, sy + 10 - bh, 2, bh);
    }
  });

  // 7. Back-Center-Left: Wide Window Frame (x: 54..102, y: 42..80 — dynamic sky & leaves drawn live)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(51, 39, 54, 3);
  g.fillStyle = "#d9a252";
  g.fillRect(52, 40, 52, 1); // Curtain rod
  g.fillStyle = INK_OUTLINE;
  g.fillRect(54, 42, 48, 38);
  g.fillStyle = "#c98542";
  g.fillRect(55, 43, 46, 36);
  g.fillStyle = "#f0be73";
  g.fillRect(55, 76, 46, 3); // Window sill

  // 8. Back-Center: Plush 3-Seater Charcoal/Slate Sofa (x: 112..192, y: 84..122 — direct nod to reference sofa!)
  g.fillStyle = "rgba(28, 16, 10, 0.30)";
  g.fillRect(113, 119, 79, 5);
  // Short dark wood feet
  g.fillStyle = INK_OUTLINE;
  g.fillRect(114, 119, 5, 4);
  g.fillRect(185, 119, 5, 4);
  // Main silhouette
  g.fillStyle = INK_OUTLINE;
  g.fillRect(112, 84, 80, 37);
  // 3 tufted backrest cushions
  g.fillStyle = "#4c5163";
  g.fillRect(114, 85, 76, 17);
  g.fillStyle = "#697087";
  g.fillRect(118, 86, 21, 13);
  g.fillRect(141, 86, 22, 13);
  g.fillRect(165, 86, 21, 13);
  g.fillStyle = "#858da6";
  g.fillRect(119, 87, 19, 3);
  g.fillRect(142, 87, 20, 3);
  g.fillRect(166, 87, 19, 3);
  // Cushion divider seams
  g.fillStyle = "#323645";
  g.fillRect(139, 86, 2, 15);
  g.fillRect(163, 86, 2, 15);
  // 3 deep seat cushions
  g.fillStyle = "#5c6278";
  g.fillRect(118, 102, 68, 14);
  g.fillStyle = "#767e96";
  g.fillRect(119, 103, 20, 9);
  g.fillRect(141, 103, 22, 9);
  g.fillRect(165, 103, 20, 9);
  g.fillStyle = "#323645";
  g.fillRect(139, 103, 2, 13);
  g.fillRect(163, 103, 2, 13);
  // Front skirt
  g.fillStyle = "#3d4252";
  g.fillRect(114, 116, 76, 4);
  // Rolled side armrests
  g.fillStyle = "#5a6075";
  g.fillRect(113, 91, 6, 26);
  g.fillRect(185, 91, 6, 26);
  g.fillStyle = "#858da6";
  g.fillRect(114, 92, 4, 8);
  g.fillRect(186, 92, 4, 8);
  // Two cozy botanical throw pillows on right side (exact reference touch!)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(167, 94, 10, 10);
  g.fillRect(176, 97, 9, 9);
  g.fillStyle = "#4f9464";
  g.fillRect(168, 95, 8, 8);
  g.fillStyle = "#75bd8b";
  g.fillRect(169, 96, 4, 3);
  g.fillStyle = "#eef2e6";
  g.fillRect(177, 98, 7, 7);
  g.fillStyle = "#487a58";
  g.fillRect(177, 100, 7, 1);
  g.fillRect(177, 103, 7, 1);

  // Standing Floor Lamp right next to sofa (x: 195..211, y: 68..119 — reference floor lamp!)
  g.fillStyle = "rgba(28, 16, 10, 0.28)";
  g.fillRect(197, 116, 12, 4);
  // Lamp base & pole
  g.fillStyle = INK_OUTLINE;
  g.fillRect(197, 111, 12, 7);
  g.fillRect(201, 86, 4, 26);
  g.fillStyle = "#5a6075";
  g.fillRect(198, 112, 10, 5);
  g.fillStyle = "#7d849c";
  g.fillRect(199, 112, 5, 2);
  g.fillStyle = "#494e61";
  g.fillRect(202, 86, 2, 26);
  // White pleated cylinder lampshade with glowing warm bulb visible inside top
  g.fillStyle = INK_OUTLINE;
  g.fillRect(195, 69, 16, 18);
  g.fillStyle = "#dce3ed";
  g.fillRect(196, 70, 14, 16);
  g.fillStyle = "#ffffff";
  g.fillRect(198, 70, 4, 15);
  g.fillStyle = "#b8c2d1";
  g.fillRect(206, 70, 4, 15);
  g.fillStyle = "#fff5ba";
  g.fillRect(200, 72, 6, 4);
  g.fillStyle = "#ffd647";
  g.fillRect(202, 73, 2, 2);

  // 9. Back-Right: Illuminated Aquarium on Walnut Stand (x: 214..252, y: 64..118)
  g.fillStyle = "rgba(28, 16, 10, 0.28)";
  g.fillRect(215, 116, 37, 5);
  // Lower walnut aquarium stand cabinet
  g.fillStyle = INK_OUTLINE;
  g.fillRect(214, 92, 38, 26);
  g.fillStyle = "#6e462b";
  g.fillRect(215, 93, 36, 24);
  g.fillStyle = "#915f3b";
  g.fillRect(215, 93, 36, 3);
  g.fillStyle = "#54331d";
  g.fillRect(232, 96, 2, 20);
  g.fillStyle = "#7d5133";
  g.fillRect(218, 98, 12, 16);
  g.fillRect(236, 98, 12, 16);
  g.fillStyle = "#f5d06e";
  g.fillRect(228, 105, 1, 3);
  g.fillRect(237, 105, 1, 3);
  // Upper glass tank frame & LED hood (fish/water/food animated live in interior.js)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(214, 63, 38, 30);
  g.fillStyle = "#2d3442";
  g.fillRect(215, 64, 36, 4);
  g.fillStyle = "#9ef5ff";
  g.fillRect(218, 67, 30, 1);
  g.fillStyle = "#195a73";
  g.fillRect(216, 68, 34, 23);

  // 10. Center Cream Striped Woven Rug with Fringes (x: 108..198, y: 140..208 — reference rug!)
  g.fillStyle = "#efe6ce";
  for (let fy = 142; fy <= 205; fy += 3) {
    g.fillRect(105, fy, 3, 2);
    g.fillRect(198, fy, 3, 2);
  }
  g.fillStyle = "#bda986";
  g.fillRect(108, 140, 90, 68);
  g.fillStyle = "#f5efe0";
  g.fillRect(109, 141, 88, 66);
  for (let rx = 111; rx < 195; rx += 4) {
    g.fillStyle = "#e6dbc3";
    g.fillRect(rx, 142, 2, 64);
  }
  for (let ry = 144; ry < 204; ry += 6) {
    g.fillStyle = "rgba(176, 152, 114, 0.24)";
    g.fillRect(110, ry, 86, 1);
  }

  // 11. Left Wall Mid: Nam's Tidy Work Desk (x: 25..64, y: 138..184) + Stool (x: 64..73)
  g.fillStyle = "rgba(28, 16, 10, 0.28)";
  g.fillRect(26, 181, 44, 5);
  // Desk legs & oak slab facing left wall
  g.fillStyle = INK_OUTLINE;
  g.fillRect(25, 138, 38, 45);
  g.fillStyle = "#b87a42";
  g.fillRect(26, 139, 36, 43);
  g.fillStyle = "#d99d60";
  g.fillRect(27, 140, 34, 38);
  g.fillStyle = "#8a5429";
  g.fillRect(26, 178, 36, 4);
  // Sleek side-angled monitor on left side of desk (live code glint in interior.js)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(28, 147, 13, 26);
  g.fillStyle = "#3f4657";
  g.fillRect(29, 148, 11, 24);
  g.fillStyle = "#1b333b";
  g.fillRect(34, 150, 5, 20);
  // Mini mechanical keyboard & mouse
  g.fillStyle = "#f2ece0";
  g.fillRect(45, 150, 8, 18);
  g.fillStyle = "#9e9688";
  g.fillRect(47, 152, 4, 14);
  g.fillStyle = "#e6e0d4";
  g.fillRect(47, 171, 5, 4);
  // Warm amber desk lamp at top corner of desk
  g.fillStyle = INK_OUTLINE;
  g.fillRect(46, 140, 10, 8);
  g.fillStyle = "#e3a642";
  g.fillRect(47, 141, 8, 6);
  g.fillStyle = "#fff1a8";
  g.fillRect(49, 142, 4, 4);
  // Tidy wooden desk stool beside desk
  g.fillStyle = INK_OUTLINE;
  g.fillRect(64, 155, 10, 14);
  g.fillStyle = "#784624";
  g.fillRect(65, 164, 8, 4);
  g.fillStyle = "#cc925a";
  g.fillRect(65, 156, 8, 9);

  // 12. Left Wall Lower: Cozy 16-bit Retro Arcade Cabinet (x: 25..59, y: 210..266) + Round Stool (x: 60..67)
  g.fillStyle = "rgba(28, 16, 10, 0.30)";
  g.fillRect(26, 263, 42, 5);
  // Deep indigo-cherry arcade cabinet side profile facing right into the room
  g.fillStyle = INK_OUTLINE;
  g.fillRect(25, 210, 34, 56);
  g.fillStyle = "#35284a"; // Main side housing
  g.fillRect(26, 211, 32, 54);
  // Warm cherry-red arcade side trim & racing stripe
  g.fillStyle = "#c94048";
  g.fillRect(26, 211, 14, 54);
  g.fillStyle = "#e85d64";
  g.fillRect(27, 212, 3, 52);
  g.fillStyle = "#ffd257"; // Golden retro stripe
  g.fillRect(36, 212, 2, 52);
  // Illuminated arcade marquee header bar on top-right overhang
  g.fillStyle = INK_OUTLINE;
  g.fillRect(40, 211, 19, 10);
  g.fillStyle = "#201730";
  g.fillRect(41, 212, 17, 8);
  g.fillStyle = "#ff5c77";
  g.fillRect(43, 214, 3, 4);
  g.fillStyle = "#ffd859";
  g.fillRect(47, 214, 3, 4);
  g.fillStyle = "#5ee0b0";
  g.fillRect(51, 214, 3, 4);
  g.fillStyle = "#6bc7ff";
  g.fillRect(55, 214, 2, 4);
  // Recessed CRT screen bezel facing right (live animated falling blocks drawn in interior.js!)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(41, 222, 17, 24);
  g.fillStyle = "#162038";
  g.fillRect(42, 223, 15, 22);
  // Slanted control deck protruding slightly to the right with joystick & buttons
  g.fillStyle = INK_OUTLINE;
  g.fillRect(42, 246, 18, 9);
  g.fillStyle = "#4d3c69";
  g.fillRect(43, 247, 16, 7);
  g.fillStyle = "#6c598f";
  g.fillRect(43, 247, 16, 2);
  // Ball-top red joystick & 2 colorful arcade buttons (yellow & mint)
  g.fillStyle = "#d9dce6";
  g.fillRect(47, 249, 2, 3);
  g.fillStyle = "#ff4d5a";
  g.fillRect(46, 247, 4, 3);
  g.fillStyle = "#ffd859";
  g.fillRect(52, 250, 2, 2);
  g.fillStyle = "#62eb9d";
  g.fillRect(56, 249, 2, 2);
  // Lower cabinet front panel & glowing red coin return slot
  g.fillStyle = "#261d36";
  g.fillRect(42, 255, 16, 10);
  g.fillStyle = "#45375e";
  g.fillRect(44, 257, 12, 6);
  g.fillStyle = "#ff5c66";
  g.fillRect(46, 259, 3, 2);
  g.fillStyle = "#ffd859";
  g.fillRect(51, 259, 2, 2);
  // Round retro arcade stool right in front of the control deck (x: 60..67, y: 232..246)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(60, 232, 8, 14);
  g.fillStyle = "#8a502c";
  g.fillRect(61, 241, 6, 4);
  g.fillStyle = "#d95757";
  g.fillRect(61, 233, 6, 9);
  g.fillStyle = "#ff8585";
  g.fillRect(62, 234, 2, 7);

  // 13. Bottom Center Facing Sofa: Back-Facing Flat-Screen TV on Oak Console + 2 Lush Potted Plants!
  // Flanking white-pot plants (exact reference symmetry!)
  drawPottedPlant(g, 102, 260, "palm");
  drawPottedPlant(g, 204, 260, "tropical");

  // Cute power strip & TV cable behind TV console (exact signature detail from reference image!)
  g.fillStyle = "#26232e";
  g.fillRect(131, 254, 1, 26);
  g.fillRect(131, 279, 13, 1);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(143, 276, 17, 7);
  g.fillStyle = "#f2efe6";
  g.fillRect(144, 277, 15, 5);
  g.fillStyle = "#d94b4b";
  g.fillRect(146, 279, 2, 2);
  g.fillStyle = "#6e6a73";
  g.fillRect(150, 279, 2, 2);
  g.fillRect(154, 279, 2, 2);

  // Oak TV media console (x: 128..178, y: 250..274)
  g.fillStyle = "rgba(28, 16, 10, 0.30)";
  g.fillRect(129, 271, 48, 5);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(128, 250, 50, 24);
  g.fillStyle = "#b57a44";
  g.fillRect(129, 251, 48, 22);
  g.fillStyle = "#d99d60";
  g.fillRect(129, 251, 48, 6);
  g.fillStyle = "#8a552a";
  g.fillRect(129, 266, 48, 7);

  // Flat-Screen TV Back Casing Facing UP toward the Sofa (x: 123..183, y: 221..255)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(147, 247, 12, 8); // Central neck stand
  g.fillRect(140, 253, 26, 4); // Pedestal foot on console
  g.fillStyle = "#4d5263";
  g.fillRect(148, 248, 10, 6);
  g.fillStyle = "#686e82";
  g.fillRect(141, 254, 24, 2);

  // Main TV back shell (sleek dark slate matching reference TV!)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(123, 221, 60, 28);
  g.fillStyle = "#52586b";
  g.fillRect(124, 222, 58, 26);
  g.fillStyle = "#6e768c";
  g.fillRect(125, 223, 56, 3); // Top bezel highlight
  g.fillStyle = "#3f4454";
  g.fillRect(129, 228, 48, 16); // Recessed rear vent/VESA panel
  g.fillStyle = "#5a6175";
  g.fillRect(131, 230, 44, 12);
  // Tiny side input jack port panel on left back edge (reference detail!)
  g.fillStyle = "#2b2f3b";
  g.fillRect(126, 231, 3, 12);
  g.fillStyle = "#8c94ab";
  g.fillRect(127, 233, 1, 2);
  g.fillRect(127, 237, 1, 2);
  g.fillRect(127, 240, 1, 2);

  return c;
}

export const roomHomeCache = buildRoomHomeCache();
