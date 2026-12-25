"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { playSoftWoodTap } from "@/lib/speech/sound-effects";
import { speakVietnamese } from "@/lib/speech/tts";
import type { IllustrationSceneKey } from "@/types";

interface InteractiveFacePortraitProps {
  expressionKey: IllustrationSceneKey;
  emotionHint: string;
  autoHighlightCue?: boolean;
}

interface ExpressionDetail {
  characterName: string;
  browCueLabel: string;
  mouthOrHandCueLabel: string;
}

const EXPRESSION_DETAILS: Record<string, ExpressionDetail> = {
  ice_cream_drop: {
    characterName: "Bạn Lan ở sân trường",
    browCueLabel: "Đôi mắt rơm rớm nước, đầu lông mày nhíu nhẹ",
    mouthOrHandCueLabel: "Khóe miệng hướng xuống vì tiếc cây kem rơi",
  },
  nervous_speech: {
    characterName: "Bạn Minh trước giờ kể chuyện",
    browCueLabel: "Đôi lông mày hơi nhíu lại hồi hộp",
    mouthOrHandCueLabel: "Hai bàn tay ôm thật chặt chiếc cặp sách",
  },
  happy_painting: {
    characterName: "Bạn An trong giờ Mỹ thuật",
    browCueLabel: "Đôi mắt cong lên lấp lánh niềm vui",
    mouthOrHandCueLabel: "Khuôn miệng cười tươi khoe tranh khủng long",
  },
  loud_drum: {
    characterName: "Bạn Khoa khi nghe loa lớn",
    browCueLabel: "Đôi mắt nheo lại vì âm thanh hơi chói",
    mouthOrHandCueLabel: "Hai bàn tay áp nhẹ che hai bên tai",
  },
  broken_crayon: {
    characterName: "Bạn Hà ở lối đi lớp học",
    browCueLabel: "Ánh mắt bối rối, chân thành biết lỗi",
    mouthOrHandCueLabel: "Đôi tay vội cúi xuống nhặt hộp bút màu giúp bạn",
  },
  friendly_joke: {
    characterName: "Bạn thân cùng tổ",
    browCueLabel: "Đôi mắt cười hiền hòa, trìu mến",
    mouthOrHandCueLabel: "Nụ cười tươi thân thiện (đang khen vui, không chê bai)",
  },
  team_project: {
    characterName: "Bạn Mai trong nhóm báo tường",
    browCueLabel: "Ánh mắt chăm chú nhìn bạn để lắng nghe",
    mouthOrHandCueLabel: "Nụ cười nhẹ sẵn sàng cùng bàn bạc kết hợp ý tưởng",
  },
};

