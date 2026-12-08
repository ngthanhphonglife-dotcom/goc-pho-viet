# Lộ trình 8 (từ phase 68)

Chủ dự án chọn ngày 07/12/2026 (sau Lộ trình 7 quán trong nhà): làm cả bốn hướng, kèm nhân vật quay mặt ra khi đi lại trong quán.
Giữ nguyên nguyên tắc: không cờ bạc, không tiền thật; dữ liệu chỉ trên máy; hình vẽ bằng mã / vector gốc; xếp hạng 4+.

| Phase | Nội dung | Trạng thái |
|---|---|---|
| 68 | **Nhân vật quay mặt ra:** dáng đi thẳng ra / vào màn hình (hai chân dạng hai bên, nhấc chân, tay đánh nhẹ); khách trong quán đi theo lối: ngang từ cửa, thẳng xuống lối giữa (quay mặt ra), rồi ngang vào ghế | Xong (0.81.0) |
| 69 | **Bếp và món ăn trong quán:** bếp nhỏ sau quầy; bánh mì chảo, bánh mì thập cẩm (chỉ khách trong quán gọi, hay gọi vào giờ ăn), làm bằng mini-game bánh mì có sẵn | Xong (0.82.0) |
| 70 | **Khách đặc biệt và chuyện trong quán:** vài khách quen ngồi lâu kể chuyện, mỗi người một chuỗi nhiệm vụ nhỏ, kỷ niệm lưu vào sổ ảnh | Xong (0.83.0) |
| 71 | **Hoạt động chill ngoài giờ:** câu cá ở bờ sông, đi chợ đêm, trò chơi tuổi thơ (mini-game nhẹ, phần thưởng là đồ trang trí / nguyên liệu) | Xong (0.84.0: câu cá, ném vòng ở chợ đêm, đá cầu với tụi nhỏ) |
| 72 | **Quán nhìn chéo vẽ bằng AI + khu đất rộng:** dựng lại cảnh trong quán theo góc chéo (sprite AI), thêm sân hiên, vườn, vỉa hè, đường, chủ quán đi bưng món / lau bàn bằng khung hình thật | Xong (0.85.0–0.85.1, TestFlight thử trước) |
| 73 | **Điều khiển chủ quán tự do:** cần điều khiển (joystick), đi tới gần bàn / quầy / ghế thì tự tương tác, vòng tiến độ, bảng phiếu món; trò chill (câu cá, ném vòng, đá cầu) chơi thật trong cảnh | Đang làm (0.85.5: đi tự do + va chạm + tìm đường + nút Phục vụ / Dọn bàn + bảng phiếu món; còn trò chill chơi thật) |
| 74 | **Quán thứ hai ở khu khác:** mở chi nhánh (bờ sông hoặc công viên), thuê người trông, xem doanh thu chuỗi hằng ngày | Xong (0.87.0): chi nhánh = nâng xe thứ hai, xem `PHASE_74_REPORT.md` |
| 73b | **Nhân vật AI còn lại:** nhân viên (Mai, Tú, Ngân, Chị Hạnh, Khang), khách đặc biệt (Ông Bảy, Cô Sáu, Anh Phong), công nhân, nam sinh, lực lượng ngoài phố; chờ bảng tư thế cùng mẫu | Chờ hình (prompt Gemini đã soạn: `docs/art/PHASE_75_PROMPTS.md`) |
| 75 | **Phố ngoài nhìn chéo vẽ bằng AI (chủ dự án chọn cách 2 ngày 08/12/2026):** viết lại phố theo góc chéo, liền một mạch với quán và khu đất rộng; nhà mặt phố, vỉa hè, mặt đường, xe cộ, người đi đường bằng hình AI | **Xong (0.86.0–0.86.1)**: cảnh, chuyển động, đi bộ ra phố, tương tác phố cũ và chill chơi tại chỗ. Báo cáo: `PHASE_75_REPORT.md` |
| 76 | **Ra phố bằng phố nhìn chéo (thay phố 2D):** bước 1 (0.88.0): khi đã khai trương quán, màn Ra phố là phố nhìn chéo, xe cà phê ở sân hiên, khách xếp hàng, chủ quán đứng bán, đường lui "Dùng phố 2D cũ" trong Cài đặt. Bước 2: phố nhìn chéo cho cả lúc chưa có quán (mặt bằng cho thuê), bước 3: Chú Tư, Cô Ba, công an, xe ôm, nhà hàng xóm, quầy đối thủ chuyển sang phố mới và bỏ hẳn phố 2D, bước 4: đi ra vào quán bằng cách đi bộ qua cửa | Bước 1 xong (0.88.0), bước 2 xong (0.90.0, Phase 78); bước 3 một phần xong (0.91.0, Phase 79: 6 nhân vật có tên), xe lực lượng, xe ôm, cứu thương và mặt tiền quán xong (0.92.0, Phase 80); còn quầy đối thủ, xe trái cây, nối tuần tra / xe ôm của phố 2D vào phố mới |
| 77 | **Tách phố ngoài và quán trong:** hai cảnh riêng, mặt tiền quán đặc có cửa, mỗi cảnh có vùng đi lại và camera riêng | Xong (0.89.0), xem `PHASE_77_REPORT.md` |
| 78 | **Phố nhìn chéo cả lúc chưa có quán (Phase 76 bước 2):** mặt bằng cho thuê / sắp khai trương / quán trên phố nhìn chéo | Xong (0.90.0), xem `PHASE_78_REPORT.md` |
| 79 | **Nhân vật có tên trên phố nhìn chéo (Phase 76 bước 3, một phần):** Chú Tư, Cô Ba, bác sĩ, công an phường, QLTT, CSGT | Xong (0.91.0), xem `PHASE_79_REPORT.md` |
| 80 | **Mặt tiền quán và xe lực lượng vẽ bằng AI (Phase 76 bước 3, tiếp):** mặt tiền ảnh (bảng I), xe ôm có khách, xe công an, xe CSGT, xe cứu thương (bảng H) | Xong (0.92.0), xem `PHASE_80_REPORT.md` |
| 81 | **Phố cũ hiện hình trong phố nhìn chéo:** lịch tuần tra (CSGT, công an, trật tự đô thị, y tế), ki-ốt quán đối diện có anh Khang, xe trái cây Dì Chín, xe ôm chở khách, đèn nháy xe lực lượng / cứu thương, đi thẳng vào cửa là vào quán | Xong (0.93.0), xem `PHASE_81_REPORT.md` |
| 82 | **Sửa hình và phố sống động hơn:** phần 1 (0.94.0): hết nền tối ở mép phố, đường / sông kéo dài, xe cùng làn không chồng nhau, màn chính ảnh phố nhìn chéo. Phần 2: khung động tác nhân vật theo bảng anh vẽ (`docs/art/PHASE_82_PROMPTS.md`), chuyển động cảnh bằng code | Phần 1 xong (0.94.0); phần 2 đang làm (0.95.0: Chú Tư, chuyển động cảnh; chờ bảng các nhân vật còn lại), xem `PHASE_82_REPORT.md` |
