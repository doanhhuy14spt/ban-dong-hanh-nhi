# BẢN KẾ HOẠCH TRIỂN KHAI CHI TIẾT & TASK CHECKLIST (PLAN.md)

- **Tên dự án:** Bạn Đồng Hành Nhí AI – Sàng lọc Rối loạn Phổ Tự kỷ (ASD) và Hỗ trợ Trẻ em 5 – 10 Tuổi Tích hợp Trí tuệ Nhân tạo
- **Tên không gian tương tác của trẻ:** Khu Vườn Tinh Tú
- **Tài liệu gốc tham chiếu duy nhất:** `MASTER_BLUEPRINT.md.docx` (Single Source of Truth)
- **Vai trò điều phối:** Kiến trúc sư Hệ thống (Lead Full-Stack Architect) trên Google Antigravity IDE
- **Nguyên tắc thực thi:** Triển khai tuần tự từng giai đoạn (Giai đoạn 1 → Giai đoạn 6); nghiệm thu trực quan trên trình duyệt ở cuối mỗi giai đoạn trước khi chuyển sang giai đoạn tiếp theo.

---

## PHẦN 1: KHÓA CHẶT KIẾN TRÚC, THƯ VIỆN & QUY TẮC KỸ THUẬT

### 1.1. Ngăn xếp công nghệ & Danh mục thư viện chuẩn (`package.json`)
- [x] **Nền tảng cốt lõi:** `next@16.4.2` (App Router + Turbopack mặc định), `react@19.3.0`, `react-dom@19.3.0`, `typescript@^5` (`"strict": true`, cấm tuyệt đối kiểu `any`).
- [x] **Giao diện & Biểu tượng:** `tailwindcss@^4`, `@tailwindcss/postcss@^4`, `lucide-react`. Khai báo `@import "tailwindcss";` và khối `@theme { ... }` trực tiếp trong `src/app/globals.css`. **Tuyệt đối không chạy `npx tailwindcss init -p` và không tạo `tailwind.config.ts` / `tailwind.config.js`.**
- [x] **Biểu đồ Radar 5 trục:** Thành phần `SkillRadarChart.tsx` bằng **SVG thuần tối ưu riêng cho React 19.3** (hiển thị sắc nét, hỗ trợ in PDF, không phát sinh xung đột thư viện cũ trên React 19.3).
- [x] **Cơ sở dữ liệu & Xác thực:** `@supabase/supabase-js`, `@supabase/ssr` (vận hành cơ chế Lưu trữ Kép: **Demo Mode `localStorage`** song song **Supabase Cloud PostgreSQL 7 bảng bật RLS**).
- [x] **Trí tuệ Nhân tạo (AI):** `@google/genai` với mô hình Flash tốc độ cao (`gemini-3.5-flash-lite` kèm dự phòng tự động `gemini-2.5-flash`) và `responseSchema` chặt chẽ (**tuyệt đối không dùng gói cũ `@google/generative-ai`**). Khóa `GEMINI_API_KEY` chỉ lưu ở máy chủ (`.env.local` / Vercel), tuyệt đối không có tiền tố `NEXT_PUBLIC_`.

### 1.2. Sáu Quy tắc Chống Lỗi Phiên bản (Anti-Hallucination Rules)
1. **Bất đồng bộ Next.js 16.4.2:** Luôn dùng `await` khi đọc `params`, `searchParams`, `cookies()`, `headers()` (ví dụ: `const { id } = await params;`).
2. **Kích hoạt Turbopack mặc định:** Sử dụng trình biên dịch Turbopack tích hợp sẵn của Next.js 16.
3. **Tailwind CSS v4 trực tiếp trong CSS:** Toàn bộ biến màu và phông chữ nằm trong `@theme` tại `src/app/globals.css`.
4. **Chuẩn React 19.3 hiện đại:** Ưu tiên Server Components; chỉ gắn `'use client'` ở thành phần tương tác trực tiếp; truyền `ref` trực tiếp như thuộc tính thông thường, không dùng `forwardRef`.
5. **SDK Gemini thế hệ mới (`@google/genai`):** Gọi độc quyền trong Route Handlers (`src/app/api/ai/.../route.ts`), luôn bọc `try/catch` kèm cơ chế **Offline Fallback** tự động.
6. **TypeScript 5 nghiêm ngặt:** `"strict": true`, không sử dụng `any`, đảm bảo `npm run build` đạt 0 lỗi.

