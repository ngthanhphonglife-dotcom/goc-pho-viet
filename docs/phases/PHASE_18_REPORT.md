# [PHASE 18 — TUẦN TRA, KIỂM TRA & GIAO THÔNG] Báo cáo

Nửa còn lại của yêu cầu ngày 04/10/2026. Phỏng theo đời thật, **đã đơn giản hoá cho trò chơi**; mức phạt là số trong game.

## Đã làm
- **4 nhân vật mới** (vẽ vector gốc, đồng phục giản lược, không dùng phù hiệu thật): Công an phường, Trật tự đô thị, Cảnh sát giao thông, Cán bộ y tế phường.
- **Tuần tra**: Công an phường đi dọc phố lúc 09:00 và 20:00, dừng nhìn quầy một chút rồi đi tiếp. Cảnh sát giao thông đứng điều tiết gần trạm xe buýt 06:45–08:30 và 16:30–18:30.
- **Kiểm tra vỉa hè** — Trật tự đô thị ghé quầy 10:00 và 15:30:
  - Quầy không bày thêm gì → được khen, không cần giấy phép.
  - Có bàn ghế thêm / đồ trang trí và giấy phép còn hạn → đạt, +1 uy tín (mỗi ngày một lần).
  - Thiếu giấy phép → **lần đầu nhắc nhở**, lần sau vẫn thiếu → **phạt 150.000đ, −3 uy tín**.
- **Kiểm tra an toàn thực phẩm** — Cán bộ y tế ghé 14:00 các Ngày 3, 8, 13…: đủ giấy khám + cam kết → đạt, +3 uy tín; thiếu → lần đầu nhắc nhở, lần sau **phạt 300.000đ, −5 uy tín**.
- Người kiểm tra đi bộ tới trước quầy và nói kết quả bằng khung hội thoại (có chân dung riêng); người chơi đang mở bảng thì họ chờ. Chấp hành rồi thì xoá nhắc nhở cũ. Tiền phạt không làm tiền âm, uy tín không âm.
- **Nợ thuế quá hạn** sang tuần sau: ngoài +10% còn −3 uy tín.
- **Giao thông**: xe máy (3 màu, có người lái), ô tô, taxi chạy hai làn ngược chiều, giữ khoảng cách với xe trước; đông giờ cao điểm, thưa buổi trưa và đêm, mưa thì vắng hơn. **Xe buýt tuyến 08** tới trạm đầu mỗi giờ (06:00–21:00), dừng 5 giây rồi đi.
- Thẻ Giấy tờ thêm mục **Kiểm tra & nhắc nhở** (số lần kiểm tra, tổng tiền phạt, lịch kiểm tra).
- Master UI giữ nguyên.

## Kiểm tra (Playwright)
- Phase 18 (2 bài) trên 5 màn hình: đủ các trường hợp sạch / đạt / nhắc / phạt cho cả hai loại · nhắc trước phạt sau · phạt không âm tiền · đạt thì xoá nhắc, cộng uy tín một lần/ngày · hội thoại đúng người nói, đúng chân dung · nợ thuế trừ uy tín · mật độ xe theo giờ / mưa · xe đúng làn, đúng chiều, không chồng nhau · xe buýt tới đúng giờ, dừng đúng trạm · ca trực cảnh sát giao thông · công an đi tuần · trật tự đô thị và y tế tới đúng giờ, đúng ngày, chạy kiểm tra rồi rời đi.
- Phase 0, 3, 8, 14, 17 chạy lại trên iPhone 15. Các phase còn lại không chạy lại ở bản này.

## Sửa trong lúc làm
- Xe buýt bị bỏ chuyến khi đầu làn đang có xe → cho xe buýt chờ tới khi trống rồi mới vào.
- Người kiểm tra đứng chồng lên chỗ Mai ngồi → dời chỗ đứng ra trước quầy.

## Ghi chú
- Chủ quầy và khách không băng qua đường nên chưa có luật giao thông áp cho người chơi; xe cộ và cảnh sát giao thông hiện là không khí của phố.
- Công an phường chỉ tuần tra, chưa xử lý việc gì (bình chữa cháy đã là điều kiện nâng máy pha ở Phase 17).
- Bán hàng thiếu giấy vẫn bán được; hậu quả đến từ các lượt kiểm tra.
- Chưa có tiếng xe cộ — để dành phase Âm thanh.
