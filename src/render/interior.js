import { drawDestination } from "./feedback.js";
import { ctx } from "../core/canvas.js";
import { REDUCED_MOTION, ROOM_ACTORS, ROOM_LAYOUT, ROOM_DECOR, ROOM_TOYS, propFloor, propColumn, ROOM_W, ROOM_H } from "../data/world.js";
import { INK_OUTLINE } from "./terrain.js";
import { player, namNpc, particles, roomState } from "../game/entities.js";
import { drawCharacterSprite, drawHugArms } from "./character.js";
import { giftPhase } from "../game/santa-wishes.js";
import { NAM_APPEARANCE, TV_CHANNELS } from "../data/content.js";
import { progress } from "../core/profile.js";
import { isMobileView, camera } from "../core/layout.js";
import { roomHomeCache, roomPath, ROOM_LIGHTS, BARE_WALL } from "./room-art.js";
import { propAt, drawProp, drawBadge, drawRoomWindows, drawTvLive, drawDeskLive, drawArcadeLive, drawTankLive, drawHearthLive, drawTreeLive, drawPicture, drawYarn } from "./room-props.js";
import { drawOldBox } from "./old-box.js";
import { oldBox } from "../game/old-box.js";
import { WINTER, lightColor } from "../data/season.js";
import { drawPlayer } from "./avatars.js";
import { pixelHeart } from "./snowman.js";

// Đồ vật theo thứ tự trước sau, kèm phần chuyển động của từng món.
const PROP_KINDS = Object.keys({ ...ROOM_LAYOUT, ...ROOM_DECOR }).filter((kind) => kind !== "exit");

const toyAge = (kind, timeSec) => timeSec - (roomState.toys[kind]?.at ?? -Infinity);

// Tranh và cuộn len nằm trên nền, luôn ở sau đồ vật và người.
function drawToys(timeSec) {
  for (const [kind, { pic }] of Object.entries(ROOM_TOYS)) {
    if (!pic || REDUCED_MOTION || toyAge(kind, timeSec) > 1.8) continue;
    ctx.drawImage(BARE_WALL[kind], pic[0] - 3, pic[1] - 3);
    drawPicture(ctx, kind, toyAge(kind, timeSec));
  }
  drawYarn(ctx, toyAge("catBed", timeSec));
}

function drawLiveProp(kind, ts, timeSec) {
  if (kind === "tree") return drawTreeLive(ctx, toyAge(kind, timeSec), giftPhase() === "after" ? Infinity : timeSec - roomState.gift.openedAt);
  drawProp(ctx, kind);
  if (kind === "tv") drawTvLive(ctx, roomState.tvChannel, timeSec);
  else if (kind === "desk") drawDeskLive(ctx, timeSec, ts.nightFactor > 0.55);
  else if (kind === "arcade") drawArcadeLive(ctx, timeSec);
  else if (kind === "aquarium") drawTankLive(ctx, timeSec, roomState.aquariumPellets, roomState.swimTime, roomState.feeding);
  else if (kind === "hearth") drawHearthLive(ctx, timeSec, toyAge(kind, timeSec));
}

function drawRoomLights(night, timeSec) {
  // Đèn vẽ sau lớp tối ban đêm, nên bỏ bóng nào nằm sau lưng người đang đứng trước cây thông.
  const hidden = (b) => [player, namNpc].some((p) => Math.abs(b.x - p.x) < 12 && b.y > p.y - 32 && b.y < p.y + 6);
  // Vừa ngó cây thông xong: đèn đổi màu nhanh hơn trong hai giây. Giảm chuyển động thì chỉ sáng thêm.
  const flash = toyAge("tree", timeSec) < 2;
  ROOM_LIGHTS.forEach((b, i) => {
    if (hidden(b)) return;
    ctx.fillStyle = lightColor(i, timeSec * (flash ? 4 : 1), REDUCED_MOTION);
    ctx.fillRect(b.x, b.y, 2, 2);
    ctx.save();
    ctx.globalAlpha = 0.18 + night * 0.18 + (flash ? 0.25 : 0);
    ctx.fillRect(b.x - 1, b.y - 1, 4, 4);
    ctx.restore();
  });
}

