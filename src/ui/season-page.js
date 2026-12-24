import { WINTER } from "../data/season.js";
import { GREEN_PAGE } from "../data/content-green.js";

// index.html viết sẵn chữ mùa đông; mùa thường thì thay lại ngay khi mở trang.
if (!WINTER) {
  for (const [selector, attribute, value] of GREEN_PAGE) {
    const el = document.querySelector(selector);
    if (!el) continue;
    if (attribute) el.setAttribute(attribute, value);
    else el.textContent = value;
  }
  for (const chip of document.querySelectorAll('[data-hat="santa"], [data-hat="reindeer"]')) chip.remove();
  document.title = "Khu Vườn Của Nam — Khám Phá Góc Nhỏ Pixel";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#3c6e47");
}
