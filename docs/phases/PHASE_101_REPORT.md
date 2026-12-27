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
- `phase0`: mức hình mặc định vẽ tối đa 2 điểm ảnh (đỡ nóng máy), không còn 3.
- `phase2`: màn ngang thấy trọn khu phố đầu tiên, không có gì để kéo, nên chỉ chạy màn dọc.
- `phase3`, `phase14`, `phase19`, `phase19b`, `phase26`, `phase27`, `phase9`, `ux0331`: vị trí Chú Tư, số người trên phố, câu chữ, ghế đã bỏ, công tắc “Tiết kiệm pin”.
- `phase59`: chuyện ngẫu nhiên trong ngày chen vào trước, giờ trả lời xong rồi mới thử tiếp.
- `devices0751c`, `devices0760`: đo nhầm phần trang trí cố ý nhô ra (đầu ván kệ 1 đến 3 điểm, ruy băng tiêu đề 11 đến 14 điểm). Không nút nào bị lệch hay bị che.
- `playwright.config.ts`: cú chạm không trúng nút thì báo lỗi sau 40 giây, không treo cả bộ.

## Kết quả
Chạy trọn bộ màn dọc (iPhone 15, 259 bài) trên bản dựng 0.104.0, chia hai lượt vì máy kiểm thử khởi động lại giữa chừng: không thấy lỗi game nào. Các bài trượt trong lúc chạy đều do bài kiểm thử cũ, đã sửa và chạy lại đạt. Màn ngang chạy nhóm quầy trong quán, hiệu năng và bố cục (`phase98` đến `phase101`, `phase9`, `ui-layout`): đạt. Chưa thử trên iPhone thật.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật.

Build iOS trưa 27/12: 1.18 build 1268 (web 0.104.0) đã lên TestFlight, thay build 1267. 1.17 vẫn giữ nguyên, chưa mở trang 1.18 trên App Store Connect.