### 1.3. Chuẩn Giao diện Dịu Giác quan (ASD-Friendly UI) & Đạo đức Y khoa
- [x] **Phông chữ tiếng Việt 100%:** Google Font **`Be Vietnam Pro`** (`vietnamese` subset) tròn rõ dấu thanh, không lỗi nhảy phông.
- [x] **Bảng mã màu Low-Sensory Palette:**
  - `--color-kid-bg: #F0F9FF` | `--color-kid-card: #FFFDF9` | `--color-kid-primary: #0284C7`
  - `--color-calm-teal: #0D9488` | `--color-star-amber: #F59E0B`
  - `--color-parent-navy: #1E3A8A` | `--color-parent-bg: #F8FAFC` | `--color-slate-ink: #1E293B`
  - **Cấm tuyệt đối:** Màu đỏ tươi `#FF0000` và mọi hiệu ứng nhấp nháy liên tục trên màn hình của trẻ.
- [x] **Vùng chạm & Cỡ chữ:** Cỡ chữ khu vực bé `18px–22px` (tiêu đề `24px–32px`), vùng chạm tối thiểu `56px × 56px` (`min-h-14 min-w-14`), bo góc lớn (`rounded-2xl`/`rounded-3xl`), khoảng cách tối thiểu `16px` (`gap-4`).
- [x] **Giọng đọc Tiếng Việt & Điều hòa chuyển động:** Web Speech API (`vi-VN`, `rate = 0.9`, `pitch = 1.05`) kèm 2 nút gạt thường trực **Bật/Tắt Tự động đọc** và **Bật/Tắt Giảm chuyển động (Reduced Motion)**.
- [x] **7 Tiêu chí ASD-Friendly UI bắt buộc:**
  1. Không tự động phát nhạc nền hoặc âm thanh lớn khi vừa mở trang.
  2. Không hiển thị đồng hồ đếm ngược gây áp lực thời gian.
  3. Không phát âm thanh báo sai chói tai và không tô viền đỏ khi trẻ chọn chưa đúng.
  4. Mọi hoạt động đều có **Thanh Lịch Trình Trực Quan** báo rõ số bước.
  5. Nút **Góc Bình Yên** cố định góc dưới bên phải, mở ngay với 1 lần chạm.
  6. **Cổng Khóa Phụ Huynh (Parent Gate)** ngăn trẻ vô tình vào khu vực điểm số và báo cáo.
  7. Mọi nút lựa chọn của trẻ đều có cả **hình minh họa trực quan** kèm chữ tiếng Việt chuẩn mực.
- [x] **Tuyên bố Đạo đức & Miễn trừ Trách nhiệm Y khoa:** Bắt buộc hiển thị rõ ràng trên mọi trang sàng lọc và báo cáo kết quả trong Cổng Phụ huynh; AI tuyệt đối không đưa ra kết luận chẩn đoán bệnh lý.

---

## PHẦN 2: LỘ TRÌNH THỰC THI CHI TIẾT 6 GIAI ĐOẠN

### GIAI ĐOẠN 1: Khởi tạo Khung Dự án, Giao diện Dịu Giác quan và Góc Bình Yên

#### A. Mục tiêu đầu ra cụ thể
- Khởi tạo dự án Next.js `16.4.2`, React `19.3.0`, TypeScript `5`, Tailwind CSS `v4` (`@theme` trong `src/app/globals.css`), `lucide-react` và phông chữ `Be Vietnam Pro`.
- Thiết kế Trang chủ giới thiệu ấm áp, khung **Cổng Phụ huynh** (`#1E3A8A`), khung **Khu Vườn Tinh Tú** (`#F0F9FF`) và hộp thoại **Cổng Khóa Phụ Huynh** (giải phép tính người lớn hoặc nhập PIN 4 số).
- Lập trình hoàn chỉnh tiện ích **Góc Bình Yên** (Bong bóng hơi thở chu kỳ **4 giây hít vào – 2 giây giữ nhịp – 4 giây thở ra**, âm chuông gió êm nhẹ tùy chọn và **Nhiệt kế Cảm xúc 5 mức**) cùng thanh bật/tắt Tự động đọc và Giảm chuyển động.

