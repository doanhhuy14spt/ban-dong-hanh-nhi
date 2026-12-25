# 🌟 Bạn Đồng Hành Nhí AI – Khu Vườn Tinh Tú

**Ứng dụng AI sàng lọc sơ bộ và hỗ trợ phát triển kỹ năng xã hội – cảm xúc thân thiện giác quan dành cho trẻ em phổ tự kỷ từ 5–10 tuổi.**

---

## ✨ Tính năng nổi bật

1. **Hệ thống Sàng lọc Sơ bộ & Báo cáo Đa chiều cho Phụ huynh:**
   - Bộ câu hỏi quan sát hành vi theo lứa tuổi kết hợp chỉ số tương tác thực tế từ các trò chơi của bé.
   - Trợ lý AI tư vấn phụ huynh (Parent Coach AI) & xuất **Phiếu Thấu Hiểu Bé Gửi Cô Giáo** chuẩn trang in A4.
2. **Khu Vườn Tinh Tú – 10 Trạm Thực Hành Tương Tác 3D Dịu Giác Quan (`/kids`):**
   - **Chặng 1 – Thám Tử Cảm Xúc:** Truyện tranh tương tác kính lúp 3D nhận diện biểu cảm và chọn món quà sẻ chia.
   - **Chặng 2 – Trạm Chuyền Bóng Trò Chuyện:** Luyện hội thoại luân phiên 4 lượt (1 người cùng Cún hoặc 2 người đối diện cùng Bố Mẹ).
   - **Chặng 3 – Lăng Kính Hiểu Ý Bạn Bè:** Quét lăng kính cầu vồng 2.5D giải mã câu nói ví von và ngữ cảnh tiếng Việt.
   - **Chặng 4 – Câu Chuyện Của Mình (Trợ lý AI):** Kho truyện mẫu và sáng tác câu chuyện xã hội 4 cảnh cá nhân hóa theo sở thích của bé.
   - **Chặng 5 – Đoàn Tàu Thói Quen Vui Vẻ:** Lắp ghép 4 toa nam châm vật lý theo trình tự sinh hoạt từ sáng tới giờ đi ngủ.
   - **Chặng 6 – Vũ Điệu Đổi Luật Vui Vẻ:** Luyện tính linh hoạt nhận thức (đổi luật Màu sắc ➔ Hình dạng) và đọc hướng ánh mắt (Joint Attention).
   - **Chặng 7 – Hành Trang Sự Kiện Mới (Trợ lý AI):** Xếp ba lô bảo bối giác quan, đi qua 4 trạm radar và thực hành Khiên Ánh Sáng hít thở.
   - **Chặng 8 – Dàn Nhạc Chuông Gió Tinh Tú:** Nhạc viện 2 quãng tám (`C4–C6`) với 4 nhạc cụ (Đàn T'rưng Tre, Đại Dương Cầm Mây, Đàn Đá Pha Lê, Kalimba Sao Mai) kèm chế độ *Gió Thì Thầm* êm tai.
   - **Chặng 9 – Khu Vườn Sao Ánh Sáng:** Tưới hoa bằng những Ngôi Sao Ánh Sáng bé tích lũy được.
   - **Tiện ích – Bảng 12 Thẻ Nói Giúp Con (AAC 3D):** Thẻ giao tiếp trực quan tiếng Việt 1 chạm, phóng lớn toàn màn hình, Karaoke tập nói theo, ghép câu đôi và tập phản xạ tình huống.
3. **Ốc Đảo Góc Bình Yên Toàn Cục (`Góc Bình Yên`):**
   - Không gian sương mù hạ độ chói (*Sương Sớm / Sương Đêm*), Đóa Sen dẫn thở chuẩn nhịp `4-2-4` và Nhiệt kế Cảm xúc kết nối thông minh với Thẻ Nói Giúp Con.

---

## 🛠️ Kiến trúc Kỹ thuật

- **Frontend & Full-Stack:** Next.js `16.4.2` (App Router), React `19.3.0`, TypeScript `5` (`strict: true`), Tailwind CSS `v4`.
- **Cơ sở dữ liệu & Đồng bộ:** Lưu trữ kép `localStorage` (Demo/Offline Mode) song song **Supabase Cloud PostgreSQL + RLS** (`@supabase/supabase-js`, `@supabase/ssr`).
- **Trí tuệ Nhân tạo:** **Google Gemini SDK** thế hệ mới (`@google/genai`) kèm cơ chế Offline Fallback an toàn 100% tiếng Việt.
- **Âm thanh & Giọng nói:** Web Speech API (`vi-VN`) + bộ tổng hợp âm thanh thời gian thực Web Audio API êm dịu giác quan.

---

## 🚀 Hướng dẫn Cài đặt & Chạy Cục bộ

1. **Cài đặt thư viện:**
   ```bash
   npm install
   ```

2. **Thiết lập biến môi trường:**
   Sao chép tệp `.env.example` thành `.env.local` và điền các khóa cấu hình:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   GEMINI_API_KEY=your_google_gemini_api_key
   ```

3. **Khởi chạy máy chủ phát triển:**
   ```bash
   npm run dev
   ```
   Mở trình duyệt tại [http://localhost:3000](http://localhost:3000).

4. **Kiểm tra kiểu dữ liệu & Build Production:**
   ```bash
   npm run typecheck
   npm run build
   ```
