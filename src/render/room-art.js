import { makeOffscreen, hash2, INK_OUTLINE } from "./terrain.js";
import { ROOM_W, ROOM_H } from "../data/world.js";

function buildRoomHomeCache() {
  const c = makeOffscreen(ROOM_W, ROOM_H);
  const g = c.getContext("2d");

  // Deep cozy cutaway void
  g.fillStyle = "#0b0912";
  g.fillRect(0, 0, ROOM_W, ROOM_H);

  // 1. Cutaway gabled attic roof (y: 10..54, x: 30..290)
  for (let row = 0; row <= 44; row++) {
    const y = 10 + row;
    const half = Math.round(10 + (row / 44) * 120);
    const lx = 160 - half;
    const rx = 160 + half;
    g.fillStyle = "#160f1c";
    g.fillRect(lx - 2, y, (rx - lx) + 4, 1);
    g.fillStyle = row < 5 ? "#754a35" : "#4d2f22";
    g.fillRect(lx, y, rx - lx, 1);
    if (row >= 7) {
      const innerHalf = Math.max(0, half - 9);
      g.fillStyle = row < 20 ? "#7a6150" : "#8c725e";
      g.fillRect(160 - innerHalf, y, innerHalf * 2, 1);
    }
  }
  // Clean symmetrical attic timber ribs
  g.fillStyle = "#5c4133";
  g.fillRect(108, 36, 3, 18);
  g.fillRect(209, 36, 3, 18);
  g.fillStyle = "#6e4e3d";
  g.fillRect(157, 20, 6, 34);

  // Outer cutaway dark frame & room trim
  g.fillStyle = "#160f1c";
  g.fillRect(30, 52, 260, 260);
  g.fillStyle = "#4d2f22";
  g.fillRect(32, 52, 256, 204);
  g.fillStyle = "#754a35";
  g.fillRect(34, 52, 252, 2);
  g.fillRect(34, 252, 252, 3);

  // Neat exposed timber rafters along upper ceiling rim (y: 54..63)
  g.fillStyle = "#5c341d";
  g.fillRect(38, 54, 244, 10);
  for (let x = 42; x < 276; x += 14) {
    g.fillStyle = "#965d34";
    g.fillRect(x, 55, 8, 7);
    g.fillStyle = "#bd7c48";
    g.fillRect(x + 1, 55, 5, 3);
  }
  g.fillStyle = "#2b160c";
  g.fillRect(38, 62, 244, 2);

  // 2. Clean warm cream-beige plaster back wall & neat wainscoting (x: 38..282, y: 64..118)
  g.fillStyle = "#d9ccb4";
  g.fillRect(38, 64, 244, 38);
  // Gentle vertical wallpaper stripe texture (very tidy & cozy)
  for (let x = 42; x < 280; x += 8) {
    g.fillStyle = "rgba(180, 158, 128, 0.22)";
    g.fillRect(x, 64, 2, 37);
  }
  // Soft cornice shadow under ceiling
  g.fillStyle = "rgba(74, 46, 28, 0.16)";
  g.fillRect(38, 64, 244, 3);

  // Clean oak wainscoting paneling (y: 102..118)
  g.fillStyle = "#7a4d2f";
  g.fillRect(38, 102, 244, 16);
  g.fillStyle = "#a36d43";
  g.fillRect(38, 102, 244, 3);
  g.fillStyle = "#422515";
  g.fillRect(38, 101, 244, 1);
  g.fillRect(38, 117, 244, 2);
  for (let x = 46; x < 280; x += 14) {
    g.fillStyle = "#59341d";
    g.fillRect(x, 105, 1, 12);
    g.fillStyle = "rgba(255, 224, 180, 0.12)";
    g.fillRect(x + 1, 105, 1, 12);
  }

  // Two tidy warm wall sconce lamps (left & right upper corners)
  for (const sx of [39, 275]) {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(sx, 71, 6, 10);
    g.fillStyle = "#8f6132";
    g.fillRect(sx + 1, 72, 4, 2);
    g.fillStyle = "#ffe082";
    g.fillRect(sx + 1, 74, 4, 6);
    g.fillStyle = "#fffbe0";
    g.fillRect(sx + 2, 75, 2, 3);
  }

  // Nam's Todolist Corkboard neatly mounted above left side of desk (x: 46..68, y: 68..99)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(46, 68, 22, 31);
  g.fillStyle = "#8a5229";
  g.fillRect(47, 69, 20, 29);
  g.fillStyle = "#c78b4e";
  g.fillRect(49, 71, 16, 25);
  // Pinned cream checklist paper
  g.fillStyle = "#fff8df";
  g.fillRect(50, 72, 14, 22);
  // Red pin
  g.fillStyle = "#d94338";
  g.fillRect(56, 71, 2, 2);
  // Header bar + check rows
  g.fillStyle = "#b07136";
  g.fillRect(52, 74, 10, 2);
  for (let r = 0; r < 3; r++) {
    const ry = 78 + r * 4;
    g.fillStyle = "#3ea847";
    g.fillRect(52, ry, 2, 2);
    g.fillStyle = "#7a6855";
    g.fillRect(55, ry + 1, 7 - (r % 2), 1);
  }
  for (let r = 0; r < 2; r++) {
    const ry = 89 + r * 3;
    g.fillStyle = "#e09b2d";
    g.fillRect(52, ry, 2, 2);
    g.fillStyle = "#523d2d";
    g.fillRect(55, ry + 1, 7, 1);
  }

  // Wide Sunlit Window Frame (x: 114..168, y: 66..104 — dynamic sky & leaves drawn live)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(114, 66, 54, 38);
  g.fillStyle = "#c98542";
  g.fillRect(115, 67, 52, 36);
  g.fillStyle = "#f0be73";
  g.fillRect(115, 100, 52, 3); // Window sill highlight
  // Curtains rod above window
  g.fillStyle = INK_OUTLINE;
  g.fillRect(111, 64, 60, 3);
  g.fillStyle = "#d9a252";
  g.fillRect(112, 65, 58, 1);

  // 3. Clean Warm Honey-Oak Hardwood Floorboards (x: 38..282, y: 118..252)
  const plankCols = ["#c4834d", "#b87643", "#cf8f57", "#bd7c48", "#b2703e"];
  for (let row = 0; row < 17; row++) {
    const py = 118 + row * 8;
    const ph = Math.min(8, 252 - py);
    const stagger = (row % 2) * 16 + (row % 3) * 6;
    let x = 38 - stagger;
    let idx = 0;
    while (x < 282) {
      const pw = 26 + Math.floor(hash2(idx, row) * 14);
      const sx = Math.max(38, x);
      const ex = Math.min(282, x + pw);
      if (ex > sx) {
        const isLight = hash2(idx * 3 + 11, row * 5) > 0.84;
        g.fillStyle = isLight ? "#deb07c" : plankCols[Math.floor(hash2(idx, row + 17) * plankCols.length)];
        g.fillRect(sx, py, ex - sx, ph);
        g.fillStyle = isLight ? "#edd0a6" : "rgba(255, 232, 194, 0.16)";
        g.fillRect(sx, py + 1, ex - sx, 1);
        g.fillStyle = "#6e4226";
        g.fillRect(sx, py, ex - sx, 1);
        if (x >= 38) g.fillRect(sx, py, 1, ph);
      }
      x += pw;
      idx++;
    }
  }
  // Soft ambient occlusion along interior walls
  g.fillStyle = "rgba(32, 18, 14, 0.22)";
  g.fillRect(38, 118, 244, 4);
  g.fillRect(38, 118, 3, 134);
  g.fillRect(279, 118, 3, 134);

  // 4. Cozy Woven Rugs (Lounge rug under sofa & coffee table + tidy mat under piano)
  // Piano warm terracotta runner mat (x: 45..91, y: 214..240)
  g.fillStyle = "#6e3832";
  g.fillRect(45, 214, 46, 26);
  g.fillStyle = "#b85c4e";
  g.fillRect(46, 215, 44, 24);
  g.fillStyle = "#e8c49b";
  g.fillRect(49, 218, 38, 18);
  g.fillStyle = "#c96e5d";
  g.fillRect(51, 220, 34, 14);

  // Center-right sage & cream woven lounge rug (x: 132..212, y: 168..232)
  // Tiny cream fringes on left & right edges
  g.fillStyle = "#f2e7cc";
  for (let fy = 171; fy <= 228; fy += 4) {
    g.fillRect(130, fy, 2, 2);
    g.fillRect(212, fy, 2, 2);
  }
  g.fillStyle = "#3f5e54";
  g.fillRect(132, 168, 80, 64);
  g.fillStyle = "#679484";
  g.fillRect(133, 169, 78, 62);
  g.fillStyle = "#efe4c8";
  g.fillRect(137, 173, 70, 54);
  g.fillStyle = "#7aa896";
  g.fillRect(140, 176, 64, 48);
  g.fillStyle = "#8cbda9";
  g.fillRect(144, 180, 56, 40);

  // 5. Top-Left: Nam's Tidy Work Desk (x: 44..106, y: 106..136)
  g.fillStyle = "rgba(24, 14, 12, 0.28)";
  g.fillRect(45, 134, 62, 6);
  // Desk legs & neat left drawer unit
  g.fillStyle = INK_OUTLINE;
  g.fillRect(45, 120, 18, 18);
  g.fillRect(99, 120, 6, 18);
  g.fillStyle = "#8c562c";
  g.fillRect(46, 121, 16, 16);
  g.fillRect(100, 121, 4, 16);
  // Two tidy drawer faces + brass knobs
  g.fillStyle = "#a86b3a";
  g.fillRect(48, 123, 12, 5);
  g.fillRect(48, 130, 12, 5);
  g.fillStyle = "#f5d06e";
  g.fillRect(53, 125, 2, 1);
  g.fillRect(53, 132, 2, 1);
  // Clean oak tabletop
  g.fillStyle = INK_OUTLINE;
  g.fillRect(44, 106, 63, 16);
  g.fillStyle = "#d19654";
  g.fillRect(45, 107, 61, 12);
  g.fillStyle = "#e8b474";
  g.fillRect(45, 107, 61, 3);
  g.fillStyle = "#9c6530";
  g.fillRect(45, 118, 61, 3);

  // Cute tiny potted succulent on left corner of desk
  g.fillStyle = INK_OUTLINE;
  g.fillRect(48, 104, 10, 9);
  g.fillStyle = "#d4794a";
  g.fillRect(49, 107, 8, 5);
  g.fillStyle = "#4fa84c";
  g.fillRect(49, 102, 8, 5);
  g.fillStyle = "#8ce072";
  g.fillRect(51, 101, 4, 3);

  // Tidy flat monitor on Nam's desk (x: 68..96, y: 92..114 — screen animated live)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(79, 112, 6, 5); // Monitor stand
  g.fillRect(68, 92, 28, 21);
  g.fillStyle = "#4e5363";
  g.fillRect(69, 93, 26, 19);
  g.fillStyle = "#6c7285";
  g.fillRect(70, 94, 24, 2);
  g.fillStyle = "#1d3138";
  g.fillRect(71, 96, 22, 13);
  // Clean compact keyboard in front of monitor
  g.fillStyle = "#f0eadc";
  g.fillRect(71, 116, 20, 4);
  g.fillStyle = "#999184";
  g.fillRect(72, 117, 18, 2);

  // Warm brass desk lamp on right end of desk (x: 96..105, y: 97..116)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(96, 98, 9, 9);
  g.fillRect(99, 107, 4, 9);
  g.fillStyle = "#e3a642";
  g.fillRect(97, 99, 7, 6);
  g.fillStyle = "#fff1a8";
  g.fillRect(98, 103, 5, 3);
  g.fillStyle = "#8c6129";
  g.fillRect(100, 107, 2, 8);

  // Wooden round stool for Nam (x: 80..92, y: 133..143)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(81, 134, 10, 10);
  g.fillStyle = "#784624";
  g.fillRect(82, 138, 2, 5);
  g.fillRect(88, 138, 2, 5);
  g.fillStyle = "#cc925a";
  g.fillRect(81, 134, 10, 4);

  // 6. Top-Center-Right: Tidy Walnut Bookshelf (x: 176..218, y: 72..136)
  g.fillStyle = "rgba(24, 14, 12, 0.28)";
  g.fillRect(177, 134, 41, 6);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(176, 73, 42, 63);
  g.fillStyle = "#70472c";
  g.fillRect(177, 74, 40, 61);
  g.fillStyle = "#96633e";
  g.fillRect(177, 74, 40, 4);
  // 3 clean book cubbies
  for (const sy of [83, 99, 115]) {
    g.fillStyle = "#362218";
    g.fillRect(180, sy, 34, 13);
    g.fillStyle = "#8f5e39";
    g.fillRect(180, sy + 13, 34, 3);
  }
  // Tiny trailing green plant pot centered neatly on top of bookcase
  g.fillStyle = INK_OUTLINE;
  g.fillRect(191, 65, 12, 10);
  g.fillStyle = "#d9824f";
  g.fillRect(192, 69, 10, 5);
  g.fillStyle = "#469e48";
  g.fillRect(190, 64, 14, 5);
  g.fillStyle = "#80d968";
  g.fillRect(193, 64, 8, 3);
  g.fillRect(189, 69, 3, 4);
  // Shelf 1: tidy rainbow-muted books
  const row1 = [
    [182, 4, 11, "#c94f4f"], [187, 4, 10, "#4e83b5"], [192, 4, 11, "#dea640"],
    [197, 4, 9,  "#499962"], [202, 4, 11, "#895da6"], [207, 4, 10, "#d47c4a"]
  ];
  for (const [bx, bw, bh, bc] of row1) {
    g.fillStyle = bc;
    g.fillRect(bx, 96 - bh, bw, bh);
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.fillRect(bx, 96 - bh + 2, bw, 1);
  }
  // Shelf 2: neat books + tiny ceramic owl/bookend
  const row2 = [
    [182, 4, 10, "#3b7d78"], [187, 4, 11, "#d97043"], [192, 4, 10, "#5e7ab5"],
    [197, 4, 11, "#d6b949"], [202, 4, 9,  "#a8465b"]
  ];
  for (const [bx, bw, bh, bc] of row2) {
    g.fillStyle = bc;
    g.fillRect(bx, 112 - bh, bw, bh);
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.fillRect(bx, 112 - bh + 2, bw, 1);
  }
  g.fillStyle = "#f2ead5";
  g.fillRect(208, 104, 5, 8);
  g.fillStyle = "#5c4a3c";
  g.fillRect(209, 106, 1, 1);
  g.fillRect(211, 106, 1, 1);
  // Shelf 3: tidy horizontal stack + woven basket
  g.fillStyle = "#b54a4a";
  g.fillRect(182, 124, 14, 4);
  g.fillStyle = "#f0dfb0";
  g.fillRect(183, 120, 12, 4);
  g.fillStyle = "#4876a8";
  g.fillRect(184, 117, 10, 3);
  g.fillStyle = "#c9b57d";
  g.fillRect(199, 119, 13, 9);
  g.fillStyle = "#e3d298";
  g.fillRect(200, 120, 11, 3);

  // 7. Top-Right: Illuminated Glass Aquarium on Cabinet (x: 226..276, y: 84..138)
  g.fillStyle = "rgba(24, 14, 12, 0.28)";
  g.fillRect(227, 135, 49, 6);
  // Lower walnut aquarium stand cabinet (y: 114..138)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(226, 113, 50, 25);
  g.fillStyle = "#6e462b";
  g.fillRect(227, 114, 48, 23);
  g.fillStyle = "#915f3b";
  g.fillRect(227, 114, 48, 3);
  // Double doors with subtle seam & brass handles
  g.fillStyle = "#54331d";
  g.fillRect(250, 117, 2, 19);
  g.fillStyle = "#7d5133";
  g.fillRect(230, 119, 18, 15);
  g.fillRect(254, 119, 18, 15);
  g.fillStyle = "#f5d06e";
  g.fillRect(245, 125, 2, 3);
  g.fillRect(255, 125, 2, 3);
  // Upper glass tank frame & black LED hood (y: 84..114 — fish/water/bubbles animated live)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(226, 84, 50, 31);
  g.fillStyle = "#2d3442";
  g.fillRect(227, 85, 48, 4); // Hood lid
  g.fillStyle = "#9ef5ff";
  g.fillRect(231, 88, 40, 1); // Overhead LED tube
  g.fillStyle = "#195a73";
  g.fillRect(228, 89, 46, 24); // Deep glass backing

  // 8. Lower-Left: Upright Mahogany Piano (x: 44..92, y: 184..222) + Bench (x: 56..80, y: 224..232)
  g.fillStyle = "rgba(24, 14, 12, 0.30)";
  g.fillRect(45, 219, 47, 6);
  // Upright piano cabinet body
  g.fillStyle = INK_OUTLINE;
  g.fillRect(44, 184, 48, 38);
  g.fillStyle = "#592b24";
  g.fillRect(45, 185, 46, 36);
  // Top lid highlight
  g.fillStyle = "#87483b";
  g.fillRect(45, 185, 46, 4);
  g.fillStyle = "#a35e4f";
  g.fillRect(46, 186, 44, 1);
  // Recessed upper wooden panel + sheet music resting on music desk
  g.fillStyle = "#421e19";
  g.fillRect(48, 191, 40, 11);
  g.fillStyle = "#6e372e";
  g.fillRect(50, 192, 36, 9);
  // White sheet music pages
  g.fillStyle = "#fff7e0";
  g.fillRect(59, 189, 18, 11);
  g.fillStyle = "#cfc3a7";
  g.fillRect(68, 189, 1, 11); // Center crease
  g.fillStyle = "#4a382c";
  g.fillRect(61, 192, 5, 1);
  g.fillRect(61, 195, 6, 1);
  g.fillRect(70, 192, 5, 1);
  g.fillRect(70, 195, 5, 1);
  // Prominent Keyboard Deck (y: 202..212) — crisp white & black pixel piano keys!
  g.fillStyle = INK_OUTLINE;
  g.fillRect(45, 202, 46, 11);
  g.fillStyle = "#fffcf2";
  g.fillRect(47, 204, 42, 7);
  // Subtle key divider ticks
  g.fillStyle = "#cfc6b4";
  for (let kx = 50; kx < 89; kx += 3) {
    g.fillRect(kx, 204, 1, 7);
  }
  // Black sharp/flat keys in classic 2-3 piano grouping!
  g.fillStyle = "#1d1821";
  const blackKeys = [49, 52, 58, 61, 64, 70, 73, 79, 82, 85];
  for (const bx of blackKeys) {
    g.fillRect(bx, 204, 2, 4);
  }
  // Lower cabinet front & 2 brass pedals
  g.fillStyle = "#4a221c";
  g.fillRect(48, 214, 40, 6);
  g.fillStyle = "#f2c85b";
  g.fillRect(64, 218, 3, 2);
  g.fillRect(69, 218, 3, 2);

  // Cute cushioned wooden piano bench right in front (x: 56..80, y: 224..232)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(56, 224, 24, 8);
  g.fillStyle = "#7a442d";
  g.fillRect(57, 228, 22, 3);
  g.fillStyle = "#c96659";
  g.fillRect(57, 225, 22, 3);
  g.fillStyle = "#e38476";
  g.fillRect(58, 225, 20, 1);

  // 9. Center-Right: Plush Cozy 2-Seater Sofa (x: 142..200, y: 174..198)
  // (Coffee table with mini chessboard is drawn Y-sorted in interior.js so seated characters sit behind it!)
  g.fillStyle = "rgba(24, 14, 12, 0.28)";
  g.fillRect(143, 195, 56, 6);
  // Sofa wooden feet
  g.fillStyle = INK_OUTLINE;
  g.fillRect(145, 195, 5, 4);
  g.fillRect(192, 195, 5, 4);
  g.fillStyle = "#6e4226";
  g.fillRect(146, 196, 3, 2);
  g.fillRect(193, 196, 3, 2);
  // Main sofa silhouette
  g.fillStyle = INK_OUTLINE;
  g.fillRect(142, 174, 58, 23);
  // Backrest (warm oatmeal-linen / cozy cream-sage)
  g.fillStyle = "#b59d78";
  g.fillRect(144, 175, 54, 11);
  g.fillStyle = "#e0cfa9";
  g.fillRect(146, 176, 50, 7);
  g.fillStyle = "#f2e5c6";
  g.fillRect(147, 176, 48, 2);
  // Center seam between two plush backrest cushions
  g.fillStyle = "#9e8662";
  g.fillRect(171, 177, 1, 9);
  // Seat cushions (two generous cushions at x: 148..170 & 172..194)
  g.fillStyle = "#d4be94";
  g.fillRect(148, 185, 46, 10);
  g.fillStyle = "#ebe0c3";
  g.fillRect(149, 186, 21, 6);
  g.fillRect(172, 186, 21, 6);
  g.fillStyle = "#9c825e";
  g.fillRect(171, 186, 1, 8);
  // Rolled armrests (left & right)
  g.fillStyle = "#b59d78";
  g.fillRect(143, 180, 6, 16);
  g.fillRect(193, 180, 6, 16);
  g.fillStyle = "#ebe0c3";
  g.fillRect(144, 181, 4, 4);
  g.fillRect(194, 181, 4, 4);
  // Two cozy accent throw pillows (terracotta & sage-teal)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(147, 178, 8, 8);
  g.fillRect(187, 178, 8, 8);
  g.fillStyle = "#d46552";
  g.fillRect(148, 179, 6, 6);
  g.fillStyle = "#ee8c78";
  g.fillRect(149, 180, 3, 2);
  g.fillStyle = "#529489";
  g.fillRect(188, 179, 6, 6);
  g.fillStyle = "#7cc2b5";
  g.fillRect(189, 180, 3, 2);

  // 10. Right: Sleek Pixel TV on Walnut Media Console (x: 226..274, y: 174..213)
  g.fillStyle = "rgba(24, 14, 12, 0.28)";
  g.fillRect(227, 210, 47, 6);
  // Walnut media cabinet (y: 198..213)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(226, 198, 48, 15);
  g.fillStyle = "#7a4c2e";
  g.fillRect(227, 199, 46, 13);
  g.fillStyle = "#a36d43";
  g.fillRect(227, 199, 46, 3);
  // Open media shelf bay with neat tiny console & green LED
  g.fillStyle = "#362014";
  g.fillRect(231, 204, 38, 6);
  g.fillStyle = "#5c6578";
  g.fillRect(234, 206, 14, 3);
  g.fillStyle = "#69e083";
  g.fillRect(245, 207, 2, 1);
  g.fillStyle = "#d9c89e";
  g.fillRect(254, 206, 12, 3);
  // TV Stand & Widescreen Display (x: 230..270, y: 174..198 — animated channel drawn live)
  g.fillStyle = INK_OUTLINE;
  g.fillRect(245, 195, 10, 4); // Pedestal neck
  g.fillRect(241, 197, 18, 2); // Stand base
  g.fillRect(230, 174, 40, 23);
  g.fillStyle = "#343947";
  g.fillRect(231, 175, 38, 21);
  g.fillStyle = "#525a6e";
  g.fillRect(231, 175, 38, 1);
  g.fillStyle = "#161d2b";
  g.fillRect(233, 177, 34, 16);
  // Tiny power LED on TV bezel
  g.fillStyle = "#5ce68a";
  g.fillRect(265, 194, 2, 1);

  // 11. Bottom Cutaway Front Wall & Sunlit Brick Exit Doorway (y: 254..310)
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
  // Warm wooden doorway jambs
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