#### B. Danh sách tệp tin khởi tạo / cập nhật
- [x] `[NEW]` `package.json`
- [x] `[NEW]` `tsconfig.json`
- [x] `[NEW]` `next.config.ts`
- [x] `[NEW]` `postcss.config.mjs`
- [x] `[NEW]` `.gitignore`
- [x] `[NEW]` `.env.example`
- [x] `[NEW]` `src/types/index.ts`
- [x] `[NEW]` `src/app/globals.css`
- [x] `[NEW]` `src/app/layout.tsx`
- [x] `[NEW]` `src/app/page.tsx`
- [x] `[NEW]` `src/app/parent/layout.tsx`
- [x] `[NEW]` `src/app/parent/dashboard/page.tsx`
- [x] `[NEW]` `src/app/kids/layout.tsx`
- [x] `[NEW]` `src/app/kids/page.tsx`
- [x] `[NEW]` `src/components/common/TouchButton.tsx`
- [x] `[NEW]` `src/components/common/SensoryToolbar.tsx`
- [x] `[NEW]` `src/components/kids/CalmCornerModal.tsx`
- [x] `[NEW]` `src/components/kids/ParentGateModal.tsx`
- [x] `[NEW]` `src/components/parent/MedicalDisclaimerBox.tsx`
- [x] `[NEW]` `public/illustrations/world-icons.svg`
- [x] `[NEW]` `public/sounds/README.md`

#### C. Rủi ro kỹ thuật cần tránh
- Tuyệt đối không tạo `tailwind.config.ts` hay cú pháp Tailwind v3 cũ; khai báo toàn bộ token màu trong `@theme` của `src/app/globals.css`.
- Tránh lỗi Hydration Mismatch trên React 19.3 khi đọc trạng thái thanh công cụ giác quan từ `localStorage` (chỉ đồng bộ sau khi thành phần đã mount ở Client).
- Trên Windows PowerShell 5.1, sử dụng `npm.cmd` / `npx.cmd` để không bị chặn bởi chính sách thực thi `.ps1`.

#### D. Checklist nghiệm thu trực quan cho Chủ sản phẩm
- [ ] Mở `http://localhost:3000`, kiểm tra màu sắc dịu mắt và phông chữ tiếng Việt `Be Vietnam Pro` tròn nét, không lỗi dấu.
- [ ] Vào **Khu Vườn Tinh Tú** (`/kids`), xác nhận không có nhạc tự động phát và không có hiệu ứng nhấp nháy.
- [ ] Chạm đám mây **Góc Bình Yên** ở góc dưới phải: kiểm tra bong bóng phồng – giữ – xẹp êm ái theo nhịp 4s–2s–4s và chạm thử 5 mức Nhiệt kế Cảm xúc.
- [ ] Thử bật công tắc **Giảm chuyển động** và xác nhận chuyển động dừng êm ái.
- [ ] Bấm nút quay về **Cổng Phụ huynh** ở góc trên trái: thử nhập sai phép tính (ứng dụng nhẹ nhàng đưa về màn hình chơi, không báo đỏ) rồi nhập đúng để mở khóa thành công.

---

### GIAI ĐOẠN 2: Xây dựng Hồ sơ Bé, Bộ Sàng lọc 25 Câu và Biểu đồ Radar (Chế độ Dùng thử)

#### A. Mục tiêu đầu ra cụ thể
- Số hóa trọn vẹn **25 câu hỏi sàng lọc chuẩn hóa tiếng Việt** chia 5 nhóm kỹ năng kèm ví dụ đời thường tại `src/data/screening-questions.ts`.
- Xây dựng màn hình **Tạo & Cập nhật Hồ sơ Bé** (nhóm tuổi `5-6`, `7-8`, `9-10`; sở thích *Khủng long, Tàu hỏa, Vũ trụ, Mèo con, Âm nhạc*; nhạy cảm giác quan; mã PIN 4 số) và nút nạp nhanh hồ sơ mẫu **"Bé Minh An – 7 tuổi – Yêu thích Khủng long"**.
- Lập trình giao diện sàng lọc 5 bước (5 câu/bước), công thức chấm điểm đa chiều ($D_k$, $S$, quy đổi độ vững vàng $V_k = \text{round}((1 - D_k/15) \times 100)$), phân tầng 3 ngưỡng định hướng (*Xanh Ngọc 0–20*, *Vàng Ấm 21–38*, *Xanh Dương Đậm 39–75* kèm lưu ý khi có trục $D_k \ge 10$) và **Biểu đồ Radar 5 trục** trên `localStorage`.

