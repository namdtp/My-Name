// Preserve the fractional remainder across display refreshes, so a 33.3 ms
// frame is not delayed to 50 ms by a rounded requestAnimationFrame timestamp.
export function frameLimiter(fps) {
  const interval = 1000 / fps;
  let next = -Infinity;
  return now => {
    if (now + 0.5 < next) return false;
    // Sau khi ẩn tab, không chạy bù các khung hình đã lỡ.
    next = (now - next >= interval ? now : next) + interval;
    return true;
  };
}

// Bám đích theo thời gian thực thay vì theo số lần vẽ. dt tính bằng giây.
export function followFactor(rate, dt) {
  return 1 - Math.exp(-rate * dt);
}

export function smoothStep(t) {
  return t * t * (3 - 2 * t);
}

// Lớp ảnh, hóa đơn và Tarot có thể che canvas khi hộp thoại vẫn mở.
// Chỉ đặt lịch khi có hình để vẽ, kể cả khi mở lại cùng một hộp thoại.
export function animateView(dialog, view, fps, draw, previewActive = () => false) {
  const due = frameLimiter(fps);
  let frame = null;
  const visible = () => dialog.open && !document.hidden && (!view.hidden || previewActive());

  function tick(now) {
    if (!visible()) {
      frame = null;
      return;
    }
    frame = requestAnimationFrame(tick);
    if (due(now)) draw(now);
  }

  function sync() {
    if (!dialog.open) return stop();
    if (!visible()) {
      cancelAnimationFrame(frame);
      frame = null;
    } else if (frame === null) {
      frame = requestAnimationFrame(tick);
    }
  }

  const observer = new MutationObserver(sync);
  observer.observe(view, { attributeFilter: ["hidden"] });
  observer.observe(dialog, { attributeFilter: ["open"] });
  document.addEventListener("visibilitychange", sync);
  sync();
  return stop;

  function stop() {
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
  }
}
