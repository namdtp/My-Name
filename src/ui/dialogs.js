import { letters } from "../core/letters.js";
import { openFarewell } from "./farewell.js";
import { REDUCED_MOTION, ROOM_ACTORS } from "../data/world.js";
import { SFX } from "../core/audio.js";
import {
  D,
  QUEST_ORDER,
  QUEST_CLUES,
  QUEST_CLUE_COPY,
  DIALOG_COPY,
  BOOK_QUOTES,
  NAM_TODOS,
  SECRETS,
  CONTACT,
  ENDING_COPY
} from "../data/content.js";
import { vibrate, refreshHud, showToast } from "./hud.js";
import { progress, saveProgress, getVisitorName, escapeHtml } from "../core/profile.js";
import { getNextQuestId } from "../game/collision.js";
import { spawnBurst, spawnHearts, namNpc, launchCelebrationFireworks } from "../game/entities.js";
import { currentScene } from "../game/scene-state.js";
import { openGarden } from "./garden.js";
import { openBar } from "./bar.js";
import { isUiBlocking, bindSheetSwipe } from "./overlays.js";
import { emitGardenEvent, mountExtensions } from "../core/hooks.js";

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
let endingTimer = null;

function clearPendingEndingTimer() {
  if (endingTimer) {
    clearTimeout(endingTimer);
    endingTimer = null;
  }
}

function finishTypewriter() {
  if (!typeQueue) return;
  cancelAnimationFrame(typeTimer);
  for (const item of typeQueue) {
    item.el.textContent = item.full;
  }
  typeQueue = null;
}

function runTypewriter(container) {
  cancelAnimationFrame(typeTimer);
  typeQueue = null;
  if (REDUCED_MOTION) return;
  const nodes = Array.from(container.querySelectorAll(".tw"));
  if (!nodes.length) return;
  const queue = nodes.map((el) => {
    const full = el.textContent;
    el.textContent = "";
    const node = document.createTextNode("");
    el.append(node);
    return { el, node, full, chars: letters(full), idx: 0 };
  });
  typeQueue = queue;
  let cur = 0;
  // Giữ nhịp cũ (2 ký tự / 24 ms), mỗi lần vẽ chỉ sửa DOM một lần.
  let last = performance.now(), elapsed = 0;
  function type(now) {
    elapsed += Math.min(72, Math.max(0, now - last));
    last = now;
    const ticks = Math.floor(elapsed / 24);
    if (ticks > 0) {
      elapsed -= ticks * 24;
      const item = queue[cur];
      const end = Math.min(item.chars.length, item.idx + ticks * 2);
      item.node.appendData(item.chars.slice(item.idx, end).join(""));
      item.idx = end;
      SFX.type();
      if (end === item.chars.length) cur++;
    }
    if (cur < queue.length) typeTimer = requestAnimationFrame(type);
    else typeQueue = null;
  }
  typeTimer = requestAnimationFrame(type);
}

// Tap inside dialog body to skip typewriter animation immediately
// (uses click rather than pointerdown so buttons/links never shift before pointerup)
dlgBody.addEventListener("click", (e) => {
  if (typeQueue) finishTypewriter();
  const out = e.target.closest("[data-outbound]");
  if (out) {
    emitGardenEvent("garden:outbound-click", { target: out.dataset.outbound });
  }
});

function openModal({ por, kicker, title, html, meta, ending = false, closeLabel = DIALOG_COPY.defaultClose, primaryClose = false }) {
  clearPendingEndingTimer();
  if (!dialogOpen) lastFocusEl = document.activeElement;
  dialogOpen = true;
  dialogEl.style.transform = "";
  dialogEl.style.transition = "";
  dialogEl.classList.remove("is-dragging");
  overlay.style.background = "";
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
    try { dialogEl.focus({ preventScroll: true }); } catch (_) {}
  }, 20);
}

export function closeModal() {
  if (!dialogOpen) return;
  cancelAnimationFrame(typeTimer);
  typeQueue = null;
  dialogOpen = false;
  dialogEl.style.transform = "";
  dialogEl.style.transition = "";
  dialogEl.classList.remove("is-dragging");
  overlay.style.background = "";
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  SFX.close();
  if (lastFocusEl && typeof lastFocusEl.focus === "function") {
    try { lastFocusEl.focus({ preventScroll: true }); } catch (_) {}
  }
  finishVisit();
}

function finishVisit() {
  if (pendingEndingAfterClose) {
    pendingEndingAfterClose = false;
    triggerMiniEnding();
  }
}

