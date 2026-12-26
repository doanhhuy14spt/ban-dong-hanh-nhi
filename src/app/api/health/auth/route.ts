import { NextResponse } from "next/server";
import {
  createSupabaseFetchWithTimeout,
  getCleanSupabaseAnonKey,
  getCleanSupabaseUrl,
  getSupabaseProjectMismatchInfo,
} from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

function extractHost(fullUrl: string): string | null {
  try {
    return new URL(fullUrl).host;
  } catch {
    return null;
  }
}

interface NodeFetchErrorCause {
  code?: string;
  hostname?: string;
  message?: string;
}

/**
 * GET /api/health/auth
 * Chẩn đoán chính xác kết nối từ Server tới Supabase Auth qua endpoint chuẩn `/auth/v1/settings`
 * (tránh hoàn toàn báo lỗi DNS giả / false-positive do CORS hoặc `/auth/v1/health` bị chặn trên một số cấu hình).
 */
export async function GET() {
  const url = getCleanSupabaseUrl();
  const anonKey = getCleanSupabaseAnonKey();
  const envConfigured = Boolean(url && anonKey);
  const host = url ? extractHost(url) : null;

  if (!envConfigured) {
    return NextResponse.json({
      envConfigured: false,
      supabaseReachable: false,
      errorCode: "ENV_MISSING",
      supabaseHost: null,
      statusMessage:
        "Chưa cấu hình đầy đủ NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY trên môi trường máy chủ (Vercel Environment Variables).",
      checkedAt: new Date().toISOString(),
    });
  }

  const mismatch = getSupabaseProjectMismatchInfo();
  if (mismatch.hasMismatch) {
    return NextResponse.json({
      envConfigured: true,
      supabaseReachable: false,
      errorCode: "PROJECT_KEY_MISMATCH",
      supabaseHost: host,
      statusMessage: `NEXT_PUBLIC_SUPABASE_URL đang trỏ tới dự án "${mismatch.urlRef}" nhưng NEXT_PUBLIC_SUPABASE_ANON_KEY lại thuộc dự án "${mismatch.keyRef}". Hãy đồng bộ cả 2 biến từ cùng một dự án Supabase rồi Redeploy trên Vercel.`,
      checkedAt: new Date().toISOString(),
    });
  }

  const startedAt = Date.now();
  const timeoutFetch = createSupabaseFetchWithTimeout(6000);

  try {
    // Dùng `/auth/v1/settings` kèm `apikey` & `Authorization` — đúng chuẩn GoTrue mà @supabase/supabase-js sử dụng
    const res = await timeoutFetch(`${url}/auth/v1/settings`, {
      method: "GET",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      cache: "no-store",
    });

    const latencyMs = Date.now() - startedAt;

    if (res.ok) {
      let emailAutoconfirm: boolean | null = null;
      try {
        const settings = (await res.json()) as { autoconfirm?: boolean };
        if (typeof settings.autoconfirm === "boolean") {
          emailAutoconfirm = settings.autoconfirm;
        }
      } catch {
        // Không bắt buộc parse chi tiết settings
      }

      return NextResponse.json({
        envConfigured: true,
        supabaseReachable: true,
        errorCode: null,
        supabaseHost: host,
        httpStatus: res.status,
        latencyMs,
        emailConfirmationEnabled:
          emailAutoconfirm === null ? null : !emailAutoconfirm,
        statusMessage:
          "Kết nối từ máy chủ tới Đám mây Supabase Auth hoạt động thông suốt.",
        checkedAt: new Date().toISOString(),
      });
    }

    if (res.status === 401 || res.status === 403) {
      return NextResponse.json({
        envConfigured: true,
        supabaseReachable: false,
        errorCode: "INVALID_ANON_KEY",
        supabaseHost: host,
        httpStatus: res.status,
        latencyMs,
        statusMessage:
          "Kết nối DNS/Mạng tới Supabase thông suốt nhưng khóa NEXT_PUBLIC_SUPABASE_ANON_KEY bị từ chối (HTTP 401/403). Mời kiểm tra lại Anon/Publishable Key trong Supabase Settings.",
        checkedAt: new Date().toISOString(),
      });
    }

    // Mọi mã HTTP phản hồi được từ máy chủ đều chứng tỏ DNS phân giải thành công (không báo nhầm lỗi DNS)
    return NextResponse.json({
      envConfigured: true,
      supabaseReachable: res.status < 500,
      errorCode: res.status >= 500 ? `HTTP_${res.status}` : null,
      supabaseHost: host,
      httpStatus: res.status,
      latencyMs,
      statusMessage:
        res.status >= 500
          ? `Máy chủ Supabase (${host}) đang bảo trì hoặc tạm dừng (HTTP ${res.status}).`
          : "Kết nối mạng tới máy chủ Supabase hoạt động bình thường.",
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const raw = err instanceof Error ? err.message : "Network error";
    const cause =
      err && typeof err === "object" && "cause" in err
        ? ((err as { cause?: NodeFetchErrorCause }).cause ?? {})
        : {};
    const causeCode = (cause.code ?? "").toUpperCase();

    const isTimeout =
      raw.toLowerCase().includes("timeout") ||
      raw.toLowerCase().includes("abort") ||
      causeCode === "ETIMEDOUT" ||
      causeCode === "UND_ERR_CONNECT_TIMEOUT";

    const isRealDnsNotFound =
      causeCode === "ENOTFOUND" || causeCode === "EAI_AGAIN";

    let statusMessage: string;
    let errorCode: string;

    if (isTimeout) {
      errorCode = "TIMEOUT";
      statusMessage = `Quá thời gian 6 giây chờ phản hồi từ ${host} (dự án Supabase có thể đang khởi động lại — mời thử lại sau ít giây).`;
    } else if (isRealDnsNotFound) {
      errorCode = "DNS_ENOTFOUND";
      statusMessage = `Tên miền Supabase "${host}" hiện không tồn tại trên hệ thống DNS (do dự án Free Tier trên Supabase Dashboard đang ở trạng thái Paused/Đã xóa, hoặc bạn đã tạo dự án Supabase mới nhưng chưa cập nhật lại NEXT_PUBLIC_SUPABASE_URL & Redeploy trên Vercel).`;
    } else {
      errorCode = causeCode || "NETWORK_ERROR";
      statusMessage = `Chưa thể thiết lập kết nối HTTPS tới máy chủ Supabase (${host}). Bạn có thể thử lại hoặc tiếp tục lưu hồ sơ trên thiết bị này.`;
    }

    return NextResponse.json({
      envConfigured: true,
      supabaseReachable: false,
      errorCode,
      supabaseHost: host,
      latencyMs,
      statusMessage,
      checkedAt: new Date().toISOString(),
    });
  }
}
