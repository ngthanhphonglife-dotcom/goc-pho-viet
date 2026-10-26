# Phase 57: Chương 2 của câu chuyện (bản web 0.61.0)

Phase thứ hai làm của Lộ trình 5 (`docs/phases/ROADMAP_5.md`). Sau khi khai trương quán có mặt bằng (màn kết chương 1 ở phase 50), câu chuyện đi tiếp với những người cũ và một quyết định lớn về tương lai của quán.

## Đã làm

- **Bốn chuyện theo thứ tự** (`src/core/Chapter2.ts`, `src/data/chapter2Events.ts`), tính từ ngày khai trương:

  | Sau khai trương | Lúc | Chuyện | Lựa chọn |
  |---|---|---|---|
  | 3 ngày | 8:00 | **Mẹ lên thăm quán mới.** Nếu hồi trước từng nói dối mẹ "mọi thứ đều ổn" thì mẹ nói khác | Dẫn mẹ đi chào hàng xóm (thân Cô Ba, Chú Tư, uy tín); mời mẹ ở lại phụ quán (khách đông hơn 3 ngày); ngồi lại xin lỗi mẹ |
  | 6 ngày | 15:00 | **Chị Vy ghé quán**, kể công ty tái cơ cấu, muốn nghỉ mà sợ | Khuyên chị cứ thử; mời chị về trông ca chiều (khách văn phòng đông hơn 5 ngày); chỉ lắng nghe |
  | 10 ngày | 10:00 | **Anh Quân mời mở chuỗi** quán theo tên quán mình | Hỏi kỹ điều kiện; từ chối nhẹ nhàng |
  | 14 ngày | 21:00 | **Ngã rẽ** (tranh căn phòng buổi tối) | Mở chuỗi; giữ quán nhỏ, sống chậm; về quê mở quán cho mẹ trông |

- **Ba con đường, mỗi đường một tác dụng lâu dài:**

  | Đường | Tác dụng |
  |---|---|
  | Thương hiệu của cả phố (mở chuỗi) | Khách đông hơn 8%; sáng thứ Hai nhận 400.000đ tiền thương hiệu |
  | Một góc phố bình yên (giữ quán nhỏ) | Khách chờ được lâu hơn 15% |
  | Quán nhỏ dưới quê (về quê mở quán) | Sáng thứ Hai, quán dưới quê mẹ trông gửi lên 250.000đ |

- **Màn kết chương 2** (`src/screens/Chapter2Panel.ts`): "Một năm sau…", ghép theo con đường đã chọn, chuyện với mẹ, chị Vy (trông ca chiều, mở tiệm bánh, hay vẫn đi làm), Khang bên kia đường (đã bắt tay hay vẫn cạnh tranh), số khách quen. Chọn xong hiện ngay, bấm "Chơi tiếp" để chơi tiếp.
- **Bảng mặt bằng** có thêm dòng chương 2 (đã qua mấy chuyện, hay đã khép lại) và nút "Màn kết chương 2" để xem lại.
- Tiền gửi về hằng tuần ghi trong tờ báo buổi sáng.
- **Dịch tiếng Anh** cho các chuỗi mới; tên người theo bản dịch cũ (Mum, Ms. Vy, Mr. Quân, Auntie Ba, Uncle Tư). Sửa luôn tên người trong bản dịch phase 56 cho khớp.

## Kiểm thử

- `tests/phase57.spec.ts`:
  - chưa khai trương thì chưa có chương 2; đúng ngày, đúng giờ mới tới chuyện;
  - mẹ lên thăm (lời mẹ khác khi từng giấu mẹ), chị Vy, anh Quân, ngã rẽ (có tranh);
  - màn kết đường mở chuỗi ghép đúng lựa chọn, "Chơi tiếp", tác dụng (khách đông hơn, tiền thứ Hai một lần mỗi tuần);
  - bảng mặt bằng: dòng chương 2, xem lại màn kết;
  - đường giữ quán nhỏ, đường về quê (lời kết, tác dụng); tiền gửi về vào ví khi sang thứ Hai;
  - tắt tính năng thì không có chương 2.
- Test các phase cũ tắt tính năng mặc định (`gpv.test.noch2`).
- Chạy lại: `phase50` (mặt bằng, bảng có thêm dòng chương 2), `full052` (bật hết tính năng): đều qua.
- Ảnh: `docs/screens/nga_re_*.png`, `docs/screens/man_ket_chuong_2_*.png`.

## Ghi chú

- Số liệu lưu trong `ch2` của ván chơi (chuyện đã kể, đường đã chọn, tuần đã nhận tiền).
- Mô phỏng kinh tế chưa tính chương 2; phase 62 sẽ cân bằng lại.
- Tiếp theo: phase 58, sổ ảnh kỷ niệm.

README: đã cập nhật; chính sách riêng tư: không đổi
