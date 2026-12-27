# Phase 101 (0.104.0): đêm nhạc và tiệc sinh nhật trong quán, dọn bộ kiểm thử

Làm ngày 27/12 trong lúc 1.17 chờ duyệt, dành cho bản **1.18**.

## Tiệc sinh nhật trong quán
- Có người đặt tiệc lúc chủ đang ở trong quán: hiện thẻ ở góc trên, bấm “Nhận tiệc”. Thẻ đổi thành “Tiệc sinh nhật”, có giờ hẹn rồi số bạn đã phục vụ.
- Tới giờ, các bạn vào quầy theo lượt (tối đa ba người một lúc), tranh thủ chỗ trước khách thường. Phiếu món ghi “Sinh nhật”. Quán treo dây cờ và bong bóng.
- Ra phố giữa tiệc thì tiệc tiếp tục ở quầy ngoài phố, không tính là khách bỏ về.
- **Lỗi đã sửa:** nhận tiệc rồi ở mãi trong quán thì khách không tới, rồi tiệc bị tính là hỏng (đồng hồ tiệc dừng theo phố).

## Đêm nhạc trong quán
- Đêm có nhạc, ca sĩ đứng hát cạnh quầy với micro, nốt nhạc bay lên, tiếng hát nghe gần hơn. Trời mưa vẫn hát (ngoài phố thì mưa là nghỉ).
- Hình bong bóng và micro cắt bằng `python3 tools/art/tiec_pack.py` từ tranh sẵn có.

## Dọn bài kiểm thử trượt từ trước
Các bài dưới đây trượt cả ở những bản cũ vì so với số liệu không còn đúng thiết kế, không phải lỗi game:
KIEMTHU

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật.
