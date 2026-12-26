import { NextResponse } from "next/server";
import { createSupabaseFetchWithTimeout, getSupabaseProjectMismatchInfo } from "@/lib/supabase/client";
import { getServerRuntimeSupabaseConfig } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Che bớt ký tự giữa của Project Ref để hiển thị an toàn mà vẫn phân biệt rõ domain thật hay placeholder.
 * Ví dụ: `https://oiupqkcjipzjpfrvxtsz.supabase.co` -> `https://oiu***tsz.supabase.co`
 */
function maskSupabaseUrlDisplay(fullUrl: string): string | null {
  if (!fullUrl) return null;
  try {
    const parsed = new URL(fullUrl);
    const parts = parsed.hostname.split(".");
    if (parts.length >= 3 && parts[0].length > 6) {
      const ref = parts[0];
      const maskedRef = `${ref.slice(0, 3)}***${ref.slice(-3)}`;
      return `${parsed.protocol}//${maskedRef}.${parts.slice(1).join(".")}`;
    }
    return `${parsed.protocol}//${parsed.host}`;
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
 * Kiểm tra kết nối Supabase qua `/auth/v1/health` kèm header `apikey: NEXT_PUBLIC_SUPABASE_ANON_KEY`,
 * trả về `supabaseHost` dạng che ký tự giữa (`https://abc***xyz.supabase.co`).
 */
export async function GET() {
  const { url, anonKey } = getServerRuntimeSupabaseConfig();
  const envConfigured = Boolean(url && anonKey);
  const maskedHost = url ? maskSupabaseUrlDisplay(url) : null;

  if (!envConfigured) {
    return NextResponse.json({
      envConfigured: false,
      supabaseReachable: false,
      errorCode: "ENV_MISSING",
      supabaseHost: null,
      statusMessage:
        "Chưa cấu hình đầy đủ NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      checkedAt: new Date().toISOString(),
    });
  }

  const mismatch = getSupabaseProjectMismatchInfo();
  if (mismatch.hasMismatch) {
    return NextResponse.json({
      envConfigured: true,
      supabaseReachable: false,
      errorCode: "PROJECT_KEY_MISMATCH",
      supabaseHost: maskedHost,
      statusMessage:
        "NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY đang thuộc hai dự án Supabase khác nhau.",
      checkedAt: new Date().toISOString(),
    });
  }

  const startedAt = Date.now();
  const timeoutFetch = createSupabaseFetchWithTimeout(6000);

  try {
    // Chỉ kiểm tra qua `/auth/v1/health` có đính kèm header `apikey` chuẩn (không gọi trần SUPABASE_URL)
    const res = await timeoutFetch(`${url}/auth/v1/health`, {
      method: "GET",
      headers: {
        apikey: anonKey,
      },
      cache: "no-store",
    });

    const latencyMs = Date.now() - startedAt;

    if (res.ok) {
      return NextResponse.json({
        envConfigured: true,
        supabaseReachable: true,
        errorCode: null,
        supabaseHost: maskedHost,
        httpStatus: res.status,
        latencyMs,
        statusMessage: `Kết nối tới Supabase Auth (${maskedHost}) hoạt động thông suốt.`,
        checkedAt: new Date().toISOString(),
      });
    }

    if (res.status === 401 || res.status === 403) {
      return NextResponse.json({
        envConfigured: true,
        supabaseReachable: false,
        errorCode: "INVALID_ANON_KEY",
        supabaseHost: maskedHost,
        httpStatus: res.status,
        latencyMs,
        statusMessage: `Máy chủ Supabase (${maskedHost}) từ chối khóa NEXT_PUBLIC_SUPABASE_ANON_KEY (HTTP ${res.status}).`,
        checkedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      envConfigured: true,
      supabaseReachable: res.status < 500,
      errorCode: res.status >= 500 ? `HTTP_${res.status}` : null,
      supabaseHost: maskedHost,
      httpStatus: res.status,
      latencyMs,
      statusMessage:
        res.status >= 500
          ? `Máy chủ Supabase (${maskedHost}) phản hồi mã HTTP ${res.status} (dự án có thể đang Paused).`
          : `Kết nối tới ${maskedHost} phản hồi HTTP ${res.status}.`,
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
      causeCode === "ETIMEDOUT";

    const isDnsNotFound =
      causeCode === "ENOTFOUND" || causeCode === "EAI_AGAIN";

    return NextResponse.json({
      envConfigured: true,
      supabaseReachable: false,
      errorCode: isTimeout
        ? "TIMEOUT"
        : isDnsNotFound
          ? "DNS_ENOTFOUND"
          : causeCode || "NETWORK_ERROR",
      supabaseHost: maskedHost,
      latencyMs,
      statusMessage: isTimeout
        ? `Quá thời gian 6 giây chờ phản hồi từ ${maskedHost}.`
        : isDnsNotFound
          ? `Không phân giải được DNS cho ${maskedHost} (mã lỗi: ${causeCode}). Dự án Supabase này có thể đang ở trạng thái Paused/Đã xóa trên Supabase Dashboard.`
          : `Không kết nối được tới ${maskedHost} (${raw}).`,
      checkedAt: new Date().toISOString(),
    });
  }
}
