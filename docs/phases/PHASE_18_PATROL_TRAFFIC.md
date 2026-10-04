# PHASE 18 — TUẦN TRA, KIỂM TRA & GIAO THÔNG (prompt)

Nửa còn lại của yêu cầu ngày 04/10/2026: "có công an tuần tra, giao thông và nhiều thứ khác". Phỏng theo đời thật, đơn giản hoá cho trò chơi. Lực lượng chức năng thể hiện trung tính, lịch sự; đồng phục vẽ giản lược, không dùng phù hiệu thật; không có cơ chế hối lộ. Master UI giữ nguyên.

## Việc phải làm
1. **4 nhân vật mới** (vẽ vector gốc): Công an phường, Trật tự đô thị, Cảnh sát giao thông, Cán bộ y tế phường.
2. **Tuần tra**: Công an phường đi dọc phố 09:00 và 20:00, dừng nhìn quầy một chút. Cảnh sát giao thông đứng điều tiết 06:45–08:30 và 16:30–18:30.
3. **Kiểm tra vỉa hè** (Trật tự đô thị, 10:00 và 15:30): quầy không bày thêm gì → khen; có bày bàn ghế / đồ trang trí mà giấy phép còn hạn → đạt, +1 uy tín (mỗi ngày một lần); thiếu giấy → lần đầu nhắc nhở, lần sau phạt 150.000đ và −3 uy tín.
4. **Kiểm tra an toàn thực phẩm** (Cán bộ y tế, 14:00 các Ngày 3, 8, 13…): đủ giấy khám + cam kết → đạt, +3 uy tín; thiếu → lần đầu nhắc nhở, lần sau phạt 300.000đ và −5 uy tín.
5. Người kiểm tra đi tới trước quầy, nói kết quả bằng khung hội thoại; đang bận thì họ chờ. Chấp hành rồi thì xoá nhắc nhở cũ. Tiền phạt không làm tiền âm.
6. **Nợ thuế quá hạn** sang tuần sau: ngoài +10% còn −3 uy tín.
7. **Giao thông**: xe máy, ô tô, taxi chạy hai làn ngược chiều, giữ khoảng cách, mật độ theo giờ cao điểm và thời tiết; **xe buýt tuyến 08** tới trạm đầu mỗi giờ (06:00–21:00), dừng đón khách rồi đi.
8. Thẻ Giấy tờ thêm mục "Kiểm tra & nhắc nhở" (số lần kiểm tra, tổng tiền phạt, lịch kiểm tra).

## Test (5 màn hình)
kết quả kiểm tra đủ 4 trường hợp cho cả hai loại · nhắc trước phạt sau · phạt không âm tiền · đạt thì xoá nhắc nhở, cộng uy tín một lần/ngày · hội thoại kiểm tra đúng người nói · nợ thuế trừ uy tín · mật độ xe theo giờ/mưa · xe không chồng lên nhau, đúng làn đúng chiều · xe buýt tới trạm đúng giờ và dừng · ca trực cảnh sát giao thông · công an đi tuần rồi rời đi · trật tự đô thị / y tế tới đúng giờ, đúng ngày và chạy kiểm tra · test phase trước vẫn đạt.
