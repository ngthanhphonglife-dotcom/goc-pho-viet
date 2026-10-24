# Phase 50: Giấc mơ có mặt bằng (bản web 0.57.0)

Phase thứ tám của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Mặt bằng "CHO THUÊ" trên phố Hiên Nhà thành giấc mơ của quán: dành dụm, ký thuê, sửa sang, khai trương quán có chỗ ngồi. Khai trương là màn kết của câu chuyện; sau đó vẫn chơi tiếp.

## Đã làm

- **Bảng Giấc mơ có mặt bằng** (`src/core/Dream.ts`, `src/screens/DreamPanel.ts`): chạm vào mặt bằng cho thuê trên phố, hoặc Kế hoạch lớn › "Giấc mơ: quán có chỗ ngồi". Hình mặt tiền vẽ bằng mã, đổi theo từng bước (cửa cuốn "CHO THUÊ" → giàn giáo → quán đã mở).
- **Điều kiện ký hợp đồng:**
  - Uy tín Lv.4 (Đông khách).
  - Đã đăng ký hộ kinh doanh ở Uỷ ban phường (giấy tờ có sẵn từ phase 17).
  - Dành dụm 10.000.000đ: cọc 3 tháng 6.000.000đ + sửa sang 4.000.000đ. Có thanh tiến độ tiền dành dụm.
- **Sửa sang 2 ngày:** ngoài phố mặt bằng có giàn giáo tre và băng rôn "ĐANG SỬA SANG". Sửa xong thì bản tin buổi sáng báo "Khai trương được rồi".
- **Khai trương:** màn chúc mừng với lời chúc của Chú Tư, Cô Ba, người phụ quán (nếu đang thuê), khách quen (nếu có), mẹ gọi điện; uy tín +10.
- **Màn kết:** nhìn lại chặng đường theo lý do nghỉ việc chọn ở màn mở đầu (tự do, đam mê, gia đình), số ngày trên phố, số ly đã bán, khách vui, doanh thu, khách quen, món của quán, số hàng xóm thân. Bấm "Chơi tiếp" thì quay lại game; xem lại được trong bảng.
- **Quán sau khai trương (chơi tiếp):**
  - Ngoài phố: lòng quán vàng ấm, cửa kính, đèn treo, mái hiên sọc đỏ, bảng hiệu ghi tên quán, hai bộ bàn ghế trước cửa.
  - Khách đông hơn 25% (riêng ngày khai trương 50%), khách chờ được lâu hơn 30%.
  - Tiền thuê 700.000đ trả mỗi sáng thứ Hai cho tuần trước; thiếu tiền thì ghi nợ, tuần sau trả bù.
- **Dịch tiếng Anh** cho các chuỗi mới (cả chữ trên hình mặt tiền).

## Kiểm thử

- `tests/phase50.spec.ts`: điều kiện chưa đủ (nút ký bị khoá); đủ uy tín, giấy phép, tiền thì ký (−10.000.000đ, giàn giáo ngoài phố, còn 2 ngày); thẻ trong Kế hoạch lớn; sau 2 ngày khai trương (lời chúc, màn kết, chơi tiếp, uy tín +10, lượng khách, độ kiên nhẫn); bảng hiệu tên quán ngoài phố; xem lại màn kết; tiền thuê thứ Hai (thiếu ghi nợ, tuần sau trả bù, mỗi tuần một lần).
- Test các phase cũ tắt tính năng mặc định (`gpv.test.nodream`).
- Chạy lại: `phase8`, `phase28`, `phase36`, `phase41`, `phase42`, `phase49`, `ui-layout`, phần tiếng Anh của `phase23`.
- Ảnh: `docs/screens/mat_bang_cho_thue_*.png`, `docs/screens/khai_truong_*.png`, `docs/screens/man_ket_*.png`, `docs/screens/quan_moi_*.png`.

## Ghi chú

- Lưu trong `state.dream` (bước, ngày ký, ngày khai trương, đã xem màn kết, tiền thuê còn nợ, tuần đã trả).
- Phase 51 sẽ cho khách ngồi lại bàn trong quán, gọi thêm, phục vụ tận bàn.

README: đã cập nhật; chính sách riêng tư: không đổi