// Bong bóng thoại trên đầu Nam. py là mép trên của bảng tên.
function drawNamSpeech(x, py) {
  if (!namNpc.speech || namNpc.speechTimer <= 0) return false;
  ctx.font = "600 7.5px 'IBM Plex Mono', monospace";
  const stw = Math.ceil(ctx.measureText(namNpc.speech).width);
  const spw = Math.min(180, stw + 10);
  const spx = Math.max(10, Math.min(ROOM_W - spw - 10, Math.round(x - spw / 2)));
  const spy = Math.max(12, py - 18);
  const fade = Math.min(1, namNpc.speechTimer * 2.2);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(spx - 1, spy - 1, spw + 2, 15);
  ctx.fillStyle = "#fff9e4";
  ctx.fillRect(spx, spy, spw, 13);
  ctx.fillStyle = "#3c2312";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(namNpc.speech, spx + spw / 2, spy + 7, spw - 6);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";
  ctx.restore();
  return true;
}

const isHugging = () => roomState.gift.step === "hold";

// Vẽ sau cả hai người: tay khách vòng qua lưng Nam, tay Nam vòng qua lưng khách.
function drawHug() {
  const { side } = roomState.gift, x = Math.round(player.x), y = Math.round(player.y);
  drawHugArms(ctx, x, y, Math.round(namNpc.x), side, progress.appearance, NAM_APPEARANCE);
  // Giảm chuyển động thì một trái tim đứng yên thay cho tim bay.
  if (REDUCED_MOTION) pixelHeart(ctx, Math.round((x + namNpc.x) / 2), y - 38, "#ff5c7a");
}

function drawNamNpc(timeSec, isNearby) {
  const onSofa = Boolean(player.seatedOnSofa);
  const x = Math.round(onSofa ? ROOM_ACTORS.sofa.seatNamX : namNpc.x);
  const y = Math.round(onSofa ? ROOM_ACTORS.sofa.seatY : namNpc.y);

  const bob = !onSofa && namNpc.moving && !REDUCED_MOTION
    ? Math.round(Math.abs(Math.sin(namNpc.walkPhase * 10)) * 2)
    : (REDUCED_MOTION ? 0 : Math.round(Math.abs(Math.sin(timeSec * 3.0)) * 0.6));
  const legSwing = !onSofa && namNpc.moving && !REDUCED_MOTION
    ? Math.round(Math.sin(namNpc.walkPhase * 10) * 2)
    : 0;
  const armSwing = !onSofa && namNpc.moving && !REDUCED_MOTION
    ? Math.round(Math.sin(namNpc.walkPhase * 10) * 1.5)
    : 0;

  drawCharacterSprite(ctx, x, y, {
    dir: onSofa ? "up" : namNpc.dir,
    bob,
    legSwing,
    armSwing,
    appearance: NAM_APPEARANCE,
    shadowColor: onSofa ? null : "rgba(22, 12, 16, 0.34)",
    seated: onSofa,
    hug: isHugging()
  });
  if (isHugging()) return drawNamSpeech(x, y - 42);

  // Crisp pixel nameplate pill "Nam"
  ctx.font = "bold 8px 'IBM Plex Mono', monospace";
  const label = "Nam";
  const tw = Math.ceil(ctx.measureText(label).width);
  const pw = tw + 8;
  const px = Math.round(x - pw / 2);
  const py = y - 42 - bob;
  ctx.fillStyle = "rgba(22, 14, 24, 0.85)";
  ctx.fillRect(px - 1, py - 1, pw + 2, 12);
  ctx.fillStyle = "#fff2cc";
  ctx.fillRect(px, py, pw, 10);
  ctx.fillStyle = "#2b180c";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, py + 5.5);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";

  // Live cozy reaction bubble above Nam when player interacts with room furniture
  if (!onSofa && drawNamSpeech(x, py)) return;

  // Golden quest marker '!' if home is not visited yet, or chat bubble when nearby
  const needHome = !onSofa && !progress.visited.includes("home");
  if (needHome || (!onSofa && isNearby)) {
    const bBob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5.2) * 2);
    const bx = x;
    const by = py - 9 + bBob;
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(bx - 7, by - 7, 14, 13);
    ctx.fillRect(bx - 2, by + 6, 4, 2);
    ctx.fillStyle = needHome ? "#ffd247" : "#fff7d6";
    ctx.fillRect(bx - 6, by - 6, 12, 11);
    if (needHome) {
      ctx.fillStyle = "#2b180c";
      ctx.fillRect(bx - 1, by - 4, 2, 5);
      ctx.fillRect(bx - 1, by + 2, 2, 2);
    } else {
      ctx.fillStyle = "#5c3317";
      ctx.fillRect(bx - 4, by - 1, 2, 2);
      ctx.fillRect(bx - 1, by - 1, 2, 2);
      ctx.fillRect(bx + 2, by - 1, 2, 2);
    }
  }
}