export function InteractiveFacePortrait({
  expressionKey,
  emotionHint,
  autoHighlightCue = false,
}: InteractiveFacePortraitProps) {
  const [magnifierOn, setMagnifierOn] = useState(false);

  useEffect(() => {
    setMagnifierOn(autoHighlightCue);
  }, [expressionKey, autoHighlightCue]);

  const detail =
    EXPRESSION_DETAILS[expressionKey] ?? EXPRESSION_DETAILS.happy_painting;

  const handleToggleMagnifier = () => {
    const next = !magnifierOn;
    setMagnifierOn(next);
    playSoftWoodTap();
    if (next) {
      speakVietnamese(
        `Kính lúp gợi ý quan sát: ${detail.browCueLabel}. ${detail.mouthOrHandCueLabel}.`,
        { force: true }
      );
    }
  };

  return (
    <div className="rounded-3xl border-2 border-[#BAE6FD] bg-gradient-to-b from-[#F0F9FF] to-[#FFFDF9] p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full bg-white px-4 py-1.5 text-base font-bold text-kid-primary shadow-2xs">
          Gương mặt quan sát: {detail.characterName}
        </span>

        <button
          type="button"
          onClick={handleToggleMagnifier}
          aria-pressed={magnifierOn}
          className={`inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 px-4 py-2 text-base font-bold transition-colors ${
            magnifierOn
              ? "border-calm-teal bg-[#CCFBF1] text-[#115E59]"
              : "border-kid-primary bg-white text-kid-primary hover:bg-[#E0F2FE]"
          }`}
        >
          <Search className="h-5 w-5 shrink-0" />
          <span>
            {magnifierOn
              ? "Đang bật Kính Lúp Soi Nét Mặt"
              : "Bật Kính Lúp Thám Tử Soi Gợi Ý"}
          </span>
        </button>
      </div>

      {/* Khung minh họa Vector khuôn mặt học sinh Việt Nam sắc nét */}
      <div className="mt-4 flex flex-col items-center justify-center lg:flex-row lg:gap-8">
        <svg
          viewBox="0 0 320 260"
          role="img"
          aria-label={`Minh họa nét mặt ${detail.characterName}: ${emotionHint}`}
          className="h-56 w-auto max-w-full select-none sm:h-64"
        >
          {/* Phông tròn dịu mắt phía sau */}
          <circle cx="160" cy="130" r="112" fill="#E0F2FE" opacity="0.65" />

          {/* Sóng âm thanh nhẹ ở góc khi quá tải tiếng loa */}
          {expressionKey === "loud_drum" && (
            <g stroke="#6366F1" strokeWidth="3" fill="none" opacity="0.55">
              <path d="M36 68 Q48 88 36 108" strokeLinecap="round" />
              <path d="M26 58 Q44 88 26 118" strokeLinecap="round" />
              <path d="M284 68 Q272 88 284 108" strokeLinecap="round" />
              <path d="M294 58 Q276 88 294 118" strokeLinecap="round" />
            </g>
          )}

          {/* Áo đồng phục học sinh tiểu học Việt Nam (cổ trắng viền xanh dịu + khăn/nơ gọn gàng) */}
          <path
            d="M92 238 C95 198 122 186 160 186 C198 186 225 198 228 238 Z"
            fill="#FFFFFF"
            stroke="#0284C7"
            strokeWidth="3"
          />
          <path
            d="M138 188 L160 212 L182 188"
            fill="none"
            stroke="#0D9488"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Mái tóc đen mềm mại của trẻ em Việt Nam */}
          <path
            d="M88 122 C86 68 118 40 160 40 C202 40 234 68 232 122 C222 86 198 74 160 74 C122 74 98 86 88 122 Z"
            fill="#1E293B"
          />

          {/* Hai tai (ẩn sau bàn tay nếu đang che tai) */}
          <circle cx="94" cy="130" r="12" fill="#FDE6C4" stroke="#E2B98B" strokeWidth="2" />
          <circle cx="226" cy="130" r="12" fill="#FDE6C4" stroke="#E2B98B" strokeWidth="2" />

          {/* Khuôn mặt tròn bầu bĩnh */}
          <circle
            cx="160"
            cy="128"
            r="64"
            fill="#FDE6C4"
            stroke="#E2B98B"
            strokeWidth="2.5"
          />

          {/* Tóc mái nhẹ trên trán */}
          <path
            d="M98 106 C112 72 142 64 164 66 C188 68 208 78 222 106 C202 90 184 86 160 88 C136 86 116 92 98 106 Z"
            fill="#1E293B"
          />

          {/* Đôi má hồng pastel ấm áp */}
          <ellipse cx="122" cy="145" rx="11" ry="6.5" fill="#FBCFE8" opacity="0.7" />
          <ellipse cx="198" cy="145" rx="11" ry="6.5" fill="#FBCFE8" opacity="0.7" />

          {/* ================= BIỂU CẢM ĐÔI LÔNG MÀY & ÁNH MẮT ================= */}
          {expressionKey === "ice_cream_drop" && (
            <g>
              {/* Lông mày hướng lên ở giữa biểu thị nét buồn */}
              <path d="M122 110 Q135 103 145 100" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M198 110 Q185 103 175 100" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              {/* Đôi mắt buồn + giọt nước mắt nhỏ */}
              <circle cx="135" cy="124" r="6.5" fill="#1E293B" />
              <circle cx="133" cy="122" r="2.2" fill="#FFFFFF" />
              <circle cx="185" cy="124" r="6.5" fill="#1E293B" />
              <circle cx="183" cy="122" r="2.2" fill="#FFFFFF" />
              <path d="M192 134 C196 141 196 146 192 148 C188 146 188 141 192 134 Z" fill="#38BDF8" />
              {/* Khóe miệng hướng xuống */}
              <path d="M142 164 Q160 151 178 164" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Cây kem nhỏ bị rơi ở góc */}
              <polygon points="256,216 268,188 280,216" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
              <circle cx="264" cy="222" r="10" fill="#FBCFE8" stroke="#0284C7" strokeWidth="1.5" />
            </g>
          )}

          {expressionKey === "nervous_speech" && (
            <g>
              {/* Lông mày hơi nhíu nhẹ hồi hộp */}
              <path d="M120 107 Q134 102 146 108" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M200 107 Q186 102 174 108" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              {/* Ánh mắt mở tròn hồi hộp */}
              <circle cx="135" cy="124" r="7" fill="#1E293B" />
              <circle cx="137" cy="122" r="2.4" fill="#FFFFFF" />
              <circle cx="185" cy="124" r="7" fill="#1E293B" />
              <circle cx="187" cy="122" r="2.4" fill="#FFFFFF" />
              {/* Miệng mím gợn nhẹ */}
              <path d="M144 158 Q152 154 160 158 Q168 162 176 158" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              {/* Chiếc cặp sách xanh ôm trước ngực + hai bàn tay nắm chặt */}
              <rect x="122" y="192" width="76" height="46" rx="12" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
              <circle cx="126" cy="214" r="11" fill="#FDE6C4" stroke="#E2B98B" strokeWidth="2.5" />
              <circle cx="194" cy="214" r="11" fill="#FDE6C4" stroke="#E2B98B" strokeWidth="2.5" />
            </g>
          )}

          {(expressionKey === "happy_painting" || expressionKey === "friendly_joke") && (
            <g>
              {/* Lông mày cao thư thái */}
              <path d="M121 104 Q135 96 147 104" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M199 104 Q185 96 173 104" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              {/* Đôi mắt cười cong vầng trăng khuyết */}
              <path d="M124 126 Q135 114 146 126" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M174 126 Q185 114 196 126" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Nụ cười rộng tươi tắn */}
              <path d="M138 152 Q160 174 182 152 Z" fill="#FFFDF9" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
              {/* Trang giấy vẽ khủng long xanh ở góc nếu là happy_painting */}
              {expressionKey === "happy_painting" && (
                <g transform="translate(226, 172)">
                  <rect x="0" y="0" width="60" height="54" rx="8" fill="#FFFDF9" stroke="#0D9488" strokeWidth="2.5" />
                  <path d="M14 40 C14 26 24 22 34 22 C40 22 44 14 48 14 C52 14 54 18 50 22 V40 Z" fill="#5EEAD4" stroke="#0D9488" strokeWidth="2" />
                </g>
              )}
            </g>
          )}

          {expressionKey === "loud_drum" && (
            <g>
              {/* Lông mày nhíu lại */}
              <path d="M122 108 L146 113" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M198 108 L174 113" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
              {/* Đôi mắt nheo nhắm nhẹ `> <` */}
              <path d="M125 120 L143 126 L125 132" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M195 120 L177 126 L195 132" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              {/* Khuôn miệng hơi căng */}
              <path d="M145 160 Q160 153 175 160" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              {/* Hai bàn tay áp lên che hai bên tai */}
              <ellipse cx="92" cy="130" rx="14" ry="22" fill="#FDE6C4" stroke="#D97706" strokeWidth="2.5" />
              <ellipse cx="228" cy="130" rx="14" ry="22" fill="#FDE6C4" stroke="#D97706" strokeWidth="2.5" />
            </g>
          )}

          {expressionKey === "broken_crayon" && (
            <g>
              {/* Lông mày bối rối hối lỗi */}
              <path d="M122 110 Q134 102 146 103" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M198 110 Q186 102 174 103" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <circle cx="136" cy="124" r="6.5" fill="#1E293B" />
              <circle cx="134" cy="122" r="2.2" fill="#FFFFFF" />
              <circle cx="184" cy="124" r="6.5" fill="#1E293B" />
              <circle cx="182" cy="122" r="2.2" fill="#FFFFFF" />
              {/* Miệng tròn nhỏ đang nói lời xin lỗi */}
              <ellipse cx="160" cy="158" rx="8" ry="6" fill="#FFFDF9" stroke="#1E293B" strokeWidth="3.5" />
              {/* Bút sáp màu ở góc để hai bạn cùng nhặt */}
              <rect x="234" y="210" width="38" height="10" rx="4" fill="#38BDF8" transform="rotate(-14 234 210)" />
              <rect x="242" y="224" width="38" height="10" rx="4" fill="#F59E0B" transform="rotate(8 242 224)" />
            </g>
          )}

          {expressionKey === "team_project" && (
            <g>
              {/* Lông mày điềm tĩnh lắng nghe */}
              <path d="M122 105 Q135 100 147 105" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M198 105 Q185 100 173 105" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <circle cx="137" cy="124" r="6.5" fill="#1E293B" />
              <circle cx="139" cy="122" r="2.2" fill="#FFFFFF" />
              <circle cx="187" cy="124" r="6.5" fill="#1E293B" />
              <circle cx="189" cy="122" r="2.2" fill="#FFFFFF" />
              {/* Nụ cười hiền hòa hợp tác */}
              <path d="M142 155 Q160 168 178 155" stroke="#1E293B" strokeWidth="3.8" strokeLinecap="round" fill="none" />
            </g>
          )}

          {/* VÒNG KÍNH LÚP XANH NGỌC HƯỚNG DẪN ĐIỂM NHÌN KHUÔN MẶT CHO TRẺ */}
          {magnifierOn && (
            <g>
              {/* Vòng 1: Vùng Đôi lông mày & Ánh mắt */}
              <rect
                x="108"
                y="92"
                width="104"
                height="46"
                rx="20"
                fill="rgba(13, 148, 136, 0.08)"
                stroke="#0D9488"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <circle cx="108" cy="115" r="11" fill="#0D9488" />
              <text x="108" y="119" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
                1
              </text>

              {/* Vòng 2: Vùng Khóe miệng / Đôi bàn tay */}
              <rect
                x={expressionKey === "loud_drum" ? "72" : "126"}
                y={expressionKey === "nervous_speech" ? "148" : expressionKey === "loud_drum" ? "106" : "144"}
                width={expressionKey === "loud_drum" ? "176" : "68"}
                height={expressionKey === "nervous_speech" ? "86" : "34"}
                rx="16"
                fill="rgba(2, 132, 199, 0.08)"
                stroke="#0284C7"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <circle
                cx={expressionKey === "loud_drum" ? "72" : "194"}
                cy={expressionKey === "loud_drum" ? "144" : "161"}
                r="11"
                fill="#0284C7"
              />
              <text
                x={expressionKey === "loud_drum" ? "72" : "194"}
                y={expressionKey === "loud_drum" ? "148" : "165"}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="12"
                fontWeight="700"
              >
                2
              </text>
            </g>
          )}
        </svg>

        {/* Thẻ giải thích chi tiết điểm nhìn bằng tiếng Việt rõ dấu */}
        <div className="mt-4 w-full max-w-sm space-y-3 lg:mt-0">
          <div
            className={`rounded-2xl border-2 p-3.5 transition-colors ${
              magnifierOn
                ? "border-calm-teal bg-[#F0FDFA]"
                : "border-[#E2E8F0] bg-white/90"
            }`}
          >
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0F766E]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-calm-teal text-xs text-white">
                1
              </span>
              <span>Quan sát Ánh mắt & Đôi lông mày</span>
            </span>
            <p className="mt-1 text-base font-medium text-slate-ink">
              {detail.browCueLabel}
            </p>
          </div>

          <div
            className={`rounded-2xl border-2 p-3.5 transition-colors ${
              magnifierOn
                ? "border-kid-primary bg-[#E0F2FE]/60"
                : "border-[#E2E8F0] bg-white/90"
            }`}
          >
            <span className="inline-flex items-center gap-2 text-sm font-bold text-kid-primary">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-kid-primary text-xs text-white">
                2
              </span>
              <span>Quan sát Khóe miệng & Đôi bàn tay</span>
            </span>
            <p className="mt-1 text-base font-medium text-slate-ink">
              {detail.mouthOrHandCueLabel}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
