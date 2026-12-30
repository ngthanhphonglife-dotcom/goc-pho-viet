# Phase 111 (0.113.0): pha nhanh, mốc nhỏ, app nhẹ (bản App Store 1.21)

Chủ app đồng ý làm đề xuất 1, 2, 3 của phase 110 (30/12/2026). Bản 1.19 vừa được duyệt nên 1.20 dựng riêng từ mã 0.112.0; phần này vào 1.21.

**Pha nhanh**
- Tự tay pha đủ 8 ly Ngon trở lên của một món (ở xe, cho khách đứng uống, hoặc trong quán) thì quen tay món đó. Ly người phụ pha không tính.
- Từ đó có nút "Pha nhanh" ở Quầy hàng (đặt lên khay), Đơn hàng và khách đứng uống. Ly pha nhanh ở mức Ngon; muốn Tuyệt hảo (tiền boa cao hơn) thì bấm "Tự pha". Hàng chợ đầu mối vẫn nâng hạng ly như trước.
- Dữ liệu: `skills` trong ván lưu. Ván cũ đã bán từ 20 ly Tuyệt hảo thì quen tay sẵn Cà phê đen và Cà phê sữa.

**Bốn mốc nhỏ trong nhiệm vụ chính:** Quen tay một món, Có 2 khách quen, Quen tay 3 món, Nâng quầy lên Lv.3. Ván cũ đã qua đoạn đó thì nhận thêm, không mất nhiệm vụ đang làm. Theo mô phỏng, chơi thong thả lên uy tín Lv.5 ngày 24 (trước là 26): tác dụng chính là luôn có việc gần để làm, không phải rút ngắn thời gian.

**Tranh WebP:** `tools/webp-plugin.mjs` chạy lúc `npm run build`: 766 tranh PNG trong `dist/art` thành WebP (115,3 MB còn 27,8 MB, cả `dist` 139 MB còn khoảng 51 MB), tên trong mã, CSS và JSON đổi theo. Tranh gốc và mã nguồn vẫn là `.png`. Phần trong suốt giữ nguyên từng điểm. Tắt để so: `NO_WEBP=1 npm run build`. Khi viết mã, đuôi tệp phải nằm liền trong chuỗi (`.png`), không ghép kiểu `"." + đuôi`.
Chưa đo trên iPhone thật; khi có build 1.21 nhờ chủ app xem game mở có nhanh hơn và tranh có đẹp như cũ không.

**Sửa giao diện khi chụp ảnh App Store năm thứ tiếng (30/12):** chữ thời tiết không thò ra ngoài khung; quầy pha màn dọc, nút "?" không che chữ Huỷ dài; chữ "Đã sôi" đọc được (trước màu trắng trên nền kem); iPad nằm ngang, nút trò chuyện không đè nút Trang trí và quầy pha gọn lại.

**Ảnh App Store theo ngôn ngữ:** `SHOT_LANG=en npx playwright test -c tools/store/playwright.config.ts` ra `docs/store/en/<iphone|ipad>` (đổi sang JPG cho nhẹ kho); `tools/asc-release.mjs` tự lấy đúng bộ, chưa có thì dùng bộ tiếng Việt.

**Kiểm tra:** `tests/phase111_quick.spec.ts` (4 bài) qua ở iPhone 15 dọc và ngang. Chạy lại 14 tệp bài cũ ở iPhone 15 dọc: 50 qua, 1 trượt vì bài thử gọi thẳng tên `.png` (đã sửa bài thử, chạy lại qua).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.21, sáu ngôn ngữ). Hướng dẫn chơi thêm mục Pha nhanh khi 1.21 phát hành.
