import { onGardenEvent } from "./hooks.js";

// Nhật ký chuyến ghé: chỉ ghi việc khách đã thật sự làm, chỉ nằm trong RAM.
// Cuộn phim ở cổng vườn đọc từ đây.
const moments = new Map(); // id -> { id, ... }, giữ thứ tự lần đầu xảy ra
const cats = new Set();
// Điều riêng tư đi thẳng vào đây, không qua sự kiện nào, nên bản Firebase không nhìn thấy.
const secretNotes = { tarot: "", wish: "" };

function remember(id, data = {}) {
  moments.set(id, { ...moments.get(id), ...data, id });
}

export function keepPrivate(kind, text) {
  if (kind in secretNotes) secretNotes[kind] = String(text || "");
}

export function getJourney() {
  return { moments: [...moments.values()].map((m) => ({ ...m })), cats: [...cats], private: { ...secretNotes } };
}

const OUTCOME_RANK = { lose: 1, draw: 2, win: 3 };

onGardenEvent("garden:corner-visit", (e) => remember("corners", { count: e.visitedCount, corner: e.id }));
onGardenEvent("garden:bar-served", (e) => remember("drink", { drinkId: e.drinkId, name: e.drinkName }));
onGardenEvent("garden:pet-cat", (e) => {
  cats.add(e.catId);
  remember("pet", { names: [...new Set([...(moments.get("pet")?.names ?? []), e.catName])] });
});
onGardenEvent("garden:cat-kiss", () => remember("kiss"));
onGardenEvent("garden:boardgame-finish", (e) => {
  const best = moments.get("boardgame");
  if (!best || OUTCOME_RANK[e.outcome] > OUTCOME_RANK[best.outcome]) remember("boardgame", { game: e.game, outcome: e.outcome });
});
onGardenEvent("garden:arcade-score", (e) => {
  const best = moments.get("arcade");
  if (!best || e.score > best.score) remember("arcade", { game: e.game, score: e.score });
});
onGardenEvent("garden:pond-action", (e) => remember("pond", { [e.action]: true }));
onGardenEvent("garden:secret-collect", (e) => remember("secret", { count: e.secretsCount, items: [...(moments.get("secret")?.items ?? []), e.secretId] }));
onGardenEvent("garden:seed-sown", (e) => remember("seed", { type: e.seedType, name: e.seedName }));
onGardenEvent("garden:sky-watch", (e) => remember("sky", { night: e.night }));
onGardenEvent("garden:tarot-draw", () => remember("tarot"));
onGardenEvent("garden:book-read", () => remember("book"));
onGardenEvent("garden:cheer", () => remember("cheer"));
onGardenEvent("garden:fish-feed", () => remember("fish"));
onGardenEvent("garden:old-box", () => remember("oldbox"));
onGardenEvent("garden:snowman-complete", (e) => remember("snowman", { look: e.look, lean: e.lean, at: new Date() }));
onGardenEvent("garden:snowman-restyle", (e) => remember("snowman", { look: e.look, lean: e.lean }));
onGardenEvent("garden:night-thoughts", (e) => remember("thoughts", { count: Math.max(e.count, moments.get("thoughts")?.count ?? 0) }));

// Việc đáng nhớ nhất đứng trước; cuộn phim lấy tối đa `limit` việc rồi xếp lại theo thứ tự đã xảy ra.
const PRIORITY = ["kiss", "oldbox", "thoughts", "snowman", "boardgame", "drink", "seed", "sky", "tarot", "pet", "arcade", "pond", "secret", "fish", "book", "cheer", "corners"];
export function pickMoments(all, limit = 6) {
  const chosen = new Set([...all].sort((a, b) => PRIORITY.indexOf(a.id) - PRIORITY.indexOf(b.id)).slice(0, limit).map((m) => m.id));
  return all.filter((m) => chosen.has(m.id));
}
