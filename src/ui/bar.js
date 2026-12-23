import { keepPrivate } from "../core/journey.js";
import { WINTER } from "../data/season.js";
import { animateView } from "../core/frame-rate.js";
import {
  D,
  christmasRecords,
  BAR_DRINKS as drinks,
  BAR_SECRET_DRINKS as secretDrinks,
  BAR_MOODS as moods,
  BAR_MOOD_TWISTS as moodTwists,
  BAR_CONVERSATIONS as conversations,
  BAR_THOUGHTS as thoughts,
  BAR_KEEPSAKES as keepsakes,
  BAR_WISHES as wishes,
  BAR_WINDOW_QUOTES as windowQuotes,
  BAR_CLASSIC_RECORDS as records,
  BAR_OBJECTS as objects,
  BAR_CATS as barCats,
  BAR_RECEIPT_COPY,
  BAR_COPY,
  BAR_TAROT_CARDS as tarotCards,
  BAR_TAROT_COPY
} from "../data/content.js";
import { playRecord } from "../core/chiptune.js";
import { SFX } from "../core/audio.js";
import { BGM } from "../core/bgm.js";
import { emitGardenEvent } from "../core/hooks.js";
import { getVisitorName } from "../core/profile.js";
import { REDUCED_MOTION } from "../data/world.js";
import { drawBar, drawDrink, drawSecretDrinkIcon } from "../render/bar.js";
import { drawCloseup } from "../render/bar-closeups.js";
import { drawTarotBack, drawTarotFront, makeTarotPrint } from "../render/tarot.js";
import { getTimeState } from "../render/sky.js";
import { pngActions } from "./png.js";
import { makeReceipt } from "./receipt.js";
import { toggleSound, setAmbientPopOpen, syncAudioUi } from "./sound-controls.js";
import { bindSheetSwipe } from "./overlays.js";

// Trên nhánh `work`, giữ bộ sưu tập món bí mật trong RAM của phiên hiện tại
// (không lưu localStorage; phát sự kiện state-sync để bản Firebase lưu bền vững)
const VALID_SECRET_IDS = new Set(secretDrinks.map(d => d.id));
const openedSecrets = new Set();

function syncOpenedSecrets() {
  emitGardenEvent("garden:state-sync", {
    scope: "bar-secrets",
    state: [...openedSecrets]
  });
}

// Bé mèo nằm trên quầy luân phiên theo từng lần mở bar (chỉ giữ trong RAM phiên hiện tại).
let barCatTurn = 0;

export const barRoom = document.getElementById("room_shop");
const header = barRoom.querySelector("header");
const panel = document.getElementById("bar-panel");
const view = barRoom.querySelector(".bar-view");
const canvas = view.querySelector("canvas");
const g = canvas.getContext("2d");
g.setTransform(2, 0, 0, 2, 0, 0);
g.imageSmoothingEnabled = false;
const sound = document.getElementById("bar-sound");
const explore = document.getElementById("bar-explore");
const bill = document.getElementById("bar-bill");

