# Lộ trình 2 — Cốt truyện và đời sống khu phố (sau bản 0.28)

Hướng mới theo yêu cầu của chủ dự án (05/10/2026): game phải có cốt truyện rõ ràng, có chiều sâu; nhân vật chính từ dân văn phòng nghỉ việc ra bán cà phê, tự mua xe, tự tìm chỗ, bắt đầu từ số 0; mỗi nhân vật có vai trò; đủ các tầng lớp; có cơ quan, ban ngành; các lực lượng có việc, có phương tiện riêng và **xử lý bất kỳ ai vi phạm** (không riêng người chơi); như đời thật, có drama và tình huống ngoài ý muốn; đặt được tên thương hiệu xe cà phê và phát triển thương hiệu.

## Quyết định đã chốt
- Người chơi **chọn nam / nữ và tự đặt tên**; đặt tên thương hiệu xe cà phê.
- Mức gai góc: tạm chọn "gai góc có đường lùi" (có thể nợ, mất chỗ bán, nhưng luôn làm lại được; không xoá ván). Chủ dự án chưa xác nhận.

## Nguyên tắc giữ nguyên
- Không có cơ chế hối lộ / lo lót, cho người chơi hay nhân vật khác. Ai vi phạm cũng bị xử lý như nhau.
- Lực lượng chức năng làm đúng việc, đúng mực; đồng phục và trụ sở vẽ giản lược, không dùng phù hiệu thật.
- Vi phạm và xử lý ở mức đời thường (nhắc nhở, phạt, lập biên bản, tạm đình chỉ); không bạo lực; giữ xếp hạng 4+.
- Quy định, mức phạt là số trong game; ghi rõ là mô phỏng, không phải hướng dẫn pháp lý.
- Hình vẽ là vector gốc vẽ bằng mã. Không cờ bạc, không đổi tiền thật. Dữ liệu chơi nằm trên máy.

## Các phase
| # | Nội dung | Trạng thái |
|---|---|---|
| 29 | **Cốt truyện mở đầu:** chọn nam / nữ, văn phòng → nghỉ việc → mua xe → tìm chỗ → đặt tên thương hiệu; tên thương hiệu hiện trên thân xe | ✅ |
| 30 | **Bắt đầu từ số 0:** tiền trọ hằng tuần, vay người thân / ngân hàng, áp lực trả nợ, hết tiền thì có đường làm lại | Xong (0.30.0) |
| 31 | **Bộ máy sự kiện đời sống:** mỗi ngày xét hoàn cảnh rồi cho xảy ra chuyện phù hợp; có lựa chọn, có hậu quả kéo dài | Xong (0.31.0) |
| 32 | **Luật chung cho mọi người:** người và xe trên phố tự phạm lỗi; lực lượng phụ trách tới xử lý ngay trên phố, ai cũng như ai | Xong (0.32.0) |
| 33 | **Các lực lượng và phương tiện:** cảnh sát giao thông, trật tự đô thị, quản lý thị trường, y tế, công an phường, phòng cháy, điện lực — việc riêng, lịch riêng, xe riêng. **Thêm theo góp ý 06/10:** ngã ba / ngã tư có đèn giao thông, xe dừng đèn đỏ, xe vượt đèn bị xử lý | Xong (0.33.0) |
| 34 | **Nhân vật có vai trò:** chủ trọ, đối thủ, mối hàng, người cho vay, sếp cũ / đồng nghiệp cũ — tác động thật tới việc làm ăn | Xong (0.34.0) |
| 35 | **Đủ các tầng lớp:** thêm công nhân, xe ôm, vé số, đồng nát, sinh viên, chủ doanh nghiệp, khách du lịch… mỗi nhóm một thói quen | Xong (0.35.0 cư dân có bộ óc, 0.35.1 các tầng lớp; 0.36.0–0.37.0 đồ hoạ có chiều sâu) |
| 36 | **Cơ quan, đơn vị:** ngân hàng, bệnh viện, quản lý thị trường, trường học, điện lực — trụ sở, giờ làm, việc cần tới đó | Xong (0.38.0) |
| 37 | **Phát triển thương hiệu:** độ nhận biết, bảng hiệu, ly in tên, khách quen theo thương hiệu, tin đồn tốt / xấu | Xong (0.39.0) |
| 38 | **Tuyến truyện dài:** vài tuyến nhiều chương, kết khác nhau theo lựa chọn | Xong (0.40.0) |
| 39 | **Cân bằng lại và kiểm tra toàn bộ** | Xong (0.41.0) |

## Vào bên trong các toà nhà (từ 27/12/2026)

| Phase | Nội dung | Trạng thái |
|---|---|---|
| 103 | Vào trong UBND và ngân hàng làm thủ tục tại quầy | Xong (0.106.0) |
| 104 | Trạm y tế, Công an phường, Đội quản lý thị trường | Xong (0.107.0) |
| 105 | Nhà trọ, Nhà văn hoá, Nha khoa | Xong (0.107.0) |
| 106 | Sắp lại đồ trên vỉa hè hai bên đường theo ba dải | Xong (0.108.0) |
| 107 | Giao ly không theo hàng; trang trí, đổi màu, chia ca cho xe thứ hai | Xong (0.109.0) |
| 108 | Uy tín Lv.6–10, nhiệm vụ chính nối tiếp, chuỗi quán bốn nơi | Xong (0.110.1) |
| 109 | Thêm tiếng Nhật, Hàn, Pháp, Đức cho game, trang web, trang App Store | Xong (0.111.0) |
| 110 | Rà màn dọc, màn ngang, hiệu năng: quầy pha ngang mới, vùng chạm lớn hơn, phố không còn trống | Xong (0.112.0) |
| 111 | Pha nhanh khi quen tay, bốn mốc nhỏ trong nhiệm vụ chính, tranh WebP cho app nhẹ | Xong (0.113.0) |
| 112 | Mục tiêu ngày mai: mỗi tối gợi ý một việc vừa sức cho hôm sau | Xong (0.114.0) |
| 113 | Dù che mưa cùng nét tranh, cầm ở tay, không đè lên mặt | Xong (0.115.0) |