#### B. Danh sách tệp tin khởi tạo / cập nhật
- [x] `[MODIFY]` `src/types/index.ts`
- [x] `[NEW]` `src/data/screening-questions.ts`
- [x] `[NEW]` `src/lib/scoring/screening-scorer.ts`
- [x] `[NEW]` `src/lib/storage/demo-storage.ts`
- [x] `[NEW]` `src/lib/storage/index.ts`
- [x] `[NEW]` `src/components/parent/ScreeningQuestionCard.tsx`
- [x] `[NEW]` `src/components/parent/SkillRadarChart.tsx`
- [x] `[NEW]` `src/components/parent/SupportTierBadge.tsx`
- [x] `[NEW]` `src/components/parent/ReportDetailClient.tsx`
- [x] `[NEW]` `src/app/parent/child-profile/page.tsx`
- [x] `[NEW]` `src/app/parent/screening/page.tsx`
- [x] `[MODIFY]` `src/app/parent/dashboard/page.tsx`
- [x] `[NEW]` `src/app/parent/reports/[id]/page.tsx`

#### C. Rủi ro kỹ thuật cần tránh
- Bắt buộc quy đổi điểm thô $D_k \in [0, 15]$ sang độ vững vàng $V_k \in [0, 100]$ trước khi vẽ lên Biểu đồ Radar để vùng mở rộng ra ngoài phản ánh điểm mạnh tích cực của trẻ.
- Không bỏ sót cảnh báo chuyên môn khi có bất kỳ lĩnh vực đơn lẻ nào đạt $D_k \ge 10$.
- Tuân thủ `const { id } = await params;` tại trang động `src/app/parent/reports/[id]/page.tsx` trên Next.js 16.4.2.

#### D. Checklist nghiệm thu trực quan cho Chủ sản phẩm
- [ ] Bấm 1 nút nạp hồ sơ mẫu **"Bé Minh An – 7 tuổi – Yêu thích Khủng long"** và xem ngay Biểu đồ Radar 5 trục cùng kết quả minh họa.
- [ ] Tự tạo mới một hồ sơ trẻ, thực hiện trọn vẹn 25 câu hỏi qua 5 bước nhẹ nhàng, kiểm tra các ví dụ đời thường và Hộp Miễn trừ Trách nhiệm Y khoa hiển thị đầy đủ.
- [ ] Nhấn Hoàn thành và kiểm tra Biểu đồ Radar 5 góc cùng khung phân tầng định hướng hiển thị rõ ràng, chính xác.

---

### GIAI ĐOẠN 3: Xây dựng 4 Hoạt động Trò chơi Tương tác và Giọng đọc Tiếng Việt

#### A. Mục tiêu đầu ra cụ thể
- Xây dựng bộ phát giọng đọc tiếng Việt tự động (`src/lib/speech/tts.ts`, mã `vi-VN`, `rate = 0.9`, `pitch = 1.05`) và tự động cá nhân hóa độ khó theo 3 nhóm tuổi (`5-6`, `7-8`, `9-10`).
- Lập trình hoàn chỉnh 4 hoạt động trong Khu Vườn Tinh Tú:
  1. **Thám Tử Cảm Xúc** (`emotion-detective`)
  2. **Câu Chuyện Của Mình** (`social-stories` với kho 10 câu chuyện xã hội Việt Nam chạy ngoại tuyến)
  3. **Vũ Điệu Đổi Luật Vui Vẻ** (`rule-switch-dance` gồm 3 chặng / 11 lượt thẻ: Màu sắc → Hình dạng → Ánh mắt Bạn Thỏ)
  4. **Khu Vườn Sao Ánh Sáng** (`star-garden` tưới cây nở hoa & sưu tầm phần thưởng không cạnh tranh)
- Kết nối bộ ghi nhận ngầm 4 chỉ số hành vi thực tế ($R_e, F_s, T_r, C_b$) cập nhật trực tiếp lên Bảng điều khiển của Phụ huynh.

