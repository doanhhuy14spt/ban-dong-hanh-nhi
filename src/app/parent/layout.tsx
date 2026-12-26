"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardCheck,
  CloudUpload,
  Home,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  MessageCircleHeart,
  Sparkles,
  Stars,
  UserRoundPlus,
} from "lucide-react";
import { ParentPinModal } from "@/components/ParentPinModal";
import {
  isParentPinSessionUnlocked,
  lockParentPinSession,
  PARENT_PIN_LOCK_EVENT,
  touchParentPinActivity,
} from "@/lib/auth/parent-pin-gate";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  STORAGE_CHANGE_EVENT,
  getActiveChild,
  getCloudAuthSession,
  listChildren,
  pullCloudDataToLocalCache,
  pushLocalDataToSupabaseCloud,
  setActiveChildId,
  signOutParentCloud,
} from "@/lib/storage";
import type { AuthUserSession, ChildProfile } from "@/types";

const NAV_ITEMS = [
  {
    href: "/parent/dashboard",
    label: "Tổng quan & Biểu đồ Kỹ năng",
    icon: LayoutDashboard,
  },
  {
    href: "/parent/child-profile",
    label: "Hồ sơ của Bé",
    icon: UserRoundPlus,
  },
  {
    href: "/parent/screening",
    label: "Bài Sàng lọc 25 câu",
    icon: ClipboardCheck,
  },
  {
    href: "/parent/ai-coach",
    label: "Cố vấn Tình huống 24/7 (AI)",
    icon: MessageCircleHeart,
  },
];