// Mobile Bottom Sheet swipe-down to dismiss gesture (shared with Bar & Garden)
bindSheetSwipe(dialogEl, [sheetHandle, dlgHead], closeModal, {
  canDrag: () => dialogOpen,
  onDrag: (dy) => {
    const fade = Math.max(0.18, 0.62 * (1 - dy / 320));
    overlay.style.background = `rgba(16, 10, 6, ${fade.toFixed(2)})`;
  },
  onReset: () => {
    overlay.style.background = "";
  }
});

export function openBuildingDialog(id) {
  const info = D[id];
  if (!info) return;
  clearPendingEndingTimer();
  vibrate(15);
  // Quầy bar có chuông cửa, Vườn đam mê phải rẽ lối mà vào
  if (id === "shop") SFX.door();
  else if (id === "crops") SFX.rustle();
  else SFX.open();

  const wasComplete = progress.visited.length >= QUEST_ORDER.length;
  const isNew = !progress.visited.includes(id);
  if (isNew) {
    progress.visited.push(id);
    saveProgress();
  }
  emitGardenEvent("garden:corner-visit", {
    id,
    visitedCount: progress.visited.length,
    isNew
  });
  const nowComplete = progress.visited.length >= QUEST_ORDER.length;
  if (!wasComplete && nowComplete && !progress.seenEnding) {
    pendingEndingAfterClose = true;
  }
  refreshHud();

  if (id === "crops") {
    openGarden(finishVisit, getNextQuestId());
    return;
  }

  if (id === "shop") {
    openBar(finishVisit, getNextQuestId());
    return;
  }

  const visitorName = getVisitorName();
  const safeName = escapeHtml(visitorName);
  let titleText = info.title;
  const bodyHtml = info.html(!isNew);

  // Nam gọi khách bằng tên ngay trên tiêu đề khi khách đã để lại tên.
  if (id === "home" && progress.visitorName) titleText = DIALOG_COPY.homeGreetingTitle(visitorName);

  const nextId = getNextQuestId();
  const remaining = QUEST_ORDER.length - progress.visited.length;
  let clueHtml = "";
  if (nextId) {
    const baseClue = QUEST_CLUES[nextId] || "";
    const dynamicClue = remaining === 1
      ? QUEST_CLUE_COPY.lastStopPrefix + baseClue + QUEST_CLUE_COPY.lastStopSuffix
      : baseClue;
    clueHtml = `
      <div class="clue-box">
        🧭 <strong>${DIALOG_COPY.nextStepLabel}</strong> ${dynamicClue}
        <div class="clue-actions">
          <button type="button" class="btn btn-primary" data-walk-next="${nextId}">${DIALOG_COPY.walkNextBtn(D[nextId].name, D[nextId].por)}</button>
        </div>
      </div>
    `;
  } else {
    clueHtml = `
      <div class="clue-box">
        ${QUEST_CLUE_COPY.completedAll(safeName)}
      </div>
    `;
  }

  const extSlotHtml = id === "mail"
    ? '<div id="mailbox-ext-slot" class="ext-slot" data-ext-slot="mailbox"></div>'
    : "";

  openModal({
    por: id === "home" ? "👋" : info.por,
    kicker: id === "home" ? DIALOG_COPY.homeKicker : info.name,
    title: titleText,
    html: bodyHtml + extSlotHtml + clueHtml,
    meta: DIALOG_COPY.metaProgress(progress.visited.length, progress.secrets.length)
  });

  if (id === "mail") {
    const mailSlot = dlgBody.querySelector("#mailbox-ext-slot");
    if (mailSlot) mountExtensions("mailbox", mailSlot, { dialogBody: dlgBody });
  }
}

// ---- Tủ sách: rút lần lượt cho hết cả tủ rồi mới xáo lại, không gặp lại ngay câu vừa đọc ----
let shelf = [];
let lastBook = null;
export function nextBookQuote() {
  if (!shelf.length) {
    shelf = BOOK_QUOTES.map((quote) => [Math.random(), quote]).sort((a, b) => a[0] - b[0]).map(([, quote]) => quote);
    if (shelf[0] === lastBook) shelf.push(shelf.shift());
  }
  return (lastBook = shelf.shift());
}