#### B. Danh sách tệp tin khởi tạo / cập nhật
- [x] `[MODIFY]` `src/types/index.ts`
- [x] `[NEW]` `src/lib/speech/tts.ts`
- [x] `[NEW]` `src/lib/scoring/game-metrics.ts`
- [x] `[NEW]` `src/data/emotion-cards.ts`
- [x] `[NEW]` `src/data/fallback-stories.ts`
- [x] `[NEW]` `src/components/common/VisualScheduleBar.tsx`
- [x] `[NEW]` `src/components/common/SpeakButton.tsx`
- [x] `[NEW]` `src/components/kids/StoryIllustration.tsx`
- [x] `[NEW]` `src/components/parent/BehaviorMetricsPanel.tsx`
- [x] `[MODIFY]` `src/app/kids/page.tsx`
- [x] `[NEW]` `src/app/kids/emotion-detective/page.tsx`
- [x] `[NEW]` `src/app/kids/social-stories/page.tsx`
- [x] `[NEW]` `src/app/kids/rule-switch-dance/page.tsx`
- [x] `[NEW]` `src/app/kids/star-garden/page.tsx`
- [x] `[MODIFY]` `src/lib/storage/demo-storage.ts`
- [x] `[MODIFY]` `src/app/parent/dashboard/page.tsx`

#### C. Rủi ro kỹ thuật cần tránh
- Chỉ bắt đầu đo thời gian phản hồi `response_time_ms` ($T_r$) sau khi giọng đọc tiếng Việt đã phát xong câu hỏi, tránh tính nhầm thời gian trẻ đang lắng nghe.
- Xử lý an toàn Web Speech API khi chạy SSR hoặc trên thiết bị chưa cài giọng đọc `vi-VN` (luôn hiển thị văn bản cỡ lớn rõ dấu và không bao giờ văng lỗi).
- Đảm bảo 100% phản hồi khi trẻ chọn chưa phù hợp chỉ làm mờ nhẹ thẻ và gợi ý ấm áp, không báo đỏ hay phát âm thanh gay gắt.

#### D. Checklist nghiệm thu trực quan cho Chủ sản phẩm
- [ ] Đóng vai trẻ nhỏ bấm nút Loa nghe giọng đọc tiếng Việt ở từng trò chơi; thử chọn phương án chưa phù hợp để xác nhận ứng dụng chỉ gợi ý dịu dàng.
- [ ] Chơi trọn vẹn 1 ván ở cả 3 trò chơi tương tác và ghé **Khu Vườn Sao Ánh Sáng** đổi thưởng tưới cây / mở khóa bộ sưu tập.
- [ ] Mở khóa sang **Cổng Phụ huynh** kiểm tra số Sao Ánh Sáng và 4 chỉ số hành vi phiên chơi ($R_e, F_s, T_r, C_b$) đã cập nhật đầy đủ.

---

### GIAI ĐOẠN 4: Kết nối Cơ sở Dữ liệu Đám mây Supabase PostgreSQL và Đăng nhập

#### A. Mục tiêu đầu ra cụ thể
- Xuất đầy đủ `supabase/schema.sql` (7 bảng dữ liệu cốt lõi + chính sách bảo mật cấp độ dòng **RLS** trên toàn bộ 7 bảng) và `supabase/seed.sql` (25 câu hỏi sàng lọc chuẩn hóa).
- Xây dựng trang **Đăng ký** và **Đăng nhập** tiếng Việt cho Phụ huynh / Giáo viên.
- Kích hoạt đồng bộ đám mây Supabase Cloud song song với **Chế độ Dùng thử Nhanh (Demo Mode)** cho khách chưa đăng nhập.

#### B. Danh sách tệp tin khởi tạo / cập nhật
- [x] `[NEW]` `supabase/schema.sql`
- [x] `[NEW]` `supabase/seed.sql`
- [x] `[NEW]` `src/lib/supabase/client.ts`
- [x] `[NEW]` `src/lib/supabase/server.ts`
- [x] `[NEW]` `src/lib/storage/supabase-storage.ts`
- [x] `[MODIFY]` `src/lib/storage/index.ts`
- [x] `[NEW]` `src/app/auth/callback/route.ts`
- [x] `[NEW]` `src/app/(auth)/login/page.tsx`
- [x] `[NEW]` `src/app/(auth)/register/page.tsx`
- [x] `[MODIFY]` `src/app/parent/layout.tsx`

