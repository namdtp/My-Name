import { REDUCED_MOTION, ROOM_ACTORS } from "../data/world.js";
import { SFX } from "../core/audio.js";
import { D, QUEST_ORDER, BOOK_QUOTES, NAM_TODOS, SECRETS, CONTACT, PIANO_KEYS } from "../data/content.js";
import { vibrate, refreshHud, showToast } from "./hud.js";
import { syncAudioUi } from "./sound-controls.js";
import { progress, saveProgress, getVisitorName, escapeHtml } from "../core/profile.js";
import { getNextQuestId } from "../game/collision.js";
import { spawnBurst, spawnHearts, spawnNotes, launchCelebrationFireworks } from "../game/entities.js";
import { currentScene } from "../game/scene-state.js";

const overlay = document.getElementById("overlay");
const dialogEl = document.getElementById("dialog");
const sheetHandle = document.getElementById("sheet-handle");
const dlgHead = document.getElementById("dlg-head");
const dlgPor = document.getElementById("dlg-por");
const dlgKicker = document.getElementById("dlg-kicker");
const dlgTitle = document.getElementById("dlg-title");
export const dlgBody = document.getElementById("dlg-body");
const dlgMeta = document.getElementById("dlg-meta");
const dlgClose = document.getElementById("dlg-close");

let typeTimer = null;
let typeQueue = null;
export let dialogOpen = false;

let lastFocusEl = null;
let pendingEndingAfterClose = false;
let lastBookQuoteIdx = -1;

function finishTypewriter() {
  if (!typeQueue) return;
  clearInterval(typeTimer);
  for (const item of typeQueue) {
    item.el.textContent = item.full;
  }
  typeQueue = null;
}

function runTypewriter(container) {
  clearInterval(typeTimer);
  typeQueue = null;
  if (REDUCED_MOTION) return;
  const nodes = Array.from(container.querySelectorAll(".tw"));
  if (!nodes.length) return;
  const queue = nodes.map((el) => {
    const full = el.textContent;
    el.textContent = "";
    return { el, full, idx: 0 };
  });
  typeQueue = queue;
  let cur = 0;
  typeTimer = setInterval(() => {
    if (cur >= queue.length) {
      clearInterval(typeTimer);
      typeQueue = null;
      return;
    }
    const item = queue[cur];
    item.idx += 2;
    item.el.textContent = item.full.slice(0, item.idx);
    SFX.type();
    if (item.idx >= item.full.length) cur++;
  }, 24);
}

// Tap anywhere inside dialog body to skip typewriter animation immediately
dlgBody.addEventListener("pointerdown", () => {
  if (typeQueue) finishTypewriter();
});

function openModal({ por, kicker, title, html, meta, ending = false, closeLabel = "Đóng", primaryClose = false }) {
  lastFocusEl = document.activeElement;
  dialogOpen = true;
  dialogEl.style.transform = "";
  dialogEl.style.transition = "";
  dialogEl.classList.toggle("ending-dialog", ending);
  dlgPor.textContent = por;
  dlgKicker.textContent = kicker;
  dlgTitle.textContent = title;
  dlgBody.innerHTML = html;
  dlgBody.scrollTop = 0;
  dlgMeta.textContent = meta || "";
  dlgClose.textContent = closeLabel;
  dlgClose.classList.toggle("btn-primary", primaryClose);
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  runTypewriter(dlgBody);
  setTimeout(() => {
    try { dlgClose.focus({ preventScroll: true }); } catch (_) {}
  }, 20);
}

export function closeModal() {
  if (!dialogOpen) return;
  clearInterval(typeTimer);
  typeQueue = null;
  dialogOpen = false;
  dialogEl.style.transform = "";
  dialogEl.style.transition = "";
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  SFX.close();
  if (lastFocusEl && typeof lastFocusEl.focus === "function") {
    try { lastFocusEl.focus({ preventScroll: true }); } catch (_) {}
  }
  if (pendingEndingAfterClose) {
    pendingEndingAfterClose = false;
    triggerMiniEnding();
  }
}

