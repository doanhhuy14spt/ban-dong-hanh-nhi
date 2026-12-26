"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Droplets, Sparkles, Star, Volume2 } from "lucide-react";
import {
  playGentleSuccessNote,
  playWaterDropSound,
} from "@/lib/speech/sound-effects";
import { speakVietnamese, stopVietnameseSpeech } from "@/lib/speech/tts";
import {
  STORAGE_CHANGE_EVENT,
  ensureActiveChildForPlay,
  unlockGardenCollectible,
  waterGardenFlower,
} from "@/lib/storage";
import type { ChildProfile } from "@/types";

interface CollectibleItem {
  id: string;
  name: string;
  emoji: string;
  milestoneStars: number;
  storyText: string;
}

const GARDEN_COLLECTIBLES: CollectibleItem[] = [
  {
    id: "dino_brachio",
    name: "Khủng Long Lá Xanh Hiền Hòa",
    emoji: "🦕",
    milestoneStars: 5,
    storyText: "Bạn Khủng Long thích nhai lá non và lắng nghe bé kể chuyện!",
  },
  {
    id: "train_aurora",
    name: "Đoàn Tàu Sao Mai",
    emoji: "🚂",
    milestoneStars: 10,
    storyText: "Đoàn tàu lăn bánh êm ru đưa bé khám phá những nhà ga diệu kỳ.",
  },
  {
    id: "space_saturn",
    name: "Hành Tinh Vành Đai Ngọc",
    emoji: "🪐",
    milestoneStars: 15,
    storyText: "Ngôi sao nhỏ lấp lánh dịu dàng giữa bầu trời đêm bình yên.",
  },
  {
    id: "cat_cloud",
    name: "Bạn Mèo Bông Mây Trắng",
    emoji: "🐱",
    milestoneStars: 20,
    storyText: "Chú mèo bông mềm mại luôn cuộn tròn sưởi ấm bên cạnh bé.",
  },
  {
    id: "music_chime",
    name: "Đàn Chuông Gió Ban Mai",
    emoji: "🎐",
    milestoneStars: 25,
    storyText: "Ngân vang những thanh âm trong trẻo như giọt sương buổi sớm.",
  },
];

const VIETNAMESE_FLOWERS = [
  { id: 1, bloomEmoji: "🪷", name: "Hoa Sen Hồng Bình Yên" },
  { id: 2, bloomEmoji: "🌼", name: "Hoa Mai Vàng Ấm Áp" },
  { id: 3, bloomEmoji: "🌸", name: "Hoa Đào Xuân Dịu Dàng" },
  { id: 4, bloomEmoji: "🌻", name: "Hoa Hướng Dương Nắng Sớm" },
  { id: 5, bloomEmoji: "💮", name: "Hoa Cúc Trắng Tinh Khôi" },
  { id: 6, bloomEmoji: "🌺", name: "Hoa Đồng Tiền Tươi Vui" },
];

const STAGE_LABELS: Record<number, string> = {
  0: "Hạt mầm trong đất",
  1: "Mầm non nảy lộc",
  2: "Nụ hoa chúm chím",
  3: "Đóa hoa nở rộ!",
};