#### C. Rủi ro kỹ thuật cần tránh
- Bảo vệ ứng dụng không bị lỗi trắng trang khi chưa điền khóa `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (tự động giữ ứng dụng ở Demo Mode kèm thông báo hướng dẫn thân thiện).
- Bắt buộc kích hoạt RLS chặt chẽ trên cả 7 bảng (`auth.uid() = id` cho `profiles`, kiểm tra quyền sở hữu `parent_id` cho 5 bảng dữ liệu trẻ em, và chỉ cho phép `SELECT` công khai với `screening_questions`).
- Sử dụng `await cookies()` bên trong `src/lib/supabase/server.ts` theo chuẩn Next.js 16.4.2.

#### D. Checklist nghiệm thu trực quan cho Chủ sản phẩm
- [x] Tạo dự án Supabase (Singapore), chạy `supabase/schema.sql` và `supabase/seed.sql` trong SQL Editor báo **Success**, dán 2 thông số API vào `.env.local`.
- [ ] Đăng ký tài khoản Phụ huynh mới, tạo hồ sơ bé, làm sàng lọc và tải lại trang để kiểm tra dữ liệu lưu trữ bền vững trên đám mây.
- [ ] Kiểm tra nút **Trải nghiệm Mẫu Ngay** ở trang chủ vẫn hoạt động bình thường khi chưa đăng nhập.

---

### GIAI ĐOẠN 5: Tích hợp Trí tuệ Nhân tạo Google Gemini API

#### A. Mục tiêu đầu ra cụ thể
- Tích hợp gói chính thức `@google/genai` (mô hình `gemini-2.5-flash`) thông qua 2 cổng máy chủ bảo mật:
  - `/api/ai/generate-story`: Sáng tác Câu Chuyện Xã Hội Tương Tác 4 cảnh theo đúng sở thích riêng của bé (`SocialStoryResponseSchema`).
  - `/api/ai/generate-report`: Phân tích đối chiếu đa chiều giữa bảng hỏi phụ huynh và hành vi trò chơi của bé, xuất báo cáo tư vấn kèm **5 hoạt động thực hành tại nhà không dùng màn hình** (`ParentInsightReportSchema`).
- Tích hợp nút **"Sáng Tác Truyện Mới Theo Sở Thích Của Bé"**, nút **"Tạo Báo Cáo Phân Tích AI Chuyên Sâu"** (hỗ trợ **In / Lưu bản PDF sạch đẹp**) và cơ chế **Offline Fallback** tự động khi chưa có `GEMINI_API_KEY` hoặc mất mạng.

#### B. Danh sách tệp tin khởi tạo / cập nhật
- [x] `[NEW]` `src/lib/ai/prompts.ts`
- [x] `[NEW]` `src/lib/ai/schemas.ts`
- [x] `[NEW]` `src/lib/ai/gemini-client.ts`
- [x] `[NEW]` `src/lib/ai/offline-fallback.ts`
- [x] `[NEW]` `src/app/api/ai/generate-story/route.ts`
- [x] `[NEW]` `src/app/api/ai/generate-report/route.ts`
- [x] `[MODIFY]` `src/app/kids/social-stories/page.tsx`
- [x] `[MODIFY]` `src/components/parent/ReportDetailClient.tsx` & `src/app/parent/reports/[id]/page.tsx`
- [x] `[MODIFY]` `src/app/globals.css`

#### C. Rủi ro kỹ thuật cần tránh
- Tuyệt đối giữ kín `GEMINI_API_KEY` ở phía máy chủ (không có tiền tố `NEXT_PUBLIC_`), không cài gói cũ `@google/generative-ai`.
- Bọc toàn bộ lời gọi Gemini trong `try/catch` chuyển tiếp mượt sang `offline-fallback.ts` để trẻ không bao giờ gặp thông báo lỗi kỹ thuật.
- Hậu kiểm dữ liệu JSON đầu ra đảm bảo tuyệt đối không có ngôn từ chẩn đoán bệnh lý và luôn đính kèm tuyên bố miễn trừ trách nhiệm y khoa.

#### D. Checklist nghiệm thu trực quan cho Chủ sản phẩm
- [x] Dán `GEMINI_API_KEY` vào `.env.local` (đã kiểm chứng kết nối thực tế phản hồi JSON tiếng Việt thành công sau ~2.9 giây), vào **Câu Chuyện Của Mình** bấm **Sáng Tác Truyện Mới Theo Sở Thích Của Bé** và kiểm tra truyện mới 4 cảnh gắn đúng sở thích của con.
- [ ] Vào **Cổng Phụ huynh → Báo cáo**, bấm **Tạo Báo Cáo Phân Tích AI Chuyên Sâu**, đọc phần đối chiếu đa chiều, 5 bài tập tại nhà và thử xuất bản in **PDF** sạch đẹp.
- [x] Kiểm tra trạng thái không mạng / chưa có khóa vẫn tự động trả về truyện mẫu dự phòng êm ái.

---

### GIAI ĐOẠN 6: Kiểm định Chất lượng, Đẩy mã nguồn lên GitHub và Xuất bản ra Vercel

#### A. Mục tiêu đầu ra cụ thể
- Kiểm định toàn bộ kiểu dữ liệu TypeScript (`strict: true`), chạy thành công 100% lệnh đóng gói `npm run build` không còn bất kỳ lỗi hay cảnh báo nào.
- Kiểm tra an toàn tuyệt đối tệp `.gitignore` (loại trừ `.env.local`), khởi tạo Git, đẩy mã nguồn lên kho GitHub riêng tư (`ban-dong-hanh-nhi-ai`) và hướng dẫn xuất bản trực tuyến lên Vercel (`.vercel.app`).

#### B. Danh sách tệp tin khởi tạo / cập nhật
- [ ] `[MODIFY]` `.gitignore`
- [ ] `[MODIFY]` `.env.example`
- [ ] `[NEW]` `README.md`
- [ ] `[MODIFY]` Rà soát và xử lý triệt để mọi cảnh báo (nếu có) trên toàn bộ cây thư mục `src/` khi đóng gói sản phẩm.

#### C. Rủi ro kỹ thuật cần tránh
- Kiểm tra bằng `git check-ignore -v .env.local` trước khi commit để đảm bảo không bao giờ lộ khóa Supabase hay Gemini lên GitHub.
- Sử dụng đường dẫn thực thi Git chuẩn trên máy Windows (`C:\Program Files\Git\cmd\git.exe`) nếu biến môi trường phiên lệnh chưa tự nhận `git`.
- Rà soát các trang động App Router để quá trình đóng gói trên máy chủ Vercel thành công ngay từ lần Deploy đầu tiên.

#### D. Checklist nghiệm thu trực quan cho Chủ sản phẩm
- [ ] Xác nhận lệnh `npm run build` hoàn tất 100% không báo lỗi.
- [ ] Cung cấp đường dẫn kho GitHub Private `ban-dong-hanh-nhi-ai`, kiểm tra mã nguồn đã được tải lên đầy đủ và không chứa `.env.local`.
- [ ] Kết nối kho GitHub với Vercel, khai báo 3 biến môi trường (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GEMINI_API_KEY`) và nhấn **Deploy**.
- [ ] Truy cập đường dẫn `.vercel.app` thực tế trên điện thoại, máy tính bảng và máy tính để nghiệm thu tổng thể toàn bộ dự án.

