const list = document.querySelector("#list");
const status = document.querySelector("#status");
const search = document.querySelector("#search");
const reload = document.querySelector("#reload");
const tabs = [...document.querySelectorAll("[data-view]")];
const clock = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", timeStyle: "short" });
const time = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

let view = "letters";
let data = { letters: [], visitors: [], hasMore: false, moreVisitors: false };

const when = (ms) => (ms ? time.format(ms) : "Không rõ giờ");
const nameOf = (visitor) => visitor.name || "Khách chưa đặt tên";
const senderOf = (letter) => letter.sender || "Ẩn danh";
// Tìm không cần gõ dấu: "meo" ra cả "mèo"
const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

// Nội dung thư do người lạ viết: chỉ đưa vào bằng textContent.
function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function card(letter) {
  const article = document.createElement("article");
  const head = el("div", "head", "");
  head.append(
    el("h2", letter.sender ? "sender" : "sender anonymous", senderOf(letter)),
    el("time", "time", when(letter.sentAt))
  );
  article.append(head, el("p", "body", letter.body));
  const extra = [
    letter.visitCount !== undefined && `Đã ghé ${letter.visitCount} lần`,
    letter.place && `Vùng ${letter.place}`
  ].filter(Boolean).join(" · ");
  if (extra && !letter.visitorId) article.append(el("p", "extra", extra));
  const visitor = letter.visitorId && data.visitors.find((v) => v.id === letter.visitorId);
  if (visitor) article.append(visitorCard(visitor, `Khách: ${nameOf(visitor)} · đã gửi ${lettersOf(visitor).length} thư`));
  else if (letter.visitorId) article.append(el("p", "extra", "Hồ sơ khách này đã bị xóa."));
  return article;
}

const lettersOf = (visitor) => data.letters.filter((letter) => letter.visitorId === visitor.id);

function sessionCard(session) {
  const card = el("details", "session", "");
  const summary = el("summary", "head", "");
  const total = session.events.reduce((sum, event) => sum + event.count, 0);
  const letters = session.letterIds.length;
  summary.append(
    el("span", "sender", `Phiên ${when(session.startedAt)} – ${clock.format(session.lastAt)}`),
    el("span", letters ? "time sent" : "time", `${total} việc · ${letters} thư`)
  );
  card.append(summary);
  for (const id of session.letterIds) {
    const letter = data.letters.find((item) => item.id === id);
    card.append(el("p", "letter", letter ? `💌 ${senderOf(letter)}: ${letter.body}` : "💌 Thư này nằm ngoài 200 thư mới nhất hoặc đã bị xóa."));
  }
  const steps = el("ol", "steps", "");
  for (const event of session.events) {
    const step = el("li", "", "");
    step.append(el("time", "time", clock.format(event.at)), el("span", "", event.count > 1 ? `${event.text} (${event.count} lần)` : event.text));
    steps.append(step);
  }
  card.append(steps);
  return card;
}

// Đọc khi khách được mở lần đầu
async function loadHistory(visitor, box) {
  box.replaceChildren(el("p", "extra", "Đang tải lịch sử…"));
  try {
    const answer = await (await fetch(`/history?id=${encodeURIComponent(visitor.id)}`)).json();
    if (!answer.ok) throw new Error(answer.error);
    const list = answer.sessions;
    box.replaceChildren(el("h3", "", `Lịch sử · ${list.length}${answer.more ? "+" : ""} phiên`), ...list.map(sessionCard));
    if (!list.length) box.append(el("p", "extra", "Chưa có lịch sử nào của khách này."));
  } catch (err) {
    const retry = el("button", "", "Thử lại");
    retry.type = "button";
    retry.addEventListener("click", () => loadHistory(visitor, box));
    box.replaceChildren(el("p", "extra", err instanceof TypeError ? "Chưa tải được lịch sử." : err.message), retry);
  }
}