export default function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [pinChecked, setPinChecked] = useState(false);
  const [isPinUnlocked, setIsPinUnlocked] = useState(false);
  const [showChangePinModal, setShowChangePinModal] = useState(false);

  const [childrenList, setChildrenList] = useState<ChildProfile[]>([]);
  const [activeChild, setActiveChild] = useState<ChildProfile | null>(null);
  const [cloudUser, setCloudUser] = useState<AuthUserSession | null>(null);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);
  const lastActivityTouchRef = useRef<number>(0);

  const checkPinLockState = useCallback(() => {
    const unlocked = isParentPinSessionUnlocked();
    setIsPinUnlocked(unlocked);
    setPinChecked(true);
  }, []);

  // Bảo vệ toàn bộ route /parent/* trước truy cập URL trực tiếp, nút Back trình duyệt & hết hạn 15 phút
  useEffect(() => {
    checkPinLockState();

    const onPageShow = () => checkPinLockState();
    const onPopState = () => checkPinLockState();
    const onPinEvent = () => checkPinLockState();

    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("popstate", onPopState);
    window.addEventListener(PARENT_PIN_LOCK_EVENT, onPinEvent);

    const expiryTimer = window.setInterval(() => {
      checkPinLockState();
    }, 20000);

    return () => {
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener(PARENT_PIN_LOCK_EVENT, onPinEvent);
      window.clearInterval(expiryTimer);
    };
  }, [checkPinLockState, pathname]);

  // Gia hạn thời gian hoạt động 15 phút khi Phụ huynh đang thao tác trong Góc Phụ Huynh
  useEffect(() => {
    if (!isPinUnlocked) return;

    const recordActivity = () => {
      const now = Date.now();
      if (now - lastActivityTouchRef.current > 15000) {
        lastActivityTouchRef.current = now;
        touchParentPinActivity();
      }
    };

    window.addEventListener("pointerdown", recordActivity, { passive: true });
    window.addEventListener("keydown", recordActivity, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", recordActivity);
      window.removeEventListener("keydown", recordActivity);
    };
  }, [isPinUnlocked]);

  useEffect(() => {
    const syncLocal = () => {
      setChildrenList(listChildren());
      setActiveChild(getActiveChild());
    };

    const refreshSessionAndCloud = async () => {
      const u = await getCloudAuthSession();
      setCloudUser(u);
      if (u && !u.isLocalFallback) {
        await pullCloudDataToLocalCache();
        syncLocal();
      }
    };

    syncLocal();
    void refreshSessionAndCloud();

    const supabase = getSupabaseBrowserClient();
    const authSub = supabase?.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void refreshSessionAndCloud();
      } else {
        void getCloudAuthSession().then((fallbackUser) => {
          setCloudUser(fallbackUser);
          syncLocal();
        });
      }
    });

    window.addEventListener(STORAGE_CHANGE_EVENT, syncLocal);
    return () => {
      window.removeEventListener(STORAGE_CHANGE_EVENT, syncLocal);
      authSub?.data.subscription.unsubscribe();
    };
  }, []);

  const handleSelectChild = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setActiveChildId(id);
    setActiveChild(getActiveChild());
  };

  const handleManualCloudSync = async () => {
    const res = await pushLocalDataToSupabaseCloud();
    setSyncBanner(res.message);
    window.setTimeout(() => setSyncBanner(null), 4500);
  };

  const handleSignOut = async () => {
    const wasCloud = Boolean(cloudUser && !cloudUser.isLocalFallback);
    await signOutParentCloud();
    setCloudUser(null);
    setChildrenList(listChildren());
    setActiveChild(getActiveChild());
    setSyncBanner(
      wasCloud
        ? "Đã đăng xuất khỏi Đám mây và làm sạch bộ đệm riêng tư trên trình duyệt."
        : "Đã đăng xuất khỏi tài khoản trên thiết bị."
    );
    window.setTimeout(() => setSyncBanner(null), 4000);
  };

  const handleExitToKidsGarden = () => {
    // Khóa chặt Cổng Phụ Huynh ngay lập tức khi bấm quay về Khu Vườn của Bé
    lockParentPinSession();
    setIsPinUnlocked(false);
  };

  if (!pinChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-parent-bg p-6">
        <div className="rounded-3xl border border-[#E2E8F0] bg-white px-8 py-6 text-center text-sm font-semibold text-[#475569] shadow-2xs">
          Đang kiểm tra khóa bảo vệ Cổng Phụ Huynh...
        </div>
      </div>
    );
  }

  // Nếu chưa mở khóa Mã PIN 4 số -> Chặn toàn bộ nội dung /parent/* và hiển thị ParentPinModal
  if (!isPinUnlocked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-parent-bg px-4 py-10">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-parent-navy text-white shadow-sm">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-parent-navy">
            Góc Phụ Huynh & Giáo Viên Đang Được Khóa Bảo Vệ
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Mời bố mẹ hoặc thầy cô nhập Mã khóa 4 số để truy cập hồ sơ và báo cáo
            của bé.
          </p>
        </div>

        <ParentPinModal
          isOpen={true}
          closeButtonLabel="Quay về Khu Vườn của Bé"
          onClose={() => {
            lockParentPinSession();
            router.push("/kids");
          }}
          onUnlocked={() => {
            setIsPinUnlocked(true);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-parent-bg text-slate-ink">
      {/* Thanh tiêu đề Xanh Navy chuyên môn & tin cậy */}
      <header className="no-print bg-parent-navy text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              onClick={handleExitToKidsGarden}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-white transition-colors hover:bg-white/25"
              title="Về trang chủ"
            >
              <Home className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-lg font-bold sm:text-xl">
                  Cổng Phụ Huynh & Giáo Viên
                </span>
                {cloudUser ? (
                  <span className="rounded-full bg-[#CCFBF1] px-3 py-0.5 text-xs font-bold text-[#115E59]">
                    {cloudUser.isLocalFallback
                      ? "💻 Tài khoản máy: "
                      : "☁️ Đám mây: "}
                    {cloudUser.fullName}
                  </span>
                ) : (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-[#BAE6FD]">
                    Chế độ Dùng thử (Lưu trên máy)
                  </span>
                )}
              </div>
              <p className="text-xs text-[#DBEAFE] sm:text-sm">
                Bạn Đồng Hành Nhí AI • Hỗ trợ sàng lọc định hướng cho trẻ 5 – 10 tuổi
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {childrenList.length > 0 && activeChild && (
              <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-1.5">
                <span className="text-xs font-medium text-[#DBEAFE]">
                  Hồ sơ:
                </span>
                <select
                  aria-label="Chọn hồ sơ của bé"
                  value={activeChild.id}
                  onChange={handleSelectChild}
                  className="rounded-xl bg-white px-2.5 py-1 text-sm font-bold text-parent-navy focus:outline-none"
                >
                  {childrenList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nickname} ({c.ageGroup} tuổi)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Nút Đổi Mã khóa 4 số ngay trong Góc Phụ Huynh */}
            <button
              type="button"
              onClick={() => setShowChangePinModal(true)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-white/25"
              title="Đổi Mã khóa 4 số mở Cổng Phụ Huynh"
            >
              <KeyRound className="h-4 w-4" />
              <span>Đổi Mã khóa 4 số</span>
            </button>

            {cloudUser ? (
              <>
                {cloudUser.isLocalFallback ? (
                  <Link
                    href="/login"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
                    title="Đăng nhập Đám mây để đồng bộ dữ liệu trên máy lên Supabase"
                  >
                    <CloudUpload className="h-4 w-4" />
                    <span>Kết nối Đám mây</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleManualCloudSync}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
                  >
                    <CloudUpload className="h-4 w-4" />
                    <span>Đồng bộ Đám mây</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-2xl bg-white/10 px-3 py-2 text-xs font-semibold text-[#DBEAFE] hover:bg-white/20"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Đăng xuất</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
              >
                <LogIn className="h-4 w-4" />
                <span>Đăng nhập Đám mây</span>
              </Link>
            )}

            <Link
              href="/kids"
              onClick={handleExitToKidsGarden}
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-calm-teal px-4 py-2 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#0F766E]"
            >
              <Stars className="h-4 w-4" />
              <span>Quay về Khu Vườn của Bé</span>
            </Link>
          </div>
        </div>

        {/* Thanh điều hướng quản trị */}
        <nav
          aria-label="Điều hướng Cổng Phụ huynh"
          className="border-t border-white/15 bg-[#172E6E]"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-white text-parent-navy shadow-2xs"
                      : "text-[#DBEAFE] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <span className="ml-auto hidden items-center gap-1.5 text-xs text-[#BAE6FD] md:inline-flex">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {cloudUser
                  ? "Đã bật khóa Mã PIN 4 số riêng cho gia đình"
                  : "Chế độ Dùng thử • Tự khóa khi về Khu Vườn của Bé"}
              </span>
            </span>
          </div>
        </nav>
      </header>

      {syncBanner && (
        <div className="no-print mx-auto mt-4 max-w-6xl px-4 sm:px-6">
          <div className="rounded-2xl border border-[#5EEAD4] bg-[#F0FDFA] px-4 py-3 text-sm font-semibold text-[#115E59]">
            {syncBanner}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>

      {/* Hộp thoại Đổi Mã khóa 4 số ngay trong Góc Phụ Huynh */}
      <ParentPinModal
        isOpen={showChangePinModal}
        initialFlow="change_pin"
        closeButtonLabel="Đóng"
        onClose={() => setShowChangePinModal(false)}
        onUnlocked={(updatedPin) => {
          setShowChangePinModal(false);
          if (updatedPin) {
            setSyncBanner(
              "Đã cập nhật và đồng bộ Mã khóa 4 số mới cho Cổng Phụ Huynh thành công!"
            );
            window.setTimeout(() => setSyncBanner(null), 4000);
          }
        }}
      />
    </div>
  );
}
