import { FAREWELL_COPY, CONTACT } from "../data/content.js";
import { REDUCED_MOTION } from "../data/world.js";
import { getJourney, pickMoments } from "../core/journey.js";
import { progress } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { emitGardenEvent } from "../core/hooks.js";
import { drawFilmFrame, describeMoment, makeKeepsakePhoto } from "../render/farewell.js";
import { openMemoryRoom, makeButton } from "./memory-room.js";
import { pngActions } from "./png.js";

const SHOT_MS = 2500;

export function openFarewell() {
  const journey = getJourney();
  const moments = pickMoments(journey.moments);
  // Khách ghé rất nhanh thì phim chỉ có một cảnh lặng, không kể việc chưa xảy ra.
  const shots = moments.length ? moments : [{ id: "quiet" }];
  const me = { ...progress.appearance };
  const shown = { name: false, tarot: false, wish: false };
  let index = 0;
  let timer = 0;

  const room = openMemoryRoom({
    kind: "farewell", title: FAREWELL_COPY.title, width: 240, height: 180, scale: 2, label: FAREWELL_COPY.filmLabel,
    draw: (g, time) => drawFilmFrame(g, shots[index], me, journey.cats, time),
    onClose: () => clearTimeout(timer)
  });
  if (!room) return;
  emitGardenEvent("garden:farewell-open");

  function play() {
    clearTimeout(timer);
    const [icon, text] = shots[index].id === "quiet" ? ["🌿", FAREWELL_COPY.quietVisit] : describeMoment(shots[index]);
    room.screen(FAREWELL_COPY.lead, `${icon} ${text}`, [[FAREWELL_COPY.skipBtn, album]]);
    SFX.page();
    timer = setTimeout(next, SHOT_MS);
  }

  function next() {
    clearTimeout(timer);
    if (index + 1 >= shots.length) return album();
    index += 1;
    play();
  }

  function album() {
    clearTimeout(timer);
    room.view.hidden = true;
    const row = room.screen(FAREWELL_COPY.albumTitle, FAREWELL_COPY.albumText);
    const frame = document.createElement("div");
    frame.className = "memories-photo";
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const actions = document.createElement("div");
    actions.className = "memories-actions";

    function develop() {
      const image = makeKeepsakePhoto({
        appearance: me, moments, cats: journey.cats,
        name: shown.name ? progress.visitorName : "",
        tarot: shown.tarot ? journey.private.tarot : "",
        wish: shown.wish ? journey.private.wish : ""
      });
      image.setAttribute("role", "img");
      image.setAttribute("aria-label", FAREWELL_COPY.photoLabel(moments.map((m) => describeMoment(m)[1]).join(" ")));
      status.textContent = "";
      const png = pngActions(image, status, "khu-vuon-cua-nam.png");
      frame.replaceChildren(image);
      actions.replaceChildren(makeButton(FAREWELL_COPY.saveBtn, png.download, "primary"), makeButton(FAREWELL_COPY.shareBtn, png.share));
    }

    // Điều riêng tư chỉ lên ảnh khi khách tự bật từng mục.
    const available = { name: progress.visitorName, tarot: journey.private.tarot, wish: journey.private.wish };
    const kinds = Object.keys(available).filter((kind) => available[kind]);
    if (kinds.length) {
      const note = document.createElement("p");
      note.textContent = FAREWELL_COPY.privacyNote;
      const choices = document.createElement("div");
      choices.className = "memories-choices";
      choices.append(...kinds.map((kind) => {
        const chip = makeButton(FAREWELL_COPY.choices[kind], () => {
          shown[kind] = !shown[kind];
          chip.setAttribute("aria-pressed", String(shown[kind]));
          SFX.pick();
          develop();
        });
        chip.setAttribute("aria-pressed", "false");
        return chip;
      }));
      row.before(note, choices);
    }
    develop();
    row.replaceWith(frame, actions, status);
    const links = document.createElement("div");
    links.className = "memories-actions";
    const instagram = document.createElement("a");
    instagram.href = CONTACT.instagram;
    instagram.target = "_blank";
    instagram.rel = "noopener";
    instagram.dataset.outbound = "instagram";
    instagram.textContent = FAREWELL_COPY.instagramBtn;
    links.append(instagram, makeButton(FAREWELL_COPY.stayBtn, room.close));
    status.after(links);
  }

  room.spot(0, 0, 240, 180, "", next, "film-next").setAttribute("aria-label", FAREWELL_COPY.nextLabel);
  if (REDUCED_MOTION) album();
  else play();
}
