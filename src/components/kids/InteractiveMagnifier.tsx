"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import type { AgeMode, ClueHotspot, EmotionStoryScene } from "@/data/emotionStories";

interface InteractiveMagnifierProps {
  scene: EmotionStoryScene;
  ageMode: AgeMode;
  isAfterPhase: boolean;
  foundHotspotIds: string[];
  activeClueText: string | null;
  onHotspotFound: (hotspot: ClueHotspot) => void;
}

/**
 * Minh họa SVG 3D-style thông minh (Fallback tự động khi ảnh 16:9 chưa được sinh về `public/images/stories/emotion/`).
 * Vẽ đúng nhân vật và đặt Ánh mắt/Lông mày + Khuôn miệng khớp với tọa độ Hotspot của từng tình huống.
 */
function EmotionComicSvgFallback({
  sceneId,
  isAfterPhase,
}: {
  sceneId: string;
  isAfterPhase: boolean;
}) {
  const isSad = sceneId.includes("sad");
  const isAngry = sceneId.includes("angry");
  const isScared = sceneId.includes("scared");
  const isHappy = sceneId.includes("happy");
  const isSurprised = sceneId.includes("surprised");

  // Màu nền trời/phòng dịu nhẹ theo từng cảnh
  const bgGradient = isAngry
    ? "from-[#FFF7ED] via-[#FEF3C7] to-[#E0F2FE]"
    : isScared
      ? isAfterPhase
        ? "from-[#FEF9C3] via-[#FFFBEB] to-[#E0F2FE]"
        : "from-[#E0E7FF] via-[#F1F5F9] to-[#DBEAFE]"
      : isHappy
        ? "from-[#DCFCE7] via-[#E0F2FE] to-[#FEF9C3]"
        : isSurprised
          ? "from-[#FEF3C7] via-[#FCE7F3] to-[#E0F2FE]"
          : "from-[#E0F2FE] via-[#F0FDF4] to-[#FEF3C7]";

  // Màu thân nhân vật chính
  const characterColor = isSad
    ? "#B45309"
    : isAngry
      ? "#10B981"
      : isScared
        ? "#FFFFFF"
        : isHappy
          ? "#FB923C"
          : "#C27D48";

  const strokeColor = isScared ? "#94A3B8" : "#78350F";

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b ${bgGradient}`}
    >
      <svg
        viewBox="0 0 800 450"
        className="h-full w-full select-none"
        role="img"
        aria-label={`Minh họa tình huống ${sceneId}`}
      >
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="30%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Bối cảnh nền công viên / phòng học */}
        <circle cx="400" cy="180" r="240" fill="url(#sunGlow)" />
        <path
          d="M0 330 Q220 295 450 325 T800 320 L800 450 L0 450 Z"
          fill={isAngry || isScared ? "#FDE68A" : "#BBF7D0"}
          opacity="0.7"
        />

        {/* Bối cảnh phụ đặc trưng từng tình huống */}
        {isSad && !isAfterPhase && (
          <g transform="translate(260, 345)">
            <ellipse cx="45" cy="24" rx="42" ry="12" fill="#FBCFE8" />
            <polygon points="10,0 50,18 32,26" fill="#F59E0B" />
            <circle cx="14" cy="14" r="14" fill="#F472B6" />
          </g>
        )}
        {isAngry && (
          <g transform="translate(490, 290)">
            <rect
              x="0"
              y="35"
              width="38"
              height="38"
              rx="6"
              fill="#38BDF8"
              transform={isAfterPhase ? "" : "rotate(-15 19 54)"}
            />
            <rect
              x="42"
              y={isAfterPhase ? "0" : "45"}
              width="36"
              height="36"
              rx="6"
              fill="#FBBF24"
              transform={isAfterPhase ? "" : "rotate(18 60 63)"}
            />
            {isAfterPhase && (
              <polygon points="40,0 60,-30 80,0" fill="#F472B6" />
            )}
          </g>
        )}
        {isHappy && (
          <g transform="translate(520, 175)">
            <rect x="0" y="15" width="120" height="90" rx="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="5" />
            <path d="M18 85 A 42 42 0 0 1 102 85" fill="none" stroke="#F472B6" strokeWidth="7" />
            <path d="M26 85 A 34 34 0 0 1 94 85" fill="none" stroke="#FBBF24" strokeWidth="7" />
            <path d="M34 85 A 26 26 0 0 1 86 85" fill="none" stroke="#34D399" strokeWidth="7" />
          </g>
        )}

        {/* Nhân vật trung tâm đặt khớp vùng xPercent ~ 42-46%, yPercent ~ 38-55% */}
        <g transform="translate(245, 78)">
          {/* Tai nhân vật */}
          {isScared ? (
            <>
              <ellipse
                cx="65"
                cy="35"
                rx="16"
                ry="44"
                transform={isAfterPhase ? "rotate(-8 65 35)" : "rotate(-28 65 35)"}
                fill="#FFFFFF"
                stroke={strokeColor}
                strokeWidth="3"
              />
              <ellipse
                cx="145"
                cy="35"
                rx="16"
                ry="44"
                transform={isAfterPhase ? "rotate(8 145 35)" : "rotate(28 145 35)"}
                fill="#FFFFFF"
                stroke={strokeColor}
                strokeWidth="3"
              />
            </>
          ) : (
            <>
              <circle cx="52" cy="65" r="24" fill={characterColor} />
              <circle cx="158" cy="65" r="24" fill={characterColor} />
            </>
          )}

          {/* Thân & Đầu tròn 3D */}
          <ellipse cx="105" cy="215" rx="68" ry="62" fill={characterColor} stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="105" cy="120" r="66" fill={characterColor} stroke={strokeColor} strokeWidth="2.5" />

          {/* Chụp tai êm cho Bạn Thỏ ở Khung B */}
          {isScared && isAfterPhase && (
            <>
              <path d="M35 110 A 70 70 0 0 1 175 110" fill="none" stroke="#2DD4BF" strokeWidth="8" />
              <circle cx="35" cy="118" r="16" fill="#2DD4BF" />
              <circle cx="175" cy="118" r="16" fill="#2DD4BF" />
            </>
          )}

          {/* Mũ thám tử cho Chú Cún ở Tình huống 5 */}
          {isSurprised && (
            <g>
              <ellipse cx="105" cy="58" rx="52" ry="12" fill="#D97706" />
              <path d="M62 58 C62 28, 148 28, 148 58 Z" fill="#FBBF24" />
            </g>
          )}

          {/* Vùng mõm sáng */}
          <ellipse cx="105" cy="144" rx="34" ry="25" fill="#FFFBEB" />

          {/* Lông mày & Đôi mắt (khớp yPercent ~ 38%) */}
          {isAfterPhase || isHappy ? (
            <>
              <path d="M66 95 Q76 86 86 95" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M124 95 Q134 86 144 95" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="62" cy="126" r="9" fill="#FDA4AF" opacity="0.7" />
              <circle cx="148" cy="126" r="9" fill="#FDA4AF" opacity="0.7" />
            </>
          ) : isSad ? (
            <>
              <path d="M62 88 L86 82" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
              <path d="M148 88 L124 82" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
              <circle cx="76" cy="105" r="8" fill="#1E293B" />
              <circle cx="134" cy="105" r="8" fill="#1E293B" />
              <ellipse cx="70" cy="116" rx="4" ry="7" fill="#38BDF8" />
              <ellipse cx="140" cy="116" rx="4" ry="7" fill="#38BDF8" />
            </>
          ) : isAngry ? (
            <>
              <path d="M60 80 L88 92" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
              <path d="M150 80 L122 92" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
              <circle cx="76" cy="106" r="8" fill="#1E293B" />
              <circle cx="134" cy="106" r="8" fill="#1E293B" />
              <circle cx="58" cy="124" r="11" fill="#FCA5A5" opacity="0.85" />
              <circle cx="152" cy="124" r="11" fill="#FCA5A5" opacity="0.85" />
            </>
          ) : isScared ? (
            <>
              <path d="M62 82 Q76 72 88 82" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
              <path d="M122 82 Q134 72 148 82" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
              <circle cx="76" cy="104" r="10" fill="#1E293B" />
              <circle cx="134" cy="104" r="10" fill="#1E293B" />
              <circle cx="78" cy="101" r="3" fill="#FFFFFF" />
              <circle cx="136" cy="101" r="3" fill="#FFFFFF" />
            </>
          ) : (
            <>
              <path d="M62 76 Q76 64 88 76" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
              <path d="M122 76 Q134 64 148 76" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
              <circle cx="76" cy="104" r="10" fill="#1E293B" />
              <circle cx="134" cy="104" r="10" fill="#1E293B" />
              <circle cx="79" cy="100" r="3.5" fill="#FFFFFF" />
              <circle cx="137" cy="100" r="3.5" fill="#FFFFFF" />
            </>
          )}

          {/* Mũi & Khuôn miệng (khớp yPercent ~ 52-55%) */}
          <ellipse cx="105" cy="134" rx="7" ry="5" fill="#451A03" />
          {isAfterPhase || isHappy ? (
            <path d="M88 148 Q105 166 122 148" fill="none" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
          ) : isSad ? (
            <path d="M90 158 Q105 144 120 158" fill="none" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
          ) : isAngry ? (
            <path d="M88 154 L122 154" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
          ) : isScared ? (
            <ellipse cx="105" cy="153" rx="9" ry="7" fill="#451A03" />
          ) : (
            <circle cx="105" cy="153" r="10" fill="#451A03" />
          )}

          {/* Vật phẩm đi kèm ở Khung B hoặc Gối ôm */}
          {isSad && isAfterPhase && (
            <g transform="translate(155, 165)">
              <polygon points="0,25 22,25 11,60" fill="#F59E0B" />
              <circle cx="11" cy="18" r="14" fill="#F472B6" />
            </g>
          )}
          {isScared && !isAfterPhase && (
            <rect x="65" y="180" width="80" height="58" rx="18" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="3" />
          )}
        </g>

        {/* Bạn Nhỏ đứng bên cạnh khích lệ */}
        <g transform="translate(565, 225)">
          <circle cx="48" cy="48" r="34" fill="#FDE68A" />
          <circle cx="38" cy="46" r="4" fill="#1E293B" />
          <circle cx="58" cy="46" r="4" fill="#1E293B" />
          <path d="M38 58 Q48 68 58 58" fill="none" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          <rect x="20" y="84" width="56" height="65" rx="20" fill="#FBBF24" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Khung Tranh Comic 16:9 + Hiệu ứng Ken Burns + Chiếc Kính Lúp 3D Kéo Thả mượt mà bằng Pointer Events.
 */
export function InteractiveMagnifier({
  scene,
  ageMode,
  isAfterPhase,
  foundHotspotIds,
  activeClueText,
  onHotspotFound,
}: InteractiveMagnifierProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [lensPos, setLensPos] = useState<{ x: number; y: number }>({
    x: 68,
    y: 46,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [beforeImgFailed, setBeforeImgFailed] = useState(false);
  const [afterImgFailed, setAfterImgFailed] = useState(false);

  // Đặt lại vị trí kính lúp và trạng thái ảnh mỗi khi sang tình huống mới
  useEffect(() => {
    setLensPos({ x: 70, y: 46 });
    setBeforeImgFailed(false);
    setAfterImgFailed(false);
  }, [scene.id]);

  const checkHotspotProximity = (xPct: number, yPct: number) => {
    if (isAfterPhase) return;
    for (const spot of scene.hotspots) {
      if (foundHotspotIds.includes(spot.id)) continue;
      const dist = Math.hypot(xPct - spot.xPercent, yPct - spot.yPercent);
      // Mở khóa Hotspot khi tâm kính lúp đi vào bán kính ~12%
      if (dist <= 12) {
        onHotspotFound(spot);
      }
    }
  };

  const updateLensFromPointer = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(12, Math.min(88, ((clientY - rect.top) / rect.height) * 100));
    setLensPos({ x: xPct, y: yPct });
    checkHotspotProximity(xPct, yPct);
  };

  const showFallbackSvg = isAfterPhase ? afterImgFailed : beforeImgFailed;

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        if (!isDragging || isAfterPhase) return;
        updateLensFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={() => setIsDragging(false)}
      onPointerCancel={() => setIsDragging(false)}
      style={{ touchAction: "none" }}
      className="relative aspect-video w-full overflow-hidden rounded-[28px] border-4 border-white bg-[#EAF7FF] shadow-[0_14px_30px_-10px_rgba(2,132,199,0.22),0_6px_0_0_#BAE6FD] select-none"
    >
      {/* Lớp ảnh Khung A (Before) + Ken Burns dịu */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          isAfterPhase ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        {!beforeImgFailed ? (
          <img
            src={scene.assets.beforeImage}
            alt={`${scene.title} - Trước khi hỗ trợ`}
            onError={() => setBeforeImgFailed(true)}
            className="animate-ken-burns h-full w-full object-cover"
          />
        ) : (
          <EmotionComicSvgFallback sceneId={scene.id} isAfterPhase={false} />
        )}
      </div>

      {/* Lớp ảnh Khung B (After) chuyển crossfade mượt khi hoàn thành Nhịp 3 */}
      <div
        className={`absolute inset-0 transition-all duration-700 ${
          isAfterPhase
            ? "scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        {!afterImgFailed ? (
          <img
            src={scene.assets.afterImage}
            alt={`${scene.title} - Vui vẻ sau khi được sẻ chia`}
            onError={() => setAfterImgFailed(true)}
            className="animate-ken-burns h-full w-full object-cover"
          />
        ) : (
          <EmotionComicSvgFallback sceneId={scene.id} isAfterPhase={true} />
        )}
      </div>

      {/* Huy hiệu số tình huống trên góc trái */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-white/92 px-3.5 py-1 text-xs font-extrabold text-sky-800 shadow-xs backdrop-blur-sm sm:text-sm">
        <span>🔍 Tình huống {scene.order}/5:</span>
        <span>{scene.title}</span>
      </div>

      {/* Thông báo Fallback SVG nhẹ nếu chưa sinh file ảnh JPG */}
      {showFallbackSvg && (
        <span className="pointer-events-none absolute top-3 right-3 z-20 rounded-full border border-white/80 bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
          Minh họa trực quan 3D
        </span>
      )}

      {/* CÁC ĐIỂM HOTSPOT PHÁT SÁNG (Ánh mắt/Lông mày & Khuôn miệng) */}
      {!isAfterPhase &&
        scene.hotspots.map((spot) => {
          const isFound = foundHotspotIds.includes(spot.id);
          return (
            <button
              key={spot.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLensPos({ x: spot.xPercent, y: spot.yPercent });
                onHotspotFound(spot);
              }}
              style={{
                left: `${spot.xPercent}%`,
                top: `${spot.yPercent}%`,
              }}
              aria-label={`Soi manh mối ${spot.label}`}
              className={`absolute z-20 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full transition-all duration-300 ${
                isFound
                  ? "h-12 w-12 border-3 border-emerald-400 bg-emerald-50/65 text-emerald-700 shadow-[0_0_0_6px_rgba(52,211,153,0.28)]"
                  : ageMode === "preschool"
                    ? "h-14 w-14 border-3 border-amber-300 bg-amber-100/55 text-amber-800 shadow-[0_0_0_6px_rgba(251,191,36,0.28)] hover:scale-110"
                    : "h-11 w-11 border-2 border-amber-300 bg-amber-100/45 text-amber-800 shadow-[0_0_0_4px_rgba(251,191,36,0.22)] hover:scale-110"
              }`}
            >
              {isFound ? (
                <Sparkles className="h-5 w-5 text-emerald-600" />
              ) : (
                <span className="h-3.5 w-3.5 animate-ping rounded-full bg-amber-400/80" />
              )}
            </button>
          );
        })}

      {/* CHIẾC KÍNH LÚP 3D DI ĐỘNG (Ẩn ở Khung B ăn mừng) */}
      {!isAfterPhase && (
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
            setIsDragging(true);
            updateLensFromPointer(e.clientX, e.clientY);
          }}
          style={{
            left: `${lensPos.x}%`,
            top: `${lensPos.y}%`,
            touchAction: "none",
          }}
          role="slider"
          aria-label="Kéo Kính lúp Thám tử để soi manh mối trên khuôn mặt nhân vật"
          aria-valuetext={`Đang soi tại ${Math.round(lensPos.x)}%, ${Math.round(lensPos.y)}%`}
          className={`absolute z-30 -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing ${
            isDragging ? "scale-105" : "animate-cloud-float"
          }`}
        >
          {/* Vòng kính lúp trong suốt phóng đại nhẹ */}
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-[6px] border-[#38BDF8] bg-sky-100/20 shadow-[0_8px_20px_rgba(2,132,199,0.35),inset_0_0_16px_rgba(255,255,255,0.65)] backdrop-brightness-105 sm:h-24 sm:w-24">
            <Search className="h-6 w-6 text-sky-600/60" />
            {/* Cán cầm kính lúp */}
            <div
              aria-hidden="true"
              className="absolute -right-4 -bottom-5 h-9 w-3.5 -rotate-45 rounded-full border-2 border-[#0369A1] bg-gradient-to-b from-[#FBBF24] to-[#D97706] shadow-sm"
            />
          </div>
          {!isDragging && foundHotspotIds.length === 0 && (
            <span className="pointer-events-none mt-2 block whitespace-nowrap rounded-full bg-slate-900/75 px-2.5 py-0.5 text-center text-[11px] font-bold text-white shadow-xs">
              {ageMode === "preschool"
                ? "Chạm vòng sáng hoặc kéo kính!"
                : "Kéo kính lúp vào vòng sáng"}
            </span>
          )}
        </div>
      )}

      {/* BONG BÓNG MANH MỐI KHI SOI TRÚNG */}
      {!isAfterPhase && activeClueText && (
        <div className="pointer-events-none absolute inset-x-4 bottom-3 z-30 flex justify-center">
          <div className="max-w-xl rounded-2xl border-2 border-emerald-300 bg-white/95 px-4 py-2 text-center text-sm font-extrabold text-emerald-900 shadow-md backdrop-blur-sm sm:text-base">
            🔎 Manh mối tìm thấy: “{activeClueText}”
          </div>
        </div>
      )}

      {/* HIỆU ỨNG TRÁI TIM & NGÔI SAO BAY LÊN KHI CHUYỂN SANG KHUNG B ĂN MỪNG */}
      {isAfterPhase && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          <span className="animate-comic-heart absolute bottom-8 left-[18%] text-3xl">
            💛
          </span>
          <span
            className="animate-comic-heart absolute bottom-6 left-[38%] text-3xl"
            style={{ animationDelay: "350ms" }}
          >
            ⭐
          </span>
          <span
            className="animate-comic-heart absolute bottom-10 left-[62%] text-3xl"
            style={{ animationDelay: "650ms" }}
          >
            💖
          </span>
          <span
            className="animate-comic-heart absolute bottom-6 left-[80%] text-3xl"
            style={{ animationDelay: "950ms" }}
          >
            ✨
          </span>
        </div>
      )}
    </div>
  );
}
