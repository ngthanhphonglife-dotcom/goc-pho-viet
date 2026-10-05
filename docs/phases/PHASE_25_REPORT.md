# Phase 25 — Báo cáo: Hướng dẫn & Ngày đầu tiên (bản 0.25.0)

## Đã làm
- **Đặt tên**: bảng Chơi mới có ô "Tên của bạn" và "Tên quán" (tối đa 16 ký tự, để trống thì dùng tên mặc định; đổi lại được trong Túi đồ › Hồ sơ).
- **Mở đầu**: vào ván mới, Chú Tư chào đúng tên người chơi, nhắc tên quán, dặn ba việc: mua – pha – bán. Có lựa chọn "Bỏ qua hướng dẫn" ngay trong lời thoại.
- **Bảng hướng dẫn 4 bước** (`src/core/Tutorial.ts`), nằm dưới ô Nhiệm vụ, có nút Bỏ qua:
  1. Mua nguyên liệu (nút Cửa hàng sáng lên)
  2. Pha ly đầu tiên (nút Quầy hàng sáng lên)
  3. Bán ly đầu tiên (nút Bán hàng sáng lên; một vị khách tới gọi đúng món vừa pha, chờ không giới hạn)
  4. Hết Ngày 1 (xem tổng kết, sang ngày mới là xong)
- Sau ly đầu tiên Chú Tư khen và giải thích uy tín.
- Trong lúc học (trước khi bán xong ly đầu) khách tự đến chưa xuất hiện, nên người mới không bị mất khách, mất uy tín.
- Tiến độ được lưu: thoát giữa chừng vào lại vẫn đúng bước; đang nghe Chú Tư dở thì nghe lại từ đầu.
- Save cũ không có mục hướng dẫn nên không bị hướng dẫn lại.
- Không thưởng tiền cho hướng dẫn (giữ cân bằng Phase 24).
- Dịch đủ tiếng Anh.

## Kiểm thử
- `tests/phase25.spec.ts` (3 bài) trên 5 màn hình: 15/15 đạt. Lần chạy đầu hỏng 3 (nút Bỏ qua nhỏ hơn 30px trên màn hình nhỏ; vị khách đầu tiên chưa kịp tới trên 2 máy) — đã sửa: nút to hơn, game tự giữ một vị khách trước quầy trong bước 3.
- Bài cũ chỉ chạy trên iPhone 15 (Phase 1, 6–10, 16, 22, 23, 24, bố cục UI): 26/26 đạt. Lượt này chạy trước hai chỗ sửa nhỏ nói trên.
- Các bài cũ chạy với hướng dẫn tắt (công tắc riêng cho kiểm thử). Chưa chạy lại các phase còn lại.
- Chưa thử trên điện thoại thật.

## Còn tồn tại
- Hướng dẫn chỉ dạy mua – pha – bán. Nâng cấp, trang trí, giấy tờ, bản đồ chưa có hướng dẫn riêng.
- Chưa có nút "xem lại hướng dẫn" sau khi đã xong hoặc đã bỏ qua.
- Vòng sáng chỉ vào nút trên màn hình, chưa chỉ vào nút bên trong các bảng (dấu +, Mua hàng, Pha chế).
- Nhiệm vụ "Nói chuyện với chú Tư" vẫn phải tự đi tới tiệm chú để hoàn thành.
