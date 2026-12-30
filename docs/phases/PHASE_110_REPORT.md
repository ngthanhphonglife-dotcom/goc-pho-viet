# Phase 110 (0.112.0): chơi dọc, chơi ngang, hiệu năng (bản App Store 1.20)

Yêu cầu 29/12/2026: tối ưu màn dọc, màn ngang, hiệu năng, logic; đề xuất nâng cấp.

**Lỗi nặng đã sửa: phố trống, chỉ còn nền xanh**
- Tái hiện được: khai trương mặt bằng khi phố có xe ôm. Phố dựng lại tranh, ảnh cũ bị huỷ, nhưng chiếc xe ôm đang đậu vẫn giữ ảnh cũ nên khung hình lỗi. Sau ba lần thử, game thôi vẽ hẳn.
- Nguyên nhân thứ hai, sâu hơn: khi một khung hình lỗi giữa chừng, bộ gom lệnh vẽ của PixiJS 8 giữ lại danh sách dở dang, nên khung nào sau đó cũng lỗi, kể cả khi đã dựng lại phố.
- Sửa ở `src/world/World.ts`: xe ôm nhận ảnh mới lúc dựng lại; `dropDead()` gỡ riêng hình hỏng và dọn danh sách dở dang, phố vẽ tiếp ngay.
- Bản 1.18 và 1.19 chưa có phần sửa này.

**Màn ngang:** quầy pha ở xe trước đây dồn vào một phần ba giữa màn hình, chữ khoảng 5–6 điểm. Nay ba cột: khách và công thức, hai kệ đồ, mặt quầy gỗ (`art/brew/desk_wood.jpg`, cắt từ tranh quầy có sẵn). Chữ công thức từ 11,5 điểm. Đã xem ở 667×375, 844×390, 956×440, 1024×768, tiếng Đức, Pháp, Nhật, Anh.

**Vùng chạm (iPhone 15 ngang):** nút cộng tiền 43×43 (hình 18×18), bánh răng 43×45 (hình 31×31), nút mở nhiệm vụ 46×35. Nút giữ để xay, dập, chiết cao thêm. `#app` dùng `overflow: clip` để khung game không bị cuộn lệch.

**Hiệu năng (đo trên trình duyệt máy chủ, chưa phải iPhone thật):** phố đông mỗi khung 7–11 lệnh vẽ, ảnh phố khoảng 100 MB, phần mã khoảng 5% thời gian; không có điểm nóng lớn. Bỏ dò trang tìm bảng đang mở ở mỗi khung hình (trước chiếm khoảng một phần mười thời gian mã).

**Đề xuất tiếp theo**
1. Nén tranh: 766 ảnh PNG nặng 115 MB, thử 60 ảnh sang WebP chất lượng 90 còn khoảng một phần tư. App tải nhanh hơn, mở game nhanh hơn (hiện mở game đọc 63 MB, 424 tệp). Cần thử trên iPhone thật.
2. Pha nhanh: món đã pha hoàn hảo nhiều lần thì pha bằng một chạm, đỡ lặp.
3. Phố về đêm: cửa sổ nhà, biển hiệu, đèn đường sáng lên; hiện mới có đèn ở xe, sửa xe, tạp hoá và quán.
4. Bảng Tổng kết ngày: thêm một mục tiêu nhỏ cho ngày mai, có thưởng.
5. Người mới: mô phỏng cho thấy chơi thong thả khai trương mặt bằng khoảng ngày 26, chơi đều tay khoảng ngày 12; thêm mốc nhỏ ở giữa.
6. Widget và Game Center.
7. Đồng bộ iCloud cho ván chơi.

**Kiểm tra:** `tests/phase110_play.spec.ts` ở iPhone 15 dọc, ngang, 17 Pro Max, iPad đều qua. Chạy lại `brew047`, `fix067`, `phase43`, `phase60`, `phase98`, `phase99`, `phase106_rotate`, `phase109_serve_cart2` ở iPhone 15 dọc và ngang: 36 bài qua hết (trước khi thêm phần dọn danh sách dở dang).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.20, sáu ngôn ngữ).
