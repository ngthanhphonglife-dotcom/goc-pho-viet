# Góc Phố Việt: quy ước làm việc

Người dùng nói tiếng Việt, thích trả lời ngắn, thực dụng. Chạy `npm run build` trước khi đẩy.

## Khi hoàn thành một phase (bắt buộc, làm trước khi báo "xong")

1. Tăng `VERSION` trong `src/version.ts` và `public/sw.js`; viết `docs/phases/PHASE_NN_REPORT.md`; đánh dấu phase trong `docs/phases/ROADMAP_STORY.md`.
2. **README.md**: cập nhật số "Phiên bản web hiện tại", tiêu đề "Game có gì (đến bản web X)", thêm/sửa hàng trong bảng tính năng, dòng test "đến `phaseNN`", mục Lộ trình (phase đã xong và phase tiếp theo). Số "đang phát hành" của App Store chỉ đổi khi một bản mới được duyệt.
3. **Chính sách quyền riêng tư** (`public/privacy.html`): chỉ sửa khi phase đổi cách xử lý dữ liệu: thêm SDK, mạng, tài khoản, quảng cáo, thanh toán, quyền thiết bị (mic, camera, vị trí, thông báo), hoặc dữ liệu rời máy. Nếu sửa, đổi "Cập nhật lần cuối" ở cả tiếng Việt và tiếng Anh, cập nhật nội dung hai ngôn ngữ, và nhớ cập nhật mục "Quyền riêng tư của ứng dụng" trong App Store Connect cho khớp. **Có hai bản**: `public/privacy.html` (kho game, Netlify) và `privacy.html` trong kho Public `goc-pho-viet-site` (địa chỉ App Store đang khai). Sau khi sửa (cả `support.html`), chạy `git clone --depth 1 https://github.com/ngthanhphonglife-dotcom/goc-pho-viet-site ../goc-pho-viet-site` (nếu chưa có), rồi `npm run sync:site`, commit và push kho đó (cần kho được gắn quyền ghi trong phiên). Nếu không đổi gì thì để nguyên, ghi "chính sách riêng tư: không đổi" trong báo cáo phase.
4. Chạy `npm run check:docs`. Nó báo README lệch phiên bản và quét mã tìm dấu hiệu cần sửa chính sách riêng tư. Phải ra "OK" (hoặc xử lý từng điểm nó nêu) rồi mới báo xong.
5. **Trang web giới thiệu** (`web-only/`, bố cục mới 29/12/2026): nếu phase đổi tính năng, giá, cách chơi hay giao diện thì cập nhật cho khớp (nhật ký ở `cap-nhat.html`, tính năng, hướng dẫn chơi, ảnh). Chỉ ghi điều có thật trong game (ví dụ tuỳ chọn bị ẩn trong Cài đặt thì không hướng dẫn). Game đang **trả phí** (mua một lần), không ghi "miễn phí". Giữ mọi tệp phẳng trong `web-only/`.
   - **Khung chung** (menu, chân trang, chuỗi `?v=`, mục "Mới trong bản X" ở trang chủ) do `tools/site-frame.mjs` ghi vào cả 8 trang: sửa ở đó, không sửa tay từng trang. `npm run sync:site` tự chạy tệp này trước khi chép. Menu: 5 mục chính, mục "Khác" chứa Ủng hộ tác giả và Quyền riêng tư, cờ ngôn ngữ, nút "Tải game".
   - **Bố cục:** trang chủ là "một ngày ở phố Hiên Nhà" (nền trời đổi từ sáng tới đêm, đường nhựa làm trục giờ). Căn trái, tiêu đề chữ lớn, danh sách kẻ mảnh; khung gỗ chỉ dùng cho cửa sổ cảnh game, nút đỏ chỉ dùng cho tải game và việc chính. Không quay lại kiểu mọi thứ nằm trong thẻ khung gỗ và ruy-băng.
   - **Hai ngôn ngữ:** chữ viết cặp `<span class="vi">` / `<span class="en">` (trang chủ, tính năng, hình ảnh) hoặc hai khối `class="vi"` / `class="en"` (hướng dẫn, nhật ký, hỗ trợ); sửa bản này thì sửa luôn bản kia, neo `#mục` ở bản Anh có đuôi `-en`.
   - **Nhật, Hàn, Pháp, Đức (từ 29/12/2026):** lấy phần tiếng Anh trong trang rồi thay chữ theo `web-only/dich-<mã>.js` (khoá là câu tiếng Anh, thẻ HTML thay bằng `{0}`, `{1}`). Sửa hay thêm câu tiếng Anh thì thêm khoá vào bốn tệp, chạy `node tools/check-dich.mjs` (phải ra "đủ bản dịch").
   - **Ảnh và phim ngắn:** `SITE_MEDIA=/thư/mục npx playwright test tests/site-media.spec.ts --project "iPhone 17 Pro Max (440x956@3)"` rồi `python3 tools/site_media.py /thư/mục`. Ảnh trong hướng dẫn vẫn là `g-*.webp`.
   - `web-only/theme.js`: mùa và ngày lễ, phim chạy khi nhìn thấy, xem ảnh lớn, gập chương hướng dẫn trên điện thoại, gập bản cập nhật cũ. Không đặt `max-age` cho html/css/js trong `netlify.toml`.
   - `web-only/privacy.html` được **tạo từ** `public/privacy.html` bằng `node tools/wrap-privacy.mjs`: sửa chính sách thì sửa `public/privacy.html`, chạy script rồi `node tools/site-frame.mjs`, commit cả hai file. `web-only/support.html` ghi đè `public/support.html` trên Netlify: sửa hỏi đáp thì sửa cả hai.
   - Trang chạy chính trên GitHub Pages (`https://ngthanhphonglife-dotcom.github.io/goc-pho-viet-site/`, kho `goc-pho-viet-site`; Netlify chỉ còn dự phòng): sửa gì trong `web-only/` thì chạy `npm run sync:site` rồi commit và push kho đó. Sửa `site.css` hay bố cục thì chạy thêm `node tools/check-site.mjs` (dò chữ bị che) trước khi push.
