import { poseCache } from "./pose-cache.js";
import { DEFAULT_APPEARANCE, APPEARANCE_OPTIONS } from "../data/content.js";
import { INK_OUTLINE } from "./terrain.js";
import { WINTER, WINTER_PALETTE as WP } from "../data/season.js";

export function getAppearancePalette(app) {
  const a = app || DEFAULT_APPEARANCE;
  return {
    hat: a.hat || DEFAULT_APPEARANCE.hat,
    hair: APPEARANCE_OPTIONS.hairs.find((h) => h.id === a.hair) || APPEARANCE_OPTIONS.hairs[0],
    skin: APPEARANCE_OPTIONS.skins.find((s) => s.id === a.skin) || APPEARANCE_OPTIONS.skins[0],
    outfit: APPEARANCE_OPTIONS.outfits.find((o) => o.id === a.outfit) || APPEARANCE_OPTIONS.outfits[0]
  };
}

const pose = poseCache(32, 52, 80);

export function drawCharacterSprite(g, x, y, {
  dir = "down",
  bob = 0,
  legSwing = 0,
  armSwing = 0,
  appearance = DEFAULT_APPEARANCE,
  shadowColor = "rgba(18, 36, 18, 0.36)",
  seated = false,
  hug = false // hai tay đang ôm, vẽ sau bằng drawHugArms
} = {}) {
  const a = appearance || DEFAULT_APPEARANCE;
  const key = [a.hat, a.hair, a.skin, a.outfit, dir, bob, legSwing, armSwing, seated, hug, shadowColor].join("|");
  const image = pose(key, layer => {
    paintCharacter(layer, 16, 40, dir, bob, legSwing, armSwing, a, shadowColor, seated, hug);
  });
  g.drawImage(image, x - 16, y - 40);
}

// Hai người ôm nhau: khách ở (x, y), Nam ở namX, side = 1 khi Nam đứng bên phải khách.
export function drawHugArms(g, x, y, namX, side, guest, nam) {
  const mine = getAppearancePalette(guest), his = getAppearancePalette(nam);
  const r = (c, from, to, top, h) => { g.fillStyle = c; g.fillRect(Math.min(from, to), y + top, Math.abs(to - from), h); };
  // Tay Nam đi sau lưng khách, chỉ thấy khuỷu và bàn tay ở mép ngoài.
  const back = x - side * 8;
  r(INK_OUTLINE, back - side, back + side * 5, -9, 5);
  r(his.outfit.shirt, back + side * 2, back + side * 4, -8, 3);
  r(his.skin.main, back, back + side * 2, -8, 3);
  // Tay khách vắt ngang trước ngực Nam ra tới lưng.
  const reach = namX + side * 6;
  r(INK_OUTLINE, x + side * 2, reach + side, -8, 6);
  r(mine.outfit.shirt, x + side * 3, reach - side * 2, -7, 4);
  r(mine.skin.main, reach - side * 2, reach, -7, 4);
}

