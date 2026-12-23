// Không cắt đôi dấu tiếng Việt, emoji hoặc chuỗi nối bằng ZWJ.
const segmenter = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("vi", { granularity: "grapheme" }) : null;
const FALLBACK = /\p{RI}\p{RI}|.(?:[\p{M}\p{Emoji_Modifier}\ufe0f]|\u200d.)*/gsu;
export function letters(text, useSegmenter = segmenter) {
  return useSegmenter ? Array.from(useSegmenter.segment(text), (s) => s.segment) : text.match(FALLBACK) || [];
}
