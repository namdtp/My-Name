import { GARDEN_SEEDS as seeds, GARDEN_INKS as inks } from "../data/content.js";
import { WINTER, WINTER_PALETTE as P, lightColor } from "../data/season.js";
import { REDUCED_MOTION } from "../data/world.js";

export const beds = Array.from({ length: 6 }, (_, i) => [44 + i % 3 * 76, i < 3 ? 96 : 154]);
const dark = "#243e38", wood = "#693f2f", gold = "#ffcf56", cream = "#fff2c8";

function brush(g) {
  return (c, x, y, w = 1, h = 1) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
}

function oval(g, c, x, y, w, h) {
  const r = brush(g);
  for (let i = -h; i <= h; i++) {
    const dx = Math.round(w * Math.sqrt(1 - i * i / ((h + 0.25) ** 2)));
    r(c, x - dx, y + i, dx * 2 + 1);
  }
}

function randomSeries() {
  let n = 23;
  return max => {
    n = n * 16807 % 2147483647;
    return Math.floor(n / 2147483647 * max);
  };
}

function flower(g, x, y, color, size = 3) {
  for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
    oval(g, "#893f39", x + dx * size, y + dy * size + 1, size, size);
    oval(g, color, x + dx * size, y + dy * size, size, size);
  }
  oval(g, color === gold ? wood : "#de7339", x, y, size, size);
  brush(g)(cream, x - 1, y - 1, 2);
}

function leaf(g, x, y, side) {
  const r = brush(g);
  for (let i = 0; i < 8; i++) {
    const h = Math.min(4, i + 1, 8 - i);
    r("#184833", x + side * i, y - i, 2, h + 2);
    r("#53ac45", x + side * i, y - i, 1, h);
    r("#b4dc59", x + side * i, y - i);
  }
}

// Vẽ hình pixel từ các hàng ký tự, neo ở giữa-dưới (x, y); ký tự không có trong bảng màu là ô trống.
function stamp(g, rows, colors, x, y) {
  const r = brush(g), left = x - (rows[0].length >> 1), top = y - rows.length;
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (colors[row[i]]) r(colors[row[i]], left + i, top + j);
  });
}

const FROST = { d: "#5b7fae", b: "#8fcbe8", i: "#bfe6f7", w: "#ffffff", g: "#3a835a", k: "#1d4a35", l: "#7fb89a", y: "#ffffff", s: "#a3bfdc" };
// Hoa giọt tuyết: cuống cong, chuông trắng rủ xuống, viền xanh ở mép cánh.
const SNOWDROP = [
  "...kkk...",
  "..k...k..",
  "..k...g..",
  "..k..ggg.",
  "..k..wwis",
  "..k.wwwis",
  "..kwwwwis",
  "..kwwwwis",
  "..kwwwwis",
  "..kswgwgs",
  "..k.s.s.."
];
// Nụ sương giá khép (chưa chạm) và bông băng sáu cánh (đã chạm).
const FROST_BUD = [
  "...w...",
  "..wid..",
  "..wid..",
  ".wiibd.",
  ".wiibd.",
  ".wibbd.",
  "..gkg.."
];
const FROST_BLOOM = [
  ".....w.....",
  "..w.www.w..",
  "...wibiw...",
  ".w.ibbbi.w.",
  "wwwbbybbwww",
  ".wibyyybiw.",
  "wwwbbybbwww",
  ".w.ibbbi.w.",
  "...wibiw...",
  "..w.www.w..",
  ".....w....."
];
// Chùm tầm gửi treo: lá đôi thuôn dài, quả trắng mọc ở nách lá.
const MISTLETOE = [
  "........k........",
  "........k........",
  "..gg....k....gg..",
  ".glgg...k...gglg.",
  ".glllg..k..glllg.",
  "..glllg.k.gllllg.",
  "...gglllkllllgg..",
  "..gg.gglkllgg.gg.",
  ".glgg..gkg..gglg.",
  "gllllg.gkg.glllg.",
  "gglllllgkgllllgg.",
  "..gglllkkkllgg...",
  "....gglgkgggg....",
  "...glg.gkg.glg...",
  "..gllg.gkg.gllg..",
  "..glg..gkg..glg..",
  "..gg...ggg...gg..",
  "........g........"
];

