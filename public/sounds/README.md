# Thư mục Âm thanh Dịu Giác quan (`public/sounds`)

Theo tiêu chuẩn **ASD-Friendly UI (Hạng mục 7.4)**:
1. Tuyệt đối **không tự động phát nhạc nền** hoặc hiệu ứng âm thanh lớn khi vừa mở trang.
2. Âm thanh chuông gió dịu nhẹ trong **Góc Bình Yên** được tổng hợp trực tiếp bằng **Web Audio API** (tần số sóng sin êm dịu 528 Hz & 660 Hz với biên độ rất nhỏ `gain <= 0.04`) và **chỉ phát khi người dùng chủ động bật nút Chuông gió êm dịu** trong Góc Bình Yên.
3. Bạn cũng có thể bổ sung tệp âm thanh `.mp3` / `.ogg` tùy chọn vào thư mục này nếu muốn mở rộng về sau.
