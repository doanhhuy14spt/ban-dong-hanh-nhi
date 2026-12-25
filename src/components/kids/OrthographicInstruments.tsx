"use client";

import { useCallback, useRef, useState } from "react";
import {
  NATURAL_NOTES_2_OCTAVES,
  SHARP_NOTES_2_OCTAVES,
  type InstrumentId,
  type MusicNoteDef,
} from "@/data/musicAcademyData";
import type { PianoTimbre } from "@/lib/instrumentSynth";

interface OrthographicInstrumentsProps {
  instrument: InstrumentId;
  pianoTimbre: PianoTimbre;
  activeNotes: Record<string, number>;
  fireflyNoteId: string | null;
  showSharps: boolean;
  twoTierLayout: boolean;
  whisperMode: boolean;
  octaveJumpHighlight: boolean;
  rhythmDropNoteId: string | null;
  rhythmDropProgress: number; // 0..1
  onPlayNote: (noteId: string) => void;
}

// Vị trí phím đen nằm đè giữa phím trắng i và i+1 trong 1 quãng (C-D, D-E, _, F-G, G-A, A-B)
const BLACK_KEY_OFFSETS_IN_OCTAVE: Array<{
  whiteIndex: number;
  sharpSuffix: string;
}> = [
  { whiteIndex: 0, sharpSuffix: "C#" },
  { whiteIndex: 1, sharpSuffix: "D#" },
  { whiteIndex: 3, sharpSuffix: "F#" },
  { whiteIndex: 4, sharpSuffix: "G#" },
  { whiteIndex: 5, sharpSuffix: "A#" },
];