// Lá bắc trạng nguyên: cánh nhọn hai đầu tỏa từ tâm theo góc `turn` (phần của vòng tròn).
function bract(g, turn, length, width, dark, main, light) {
  const r = brush(g), cos = Math.cos(turn * Math.PI * 2), sin = Math.sin(turn * Math.PI * 2);
  for (const [grow, color] of [[1, dark], [0, main]]) {
    for (let i = 2; i <= length + grow; i++) {
      const half = Math.max(0.5, width * Math.sin(Math.PI * Math.min(1, (i + 1) / (length + 2)))) + grow;
      for (let j = -half; j <= half; j += 0.5) r(color, cos * i - sin * j, sin * i * 0.86 + cos * j * 0.86);
    }
  }
  for (let i = 3; i < length - 1; i++) r(light, cos * i, sin * i * 0.86);
}

export function plant(g, id, x, y, grown, seed, straight = true, buds = []) {
  const r = brush(g);
  if (id === 5) {
    if (seed !== undefined) {
      r(dark, x - 1, y - 26, 3, 23);
      leaf(g, x, y - 11, 1);
      leaf(g, x, y - 15, -1);
      flower(g, x, y - 25, seeds[seed][1], 5);
    } else {
      r(cream, x - 1, y - 26, 3, 11);
      r(cream, x - 5, y - 22, 11, 3);
    }
    r(wood, x - 8, y - 9, 17, 10);
    r("#d67244", x - 7, y - 7, 15, 7);
    r("#ffac69", x - 6, y - 6, 3, 6);
    r(wood, x - 10, y - 11, 21, 5);
    r("#fc9b55", x - 9, y - 10, 19, 3);
    return;
  }
  if (id === 3) {
    // Cây trạng nguyên (poinsettia): lá bắc đỏ hình sao, nhụy vàng
    g.save();
    g.translate(x, y);
    if (!straight) g.rotate(-0.24);
    if (WINTER) {
      r(P.pine[0], -1, -18, 4, 19);
      r(P.pine[3], 0, -18, 1, 18);
      leaf(g, 1, -4, 1);
      leaf(g, 0, -6, -1);
      g.translate(0, -22);
      for (const turn of [0.08, 0.42, 0.58, 0.92]) bract(g, turn, 13, 3, P.pine[0], P.pine[2], P.pine[3]);
      if (grown) for (const turn of [0, 0.167, 0.333, 0.5, 0.667, 0.833]) bract(g, turn, 13, 3, P.redDark, P.red, "#e5535c");
      for (const turn of [0.083, 0.25, 0.417, 0.583, 0.75, 0.917]) bract(g, turn, 8, 2, P.redDark, "#dd4450", "#ff8a8f");
      r(P.goldWarm, -2, -2, 5, 4);
      r(P.gold, -2, -2, 2, 2);
      r(P.gold, 1, -1, 2, 2);
      r(P.pine[3], 0, 0, 1, 1);
    } else {
      if (straight && grown) r(wood, 5, -23, 2, 24);
      for (const [dx,dy,h] of [[-3,-25,26],[-11,-17,11],[6,-20,10],[-7,-11,5],[1,-15,5]]) {
        r(dark, dx, dy, 7, h);
        r("#309175", dx + 1, dy + 1, 5, h - 2);
        r("#86d171", dx + 1, dy + 1, 2, h - 2);
        for (let i = 3; i < h; i += 5) r(cream, dx + 4, dy + i);
      }
      if (grown) flower(g, 0, -26, "#ff7378", 2);
    }
    g.restore();
    return;
  }
  if (WINTER) {
    if (id === 4) {
      // Mầm sương giá: mầm non ba nhánh, nụ bọc băng; nụ đã chạm nở thành bông băng
      r(FROST.k, x - 1, y - 19, 3, 20);
      r(FROST.l, x, y - 19, 1, 19);
      for (let i = 0; i < 11; i++) {
        r(FROST.k, x + i, y - 4 - i, 2, 3);
        r(FROST.k, x - i - 1, y - 4 - i, 2, 3);
        r(FROST.l, x + i, y - 4 - i);
        r(FROST.l, x - i, y - 4 - i);
      }
      for (const side of [-1, 1]) {
        leaf(g, x + side * 2, y - 1, side);
        r(FROST.w, x + side * 6 - 1, y - 7, 3, 1);
        r(FROST.i, x + side * 4 - 1, y - 5, 2, 1);
      }
      for (const [i, dx, dy] of [[0, -11, -14], [1, 11, -14], [2, 0, -19]]) {
        const open = buds.includes(i);
        stamp(g, open ? FROST_BLOOM : FROST_BUD, FROST, x + dx, y + dy + (open ? 3 : 1));
      }
      if (grown) for (const [dx, dy] of [[-5, -11], [6, -10], [1, -16]]) r(FROST.w, x + dx, y + dy, 2, 1);
      return;
    }
  }
  if (id === (WINTER ? 0 : 4)) {
    if (WINTER) {
      // Cây thông con: bốn tầng lá phủ tuyết, lớn lên thì có sao và đèn
      r(wood, x - 2, y - 8, 5, 9);
      for (let t = 0; t < 4; t++) {
        const ty = y - 31 + t * 6;
        for (let i = 0; i < 7; i++) {
          const half = 1 + Math.round((t + 2) * 2 * (i + 1) / 7);
          r(P.pine[0], x - half - 1, ty + i, half * 2 + 3);
          r(P.pine[i < 3 ? 2 : 1], x - half, ty + i, half * 2 + 1);
          r(P.pine[3], x - half, ty + i, 1);
          if (i < 2) r(P.snow[1], x - half + 1, ty + i, Math.max(2, half * 2 - 1));
        }
      }
      if (grown) {
        r(P.gold, x - 1, y - 36, 3, 3);
        r(P.gold, x - 2, y - 35, 5, 1);
        for (const [dx, dy, c] of [[-5, -15, P.red], [4, -20, P.gold], [-2, -26, P.red], [6, -9, "#5ab8ff"]]) {
          r(c, x + dx, y + dy, 2, 2);
        }
      }
    } else {
      r(wood, x - 3, y - 24, 6, 25);
      r("#bd7246", x - 1, y - 19, 2, 20);
      for (let i = 0; i < 11; i++) {
        r(wood, x + i, y - 7 - i, 3, 4);
        r(wood, x - i, y - 9 - i, 3, 4);
      }
      for (const [i,dx,dy] of [[0,-11,-19],[1,11,-19],[2,0,-26]]) {
        oval(g,"#853f50",x+dx,y+dy,10,8);
        oval(g,"#dd647a",x+dx,y+dy-2,10,7);
        oval(g,"#ff9ba5",x+dx-2,y+dy-4,7,5);
        flower(g,x+dx,y+dy-2, buds.includes(i) ? cream : "#ffced1", buds.includes(i) ? 3 : 1);
      }
    }
    return;
  }
  if (WINTER) {
    if (id === 1) {
      // Hoa tuyết (snowdrop): cuống cong, chuông trắng rủ xuống
      for (const [dx, base] of [[-12, 16], [12, 18], [0, 24]]) {
        const top = y - base - (grown ? 4 : 0);
        r(FROST.k, x + dx - 2, top + 10, 2, y - top - 10);
        for (const [side, h] of [[-1, 11], [1, 8]]) {
          for (let i = 0; i < h; i++) {
            r(FROST.k, x + dx - 1 + side * (1 + (i >> 2)), y - i, 2);
            if (i % 3) r(FROST.l, x + dx - 1 + side * (1 + (i >> 2)), y - i);
          }
        }
        stamp(g, SNOWDROP, FROST, x + dx + 1, top + 11);
      }
      return;
    }
    if (id === 2) {
      // Cây tầm gửi: chùm lá treo trên móc gỗ, buộc nơ đỏ, điểm quả trắng
      r(wood, x - 15, y - 35, 3, 36);
      r("#bd7246", x - 14, y - 34, 1, 34);
      r(wood, x - 13, y - 36, 15, 3);
      r(P.snow[0], x - 14, y - 37, 14, 1);
      r(wood, x, y - 33, 1, 3);
      stamp(g, MISTLETOE, { k: P.pine[0], g: P.pine[2], l: "#5fae6e" }, x, y - 10);
      const berries = grown ? [[-1, -21], [3, -18], [-4, -17], [0, -13], [5, -12], [-6, -12]] : [[-1, -20], [2, -14]];
      for (const [dx, dy] of berries) {
        r(P.snowShadow, x + dx, y + dy, 3, 3);
        r(P.snow[0], x + dx, y + dy, 2, 2);
      }
      if (grown) {
        r(P.redDark, x - 5, y - 32, 11, 4);
        r(P.red, x - 5, y - 32, 4, 3);
        r(P.red, x + 2, y - 32, 4, 3);
        r("#ff8a8f", x - 1, y - 31, 3, 2);
        r(P.red, x - 3, y - 28, 2, 4);
        r(P.red, x + 2, y - 28, 2, 4);
      }
      return;
    }
  } else {
    for (const dx of [-13, 13, 0]) {
      const h = (dx ? 13 : 22) + (grown ? 5 : 0);
      const top = y - h;
      r("#21503a", x + dx - 1, top, 3, h);
      r("#8db949", x + dx, top, 1, h);
      leaf(g, x + dx, y - 5, -1);
      leaf(g, x + dx, y - 9, 1);
      if (id === 0) flower(g, x + dx, top, gold, dx ? 3 : 5);
      if (id === 1) {
        for (let i = -5; i <= 5; i++) {
          const tip = Math.abs(i) % 4;
          r("#862f4c", x + dx + i, top - 6 + tip, 1, 12 - tip - Math.floor(Math.abs(i) / 2));
          r(i < -2 ? "#ffaaa5" : i < 2 ? "#ff5865" : "#dc3557", x + dx + i, top - 6 + tip, 1, 9 - tip);
        }
      }
      if (id === 2) {
        for (let j = 0; j < 3; j++) leaf(g, x + dx, top + j * 4, j % 2 ? -1 : 1);
        if (grown) flower(g, x + dx, top - 6, "#d0adff", 2);
      }
    }
  }
}

