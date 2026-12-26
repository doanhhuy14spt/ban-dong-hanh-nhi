/**
 * Kiểm tra xem ngoại lệ từ Supabase có phải là lỗi mạng / DNS / CORS / Timeout / Paused DB hay không.
 */
export function isSupabaseNetworkOrConfigError(rawMessage: string): boolean {
  const msg = rawMessage.toLowerCase();
  return (
    msg.includes("failed to fetch") ||
    msg.includes("fetch failed") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed") ||
    msg.includes("load failed") ||
    msg.includes("supabase_fetch_timeout") ||
    msg.includes("aborted") ||
    msg.includes("aborterror") ||
    msg.includes("enotfound") ||
    msg.includes("econnrefused") ||
    msg.includes("etimedout") ||
    msg.includes("authretryablefetcherror") ||
    msg.includes("invalid url")
  );
}

function maskHostString(hostOrUrl?: string | null): string {
  const trimmed = (hostOrUrl ?? "").trim();
  if (!trimmed) {
    return "(chưa có NEXT_PUBLIC_SUPABASE_URL)";
  }
  const normalized = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(normalized);
    const parts = parsed.hostname.split(".");
    if (parts.length >= 3 && parts[0].length > 6) {
      const ref = parts[0];
      return `${parsed.protocol}//${ref.slice(0, 3)}***${ref.slice(-3)}.${parts
        .slice(1)
        .join(".")}`;
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return trimmed;
  }
}

/**
 * Chuẩn hóa dòng mã lỗi kỹ thuật gốc (ẩn hoàn toàn JWT/API Key nếu có) kèm tên domain đang gọi (đã che ký tự giữa)
 * để dễ dàng phân biệt lỗi DNS, sai API Key, Rate Limit, Trigger DB hay thiếu biến môi trường.
 */
export function formatSafeAuthTechnicalDetail(
  err: unknown,
  targetHost?: string | null
): string {
  const hostDisplay = maskHostString(targetHost);

  if (!err) {
    return `Domain gọi tới: ${hostDisplay}`;
  }

  const errObj =
    typeof err === "object"
      ? (err as {
          name?: string;
          message?: string;
          status?: number;
          code?: string;
        })
      : { message: String(err) };

  const segments: string[] = [];
  if (errObj.name) segments.push(errObj.name);
  if (typeof errObj.status === "number") segments.push(`status=${errObj.status}`);
  if (errObj.code) segments.push(`code=${errObj.code}`);

  const rawMsg = (errObj.message ?? String(err))
    .replace(
      /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g,
      "[REDACTED_KEY]"
    )
    .replace(/sb_(publishable|secret)_[A-Za-z0-9_-]+/g, "[REDACTED_KEY]")
    .trim();

  if (rawMsg) {
    segments.push(rawMsg);
  }

  return `${segments.join(" | ")} • Domain: ${hostDisplay}`;
}

/**
 * Việt hóa thân thiện mọi mã lỗi từ Supabase Auth & Fetch API cho Phụ huynh / Giáo viên.
 */
export function translateSupabaseAuthError(rawMessage: string): string {
  const trimmed = (rawMessage || "").trim();
  const msg = trimmed.toLowerCase();

  if (!trimmed || isSupabaseNetworkOrConfigError(trimmed)) {
    return "Không kết nối được tới máy chủ Supabase theo địa chỉ cấu hình hiện tại (vui lòng xem dòng chẩn đoán kỹ thuật bên dưới để kiểm tra tên miền dự án hoặc trạng thái Active trên Supabase Dashboard).";
  }

  if (msg.includes("invalid login credentials")) {
    return "Email hoặc mật khẩu chưa chính xác (lưu ý kiểm tra bộ gõ tiếng Việt khi nhập mật khẩu).";
  }

  if (
    msg.includes("user already registered") ||
    msg.includes("already been registered")
  ) {
    return "Email này đã được đăng ký, mời bạn chuyển sang Đăng nhập.";
  }

  if (msg.includes("email not confirmed")) {
    return "Tài khoản cần xác nhận email (mời kiểm tra hộp thư đến / Spam) hoặc bấm gửi lại thư xác nhận.";
  }

  if (msg.includes("password should be at least")) {
    return "Mật khẩu cần có tối thiểu 6 ký tự để đảm bảo an toàn.";
  }

  if (msg.includes("unable to validate email") || msg.includes("invalid email")) {
    return "Địa chỉ Email chưa đúng định dạng (ví dụ: phuhuynh@gmail.com).";
  }

  if (
    msg.includes("email rate limit exceeded") ||
    msg.includes("over_email_send_rate_limit")
  ) {
    return "Hệ thống gửi email mặc định của Supabase đang tạm giới hạn số lượt (Rate Limit). Bạn có thể đợi ít phút, cấu hình Custom SMTP, tắt Confirm Email trong Supabase Auth hoặc tiếp tục dùng ngay trên thiết bị này.";
  }

  if (msg.includes("invalid api key") || msg.includes("invalid jwt")) {
    return "Khóa kết nối NEXT_PUBLIC_SUPABASE_ANON_KEY không hợp lệ hoặc không khớp với dự án trong NEXT_PUBLIC_SUPABASE_URL.";
  }

  if (msg.includes("database error saving new user")) {
    return "Lỗi Trigger cơ sở dữ liệu khi khởi tạo hồ sơ người dùng mới (`Database error saving new user`). Hãy chạy lại file `supabase/schema.sql` trong Supabase SQL Editor.";
  }

  if (
    msg.includes("otp_expired") ||
    msg.includes("email link is invalid or has expired")
  ) {
    return "Liên kết xác nhận Email đã hết hạn hoặc đã được sử dụng. Mời bạn đăng nhập trực tiếp.";
  }

  if (msg.includes("signup_disabled") || msg.includes("signups not allowed")) {
    return "Chức năng đăng ký tài khoản mới trên Supabase đang bị tắt trong Authentication Settings.";
  }

  return `Yêu cầu xác thực Supabase trả về lỗi: ${trimmed}`;
}