export default function StarGardenPage() {
  const [child, setChild] = useState<ChildProfile | null>(null);
  const [gardenMessage, setGardenMessage] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState(false);

  useEffect(() => {
    const sync = () => setChild(ensureActiveChildForPlay());
    sync();
    window.addEventListener(STORAGE_CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener(STORAGE_CHANGE_EVENT, sync);
      stopVietnameseSpeech();
    };
  }, []);

  if (!child) {
    return (
      <div className="rounded-3xl bg-kid-card p-8 text-center text-lg">
        Đang mở cổng Khu Vườn Sao Ánh Sáng...
      </div>
    );
  }

  const unlockedIds = child.unlockedRewards ?? [];
  const flowerStages = child.flowerStages ?? {};

  const getPotStage = (potId: number, idx: number): number => {
    if (typeof flowerStages[potId] === "number") {
      return flowerStages[potId];
    }
    return idx < (child.wateredFlowers ?? 0) ? 3 : 0;
  };

  const bloomedTotal = VIETNAMESE_FLOWERS.filter(
    (f, idx) => getPotStage(f.id, idx) >= 3
  ).length;

  const handleWaterPlant = (potId: number, idx: number, flowerName: string) => {
    playWaterDropSound();
    const prevStage = getPotStage(potId, idx);
    const updated = waterGardenFlower(child.id, potId);
    if (updated) {
      setChild(updated);
      const nextStage = Math.min(3, prevStage + 1);
      const msg =
        nextStage === 1
          ? `Giọt sương mát lành giúp chậu ${flowerName} nhú mầm xanh non rồi kìa!`
          : nextStage === 2
            ? `Chậu ${flowerName} đã kết nụ hoa chúm chím! Bé tưới thêm một lần nữa để hoa bung nở nhé!`
            : `Tuyệt quá! ${flowerName} đã nở rộ tỏa hương ấm áp cùng ${updated.nickname}!`;
      setGardenMessage(msg);
      speakVietnamese(msg);
    }
  };

  const handleUnlockCollectible = (item: CollectibleItem) => {
    if (child.lightStars < item.milestoneStars) {
      const msg = `Bé hãy chơi thêm các trò chơi để tích lũy đủ mốc ${item.milestoneStars} Sao Ánh Sáng và đón ${item.name} về vườn nhé! Sao của bé luôn được giữ nguyên không bao giờ bị trừ đâu!`;
      setGardenMessage(msg);
      speakVietnamese(msg);
      return;
    }

    playGentleSuccessNote();
    const updated = unlockGardenCollectible(child.id, item.id);
    if (updated) {
      setChild(updated);
      const msg = `Chúc mừng ${updated.nickname}! ${item.name} đã chính thức trở thành người bạn thân trong khu vườn của con!`;
      setGardenMessage(msg);
      speakVietnamese(msg);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/kids"
          onClick={() => stopVietnameseSpeech()}
          className="inline-flex min-h-14 items-center gap-2 rounded-2xl border-2 border-[#BAE6FD] bg-white px-5 py-2.5 text-lg font-bold text-slate-ink hover:bg-[#E0F2FE]/50"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Bản đồ Khu Vườn Tinh Tú</span>
        </Link>

        <div className="inline-flex items-center gap-3 rounded-3xl border-2 border-star-amber bg-[#FEF3C7] px-6 py-3 text-[#78350F] shadow-2xs">
          <Star className="h-7 w-7 fill-star-amber text-star-amber" />
          <span className="text-xl font-bold">
            {child.lightStars} Sao Ánh Sáng tích lũy
          </span>
        </div>
      </div>

      {/* Tranh màu nước Khu Vườn Tinh Tú & thông điệp khích lệ */}
      <section className="overflow-hidden rounded-3xl border-2 border-[#FDE68A] bg-kid-card p-6 shadow-xs sm:p-8">
        {!bannerError && (
          <div className="mb-5 overflow-hidden rounded-2xl border border-[#FDE68A]">
            <img
              src="/illustrations/scenes/vuon-tinh-tu.jpg"
              alt="Tranh màu nước Khu Vườn Sao Ánh Sáng với hoa sen, hoa mai, hoa đào và các bạn nhỏ"
              onError={() => setBannerError(true)}
              className="max-h-60 w-full object-cover"
            />
          </div>
        )}

        <h1 className="text-2xl font-bold text-slate-ink sm:text-3xl">
          Khu Vườn Sao Ánh Sáng Của {child.nickname}
        </h1>
        <p className="mt-2 text-lg leading-relaxed text-[#475569]">
          Mỗi ngôi sao con nhận được đều tỏa sáng mãi mãi ở đây — khu vườn không
          bao giờ trừ sao hay tính thắng thua! Con hãy chạm tưới sương qua 3
          chặng để 6 loài hoa Việt Nam bung nở rực rỡ nhé.
        </p>

        {gardenMessage && (
          <div
            role="status"
            className="mt-4 rounded-2xl border-2 border-calm-teal bg-[#F0FDFA] p-4 text-lg font-semibold text-[#115E59]"
          >
            🌟 {gardenMessage}
          </div>
        )}
      </section>

      {/* Khu vực 1: 6 Loài Hoa Việt Nam Sinh Trưởng Qua 3 Giai Đoạn */}
      <section className="space-y-4 rounded-3xl border-2 border-[#99F6E4] bg-white p-6 shadow-2xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-ink sm:text-2xl">
            1. Luống Hoa Quê Hương (Đã nở rộ {bloomedTotal} / 6 loài hoa)
          </h2>
          <span className="text-base font-medium text-calm-teal">
            Chạm tưới nước 3 lần để hạt mầm lớn thành đóa hoa!
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VIETNAMESE_FLOWERS.map((pot, idx) => {
            const stage = getPotStage(pot.id, idx);
            const stageEmoji =
              stage === 0
                ? "🪴"
                : stage === 1
                  ? "🌱"
                  : stage === 2
                    ? "🌿"
                    : pot.bloomEmoji;

            return (
              <button
                key={pot.id}
                type="button"
                onClick={() => handleWaterPlant(pot.id, idx, pot.name)}
                className={`flex min-h-40 flex-col items-center justify-between gap-2 rounded-3xl border-2 p-5 text-center transition-all ${
                  stage >= 3
                    ? "border-calm-teal bg-[#F0FDFA]"
                    : "border-[#BAE6FD] bg-[#FFFDF9] hover:border-kid-primary"
                }`}
              >
                <span className="text-5xl" role="img" aria-label={pot.name}>
                  {stageEmoji}
                </span>

                <div>
                  <span className="block text-base font-bold text-slate-ink">
                    {pot.name}
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-[#475569]">
                    {STAGE_LABELS[stage]}
                  </span>
                </div>

                {/* Thanh tiến độ sinh trưởng 3 giọt sương */}
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={`h-2.5 w-7 rounded-full ${
                        stage >= step ? "bg-calm-teal" : "bg-[#E2E8F0]"
                      }`}
                    />
                  ))}
                </div>

                <span className="inline-flex items-center gap-1 text-sm font-bold text-kid-primary">
                  <Droplets className="h-4 w-4" />
                  <span>
                    {stage >= 3 ? "Tưới sương mát thêm" : "Chạm tưới giọt sương"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Khu vực 2: Bộ sưu tập Bạn Đồng Hành */}
      <section className="space-y-4 rounded-3xl border-2 border-[#BAE6FD] bg-kid-card p-6 shadow-2xs sm:p-7">
        <div className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-star-amber" />
          <h2 className="text-xl font-bold text-slate-ink sm:text-2xl">
            2. Bộ Sưu Tập Bạn Đồng Hành Diệu Kỳ
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {GARDEN_COLLECTIBLES.map((item) => {
            const isUnlocked =
              unlockedIds.includes(item.id) ||
              child.lightStars >= item.milestoneStars;
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-3xl border-2 p-5 ${
                  isUnlocked
                    ? "border-star-amber bg-[#FFFBEB]"
                    : "border-[#E2E8F0] bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-5xl ${isUnlocked ? "" : "opacity-45"}`}
                      role="img"
                      aria-label={item.name}
                    >
                      {item.emoji}
                    </span>
                    <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-sm font-bold text-[#92400E]">
                      Mốc {item.milestoneStars} Sao
                    </span>
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-2">
                    <h3 className="text-xl font-bold text-slate-ink">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        speakVietnamese(`${item.name}. ${item.storyText}`, {
                          userInitiated: true,
                        })
                      }
                      aria-label={`Nghe giới thiệu ${item.name}`}
                      className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-base leading-relaxed text-[#475569]">
                    {item.storyText}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleUnlockCollectible(item)}
                  className={`mt-5 min-h-14 w-full rounded-2xl px-4 py-3 text-base font-bold transition-colors ${
                    unlockedIds.includes(item.id)
                      ? "bg-calm-teal text-white"
                      : child.lightStars >= item.milestoneStars
                        ? "bg-kid-primary text-white hover:bg-[#0369A1]"
                        : "border-2 border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]"
                  }`}
                >
                  {unlockedIds.includes(item.id)
                    ? "✨ Đã ở trong Khu vườn của Bé"
                    : child.lightStars >= item.milestoneStars
                      ? "Đón Bạn Nhỏ vào vườn ngay!"
                      : `Cần đạt mốc ${item.milestoneStars} Sao (Hiện có ${child.lightStars})`}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