function tree(g, x, y) {
  const r = brush(g);
  r(wood, x - 6, y - 34, 13, 34);
  r("#ae6038", x - 4, y - 24, 4, 23);
  r(wood, x - 10, y - 2, 22, 3);
  for (const [dx,dy] of [[0,-31],[-14,-36],[13,-37],[0,-48]]) {
    oval(g, WINTER ? P.pine[0] : dark, x + dx, y + dy, 17, 13);
    oval(g, WINTER ? P.pine[1] : "#207455", x + dx, y + dy - 2, 16, 12);
    oval(g, WINTER ? P.pine[2] : "#4c9e44", x + dx - 2, y + dy - 6, 13, 8);
    oval(g, WINTER ? P.snow[1] : "#8bc842", x + dx - 5, y + dy - 9, 8, 4);
    r(WINTER ? P.snow[0] : "#cbe961", x + dx - 7, y + dy - 12, 5, 2);
    r(WINTER ? P.snow[2] : "#b5dc4f", x + dx + 7, y + dy - 6, 3, 2);
  }
}

function cottage(g, x, y, cafe) {
  const r = brush(g);
  r(wood,x,y,56,23);
  for (let i = 0; i < 6; i++) {
    r(cafe ? cream : "#7ed5c9",x+2+i*9,y,8,21);
    r(cafe ? "#ffca80" : "#cff4db",x+3+i*9,y+3,2,12);
    if (!cafe) oval(g, "#519450", x+5+i*9, y+18, 4, 4+i%3);
  }
  r(wood,x+22,y+4,13,19);
  r("#2b5749",x+24,y+6,9,17);
  r(gold,x+31,y+15,2,2);
  for (let i = 0; i <= 14; i++) {
    r(wood,x+12-i,y-15+i,32+2*i,3);
    for (let j = 0; j < 6; j++) {
      const w = 5 + i / 3;
      r(WINTER ? (cafe ? (j%2 ? P.red : P.snow[1]) : (j%2 ? P.green : P.snow[1])) : (cafe ? (j%2 ? "#f76d48" : cream) : "#4f9da2"),x+13-i+j*w,y-15+i,Math.floor(w));
      r(WINTER ? P.snow[0] : (cafe ? wood : "#ceffe2"),x+13-i+j*w,y-15+i);
    }
  }
  r("#fbc581",x-2,y,60,2);
  if (WINTER) {
    r(P.snow[0],x+8,y-16,40,2);
    r(P.snow[1],x+4,y-14,48,1);
    r(P.red,x+22,y+2,13,2);
  }
}