---

## PHẦN 3: BẢN NÂNG CẤP TOÀN DIỆN v2.0 (TÂM LÝ HỌC CHUYÊN SÂU & THUẦN VIỆT 100%)

- [x] **Trụ cột 1 – Ngôn ngữ Tiếng Việt Thuần Khiết 100%:** Việt hóa toàn bộ nhãn giao diện quản trị và khóa quy tắc danh xưng, nhân vật, bối cảnh thuần Việt trong `src/lib/ai/prompts.ts`.
- [x] **Trụ cột 2 – Giọng Đọc Tiếng Việt Kép & Âm Hiệu Mộc Cầm Ngũ Cung:** Tích hợp cổng `/api/ai/tts` (Gemini Audio WAV 24kHz dự phòng khi thiết bị thiếu giọng `vi-VN`, chặn giọng `en-US` đọc chữ Việt), bộ âm hiệu mộc cầm `src/lib/speech/sound-effects.ts`, chọn tốc độ đọc và lời dẫn nhịp thở tiếng Việt 4s–2s–4s trong Góc Bình Yên.
- [x] **Trụ cột 3 – Tranh Màu Nước Bối Cảnh Việt Nam & Minh Họa Tương Tác Lâm Sàng:** Bộ 6 bức tranh màu nước trường học – gia đình Việt Nam (`public/illustrations/scenes/*.jpg`), Chân dung Kính lúp Thám tử Cảm xúc (`InteractiveFacePortrait.tsx`), Bạn Thỏ xoay đồng tử mắt thật (`RabbitGazeStage.tsx`) và 6 loài hoa Việt Nam sinh trưởng 3 giai đoạn.
- [x] **Trụ cột 4 – Bảng 12 Thẻ Nói Giúp Con (AAC Tiếng Việt):** Trang `/kids/communication-cards` kèm chế độ phóng lớn thẻ và đọc mẫu câu tiếng Việt lễ phép.
- [x] **Trụ cột 5 – So Sánh Tiến Bộ Dọc, Nhật Ký Thực Hành & Phiếu Gửi Cô Giáo:** Biểu đồ Mạng Nhện đối chiếu 2 lần sàng lọc, đánh dấu buổi thực hành 5 bài tập tại nhà và in riêng 1 trang A4 **Phiếu Thấu Hiểu Bé Gửi Cô Giáo** (ẩn 100% điểm số sàng lọc nhạy cảm).

