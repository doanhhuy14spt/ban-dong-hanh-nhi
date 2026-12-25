"use client";

import { useState } from "react";

/**
 * Hiển thị Mascot Chú Cún Thám Tử vẫy tay chào ở cột trái Hero Hub.
 * Ưu tiên tải từ `/images/kids/mascot-hero.png`; tự động chuyển sang bản vẽ SVG 3D clay dễ thương nếu chưa có file ảnh.
 */
export function MascotHeroAvatar() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-[28px] border-4 border-white bg-gradient-to-b from-[#E0F2FE] via-[#F8FAFC] to-[#FEF3C7] shadow-[0_8px_20px_-6px_rgba(2,132,199,0.22),0_4px_0_0_#BAE6FD] sm:h-32 sm:w-32">
      {!imgFailed ? (
        <img
          src="/images/kids/mascot-hero.png"
          alt="Bạn Cún Thám Tử vẫy tay chào bé"
          onError={() => setImgFailed(true)}
          className="h-full w-full rounded-[24px] object-cover select-none"
        />
      ) : (
        /* Bản vẽ SVG 3D-style Chú Cún Thám Tử vẫy tay (Fallback đẹp mắt tức thì) */
        <svg
          viewBox="0 0 140 140"
          className="h-24 w-24 sm:h-28 sm:w-28"
          role="img"
          aria-label="Minh họa Bạn Cún Thám Tử vẫy tay chào"
        >
          <defs>
            <radialGradient id="pupFace" cx="50%" cy="42%" r="55%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#FDE68A" />
            </radialGradient>
            <linearGradient id="pupBrown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            <linearGradient id="detectiveCap" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>

          {/* Đôi tai cụp nâu ấm */}
          <ellipse
            cx="34"
            cy="68"
            rx="15"
            ry="26"
            transform="rotate(16 34 68)"
            fill="url(#pupBrown)"
          />
          <ellipse
            cx="106"
            cy="68"
            rx="15"
            ry="26"
            transform="rotate(-16 106 68)"
            fill="url(#pupBrown)"
          />

          {/* Thân áo thám tử nhỏ & bàn chân vẫy chào */}
          <rect
            x="45"
            y="96"
            width="50"
            height="32"
            rx="16"
            fill="#38BDF8"
          />
          <circle cx="112" cy="96" r="11" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.5" />
          <circle cx="112" cy="91" r="2.5" fill="#D97706" />
          <circle cx="117" cy="95" r="2.5" fill="#D97706" />

          {/* Khuôn mặt cún bầu bĩnh */}
          <circle cx="70" cy="68" r="35" fill="url(#pupFace)" />
          <ellipse cx="53" cy="63" rx="13" ry="15" fill="#92400E" opacity="0.22" />

          {/* Đôi mắt to tròn lấp lánh */}
          <circle cx="55" cy="66" r="6.2" fill="#1E293B" />
          <circle cx="85" cy="66" r="6.2" fill="#1E293B" />
          <circle cx="57" cy="64" r="2.2" fill="#FFFFFF" />
          <circle cx="87" cy="64" r="2.2" fill="#FFFFFF" />

          {/* Đôi má hồng dịu */}
          <ellipse cx="44" cy="75" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="96" cy="75" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.65" />

          {/* Chiếc mũi tròn & nụ cười ấm áp */}
          <ellipse cx="70" cy="74" rx="5.5" ry="4" fill="#451A03" />
          <path
            d="M 61 81 Q 70 89 79 81"
            fill="none"
            stroke="#451A03"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Chiếc mũ thám tử xinh xắn */}
          <ellipse cx="70" cy="36" rx="34" ry="8" fill="#B45309" />
          <path
            d="M 42 36 C 42 17, 98 17, 98 36 Z"
            fill="url(#detectiveCap)"
          />
          <circle cx="70" cy="18" r="4.5" fill="#92400E" />
        </svg>
      )}

      {/* Huy hiệu kính lúp nhỏ ở góc chân dung */}
      <span
        aria-hidden="true"
        className="animate-cloud-float absolute -right-2 -bottom-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#FEF3C7] text-lg shadow-xs"
      >
        🐾
      </span>
    </div>
  );
}

/**
 * Hiển thị Huy hiệu Ngôi Sao Vàng 3D phồng tròn trong Khay Sao Ấm Áp.
 * Ưu tiên đọc từ `/images/kids/star-badge.png` kèm SVG ngôi sao 3D mỉm cười làm fallback.
 */
export function StarBadgeArtwork() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="animate-star-soft relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-gradient-to-b from-[#FEF9C3] to-[#FDE68A] shadow-xs">
      {!imgFailed ? (
        <img
          src="/images/kids/star-badge.png"
          alt="Huy hiệu Sao Ánh Sáng 3D"
          onError={() => setImgFailed(true)}
          className="h-12 w-12 rounded-xl object-cover select-none"
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="h-11 w-11"
          role="img"
          aria-label="Huy hiệu Ngôi Sao Vàng 3D"
        >
          <defs>
            <linearGradient id="puffyStar" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="55%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path
            d="M32 5l7.9 15.9 17.6 2.6-12.7 12.4 3 17.5L32 45.1 16.2 53.4l3-17.5L6.5 23.5l17.6-2.6L32 5z"
            fill="url(#puffyStar)"
            stroke="#B45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="30" r="2.2" fill="#78350F" />
          <circle cx="38" cy="30" r="2.2" fill="#78350F" />
          <path
            d="M27.5 36.5Q32 40.5 36.5 36.5"
            fill="none"
            stroke="#78350F"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