// Bụi cây thường xanh phủ tuyết (đèn nhấp nháy vẽ lúc chạy).
function shrub(g, x, y) {
  oval(g, P.pine[0], x, y, 7, 5);
  oval(g, P.pine[1], x, y - 1, 6, 4);
  oval(g, P.pine[2], x - 1, y - 3, 4, 2);
  oval(g, P.snow[0], x, y - 5, 4, 1);
}

function snowman(g, x, y) {
  const r = brush(g);
  oval(g, P.snowShadow, x + 2, y + 1, 8, 2);
  oval(g, P.snow[3], x, y - 5, 7, 6);
  oval(g, P.snow[0], x - 1, y - 6, 6, 5);
  oval(g, P.snow[3], x, y - 15, 5, 5);
  oval(g, P.snow[0], x - 1, y - 16, 4, 4);
  r("#23140b", x - 2, y - 17, 1, 1);
  r("#23140b", x + 1, y - 17, 1, 1);
  r(P.goldWarm, x, y - 15, 4, 1);
  r(P.red, x - 4, y - 12, 9, 2);
  r(P.red, x + 3, y - 10, 2, 5);
  r("#23140b", x, y - 6, 1, 1);
  r("#23140b", x, y - 3, 1, 1);
  r(P.trunk, x - 6, y - 8, 3, 1);
  r(P.trunk, x + 4, y - 9, 3, 1);
  r(P.redDark, x - 4, y - 23, 9, 3);
  r(P.red, x - 3, y - 26, 7, 3);
  r(P.snow[0], x - 5, y - 21, 11, 2);
}