// Mobile Bottom Sheet swipe-down to dismiss gesture on grab handle & header
const sheetDrag = { active: false, id: null, startY: 0, deltaY: 0 };
function onSheetDown(e) {
  if (!dialogOpen || window.innerWidth >= 620) return;
  sheetDrag.active = true;
  sheetDrag.id = e.pointerId;
  sheetDrag.startY = e.clientY;
  sheetDrag.deltaY = 0;
  dialogEl.style.transition = "none";
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
}
function onSheetMove(e) {
  if (!sheetDrag.active || e.pointerId !== sheetDrag.id) return;
  const dy = Math.max(0, e.clientY - sheetDrag.startY);
  sheetDrag.deltaY = dy;
  dialogEl.style.transform = `translate3d(0, ${dy.toFixed(0)}px, 0)`;
}
function onSheetUp(e) {
  if (!sheetDrag.active || e.pointerId !== sheetDrag.id) return;
  sheetDrag.active = false;
  const dy = sheetDrag.deltaY;
  sheetDrag.deltaY = 0;
  if (dy > 65) {
    closeModal();
  } else {
    dialogEl.style.transition = "transform 0.18s ease";
    dialogEl.style.transform = "translate3d(0, 0, 0)";
  }
}
for (const el of [sheetHandle, dlgHead]) {
  if (!el) continue;
  el.addEventListener("pointerdown", onSheetDown);
  el.addEventListener("pointermove", onSheetMove);
  el.addEventListener("pointerup", onSheetUp);
  el.addEventListener("pointercancel", onSheetUp);
}

export function openBuildingDialog(id) {
  const info = D[id];
  if (!info) return;
  vibrate(15);
  SFX.open();

  const wasComplete = progress.visited.length >= QUEST_ORDER.length;
  if (!progress.visited.includes(id)) {
    progress.visited.push(id);
    saveProgress();
  }
  const nowComplete = progress.visited.length >= QUEST_ORDER.length;
  if (!wasComplete && nowComplete && !progress.seenEnding) {
    pendingEndingAfterClose = true;
  }
  refreshHud();

  const visitorName = getVisitorName();
  const safeName = escapeHtml(visitorName);
  let titleText = info.title;
  let bodyHtml = info.html;

  // Personalize Nam's greeting inside his house with the visitor's name
  if (id === "home") {
    titleText = progress.visitorName ? `Chào ${visitorName} đã ghé nhà Nam!` : info.title;
    bodyHtml = info.html(safeName);
  }

  const nextId = getNextQuestId();
  let clueHtml = "";
  if (nextId) {
    clueHtml = `
      <div class="clue-box">
        🧭 <strong>Chặng tiếp theo:</strong> ${info.clue}
        <div class="clue-actions">
          <button type="button" class="btn btn-primary" data-walk-next="${nextId}">Đi tới ${D[nextId].name} ${D[nextId].por} →</button>
        </div>
      </div>
    `;
  } else {
    clueHtml = `
      <div class="clue-box">
        🎉 <strong>Tuyệt vời!</strong> ${safeName} đã ghé đủ cả 5/5 góc trên khu vườn. Đóng khung này để mở <strong>Lá Thư Bí Mật</strong> nhé!
      </div>
    `;
  }

  openModal({
    por: id === "home" ? "👋" : info.por,
    kicker: id === "home" ? "Nam · Nhà của Nam" : info.name,
    title: titleText,
    html: bodyHtml + clueHtml,
    meta: `Đã ghé: ${progress.visited.length}/5 góc · ✨ ${progress.secrets.length}/3 bí mật`
  });
}

// ---- Tủ sách: Rút câu châm ngôn ngẫu nhiên ----
function pickRandomBookQuote() {
  if (BOOK_QUOTES.length <= 1) return BOOK_QUOTES[0];
  let idx = Math.floor(Math.random() * BOOK_QUOTES.length);
  if (idx === lastBookQuoteIdx) idx = (idx + 1) % BOOK_QUOTES.length;
  lastBookQuoteIdx = idx;
  return BOOK_QUOTES[idx];
}

export function openBookshelfDialog() {
  const q = pickRandomBookQuote();
  SFX.page();
  vibrate(12);
  spawnBurst(ROOM_ACTORS.bookshelf.x, ROOM_ACTORS.bookshelf.y - 24, ["#ffe26a", "#fff7d6", "#ff9e7d"], 10);

  openModal({
    por: "📚",
    kicker: "Tủ sách của Nam · Góc châm ngôn",
    title: "Một trang sách tình cờ mở ra",
    meta: "Bấm 'Mở trang khác' để đọc thêm câu mới",
    html: `
      <div class="quote-card">
        <div class="quote-mark" aria-hidden="true">“</div>
        <p class="quote-text tw">${escapeHtml(q.text)}</p>
        <div class="quote-author">— ${escapeHtml(q.author)}</div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="btn-next-quote">📖 Mở trang khác</button>
      </div>
    `
  });

  const btnNext = dlgBody.querySelector("#btn-next-quote");
  if (btnNext) {
    btnNext.addEventListener("click", () => {
      openBookshelfDialog();
    });
  }
}

