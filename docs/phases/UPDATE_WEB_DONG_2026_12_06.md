# Đóng bản chơi trên web (06/12/2026)

Chủ app quyết định tắt game trên web trước, vì game chưa có giấy phép G4 (cá nhân, Nghị định 147/2024 và 174/2026).

## Đã làm
- `netlify.toml`: lệnh build xoá `dist/assets`, `dist/art`, `dist/thu-am.html` rồi chép `web-only/*` vào `dist`.
- `web-only/index.html` (mới): trang "Bản chơi trên web hiện tạm đóng", link App Store, Hỗ trợ, Chính sách riêng tư (vi + en).
- `web-only/sw.js` (mới): service worker tự gỡ và xoá bộ nhớ đệm, người từng cài lên màn hình chính không còn thấy game cũ.
- `web-only/ung-ho.html`: link "Về trang chơi game" đổi thành "Về trang chủ". Trang ủng hộ vẫn còn.

## Không đổi
- Mã game, bản iOS (`build:app` không chạy `cp web-only`), `public/privacy.html`, `public/support.html` (App Store đang dùng).
- Việc tắt Việt Nam trên App Store Connect chưa làm, chờ chủ app quyết định.

## Mở lại web
Đổi lệnh build trong `netlify.toml` về `npm run build && cp web-only/* dist/`, xoá `web-only/index.html` và `web-only/sw.js`.

README: đã cập nhật; chính sách riêng tư: không đổi