const LAMP_GLOW = {};
if (WINTER) {
  for (const c of P.lights) LAMP_GLOW[c] = c + "44";
}
const shrubs = [[82, 100], [158, 100], [82, 158], [158, 158]];
// Đèn trên cây thông, mái nhà và bụi cây: [x, y] phẳng.
const lampPts = [];
if (WINTER) {
  for (let k = 0; k < 10; k++) lampPts.push(52 + k * 6, 29 + (k % 2));
  for (const bx of [16, 222]) {
    for (const [dx, dy] of [[-12, -28], [0, -20], [10, -30], [-4, -37], [13, -42], [-8, -50], [4, -56]]) lampPts.push(bx + dx, 54 + dy);
  }
  for (const [sx, sy] of shrubs) lampPts.push(sx - 4, sy - 3, sx + 3, sy - 1);
}

export function scenery(g, period, walk = -1) {
  const r = brush(g), rand = randomSeries();
  const night = period === "night", dusk = period === "sunset" || walk === 2;
  const sky = WINTER ? (night && walk < 0 ? ["#14204a","#2a3d7a","#5c6e9c"] :
    dusk ? ["#8d6c9e","#e0899a","#ffc69b"] : ["#8fb4d8","#b9d3ea","#e3eef8"]) : (night && walk < 0 ? ["#263558","#425890","#9986a5"] :
    dusk ? ["#ce7090","#ff9963","#ffd981"] : ["#68bbe4","#8cddf1","#c0f0dc"]);
  const horizon = walk >= 0 ? 92 : 38;
  r(sky[0],0,0,240,184);
  r(sky[1],0,horizon/3,240,horizon);
  r(sky[2],0,horizon*2/3,240,horizon);
  oval(g, cream, 145, horizon / 2, walk >= 0 ? 20 : 9, walk >= 0 ? 20 : 9);
  if (night && walk < 0) {
    oval(g,sky[0],141,15,8,8);
    for(let i=0;i<40;i++) r(cream, rand(240), rand(30));
  } else {
    for (const x of [36,99,196]) {
      const y = rand(15) + 8;
      r(WINTER ? P.snow[0] : "#fff4ce",x-15,y,30,3);
      r(WINTER ? P.snow[0] : "#fff4ce",x-9,y-3,17,4);
      r(WINTER ? P.snow[0] : "#fff4ce",x-4,y-5,7,3);
    }
  }
  for (let x = 0; x < 240; x += 2) {
    const y = horizon - 7 - Math.round(5*Math.cos(x/15)+4*Math.sin(x/8));
    r(WINTER ? (night && walk < 0 ? "#3a4d7a" : P.snow[3]) : (night && walk < 0 ? "#37476b" : "#5bafa2"),x,y,2,22);
    r(WINTER ? P.pine[1] : "#327d63",x,horizon-4-rand(5),2,18);
  }
  r(WINTER ? P.snow[1] : "#89bf4f",0,horizon,240,184-horizon);
  if (walk === 2) {
    r(WINTER ? P.ice[3] : "#537e99",0,horizon,240,92);
    for(let i=0;i<400;i++) {
      const x = rand(240);
      r(WINTER ? (Math.abs(x-145)<rand(37) ? "#ffe3a0" : P.ice[1]) : (Math.abs(x-145)<rand(37) ? "#ffc477" : "#82a7a1"),x,92+rand(92),rand(12)+1);
    }
  } else {
    for(let i=0;i<1100;i++) r((WINTER ? [P.snow[2],P.snow[0],P.snow[3]] : ["#669e44","#a5cf50","#d7dd66"])[i%3],rand(240),horizon+rand(184-horizon),rand(4)+1,2);
  }
  if (walk >= 0) {
    g.save();
    g.scale(2,2);
    if (walk !== 2) {
      for(let i=0;i<42;i++) r(WINTER ? P.path[0] : "#f3bd7e",52-i,51+i,16+i*2);
      cottage(g,walk ? -7 : 29,39,true);
      if(walk) cottage(g,80,39,false);
    }
    tree(g,4,78);
    tree(g,113,84);
    for(let i=0;i<18;i++) flower(g,i*7,88+rand(5),i%2 ? gold : (WINTER ? P.red : "#ff96ae"),2);
    g.restore();
    return;
  }
  for (let y of [41,49]) r("#a26343",0,y,240,4);
  if (WINTER) {
    r(P.pine[0],0,33,240,1);
  }
  for (let x=0; x<240; x+=10) {
    r(wood,x,37,6,18);
    r(WINTER ? "#e9dcc4" : "#fed390",x,36,5,16);
    if (WINTER) {
      r(P.snow[0],x,34,5,3);
    } else {
      r(cream,x+1,35,3,3);
    }
  }
  cottage(g,50,27,false);
  tree(g,16,54);
  tree(g,222,54);
  if (WINTER) {
    snowman(g,36,68);
  }
  for (let i = 0; i < 24; i++) {
    const x = rand(240), y = 52 + rand(11);
    if (x < 10 || x > 230 || (x > 90 && x < 120)) flower(g, x, y, WINTER ? (i % 2 ? P.snow[0] : P.red) : (i % 2 ? cream : gold), 1);
  }
  if (WINTER) {
    for (let i = 0; i < 6; i++) {
      const [x, y] = beds[i];
      r(P.frostGrass[1], x - 32, y - 7, 66, 23);
      r(wood, x - 32, y - 10, 64, 22);
      r("#ffc77f", x - 31, y - 9, 62, 17);
      r("#894731", x - 29, y - 7, 58, 12);
      r(P.snow[2], x - 29, y - 7, 58, 3);
      for (let j = 0; j < 28; j++) r(j % 2 ? "#a86a45" : "#4f2e22", x - 28 + rand(55), y - 4 + rand(9), 2);
      for (let j = 0; j < 7; j++) r(P.snow[j % 2], x - 29 + rand(52), y - 8 + rand(3), 3 + rand(4), 2);
      r("#bd6736", x - 31, y + 7, 62, 4);
      for (const dx of [-30, 26]) {
        r(wood, x + dx, y - 11, 5, 25);
        r("#da9251", x + dx + 1, y - 11, 3, 23);
        r(P.snow[0], x + dx, y - 13, 5, 3);
      }
    }
    // Bụi cây thường xanh giữa các luống
    for (const [sx, sy] of shrubs) shrub(g, sx, sy);
  }
  // Mầm non phủ sương trên nền tuyết
  for (let i = 0; i < (WINTER ? 16 : 6); i++) {
    if (WINTER) {
      const sx = [4, 81, 157, 235][i % 4] + rand(6) - 3, sy = 66 + rand(114);
      r(P.frostGrass[2], sx, sy, 1, 3);
      r(i % 3 ? P.ice[1] : P.snow[0], sx - 1, sy - 1, 3, 2);
    } else {
      const [x, y] = beds[i];
      r("#578c3f", x - 32, y - 7, 66, 23);
      r(wood, x - 32, y - 10, 64, 22);
      r("#ffc77f", x - 31, y - 9, 62, 17);
      r("#894731", x - 29, y - 7, 58, 12);
      r("#58362a", x - 29, y - 7, 58, 3);
      for (let j = 0; j < 28; j++) r(j % 2 ? "#bb7040" : "#633624", x - 28 + rand(55), y - 4 + rand(9), 2);
      r("#bd6736", x - 31, y + 7, 62, 4);
      for (const dx of [-30, 26]) {
        r(wood, x + dx, y - 11, 5, 25);
        r("#da9251", x + dx + 1, y - 11, 3, 23);
        r(cream, x + dx + 1, y - 11, 3, 2);
      }
    }
  }
  if (!WINTER) {
    for (let i = 0; i < 16; i++) flower(g, [4, 81, 157, 235][i % 4] + rand(6) - 3, 66 + rand(114), i % 3 ? cream : "#ff9671", 1);
  }
  if (night) r(WINTER ? "#10205a50" : "#19235445", 0, 0, 240, 184);
}

