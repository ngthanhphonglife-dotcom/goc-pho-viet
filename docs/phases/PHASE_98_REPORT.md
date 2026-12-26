# Phase 98 (0.102.0): bán trong quán, đứng sau quầy

Yêu cầu của chủ app 26/12: "Khi nào vào quán thì bán bên trong còn khi nào ra phố thì bán trên xe"; "Bên trong quán sẽ làm lại tất cả xóa cái cũ đi"; kiểu chơi đứng sau quầy, đồng bộ chibi ngoài phố; cảnh ngoài cửa phải là bên kia đường. Kế hoạch và prompt: `PHASE_98_TRONG_QUAN.md`.

## Đã làm

- **Luật chơi** `src/core/Counter.ts`: ba chỗ đứng, ba mâm; các bước rút từ công thức ngoài xe (`counterSteps`), ly luôn trước, lắc luôn sau; phin 6 giây, máy pha 3 giây (hai họng), lắc 1,6 giây, hâm bánh 2,5 giây, nhanh hơn khi máy pha đã nâng cấp. Chạm đồ mà mâm đang chọn không cần, mâm khác cần, thì tự chuyển mâm. Chất lượng: đúng thứ tự 3, lộn hoặc nhầm một lần 2, nhầm nhiều 1.
- **Màn hình** `src/screens/CounterPanel.ts`, CSS `.counter` / `.ct-*`: dọc hai hàng đồ nghề, ngang một hàng, iPad cả hai chiều; mọi cỡ theo `--c`. Ly đang pha vẽ bằng `paintCup`. Chiều, đêm, mưa bằng lớp phủ trên cùng một tranh nền.
- **Nối vào game** (`Boot.setupCounter`): phố ngừng chạy và ngừng vẽ khi đứng trong quán (`World.covered`), giờ vẫn trôi; tuần tra, chuyện đời sống chờ tới khi ra phố; hết ngày thì quán tự đóng. Khách đang ở xe theo vào quán (tối đa ba). Bấm "Ra phố" khi còn khách: phục vụ nốt rồi tự ra; bấm lần nữa thì ra luôn, khách đang chờ tính là bỏ về.
- **Tiền, uy tín, nhiệm vụ, khách quen** dùng chung với xe: tách `makeSale`, `bookSale`, `guestLost`, `guestRate` khỏi luồng cũ, công thức không đổi. Khách chỉ gọi món còn đủ nguyên liệu sau khi trừ phần đã hứa khách trước. Mưa tính như trời nhiều mây.
- **Tranh** `public/art/counter/` (1,6 MB): cắt bằng `tools/art/trong_quan/cat.py` từ 6 ảnh Gemini của chủ app. 21 khách nhìn thẳng (8 người khớp khách ngoài phố), thêm 10 hàng xóm và khách du lịch cắt từ chân dung sẵn có. Ba khách không dùng: k1 số 1 (mũ sai), 5 và 6 (áo khuy kiểu Trung Hoa).
- Bảng mặt bằng có nút "Vào quán bán". Tiếng Anh đủ.

## Cần theo dõi

- Giả lập một ngày trong quán (chạm mỗi 0,9 đến 1,6 giây): 68 ly, khoảng 1,7 triệu và 250.000đ tip ở uy tín 60; 74 ly, 1,9 triệu và 430.000đ tip ở uy tín 320; không mất khách nào. Hết khách chứ không phải hết tay, nên thu nhập do `COUNTER.rateMul` (1,15) quyết định. Người chơi thấy dễ quá thì hạ `COUNTER.patience`.
- Chưa có trong quán: người phụ, phục vụ bàn, đêm nhạc, tiệc sinh nhật, chuyện của khách đặc biệt, trang trí Noel / Tết. Các thứ này vẫn ở ngoài phố.

## Kiểm tra

- `tests/phase98_counter.spec.ts` (4 bài, dọc và ngang). Các bài liên quan đều đạt: phase 8, 10, 11, 23, 24, 25, 41, 45, 50, 57, 62, fix108.
- Chụp thật: iPhone 17 Pro Max dọc / ngang, iPhone SE, iPad dọc / ngang; ngày, đêm, mưa.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (cập nhật khi 1.18 lên TestFlight)

**Chưa build iOS:** đẩy với `[skip ci]` vì quy trình tự gắn build mới nhất vào phiên bản đang mở (1.17). Build khi 1.17 đã gửi duyệt, hoặc khi chủ app chọn gộp vào 1.17.