function paintCharacter(g, x, y, dir, bob, legSwing, armSwing, appearance, shadowColor, seated, hug) {
  const pal = getAppearancePalette(appearance);
  const hat = pal.hat;
  const hair = pal.hair;
  const skin = pal.skin;
  const outfit = pal.outfit;
  const side = dir === "right" ? -1 : 1; // phía rủ của chóp mũ Noel

  // Soft elliptical ground shadow
  if (shadowColor) {
    g.fillStyle = shadowColor;
    g.fillRect(x - 8, y + 3, 16, 4);
    g.fillRect(x - 6, y + 2, 12, 6);
  }

  // Dark 16-bit silhouette outline around boots, torso & head
  g.fillStyle = INK_OUTLINE;
  if (!seated) {
    g.fillRect(x - 7, y + legSwing, 6, 6);
    g.fillRect(x + 1, y - legSwing, 6, 6);
  } else {
    g.fillRect(x - 6, y - 1, 5, 5);
    g.fillRect(x + 1, y - 1, 5, 5);
  }
  g.fillRect(x - 9, y - 11 - bob, 18, 12);
  g.fillRect(x - 8, y - 22 - bob, 16, 12);

  // Hat / hair crown silhouette outline
  if (hat === "straw") {
    g.fillRect(x - 11, y - 25 - bob, 22, 6);
    g.fillRect(x - 8, y - 29 - bob, 16, 6);
  } else if (hat === "beanie") {
    g.fillRect(x - 8, y - 27 - bob, 16, 8);
    g.fillRect(x - 3, y - 30 - bob, 6, 4);
  } else if (hat === "headband") {
    g.fillRect(x - 8, y - 25 - bob, 16, 6);
    g.fillRect(x - 6, y - 27 - bob, 12, 3);
  } else if (hat === "santa") {
    g.fillRect(x - 8, y - 27 - bob, 16, 8);
    g.fillRect(x - 6, y - 29 - bob, 12, 3);
    g.fillRect(x + side * 6 - 4, y - 31 - bob, 8, 8);
  } else if (hat === "reindeer") {
    g.fillRect(x - 8, y - 25 - bob, 16, 6);
    g.fillRect(x - 6, y - 27 - bob, 12, 3);
    g.fillRect(x - 9, y - 35 - bob, 6, 11);
    g.fillRect(x + 3, y - 35 - bob, 6, 11);
    g.fillRect(x - 11, y - 34 - bob, 3, 4);
    g.fillRect(x + 8, y - 34 - bob, 3, 4);
  } else {
    g.fillRect(x - 8, y - 25 - bob, 16, 6);
    g.fillRect(x - 6, y - 27 - bob, 12, 3);
  }

  // Boots
  if (!seated) {
    g.fillStyle = "#5c3318";
    g.fillRect(x - 6, y + 1 + legSwing, 4, 4);
    g.fillRect(x + 2, y + 1 - legSwing, 4, 4);
    g.fillStyle = "#8c542b";
    g.fillRect(x - 6, y + 1 + legSwing, 2, 2);
    g.fillRect(x + 2, y + 1 - legSwing, 2, 2);
  } else {
    g.fillStyle = "#5c3318";
    g.fillRect(x - 5, y, 3, 3);
    g.fillRect(x + 2, y, 3, 3);
  }

  // Swinging sleeves & hands
  if (!hug) {
    g.fillStyle = outfit.shirt;
    g.fillRect(x - 8, y - 9 - bob + armSwing, 3, 5);
    g.fillRect(x + 5, y - 9 - bob - armSwing, 3, 5);
    g.fillStyle = skin.main;
    g.fillRect(x - 8, y - 4 - bob + armSwing, 3, 2);
    g.fillRect(x + 5, y - 4 - bob - armSwing, 3, 2);
  }

  // Overalls / cozy tunic & shirt with brass buttons
  g.fillStyle = outfit.main;
  g.fillRect(x - 6, y - 7 - bob, 12, 8);
  g.fillStyle = outfit.hi;
  g.fillRect(x - 5, y - 7 - bob, 10, 4);
  g.fillStyle = outfit.shirt;
  g.fillRect(x - 6, y - 10 - bob, 12, 4);
  g.fillStyle = outfit.strap;
  g.fillRect(x - 4, y - 10 - bob, 2, 4);
  g.fillRect(x + 2, y - 10 - bob, 2, 4);
  g.fillStyle = outfit.btn;
  g.fillRect(x - 4, y - 7 - bob, 2, 2);
  g.fillRect(x + 2, y - 7 - bob, 2, 2);

  if (WINTER) {
    // Winter scarf (neck) with hanging tail
    g.fillStyle = WP.red;
    g.fillRect(x - 6, y - 10 - bob, 12, 2);
    g.fillStyle = WP.redDark;
    g.fillRect(x - 4, y - 10 - bob, 1, 2);
    g.fillRect(x, y - 10 - bob, 1, 2);
    g.fillRect(x + 4, y - 10 - bob, 1, 2);
    if (dir !== "up") {
      const tx = dir === "right" ? x - 6 : x + 3;
      g.fillStyle = WP.red;
      g.fillRect(tx, y - 8 - bob, 3, 4);
      g.fillStyle = WP.cream;
      g.fillRect(tx, y - 5 - bob, 3, 1);
    }
    // Snow dusting on shoulders
    g.fillStyle = WP.snow[0];
    g.fillRect(x - 8, y - 11 - bob, 3, 1);
    g.fillRect(x + 5, y - 11 - bob, 3, 1);
    g.fillStyle = WP.snow[2];
    g.fillRect(x - 7, y - 10 - bob, 1, 1);
    g.fillRect(x + 6, y - 10 - bob, 1, 1);
  }

  // Face & hair base
  g.fillStyle = skin.main;
  g.fillRect(x - 6, y - 20 - bob, 12, 9);
  g.fillStyle = skin.shade;
  g.fillRect(x - 6, y - 13 - bob, 12, 2);
  g.fillStyle = hair.main;
  g.fillRect(x - 6, y - 21 - bob, 12, 3);

  if (dir === "up") {
    g.fillRect(x - 6, y - 21 - bob, 12, 9);
    g.fillStyle = hair.hi;
    g.fillRect(x - 4, y - 20 - bob, 8, 3);
  } else {
    const eyeOff = dir === "left" ? -2 : dir === "right" ? 2 : 0;
    // Hair side locks
    g.fillStyle = hair.main;
    g.fillRect(x - 6, y - 19 - bob, 2, 5);
    g.fillRect(x + 4, y - 19 - bob, 2, 5);
    g.fillStyle = hair.hi;
    g.fillRect(x - 4, y - 21 - bob, 5, 1);
    // Expressive eyes & rosy cheeks
    g.fillStyle = INK_OUTLINE;
    g.fillRect(x - 4 + eyeOff, y - 17 - bob, 2, 3);
    g.fillRect(x + 2 + eyeOff, y - 17 - bob, 2, 3);
    g.fillStyle = "#ffffff";
    g.fillRect(x - 4 + eyeOff, y - 17 - bob, 1, 1);
    g.fillRect(x + 2 + eyeOff, y - 17 - bob, 1, 1);
    g.fillStyle = "rgba(240, 120, 120, 0.55)";
    g.fillRect(x - 5 + eyeOff, y - 14 - bob, 2, 1);
    g.fillRect(x + 3 + eyeOff, y - 14 - bob, 2, 1);
  }

  // Hat / Hair crown styles
  if (hat === "straw") {
    g.fillStyle = "#d9a448";
    g.fillRect(x - 10, y - 24 - bob, 20, 4);
    g.fillStyle = "#f2c86b";
    g.fillRect(x - 9, y - 24 - bob, 18, 2);
    g.fillStyle = "#f5d37d";
    g.fillRect(x - 6, y - 28 - bob, 12, 5);
    g.fillStyle = "#fff0b3";
    g.fillRect(x - 5, y - 28 - bob, 8, 2);
    g.fillStyle = "#cf4234";
    g.fillRect(x - 6, y - 25 - bob, 12, 2);
  } else if (hat === "beanie") {
    // Cozy ribbed knit beanie + cream pom-pom
    g.fillStyle = "#b53f3a";
    g.fillRect(x - 7, y - 26 - bob, 14, 6);
    g.fillStyle = "#db5a53";
    g.fillRect(x - 5, y - 26 - bob, 10, 3);
    g.fillStyle = "#f5e4c3";
    g.fillRect(x - 7, y - 22 - bob, 14, 2);
    g.fillStyle = "#d4be96";
    g.fillRect(x - 5, y - 22 - bob, 2, 2);
    g.fillRect(x - 1, y - 22 - bob, 2, 2);
    g.fillRect(x + 3, y - 22 - bob, 2, 2);
    // Pom-pom
    g.fillStyle = "#fff5de";
    g.fillRect(x - 2, y - 29 - bob, 4, 3);
  } else if (hat === "headband") {
    // Full hair crown + cozy explorer headband + gold emblem
    g.fillStyle = hair.main;
    g.fillRect(x - 7, y - 24 - bob, 14, 4);
    g.fillRect(x - 5, y - 26 - bob, 10, 3);
    g.fillStyle = hair.hi;
    g.fillRect(x - 4, y - 25 - bob, 6, 2);
    g.fillStyle = "#df5146";
    g.fillRect(x - 7, y - 22 - bob, 14, 2);
    if (dir !== "up") {
      g.fillStyle = "#ffe169";
      g.fillRect(x - 1, y - 23 - bob, 3, 3);
    }
  } else if (hat === "santa") {
    // Santa cap: red body, white brim, drooping tip with pom-pom
    g.fillStyle = hair.main;
    g.fillRect(x - 6, y - 21 - bob, 12, 2);
    g.fillStyle = WP.red;
    g.fillRect(x - 7, y - 27 - bob, 14, 6);
    g.fillRect(x - 5, y - 29 - bob, 10, 3);
    g.fillStyle = WP.redDark;
    g.fillRect(x - 7, y - 23 - bob, 14, 1);
    g.fillStyle = "#e5535c";
    g.fillRect(x - 5, y - 27 - bob, 6, 2);
    // drooping tip
    g.fillStyle = WP.red;
    g.fillRect(x + side * 6 - 3, y - 29 - bob, 6, 5);
    g.fillStyle = WP.redDark;
    g.fillRect(x + side * 6 - 3, y - 25 - bob, 6, 1);
    // pom-pom
    g.fillStyle = WP.snow[0];
    g.fillRect(x + side * 6 - 3, y - 31 - bob, 6, 5);
    g.fillStyle = WP.snow[3];
    g.fillRect(x + side * 6 + (side > 0 ? 1 : -3), y - 28 - bob, 2, 2);
    // white fur brim
    g.fillStyle = WP.snow[0];
    g.fillRect(x - 8, y - 22 - bob, 16, 3);
    g.fillStyle = WP.snow[3];
    g.fillRect(x - 6, y - 20 - bob, 3, 1);
    g.fillRect(x + 1, y - 20 - bob, 4, 1);
  } else if (hat === "reindeer") {
    // Hair crown + brown antler headband, optional red nose
    g.fillStyle = hair.main;
    g.fillRect(x - 7, y - 24 - bob, 14, 4);
    g.fillRect(x - 5, y - 26 - bob, 10, 3);
    g.fillStyle = hair.hi;
    g.fillRect(x - 4, y - 25 - bob, 6, 2);
    g.fillStyle = "#6b4226";
    g.fillRect(x - 7, y - 22 - bob, 14, 2);
    // antlers (left & right)
    g.fillStyle = "#8a5a33";
    g.fillRect(x - 8, y - 34 - bob, 4, 11);
    g.fillRect(x + 4, y - 34 - bob, 4, 11);
    g.fillRect(x - 10, y - 33 - bob, 2, 3);
    g.fillRect(x + 8, y - 33 - bob, 2, 3);
    g.fillRect(x - 7, y - 36 - bob, 2, 2);
    g.fillRect(x + 5, y - 36 - bob, 2, 2);
    g.fillStyle = "#b07a47";
    g.fillRect(x - 8, y - 33 - bob, 1, 9);
    g.fillRect(x + 4, y - 33 - bob, 1, 9);
    if (dir !== "up") {
      g.fillStyle = WP.red;
      g.fillRect(x - 1 + (dir === "left" ? -2 : dir === "right" ? 2 : 0), y - 15 - bob, 2, 2);
    }
  } else {
    // No hat: full fluffy layered hair crown
    g.fillStyle = hair.main;
    g.fillRect(x - 7, y - 24 - bob, 14, 5);
    g.fillRect(x - 5, y - 26 - bob, 10, 3);
    g.fillStyle = hair.hi;
    g.fillRect(x - 5, y - 25 - bob, 7, 2);
    g.fillRect(x - 6, y - 22 - bob, 3, 1);
  }
}
