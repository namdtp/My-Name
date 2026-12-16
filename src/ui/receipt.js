import { drawDrink } from "../render/bar.js";
import { BAR_COPY, BAR_RECEIPT_COPY } from "../data/content.js";

export function makeReceipt(name, drink, wish) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const g = canvas.getContext("2d");
  g.scale(3, 3);
  g.fillStyle = "#302032";
  g.fillRect(0, 0, 360, 640);
  g.fillStyle = "#ffeec3";
  g.fillRect(25, 52, 310, 536);
  for (let x = 25; x < 335; x += 10) {
    g.fillRect(x, 48, 5, 544);
  }
  function text(value, y, size = 14, x = 180, align = "center", color = "#4a2630") {
    g.fillStyle = color;
    g.font = "bold " + size + "px 'IBM Plex Mono', monospace";
    g.textAlign = align;
    g.fillText(value, x, y, 270);
  }
  function rule(y) {
    g.fillStyle = "#ac7354";
    for (let x = 46; x < 315; x += 9) g.fillRect(x, y, 5, 2);
  }
  text(BAR_RECEIPT_COPY.header, 95, 23);
  text(new Date().toLocaleDateString("vi-VN"), 120);
  rule(139);
  g.save();
  g.translate(180, 231);
  g.scale(2, 2);
  drawDrink(g, drink);
  g.restore();
  if (drink.secret && drink.toppingName) {
    text(BAR_COPY.receiptSecretBadge, 250, 9.5, 180, "center", "#7d3d22");
    text(drink.name, 267, 16.5);
    text(BAR_COPY.receiptSecretTag(drink.toppingName), 283, 9.5, 180, "center", "#7d3d22");
    text("Gửi " + name, 299, 13);
  } else {
    text(drink.name, 262, 18);
    text("Gửi " + name, 292);
  }
  rule(309);
  BAR_RECEIPT_COPY.items.forEach((label, i) => {
    const y = 337 + i * 26;
    text(label, y, 14, 47, "left");
    text(BAR_RECEIPT_COPY.price, y, 14, 312, "right");
  });
  rule(433);
  let line = "";
  let y = 463;
  for (const word of drink.note.split(" ")) {
    if (g.measureText(line + word).width > 253) {
      text(line.trim(), y);
      y += 21;
      line = "";
    }
    line += word + " ";
  }
  text(line.trim(), y);
  const words = wish.split(" ");
  const middle = Math.ceil(words.length / 2);
  text(words.slice(0, middle).join(" "), 522, 13);
  text(words.slice(middle).join(" "), 540, 13);
  text(BAR_RECEIPT_COPY.footer, 565, 15);
  return canvas;
}