export function getRoomDrawOffset() {
  if (isMobileView) return { ox: 0, oy: 0 };
  return {
    ox: Math.floor((camera.w - ROOM_W) / 2),
    oy: Math.floor((camera.h - ROOM_H) / 2)
  };
}

export function renderRoomHome(ts, timeSec, nearest) {
  ctx.save();
  ctx.fillStyle = "#08070d";
  ctx.fillRect(0, 0, camera.w, camera.h);

  const { ox, oy } = getRoomDrawOffset();
  ctx.translate(ox, oy);

  // 1. Static living-room cutaway interior
  ctx.drawImage(roomHomeCache, 0, 0);

  // 2. Cửa sổ theo giờ thật và ánh sáng tivi hắt xuống thảm
  drawRoomWindows(ctx, ts, timeSec);
  drawTvGlow(timeSec);
  drawToys(timeSec);

  drawDestination(ctx, player, timeSec);

  // 3. Đồ vật, Nam và khách, xếp theo y để ai đứng trước thì che người đứng sau
  const near = nearest?.kind;
  // Lúc ôm thì giá treo áo cạnh cây thông lùi ra sau, để không che hai người.
  const actors = PROP_KINDS.map((kind) => ({ y: kind === "coat" && isHugging() ? 0 : propAt(kind).y + 1, draw: () => drawLiveProp(kind, ts, timeSec) }));
  actors.push(
    { y: player.seatedOnSofa ? ROOM_ACTORS.sofa.seatY + 4 : namNpc.y + 4, draw: () => drawNamNpc(timeSec, near === "nam") },
    { y: player.y + 5, draw: () => { drawPlayer(timeSec, isHugging()); if (isHugging()) drawHug(); } }
  );
  const box = oldBox.spot;
  if (box?.scene === "room_home") {
    actors.push({ y: box.y, draw: () => drawOldBox(ctx, box.x, box.y, REDUCED_MOTION ? 0 : timeSec, nearest?.kind === "oldbox") });
  }
  actors.sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();

  // 5. Particles inside room
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    if (p.kind === "heart") {
      const hx = Math.round(p.x);
      const hy = Math.round(p.y);
      ctx.fillRect(hx - 2, hy - 2, 2, 2);
      ctx.fillRect(hx + 1, hy - 2, 2, 2);
      ctx.fillRect(hx - 3, hy, 7, 2);
      ctx.fillRect(hx - 1, hy + 2, 3, 2);
    } else {
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size || 3, p.size || 3);
    }
  }
  ctx.globalAlpha = 1;

  // 6. Soft sunlit window rays (day) OR cozy evening tint (night)
  if (ts.nightFactor < 0.72) {
    const beamAlpha = (1 - ts.nightFactor) * (ts.period === "sunset" ? 0.18 : 0.13);
    const beamCol = WINTER ? (ts.period === "sunset" ? "255, 214, 186" : "214, 234, 255") : (ts.period === "sunset" ? "255, 198, 126" : "255, 245, 200");
    // Nắng xiên từ hai cửa sổ xuống sàn
    for (const [x0, y0, x1, y1, lean] of [[49, 116, 75, 82, 26], [245, 82, 271, 116, -26]]) {
      const shaft = ctx.createLinearGradient(0, 90, 0, 210);
      shaft.addColorStop(0, `rgba(${beamCol}, ${(beamAlpha * 1.15).toFixed(3)})`);
      shaft.addColorStop(1, `rgba(${beamCol}, 0)`);
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1 + lean, y1 + 104); ctx.lineTo(x0 + lean, y0 + 104);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = WINTER ? "rgba(10, 14, 36, 0.34)" : "rgba(12, 10, 26, 0.34)";
    roomPath(ctx);
    ctx.fill();
  }
  if (WINTER) drawRoomLights(ts.nightFactor, timeSec);

  // Quầng sáng từ đèn bàn, bể cá, máy game, tivi (mùa đông thêm lò sưởi và cây thông)
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const night = ts.nightFactor;
  for (const lp of roomLamps) {
    const fl = REDUCED_MOTION ? 1 : 0.94 + 0.06 * Math.sin(timeSec * (lp.quick ? 9 : 4.2) + lp.x);
    ctx.globalAlpha = (lp.day + night * lp.night) * fl;
    ctx.fillStyle = lp.tv ? tvLight().halo : lp.halo;
    ctx.fillRect(lp.x - lp.r, lp.y - lp.r, lp.r * 2, lp.r * 2);
  }
  ctx.restore();

  // Late at night a few thoughts drift up from the desk: the only hint that it opens.
  if (ts.nightFactor > 0.55) {
    for (let i = 0; i < 4; i++) {
      const rise = REDUCED_MOTION ? 6 + i * 6 : (timeSec * 5 + i * 8) % 30;
      ctx.fillStyle = `rgba(255, 233, 176, ${(0.75 * (1 - rise / 30)).toFixed(2)})`;
      ctx.fillRect(Math.round(ROOM_LAYOUT.desk.x - 14 + i * 5 + Math.sin(rise * 0.3 + i) * 3), Math.round(propColumn(ROOM_LAYOUT.desk, 57 + i * 5)[0] - rise), 2, 2);
    }
  }
  if (near && (ROOM_LAYOUT[near] || ROOM_TOYS[near]) && !player.seatedOnSofa && !roomState.gift.step) drawBadge(ctx, near, timeSec, night > 0.55);

  // Mũi tên nhấp nhô trên thảm chỉ lối ra vườn
  if (near !== "exit") {
    const y = 274 + (REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 4) * 1.5));
    for (const [color, d] of [[INK_OUTLINE, 1], ["#fff8cf", 0]]) {
      ctx.fillStyle = color;
      for (const [w, h, dy] of [[2, 5, 0], [10, 1, 4], [8, 1, 5], [6, 1, 6], [4, 1, 7], [2, 1, 8]]) ctx.fillRect(160 - w / 2 - d, y + dy - d, w + d * 2, h + d * 2);
    }
  }

  ctx.restore();
}

