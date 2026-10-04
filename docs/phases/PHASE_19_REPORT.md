# [PHASE 19 — BẢN ĐỒ & MỞ RỘNG KHU VỰC] Báo cáo (bản 0.19.0)

## Đã làm
- **Phố dài gấp gần 3 lần** (3240 → 8820 đơn vị), thêm 4 khu vẽ mới nối tiếp về bên phải:
  | Khu | Mở khi | Có gì |
  |---|---|---|
  | Khu hành chính | Mở sẵn | UBND phường, trạm y tế, công an phường — chạm vào là mở bảng làm giấy tờ |
  | Chợ Hoa Sữa | Uy tín Lv.2 | Nhà lồng chợ, 4 sạp mái bạt. Sạp sỉ bán nguyên liệu rẻ hơn 15% (06:00–11:00) |
  | Công viên Hoa Sữa | Uy tín Lv.3 | Cổng, bãi cỏ, đài phun nước, ghế đá. Khách +10%; dán tờ rơi → hôm đó thêm +15% |
  | Bờ sông | Uy tín Lv.4 | Lan can đá, thuyền, cầu. Chiều tối khách +10%; ngắm hoàng hôn → +2 uy tín mỗi ngày |
- **Bảng Bản đồ** (nút Bản đồ trên màn hình chơi): dải bản đồ theo đúng thứ tự các khu, thẻ từng khu có ảnh thật của khu, lợi ích, trạng thái khoá / "Bạn đang ở đây", nút **Đi tới** (màn hình mờ đi rồi hiện ở nơi mới). Có dòng chỉ nhiệm vụ đang theo dõi nằm ở khu nào.
- **Đi bộ cũng tới được:** các khu liền nhau trên cùng một con phố. Tới mép khu chưa mở thì dừng và hiện nhắc "Phía trước là … — mở khi uy tín đạt Lv.N".
- Lên cấp uy tín: bảng lên cấp ghi thêm khu mới mở, kèm thông báo "Bản đồ: mở khu …".
- **Khu hành chính thay chuyến xe buýt:** nút "Đi tới khu hành chính" trong Túi đồ giờ cho chủ quầy đi bộ sang UBND; không còn cộng 40 phút.
- Người qua đường, xe cộ, khách, lực lượng tuần tra dùng hết phần phố đã mở; phố dài hơn thì người qua đường nhiều hơn tương ứng.
- Đèn đường, ô cửa sáng buổi tối cho các khu mới; cây và cột đèn là vật cản.
- Lưu / tải lại: khu đã mở, ngày dán tờ rơi, ngày ngắm hoàng hôn.

## Kỹ thuật
- `src/data/zones.ts` (toạ độ, điều kiện, lợi ích), `src/core/Areas.ts` (mở khu, hệ số khách, tờ rơi, hoàng hôn), `src/screens/MapPanel.ts`.
- `World.setLimit(x)`: một mép phải chung cho camera, lưới đi lại, người qua đường, xe, tuần tra, khách.
- Art: `tools/art/world.py` thêm `zone_admin / zone_market / zone_park / zone_river`, nới lớp nhà xa và tiền cảnh; xuất ảnh nhỏ từng khu cho bản đồ.
- Trần điểm ảnh cho lớp phố chính (18 triệu điểm ảnh) để bộ nhớ không tăng theo chiều dài phố → trên iPad hình phố mềm hơn một chút so với trước (khoảng 83% độ nét tối đa).

## Kiểm tra (Playwright)
- `phase19.spec.ts` (3 bài) đạt trên **cả 5 cỡ màn hình**: mở khu theo cấp, bảng bản đồ vừa màn hình, đi tới từng khu, giá sạp sỉ và giờ bán, tờ rơi, hoàng hôn, mép khu chưa mở, tìm đường qua chỗ nối khu, khách tới từ mép phải mới, lưu / tải lại, save cũ.
- Chạy lại trên iPhone 15: Phase 0, 2, 4, 9, 14, 17, 18 và bố cục dọc / ngang (`ui-layout`) — đạt sau khi sửa 3 chỗ dưới đây. Các test cũ chạy trên phố ở bề rộng ban đầu (3240) qua cờ thử nghiệm, vì chúng kiểm tra toạ độ của phố cũ.
- Sau lượt chạy 5 màn hình còn hai sửa nhỏ (dời một cột điện 25 đơn vị, sửa người qua đường ở mép khu); sau đó chỉ chạy lại Phase 19, Phase 0, bài chạm điểm của Phase 2 và bài đám đông của Phase 14 trên iPhone 15.
- Không chạy lại ở bản này: Phase 1, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16.

## Lỗi gặp và đã sửa
- Người qua đường khi đi ra khỏi mép khu đang mở coi cả đoạn phía sau là vật cản → sửa cách tính vùng đi được.
- Cột điện mới ở chỗ nối khu nằm sát mép phố cũ → dời sang phải.
- Test Phase 0 và Phase 2 còn chờ bảng "sắp ra mắt" khi bấm Bản đồ / biển chỉ đường → đổi sang kiểm tra bảng Bản đồ thật.

## Thay đổi so với trước
- Test Phase 17 sửa: đi khu hành chính không còn tốn 40 phút.

