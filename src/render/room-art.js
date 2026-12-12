import { makeOffscreen, hash2, INK_OUTLINE } from "./terrain.js";
import { ROOM_W, ROOM_H } from "../data/world.js";

function buildRoomHomeCache() {
  const c = makeOffscreen(ROOM_W, ROOM_H);
  const g = c.getContext("2d");

  // Deep Eastward cutaway void
  g.fillStyle = "#0b0912";
  g.fillRect(0, 0, ROOM_W, ROOM_H);

  // 1. Cutaway gabled attic roof (y: 10..54, x: 30..290)
  for (let row = 0; row <= 44; row++) {
    const y = 10 + row;
    const half = Math.round(10 + (row / 44) * 120);
    const lx = 160 - half;
    const rx = 160 + half;
    // Outer dark border & timber trim
    g.fillStyle = "#160f1c";
    g.fillRect(lx - 2, y, (rx - lx) + 4, 1);
    g.fillStyle = row < 5 ? "#6e4432" : "#4a2d21";
    g.fillRect(lx, y, rx - lx, 1);
    // Inner sloped attic plaster/wood wall
    if (row >= 7) {
      const innerHalf = Math.max(0, half - 9);
      g.fillStyle = row < 20 ? "#685143" : "#785f4f";
      g.fillRect(160 - innerHalf, y, innerHalf * 2, 1);
    }
  }
  // Subtle attic beam seams on inner gable
  g.fillStyle = "#543d32";
  g.fillRect(108, 36, 2, 18);
  g.fillRect(210, 36, 2, 18);

  // Outer cutaway dark side frames & floor box outline
  g.fillStyle = "#160f1c";
  g.fillRect(30, 52, 260, 260);
  g.fillStyle = "#4a2d21";
  g.fillRect(32, 52, 256, 204);
  g.fillStyle = "#6e4432";
  g.fillRect(34, 52, 252, 2);
  g.fillRect(34, 252, 252, 3);

  // Exposed attic rafters along upper rim (y: 54..63)
  g.fillStyle = "#5c341d";
  g.fillRect(38, 54, 244, 10);
  for (let x = 42; x < 276; x += 14) {
    g.fillStyle = "#915931";
    g.fillRect(x, 55, 8, 7);
    g.fillStyle = "#b57441";
    g.fillRect(x + 1, 55, 5, 3);
  }
  g.fillStyle = "#2b160c";
  g.fillRect(38, 62, 244, 2);

  // 2. Back plaster wall & wainscoting (x: 38..282, y: 64..118)
  g.fillStyle = "#a39782";
  g.fillRect(38, 64, 244, 38);
  // Subtle wall plaster texture & architectural panels
  for (let y = 66; y < 100; y += 4) {
    for (let x = 42; x < 278; x += 6) {
      if (hash2(x, y) > 0.65) {
        g.fillStyle = hash2(x + 7, y) > 0.5 ? "#968a75" : "#b0a48e";
        g.fillRect(x, y, 4, 2);
      }
    }
  }
  // Recessed wall panel frames
  g.strokeStyle = "#7a6f5e";
  g.lineWidth = 1;
  g.strokeRect(46.5, 67.5, 34, 30);
  g.strokeRect(138.5, 67.5, 16, 30);
  g.strokeRect(166.5, 67.5, 48, 30);
  g.strokeRect(220.5, 67.5, 50, 30);

  // Central vertical timber support beam (peak -> floor edge)
  g.fillStyle = "#2b160c";
  g.fillRect(154, 18, 12, 100);
  g.fillStyle = "#8a522c";
  g.fillRect(155, 18, 10, 99);
  g.fillStyle = "#ad6d3e";
  g.fillRect(156, 20, 4, 96);
  g.fillStyle = "#5c3318";
  g.fillRect(162, 20, 3, 96);
  // Electrical outlet plate on central beam
  g.fillStyle = "#dfd7c3";
  g.fillRect(157, 108, 6, 6);
  g.fillStyle = "#4d433b";
  g.fillRect(158, 110, 1, 2);
  g.fillRect(161, 110, 1, 2);

  // Wainscoting wood paneling (y: 102..118)
  g.fillStyle = "#6e4429";
  g.fillRect(38, 102, 244, 16);
  g.fillStyle = "#8c5936";
  g.fillRect(38, 102, 244, 3);
  g.fillStyle = "#3b2113";
  g.fillRect(38, 101, 244, 1);
  g.fillRect(38, 117, 244, 2);
  for (let x = 44; x < 280; x += 12) {
    g.fillStyle = "#4f2d19";
    g.fillRect(x, 105, 1, 12);
  }

  // Signature Eastward ceiling copper & teal pipes
  g.fillStyle = INK_OUTLINE;
  g.fillRect(51, 67, 7, 25);
  g.fillRect(51, 66, 26, 7);
  g.fillRect(71, 44, 7, 29);
  g.fillRect(71, 44, 158, 7);
  // Copper pipe
  g.fillStyle = "#b8483c";
  g.fillRect(52, 68, 4, 23);
  g.fillRect(52, 68, 22, 4);
  g.fillRect(72, 46, 4, 26);
  g.fillRect(72, 46, 155, 4);
  g.fillStyle = "#e37262";
  g.fillRect(74, 47, 151, 1);
  // Parallel teal conduit
  g.fillStyle = "#2d7564";
  g.fillRect(75, 49, 148, 3);
  g.fillStyle = "#52b39c";
  g.fillRect(75, 49, 148, 1);
  // Small ceiling vent box
  g.fillStyle = INK_OUTLINE;
  g.fillRect(198, 36, 14, 13);
  g.fillStyle = "#b5aba0";
  g.fillRect(199, 37, 12, 11);
  g.fillStyle = "#544c47";
  g.fillRect(201, 39, 2, 7);
  g.fillRect(204, 39, 2, 7);
  g.fillRect(207, 39, 2, 7);

  // Sticky notes & wall posters
  g.fillStyle = "#2b180c";
  g.fillRect(67, 73, 10, 12);
  g.fillStyle = "#f2df9e";
  g.fillRect(68, 74, 8, 10);
  g.fillStyle = "#a38d58";
  g.fillRect(69, 77, 6, 1);
  g.fillRect(69, 80, 5, 1);

  // Nam's Todolist Corkboard mounted on back wall (interactive! x: 137..165, y: 68..105)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(137, 68, 28, 37);
  g.fillStyle = "#8a5229";
  g.fillRect(138, 69, 26, 35);
  g.fillStyle = "#c2864b";
  g.fillRect(140, 71, 22, 31);
  // Pinned cream checklist paper sheet
  g.fillStyle = "#5c3518";
  g.fillRect(142, 74, 18, 25);
  g.fillStyle = "#fff8df";
  g.fillRect(142, 73, 17, 25);
  // Red thumbtack at top center
  g.fillStyle = "#d94338";
  g.fillRect(149, 72, 3, 3);
  g.fillStyle = "#ff998f";
  g.fillRect(149, 72, 1, 1);
  // Header strip + green checkmarks & amber pending boxes
  g.fillStyle = "#b07136";
  g.fillRect(144, 76, 13, 2);
  // 3 done rows (green dot + line)
  for (let r = 0; r < 3; r++) {
    const ry = 80 + r * 4;
    g.fillStyle = "#3ea847";
    g.fillRect(144, ry, 2, 2);
    g.fillStyle = "#7a6855";
    g.fillRect(148, ry + 1, 9 - (r % 2), 1);
  }
  // 2 pending rows (amber box + line)
  for (let r = 0; r < 2; r++) {
    const ry = 92 + r * 4;
    g.fillStyle = "#e09b2d";
    g.fillRect(144, ry, 2, 2);
    g.fillStyle = "#523d2d";
    g.fillRect(148, ry + 1, 8 + (r % 2), 1);
  }

  // Warning yellow sticker right of bookshelf
  g.fillStyle = INK_OUTLINE;
  g.fillRect(222, 95, 10, 10);
  g.fillStyle = "#f2cc41";
  g.fillRect(223, 96, 8, 8);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(226, 98, 2, 3);
  g.fillRect(226, 102, 2, 1);

  // 3 Edison wall bulbs on left & right walls
  const bulbYs = [68, 79, 90];
  for (const by of bulbYs) {
    // Left bulb
    g.fillStyle = INK_OUTLINE;
    g.fillRect(40, by, 8, 9);
    g.fillStyle = "#8f6331";
    g.fillRect(41, by + 1, 6, 2);
    g.fillStyle = "#ffdb78";
    g.fillRect(41, by + 3, 6, 5);
    g.fillStyle = "#fff9db";
    g.fillRect(43, by + 4, 2, 3);
    // Right bulb
    g.fillStyle = INK_OUTLINE;
    g.fillRect(272, by, 8, 9);
    g.fillStyle = "#8f6331";
    g.fillRect(273, by + 1, 6, 2);
    g.fillStyle = "#ffdb78";
    g.fillRect(273, by + 3, 6, 5);
    g.fillStyle = "#fff9db";
    g.fillRect(275, by + 4, 2, 3);
  }

  // Window frame (x: 86..134, y: 67..101 — dynamic sky/foliage drawn live)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(85, 66, 50, 36);
  g.fillStyle = "#d48a40";
  g.fillRect(86, 67, 48, 34);
  g.fillStyle = "#f2b866";
  g.fillRect(86, 98, 48, 3);

  // 3. Hardwood floorboards (x: 38..282, y: 118..252)
  const plankCols = ["#b57140", "#a66235", "#c4804c", "#ad693a", "#9e5c31"];
  for (let row = 0; row < 17; row++) {
    const py = 118 + row * 8;
    const ph = Math.min(8, 252 - py);
    const stagger = (row % 2) * 14 + (row % 3) * 5;
    let x = 38 - stagger;
    let idx = 0;
    while (x < 282) {
      const pw = 24 + Math.floor(hash2(idx, row) * 14);
      const sx = Math.max(38, x);
      const ex = Math.min(282, x + pw);
      if (ex > sx) {
        const isPale = hash2(idx * 3 + 11, row * 5) > 0.85;
        g.fillStyle = isPale ? "#d9b58c" : plankCols[Math.floor(hash2(idx, row + 17) * plankCols.length)];
        g.fillRect(sx, py, ex - sx, ph);
        // Subtle plank highlight top pixel
        g.fillStyle = isPale ? "#ebd0ad" : "rgba(255, 224, 178, 0.14)";
        g.fillRect(sx, py + 1, ex - sx, 1);
        // Plank dark horizontal & vertical seams
        g.fillStyle = "#542f1a";
        g.fillRect(sx, py, ex - sx, 1);
        if (x >= 38) g.fillRect(sx, py, 1, ph);
      }
      x += pw;
      idx++;
    }
  }
  // Ambient occlusion along wall bases
  g.fillStyle = "rgba(24, 14, 24, 0.28)";
  g.fillRect(38, 118, 244, 5);
  g.fillRect(38, 118, 4, 134);
  g.fillRect(278, 118, 4, 134);

  // 4. Two layered rugs: Sage-green rug + Rose-pink bordered rug
  // Sage-green rug (x: 100..138, y: 152..216)
  g.fillStyle = "#486352";
  g.fillRect(99, 151, 40, 66);
  g.fillStyle = "#7da68c";
  g.fillRect(100, 152, 38, 64);
  g.fillStyle = "#95bfa3";
  g.fillRect(103, 155, 32, 58);
  g.fillStyle = "#85b094";
  g.fillRect(105, 157, 28, 54);

  // Rose-pink bordered rug (x: 138..200, y: 162..244)
  g.fillStyle = "#592234";
  g.fillRect(137, 161, 64, 84);
  g.fillStyle = "#cb4d76";
  g.fillRect(138, 162, 62, 82);
  g.fillStyle = "#f2c6d7";
  g.fillRect(142, 166, 54, 74);
  g.fillStyle = "#d45880";
  g.fillRect(144, 168, 50, 70);
  g.fillStyle = "#e36d93";
  g.fillRect(145, 169, 48, 3);

  // 5. Left Electrical Panel (x: 44..66, y: 88..136)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(43, 87, 24, 49);
  g.fillStyle = "#7d7a67";
  g.fillRect(44, 88, 22, 47);
  g.fillStyle = "#9e9b84";
  g.fillRect(44, 88, 22, 12);
  g.fillStyle = "#575548";
  g.fillRect(46, 102, 18, 26);
  // Yellow warning triangle on panel
  g.fillStyle = "#e8bc43";
  g.fillRect(54, 107, 2, 2);
  g.fillRect(53, 109, 4, 2);
  g.fillRect(52, 111, 6, 3);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(54, 109, 2, 3);
  // Vents & LED dots
  g.fillStyle = "#2b2a24";
  for (let vx = 49; vx <= 59; vx += 3) g.fillRect(vx, 119, 2, 5);
  g.fillStyle = "#ff5c4d";
  g.fillRect(47, 130, 2, 2);
  g.fillStyle = "#5ce68a";
  g.fillRect(61, 130, 2, 2);

  // 6. Nam's Workbench / Desk (x: 70..136, y: 106..138)
  // Shadow & storage crate beneath desk
  g.fillStyle = "rgba(20, 12, 18, 0.35)";
  g.fillRect(70, 134, 66, 8);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(96, 127, 28, 15);
  g.fillStyle = "#9ea64c";
  g.fillRect(97, 128, 26, 13);
  g.fillStyle = "#bec763";
  g.fillRect(98, 129, 24, 4);
  // Desk legs
  g.fillStyle = INK_OUTLINE;
  g.fillRect(71, 122, 6, 18);
  g.fillRect(128, 122, 6, 18);
  g.fillStyle = "#8a5229";
  g.fillRect(72, 123, 4, 16);
  g.fillRect(129, 123, 4, 16);
  // Tabletop
  g.fillStyle = INK_OUTLINE;
  g.fillRect(69, 107, 68, 18);
  g.fillStyle = "#c98e4d";
  g.fillRect(70, 108, 66, 14);
  g.fillStyle = "#e3ac6b";
  g.fillRect(70, 108, 66, 3);
  g.fillStyle = "#945f2c";
  g.fillRect(70, 121, 66, 3);

  // Retro CRT Workstation on Desk (x: 74..104, y: 94..118)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(73, 93, 32, 24);
  g.fillStyle = "#6e6878";
  g.fillRect(74, 94, 30, 22);
  g.fillStyle = "#8e8899";
  g.fillRect(75, 95, 28, 5);
  g.fillStyle = "#2b2633";
  g.fillRect(76, 101, 26, 13);
  // Mini keyboard in front of monitor
  g.fillStyle = "#d9d2c1";
  g.fillRect(77, 117, 22, 4);
  g.fillStyle = "#7a7368";
  g.fillRect(78, 118, 20, 2);

  // Notebook stack & white handheld radio on desk
  g.fillStyle = INK_OUTLINE;
  g.fillRect(108, 97, 12, 14);
  g.fillStyle = "#c94b5a";
  g.fillRect(109, 98, 10, 12);
  g.fillStyle = "#6bc4d9";
  g.fillRect(111, 99, 8, 9);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(111, 113, 9, 12);
  g.fillStyle = "#f2efe6";
  g.fillRect(112, 114, 7, 10);
  g.fillStyle = "#59544d";
  g.fillRect(113, 115, 5, 3);

  // Articulated teal desk lamp (x: 122..135, y: 99..121)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(122, 100, 13, 12);
  g.fillRect(127, 111, 5, 10);
  g.fillStyle = "#488f80";
  g.fillRect(123, 101, 11, 9);
  g.fillStyle = "#6ec2b0";
  g.fillRect(124, 102, 7, 4);
  g.fillStyle = "#ffe58a";
  g.fillRect(123, 107, 4, 4);
  g.fillStyle = "#3a6e63";
  g.fillRect(128, 112, 3, 8);

  // Wooden round stool under Nam (x: 82..96, y: 132..145)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(83, 134, 10, 11);
  g.fillStyle = "#754322";
  g.fillRect(84, 138, 2, 6);
  g.fillRect(90, 138, 2, 6);
  g.fillStyle = "#c48a54";
  g.fillRect(83, 134, 10, 4);

  // Floor books right of desk
  g.fillStyle = INK_OUTLINE;
  g.fillRect(137, 127, 12, 11);
  g.fillStyle = "#8a3c4a";
  g.fillRect(138, 128, 10, 5);
  g.fillStyle = "#d9cfa9";
  g.fillRect(138, 133, 10, 4);

  // 7. Center Bookshelf (interactive! x: 167..211, y: 74..137)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(167, 75, 44, 62);
  g.fillStyle = "#6e472d";
  g.fillRect(168, 76, 42, 60);
  g.fillStyle = "#91613d";
  g.fillRect(168, 76, 42, 4);
  // 3 wooden shelf cubbies
  for (const sy of [85, 101, 117]) {
    g.fillStyle = "#36221a";
    g.fillRect(171, sy, 36, 13);
    g.fillStyle = "#8c5c39";
    g.fillRect(171, sy + 13, 36, 3);
  }
  // Small cardboard box & tiny plant on top of bookshelf
  g.fillStyle = INK_OUTLINE;
  g.fillRect(174, 69, 14, 13);
  g.fillStyle = "#c48c4f";
  g.fillRect(175, 70, 12, 11);
  g.fillStyle = "#deaa68";
  g.fillRect(176, 71, 10, 3);
  // Shelf 1: colorful standing books + teal ceramic mug
  const row1Books = [
    [173, 4, 11, "#c94b4b"], [178, 4, 10, "#4c84b8"], [183, 3, 11, "#e0a943"],
    [187, 4, 9, "#489962"],  [192, 3, 11, "#8c5da8"]
  ];
  for (const [bx, bw, bh, bc] of row1Books) {
    g.fillStyle = bc;
    g.fillRect(bx, 98 - bh, bw, bh);
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.fillRect(bx, 98 - bh + 2, bw, 1);
  }
  g.fillStyle = "#4fa3b0";
  g.fillRect(198, 90, 7, 8);
  g.fillStyle = "#75cad6";
  g.fillRect(199, 91, 3, 4);
  // Shelf 2: cozy row of books + olive storage crate
  g.fillStyle = "#4d7849";
  g.fillRect(173, 105, 11, 9);
  g.fillStyle = "#6d9e68";
  g.fillRect(174, 106, 9, 3);
  const row2Books = [
    [187, 4, 11, "#d97043"], [192, 4, 10, "#3a7d78"], [197, 4, 11, "#d6b949"], [202, 4, 9, "#a83e54"]
  ];
  for (const [bx, bw, bh, bc] of row2Books) {
    g.fillStyle = bc;
    g.fillRect(bx, 114 - bh, bw, bh);
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.fillRect(bx, 114 - bh + 2, bw, 1);
  }
  // Shelf 3: stacked horizontal books + cream basket
  g.fillStyle = "#b54747";
  g.fillRect(173, 126, 14, 4);
  g.fillStyle = "#e8d7a9";
  g.fillRect(174, 122, 12, 4);
  g.fillStyle = "#4775a8";
  g.fillRect(175, 119, 10, 3);
  g.fillStyle = "#c4b678";
  g.fillRect(192, 121, 13, 9);
  g.fillStyle = "#dfd294";
  g.fillRect(193, 122, 11, 3);

  // 8. Upper-right wall shelf (x: 218..264, y: 74..92)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(218, 84, 46, 7);
  g.fillStyle = "#877780";
  g.fillRect(219, 85, 44, 5);
  // Jars & canisters on shelf
  g.fillStyle = INK_OUTLINE;
  g.fillRect(225, 74, 11, 12);
  g.fillStyle = "#7a8ea3";
  g.fillRect(226, 75, 9, 10);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(239, 76, 8, 10);
  g.fillStyle = "#cfad7c";
  g.fillRect(240, 77, 6, 8);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(250, 75, 10, 11);
  g.fillStyle = "#bd6837";
  g.fillRect(251, 76, 8, 9);

  // 9. Right Cozy Studio Corner (TV, Microwave, Puddle, Red Toolbox, Radio)
  // Brown cardboard box + red cabinet + microwave
  g.fillStyle = INK_OUTLINE;
  g.fillRect(217, 120, 18, 18);
  g.fillStyle = "#91532c";
  g.fillRect(218, 121, 16, 16);
  g.fillStyle = "#b06b3e";
  g.fillRect(219, 122, 14, 5);

  g.fillStyle = INK_OUTLINE;
  g.fillRect(236, 116, 40, 26);
  g.fillStyle = "#ad4434";
  g.fillRect(237, 117, 38, 24);
  g.fillStyle = "#cc5d4b";
  g.fillRect(238, 118, 36, 6);

  g.fillStyle = INK_OUTLINE;
  g.fillRect(242, 97, 32, 23);
  g.fillStyle = "#b5a694";
  g.fillRect(243, 98, 30, 21);
  g.fillStyle = "#cfc1af";
  g.fillRect(244, 99, 28, 4);
  g.fillStyle = "#332b36";
  g.fillRect(246, 103, 16, 12);
  g.fillStyle = "#594e5e";
  g.fillRect(248, 105, 4, 3);
  g.fillStyle = "#544c47";
  g.fillRect(265, 105, 5, 3);
  g.fillRect(265, 110, 5, 3);

  // Retro CRT TV with antenna
  g.fillStyle = INK_OUTLINE;
  g.fillRect(250, 142, 26, 25);
  g.fillStyle = "#7a737d";
  g.fillRect(251, 143, 24, 23);
  g.fillStyle = "#322b38";
  g.fillRect(253, 147, 16, 14);
  g.fillStyle = "#5a6375";
  g.fillRect(255, 149, 4, 3);
  g.fillStyle = "#cfc9be";
  g.fillRect(271, 148, 2, 2);
  g.fillRect(271, 152, 2, 2);
  g.fillRect(271, 156, 2, 2);
  // Antennas
  g.fillStyle = "#d9d4cc";
  g.fillRect(256, 137, 2, 5);
  g.fillRect(259, 134, 2, 4);

  // Playful spilled cyan soda puddle + tipped red can (image_2.png detail!)
  g.fillStyle = "#6ca8bd";
  g.fillRect(220, 178, 28, 9);
  g.fillRect(226, 174, 18, 15);
  g.fillStyle = "#8bc8db";
  g.fillRect(224, 179, 20, 5);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(242, 169, 10, 8);
  g.fillStyle = "#d44b5a";
  g.fillRect(243, 170, 8, 6);
  g.fillStyle = "#f2dfe3";
  g.fillRect(243, 171, 2, 4);

  // Wooden crate with blue notebook
  g.fillStyle = INK_OUTLINE;
  g.fillRect(250, 184, 24, 20);
  g.fillStyle = "#bd8348";
  g.fillRect(251, 185, 22, 18);
  g.fillStyle = "#3f7eb3";
  g.fillRect(258, 183, 12, 8);
  g.fillStyle = "#69a9db";
  g.fillRect(260, 184, 8, 4);

  // Iconic Red Metal Toolbox + Green Bottle + Retro Radio
  g.fillStyle = INK_OUTLINE;
  g.fillRect(222, 203, 24, 16);
  g.fillStyle = "#db4439";
  g.fillRect(223, 204, 22, 14);
  g.fillStyle = "#f5675b";
  g.fillRect(224, 205, 20, 4);
  g.fillStyle = "#ffffff";
  g.fillRect(229, 201, 10, 4);
  g.fillStyle = "#ffd966";
  g.fillRect(232, 210, 4, 3);
  // Green glass bottle
  g.fillStyle = INK_OUTLINE;
  g.fillRect(239, 212, 6, 15);
  g.fillStyle = "#5b9e56";
  g.fillRect(240, 215, 4, 11);
  g.fillStyle = "#8ad47f";
  g.fillRect(241, 216, 1, 7);
  // Retro Cassette Radio
  g.fillStyle = INK_OUTLINE;
  g.fillRect(251, 217, 23, 18);
  g.fillStyle = "#9c9186";
  g.fillRect(252, 218, 21, 16);
  g.fillStyle = "#3d3733";
  g.fillRect(254, 223, 7, 7);
  g.fillRect(264, 223, 7, 7);
  g.fillStyle = "#cfc5ba";
  g.fillRect(254, 219, 17, 3);

  // 10. Left Wall Wardrobe Mirror (interactive!) + Cozy Book Piles
  g.fillStyle = "rgba(20, 12, 18, 0.32)";
  g.fillRect(45, 201, 22, 6);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(43, 158, 22, 46);
  g.fillStyle = "#7a4726";
  g.fillRect(44, 159, 20, 44);
  g.fillStyle = "#ad6d3e";
  g.fillRect(45, 160, 18, 3);
  // Mirror reflective glass with diagonal glint
  g.fillStyle = "#8fc7d9";
  g.fillRect(47, 163, 14, 35);
  g.fillStyle = "#bce5f2";
  g.fillRect(48, 164, 12, 18);
  g.fillStyle = "#ffffff";
  g.fillRect(49, 166, 2, 8);
  g.fillRect(52, 169, 2, 9);
  g.fillRect(56, 184, 2, 7);

  // Cozy stacked notebooks & crate at lower-left
  g.fillStyle = INK_OUTLINE;
  g.fillRect(44, 214, 16, 14);
  g.fillStyle = "#488f5c";
  g.fillRect(45, 215, 14, 6);
  g.fillStyle = "#e0c890";
  g.fillRect(45, 221, 14, 6);

  g.fillStyle = INK_OUTLINE;
  g.fillRect(45, 232, 22, 15);
  g.fillStyle = "#3a6591";
  g.fillRect(46, 233, 20, 13);
  g.fillStyle = "#5688ba";
  g.fillRect(47, 234, 18, 4);

  // 11. Bottom Cutaway Front Wall & Sunlit Brick Exit Doorway (y: 254..310)
  // Left & right dark weathered cutaway timber walls
  g.fillStyle = "#191321";
  g.fillRect(32, 255, 102, 55);
  g.fillRect(186, 255, 102, 55);
  for (let px = 38; px < 124; px += 10) {
    g.fillStyle = px > 98 ? "#3a241b" : "#221a2b";
    g.fillRect(px, 257, 6, 51);
  }
  for (let px = 196; px < 280; px += 10) {
    g.fillStyle = px < 222 ? "#3a241b" : "#221a2b";
    g.fillRect(px, 257, 6, 51);
  }
  // Warm wooden doorway jambs framing the sunlit exit
  g.fillStyle = "#6e4226";
  g.fillRect(114, 255, 20, 53);
  g.fillRect(186, 255, 20, 53);
  g.fillStyle = "#8f5834";
  g.fillRect(122, 256, 11, 51);
  g.fillRect(187, 256, 11, 51);
  g.fillStyle = "#472716";
  g.fillRect(132, 255, 2, 53);
  g.fillRect(186, 255, 2, 53);

  // Sunlit staggered brick doorway floor (x: 134..186, y: 256..302)
  g.fillStyle = "#91582e";
  g.fillRect(134, 256, 52, 46);
  for (let row = 0; row < 8; row++) {
    const by = 257 + row * 6;
    const off = (row % 2) * 7;
    for (let bx = 134 - off; bx < 186; bx += 14) {
      const sx = Math.max(135, bx);
      const ex = Math.min(185, bx + 12);
      if (ex > sx) {
        g.fillStyle = row >= 5 ? "#f2c683" : (hash2(bx, row) > 0.5 ? "#e3ab64" : "#d49650");
        g.fillRect(sx, by, ex - sx, 5);
        g.fillStyle = "rgba(255, 246, 204, 0.35)";
        g.fillRect(sx, by, ex - sx, 1);
      }
    }
  }
  // Bright pastel garden grass threshold at bottom edge
  g.fillStyle = "#d9f095";
  g.fillRect(130, 300, 60, 9);
  g.fillStyle = "#b3e072";
  g.fillRect(136, 306, 48, 4);
  // Cute leaf sprout by exit door
  g.fillStyle = "#2b6e35";
  g.fillRect(177, 294, 6, 6);
  g.fillStyle = "#6ad459";
  g.fillRect(178, 293, 4, 4);

  return c;
}

export const roomHomeCache = buildRoomHomeCache();
