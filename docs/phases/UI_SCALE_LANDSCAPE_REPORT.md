# [BỔ SUNG — CỠ NÚT & CHƠI NGANG] Báo cáo (bản 0.18.1)

Theo yêu cầu ngày 04/10/2026: "tổng thể đang bị to quá, các nút hiện trên màn hình cần chỉnh lại và có thể chơi cả dọc và ngang".

**Thay đổi quyết định:** trước đây bố cục Master UI Phase 0 bị khoá. Theo yêu cầu mới, *cách sắp xếp* các khối HUD vẫn giữ (lịch – thời tiết – tiền – uy tín – cài đặt ở trên, nhiệm vụ bên trái, 4 nút bên phải, thanh 5 nút ở dưới), nhưng **kích thước** giờ chỉnh được và có thêm **bố cục ngang**.

## Đã làm
- **Cỡ nút** (Cài đặt › Cỡ nút): **Nhỏ 74% · Vừa 86% · Lớn 100%**. Mặc định đổi từ Lớn sang **Vừa**. "Lớn" là đúng cỡ gốc của Master UI. Áp cho toàn bộ HUD, cần điều khiển, nút tương tác, thông báo nổi; bảng và hội thoại giữ cỡ cũ.
- Hàng trên cùng: nhóm lịch / thời tiết / tiền bám mép trái, nhóm uy tín / cài đặt bám mép phải (trước đây chia theo % bề ngang nên không co được).
- **Chơi ngang** (màn hình rộng ≥ 1,2 lần cao — điện thoại xoay ngang, máy tính bảng ngang, máy tính):
  - Khung game phủ kín cửa sổ (không còn cột dọc hẹp ở giữa, không còn màn "Xoay điện thoại dọc để chơi").
  - Phố hiện thành **dải toàn cảnh**: thấy gần hết chiều dài phố cùng lúc.
  - HUD nhỏ lại và bám góc; thanh dưới gom về giữa; cần điều khiển về góc dưới trái, nút tương tác về góc dưới phải.
  - Bảng rộng hơn, cao tối đa 96% màn hình, nội dung dài thì cuộn trong bảng; hội thoại và màn hình mở game canh giữa.
  - Xoay qua lại giữa dọc và ngang khi đang chơi được, không mất trạng thái.
- App cài ra màn hình chính (PWA) cho phép cả hai hướng.

## Kiểm tra (Playwright)
- `ui-layout.spec.ts`: cỡ nút mặc định Vừa, đổi Nhỏ / Lớn đúng tỉ lệ, nút vẫn ≥ 44 px để chạm, không khối HUD nào đè nhau hay tràn, bảng không đổi cỡ, lưu qua lần mở sau · chơi ngang ở **844×390** (điện thoại) và **1366×768** (máy tính): menu, HUD, khung nhìn phố, 11 bảng, hội thoại đều vừa màn hình; chủ quầy không bị thanh dưới che; xoay về dọc bố cục trở lại.
- Phase 0, 1, 2, 4, 6, 17, 18 chạy lại trên iPhone 15 (ở cỡ "Lớn" = bố cục gốc). Các phase còn lại không chạy lại ở bản này.

## Sửa trong lúc làm
- Xoay màn hình làm lỗi vẽ khuôn mặt nhân vật (ảnh mặt cũ bị huỷ nhưng chưa gắn lại) → gắn lại mặt đang hiện mỗi lần vẽ lại phố.

## Ghi chú
- Trên điện thoại xoay ngang, nhân vật nhỏ hơn hẳn so với chơi dọc (đổi lại thấy cả phố).
- Chưa thử trên điện thoại thật; máy test là trình duyệt giả lập.
- Chế độ sắp xếp đồ trang trí, pha chế… dùng được ở chế độ ngang nhưng chưa được kiểm tra riêng từng bảng con (bảng pha chế, quà tặng, bài hỏi nhanh).

## Bổ sung bản 0.18.2 — lùi góc nhìn ra xa
Theo góp ý "góc nhìn phải rộng hơn để thấy đường phố và các nhà, mọi thứ hơi to":
- **Chơi dọc:** bề ngang phố nhìn thấy tăng từ 1080 lên 1350 đơn vị (rộng hơn 25%, mọi thứ nhỏ lại khoảng 20%). Thấy thêm nhà hai bên và trọn lòng đường.
- Vẽ thêm **vỉa hè bên này đường** ở dưới mép phố để lùi ra mà không hở nền; cụm hoa sữa tiền cảnh dời xuống sát đáy màn hình.
- Lớp trời và nhà xa tự giãn ngang cho vừa khung nhìn rộng hơn.
- **Chơi ngang trên máy tính / máy tính bảng:** dải nhìn cao hơn (1500 → 1900 đơn vị), thấy thêm tầng trên của nhà và lòng đường. Điện thoại ngang vốn đã thấy hết chiều dài phố nên không đổi.
- Kiểm tra lại trên iPhone 15: ui-layout, Phase 0, 2, 4, 14, 18 đều đạt. Các phase khác không chạy lại.

## Bổ sung bản 0.18.3 — lùi thêm lần nữa
- **Chơi dọc:** bề ngang nhìn thấy 1350 → 1600 đơn vị (so với ban đầu rộng hơn gần 50%, mọi thứ nhỏ đi khoảng một phần ba).
- Vỉa hè bên này đường rộng hơn, thêm hàng bồn cây cho đỡ trống.
- **Chơi ngang:** không đổi — màn hình ngang đã thấy trọn chiều dài phố (3 màn hình); muốn nhỏ hơn nữa phải có phố dài hơn (Phase 19).
- Camera không theo được nhân vật vào giữa màn hình khi đứng sát hai đầu phố (do khung nhìn rộng) — đúng thiết kế, đã sửa bài kiểm tra Phase 4 cho khớp.
- Kiểm tra lại trên iPhone 15: ui-layout, Phase 0, 2, 4 và bài kiểm tra vỉa hè của Phase 18 đạt.