---

## PHẦN 4: BẢN MỞ RỘNG TOÀN DIỆN v3.0 (8 HOẠT ĐỘNG TÂM LÝ HỌC CHO BÉ & 4 TRỢ LÝ AI CHUYÊN SÂU)

- [x] **Hoạt động mới #5 – Đoàn Tàu Thói Quen Vui Vẻ (`/kids/routine-train`):** Rèn luyện chức năng điều hành & sắp xếp trình tự thời gian (TEACCH Trái sang Phải) qua 5 thói quen hằng ngày của trẻ Việt Nam (phân bậc 3 toa cho 5–6 tuổi, 4 toa cho 7–10 tuổi).
- [x] **Hoạt động mới #6 – Trạm Chuyền Bóng Trò Chuyện (`/kids/chat-ball-station`):** Rèn luyện giao tiếp ngữ dụng qua lại hai chiều qua bàn chuyền bóng trực quan 4 lượt liên tiếp với bạn học.
- [x] **Hoạt động mới #7 – Lăng Kính Hiểu Ý Bạn Bè (`/kids/meaning-prism`):** Giải mã các câu ví von tiếng Việt dễ gây hiểu nhầm theo nghĩa đen (*“dễ như ăn kẹo”, “tươi như hoa”, “đói meo”*) nhờ cặp thẻ so sánh nghĩa đen hài hước và manh mối nét mặt – giọng nói.
- [x] **Hoạt động mới #8 – Dàn Nhạc Chuông Gió Tinh Tú (`/kids/wind-chime-orchestra`):** Giàn 5 thanh chuông tre ngũ cung Web Audio êm dịu (`<= 0.055` biên độ), thanh kéo bé tự làm chủ độ êm âm thanh, chế độ *Hòa Nhịp Tinh Tú* và *Thước đo âm lượng giọng nói theo không gian*.
- [x] **Bản đồ 3 Góc Khám Phá Dịu Giác Quan (`/kids`):** Tái cấu trúc Khu Vườn Tinh Tú thành 3 góc chuyên đề thoáng mắt (*Góc 1: Cảm Xúc & Kết Bạn*, *Góc 2: Linh Hoạt & Thói Quen Tốt*, *Góc 3: Giác Quan & Vườn Bình Yên*) để mỗi màn hình chỉ hiển thị 3–4 thẻ lớn không gây quá tải thị giác.
- [x] **Trợ lý AI Số 3 – Cố Vấn Đồng Hành Tình Huống 24/7 (`/parent/ai-coach` & `/api/ai/parent-coach`):** Phân tích nguyên nhân giác quan – tâm lý, đưa ra 3 bước xử lý bình tĩnh ngay tại chỗ, nguyên văn câu nói mẫu tiếng Việt dịu dàng và chiến lược phòng ngừa cá nhân hóa theo hồ sơ bé (kèm Offline Fallback 100%).
- [x] **Trợ lý AI Số 4 – Người Bạn Chuẩn Bị Sự Kiện Mới / Hành Trang Tinh Tú (`/kids/event-prep-buddy` & `/api/ai/visual-prep`):** Tạo hành trình báo trước trực quan 4 bước kèm góc giác quan an toàn, câu thần chú bình tĩnh có giọng đọc tiếng Việt và thưởng +5 Sao Ánh Sáng khi bé sẵn sàng đủ 4 bước.
