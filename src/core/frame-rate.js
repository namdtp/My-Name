// Preserve the fractional remainder across display refreshes, so a 33.3 ms
// frame is not delayed to 50 ms by a rounded requestAnimationFrame timestamp.
export function frameLimiter(fps) {
  const interval = 1000 / fps;
  let next = 0;
  return now => {
    if (now + 0.5 < next) return false;
    next = (now - next >= interval ? now : next) + interval;
    return true;
  };
}
