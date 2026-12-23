const list = document.querySelector("#letters");
const status = document.querySelector("#status");
const search = document.querySelector("#search");
const reload = document.querySelector("#reload");
const time = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

let letters = [];
let hasMore = false;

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
    el("time", "time", letter.sentAt ? time.format(letter.sentAt) : "Không rõ giờ")
  );
  article.append(head, el("p", "body", letter.body));
  const extra = [
    letter.visitCount !== undefined && `Đã ghé ${letter.visitCount} lần`,
    letter.place && `Vùng ${letter.place}`
  ].filter(Boolean).join(" · ");
  if (extra) article.append(el("p", "extra", extra));
  return article;
}

function render() {
  const words = plain(search.value.trim());
  const shown = letters.filter((l) => plain(`${senderOf(l)}\n${l.body}`).includes(words));
  list.replaceChildren(...shown.map(card));
  status.className = "";
  if (!letters.length) status.textContent = "Chưa có thư nào.";
  else if (words) status.textContent = shown.length ? `Tìm thấy ${shown.length} trong ${letters.length} thư.` : "Không có thư nào khớp.";
  else status.textContent = hasMore ? `${letters.length} thư mới nhất. Thư cũ hơn xem trong Firebase Console.` : `${letters.length} thư, mới nhất ở trên.`;
}

async function load() {
  reload.disabled = true;
  status.className = "";
  status.textContent = "Đang tải thư…";
  try {
    const data = await (await fetch("/data")).json();
    if (!data.ok) throw new Error(data.error);
    ({ letters, hasMore } = data);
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
reload.addEventListener("click", load);
load();
