export const portraitGuide = document.getElementById("portrait-guide");

export function initPortraitMode() {
  if (!matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) > 550) return;

  // Use screen orientation so opening the keyboard won't cover the name field.
  function syncGuide() {
    const landscape = screen.orientation?.type
      ? screen.orientation.type.startsWith("landscape")
      : Math.abs(window.orientation) === 90;
    if (landscape && !portraitGuide.open) portraitGuide.showModal();
    if (!landscape && portraitGuide.open) portraitGuide.close();
  }

  portraitGuide.addEventListener("cancel", event => event.preventDefault());
  portraitGuide.addEventListener("keydown", event => event.stopPropagation());
  screen.orientation?.addEventListener("change", syncGuide);
  window.addEventListener("orientationchange", syncGuide);
  syncGuide();

  // Some browsers only allow locking in fullscreen. Keep the guide as fallback.
  if (screen.orientation?.lock) {
    window.addEventListener("click", async () => {
      try {
        await screen.orientation.lock("portrait");
      } catch {
        syncGuide();
      }
    }, { once: true });
  }
}
