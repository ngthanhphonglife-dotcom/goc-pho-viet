# Phase 59: Phố đổi thay theo năm tháng (bản web 0.63.0)

Phase thứ tư làm của Lộ trình 5 (`docs/phases/ROADMAP_5.md`). Khu phố lớn lên cùng quán: cây lớn dần, hàng xóm sửa nhà, có thêm cửa hàng, người quen đổi việc, có em bé, chuyển đi.

## Đã làm

- **Lịch đổi thay** (`src/core/Growth.ts`; một năm trong game là 28 ngày):

  | Ngày | Đổi thay | Kể bằng | Trên phố |
  |---|---|---|---|
  | 8 | Tổ dân phố trồng cây | Chuyện với bác Sáu tổ trưởng (phụ trồng, góp tiền mua cây, hay cảm ơn) | Hàng cây non (có khung tre) dọc vỉa hè bên kia đường |
  | 36 / 64 | Cây lớn, rồi thành tán rợp | Tự lớn | Cây lớn hơn, tán rộng hơn |
  | 32 | Cô Ba lên chức bà nội | Chuyện với Cô Ba (mừng bộ đồ sơ sinh, ghé nựng cháu) | Xe nôi trước tạp hoá |
  | 36 → 38 | Cô Ba sửa tạp hoá | Báo buổi sáng | Giàn giáo, bảng "ĐANG SỬA SANG" → mái hiên sọc xanh, đèn dây, chậu hoa |
  | 43 | Anh Tài (khách quen) đổi sang lái xe buýt tuyến 08 | Chuyện với anh Tài | Sổ tay khách quen có tin mới |
  | 50 | Xe hoa của chị Hồng | Báo buổi sáng | Xe hoa có dù, xô hoa nhiều màu |
  | 58 | Bé Vy (khách quen) chuyển nhà vào Đà Lạt | Chuyện chia tay | Bé Vy không còn ghé quán; sổ tay có tin mới |
  | 64 | Chú Tư sơn lại tiệm | Báo buổi sáng | Bảng hiệu mới có thêm "RỬA XE", viền đèn |
  | 71 | Tiệm bánh | Báo buổi sáng | Tiệm bánh mái hồng; mang tên "Tiệm bánh chị Vy" nếu ở chương 2 chị Vy đã nghỉ việc, không thì "Tiệm bánh Hiên Nhà" |

- **Chuyện người quen** (`src/data/growthEvents.ts`): kể đúng ngày, đúng giờ. Nếu tắt chuyện đời sống thì đổi thay hiện thành thông báo trên phố.
- **Ván cũ vào lại:** những đổi thay của các ngày đã qua được ghi lặng lẽ, không kể dồn một lượt.
- **Bản đồ khu phố** có mục "Phố đổi thay": các đổi thay đã qua, mới nhất trước.
- **Sổ tay khách quen** có dòng "Tin mới" (anh Tài, bé Vy).
- **Sổ ảnh** có thêm hai khoảnh khắc: "Hàng cây rợp bóng", "Chia tay bé Vy".
- Vẽ bằng mã trên nền phố có sẵn (`World.setGrowth`). Các thứ mới đều nằm ngoài lối đi, nên không chắn khách hay người đi đường.
- **Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/phase59.spec.ts`:
  - chưa tới giờ thì chưa kể;
  - trồng cây (cây non, cây lớn, tán rợp theo ngày); cháu nội Cô Ba (xe nôi); sửa tạp hoá (giàn giáo, rồi sửa xong qua tổng kết ngày và báo buổi sáng);
  - anh Tài đổi việc (tin mới trong sổ tay); xe hoa;
  - bé Vy chuyển nhà (không còn ghé, thử 300 lượt chọn khách quen);
  - Chú Tư sơn lại tiệm (chữ trên bảng hiệu mới); tiệm bánh (đổi tên theo chương 2);
  - bản đồ có 9 đổi thay;
  - ván cũ vào lại thì ghi lặng lẽ; tắt tính năng thì phố không đổi.
- Test các phase cũ tắt tính năng mặc định (`gpv.test.nogrowth`); `full052` bật thêm phố đổi thay.
- Chạy lại: `phase45` (khách quen), `full052` (bật hết tính năng, có thêm phố đổi thay): đều qua.
- Ảnh: `docs/screens/co_ba_sua_nha_*.png`, `docs/screens/pho_doi_thay_*.png`.

## Ghi chú

- Số liệu lưu trong `growth` của ván chơi (đổi thay nào đã tới, ngày nào).
- Tiếp theo: phase 60, thực đơn theo buổi.

README: đã cập nhật; chính sách riêng tư: không đổi
