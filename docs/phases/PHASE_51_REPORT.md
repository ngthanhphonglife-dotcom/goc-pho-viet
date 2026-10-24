# Phase 51: Quán có bàn ghế (bản web 0.58.0)

Phase thứ chín của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Khách nhận ly xong có khi ngồi lại bàn; ngồi một lúc có khi gọi thêm; người bán mang ra tận bàn; khách đi để lại ly bẩn, phải dọn bàn.

## Đã làm

- **Chỗ ngồi** (`Boot.seatList`, dời theo quầy):

  | Có gì | Số ghế |
  |---|---|
  | Bàn đỏ cạnh xe (có từ đầu) | 2 |
  | Nâng cấp bàn ghế bậc 1 trở lên (bàn xanh) | +2 |
  | Bàn ghế bậc cao nhất (thêm bộ bàn đỏ) | +2 |
  | Quán có mặt bằng (phase 50), trước cửa quán | +4 |

- **Khách ngồi lại** (`Customers`, trạng thái mới `toSeat` / `seated`): nhận ly xong (trừ khách không vừa ý), 45% khách ngồi lại nếu còn ghế sạch. Khách đi tới ghế, ngồi thật trên ghế đẩu (dáng ngồi), quay mặt vào bàn, ngồi 20–34 giây.
- **Gọi thêm:** gần cuối lúc ngồi, 40% khách gọi thêm một món đang bán: bong bóng món và thanh chờ hiện trên đầu. Trong bảng Đơn hàng có phần **Bàn ghế**: mỗi ghế ghi trống / khách đang ngồi / gọi thêm / còn ly bẩn.
  - **Mang ra bàn** (lấy ly trên khay) hoặc **Pha** ngay cho bàn (quầy pha mở với lời "Cho thêm một ly … nha!"). Tính tiền, tip, uy tín (chung mức tối đa mỗi ngày), số ly như bán ở quầy.
  - Chờ lâu quá thì khách đứng dậy về, không mất uy tín.
- **Dọn bàn:** khách đi để lại ly bẩn vẽ trên mặt bàn; ghế bẩn không có người ngồi. Có bàn bẩn thì khách đang xếp hàng ngại (kiên nhẫn ×0,9). Bấm "Dọn bàn" (tốn chút sức khoẻ). Sang ngày mới bàn đã dọn sẵn.
- **Người phụ trong ca** tự mang ly có sẵn trên khay ra bàn và dọn bàn bẩn; pha sẵn cả món khách ngồi bàn gọi thêm.
- **Chạm vào khách đang ngồi** mở bảng Đơn hàng.
- **Tổng kết ngày:** dòng "Khách ngồi lại: … · mang ra bàn … ly · dọn … bàn".
- **Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/phase51.spec.ts`: số ghế theo bậc bàn ghế và quán có mặt bằng; khách nhận ly xong đi tới ghế ngồi (dáng ngồi, rời hàng); gọi thêm (chưa có ly thì không mang ra được, có ly thì mang ra bàn: tiền, số ly); pha cho bàn (lời khách, tính tiền); khách về để lại ly bẩn (ghế bẩn, kiên nhẫn ×0,9), dọn bàn; chờ lâu bỏ về không mất uy tín; hết ghế sạch thì khách không ngồi; tổng kết ngày; sang ngày mới bàn sạch.
- Test các phase cũ tắt tính năng mặc định (`gpv.test.noseat`).
- Chạy lại: `phase8`, `phase9`, `phase10`, `phase12`, `phase28`, `phase41`, `phase44`, `phase45`, `phase50`, `ui-layout`, phần tiếng Anh của `phase23`.
- Ảnh: `docs/screens/khach_ngoi_ban_*.png`, `docs/screens/goi_them_*.png`, `docs/screens/ban_ban_*.png`.

## Ghi chú

- Số liệu ngày lưu trong `today.tables` và lịch sử ngày (`tables`).
- Phase 52 (cuối Lộ trình 4): cân bằng lại và kiểm tra toàn bộ.

README: đã cập nhật; chính sách riêng tư: không đổi