6. **Sổ tay phát hành trong Project** (`claude/app-release-runbook.md` qua công cụ Projects): cập nhật trạng thái phiên bản khi có thay đổi (gửi duyệt, được duyệt, giá, địa chỉ).
7. Thêm 1 dòng "README: đã cập nhật; chính sách riêng tư: đã sửa / không đổi; trang web giới thiệu: đã cập nhật / không đổi" vào cuối báo cáo phase.
8. Đẩy tất cả lên GitHub (kho game; kho `goc-pho-viet-site` nếu đổi trang pháp lý).

## Chữ trong game (sáu ngôn ngữ)

- Thêm câu tiếng Việt mới thì ghi `Việt|Anh|Nhật|Hàn|Pháp|Đức` (mỗi câu một dòng) vào một tệp tạm, chạy `python3 tools/i18n/add.py tệp`, rồi `python3 tools/i18n/check_langs.py`. Không chạy `tools/i18n/build.py` hay `extract.py` (xoá câu thêm tay).
- `docs/store/listing.json` và `whats-new.json`: có đủ khoá vi, en, ja, ko, fr, de cho bản mới.

## Đẩy lên git

- Commit chỉ có tài liệu (`**/*.md`, `docs/**`) không chạy workflow iOS. Commit có mã thì CI tự build TestFlight; bản gửi duyệt vẫn là bước tay duy nhất của người dùng.
- Muốn tránh build iOS cho một commit có mã, thêm `[skip ci]` vào thông điệp.
- Không thêm file workflow mới (token mặc định không đẩy được `.github/workflows` khi gộp `main` vào `app-capacitor`).
- `docs/store/whats-new.json`: khoá `default` luôn là nội dung mới nhất; khi có bản App Store mới, thêm khoá theo số bản.