export function openBar(onLeave, nextId) {
  if (barRoom.open) return;
  setAmbientPopOpen(false);
  const visitor = getVisitorName();
  const barCat = barCats[barCatTurn++ % barCats.length];
  const state = { seated: false, drink: null, fill: 0, pouring: false, playing: false, petting: false, cat: barCat.id };
  let brewing = null;
  let stopAmbience = null;
  const catButton = view.querySelector('[data-object="cat"]');
  if (catButton) catButton.setAttribute("aria-label", barCat.objectLabel);
  let resume = welcome;
  let stopMusic;
  let started;
  let receipt;
  let unbindSwipe = null;
  let drawnTarot = null;
  let lastTarotIdx = -1;
  let currentMood = { key: moods[3][3] || "curious", label: moods[3][0] };
  let lastSecretId = "";
  const wish = wishes[Math.floor(Math.random() * wishes.length)];
  const heard = new Set();
  let closeup = null; // món đang nhìn gần: { kind, since, ... }
  function look(next) {
    closeup = next && { since: performance.now(), ...next };
    view.classList.toggle("closeup", Boolean(next));
    canvas.setAttribute("aria-label", next?.label || BAR_COPY.viewLabel);
  }

  function pickSecretDrink() {
    const moodKey = currentMood.key;
    const freshMood = secretDrinks.filter(d => d.mood === moodKey && !openedSecrets.has(d.id));
    const freshAny = secretDrinks.filter(d => !openedSecrets.has(d.id));
    const sameMood = secretDrinks.filter(d => d.mood === moodKey && d.id !== lastSecretId);
    const fallback = secretDrinks.filter(d => d.id !== lastSecretId);
    const pool = freshMood.length ? freshMood
      : freshAny.length ? freshAny
      : sameMood.length ? sameMood
      : fallback.length ? fallback
      : secretDrinks;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const twist = chosen.mood === moodKey ? "" : (moodTwists[moodKey] || "");
    const craftNote = twist ? `${chosen.craft} ${twist}` : chosen.craft;
    return {
      ...chosen,
      moodLabel: currentMood.label,
      craftNote,
      secretTotal: secretDrinks.length
    };
  }

  function render(now) {
    if (state.pouring) {
      state.fill = Math.min(1, (now - started) / 1800);
      if (state.fill >= 1) serve();
    }
    const time = REDUCED_MOTION ? 0 : now / 1000;
    if (closeup) return drawCloseup(g, { ...closeup, time, age: (now - closeup.since) / 1000, ts: getTimeState() });
    drawBar(g, { ...state, time });
  }

  function stopRecord() {
    try { stopMusic?.(); } catch {}
    stopMusic = null;
    state.playing = false;
    SFX.setMusicFocus(false);
    BGM.release("bar");
  }

  function screen(title, message, options, tools = true) {
    state.petting = false;
    look(null);
    panel.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = title;
    const text = document.createElement("p");
    text.textContent = message;
    const grid = document.createElement("div");
    grid.className = "bar-options";
    for (const [label, action] of options) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.onclick = action;
      grid.append(button);
    }
    panel.append(heading, text, grid);
    panel.scrollTop = 0;
    explore.hidden = !tools;
    bill.hidden = !tools || !state.drink || state.pouring;
    barRoom.querySelector("footer").hidden = explore.hidden && bill.hidden;
    try { panel.focus({ preventScroll: true }); } catch {}
    return grid;
  }

  function returnToCounter() {
    view.hidden = false;
    resume();
  }

  function welcome() {
    view.hidden = false;
    screen("Nam", BAR_COPY.welcome, [
      [BAR_COPY.sitBtn, sit]
    ]);
  }

  function sit() {
    view.hidden = false;
    if (!state.seated) emitGardenEvent("garden:bar-sit");
    state.seated = true;
    resume = sit;
    screen("Nam", BAR_COPY.sitPrompt, moods.map(([label, reply, suggestion, moodKey]) =>
      [label, () => {
        currentMood = { key: moodKey || "curious", label };
        emitGardenEvent("garden:bar-mood");
        menu(reply, suggestion);
      }]
    ));
  }

  function menu(reply, suggestion) {
    view.hidden = false;
    resume = () => menu(reply, suggestion);
    const grid = screen(BAR_COPY.menuTitle, reply, drinks.map(drink => [
      drink.name,
      () => mix(drink.secretSlot ? pickSecretDrink() : drink)
    ]));
    grid.classList.add("bar-drinks-grid");
    for (const [i, button] of Array.from(grid.children).entries()) {
      const drink = drinks[i];
      button.classList.add("bar-drink-btn");
      if (drink.secretSlot) button.classList.add("secret-slot");
      button.textContent = "";

      const icon = document.createElement("canvas");
      icon.width = 44;
      icon.height = 48;
      icon.setAttribute("aria-hidden", "true");
      const context = icon.getContext("2d");
      context.translate(22, 43);
      if (drink.secretSlot) drawSecretDrinkIcon(context);
      else drawDrink(context, drink);

      const meta = document.createElement("span");
      meta.className = "bar-drink-meta";
      const nameEl = document.createElement("span");
      nameEl.className = "bar-drink-name";
      nameEl.textContent = drink.name;
      const subtitle = document.createElement("small");
      subtitle.textContent = drink.secretSlot
        ? BAR_COPY.secretSlotSub(openedSecrets.size, secretDrinks.length)
        : (i === suggestion ? BAR_COPY.recommendedBadge : drink.title);
      meta.append(nameEl, subtitle);

      button.append(icon, meta);
      if (!drink.secretSlot && i === suggestion) button.classList.add("recommended");
    }
  }

  function stopBrew() {
    try { brewing?.stop(); } catch {}
    brewing = null;
  }

  function mix(drink) {
    receipt = null;
    state.drink = drink;
    state.pouring = true;
    started = performance.now();
    stopBrew();
    brewing = SFX.brew(drink.brew);
    if (!brewing) SFX.pour();
    if (REDUCED_MOTION) return serve();
    const title = drink.secret ? BAR_COPY.secretMixingTitle(drink.name) : drink.name;
    screen(title, drink.recipe, [[BAR_COPY.serveNowBtn, () => serve(true)]], false);
  }

  // cut = true when the guest taps "serve now": fade the barista sounds out.
  // On natural completion the sequence is left to finish its last second.
  function serve(cut = false) {
    if (cut === true) stopBrew();
    else brewing = null;
    if (state.pouring) {
      // Reduced motion serves instantly: let the barista sounds run before the cup clink.
      const justStarted = performance.now() - started < 400 && cut !== true;
      setTimeout(() => SFX.cupClink(), justStarted ? 1500 : 0);
    }
    state.pouring = false;
    state.fill = 1;
    if (state.drink?.secret && VALID_SECRET_IDS.has(state.drink.id)) {
      lastSecretId = state.drink.id;
      openedSecrets.add(state.drink.id);
      state.drink.openedCount = openedSecrets.size;
      syncOpenedSecrets();
    }
    SFX.pianoArpeggio();
    emitGardenEvent("garden:bar-served", {
      drinkId: state.drink?.id || "",
      drinkName: state.drink?.name || "",
      surprise: Boolean(state.drink?.surprise),
      secret: Boolean(state.drink?.secret),
      mood: currentMood.key
    });
    tell(state.drink);
  }

  function buildSecretCraftCard(drink) {
    const card = document.createElement("div");
    card.className = "bar-secret-card";

    const badges = document.createElement("div");
    badges.className = "bar-secret-badges";
    const badge = document.createElement("span");
    badge.className = "bar-secret-badge";
    badge.textContent = BAR_COPY.secretBadge(drink.openedCount || openedSecrets.size, drink.secretTotal || secretDrinks.length);
    const moodTag = document.createElement("span");
    moodTag.className = "bar-secret-mood";
    moodTag.textContent = BAR_COPY.secretMoodTag(drink.moodLabel || currentMood.label);
    badges.append(badge, moodTag);

    const toppingRow = document.createElement("div");
    toppingRow.className = "bar-secret-row";
    const toppingLabel = document.createElement("b");
    toppingLabel.textContent = `${BAR_COPY.secretToppingLabel}: `;
    const toppingVal = document.createElement("span");
    toppingVal.textContent = drink.toppingName;
    toppingRow.append(toppingLabel, toppingVal);

    const craftRow = document.createElement("div");
    craftRow.className = "bar-secret-row";
    const craftLabel = document.createElement("b");
    craftLabel.textContent = `${BAR_COPY.secretCraftLabel}: `;
    const craftVal = document.createElement("span");
    craftVal.textContent = drink.craftNote || drink.craft;
    craftRow.append(craftLabel, craftVal);

    card.append(badges, toppingRow, craftRow);
    return card;
  }

  function tell(topic) {
    view.hidden = false;
    resume = () => tell(topic);
    const label = state.drink.name + " · " + topic.title;
    screen(label, topic.story, topic.answers.map(([answer, reply]) => [answer, () => {
      if (!heard.has(topic)) emitGardenEvent("garden:bar-story", { topic: topic.id || `talk-${conversations.indexOf(topic)}` });
      heard.add(topic);
      SFX.page();
      resume = () => screen("Nam", reply, [
        [BAR_COPY.moreBtn, topics],
        [BAR_COPY.tarotBtn, tarotSpread]
      ]);
      resume();
    }]));
    if (state.drink?.secret && topic === state.drink) {
      const storyEl = panel.querySelector("p");
      if (storyEl) storyEl.before(buildSecretCraftCard(state.drink));
    }
  }

  function topics() {
    view.hidden = false;
    resume = topics;
    const options = [state.drink, ...conversations].map(topic =>
      [(heard.has(topic) ? "✓ " : "") + topic.title, () => tell(topic)]
    );
    options.push([BAR_COPY.secretAnotherBtn, () => mix(pickSecretDrink())]);
    options.push([drawnTarot ? BAR_COPY.tarotReopenBtn : BAR_COPY.tarotBeforeLeaveBtn, tarotSpread]);
    screen(BAR_COPY.topicsTitle, BAR_COPY.topicsPrompt, options);
  }

  // ---- Bốc bài Tarot 3 lá thật (xáo sẵn 3 lá khác nhau từ 22 lá Ẩn Chính cho Lá I / II / III) ----
  function dealThreeTarotIndices() {
    const indices = tarotCards.map((_, i) => i).filter((i) => i !== lastTarotIdx);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices.slice(0, 3);
  }

  function revealDealtTarot(cardIdx) {
    SFX.wish();
    lastTarotIdx = cardIdx;
    const card = tarotCards[cardIdx];
    const message = card.messages[Math.floor(Math.random() * card.messages.length)];
    drawnTarot = { card, message, print: null };
    emitGardenEvent("garden:tarot-draw", { card: card.art });
    keepPrivate("tarot", card.name);
    showTarotResult(drawnTarot);
  }

  function tarotSpread() {
    view.hidden = false;
    const dealt = dealThreeTarotIndices();
    const options = [];
    if (drawnTarot) options.push([BAR_TAROT_COPY.viewLastBtn, () => showTarotResult(drawnTarot)]);
    options.push([BAR_COPY.backBtn, returnToCounter]);

    const grid = screen(BAR_TAROT_COPY.introTitle, BAR_TAROT_COPY.introPrompt(visitor), options, false);

    const spread = document.createElement("div");
    spread.className = "bar-tarot-spread";
    spread.setAttribute("role", "group");
    spread.setAttribute("aria-label", "Chọn 1 trong 3 lá bài Tarot úp");

    BAR_TAROT_COPY.slots.forEach((slotLabel, idx) => {
      const cardBtn = document.createElement("button");
      cardBtn.type = "button";
      cardBtn.className = "bar-tarot-pick";
      cardBtn.setAttribute("aria-label", `Chọn ${slotLabel} để lật bài Tarot`);
      cardBtn.dataset.slot = String(idx + 1);

      const backCanvas = document.createElement("canvas");
      backCanvas.setAttribute("aria-hidden", "true");
      drawTarotBack(backCanvas);

      const tag = document.createElement("span");
      tag.className = "bar-tarot-slot";
      tag.textContent = slotLabel;

      cardBtn.append(backCanvas, tag);
      const cardIdx = dealt[idx] ?? 0;
      cardBtn.onclick = () => revealDealtTarot(cardIdx);
      spread.append(cardBtn);
    });

    grid.before(spread);
  }

  function showTarotResult(reading) {
    if (!reading) return tarotSpread();
    const { card, message } = reading;
    if (!reading.print) reading.print = makeTarotPrint(visitor, card, message);

    view.hidden = true;
    const status = document.createElement("p");
    status.className = "bar-tarot-status";
    status.setAttribute("role", "status");
    const actions = pngActions(reading.print, status, BAR_TAROT_COPY.fileName);

    const options = [
      [BAR_COPY.savePngBtn, actions.download],
      [BAR_COPY.shareBtn, actions.share],
      [BAR_TAROT_COPY.drawAgainBtn, tarotSpread]
    ];
    if (state.drink) options.push([BAR_COPY.billBtn, showBill]);
    options.push([BAR_COPY.backBtn, returnToCounter]);

    const grid = screen(`🔮 ${card.numeral} · ${card.name}`, "", options, false);

    const showcase = document.createElement("div");
    showcase.className = "bar-tarot-result";

    const frontCanvas = document.createElement("canvas");
    frontCanvas.className = "bar-tarot-front";
    frontCanvas.setAttribute("aria-label", `Lá bài Tarot ${card.numeral} ${card.name}`);
    drawTarotFront(frontCanvas, card);

    const info = document.createElement("div");
    info.className = "bar-tarot-info";

    const quote = document.createElement("blockquote");
    quote.className = "bar-tarot-quote";
    quote.textContent = `“${message}”`;

    const note = document.createElement("small");
    note.className = "bar-tarot-note";
    note.textContent = BAR_TAROT_COPY.noteForVisitor(visitor);

    info.append(quote, note);
    showcase.append(frontCanvas, info);

    grid.before(showcase);
    panel.append(status);
  }

  function showBill() {
    if (!receipt) {
      receipt = makeReceipt(visitor, state.drink, wish);
      emitGardenEvent("garden:bar-bill");
    }
    view.hidden = true;
    const back = () => {
      view.hidden = false;
      topics();
    };
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const actions = pngActions(receipt, status, BAR_RECEIPT_COPY.fileName);
    const options = [
      [BAR_COPY.savePngBtn, actions.download],
      [BAR_COPY.shareBtn, actions.share],
      [drawnTarot ? BAR_COPY.tarotViewBtn : BAR_COPY.tarotBtn, () => (drawnTarot ? showTarotResult(drawnTarot) : tarotSpread())],
      [BAR_COPY.stayBtn, back]
    ];
    if (nextId) options.push([BAR_COPY.nextStopBtn(D[nextId].name), () => leave(true)]);
    const grid = screen(
      BAR_COPY.billTitle(visitor),
      BAR_COPY.billSub(state.drink.name, BAR_RECEIPT_COPY.price),
      options,
      false
    );
    receipt.setAttribute("aria-label", state.drink.note + " " + wish);
    receipt.className = "bar-receipt";
    grid.before(receipt);
    panel.append(status);
  }

  function showRecords(classic = !WINTER) {
    view.hidden = false;
    const shelf = classic ? records : christmasRecords;
    const titles = shelf.map(record => classic ? record[0] : record.title);
    const active = titles.indexOf(state.playing);
    const options = titles.map((title, i) => [
      (i === active ? "♫ " : "▶ ") + title, () => listen(shelf[i], classic)
    ]);
    options.push([classic ? BAR_COPY.recordsToXmas : BAR_COPY.recordsToClassic, () => showRecords(!classic)]);
    if (state.playing) options.push([BAR_COPY.stopMusicBtn, () => {
      stopRecord();
      showRecords(classic);
    }]);
    options.push([BAR_COPY.backBtn, returnToCounter]);
    const grid = screen(
      classic ? BAR_COPY.recordsClassicTitle : BAR_COPY.recordsXmasTitle,
      state.playing ? BAR_COPY.nowPlaying(state.playing) : BAR_COPY.recordsPrompt,
      options,
      false
    );
    if (active >= 0) grid.children[active].setAttribute("aria-current", "true");
    grid.dataset.records = classic ? "classic" : "christmas";
  }

  function listen(record, classic) {
    stopRecord();
    BGM.hold("bar");
    if (!SFX.enabled) toggleSound(false);
    syncAudioUi();
    const ctx = SFX.getCtx();
    SFX.setMusicFocus(true);
    if (!ctx) {
      SFX.setMusicFocus(false);
      BGM.release("bar");
      return detail(BAR_COPY.recordsClassicTitle, BAR_COPY.audioUnsupported);
    }
    if (classic) {
      const [title, notes, tempo] = record;
      const rain = record === records[0] ? SFX.rain() : null;
      let beat = 0;
      const play = () => {
        if (document.hidden) return;
        SFX.recordNote(notes[beat++ % notes.length]);
      };
      play();
      const timer = setInterval(play, tempo);
      stopMusic = () => {
        clearInterval(timer);
        try { rain?.stop(); } catch {}
      };
      state.playing = title;
    } else {
      stopMusic = playRecord(ctx, record, SFX.musicBus || ctx.destination);
      state.playing = record.title;
    }
    emitGardenEvent("garden:bar-record", { record: `${classic ? "classic" : "xmas"}-${(classic ? records : christmasRecords).indexOf(record)}` });
    showRecords(classic);
  }

  function detail(title, text) {
    view.hidden = false;
    screen(title, text, [[BAR_COPY.backBtn, returnToCounter]], false);
  }

  function inspect(id) {
    if (state.pouring) return;
    if (id === "nam") return state.seated ? returnToCounter() : sit();
    if (id === "tarot") return tarotSpread();
    if (id !== "vinyl") emitGardenEvent("garden:bar-object", { object: id === "cat" ? `cat-${barCat.id}` : id });
    if (id === "vinyl") {
      showRecords();
    } else if (id === "radio") {
      SFX.page();
      const seed = Math.floor(Math.random() * thoughts.length);
      detail(BAR_COPY.radioTitle, thoughts[seed]);
      look({ kind: "radio", label: BAR_COPY.radioTitle, seed });
    } else if (id === "window") {
      detail(BAR_COPY.windowTitle, windowQuotes[getTimeState().period]);
      look({ kind: "window", label: BAR_COPY.windowTitle });
    } else {
      if (id === "cat") SFX.meow(barCat.pitch);
      detail(...(id === "cat" ? barCat.keepsake : keepsakes[id]));
      state.petting = id === "cat";
      if (id !== "cat") look({ kind: id, label: keepsakes[id][0], heading: BAR_COPY.journalHeading });
    }
  }

  explore.onclick = () => {
    const options = Object.entries(objects).map(([id, label]) => [id === "cat" ? barCat.objectLabel : label, () => inspect(id)]);
    options.push([BAR_COPY.backBtn, returnToCounter]);
    screen(BAR_COPY.exploreTitle, BAR_COPY.explorePrompt, options, false);
  };
  for (const button of view.querySelectorAll("button")) {
    button.onclick = () => inspect(button.dataset.object);
  }
  sound.onclick = () => {
    stopRecord();
    toggleSound(false);
    const shelf = panel.querySelector("[data-records]");
    if (shelf) showRecords(shelf.dataset.records === "classic");
  };
  bill.onclick = showBill;
  document.getElementById("bar-exit").onclick = () => leave();
  unbindSwipe = bindSheetSwipe(barRoom, header, () => leave());
  barRoom.onclick = event => {
    if (event.target !== barRoom) return;
    const rect = barRoom.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) leave();
  };
  barRoom.oncancel = event => {
    event.preventDefault();
    leave();
  };

  // Native close events are queued and can arrive after a new visit has begun.
  function leave(walkNext = false) {
    if (!barRoom.open) return;
    unbindSwipe?.();
    unbindSwipe = null;
    barRoom.close();
    look(null);
    stopDrawing();
    panel.replaceChildren();
    for (const button of barRoom.querySelectorAll("button")) button.onclick = null;
    barRoom.onclick = null;
    barRoom.oncancel = null;
    stopRecord();
    stopBrew();
    stopAmbience?.();
    stopAmbience = null;
    SFX.close();
    onLeave();
    if (walkNext) barRoom.dispatchEvent(new CustomEvent("bar:next", { detail: nextId }));
  }

  view.hidden = false;
  syncAudioUi();
  stopAmbience = SFX.barAmbience(() => state.pouring);
  barRoom.showModal();
  welcome();
  const stopDrawing = animateView(barRoom, view, 30, render);
}
