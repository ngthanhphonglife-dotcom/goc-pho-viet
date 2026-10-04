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

## Chưa làm / ghi chú
- Quầy cà phê vẫn đặt cố định ở phố Hoa Sữa; chưa có việc dời quầy sang khu khác để bán.
- Khu mới chưa có nhân vật riêng (người bán ở chợ, người đi dạo công viên là người qua đường chung).
- Chế độ ngang chỉ được kiểm tra qua bài bố cục cũ (phố 3240); chưa có bài riêng cho phố dài ở chế độ ngang.
- Chưa thử trên điện thoại thật; thời gian tải lần đầu tăng do hình phố lớn hơn (716 KB cho lớp chính).
