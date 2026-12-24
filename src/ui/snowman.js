import { SNOWMAN_COPY as COPY } from "../data/content.js";
import { REDUCED_MOTION } from "../data/world.js";
import { SFX } from "../core/audio.js";
import { emitGardenEvent } from "../core/hooks.js";
import { progress } from "../core/profile.js";
import { SNOW_TUNE, snowman, letters, clipName, cleanName, completeSnowman, nextLine, wearLook, finishRestyle } from "../game/snowman.js";
import { enterYard, leaveYard } from "../game/snow-yard.js";
import { drawSnowScene, drawTreeCorner, pixelHeart } from "../render/snow-yard.js";
import { TOSS, tossPose, drawToss } from "../render/snowman.js";
import { makeSnowmanPhoto } from "../render/farewell.js";
import { openMemoryRoom, makeButton } from "./memory-room.js";
import { pngActions } from "./png.js";
import { showToast, vibrate } from "./hud.js";

const el = (tag, className = "", text = "") => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
const row = (...buttons) => {
  const node = el("div", "memories-actions");
  node.append(...buttons);
  return node;
};

// ---- Lời mời dưới cây thông ----
export function openSnowInvite() {
  if (snowman.draft) {
    showToast(COPY.resume, 2600);
    return enterYard(true);
  }
  snowman.peeked = true;
  const room = openMemoryRoom({
    kind: "snowman", title: COPY.title, width: 240, height: 200, fluid: true, label: COPY.inviteLabel,
    draw: (g, time, w) => drawTreeCorner(g, w, 200, time, { me: progress.appearance })
  });
  if (!room) return;
  room.screen(COPY.guide, COPY.invite, [
    [COPY.inviteYes, () => { room.close(); showToast(COPY.yes, 2200); enterYard(); }],
    [COPY.inviteNo, () => { room.close(); showToast(COPY.no, 2800); }]
  ]).firstElementChild.classList.add("primary");
}

function fill(room, ...nodes) {
  room.panel.replaceChildren(...nodes);
  room.panel.scrollTop = 0;
}

// Màn chọn đồ, dùng cho cả lúc mới nặn lẫn lúc đổi đồ về sau. look() đọc, wear() thay ngay, finish() khi bấm Xong rồi.
function decorator(room, { look, wear, finish }) {
  let group = 0;
  const past = [];
  function decorate(focus = "") {
    const { id, name, items } = COPY.groups[group];
    const title = el("h3", "", name);
    title.setAttribute("aria-live", "polite");
    const nav = el("div", "snow-nav");
    const turn = (step, label, sign, key) => {
      const b = makeButton(sign, () => { group = (group + step + COPY.groups.length) % COPY.groups.length; SFX.pick(); decorate(key); });
      b.setAttribute("aria-label", label);
      b.dataset.key = key;
      return b;
    };
    nav.append(turn(-1, COPY.prevGroup, "◀", "prev"), title, turn(1, COPY.nextGroup, "▶", "next"));
    const chips = el("div", "memories-choices snow-chips");
    chips.append(...items.map(([value, label]) => {
      const chip = makeButton(label, () => change({ ...look(), [id]: value }, value));
      chip.setAttribute("aria-pressed", String(look()[id] === value));
      chip.dataset.key = value;
      return chip;
    }));
    const undo = makeButton(COPY.undo, () => { if (past.length) { wear(past.pop()); SFX.pick(); decorate("undo"); } });
    undo.disabled = !past.length;
    undo.dataset.key = "undo";
    const random = makeButton(COPY.random, () => {
      const pick = (list) => list[Math.floor(Math.random() * list.length)][0];
      change(Object.fromEntries(COPY.groups.map((g) => [g.id, pick(g.items)])), "random");
    });
    random.dataset.key = "random";
    fill(room, nav, chips, row(random, undo, makeButton(COPY.done, finish, "primary")));
    const target = focus && room.panel.querySelector(`[data-key="${focus}"]:not([disabled])`);
    try { (target || room.panel).focus({ preventScroll: true }); } catch {}
  }
  function change(next, focus) {
    if (JSON.stringify(next) !== JSON.stringify(look())) past.push({ ...look() });
    wear(next);
    SFX.pick();
    decorate(focus);
  }
  return decorate;
}

