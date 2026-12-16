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
  lastFocusEl = document.activeElement;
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
  clearInterval(typeTimer);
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

// Mobile Bottom Sheet swipe-down to dismiss gesture (velocity + distance aware)
const sheetDrag = { active: false, id: null, startY: 0, startTime: 0, deltaY: 0 };
function onSheetDown(e) {
  if (!dialogOpen || window.innerWidth >= 620) return;
  sheetDrag.active = true;
  sheetDrag.id = e.pointerId;
  sheetDrag.startY = e.clientY;
  sheetDrag.startTime = performance.now();
  sheetDrag.deltaY = 0;
  dialogEl.style.transition = "none";
  dialogEl.classList.add("is-dragging");
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
}
function onSheetMove(e) {
  if (!sheetDrag.active || e.pointerId !== sheetDrag.id) return;
  const dy = Math.max(0, e.clientY - sheetDrag.startY);
  sheetDrag.deltaY = dy;
  dialogEl.style.transform = `translate3d(0, ${dy.toFixed(0)}px, 0)`;
  const fade = Math.max(0.18, 0.62 * (1 - dy / 320));
  overlay.style.background = `rgba(16, 10, 6, ${fade.toFixed(2)})`;
}
function onSheetUp(e) {
  if (!sheetDrag.active || e.pointerId !== sheetDrag.id) return;
  sheetDrag.active = false;
  dialogEl.classList.remove("is-dragging");
  const dy = sheetDrag.deltaY;
  const elapsed = Math.max(16, performance.now() - sheetDrag.startTime);
  const velocity = dy / elapsed; // px per ms
  sheetDrag.deltaY = 0;
  if (dy > 76 || (dy > 40 && velocity > 0.45)) {
    closeModal();
  } else {
    overlay.style.background = "";
    dialogEl.style.transition = "transform 0.2s cubic-bezier(0.2, 0.9, 0.3, 1)";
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
  let bodyHtml = info.html;

  // Personalize Nam's greeting inside his house with the visitor's name
  if (id === "home") {
    titleText = progress.visitorName ? DIALOG_COPY.homeGreetingTitle(visitorName) : info.title;
    bodyHtml = info.html(safeName);
  }

  const nextId = getNextQuestId();
  const remaining = QUEST_ORDER.length - progress.visited.length;
  let clueHtml = "";
  if (nextId) {
    const baseClue = QUEST_CLUES[nextId] || info.clue || "";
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
    kicker: DIALOG_COPY.bookshelf.kicker,
    title: DIALOG_COPY.bookshelf.title,
    meta: DIALOG_COPY.bookshelf.meta,
    html: `
      <div class="quote-card">
        <div class="quote-mark" aria-hidden="true">“</div>
        <p class="quote-text tw">${escapeHtml(q.text)}</p>
        <div class="quote-author">— ${escapeHtml(q.author)}</div>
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
      SFX.pick();
      vibrate(15);
      spawnHearts(namNpc.x, namNpc.y - 16);
      showToast(DIALOG_COPY.todolist.cheerToast(getVisitorName()), 3200);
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
  setTimeout(openEndingDialog, REDUCED_MOTION ? 80 : 950);
}

export function openEndingDialog() {
  const safeName = escapeHtml(getVisitorName());
  const allSecrets = progress.secrets.length >= SECRETS.length;
  const secretBonus = allSecrets
    ? `<div class="item"><h3>${ENDING_COPY.secretBonusTitle}</h3><small>${ENDING_COPY.secretBonusText(safeName)}</small></div>`
    : `<div class="clue-box">${ENDING_COPY.secretHint(safeName, SECRETS.length - progress.secrets.length)}</div>`;

  openModal({
    por: ENDING_COPY.por,
    kicker: ENDING_COPY.kicker,
    title: ENDING_COPY.title,
    ending: true,
    closeLabel: ENDING_COPY.closeLabel,
    meta: ENDING_COPY.meta(getVisitorName()),
    html: `
      <p class="tw">${ENDING_COPY.intro(safeName)}</p>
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
    `
  });
}

// UI buttons
dlgClose.addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});
