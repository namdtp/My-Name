import { GARDEN_SEEDS as seeds, GARDEN_INKS as inks } from "../data/content.js";
import { WINTER_PALETTE as P, lightColor } from "../data/season.js";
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
    r(P.pine[0], -2, -16, 5, 17);
    r("#2a6b47", -1, -16, 3, 16);
    leaf(g, 0, -5, 1);
    leaf(g, 0, -8, -1);
    const bracts = grown
      ? [[-11,-2],[11,-2],[-7,-10],[7,-10],[0,-13],[-3,2],[4,2]]
      : [[-8,-1],[8,-1],[0,-9]];
    for (const [dx, dy] of bracts) {
      oval(g, P.redDark, dx, -20 + dy + 1, 6, 3);
      oval(g, P.red, dx, -20 + dy, 5, 3);
      r("#ff8a8f", dx - 2, -21 + dy, 3);
    }
    r(P.gold, -2, -22, 5, 4);
    r(P.goldWarm, -1, -21, 3, 2);
    g.restore();
    return;
  }
  if (id === 4) {
    // Mầm sương giá: cây non phủ băng, nụ trắng xanh
    r(wood, x - 3, y - 24, 6, 25);
    r("#bd7246", x - 1, y - 19, 2, 20);
    for (let i = 0; i < 11; i++) {
      r(wood, x + i, y - 7 - i, 3, 4);
      r(wood, x - i, y - 9 - i, 3, 4);
    }
    for (const [i,dx,dy] of [[0,-11,-19],[1,11,-19],[2,0,-26]]) {
      oval(g,"#3b5a8c",x+dx,y+dy,10,8);
      oval(g,"#8fcbe8",x+dx,y+dy-2,10,7);
      oval(g,"#e8f7ff",x+dx-2,y+dy-4,7,5);
      flower(g,x+dx,y+dy-2, buds.includes(i) ? P.snow[0] : "#c6dbee", buds.includes(i) ? 3 : 1);
    }
    return;
  }
  if (id === 0) {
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
    return;
  }
  if (id === 1) {
    // Hoa tuyết (snowdrop): ba chiếc chuông trắng rủ xuống
    for (const [dx, base] of [[-12, 15], [0, 22], [12, 17]]) {
      const h = base + (grown ? 4 : 0);
      r("#173f2c", x + dx - 1, y - h, 3, h);
      r("#4aa36a", x + dx, y - h, 1, h);
      leaf(g, x + dx, y - 5, -1);
      leaf(g, x + dx, y - 9, 1);
      const cy = y - h + 3;
      oval(g, "#8fa9cc", x + dx + 2, cy + 3, 4, 5);
      oval(g, "#f4f9ff", x + dx + 2, cy + 2, 3, 4);
      r("#4aa36a", x + dx + 1, cy + 7, 3, 2);
    }
    return;
  }
  if (id === 2) {
    // Cây tầm gửi: cành treo lá xanh bầu và quả trắng
    r(wood, x - 1, y - 26, 3, 27);
    r(wood, x - 16, y - 28, 33, 3);
    for (const dx of [-12, 0, 12]) {
      oval(g, "#173f2c", x + dx, y - 20, 4, 8);
      oval(g, "#3a835a", x + dx - 1, y - 21, 3, 6);
      oval(g, "#2a6b47", x + dx + 5, y - 22, 3, 6);
      if (grown) {
        oval(g, "#a3bfdc", x + dx + 3, y - 12, 2, 2);
        oval(g, "#f4f9ff", x + dx + 3, y - 13, 2, 2);
        oval(g, "#f4f9ff", x + dx - 2, y - 13, 1, 1);
      }
    }
    if (grown) {
      r(P.red, x - 4, y - 28, 9, 3);
      r(P.redDark, x - 4, y - 25, 3, 3);
      r(P.redDark, x + 2, y - 25, 3, 3);
    }
    return;
  }
}