// ---- Từ trang trí tới tấm ảnh, tất cả trong một khung ----
export function openSnowStudio() {
  const { draft } = snowman;
  if (!draft) return;
  const view = { bare: draft.step === "decorate", together: 0, near: false, wakeUntil: 0, holding: false, last: 0 };
  let closed = false;
  let finished = false; // bạn đang nặn đã xong; bạn cũ có thể vẫn còn trong snowman.done
  let timer = 0;

  const room = openMemoryRoom({
    kind: "snowman", title: COPY.title, width: 240, height: 200, fluid: true, label: COPY.sceneLabel, exitLabel: COPY.exit, exitOnly: true,
    draw(g, time, w) {
      const now = performance.now(), dt = Math.min(0.1, (now - view.last) / 1000);
      view.last = now;
      if (view.holding) fillHeart(dt / SNOW_TUNE.heartSeconds);
      if (view.near) view.together = REDUCED_MOTION ? 1 : Math.min(1, view.together + dt * 1.2);
      const friend = finished ? snowman.done : draft;
      drawSnowScene(g, w, 200, {
        time, me: progress.appearance, together: view.together,
        friend: { look: friend.look, lean: friend.lean, bare: view.bare, heart: finished ? 1 : 0, awake: now < view.wakeUntil },
        draw(u) { // trái tim bay từ tay Nam vào ngực bạn tuyết
          if (finished || draft.step !== "heart") return;
          const k = draft.heart, float = time ? Math.round(Math.sin(time * 3) * 1.5) : 0;
          pixelHeart(u, Math.round(29 * (1 - k)), Math.round(-26 - 10 * k) + float, "#ff5c7a", 0.5 + k / 2);
        }
      });
    },
    onClose() {
      closed = true;
      clearTimeout(timer);
      view.holding = false;
      stopHoldListeners();
      window.visualViewport?.removeEventListener("resize", fitKeyboard);
      room.view.closest("dialog").classList.remove("typing");
      setTimeout(leaveYard, 0); // đợi khung đóng hẳn rồi mới chuyển cảnh
    }
  });
  if (!room) return;
  const dialog = room.view.closest("dialog");
  const nam = (text, options) => room.screen(COPY.guide, text, options);

  const content = (...nodes) => fill(room, ...nodes);

  // Chương 3 · Trang trí
  const decorate = decorator(room, {
    look: () => draft.look,
    wear: (look) => { draft.look = look; },
    finish: () => { draft.step = "name"; SFX.pick(); naming(); }
  });

  // Chương 4 · Đặt tên
  function fitKeyboard() { // bàn phím ảo che nửa dưới màn hình: dời khung lên phần còn thấy
    const v = window.visualViewport, typing = window.innerHeight - v.height > 120;
    dialog.classList.toggle("typing", typing);
    room.view.hidden = typing;
    dialog.style.setProperty("--seen", `${Math.round(v.height)}px`);
    dialog.style.setProperty("--seen-top", `${Math.round(v.offsetTop)}px`);
  }
  let suggested = Math.floor(Math.random() * COPY.suggestions.length);
  function naming() {
    const form = el("form", "snow-name");
    const label = el("label", "", COPY.nameLabel), input = el("input"), count = el("output");
    input.type = "text";
    input.id = label.htmlFor = "snow-name-input";
    input.autocomplete = "off";
    input.enterKeyHint = "done";
    input.placeholder = COPY.nameDefault;
    input.value = draft.name;
    const sync = (event) => {
      if (event?.isComposing) return; // đang gõ dấu tiếng Việt thì chưa cắt
      const clipped = clipName(input.value);
      if (clipped !== input.value) input.value = clipped;
      draft.name = input.value;
      count.textContent = COPY.nameCount(letters(input.value).length, SNOW_TUNE.nameMax);
    };
    input.addEventListener("input", sync);
    input.addEventListener("compositionend", () => sync());
    const field = el("div", "snow-field");
    field.append(input, count);
    form.append(label, field, row(
      makeButton(COPY.suggest, () => { suggested = (suggested + 1) % COPY.suggestions.length; input.value = COPY.suggestions[suggested]; SFX.pick(); sync(); }),
      makeButton(COPY.useDefault, () => { input.value = COPY.nameDefault; sync(); accept(); })
    ));
    const ok = makeButton(COPY.nameOk, () => {}, "primary");
    ok.type = "submit";
    form.append(row(ok));
    const accept = () => {
      sync();
      draft.name = cleanName(input.value);
      draft.step = "heart";
      input.blur();
      window.visualViewport?.removeEventListener("resize", fitKeyboard);
      dialog.classList.remove("typing");
      room.view.hidden = false;
      SFX.pick();
      heart();
    };
    form.addEventListener("submit", (event) => { event.preventDefault(); accept(); });
    content(el("h3", "", COPY.guide), el("p", "", COPY.nameIntro), form);
    sync();
    window.visualViewport?.addEventListener("resize", fitKeyboard);
    try { room.panel.focus({ preventScroll: true }); } catch {}
  }

  // Trao trái tim
  const stopHold = () => { view.holding = false; syncHold(); };
  let holdButton = null;
  function syncHold() {
    if (!holdButton) return;
    holdButton.classList.toggle("holding", view.holding);
    holdButton.textContent = view.holding ? COPY.heartHolding : COPY.heartHold;
  }
  function stopHoldListeners() {
    window.removeEventListener("blur", stopHold);
    document.removeEventListener("visibilitychange", stopHold);
  }
  function fillHeart(amount) {
    if (finished || draft.step !== "heart") return;
    draft.heart = Math.min(1, draft.heart + amount);
    holdButton?.style.setProperty("--fill", draft.heart.toFixed(3));
    if (draft.heart >= 1) awaken();
  }
  function heart() {
    view.last = performance.now();
    holdButton = makeButton(COPY.heartHold, null, "primary snow-hold");
    holdButton.style.setProperty("--fill", draft.heart.toFixed(3));
    const start = () => { view.last = performance.now(); view.holding = true; vibrate(10); syncHold(); };
    holdButton.addEventListener("pointerdown", (event) => { if (event.button) return; start(); });
    for (const type of ["pointerup", "pointerleave", "pointercancel", "lostpointercapture", "blur"]) holdButton.addEventListener(type, stopHold);
    holdButton.addEventListener("pointermove", (event) => { // tay trượt khỏi nút trên màn cảm ứng không phát pointerleave
      const r = holdButton.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) stopHold();
    });
    holdButton.addEventListener("contextmenu", (event) => event.preventDefault());
    holdButton.addEventListener("keydown", (event) => { if (event.key === " " || event.key === "Enter") { event.preventDefault(); if (!event.repeat) start(); } });
    holdButton.addEventListener("keyup", (event) => { if (event.key === " " || event.key === "Enter") { event.preventDefault(); stopHold(); } });
    window.addEventListener("blur", stopHold);
    document.addEventListener("visibilitychange", stopHold);
    nam(COPY.heartIntro).replaceWith(row(holdButton, makeButton(COPY.heartTap, () => fillHeart(1))));
  }

  // Tim đầy là chốt ngay. Mọi thứ sau đây chỉ là chuyện kể, bỏ qua hay đóng lại đều không mất bạn tuyết.
  function awaken() {
    stopHold();
    stopHoldListeners();
    holdButton = null;
    completeSnowman(progress.appearance);
    finished = true;
    SFX.secret();
    vibrate(30);
    view.wakeUntil = performance.now() + 2600;
    room.screen(snowman.done.name, COPY.hello, [[COPY.next, () => nam(COPY.helloReply, [[COPY.next, () => story(0)]])]]);
  }
  function story(index) {
    view.near = true;
    const last = index === COPY.story.length - 1;
    SFX.page();
    nam(COPY.story[index], [[COPY.next, last ? silence : () => story(index + 1)], [COPY.skip, photo]]);
  }
  function silence() {
    const button = makeButton(COPY.silence, () => banter(0), "snow-quiet");
    button.setAttribute("aria-label", COPY.silenceLabel);
    content(button);
    const cover = room.spot(0, 0, 240, 200, "", () => banter(0));
    cover.setAttribute("aria-hidden", "true");
    cover.tabIndex = -1;
    try { room.panel.focus({ preventScroll: true }); } catch {}
    timer = setTimeout(() => banter(0), SNOW_TUNE.silenceMs);
  }
  function banter(index) {
    clearTimeout(timer);
    if (closed) return;
    room.spots.replaceChildren();
    const lines = COPY.afterSilence;
    if (index >= lines.length) return nam(COPY.thanks, [[COPY.next, photo]]);
    const [who, text] = lines[index];
    room.screen(who === "nam" ? COPY.guide : snowman.done.name, text, [[COPY.next, () => banter(index + 1)], [COPY.skip, photo]]);
  }
  function photo() {
    clearTimeout(timer);
    SFX.shutter();
    showPhoto(room, COPY.toGarden);
  }

  if (draft.step === "decorate") nam(COPY.decorateIntro, [[COPY.decorateStart, () => { view.bare = false; decorate(); }]]);
  else if (draft.step === "name") naming();
  else heart();
}