export function paintPixels(g, pixels, x, y, size) {
  const r = brush(g);
  pixels.forEach((v,i) => {
    if (v) r(inks[v-1], x + (i%8)*size, y + Math.floor(i/8)*size, size, size);
  });
}

export function drawBeds(g, base, data, state) {
  const r = brush(g);
  g.drawImage(base,0,0);
  if (data.pixels.some(Boolean)) {
    r(wood, 53,29,20,20);
    r(cream,54,30,18,18);
    paintPixels(g,data.pixels,55,31,2);
  }
  beds.forEach(([x,y],i) => {
    const wet = data.watered.includes(i);
    const growing = state.water === i;
    const rise = growing ? state.growth : 1;
    if (wet) oval(g,WINTER ? "#3b4a6b" : "#503537",x,y,21,4);
    if (i===5 && state.sown && (!growing || rise < 0.25)) {
      oval(g,gold,x,y-2,3,2);
      leaf(g,x,y-4,1);
    } else {
      g.save();
      g.translate(x,y);
      g.scale(1, i===5 && growing ? rise : 0.68 + rise*0.32);
      plant(g,i,0,0,wet,state.sown ? state.growingSeed : data.seed?.type,data.straight,data.buds);
      g.restore();
    }
    if (WINTER) {
      oval(g, P.snow[1], x - 17, y + 2, 4, 1);
      oval(g, P.snow[0], x + 16, y + 2, 4, 1);
    }
    if (growing) {
      for (let j=0;j<9;j++) {
        const dx = x-16+j*4, dy = y-42+Math.floor((rise*52+j*11)%42);
        r("#72e4ff",dx,dy,2,4);
        r(cream,dx,dy,1,2);
      }
    }
  });
}

