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

/**
 * Việt hóa toàn diện và thân thiện mọi mã lỗi từ Supabase Auth & Fetch API,
 * tuyệt đối không để hiển thị chuỗi tiếng Anh thô `Failed to fetch` ra giao diện Phụ huynh / Giáo viên.
 */
export function translateSupabaseAuthError(rawMessage: string): string {
  const trimmed = (rawMessage || "").trim();
  const msg = trimmed.toLowerCase();

  if (!trimmed || isSupabaseNetworkOrConfigError(trimmed)) {
    return "Không kết nối được tới Đám mây Supabase (có thể biến môi trường trên Vercel chưa khớp hoặc dự án Supabase đang ở trạng thái tạm nghỉ / Paused). Bạn có thể tiếp tục ngay với Hồ sơ Lưu trên thiết bị này bằng nút bên dưới!";
  }

  if (msg.includes("invalid login credentials")) {
    return "Email hoặc mật khẩu chưa chính xác (lưu ý kiểm tra bộ gõ tiếng Việt khi nhập mật khẩu).";
  }

  if (msg.includes("user already registered") || msg.includes("already been registered")) {
    return "Email này đã được đăng ký, mời bạn chuyển sang Đăng nhập.";
  }

  if (msg.includes("email not confirmed")) {
    return "Tài khoản cần xác nhận email (mời kiểm tra hộp thư đến / Spam) hoặc tắt yêu cầu Confirm Email trong Supabase Auth.";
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
    return "Hệ thống gửi email xác nhận của Supabase đang tạm giới hạn số lượt. Bạn có thể tắt yêu cầu Confirm Email trong Supabase Auth hoặc tiếp tục ngay với Hồ sơ Lưu trên thiết bị này!";
  }

  if (msg.includes("invalid api key") || msg.includes("invalid jwt")) {
    return "Khóa kết nối NEXT_PUBLIC_SUPABASE_ANON_KEY chưa chính xác hoặc bị dư ký tự lạ. Bạn có thể kiểm tra lại trên Vercel hoặc tiếp tục ngay với Hồ sơ Lưu trên thiết bị này!";
  }

  if (msg.includes("otp_expired") || msg.includes("email link is invalid or has expired")) {
    return "Liên kết xác nhận Email đã hết hạn hoặc đã được sử dụng. Mời bạn đăng nhập trực tiếp.";
  }

  if (msg.includes("signup_disabled") || msg.includes("signups not allowed")) {
    return "Chức năng đăng ký tài khoản mới trên Supabase đang tạm khóa.";
  }

  return "Kết nối xác thực Đám mây chưa phản hồi như mong đợi. Mời bạn thử lại hoặc tiếp tục ngay với Hồ sơ Lưu trên thiết bị này.";
}
