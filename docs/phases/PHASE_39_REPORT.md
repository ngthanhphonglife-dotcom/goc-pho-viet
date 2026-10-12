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

KẾT QUẢ_TEST

## Còn tồn tại

- Các ưu đãi "khách đông hơn" ít tác dụng khi người bán đã hết sức pha; muốn bán nhiều hơn phải pha nhanh hơn hoặc nhờ Mai phụ. Đây là chủ ý (một người một xe), ghi lại để cân nhắc sau.
- Kệ sách, đêm nhạc, tranh treo dọc phố của tuyến truyện chưa vẽ thành vật trên phố.

README: đã cập nhật; chính sách riêng tư: không đổi.
