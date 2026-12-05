# Bản 0.69.0: tối ưu bảng cho điện thoại

Yêu cầu: tối ưu giao diện cho điện thoại, toàn bộ bảng trong game.

## Kiểm tra trước
Đo 43 bảng ở 360×640 và 390×844: không bảng nào tràn ngang hay ra ngoài màn hình. Lỗi thật là chữ 7–9 px (vì cỡ chữ tính theo `--u`), nút 23–30 px, thanh kéo cao 8 px.

## Sửa (`src/screens/screens.css`)
- Mọi `font-size: calc(N * var(--u))` với N ≤ 34 (226 chỗ) thành `max(var(--fs-min), ...)`, `--fs-min` = 11px.
- Khối cuối tệp: `--tap-min` = 40px cho nút, nút −/+ , nút Mặc cả, tab; nút X tối thiểu 36px; thanh kéo cao 28px; ô nhập và ô chọn cao 40px, chữ 16px (iOS không tự phóng to).
- Sau sửa: 0 chữ dưới 11 px, 0 tràn ngang ở 360 và 390. Còn vài nút cao 35px (nút X trong đầu bảng, nút dài), chấp nhận được.
- Bảng chưa đo vì cần ngữ cảnh riêng: Tổng kết ngày, Pha chế, Sự kiện, Nhiệm vụ, Quà, Uy tín, Lên cấp, Thời tiết, Album, Hiệu suất. Chúng dùng chung lớp nên được hưởng sàn chữ và sàn nút.

## Khác
- `web-only/ung-ho.html` và README: game đã trả phí nên bỏ câu "Game miễn phí", ghi ủng hộ là tuỳ chọn.

Test: `ui-layout`, `phase53` đạt.

README: đã cập nhật; chính sách riêng tư: không đổi
