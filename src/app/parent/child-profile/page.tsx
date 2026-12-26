"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  KeyRound,
  PlusCircle,
  Save,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import { saveNewParentPinEverywhere } from "@/lib/auth/parent-pin-gate";
import {
  STORAGE_CHANGE_EVENT,
  createUuid,
  getActiveChild,
  getParentSettings,
  seedSampleMinhAnProfile,
  updateParentSettings,
  upsertChildProfile,
} from "@/lib/storage";
import type { AgeGroup, SensoryFlags, SpecialInterest } from "@/types";

const AGE_GROUPS: Array<{ value: AgeGroup; label: string; desc: string }> = [
  {
    value: "5-6",
    label: "5 – 6 tuổi",
    desc: "Mầm non lớn & Lớp 1 (Ưu tiên tranh lớn, tự động đọc câu ngắn)",
  },
  {
    value: "7-8",
    label: "7 – 8 tuổi",
    desc: "Lớp 2 & Lớp 3 (Tình huống lớp học, giờ ra chơi, gia đình)",
  },
  {
    value: "9-10",
    label: "9 – 10 tuổi",
    desc: "Lớp 4 & Lớp 5 (Hiểu câu nói đùa thân thiện, làm việc nhóm)",
  },
];

const SENSORY_FLAG_LABELS: Array<{
  key: keyof Omit<SensoryFlags, "notes">;
  label: string;
  example: string;
}> = [
  {
    key: "auditory",
    label: "Nhạy cảm âm thanh lớn",
    example: "Tiếng trống trường, máy sấy tóc, loa phóng thanh, giờ ra chơi ồn",
  },
  {
    key: "tactile",
    label: "Nhạy cảm xúc giác & quần áo",
    example: "Mác cổ áo, đường chỉ tất, chất vải cứng, cắt tóc / cắt móng tay",
  },
  {
    key: "foodTexture",
    label: "Chọn lọc kết cấu & mùi vị thức ăn",
    example: "Nhạy cảm với đồ ăn mềm sệt, nước sốt hoặc mùi gia vị lạ",
  },
  {
    key: "visual",
    label: "Nhạy cảm ánh sáng mạnh / vật quay tròn",
    example: "Hay nheo mắt dưới đèn chói hoặc thích nhìn bánh xe, cánh quạt quay",
  },
  {
    key: "crowdedSpaces",
    label: "Dễ mệt khi ở nơi đông người",
    example: "Siêu thị cuối tuần, hội chợ trường học, khu vui chơi náo nhiệt",
  },
];