// ---- Tấm bảng Todolist của Nam ----
export function openTodolistDialog() {
  SFX.open();
  vibrate(12);
  const doneCount = NAM_TODOS.filter((t) => t.done).length;
  const pct = Math.round((doneCount / Math.max(1, NAM_TODOS.length)) * 100);
  const itemsHtml = NAM_TODOS.map((item) => `
    <li class="todo-row ${item.done ? "done" : ""}">
      <span class="todo-check" aria-hidden="true">${item.done ? "✓" : "•"}</span>
      <span class="todo-txt">${escapeHtml(item.text)}</span>
    </li>
  `).join("");

  openModal({
    por: "📋",
    kicker: "Bảng ghim trên tường · Nhà của Nam",
    title: "Todolist của Nam",
    meta: `Hoàn thành ${doneCount}/${NAM_TODOS.length} việc (${pct}%)`,
    html: `
      <div class="todo-summary">
        <span>Tiến độ của Nam: ${doneCount}/${NAM_TODOS.length}</span>
        <div class="todo-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
      </div>
      <ul class="todo-list">${itemsHtml}</ul>
      <div class="row">
        <button type="button" class="btn btn-primary" id="btn-cheer-nam">💪 Cổ vũ Nam!</button>
      </div>
    `
  });

  const btnCheer = dlgBody.querySelector("#btn-cheer-nam");
  if (btnCheer) {
    btnCheer.addEventListener("click", () => {
      SFX.pick();
      vibrate(15);
      spawnHearts(ROOM_ACTORS.nam.x, ROOM_ACTORS.nam.y - 16);
      showToast(`💛 Nam đã nhận được lời cổ vũ từ ${getVisitorName()}! Cảm ơn nha!`, 3200);
      btnCheer.textContent = "💛 Đã gửi cổ vũ!";
    });
  }
}

// ---- Chiếc đàn Piano gỗ trong phòng Nam ----
export function openPianoDialog() {
  SFX.open();
  vibrate(12);
  spawnNotes(ROOM_ACTORS.piano.x, ROOM_ACTORS.piano.y - 10, 4);

  const keysHtml = PIANO_KEYS.map((k, idx) => `
    <button type="button" class="piano-key" data-pidx="${idx}" aria-label="Phím ${escapeHtml(k.label)}">
      <span>${escapeHtml(k.label)}</span>
    </button>
  `).join("");

  const muteBtnHtml = SFX.enabled
    ? ""
    : `<button type="button" class="btn" id="btn-piano-unmute">🔊 Bật tiếng đàn</button>`;

  openModal({
    por: "🎹",
    kicker: "Góc âm nhạc · Nhà của Nam",
    title: "Chiếc đàn Piano gỗ của Nam",
    meta: "Chạm từng phím để dạo một khúc nhạc nhỏ ♪",
    html: `
      <p class="tw">Góc này Nam hay ngồi dạo vài hợp âm nhẹ mỗi chiều rảnh. Bạn thử bấm mấy phím dưới đây xem nhé!</p>
      <div class="piano-wrap">
        <div class="piano-strip">${keysHtml}</div>
        <div id="piano-ribbon" class="piano-ribbon">♪ Chạm phím Đô – Rê – Mi để chơi nhạc</div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="btn-piano-demo">🎵 Nghe khúc dạo</button>
        ${muteBtnHtml}
      </div>
    `
  });

  const played = [];
  const ribbon = dlgBody.querySelector("#piano-ribbon");
  const unmuteBtn = dlgBody.querySelector("#btn-piano-unmute");

  if (unmuteBtn) {
    unmuteBtn.addEventListener("click", () => {
      SFX.setEnabled(true);
      syncAudioUi();
      SFX.pianoNote(523.25);
      unmuteBtn.remove();
      if (ribbon) ribbon.textContent = "🔊 Đã bật âm thanh! Bấm phím đàn để nghe nhé ♪";
    });
  }

  dlgBody.querySelectorAll(".piano-key").forEach((btn) => {
    btn.addEventListener("pointerdown", () => {
      const k = PIANO_KEYS[Number(btn.dataset.pidx)];
      if (!k) return;
      btn.classList.add("pressed");
      setTimeout(() => btn.classList.remove("pressed"), 140);
      SFX.pianoNote(k.freq);
      vibrate(8);
      spawnNotes(ROOM_ACTORS.piano.x, ROOM_ACTORS.piano.y - 12, 2);
      played.push(k.label);
      if (played.length > 10) played.shift();
      if (ribbon) {
        ribbon.textContent = SFX.enabled
          ? `♪ ${played.join(" · ")}`
          : `♪ ${played.join(" · ")} (bấm 🔊 để nghe tiếng)`;
      }
    });
  });

  const btnDemo = dlgBody.querySelector("#btn-piano-demo");
  if (btnDemo) {
    btnDemo.addEventListener("click", () => {
      SFX.pianoArpeggio();
      vibrate(12);
      spawnNotes(ROOM_ACTORS.piano.x, ROOM_ACTORS.piano.y - 12, 6);
      if (ribbon) {
        ribbon.textContent = SFX.enabled
          ? "🎵 Đô · Mi · Sol · Đô' · Mi' — giai điệu chiều êm dịu ♪"
          : "🎵 Đã đánh khúc dạo! Bấm '🔊 Bật tiếng đàn' để nghe nhé";
      }
    });
  }
}