## Bổ sung bản 0.19.1 (theo góp ý sau khi chơi thử)
**Chỗ bán ở phố Hoa Sữa thoáng hơn**
- Bỏ hai chậu cây sát xe cà phê và chiếc ghế đỏ lẻ; dời thùng rác về gần trạm xe buýt, xe trái cây sang phải, chú chó sang cạnh tạp hoá Cô Ba.

**Dời quầy sang khu khác để bán**
- Trong bảng Bản đồ có nút **"Dời quầy tới đây"** ở Chợ, Công viên, Bờ sông (khu đã mở). Khu hành chính không cho bán.
- Dời mất 30 phút trong game; còn khách đang chờ hoặc đã gần hết ngày thì chưa dời được.
- Cả quầy đi theo: xe, mái che, máy pha, bảng menu, bàn ghế, đèn quầy, chỗ khách xếp hàng, chỗ chủ quầy đứng, đồ trang trí, khách quen (Mai), và cả người kiểm tra cũng tới đúng chỗ quầy đang đứng.
- Đông / vắng theo nơi bán:
  | Nơi đặt quầy | Lượng khách |
  |---|---|
  | Phố Hoa Sữa | Đều cả ngày |
  | Chợ | 06:00–11:00 +35%, sau đó −20% |
  | Công viên | 15:00–19:00 +30%, 06:00–08:00 +15%, giờ khác −10% |
  | Bờ sông | 17:00–21:00 +40%, ban ngày −25% |
- Để có chỗ đặt quầy: chợ còn 2 sạp (rau, trái cây); công viên dời bảng thông báo, bớt một ghế đá; bờ sông bỏ biển tên, dời chỗ ngắm hoàng hôn sang trái.

**Người riêng của từng khu** (có lịch theo giờ, chạm vào thì nói chuyện)
- Chợ: Cô Sáu bán rau (06:00–12:00), Chú Năm bán trái cây (06:00–13:00).
- Công viên: Ông Bảy ngồi ghế đá (sáng sớm và chiều), Bé Na ra chơi (15:00–18:30).
- Bờ sông: Anh Phong chụp ảnh (sáng sớm và 16:00–19:00).

**Tải nhanh hơn**
- Hình phố chia thành 5 khúc theo khu. Lúc mở game chỉ tải phố Hoa Sữa + khu hành chính (khoảng 395 KB thay vì 716 KB); khu nào mở tới thì mới tải khu đó.
- Vẽ lại phố (khi xoay màn hình, đổi cỡ) cũng nhẹ hơn vì mỗi ô chỉ vẽ khúc nằm trong nó.

**Kiểm tra bổ sung** (`phase19b.spec.ts`)
- Dời quầy (chợ → bờ sông → công viên → về phố), khách và khách quen tới đúng chỗ, vật cản đổi theo, đông vắng theo nơi bán, lưu / tải lại.
- Người ở các khu có mặt đúng giờ, nói chuyện được.
- Tải hình theo khu: lúc đầu 2 khúc, mở hết thì đủ 5 khúc và lớp phố phủ kín.
- **Phố dài ở chế độ ngang** (844×390 và 1366×768): khung nhìn, kéo tới cuối phố, bảng bản đồ vừa màn hình, dời quầy, xoay về dọc.

**Kết quả chạy thử bản 0.19.1**
- Toàn bộ các bài kiểm tra (Phase 0 → 19, âm thanh, bố cục) chạy lại trên iPhone 15: 40 đạt, 4 hỏng vì kỳ vọng cũ (tên file hình phố, số nhân vật trên phố) — đã sửa bài kiểm tra và chạy lại 4 bài đó: đạt.
- `phase19.spec.ts` và `phase19b.spec.ts` chạy trên 4 cỡ màn hình còn lại: đạt (bài chế độ ngang tự đặt cỡ màn hình nên chỉ chạy một lần).
- Lỗi tìm ra khi chạy màn hình 9:16 (360×640): bảng Bản đồ dài quá màn hình, nút đóng bị khuất → cho bảng cuộn bên trong. Sau sửa này chỉ chạy lại Phase 19 trên 4 màn hình kia, và Phase 0 + bài dời quầy + bài chế độ ngang trên iPhone 15; các phase khác không chạy lại (thay đổi chỉ là CSS của riêng bảng Bản đồ).
- Lỗi khác đã sửa: hai ghế xanh ở góc dù bị nhận nhầm là đồ của quầy nên chạy theo quầy.

## Chưa làm / ghi chú
- **Chưa thử trên điện thoại thật** — việc này tôi không làm được từ máy test (chỉ có trình duyệt giả lập); cần bạn mở link trên điện thoại và báo lại nếu có gì lạ.
- Lợi ích có sẵn của công viên / bờ sông cộng dồn với hệ số nơi bán (ví dụ bán ở bờ sông buổi tối rất đông) — sẽ cân lại ở Phase 24.
- Khi quầy ở xa, nút "Cửa hàng" vẫn đưa về tạp hoá Cô Ba ở phố Hoa Sữa (đi bộ xa); có thể dùng Bản đồ để đi nhanh.
- Người ở khu mới chưa có nhiệm vụ / chỉ số thân thiết riêng.
