# Phase 58: Sổ ảnh kỷ niệm (bản web 0.62.0)

Phase thứ ba làm của Lộ trình 5 (`docs/phases/ROADMAP_5.md`). Những khoảnh khắc đáng nhớ của quán được dán vào một cuốn sổ ảnh; người chơi tự chụp thêm góc phố và ghi chú dưới mỗi tấm.

## Đã làm

- **Sổ ảnh trong Túi đồ** (thẻ mới "Sổ ảnh"): lưới ảnh kiểu polaroid, hơi nghiêng như dán tay, mới nhất ở trên; dưới mỗi tấm có tên, ngày giờ, ghi chú.
- **Khoảnh khắc tự dán** (`src/core/Album.ts`, mỗi loại một lần), tranh vẽ bằng mã (`src/screens/AlbumPanel.ts`):

  | Khoảnh khắc | Tranh |
  |---|---|
  | Ly cà phê đầu tiên, ly thứ 100, ly thứ 1.000 | Xe cà phê, ly bốc khói, số ly |
  | Khách quen đầu tiên | Chân dung đúng người khách quen, trái tim |
  | Uy tín Lv.3, Lv.5 | Ba / năm ngôi sao trên trời |
  | Đêm hội chợ (đã đăng ký gian, hội chợ xong) | Dây cờ, lều, đèn |
  | Qua cơn bão, ngày phố ngập, trưa nắng gắt | Mây mưa, nước ngập, mặt trời và ly trà đá |
  | Ngày khai trương | Mặt tiền quán có bảng hiệu tên quán |
  | Bắt tay với Khang | Ki-ốt "Trà sữa nhà làm" |
  | Mẹ lên thăm quán | Chân dung mẹ |
  | Ngã rẽ (chương 2) | Tranh căn phòng buổi tối |

  - Có khoảnh khắc mới thì báo "📷 Dán vào Sổ ảnh: …". Lần dò đầu tiên khi vào ván thì dán lặng lẽ những gì đã qua, để ván cũ không bị báo dồn dập.
- **Xem ảnh lớn:** chạm một tấm để đọc lời kể và viết ghi chú (tối đa 80 chữ). Đóng thì quay lại sổ.
- **Tự chụp góc phố lúc này:**
  - Chụp cảnh phố đang chơi, không gồm các nút trên màn hình, thành ảnh JPEG nhỏ (360×270).
  - Tối đa 9 tấm. Ảnh tự chụp bỏ được; khoảnh khắc tự dán thì giữ lại.
  - Ảnh lưu riêng trên máy (`gpv.photos.<ô lưu>`), không nằm trong file save nên save vẫn nhẹ. Xoá ô lưu thì xoá luôn ảnh. Không gửi đi đâu, không cần quyền máy ảnh.
- Khi tải save, dữ liệu sổ ảnh được kiểm tra (đúng loại, cắt độ dài ghi chú).
- **Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/phase58.spec.ts`:
  - sổ trống;
  - bán ly đầu tiên thì tự dán (có báo, đúng ngày giờ), mỗi khoảnh khắc một lần;
  - mười khoảnh khắc cùng lúc (khách quen có tên, chân dung);
  - lưới polaroid; xem ảnh lớn, lời kể, ghi chú (hiện dưới ảnh trong lưới), khoảnh khắc không bỏ được;
  - tự chụp (ảnh JPEG lưu riêng, không nằm trong save), bỏ ảnh tự chụp (xoá luôn ảnh trên máy);
  - đủ 9 ảnh thì nút chụp mờ;
  - tắt tính năng thì không có thẻ Sổ ảnh.
- Test các phase cũ tắt tính năng mặc định (`gpv.test.noalbum`).
- Chạy lại: `ui-layout`, `phase16`, `phase29` (Túi đồ có thêm thẻ, các thẻ xuống hai hàng), `full052` (bật hết tính năng, có thêm chương 2 và sổ ảnh): đều qua.
- Ảnh: `docs/screens/so_anh_*.png`, `docs/screens/xem_anh_*.png`.

## Ghi chú

- Chính sách riêng tư không đổi: ảnh tự chụp là ảnh cảnh trong game, lưu trên máy như save, không dùng máy ảnh, không rời máy.
- Tiếp theo: phase 59, phố đổi thay theo năm tháng.

README: đã cập nhật; chính sách riêng tư: không đổi