// Bấm vào một khách thì mở ra mọi thông tin đang lưu.
function visitorCard(visitor, title) {
  const card = el("details", title ? "visitor inside" : "visitor", "");
  const summary = el("summary", "head", "");
  summary.append(el("span", visitor.name || title ? "sender" : "sender anonymous", title || nameOf(visitor)));
  if (!title) summary.append(el("span", "time", `${visitor.visitCount} lần ghé · ${lettersOf(visitor).length} thư · ${when(visitor.lastActiveAt)}`));
  const look = visitor.look;
  const rows = [
    ["Tên", nameOf(visitor)],
    ["Số lần ghé", String(visitor.visitCount)],
    ["Thư đã gửi", String(lettersOf(visitor).length)],
    ["Lần đầu", when(visitor.firstSeenAt)],
    ["Lần gần nhất", when(visitor.lastActiveAt)],
    ["Lưu tên lúc", visitor.profileSavedAt ? when(visitor.profileSavedAt) : "Chưa lưu tên"],
    ["Thành phố (gần đúng)", visitor.city || "Không rõ"],
    ["Mã vùng", visitor.region || "Không rõ"],
    ["Quốc gia", visitor.country || "Không rõ"],
    ["Mũ", look?.hat || "Không có"],
    ["Tóc", look?.hair || "Không có"],
    ["Da", look?.skin || "Không có"],
    ["Trang phục", look?.outfit || "Không có"],
    ["Bản lưu thông tin", visitor.consentVersion || "Không rõ"],
    ["Mã khách", visitor.id]
  ];
  const info = el("dl", "", "");
  for (const [label, value] of rows) info.append(el("dt", "", label), el("dd", "", value));
  const history = el("section", "history", "");
  card.append(summary, info, history);
  card.addEventListener("toggle", () => {
    if (card.open && !history.childElementCount) loadHistory(visitor, history);
  });
  return card;
}

const VIEWS = {
  letters: {
    unit: "thư", placeholder: "Tìm trong thư", items: () => data.letters, card,
    text: (l) => `${senderOf(l)}\n${l.body}`,
    note: () => (data.hasMore ? "Thư cũ hơn xem trong Firebase Console." : "Mới nhất ở trên.")
  },
  visitors: {
    unit: "khách", placeholder: "Tìm tên hoặc nơi", items: () => data.visitors, card: (v) => visitorCard(v),
    text: (v) => `${nameOf(v)}\n${v.city}\n${v.region}\n${v.id}`,
    note: () => `Bấm vào một khách để xem hết thông tin.${data.moreVisitors ? " Khách cũ hơn xem trong Firebase Console." : ""}`
  }
};

function render() {
  const { unit, placeholder, items, card: draw, text, note } = VIEWS[view];
  const words = plain(search.value.trim()), all = items();
  const shown = all.filter((item) => plain(text(item)).includes(words));
  search.placeholder = placeholder;
  for (const tab of tabs) tab.setAttribute("aria-pressed", String(tab.dataset.view === view));
  list.replaceChildren(...shown.map((item) => draw(item)));
  status.className = "";
  if (!all.length) status.textContent = `Chưa có ${unit} nào.`;
  else if (words) status.textContent = shown.length ? `Tìm thấy ${shown.length} trong ${all.length} ${unit}.` : `Không có ${unit} nào khớp.`;
  else status.textContent = `${all.length} ${unit}. ${note()}`;
}

async function load() {
  reload.disabled = true;
  status.className = "";
  status.textContent = "Đang tải…";
  try {
    const answer = await (await fetch("/data")).json();
    if (!answer.ok) throw new Error(answer.error);
    data = answer;
    render();
  } catch (err) {
    // Lỗi mạng nghĩa là cửa sổ lệnh đã tắt
    status.textContent = err instanceof TypeError ? "Trang đã ngắt. Chạy lại npm run inbox rồi bấm Tải lại." : err.message;
    status.className = "error";
  } finally {
    reload.disabled = false;
  }
}

search.addEventListener("input", render);
for (const tab of tabs) tab.addEventListener("click", () => {
  view = tab.dataset.view;
  search.value = "";
  render();
});
reload.addEventListener("click", load);
load();