export function openBookshelfDialog() {
  const q = nextBookQuote();
  const source = [q.author, q.at, q.from && DIALOG_COPY.bookshelf.translated(q.from)].filter(Boolean).join(" · ");
  emitGardenEvent("garden:book-read");
  SFX.page();
  vibrate(12);
  spawnBurst(ROOM_ACTORS.bookshelf.x, ROOM_ACTORS.bookshelf.y - 24, ["#ffe26a", "#fff7d6", "#ff9e7d"], 10);

  openModal({
    por: "📚",
    kicker: DIALOG_COPY.bookshelf.kicker,
    title: DIALOG_COPY.bookshelf.title,
    meta: DIALOG_COPY.bookshelf.meta,
    html: `
      <div class="quote-card">
        <div class="quote-mark" aria-hidden="true">“</div>
        <p class="quote-text tw">${escapeHtml(q.text)}</p>
        <div class="quote-author"><cite>${escapeHtml(q.book)}</cite>${escapeHtml(source)}</div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="btn-next-quote">${DIALOG_COPY.bookshelf.nextBtn}</button>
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
  emitGardenEvent("garden:todolist-open");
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
    kicker: DIALOG_COPY.todolist.kicker,
    title: DIALOG_COPY.todolist.title,
    meta: DIALOG_COPY.todolist.meta(doneCount, NAM_TODOS.length, pct),
    html: `
      <div class="todo-summary">
        <span>${DIALOG_COPY.todolist.summary(doneCount, NAM_TODOS.length)}</span>
        <div class="todo-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
      </div>
      <ul class="todo-list">${itemsHtml}</ul>
      <div class="row">
        <button type="button" class="btn btn-primary" id="btn-cheer-nam">${DIALOG_COPY.todolist.cheerBtn}</button>
      </div>
    `
  });

  const btnCheer = dlgBody.querySelector("#btn-cheer-nam");
  if (btnCheer) {
    btnCheer.addEventListener("click", () => {
      emitGardenEvent("garden:cheer");
      SFX.pick();
      vibrate(15);
      spawnHearts(namNpc.x, namNpc.y - 16);
      showToast(DIALOG_COPY.todolist.cheerToast, 3200);
      btnCheer.textContent = DIALOG_COPY.todolist.cheeredBtn;
    });
  }
}

function triggerMiniEnding() {
  progress.seenEnding = true;
  saveProgress();
  emitGardenEvent("garden:completed-all", {
    visitedCount: progress.visited.length,
    secretsCount: progress.secrets.length
  });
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
  showToast(ENDING_COPY.toast, 2600);
  clearPendingEndingTimer();
  endingTimer = setTimeout(() => {
    endingTimer = null;
    if (!isUiBlocking()) openEndingDialog();
  }, REDUCED_MOTION ? 80 : 950);
}

export function openEndingDialog() {
  const safeName = escapeHtml(getVisitorName());
  const allSecrets = progress.secrets.length >= SECRETS.length;
  const secretBonus = allSecrets
    ? `<div class="item"><h3>${ENDING_COPY.secretBonusTitle}</h3><small>${ENDING_COPY.secretBonusText}</small></div>`
    : `<div class="clue-box">${ENDING_COPY.secretHint(SECRETS.length - progress.secrets.length)}</div>`;

  openModal({
    por: ENDING_COPY.por,
    kicker: ENDING_COPY.kicker,
    title: ENDING_COPY.title,
    ending: true,
    closeLabel: ENDING_COPY.closeLabel,
    meta: ENDING_COPY.meta(getVisitorName()),
    html: `
      <p class="tw">${ENDING_COPY.intro(safeName)}</p>
      ${ENDING_COPY.body.map((text) => `<p>${text}</p>`).join("")}
      <div class="ending-stats">
        <div class="stat-tile"><strong>${progress.visited.length}/5</strong><small>Góc đã ghé</small></div>
        <div class="stat-tile"><strong>${progress.secrets.length}/3</strong><small>Bí mật</small></div>
        <div class="stat-tile"><strong>${progress.petCount} 🐾</strong><small>Vuốt mèo</small></div>
      </div>
      ${secretBonus}
      <div class="row">
        <a class="btn btn-primary" data-outbound="instagram" href="${CONTACT.instagram}" target="_blank" rel="noopener">📸 Nhắn Instagram</a>
        <a class="btn" data-outbound="email" href="mailto:${CONTACT.email}" target="_blank" rel="noopener">✉️ Email</a>
      </div>
      <div class="row">
        <button type="button" class="btn" id="btn-farewell-film">${ENDING_COPY.filmBtn}</button>
      </div>
    `
  });
  dlgBody.querySelector("#btn-farewell-film").addEventListener("click", () => {
    closeModal();
    openFarewell();
  });
}

// UI buttons
dlgClose.addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});
