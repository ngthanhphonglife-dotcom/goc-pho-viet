# Phase 39 — Cân bằng lại và kiểm tra toàn bộ (bản web 0.41.0)

Phase cuối của lộ trình 2. Mọi con số là của trò chơi.

## Cân bằng lại

**Mô phỏng kinh tế tính thêm các phần mới** (`src/sim/economy.ts`, `npm run sim`, kết quả ở `docs/balance/SIMULATION.md`): tài khoản ngân hàng cho khách quét mã, tiền điện, độ nhận biết và tiếng tăm, bảng hiệu, tin đồn tốt, các kết tốt của tuyến truyện. Ba kiểu chơi (thong thả, đều tay, rất giỏi) chạy 30 và 90 ngày.

Kết quả chính:
- Nhịp tiến trình gần như không đổi so với trước phase 36: uy tín Lv.5 ở ngày 12–24, quầy tối đa ở ngày 18 (rất giỏi) và ngày 30 (đều tay). Các phần mới thêm 1–2% số ly, vì người bán đã gần hết sức pha; chúng giúp rõ nhất ở những ngày đầu, khi khách còn thưa.
- Không kiểu chơi nào cạn tiền: thấp nhất khoảng 230.000đ (chơi thong thả, tuần đầu), vẫn đủ trả tiền trọ.

**Đã chỉnh:**
- **Độ nhận biết tăng chậm hơn:** mỗi khách vừa ý 0,1 (trước 0,16), khách bình thường 0,05 (trước 0,08). Trước đây người chơi đều tay chạm 100 sau khoảng 3 tuần dù không mua gì, nên bảng hiệu, ly in tên, tờ rơi gần như không có ý nghĩa. Giờ người chơi thong thả dừng ở khoảng 30–45; bảng hiệu và ly in tên có tác dụng rõ.
- **Tin đồn không lặp lại mỗi sáng:** hai tin đồn tốt (hoặc hai tin đồn xấu) cách nhau ít nhất 4 ngày. Trước đây tiếng tăm tốt gần như sáng nào cũng sinh tin đồn, thông báo đầu ngày lặp lại.

## Kiểm tra toàn bộ

Chạy lại toàn bộ 47 tệp kiểm thử (105 bài) trên khung iPhone 15: **105/105 đạt**.

Lượt đầu (chạy hai luồng song song cho nhanh) có 14 tệp hỏng; chạy lại từng tệp sau khi sửa:
- **Lỗi thật, đã sửa:** cư dân bước né người khác có thể bước vào vật cản (bàn ghế, quầy, cột) — giờ bước né được kiểm tra vật cản và tìm lại đường sau khi né, giống cách đã sửa cho khách ở bản 0.39.0 (`src/world/StreetLife.ts`). Phát hiện nhờ `phase14`.
- **Bài kiểm tra cũ chưa cập nhật theo phase sau:** `phase12`, `phase13` (tài khoản ngân hàng thêm 3% khách từ Phase 36), `phase19` (thêm trụ sở quản lý thị trường, ngân hàng), `phase37` (độ nhận biết tăng chậm hơn ở phase này).
- **Máy chạy thử chậm:** nhiều bài chờ tải lại trang 60 giây không đủ (lần tải đầu đã được 240 giây) → nâng lên 240 giây; các bài còn lại hết giờ vì hai luồng chạy cùng lúc, chạy lại riêng đều đạt.

## 0.41.1 — hình bớt tối

Người chơi báo "đồ hoạ bị đen, nhân vật, tất cả".
- Các lớp bóng thêm từ 0.36–0.37.3 (mép dưới tối, mặt bên phải tối, bóng đổ, khe tối) giảm khoảng một nửa độ đậm; mặt bên của khối hộp nhìn chéo bớt tối (`tools/art/svgkit.py`), vẽ lại toàn bộ hình.
- Ban đêm trước đây nhân màu cả phố còn 0,45–0,5 nên nhân vật gần như đen; giờ 0,64–0,72, chạng vạng và trời mây / mưa cũng bớt tối (`src/world/Atmosphere.ts`). Đêm vẫn tối hơn trưa rõ ràng, đèn quán vẫn nổi.
- `phase5` (ngày đêm, mưa) đạt.

## 0.41.2 — ảnh App Store mới

- Bộ 10 ảnh iPhone (1320×2868) và iPad (2752×2064) chụp lại theo bản hiện tại: phố ban ngày (có hộp đèn tên quán), cư dân trò chuyện, suy nghĩ, mưa, đêm, pha chế, **thương hiệu quán**, **tuyến truyện dài**, **cơ quan đơn vị**, màn mở đầu cốt truyện (`tools/store/shots.spec.ts`).
- Sửa lỗi hiển thị: dòng "Gửi tiết kiệm" ở ngân hàng bị ép một chữ mỗi dòng trên điện thoại (ba nút chiếm hết chỗ) — giờ chữ nằm trọn một hàng, nút xuống hàng dưới.

## Còn tồn tại

- Các ưu đãi "khách đông hơn" ít tác dụng khi người bán đã hết sức pha; muốn bán nhiều hơn phải pha nhanh hơn hoặc nhờ Mai phụ. Đây là chủ ý (một người một xe), ghi lại để cân nhắc sau.
- Kệ sách, đêm nhạc, tranh treo dọc phố của tuyến truyện chưa vẽ thành vật trên phố.

README: đã cập nhật; chính sách riêng tư: không đổi.
