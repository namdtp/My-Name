export function pngActions(canvas, status, filename) {
  // Prepare before the click so native sharing retains user activation.
  let file;
  canvas.toBlob(blob => {
    if (blob) file = new File([blob], filename, { type: "image/png" });
  }, "image/png");
  function download() {
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }
  async function share() {
    try {
      if (file && navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
    } catch (error) {
      if (error.name === "AbortError") return;
    }
    status.textContent = "Máy này chưa chia sẻ trực tiếp được. Chọn Lưu PNG rồi đăng ảnh lên Story nhé.";
  }
  return { download, share };
}