export function drawGarden(g, layer, state, time, night) {
  g.drawImage(layer, 0, 0);
  const r = brush(g);
  const blink = time % 4 > 3.8;
  // Nam (matches NAM_APPEARANCE: caramel hair, cream shirt, forest-green overalls)
  oval(g, "#578839", 139, 56, 11, 3);
  r(wood, 134, 53, 4, 3);
  r(wood, 140, 53, 4, 3);
  r("#f7f3d4", 131, 43, 16, 8);
  r("#1e472d", 133, 44, 12, 10);
  r("#2f6e44", 134, 45, 10, 8);
  r("#47965d", 135, 45, 3, 7);
  r("#38824e", 134, 43, 2, 4);
  r("#38824e", 142, 43, 2, 4);
  r("#f5c85b", 134, 46, 2, 2);
  r("#f5c85b", 142, 46, 2, 2);
  r("#f9cca4", 130, 48, 3, 4);
  r("#f9cca4", 145, 48, 3, 4);
  r("#7d4315", 130, 27, 18, 16);
  r("#b86b28", 131, 26, 16, 12);
  r("#b86b28", 133, 25, 12, 3);
  r("#e09548", 133, 26, 10, 4);
  r("#e09548", 132, 29, 3, 3);
  r("#f9cca4", 132, 34, 14, 9);
  r("#b86b28", 132, 32, 14, 3);
  r("#b86b28", 135, 34, 3, 2);
  r("#b86b28", 142, 34, 2, 2);
  r("#3b2316", 134, 37, 2, blink ? 1 : 3);
  r("#3b2316", 142, 37, 2, blink ? 1 : 3);
  r("#f29d79", 133, 40, 2, 1);
  r("#f29d79", 143, 40, 2, 1);
  r("#a64d3c", 138, 41, 3, 1);
  if (WINTER) {
    // Khăn quàng đỏ và mũ ông già Noel của Nam
    r(P.red, 132, 43, 14, 3);
    r(P.redDark, 132, 45, 14, 1);
    r(P.red, 142, 46, 3, 6);
    r(P.red, 131, 22, 16, 5);
    r(P.red, 134, 19, 10, 4);
    r(P.red, 142, 17, 5, 3);
    r(P.red, 146, 19, 3, 3);
    r(P.snow[0], 148, 20, 4, 4);
    r(P.snow[0], 130, 26, 18, 3);
  } else {
    // Playful little garden sprout on top of Nam's hair
    r("#2a6332", 139, 22, 1, 4);
    r("#67c259", 140, 21, 3, 2);
    r("#98f07e", 141, 21, 2, 1);
  }

  // Mèo mướp Sữa, nấm đỏ và bình tưới trong Vườn đam mê
  const pet = state.pet > state.now;
  const y = pet ? 42 : 45;
  r("#6a5c4e", 166, 49, 16, 8);
  r("#d9ccb7", 167, 49, 14, 7);
  r("#6a5c4e", 170, 49, 2, 4);
  r("#6a5c4e", 175, 49, 2, 4);
  r("#e3d6c2", 163, y, 13, 9);
  r("#6a5c4e", 167, y, 1, 2);
  r("#6a5c4e", 170, y, 1, 2);
  for (const x of [163, 173]) {
    r("#c7b8a1", x, y - 3, 3, 4);
    r("#f2aeb9", x + 1, y - 2, 1, 2);
    r(dark, x === 163 ? 165 : 172, y + 3, 2, pet ? 1 : 2);
  }
  r("#fffaf0", 168, y + 5, 3, 3);
  r("#cfc0aa", 180, 46 + Math.sin(time * 3) * 2, 3, 8);
  r("#6a5c4e", 180, 46 + Math.sin(time * 3) * 2, 3, 2);
  if (pet) flower(g, 169, 32, "#ff7693", 2);
  r(cream,35,51,5,7);
  oval(g,"#d44431",37,50,7,4);
  r(cream,33,49,2,2);
  r(cream,38,47,2,2);
  r(dark,200,46,8,8);
  r("#82bc60",201,47,6,5);
  r("#357689",190,44,13,13);
  r("#8bdfc9",191,45,10,10);
  r("#458a95",186,47,6,4);
  r("#8bdfc9",184,44,5,4);

  function flight(until) {
    if (!until || until <= state.now) return 0;
    if (until === Infinity) return 1;
    const left = until-state.now;
    return Math.min(1,left/650,(3200-left)/650);
  }
  const bee = flight(state.bee), butterfly = flight(state.hand);
  const bx = 111 - 67*bee + Math.sin(time*2)*6;
  const by = 28 + 36*bee + Math.sin(time*4)*2;
  r(cream,bx-1,by-3,5,4);
  r(wood,bx-3,by,8,5);
  r(gold,bx-2,by+1,2,3);
  r(gold,bx+1,by+1,2,3);
  const x = 189 - 57*butterfly + Math.sin(time)*9*(1-butterfly);
  const h = 21 + 25*butterfly + Math.cos(time*2)*4;
  for(const side of [-1,1]) {
    oval(g,"#764d97",x+side*3,h,3,4);
    oval(g,"#edaaff",x+side*3,h-1,time%0.5>0.25 ? 1 : 2,2);
  }
  r(dark,x,h-1,1,6);
  if (night) for(let i=0;i<16;i++) {
    const x = (i*43)%240 + Math.sin(i+time)*3;
    const y = 28+i*9+Math.cos(i+time)*3;
    if(Math.sin(i+time*2)>0) {
      r(WINTER ? "#bfe6f755" : "#fff77555",x-1,y-1,4,4);
      r(WINTER ? "#e8f7ff" : "#fff995",x,y,2,2);
    }
  }
  if (WINTER) {
    // Đèn dây nhấp nháy
    for (let i = 0, n = 0; i < lampPts.length; i += 2, n++) {
      const c = lightColor(n, time, REDUCED_MOTION);
      r(c, lampPts[i], lampPts[i + 1], 2, 2);
      if (night) r(LAMP_GLOW[c], lampPts[i] - 1, lampPts[i + 1] - 1, 4, 4);
    }
    // Tuyết rơi nhẹ
    for (let i = 0; i < 14; i++) {
      const sx = (i * 37 + time * (3 + i % 3) + Math.sin(time * 0.8 + i) * 4) % 240;
      const sy = (i * 23 + time * (9 + i % 4 * 3)) % 184;
      r("#ffffffd0", sx, sy, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    }
  }
}