// Mỗi lần mở, tên khách trở về ẩn và tên người tuyết trở về hiện.
function showPhoto(room, backLabel) {
  const { done } = snowman;
  const shown = { guest: false, friend: true };
  room.view.hidden = true;
  const frame = el("div", "memories-photo snow-photo"), actions = row(), status = el("p");
  status.setAttribute("role", "status");
  function develop() {
    const guest = shown.guest ? progress.visitorName : "", friend = shown.friend ? done.name : "";
    const image = makeSnowmanPhoto({ friend: done, guest, name: friend });
    image.setAttribute("role", "img");
    image.setAttribute("aria-label", COPY.photoLabel(friend, guest));
    status.textContent = "";
    const png = pngActions(image, status, "nguoi-tuyet.png");
    frame.replaceChildren(image);
    actions.replaceChildren(makeButton(COPY.save, png.download, "primary"), makeButton(COPY.share, png.share));
  }
  const toggle = (key, label) => {
    const chip = makeButton(label, () => {
      shown[key] = !shown[key];
      chip.setAttribute("aria-pressed", String(shown[key]));
      SFX.pick();
      develop();
    });
    chip.setAttribute("aria-pressed", String(shown[key]));
    return chip;
  };
  const choices = el("div", "memories-choices");
  if (progress.visitorName) choices.append(toggle("guest", COPY.showGuest));
  choices.append(toggle("friend", COPY.showFriend));
  const intro = room.screen(COPY.photoTitle, COPY.photoNote);
  develop();
  intro.replaceWith(choices, frame, actions, status, row(makeButton(backLabel, room.close)));
}

