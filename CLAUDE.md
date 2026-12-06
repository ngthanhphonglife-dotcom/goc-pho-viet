# Góc Phố Việt: quy ước làm việc

Người dùng nói tiếng Việt, thích trả lời ngắn, thực dụng. Chạy `npm run build` trước khi đẩy.

## Khi hoàn thành một phase (bắt buộc, làm trước khi báo "xong")

1. Tăng `VERSION` trong `src/version.ts` và `public/sw.js`; viết `docs/phases/PHASE_NN_REPORT.md`; đánh dấu phase trong `docs/phases/ROADMAP_STORY.md`.
2. **README.md**: cập nhật số "Phiên bản web hiện tại", tiêu đề "Game có gì (đến bản web X)", thêm/sửa hàng trong bảng tính năng, dòng test "đến `phaseNN`", mục Lộ trình (phase đã xong và phase tiếp theo). Số "đang phát hành" của App Store chỉ đổi khi một bản mới được duyệt.
3. **Chính sách quyền riêng tư** (`public/privacy.html`): chỉ sửa khi phase đổi cách xử lý dữ liệu: thêm SDK, mạng, tài khoản, quảng cáo, thanh toán, quyền thiết bị (mic, camera, vị trí, thông báo), hoặc dữ liệu rời máy. Nếu sửa, đổi "Cập nhật lần cuối" ở cả tiếng Việt và tiếng Anh, cập nhật nội dung hai ngôn ngữ, và nhớ cập nhật mục "Quyền riêng tư của ứng dụng" trong App Store Connect cho khớp. **Có hai bản**: `public/privacy.html` (kho game, Netlify) và `privacy.html` trong kho Public `goc-pho-viet-site` (địa chỉ App Store đang khai). Sau khi sửa (cả `support.html`), chạy `git clone --depth 1 https://github.com/ngthanhphonglife-dotcom/goc-pho-viet-site ../goc-pho-viet-site` (nếu chưa có), rồi `npm run sync:site`, commit và push kho đó (cần kho được gắn quyền ghi trong phiên). Nếu không đổi gì thì để nguyên, ghi "chính sách riêng tư: không đổi" trong báo cáo phase.
4. Chạy `npm run check:docs`. Nó báo README lệch phiên bản và quét mã tìm dấu hiệu cần sửa chính sách riêng tư. Phải ra "OK" (hoặc xử lý từng điểm nó nêu) rồi mới báo xong.
5. **Trang web giới thiệu** (`web-only/index.html`, `huong-dan.html`, `ung-ho.html`, `site.css`): nếu phase đổi tính năng, giá, cách chơi hay giao diện thì cập nhật cho khớp (nhật ký cập nhật, mục tính năng, hướng dẫn chơi, ảnh `shot-*.jpg`). Chỉ ghi điều có thật trong game (ví dụ tuỳ chọn bị ẩn trong Cài đặt thì không hướng dẫn). Game đang **trả phí** (mua một lần), không ghi "miễn phí". Giữ mọi tệp phẳng trong `web-only/`. Mỗi lần sửa `site.css` hoặc `theme.js` phải đổi chuỗi `?v=...` ở các thẻ link/script của cả 8 trang (và trong `tools/wrap-privacy.mjs`) để trình duyệt không giữ bản cũ; không đặt `max-age` cho html/css/js trong `netlify.toml`. Mỗi mục menu là một trang riêng (index, tinh-nang, hinh-anh, huong-dan, cap-nhat, support, ung-ho, privacy, nhật ký bản mới ở `cap-nhat.html`). Menu trên cùng giống hệt nhau ở mọi trang. Giao diện đổi theo mùa/ngày lễ nằm ở `web-only/theme.js` + cuối `site.css` (mọi trang nạp `theme.js`): thêm trang mới thì sửa menu ở tất cả (rồi chạy lại `node tools/wrap-privacy.mjs`). **Hai ngôn ngữ:** mọi nội dung 5 trang có bản Việt (`class="vi"`) và bản Anh (`class="en"`), chuyển bằng lá cờ ở menu (lưu trong `localStorage`, mặc định theo ngôn ngữ trình duyệt); sửa chữ ở bản này thì sửa luôn bản kia, neo `#mục` ở bản Anh có đuôi `-en`. `web-only/privacy.html` được **tạo từ** `public/privacy.html` bằng `node tools/wrap-privacy.mjs`: sửa chính sách thì sửa `public/privacy.html`, chạy script, commit cả hai file. `web-only/support.html` ghi đè `public/support.html` trên Netlify: sửa hỏi đáp thì sửa cả hai.
6. **Sổ tay phát hành trong Project** (`claude/app-release-runbook.md` qua công cụ Projects): cập nhật trạng thái phiên bản khi có thay đổi (gửi duyệt, được duyệt, giá, địa chỉ).
7. Thêm 1 dòng "README: đã cập nhật; chính sách riêng tư: đã sửa / không đổi; trang web giới thiệu: đã cập nhật / không đổi" vào cuối báo cáo phase.
8. Đẩy tất cả lên GitHub (kho game; kho `goc-pho-viet-site` nếu đổi trang pháp lý).

## Đẩy lên git

- Commit chỉ có tài liệu (`**/*.md`, `docs/**`) không chạy workflow iOS. Commit có mã thì CI tự build TestFlight; bản gửi duyệt vẫn là bước tay duy nhất của người dùng.
- Muốn tránh build iOS cho một commit có mã, thêm `[skip ci]` vào thông điệp.
- Không thêm file workflow mới (token mặc định không đẩy được `.github/workflows` khi gộp `main` vào `app-capacitor`).
- `docs/store/whats-new.json`: khoá `default` luôn là nội dung mới nhất; khi có bản App Store mới, thêm khoá theo số bản.