export default function ChildProfilePage() {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nickname, setNickname] = useState("");
  const [birthYear, setBirthYear] = useState<number>(
    new Date().getFullYear() - 7
  );
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("7-8");
  const [interests, setInterests] = useState<SpecialInterest[]>(["dinosaur"]);
  const [sensoryFlags, setSensoryFlags] = useState<SensoryFlags>({
    auditory: false,
    tactile: false,
    visual: false,
    foodTexture: false,
    crowdedSpaces: false,
    notes: "",
  });
  const [lightStars, setLightStars] = useState(5);
  const [calmCornerVisits, setCalmCornerVisits] = useState(0);

  const [parentRole, setParentRole] = useState<"parent" | "educator">("parent");
  const [pinCode, setPinCode] = useState("1234");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    const syncFromStore = () => {
      const active = getActiveChild();
      const settings = getParentSettings();
      setParentRole(settings.role);
      setPinCode(settings.pinCode || "1234");

      if (active) {
        setEditingId((prev) => {
          // Chỉ tự động đổ dữ liệu từ Cloud/Storage khi chưa mở form thêm bé mới
          if (prev && prev !== active.id) return active.id;
          setNickname(active.nickname);
          setBirthYear(active.birthYear);
          setAgeGroup(active.ageGroup);
          setInterests(
            active.specialInterests.length > 0
              ? active.specialInterests
              : ["dinosaur"]
          );
          setSensoryFlags({
            ...active.sensoryFlags,
            notes: active.sensoryFlags.notes ?? "",
          });
          setLightStars(active.lightStars);
          setCalmCornerVisits(active.calmCornerVisits);
          return active.id;
        });
      }
    };

    syncFromStore();
    window.addEventListener(STORAGE_CHANGE_EVENT, syncFromStore);
    return () =>
      window.removeEventListener(STORAGE_CHANGE_EVENT, syncFromStore);
  }, []);

  const handleStartNewChild = () => {
    setEditingId(null);
    setNickname("");
    setBirthYear(new Date().getFullYear() - 6);
    setAgeGroup("5-6");
    setInterests(["dinosaur"]);
    setSensoryFlags({
      auditory: false,
      tactile: false,
      visual: false,
      foodTexture: false,
      crowdedSpaces: false,
      notes: "",
    });
    setLightStars(5);
    setCalmCornerVisits(0);
    setSavedNotice(null);
  };

  const toggleInterest = (item: SpecialInterest) => {
    setInterests((prev) =>
      prev.includes(item)
        ? prev.length > 1
          ? prev.filter((i) => i !== item)
          : prev
        : [...prev, item]
    );
  };

  const toggleSensoryFlag = (key: keyof Omit<SensoryFlags, "notes">) => {
    setSensoryFlags((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nickname.trim() || "Bé Yêu";
    if (!/^\d{4}$/.test(pinCode)) {
      setSavedNotice(
        "Mã PIN Cổng Phụ huynh cần gồm đúng 4 chữ số (0–9). Mời bạn kiểm tra lại nhé!"
      );
      return;
    }
    const cleanPin = pinCode;

    updateParentSettings({
      role: parentRole,
      pinCode: cleanPin,
    });
    void saveNewParentPinEverywhere(cleanPin);

    const id = editingId ?? createUuid();
    const saved = upsertChildProfile({
      id,
      nickname: cleanName,
      birthYear,
      ageGroup,
      specialInterests: interests,
      sensoryFlags,
      lightStars,
      calmCornerVisits,
    });

    setEditingId(saved.id);
    setSavedNotice(
      `Đã lưu hồ sơ của ${saved.nickname} thành công! Bạn có thể bắt đầu Bài Sàng lọc 25 câu ngay bây giờ.`
    );
  };

  const handleLoadSampleMinhAn = () => {
    seedSampleMinhAnProfile();
    router.push("/parent/dashboard");
  };

  return (
    <div className="space-y-8">
      {/* Thanh tiêu đề trang + nút nạp Hồ sơ mẫu 1 chạm */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-parent-navy sm:text-3xl">
            Hồ Sơ Cá Nhân Hóa Của Bé (5 – 10 Tuổi)
          </h1>
          <p className="mt-1 text-base text-[#475569]">
            Thông tin sở thích và giác quan giúp cá nhân hóa câu chuyện và độ khó
            trò chơi phù hợp nhất với con.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {editingId && (
            <button
              type="button"
              onClick={handleStartNewChild}
              className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-[#CBD5E1] bg-white px-4 py-2 text-sm font-bold text-slate-ink hover:bg-[#F1F5F9]"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Tạo thêm hồ sơ bé mới</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleLoadSampleMinhAn}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-star-amber bg-[#FEF3C7] px-4 py-2 text-sm font-bold text-[#92400E] hover:bg-[#FDE68A]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Nạp nhanh mẫu: Bé Minh An (7 tuổi)</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-[#5EEAD4] bg-[#F0FDFA] p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 text-[#115E59]">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-calm-teal" />
            <p className="text-base font-semibold">{savedNotice}</p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/parent/screening")}
            className="min-h-12 shrink-0 rounded-2xl bg-parent-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF]"
          >
            Làm Bài Sàng lọc 25 câu →
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Khối 1: Thông tin cơ bản & Nhóm tuổi */}
        <section className="space-y-5 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-7">
          <h2 className="flex items-center gap-2 text-xl font-bold text-parent-navy">
            <UserCheck className="h-5 w-5" />
            <span>1. Thông tin thân mật & Nhóm độ tuổi</span>
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="child-nickname"
                className="block text-sm font-bold text-slate-ink"
              >
                Tên gọi thân mật của bé ở nhà / ở lớp *
              </label>
              <input
                id="child-nickname"
                type="text"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Ví dụ: Bé Minh An, Bé Bắp, Bạn Nam..."
                className="mt-2 h-13 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-4 text-base font-medium text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="child-birthyear"
                className="block text-sm font-bold text-slate-ink"
              >
                Năm sinh của bé
              </label>
              <input
                id="child-birthyear"
                type="number"
                min={new Date().getFullYear() - 12}
                max={new Date().getFullYear() - 4}
                value={birthYear}
                onChange={(e) =>
                  setBirthYear(
                    Number.parseInt(e.target.value, 10) ||
                      new Date().getFullYear() - 7
                  )
                }
                className="mt-2 h-13 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-4 text-base font-medium text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-bold text-slate-ink">
              Chọn nhóm tuổi để tự động cá nhân hóa độ khó trò chơi *
            </span>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
              {AGE_GROUPS.map((group) => {
                const selected = ageGroup === group.value;
                return (
                  <button
                    key={group.value}
                    type="button"
                    onClick={() => setAgeGroup(group.value)}
                    className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all ${
                      selected
                        ? "border-parent-navy bg-[#EFF6FF] ring-1 ring-parent-navy"
                        : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#94A3B8]"
                    }`}
                  >
                    <span className="text-lg font-bold text-parent-navy">
                      {group.label}
                    </span>
                    <span className="mt-1 text-sm leading-relaxed text-[#475569]">
                      {group.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Khối 2: Sở thích đặc biệt của Bé */}
        <section className="space-y-4 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-7">
          <div>
            <h2 className="text-xl font-bold text-parent-navy">
              2. Chủ đề & Sở thích đặc biệt của Bé
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Có thể chọn một hoặc nhiều chủ đề để lồng ghép làm người bạn đồng
              hành trong truyện tương tác và Khu Vườn Sao Ánh Sáng.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SPECIAL_INTEREST_OPTIONS.map((item) => {
              const active = interests.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleInterest(item.id)}
                  aria-pressed={active}
                  className={`flex flex-col items-center rounded-2xl border-2 p-4 text-center transition-all ${
                    active
                      ? "border-kid-primary bg-[#F0F9FF] shadow-xs ring-1 ring-kid-primary"
                      : "border-[#E2E8F0] bg-[#FFFDF9] hover:border-[#94A3B8]"
                  }`}
                >
                  <span className="text-4xl" role="img" aria-label={item.label}>
                    {item.emoji}
                  </span>
                  <span className="mt-2 text-base font-bold text-slate-ink">
                    {item.label}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {item.description}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Khối 3: Đánh dấu ngưỡng nhạy cảm giác quan */}
        <section className="space-y-4 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-7">
          <div>
            <h2 className="text-xl font-bold text-parent-navy">
              3. Ghi nhận ngưỡng nhạy cảm giác quan của Bé
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Đánh dấu những yếu tố môi trường dễ làm bé căng thẳng hoặc mất tập
              trung (nếu có).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {SENSORY_FLAG_LABELS.map((flag) => {
              const checked = sensoryFlags[flag.key];
              return (
                <button
                  key={flag.key}
                  type="button"
                  onClick={() => toggleSensoryFlag(flag.key)}
                  aria-pressed={checked}
                  className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${
                    checked
                      ? "border-calm-teal bg-[#F0FDFA]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white"
                  }`}
                >
                  <input
                    type="checkbox"
                    readOnly
                    checked={checked}
                    className="mt-1 h-5 w-5 rounded accent-[#0D9488]"
                  />
                  <div>
                    <span className="block text-base font-bold text-slate-ink">
                      {flag.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[#475569]">
                      {flag.example}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div>
            <label
              htmlFor="sensory-notes"
              className="block text-sm font-bold text-slate-ink"
            >
              Ghi chú thêm về điểm mạnh hoặc điều giúp bé dễ chịu hơn (tùy chọn)
            </label>
            <textarea
              id="sensory-notes"
              rows={3}
              value={sensoryFlags.notes ?? ""}
              onChange={(e) =>
                setSensoryFlags((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="Ví dụ: Bé rất thích xếp tàu hỏa theo màu sắc, bình tĩnh nhanh khi được báo trước 5 phút trước khi chuyển hoạt động..."
              className="mt-2 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] p-4 text-base text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        {/* Khối 4: Vai trò người đồng hành & Mã PIN Cổng Khóa Phụ Huynh */}
        <section className="space-y-4 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-7">
          <h2 className="flex items-center gap-2 text-xl font-bold text-parent-navy">
            <KeyRound className="h-5 w-5" />
            <span>4. Cài đặt Cổng Khóa Phụ Huynh (Parent Gate)</span>
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <span className="block text-sm font-bold text-slate-ink">
                Vai trò người đồng hành
              </span>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setParentRole("parent")}
                  className={`min-h-12 rounded-2xl border-2 px-4 py-2 text-sm font-bold ${
                    parentRole === "parent"
                      ? "border-parent-navy bg-parent-navy text-white"
                      : "border-[#CBD5E1] bg-[#F8FAFC] text-slate-ink"
                  }`}
                >
                  Cha mẹ / Gia đình
                </button>
                <button
                  type="button"
                  onClick={() => setParentRole("educator")}
                  className={`min-h-12 rounded-2xl border-2 px-4 py-2 text-sm font-bold ${
                    parentRole === "educator"
                      ? "border-parent-navy bg-parent-navy text-white"
                      : "border-[#CBD5E1] bg-[#F8FAFC] text-slate-ink"
                  }`}
                >
                  Giáo viên hỗ trợ
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="parent-pin"
                className="block text-sm font-bold text-slate-ink"
              >
                Mã PIN 4 chữ số mở Cổng Khóa từ màn hình của bé
              </label>
              <input
                id="parent-pin"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={pinCode}
                onChange={(e) =>
                  setPinCode(e.target.value.replace(/[^0-9]/g, ""))
                }
                placeholder="1234"
                className="mt-2 h-12 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-4 text-lg font-bold tracking-widest text-parent-navy focus:border-parent-navy focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-4">
          <button
            type="submit"
            className="inline-flex min-h-14 items-center gap-2.5 rounded-2xl bg-parent-navy px-8 py-3.5 text-lg font-bold text-white shadow-sm transition-colors hover:bg-[#1E40AF]"
          >
            <Save className="h-5 w-5" />
            <span>Lưu Hồ Sơ Của Bé</span>
          </button>
        </div>
      </form>
    </div>
  );
}