function triggerMiniEnding() {
  progress.seenEnding = true;
  saveProgress();
  SFX.fanfare();
  vibrate(35);
  if (currentScene === "room_home") {
    const palette = ["#ffe066", "#ff758f", "#7bf1a8", "#70d6ff", "#ffffff"];
    [[108, 128], [160, 112], [212, 134], [140, 196]].forEach(([fx, fy], idx) => {
      setTimeout(() => spawnBurst(fx, fy, palette, 18), idx * 170);
    });
  } else {
    launchCelebrationFireworks();
  }
  showToast("🎉 Hoàn thành 5/5 góc! Đang mở Lá Thư Bí Mật...", 2600);
  setTimeout(openEndingDialog, REDUCED_MOTION ? 80 : 950);
}

export function openEndingDialog() {
  const safeName = escapeHtml(getVisitorName());
  const allSecrets = progress.secrets.length >= SECRETS.length;
  const secretBonus = allSecrets
    ? `<div class="item"><h3>🌟 Mật thư thêm (Đủ 3/3 bí mật!)</h3><small>${safeName} tinh mắt ghê — tìm đủ cả Cỏ bốn lá, Hạt sao rơi lẫn Chìa khóa đồng! Nhắn cho Nam chữ <strong>"Mèo Mướp 3 sao"</strong> trên Instagram để nhận một lời chúc riêng nhé 🍀</small></div>`
    : `<div class="clue-box">💡 <strong>Gợi ý nhỏ:</strong> Quanh vườn vẫn còn <strong>${SECRETS.length - progress.secrets.length} vật phẩm bí mật</strong> đang lấp lánh chờ ${safeName} tìm đó!</div>`;

  openModal({
    por: "💌",
    kicker: "Hoàn thành hành trình 5/5",
    title: "Lá Thư Bí Mật Của Nam",
    ending: true,
    closeLabel: "Dạo chơi tiếp 🌿",
    meta: `Cảm ơn ${getVisitorName()} đã ghé khu vườn!`,
    html: `
      <p class="tw">Cảm ơn ${safeName} thật nhiều vì đã dành vài phút đi dạo hết cả 5 góc nhỏ trong khu vườn của Nam!</p>
      <div class="ending-stats">
        <div class="stat-tile"><strong>${progress.visited.length}/5</strong><small>Góc đã ghé</small></div>
        <div class="stat-tile"><strong>${progress.secrets.length}/3</strong><small>Bí mật</small></div>
        <div class="stat-tile"><strong>${progress.petCount} 🐾</strong><small>Vuốt Mướp</small></div>
      </div>
      ${secretBonus}
      <div class="row">
        <a class="btn btn-primary" href="${CONTACT.instagram}" target="_blank" rel="noopener">📸 Nhắn Instagram</a>
        <a class="btn" href="${CONTACT.tiktok}" target="_blank" rel="noopener">🎵 Xem TikTok</a>
        <a class="btn" href="mailto:${CONTACT.email}" target="_blank" rel="noopener">✉️ Email</a>
      </div>
    `
  });
}

// UI buttons
dlgClose.addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});
