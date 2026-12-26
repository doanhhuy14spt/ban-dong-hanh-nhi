const WESTERN_NOTE_VI: Record<string, string> = {
  C: "Đô",
  D: "Rê",
  E: "Mi",
  F: "Fa",
  G: "Sol",
  A: "La",
  B: "Si",
};

/**
 * Làm sạch và chuẩn hóa mọi chuỗi văn bản Tiếng Việt trước khi đưa vào `/api/tts` hoặc `speechSynthesis`:
 * - Xóa triệt để Emoji & Pictographs để không bao giờ bị đọc chèn tên tiếng Anh ("sparkles", "locomotive"...).
 * - Chuyển phân số tiến độ (`1/5`, `Bước 2 / 11`) -> `"1 trên 5"`, `"Bước 2 trên 11"`.
 * - Chuyển ký hiệu nhạc lý (`C4–C6`, `Đô1`, `Rê2`, `Sol#1`) -> lời đọc tiếng Việt êm tai.
 * - Thay các mũi tên, dấu trang trí (`➔`, `→`, `↔`, `•`, `|`, `*`, `#`, `✓`) bằng dấu phẩy tạo nhịp nghỉ tự nhiên.
 */
export function cleanVietnameseTextForSpeech(rawText: string): string {
  if (!rawText) return "";

  let text = rawText.normalize("NFC");

  // 1. Xóa toàn bộ Emoji, Pictographs, cờ, skin-tone modifiers và variation selectors
  text = text
    .replace(/\p{Extended_Pictographic}/gu, " ")
    .replace(/[\uFE0E\uFE0F\u200D\u20E3]/gu, "")
    .replace(/[\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}]/gu, " ")
    .replace(/[\u2600-\u27BF]/gu, " ");

  // 2. Chuyển dải quãng nhạc quốc tế (VD: C4–C6, C4 - C6, C4 -> C6) -> "từ Đô 4 đến Đô 6"
  text = text.replace(
    /\b([CDEFGAB])(#?)\s*([1-7])\s*(?:–|—|-|->|➔|→)\s*([CDEFGAB])(#?)\s*([1-7])\b/g,
    (_m, n1: string, s1: string, o1: string, n2: string, s2: string, o2: string) => {
      const v1 = `${WESTERN_NOTE_VI[n1] ?? n1}${s1 ? " thăng" : ""} ${o1}`;
      const v2 = `${WESTERN_NOTE_VI[n2] ?? n2}${s2 ? " thăng" : ""} ${o2}`;
      return `từ ${v1} đến ${v2}`;
    }
  );

  // 3. Chuyển nốt nhạc quốc tế đơn lẻ trong câu hướng dẫn âm nhạc (VD: C4, G4, C5) -> "nốt Đô 4"
  text = text.replace(
    /\b([CDEFGAB])(#)([1-7])\b/g,
    (_m, n: string, _s: string, o: string) =>
      `nốt ${WESTERN_NOTE_VI[n] ?? n} thăng ${o}`
  );
  text = text.replace(
    /\b([CDEFGAB])([456])\b/g,
    (_m, n: string, o: string) => `nốt ${WESTERN_NOTE_VI[n] ?? n} ${o}`
  );

  // 4. Chuyển ký hiệu nốt Tiếng Việt kèm dấu thăng / số quãng (Đô1, Rê2, Sol#1, Fa#)
  text = text.replace(
    /(?<![\p{L}\p{N}])(Đô|Rê|Mi|Fa|Sol|La|Si)\s*(#|♯)?\s*([123])?(?![\p{L}\p{N}])/gu,
    (full, note: string, sharp?: string, octave?: string) => {
      if (!sharp && !octave) {
        return full;
      }
      if (sharp) {
        return `nốt ${note} thăng`;
      }
      if (octave === "1") {
        return `nốt ${note} trầm`;
      }
      return `nốt ${note} cao`;
    }
  );

  // 5. Chuyển phân số tiến độ (1/5, Bước 2 / 11) -> "1 trên 5", "Bước 2 trên 11"
  text = text.replace(/(\d+)\s*\/\s*(\d+)/g, "$1 trên $2");

  // 6. Bỏ dấu ngoặc kép thừa
  text = text.replace(/["“”‘’«»`]/g, " ");

  // 7. Thay các mũi tên và ký tự trang trí bằng dấu phẩy nghỉ nhịp tự nhiên
  text = text.replace(/[➔→↔•|*#✓✔✦★☆▷▶►]/g, ", ");
  text = text.replace(/\s+[–—-]\s+/g, ", ");

  // 8. Gộp dấu câu lặp và khoảng trắng thừa
  text = text
    .replace(/(\s*,\s*){2,}/g, ", ")
    .replace(/([.!?…])\s*,/g, "$1")
    .replace(/,\s*([.!?…])/g, "$1")
    .replace(/^\s*,\s*/, "")
    .replace(/\s*,\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();

  return text;
}

/**
 * Tách văn bản Tiếng Việt đã làm sạch thành các vế câu ngắn < 170 ký tự theo dấu chấm / phẩy
 * để các dịch vụ Cloud TTS không bao giờ cắt cụt câu dài.
 */
export function splitCleanedVietnameseClauses(
  rawText: string,
  maxChars = 165
): string[] {
  const cleaned = cleanVietnameseTextForSpeech(rawText);
  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  const segments = cleaned.split(/(?<=[.!?…;,:])\s+/);
  const clauses: string[] = [];
  let current = "";

  for (const seg of segments) {
    if (!seg) continue;
    const candidate = current ? `${current} ${seg}` : seg;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) clauses.push(current);
      if (seg.length <= maxChars) {
        current = seg;
      } else {
        const words = seg.split(/\s+/);
        let piece = "";
        for (const w of words) {
          const nextPiece = piece ? `${piece} ${w}` : w;
          if (nextPiece.length <= maxChars) {
            piece = nextPiece;
          } else {
            if (piece) clauses.push(piece);
            piece = w;
          }
        }
        current = piece;
      }
    }
  }

  if (current) clauses.push(current);
  return clauses;
}
