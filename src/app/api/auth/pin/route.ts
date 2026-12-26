import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

interface UpdatePinBody {
  newPin?: string;
}

/**
 * POST /api/auth/pin
 * Đồng bộ Mã PIN 4 số mới lên Supabase Auth (user_metadata.parent_pin) và bảng profiles.
 */
export async function POST(request: NextRequest) {
  let body: UpdatePinBody = {};
  try {
    body = (await request.json()) as UpdatePinBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Dữ liệu Mã PIN gửi lên không hợp lệ." },
      { status: 400 }
    );
  }

  const newPin = (body.newPin ?? "").trim();
  if (!/^\d{4}$/.test(newPin)) {
    return NextResponse.json(
      { ok: false, error: "Mã khóa Cổng Phụ huynh phải gồm đúng 4 chữ số (0–9)." },
      { status: 400 }
    );
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, localOnly: true, pinCode: newPin });
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Phiên đăng nhập đã hết hạn, mời bạn đăng nhập lại." },
        { status: 401 }
      );
    }

    await supabase.auth.updateUser({
      data: {
        parent_pin: newPin,
        pin_code: newPin,
      },
    });

    // Thử cập nhật cả parent_pin lẫn pin_code; nếu DB cũ chỉ có cột pin_code thì fallback tự động
    const { error: bothColsErr } = await supabase
      .from("profiles")
      .update({
        pin_code: newPin,
        parent_pin: newPin,
      })
      .eq("id", user.id);

    if (bothColsErr) {
      await supabase
        .from("profiles")
        .update({ pin_code: newPin })
        .eq("id", user.id);
    }

    return NextResponse.json({ ok: true, pinCode: newPin });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Không thể đồng bộ Mã PIN mới lên Đám mây lúc này." },
      { status: 503 }
    );
  }
}