export function OrthographicInstruments({
  instrument,
  pianoTimbre,
  activeNotes,
  fireflyNoteId,
  showSharps,
  twoTierLayout,
  whisperMode,
  octaveJumpHighlight,
  rhythmDropNoteId,
  rhythmDropProgress,
  onPlayNote,
}: OrthographicInstrumentsProps) {
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(
    null
  );
  const [isGlissando, setIsGlissando] = useState(false);
  const lastGlissNoteRef = useRef<string | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);

  const octave1Notes = NATURAL_NOTES_2_OCTAVES.filter((n) => n.octave === 1);
  const octave2Notes = NATURAL_NOTES_2_OCTAVES.filter((n) => n.octave === 2);

  const triggerNote = useCallback(
    (noteId: string) => {
      onPlayNote(noteId);
    },
    [onPlayNote]
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (rect) {
      setPointerPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    if (!isGlissando) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const noteEl = el?.closest("[data-note-id]") as HTMLElement | null;
    const noteId = noteEl?.dataset.noteId;
    if (noteId && noteId !== lastGlissNoteRef.current) {
      lastGlissNoteRef.current = noteId;
      triggerNote(noteId);
    }
  };

  const handlePointerEnd = () => {
    setIsGlissando(false);
    lastGlissNoteRef.current = null;
  };

  const sharedBoardStyle: React.CSSProperties = {
    touchAction: "none",
    userSelect: "none",
    WebkitUserSelect: "none",
  };

  // ============================================================================
  // 1. ĐÀN T'RƯNG TRE (ỐNG TRE NẰM NGANG TREO DÂY DỌC, THU NGẮN DẦN CÁNH BUỒM)
  // ============================================================================
  if (instrument === "trung") {
    const renderTrungColumn = (
      notes: MusicNoteDef[],
      isOctave2: boolean,
      baseOffset: number
    ) => (
      <div className="relative flex flex-1 flex-col items-center gap-1.5 sm:gap-2">
        {/* Hai sợi dây thừng dọc giữ ống tre */}
        <div className="pointer-events-none absolute inset-y-6 left-[24%] w-1 rounded-full bg-amber-800/55" />
        <div className="pointer-events-none absolute inset-y-6 right-[24%] w-1 rounded-full bg-amber-800/55" />

        <span
          className={`relative z-20 rounded-full px-3 py-0.5 text-[11px] font-extrabold shadow-sm ${
            isOctave2
              ? octaveJumpHighlight
                ? "bg-amber-300 text-amber-950 shadow-[0_0_12px_#FDE047]"
                : "bg-emerald-50/95 text-emerald-900"
              : "bg-amber-50/95 text-amber-950"
          }`}
        >
          {isOctave2 ? "Quãng 2 (Cao C5–C6)" : "Quãng 1 (Trầm C4–B4)"}
        </span>

        {notes.map((n, idx) => {
          const isLit = Boolean(activeNotes[n.id]);
          const isFirefly = fireflyNoteId === n.id;
          const isDropTarget = rhythmDropNoteId === n.id;
          // Quy luật chiều dài thật: Đô1 dài nhất (100%) thu ngắn dần xuống 60% ở Đô3
          const globalStep = baseOffset + idx;
          const widthPct = Math.max(60, 100 - globalStep * 2.8);

          return (
            <button
              key={n.id}
              type="button"
              data-note-id={n.id}
              onPointerDown={(e) => {
                setIsGlissando(true);
                lastGlissNoteRef.current = n.id;
                const rect = boardRef.current?.getBoundingClientRect();
                if (rect) {
                  setPointerPos({
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                  });
                }
                triggerNote(n.id);
              }}
              style={{ width: `${widthPct}%` }}
              className={`relative z-20 flex h-9 items-center justify-center transition-transform duration-100 sm:h-11 ${
                isLit ? "translate-x-[7px] scale-[1.03]" : "hover:scale-[1.02]"
              }`}
            >
              <img
                src="/images/stories/music/note-trung-tube.png"
                alt={n.label}
                draggable={false}
                className={`h-full w-full object-fill select-none drop-shadow-md ${
                  isLit ? "brightness-125 drop-shadow-[0_0_12px_#FBBF24]" : ""
                }`}
              />
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 text-xs font-extrabold text-amber-950 drop-shadow-[0_1px_1px_rgba(255,255,255,0.85)] sm:text-sm">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-white/80"
                  style={{ backgroundColor: n.dotColor }}
                />
                {n.label}
              </span>

              {isFirefly && (
                <img
                  src="/images/stories/music/prop-firefly.png"
                  alt="Đom đóm gợi ý"
                  draggable={false}
                  className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-10 w-10 -translate-x-1/2 -translate-y-1/2 object-contain animate-bounce-soft"
                />
              )}

              {isDropTarget && (
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translateY(${(rhythmDropProgress - 1) * 44}px)`,
                  }}
                  className="pointer-events-none absolute left-1/2 -top-2 z-30 -translate-x-1/2 text-lg"
                >
                  🌟
                </span>
              )}
            </button>
          );
        })}
      </div>
    );

    return (
      <div
        ref={boardRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        style={sharedBoardStyle}
        className="relative mx-auto w-full max-w-3xl select-none px-2 py-2 sm:px-6"
      >
        {whisperMode && (
          <img
            src="/images/stories/music/prop-butterfly.png"
            alt="Bướm pha lê"
            draggable={false}
            className="pointer-events-none absolute right-2 top-0 z-30 h-12 w-12 object-contain animate-bounce-soft"
          />
        )}

        {isGlissando && pointerPos && (
          <img
            src="/images/stories/music/prop-mallets.png"
            alt="Dùi tre"
            draggable={false}
            style={{ left: pointerPos.x - 18, top: pointerPos.y - 24 }}
            className="pointer-events-none absolute z-40 h-12 w-12 object-contain drop-shadow-md"
          />
        )}

        {/* Khung giá tre chữ A hiển thị rõ nét không bị hộp trắng che */}
        <div className="relative rounded-[28px] border-2 border-amber-700/30 bg-amber-900/10 p-3 backdrop-blur-[2px] sm:p-5">
          <img
            src="/images/stories/music/frame-trung.png"
            alt="Khung Đàn T'rưng Tre"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-95"
          />
          <div className="relative z-20 flex w-full gap-4 sm:gap-8">
            {renderTrungColumn(octave1Notes, false, 0)}
            {renderTrungColumn(octave2Notes, true, 7)}
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 2. ĐẠI DƯƠNG CẦM MÂY (CHUẨN DƯƠNG CẦM THẬT + PHÍM ĐEN ĐÈ KHE + 3 CHẤT ĐÀN)
  // ============================================================================
  if (instrument === "piano") {
    const cabinetClass =
      pianoTimbre === "concert_grand"
        ? "border-sky-300 bg-gradient-to-b from-sky-200/95 via-sky-100/95 to-sky-200/95"
        : pianoTimbre === "warm_upright"
          ? "border-amber-500/60 bg-gradient-to-b from-amber-300/95 via-amber-200/95 to-amber-300/95"
          : "border-violet-300 bg-gradient-to-b from-pink-100/95 via-white/95 to-violet-100/95";

    const renderPianoBed = (
      whiteNotes: MusicNoteDef[],
      octavesPresent: Array<1 | 2>,
      labelText?: string
    ) => {
      const whiteCount = whiteNotes.length;
      // Xây dựng danh sách phím đen đặt đúng khe giữa 2 phím trắng
      const blackKeys: Array<{
        def: MusicNoteDef;
        leftPercent: number;
      }> = [];

      octavesPresent.forEach((oct) => {
        const octOffset = oct === 2 && whiteCount > 8 ? 7 : 0;
        const octNum = oct === 1 ? "4" : "5";
        BLACK_KEY_OFFSETS_IN_OCTAVE.forEach(({ whiteIndex, sharpSuffix }) => {
          const noteId = `${sharpSuffix}${octNum}`;
          const def = SHARP_NOTES_2_OCTAVES.find((s) => s.id === noteId);
          if (!def) return;
          const boundaryIndex = octOffset + whiteIndex + 1;
          if (boundaryIndex < whiteCount) {
            blackKeys.push({
              def,
              leftPercent: (boundaryIndex / whiteCount) * 100,
            });
          }
        });
      });

      const blackWidthPct = (0.62 / whiteCount) * 100;

      return (
        <div className="space-y-1">
          {labelText && (
            <span className="inline-block rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-700">
              {labelText}
            </span>
          )}
          <div className="relative flex w-full gap-[2px] rounded-b-2xl bg-slate-800/20 p-1.5 sm:gap-[3px]">
            {whiteNotes.map((n) => {
              const isLit = Boolean(activeNotes[n.id]);
              const isFirefly = fireflyNoteId === n.id;
              const isDropTarget = rhythmDropNoteId === n.id;

              return (
                <button
                  key={n.id}
                  type="button"
                  data-note-id={n.id}
                  onPointerDown={() => {
                    setIsGlissando(true);
                    lastGlissNoteRef.current = n.id;
                    triggerNote(n.id);
                  }}
                  style={{
                    transformOrigin: "top center",
                    transform: isLit
                      ? "perspective(400px) rotateX(-6deg) translateY(3px)"
                      : undefined,
                  }}
                  className={`relative flex flex-1 flex-col items-center justify-end rounded-b-xl border border-slate-300 border-b-[6px] pb-2 pt-4 transition-transform duration-75 ${
                    twoTierLayout ? "h-32 sm:h-36" : "h-36 sm:h-44"
                  } ${
                    isLit
                      ? "bg-gradient-to-b from-sky-100 to-sky-200 border-b-[2px] shadow-inner"
                      : "bg-gradient-to-b from-[#FFFDF9] to-[#F5EFE6] hover:brightness-105"
                  }`}
                >
                  <span
                    className="mb-1 h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: n.dotColor }}
                  />
                  <span className="text-[10px] font-extrabold text-slate-700 sm:text-xs">
                    {n.label}
                  </span>
                  {n.keyHint && (
                    <span className="hidden text-[9px] font-bold text-slate-400 sm:inline">
                      {n.keyHint}
                    </span>
                  )}

                  {isFirefly && (
                    <img
                      src="/images/stories/music/prop-firefly.png"
                      alt="Đom đóm gợi ý"
                      draggable={false}
                      className="pointer-events-none absolute bottom-10 left-1/2 z-30 h-9 w-9 -translate-x-1/2 object-contain animate-bounce-soft"
                    />
                  )}

                  {isDropTarget && (
                    <span
                      aria-hidden="true"
                      style={{
                        transform: `translateY(${(rhythmDropProgress - 1) * 54}px)`,
                      }}
                      className="pointer-events-none absolute -top-5 left-1/2 z-30 -translate-x-1/2 text-xl"
                    >
                      🌟
                    </span>
                  )}
                </button>
              );
            })}

            {/* Phím đen nằm đè đúng khe 2-3 ở nửa trên phím trắng */}
            {blackKeys.map(({ def, leftPercent }) => {
              const isLit = Boolean(activeNotes[def.id]);
              const isFirefly = fireflyNoteId === def.id;
              return (
                <button
                  key={def.id}
                  type="button"
                  data-note-id={def.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setIsGlissando(true);
                    lastGlissNoteRef.current = def.id;
                    triggerNote(def.id);
                  }}
                  style={{
                    left: `${leftPercent}%`,
                    width: `${blackWidthPct}%`,
                    transformOrigin: "top center",
                    transform: `translateX(-50%) ${
                      isLit ? "rotateX(-5deg) translateY(2px)" : ""
                    }`,
                  }}
                  className={`absolute top-1.5 z-20 flex h-[56%] flex-col items-center justify-end rounded-b-lg border border-slate-900 border-b-[5px] pb-1.5 shadow-md transition-transform duration-75 ${
                    isLit
                      ? "bg-gradient-to-b from-slate-700 to-slate-800 border-b-[2px]"
                      : "bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950"
                  }`}
                >
                  {showSharps && (
                    <span className="text-[8px] font-bold text-slate-200 sm:text-[9px]">
                      {def.label}
                    </span>
                  )}
                  {isFirefly && (
                    <img
                      src="/images/stories/music/prop-firefly.png"
                      alt="Đom đóm gợi ý"
                      draggable={false}
                      className="pointer-events-none absolute -bottom-3 left-1/2 z-30 h-8 w-8 -translate-x-1/2 object-contain animate-bounce-soft"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      );
    };

    return (
      <div
        ref={boardRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        style={sharedBoardStyle}
        className="relative mx-auto w-full max-w-4xl select-none"
      >
        {whisperMode && (
          <img
            src="/images/stories/music/prop-butterfly.png"
            alt="Bướm pha lê"
            draggable={false}
            className="pointer-events-none absolute right-2 top-0 z-30 h-12 w-12 object-contain animate-bounce-soft"
          />
        )}

        <div
          className={`rounded-[30px] border-4 border-b-[10px] p-3 shadow-2xl sm:p-5 ${cabinetClass}`}
        >
          {/* Nắp đàn mây & ngôi sao trang trí */}
          <div className="mb-2 flex items-center justify-center gap-2">
            <span className="text-lg">☁️</span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              {pianoTimbre === "concert_grand"
                ? "Đại Dương Cầm Hòa Nhạc"
                : pianoTimbre === "warm_upright"
                  ? "Dương Cầm Gỗ Ấm"
                  : "Dương Cầm Pha Lê Hộp Nhạc"}
            </span>
            <span className="text-lg">⭐</span>
          </div>

          {twoTierLayout ? (
            <div className="space-y-3">
              {renderPianoBed(octave2Notes, [2], "Tầng Trên • Quãng 2 (C5–C6)")}
              {renderPianoBed(octave1Notes, [1], "Tầng Dưới • Quãng 1 (C4–B4)")}
            </div>
          ) : (
            renderPianoBed(NATURAL_NOTES_2_OCTAVES, [1, 2])
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // 3. ĐÀN ĐÁ PHA LÊ (15 THANH DỌC TRÊN 2 THANH RAY GỖ RÊU, NGẮN DẦN BẬC THANG)
  // ============================================================================
  if (instrument === "lithophone") {
    return (
      <div
        ref={boardRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        style={sharedBoardStyle}
        className="relative mx-auto w-full max-w-4xl select-none px-2 py-4"
      >
        {whisperMode && (
          <img
            src="/images/stories/music/prop-butterfly.png"
            alt="Bướm pha lê"
            draggable={false}
            className="pointer-events-none absolute right-3 top-0 z-30 h-12 w-12 object-contain animate-bounce-soft"
          />
        )}

        {/* Hai thanh ray gỗ phủ rêu xanh chạy ngang (không bọc hộp trắng) */}
        <div className="relative flex items-end justify-center gap-1 py-4 sm:gap-2">
          <div className="pointer-events-none absolute inset-x-4 top-[36%] h-4 rounded-full border-2 border-emerald-700/40 bg-gradient-to-r from-amber-800 via-emerald-700/75 to-amber-800 shadow-md" />
          <div className="pointer-events-none absolute inset-x-4 bottom-[24%] h-4 rounded-full border-2 border-emerald-700/40 bg-gradient-to-r from-amber-800 via-emerald-700/75 to-amber-800 shadow-md" />

          {NATURAL_NOTES_2_OCTAVES.map((n, idx) => {
            const isLit = Boolean(activeNotes[n.id]);
            const isFirefly = fireflyNoteId === n.id;
            const isDropTarget = rhythmDropNoteId === n.id;
            // Thanh đá ngắn dần từ Đô1 (180px) xuống Đô3 (112px)
            const heightPx = Math.round(180 - idx * 4.8);

            return (
              <button
                key={n.id}
                type="button"
                data-note-id={n.id}
                onPointerDown={() => {
                  setIsGlissando(true);
                  lastGlissNoteRef.current = n.id;
                  triggerNote(n.id);
                }}
                style={{ height: `${heightPx}px` }}
                className={`relative z-20 flex flex-1 flex-col items-center justify-end transition-transform duration-100 ${
                  isLit ? "scale-95 brightness-125" : "hover:-translate-y-1"
                }`}
              >
                <img
                  src="/images/stories/music/note-crystal-bar.png"
                  alt={n.label}
                  draggable={false}
                  className={`h-full w-full object-fill select-none drop-shadow-md ${
                    isLit ? "drop-shadow-[0_0_16px_#38BDF8]" : ""
                  }`}
                />
                {isLit && (
                  <span className="animate-litho-ripple pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 rounded-full border-4 border-cyan-300" />
                )}
                <span className="pointer-events-none absolute bottom-2 text-[9px] font-extrabold text-slate-800 sm:text-xs">
                  {n.label}
                </span>

                {isFirefly && (
                  <img
                    src="/images/stories/music/prop-firefly.png"
                    alt="Đom đóm gợi ý"
                    draggable={false}
                    className="pointer-events-none absolute -top-5 left-1/2 z-30 h-9 w-9 -translate-x-1/2 object-contain animate-bounce-soft"
                  />
                )}

                {isDropTarget && (
                  <span
                    aria-hidden="true"
                    style={{
                      transform: `translateY(${(rhythmDropProgress - 1) * 54}px)`,
                    }}
                    className="pointer-events-none absolute -top-6 left-1/2 z-30 -translate-x-1/2 text-xl"
                  >
                    🌟
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // 4. KALIMBA SAO MAI (HỘP GỖ MẶT TRĂNG & THANH THÉP MẢNH BUÔNG TỪ CẦU GỖ)
  // ============================================================================
  return (
    <div
      ref={boardRef}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      style={sharedBoardStyle}
      className="relative mx-auto w-full max-w-3xl select-none px-2 py-2"
    >
      {whisperMode && (
        <img
          src="/images/stories/music/prop-butterfly.png"
          alt="Bướm pha lê"
          draggable={false}
          className="pointer-events-none absolute right-2 top-0 z-30 h-12 w-12 object-contain animate-bounce-soft"
        />
      )}

      {/* Hộp gỗ mật ong bo tròn + Lỗ thoát âm hình trăng khuyết */}
      <div className="relative overflow-hidden rounded-[40px] border-4 border-amber-800/40 border-b-[10px] bg-gradient-to-b from-[#E7B57E] via-[#D99B5E] to-[#C27D3E] px-3 pb-10 pt-5 shadow-2xl sm:px-6">
        {/* Lỗ thoát âm hình trăng khuyết ở giữa dưới */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-5xl opacity-55 drop-shadow-inner">
          🌙
        </div>

        {/* Cầu ngựa đàn gỗ + thanh kim loại ngang ở phía trên */}
        <div className="relative z-10 mx-auto mb-0 h-5 w-[96%] rounded-full border-2 border-amber-900/40 bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 shadow-md">
          <div className="absolute inset-x-3 top-1/2 h-1 -translate-y-1/2 rounded-full bg-slate-200/90" />
        </div>

        {/* 15 thanh thép buông thẳng xuống từ cầu gỗ (dài nhất ở giữa, ngắn dần ra 2 bên) */}
        <div className="relative z-20 flex items-start justify-center gap-1 sm:gap-2">
          {NATURAL_NOTES_2_OCTAVES.map((n, idx) => {
            const isLit = Boolean(activeNotes[n.id]);
            const isFirefly = fireflyNoteId === n.id;
            const isDropTarget = rhythmDropNoteId === n.id;
            // Dáng chữ V Kalimba thật: dài nhất ở giữa (~176px), ngắn dần ra hai bên (~116px)
            const distFromCenter = Math.abs(idx - 7);
            const tineHeight = Math.round(176 - distFromCenter * 8.5);

            return (
              <button
                key={n.id}
                type="button"
                data-note-id={n.id}
                onPointerDown={() => {
                  setIsGlissando(true);
                  lastGlissNoteRef.current = n.id;
                  triggerNote(n.id);
                }}
                style={{ height: `${tineHeight}px` }}
                className={`relative flex flex-1 flex-col items-center justify-end transition-transform ${
                  isLit ? "animate-kalimba-vibrate brightness-110" : "hover:scale-[1.03]"
                }`}
              >
                <img
                  src="/images/stories/music/note-kalimba-tine.png"
                  alt={n.label}
                  draggable={false}
                  className={`h-full w-full object-fill select-none drop-shadow ${
                    isLit ? "drop-shadow-[0_0_10px_#FDE047]" : ""
                  }`}
                />
                <span className="pointer-events-none absolute bottom-2 text-[8px] font-extrabold text-slate-800 sm:text-[10px]">
                  {n.label}
                </span>

                {isFirefly && (
                  <img
                    src="/images/stories/music/prop-firefly.png"
                    alt="Đom đóm gợi ý"
                    draggable={false}
                    className="pointer-events-none absolute -bottom-4 left-1/2 z-30 h-8 w-8 -translate-x-1/2 object-contain animate-bounce-soft"
                  />
                )}

                {isDropTarget && (
                  <span
                    aria-hidden="true"
                    style={{
                      transform: `translateY(${(rhythmDropProgress - 1) * 50}px)`,
                    }}
                    className="pointer-events-none absolute -top-5 left-1/2 z-30 -translate-x-1/2 text-lg"
                  >
                    🌟
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
