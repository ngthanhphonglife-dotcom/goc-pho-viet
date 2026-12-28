# Phase 105.3 (0.107.3): xoay máy khi đang trong nhà

Người dùng quay màn hình iPhone 17 Pro Max (TestFlight 1.18, build 1287): vào nhà trọ, nhà văn hoá, nha khoa rồi xoay ngang dọc thì phòng lệch, người trực ra ngoài khung, có lúc cả phòng bé xíu; ra phố có lần chỉ còn nền xanh.

- **Phòng lệch:** iPhone báo `resize` khi đang xoay dở, số đo còn cũ, rồi không báo lại. Nay `installViewportSettle` (`src/ui/viewport.ts`) theo dõi thêm 1,2 giây và phát lại `resize` khi số đo đổi, nên mọi bảng đang mở và con phố đều dàn lại. Phòng và quầy trong quán còn có `ResizeObserver` riêng, đo theo khung thật.
- **Phố trống:** không dựng lại được đúng lỗi này trên máy thử. Nguyên nhân khả dĩ nhất là hết bộ nhớ vẽ: trước đây mỗi lần xoay trong nhà vẫn dựng lại toàn bộ tranh phố đang bị che. Nay trong nhà không dựng; ra phố mới dựng một lần nếu cỡ màn đổi. Thêm ba lớp phòng hờ trong `World.ts`: dựng hỏng thì tự thử lại, một khung hình lỗi không làm đứng phố, iOS thu hồi rồi trả lại ngữ cảnh vẽ thì phố dựng lại.
- **Mảng trắng lúc xoay:** nền khung app (`capacitor.config.ts`, nhánh `app-capacitor`) đổi sang màu giấy kem.
- `tools/asc-release.mjs`: gắn được build vào phiên bản mà chủ app đã rút khỏi hàng duyệt.

**Kiểm tra:** `tests/phase106_rotate.spec.ts` bắt chước số đo trễ của iPhone (bản 0.107.2 trượt ở cả 8 phòng, bản này đạt): 8 toà nhà và quầy trong quán, mỗi nơi xoay 4 lần, trên iPhone 17 Pro Max và iPad; mất rồi trả ngữ cảnh vẽ; dựng phố hỏng hai lần. Chưa thử trên iPhone thật.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi.
