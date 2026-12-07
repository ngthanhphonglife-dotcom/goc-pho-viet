# Trang web giới thiệu: thiết kế lại, chuyển sang GitHub Pages, thêm ảnh hướng dẫn (07/12/2026)

## Việc đã làm
- **Chuyển nơi chạy:** Netlify hết credit miễn phí, trang giới thiệu nay chạy ở kho Public `goc-pho-viet-site` qua GitHub Pages: https://ngthanhphonglife-dotcom.github.io/goc-pho-viet-site/. `tools/sync-site.mjs` chép cả `web-only/*`, `public/icons`, `public/fonts` (và `.nojekyll`) sang kho đó, gỡ tệp thừa. Netlify chỉ còn dự phòng.
- **`docs/store/urls.json`** trỏ Support / Privacy / Marketing URL sang GitHub Pages (áp dụng ở lần chạy workflow phát hành tới, bản 1.15). Thẻ `canonical`, `og:image`, JSON-LD, `sitemap.xml`, `robots.txt` cũng đổi sang địa chỉ mới.
- **Thiết kế lại theo Bộ nhận diện Góc Phố Việt (bản 1.1):** `site.css` viết lại. Màu đỏ phố #AE1C3F, kem #F5EDE0, vàng ly sữa #E6B325, xanh #79A867, nâu cà phê #4B2E2E (không dùng xám, đen). Be Vietnam Pro 500/700/800 (thêm `web-only/BeVietnamPro-ExtraBold.woff2`, OFL), tiêu đề 800 bóng đổ nâu. Dải biển hiệu đỏ chấm bi, mái hiên sọc sát mép trên. Câu mô tả "Xe cà phê của cả khu phố", nút vàng "Tải về trên App Store". Bỏ cờ đuôi nheo, khung viền dày, hiệu ứng hiện dần khi cuộn (theme.js). Căn trái, các bước có số lớn, nhật ký cập nhật dạng dòng thời gian, hỏi đáp gạch mảnh. Kiểu riêng của trang Ủng hộ và Chính sách chuyển hết vào `site.css`.
- **Chính sách riêng tư:** mục Trang web ghi GitHub Pages (Netlify dự phòng), cập nhật 07/12/2026 (vi + en). Cách game xử lý dữ liệu không đổi; App Privacy vẫn "Data Not Collected".
- **Hướng dẫn chơi thêm 6 ảnh** (chụp bằng `tests/guide-shots.spec.ts`, khung iPhone 15, đổi sang WebP 480×1039):
  - Mục 5: `g-levelUpPanel` (lên cấp uy tín).
  - Mục 7: `g-checkinPanel` (điểm danh hằng ngày).
  - Mục 8, khối mới "Bán trong quán": `g-insideView`, `g-cafePanel`, `g-cafeItems`, `g-insideFull`.
  Chụp lại: `npm run build && GUIDE_SHOTS=/thư/mục npx playwright test tests/guide-shots.spec.ts --project "iPhone 15 (390x844@3)"`, rồi đổi PNG sang WebP rộng 480px (Pillow, quality 82).

## Kiểm tra
8 trang ở 390px: không lỗi JS, không tệp 404, không tràn ngang. `npm run check:docs`: OK.

README: không đổi; chính sách riêng tư: đã sửa (mục Trang web); trang web giới thiệu: đã cập nhật.