// ---- Gặp lại trong vườn: trò chuyện, ném tuyết, đổi đồ, nặn bạn mới ----
let hits = 0; // đi lần lượt qua các câu khi trúng tuyết
export function openSnowTalk() {
  const { done } = snowman;
  if (!done) return;
  const toss = { since: 0, side: 1, timer: 0 };
  let changed = false;
  const age = () => (!toss.since ? -1 : REDUCED_MOTION ? Infinity : (performance.now() - toss.since) / 1000);
  const room = openMemoryRoom({
    kind: "snowman", title: COPY.title, width: 240, height: 200, fluid: true, label: done.name,
    draw: (g, time, w) => drawTreeCorner(g, w, 200, time, {
      friend: { ...done, ...(toss.since ? tossPose(age(), toss.side) : {}) },
      draw: (u) => { if (toss.since) drawToss(u, 262, 144, done, age(), toss.side); }
    }),
    onClose() {
      clearTimeout(toss.timer);
      if (changed) finishRestyle();
    }
  });
  if (!room) return;
  emitGardenEvent("garden:snowman-talk");
  const calm = () => { clearTimeout(toss.timer); toss.since = 0; room.spots.replaceChildren(); };

  const talk = (line = nextLine(done)) => {
    room.view.hidden = false;
    room.screen(done.name, line, [
      [COPY.talkMore, () => { SFX.page(); talk(); }], [COPY.playAction, play],
      [COPY.seePhoto, () => showPhoto(room, COPY.stroll)], [COPY.stroll, room.close]
    ]);
  };
  function play() {
    calm();
    SFX.pick();
    room.screen(done.name, COPY.playAsk, [
      [COPY.tossAction, () => aim(COPY.tossReady, COPY.tossAction)], [COPY.restyleAction, restyle],
      [snowman.draft ? COPY.rebuildResume : COPY.rebuildAction, rebuild], [COPY.back, () => talk()]
    ]);
  }

  // Ném tuyết: không điểm, không thua. Chạm thẳng vào bạn tuyết cũng ném.
  function aim(line, label) {
    room.spots.replaceChildren();
    const target = room.spot(70, 48, 118, 146, "", fling);
    target.setAttribute("aria-hidden", "true");
    target.tabIndex = -1;
    room.screen(done.name, line, [[label, fling], [COPY.back, play]]).firstElementChild.classList.add("primary");
  }
  function fling() {
    room.spots.replaceChildren();
    toss.side *= -1;
    toss.since = performance.now();
    SFX.snowCrunch();
    emitGardenEvent("garden:snowman-toss");
    const lines = [done.look.hat === "none" ? COPY.tossBare : COPY.tossHat, ...COPY.tossHit];
    const hit = () => {
      SFX.snowThud();
      vibrate(15);
      aim(lines[hits++ % lines.length], COPY.tossAgain);
    };
    if (REDUCED_MOTION) return hit();
    room.screen(done.name, COPY.tossFlying, [[COPY.back, play]]);
    toss.timer = setTimeout(hit, TOSS.flight * 1000);
  }

  // Đổi đồ: thay ngay trên người bạn tuyết, nên đóng lúc nào cũng không mất.
  function restyle() {
    SFX.pick();
    decorator(room, {
      look: () => done.look,
      wear: (look) => { wearLook(look); changed = true; },
      finish: () => { SFX.pick(); talk(COPY.restyled); }
    })();
  }

  // Nặn bạn mới: bạn cũ chỉ nhường chỗ khi trái tim của bạn mới đầy.
  function rebuild() {
    const go = (quick) => { room.close(); showToast(quick ? COPY.resume : COPY.yes, 2200); enterYard(quick); };
    if (snowman.draft) return go(true);
    SFX.page();
    room.screen(COPY.guide, COPY.rebuildAsk(done.name), [
      [COPY.rebuildAction, () => go(false)], [COPY.seePhoto, () => showPhoto(room, COPY.stroll)], [COPY.rebuildNo, play]
    ]);
  }
  talk();
}
