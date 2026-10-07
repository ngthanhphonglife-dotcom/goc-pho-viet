# Góc Phố Việt — Danh sách kiểm tra trước khi phát hành

Bản web: `main` → Netlify. Bản app: nhánh `app-capacitor`, workflow "Auto iOS TestFlight" tự chạy mỗi lần đẩy lên `main` (chi tiết trong runbook ở Project: `claude/app-release-runbook.md`).

## 1. Trên máy thật (việc cần người làm)
Mở bản TestFlight mới nhất trên iPhone, chơi ít nhất 10 phút rồi kiểm tra:

- [ ] **Đo hiệu năng**: Cài đặt › Đo hiệu năng máy này. Chụp màn hình bảng kết quả. Mong đợi: từ 50 khung hình/giây trở lên ở mức hình Cao trên iPhone 12 trở lên.
- [ ] Bật Cài đặt › Hiện số khung hình, đi hết phố (kể cả các khu mới nếu đã mở), xem lúc mưa to và lúc đông khách có tụt dưới 40 không.
- [ ] Máy có nóng, hao pin bất thường sau 15 phút không. Nếu có: thử 30 khung hình.
- [ ] Ván mới: đặt tên, Chú Tư hướng dẫn, mua – pha – bán ly đầu tiên, hết Ngày 1.
- [ ] Hiệu ứng: khói ở quầy, tiền bay khi bán, thẻ ngày mới, đèn trang trí sáng ban đêm.
- [ ] Âm thanh: nhạc, tiếng phố, tiếng pha chế; tắt chuông máy thì có im không; nghe nhạc app khác có bị ngắt không.
- [ ] Xoay ngang / dọc; tai thỏ và thanh Home không che nút.
- [ ] Thoát app giữa chừng rồi mở lại: còn đúng ngày, tiền, bước hướng dẫn.
- [ ] Đổi English rồi đổi lại Tiếng Việt.
- [ ] Bàn phím khi đặt tên không che ô nhập.

## 2. Tự động (đã có bài kiểm tra)
- [ ] `npm run build` không lỗi.
- [ ] `npx playwright test tests/phase27.spec.ts` (đo khung hình, tự chỉnh, tải nặng) đạt trên 5 cỡ màn hình.
- [ ] Bài của phase vừa sửa đạt trên 5 cỡ màn hình; các bài cũ có liên quan đạt trên iPhone 15.
- [ ] `npm run sim` — bảng cân bằng trong `docs/balance/SIMULATION.md` không lệch bất thường.
- [ ] `python3 tools/i18n/extract.py && python3 tools/i18n/build.py` báo 0 chuỗi chưa dịch.

## 3. Mỗi lần ra bản
- [ ] Đổi `VERSION` trong `src/version.ts` và `public/sw.js`.
- [ ] Đẩy lên `main`; xem Netlify (Deploys) báo "Published" và Actions: "Auto iOS TestFlight" xanh.
- [ ] Bản phát hành App Store mới: đặt biến `APP_VERSION` trước khi build, viết "Có gì mới", xem lại ảnh chụp, bấm Add for Review.
- [ ] Nếu thêm thu thập dữ liệu, tài khoản, quảng cáo hoặc mua trong app: sửa chính sách riêng tư và App Privacy trước.

## 4. Giới hạn đã biết
- Dữ liệu chơi nằm trong bộ nhớ của app trên máy (không có tài khoản, không đồng bộ). Xoá app là mất; có Xuất / Nhập file lưu trong "Ván đã lưu".
- Bản tiếng Anh chưa được người bản ngữ soát.
- Google Play chưa bắt đầu (cần tài khoản và đợt thử kín 12 người trong 14 ngày).
- Sau khi mua hết mọi thứ, tiền vẫn dồn lại (chưa có chỗ tiêu tiền cuối game).