function tree(g, x, y) {
  const r = brush(g);
  r(wood, x - 6, y - 34, 13, 34);
  r("#ae6038", x - 4, y - 24, 4, 23);
  r(wood, x - 10, y - 2, 22, 3);
  for (const [dx,dy] of [[0,-31],[-14,-36],[13,-37],[0,-48]]) {
    oval(g, P.pine[0], x + dx, y + dy, 17, 13);
    oval(g, P.pine[1], x + dx, y + dy - 2, 16, 12);
    oval(g, P.pine[2], x + dx - 2, y + dy - 6, 13, 8);
    oval(g, P.snow[1], x + dx - 5, y + dy - 9, 8, 4);
    r(P.snow[0], x + dx - 7, y + dy - 12, 5, 2);
    r(P.snow[2], x + dx + 7, y + dy - 6, 3, 2);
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
      r(cafe ? (j%2 ? P.red : P.snow[1]) : (j%2 ? P.green : P.snow[1]),x+13-i+j*w,y-15+i,Math.floor(w));
      r(P.snow[0],x+13-i+j*w,y-15+i);
    }
  }
  r("#fbc581",x-2,y,60,2);
  r(P.snow[0],x+8,y-16,40,2);
  r(P.snow[1],x+4,y-14,48,1);
  r(P.red,x+22,y+2,13,2);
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
for (const c of P.lights) LAMP_GLOW[c] = c + "44";
const shrubs = [[82, 100], [158, 100], [82, 158], [158, 158]];
// Đèn trên cây thông, mái nhà và bụi cây: [x, y] phẳng.
const lampPts = [];
for (let k = 0; k < 10; k++) lampPts.push(52 + k * 6, 29 + (k % 2));
for (const bx of [16, 222]) {
  for (const [dx, dy] of [[-12, -28], [0, -20], [10, -30], [-4, -37], [13, -42], [-8, -50], [4, -56]]) lampPts.push(bx + dx, 54 + dy);
}
for (const [sx, sy] of shrubs) lampPts.push(sx - 4, sy - 3, sx + 3, sy - 1);

export function scenery(g, period, walk = -1) {
  const r = brush(g), rand = randomSeries();
  const night = period === "night", dusk = period === "sunset" || walk === 2;
  const sky = night && walk < 0 ? ["#14204a","#2a3d7a","#5c6e9c"] :
    dusk ? ["#8d6c9e","#e0899a","#ffc69b"] : ["#8fb4d8","#b9d3ea","#e3eef8"];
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
      r(P.snow[0],x-15,y,30,3);
      r(P.snow[0],x-9,y-3,17,4);
      r(P.snow[0],x-4,y-5,7,3);
    }
  }
  for (let x = 0; x < 240; x += 2) {
    const y = horizon - 7 - Math.round(5*Math.cos(x/15)+4*Math.sin(x/8));
    r(night && walk < 0 ? "#3a4d7a" : P.snow[3],x,y,2,22);
    r(P.pine[1],x,horizon-4-rand(5),2,18);
  }
  r(P.snow[1],0,horizon,240,184-horizon);
  if (walk === 2) {
    r(P.ice[3],0,horizon,240,92);
    for(let i=0;i<400;i++) {
      const x = rand(240);
      r(Math.abs(x-145)<rand(37) ? "#ffe3a0" : P.ice[1],x,92+rand(92),rand(12)+1);
    }
  } else {
    for(let i=0;i<1100;i++) r([P.snow[2],P.snow[0],P.snow[3]][i%3],rand(240),horizon+rand(184-horizon),rand(4)+1,2);
  }
  if (walk >= 0) {
    g.save();
    g.scale(2,2);
    if (walk !== 2) {
      for(let i=0;i<42;i++) r(P.path[0],52-i,51+i,16+i*2);
      cottage(g,walk ? -7 : 29,39,true);
      if(walk) cottage(g,80,39,false);
    }
    tree(g,4,78);
    tree(g,113,84);
    for(let i=0;i<18;i++) flower(g,i*7,88+rand(5),i%2 ? gold : P.red,2);
    g.restore();
    return;
  }
  for (let y of [41,49]) r("#a26343",0,y,240,4);
  r(P.pine[0],0,33,240,1);
  for (let x=0; x<240; x+=10) {
    r(wood,x,37,6,18);
    r("#e9dcc4",x,36,5,16);
    r(P.snow[0],x,34,5,3);
  }
  cottage(g,50,27,false);
  tree(g,16,54);
  tree(g,222,54);
  snowman(g,36,68);
  for (let i = 0; i < 24; i++) {
    const x = rand(240), y = 52 + rand(11);
    if (x < 10 || x > 230 || (x > 90 && x < 120)) flower(g, x, y, i % 2 ? P.snow[0] : P.red, 1);
  }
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
  // Mầm non phủ sương trên nền tuyết
  for (let i = 0; i < 16; i++) {
    const sx = [4, 81, 157, 235][i % 4] + rand(6) - 3, sy = 66 + rand(114);
    r(P.frostGrass[2], sx, sy, 1, 3);
    r(i % 3 ? P.ice[1] : P.snow[0], sx - 1, sy - 1, 3, 2);
  }
  if (night) r("#10205a50", 0, 0, 240, 184);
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
    if (wet) oval(g,"#3b4a6b",x,y,21,4);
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
    oval(g, P.snow[1], x - 17, y + 2, 4, 1);
    oval(g, P.snow[0], x + 16, y + 2, 4, 1);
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
      r("#bfe6f755",x-1,y-1,4,4);
      r("#e8f7ff",x,y,2,2);
    }
  }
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