function glowAt(kind, fx, fy) {
  const p = propAt(kind), [l, t, r, b] = p.box;
  if (p.side) {
    const x = Math.round(p.x0 + (p.x1 - 1 - p.x0) * fx);
    return { x, y: propFloor(p, x) - p.h * (1 - fy) };
  }
  return { x: l + (r - l) * fx, y: t + (b - t) * fy };
}
const tvRgb = () => TV_CHANNELS[roomState.tvChannel % TV_CHANNELS.length].glowRgb || "126, 212, 245";

// Tọa độ trong phòng cố định. Chỉ độ sáng và màu của kênh TV thay đổi.
function halo(x, y, r, color) {
  const light = ctx.createRadialGradient(x, y, 2, x, y, r);
  light.addColorStop(0, `rgb(${color})`);
  light.addColorStop(0.55, `rgba(${color}, 0.35)`);
  light.addColorStop(1, `rgba(${color}, 0)`);
  return light;
}

function lamp({ x, y }, r, day, night, color = "255, 212, 128", quick = false) {
  return { x, y, r, day, night, quick, halo: halo(x, y, r, color) };
}

const tvLamp = { ...glowAt("tv", 0.5, 0.32), r: 48, day: 0.08, night: 0.24, tv: true };
const roomLamps = [
  lamp(glowAt("desk", 0.78, 0.2), 40, 0.2, 0.36),
  lamp(glowAt("aquarium", 0.5, 0.3), 38, 0.12, 0.24, "102, 232, 242"),
  lamp(glowAt("arcade", 0.5, 0.35), 34, 0.1, 0.24, "136, 178, 255"),
  tvLamp,
  ...(WINTER ? [
    lamp(glowAt("hearth", 0.5, 0.75), 54, 0.26, 0.34, "255, 150, 70", true),
    lamp(glowAt("tree", 0.5, 0.5), 42, 0.1, 0.24, "255, 214, 140")
  ] : [lamp({ x: 160, y: 236 }, 70, 0, 0.12)])
];

let channelLight;
function tvLight() {
  const rgb = tvRgb();
  if (channelLight?.rgb !== rgb) {
    const { y } = ROOM_LAYOUT.tv;
    const beam = ctx.createLinearGradient(0, y, 0, y + 40);
    beam.addColorStop(0, `rgb(${rgb})`);
    beam.addColorStop(1, `rgba(${rgb}, 0)`);
    channelLight = { rgb, beam, halo: halo(tvLamp.x, tvLamp.y, tvLamp.r, rgb) };
  }
  return channelLight;
}

function drawTvGlow(timeSec) {
  const { x, y } = ROOM_LAYOUT.tv, flicker = REDUCED_MOTION ? 1 : 0.86 + 0.14 * Math.sin(timeSec * 6.5);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.26 * flicker;
  ctx.fillStyle = tvLight().beam;
  ctx.beginPath();
  ctx.moveTo(x - 22, y); ctx.lineTo(x + 22, y); ctx.lineTo(x + 38, y + 40); ctx.lineTo(x - 38, y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
