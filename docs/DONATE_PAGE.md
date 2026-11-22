# Trang ủng hộ tác giả (`/ung-ho.html`)

- Mã VietQR để người chơi ủng hộ tự nguyện, **chỉ có trên web** (https://goc-pho-viet.netlify.app/ung-ho.html).
- Tệp nằm trong `web-only/` (`ung-ho.html`, `ung-ho-qr.jpg`). `netlify.toml` chép chúng vào `dist` khi Netlify build; bản iOS build bằng `npm run build:app` nên không chứa trang này.
- **Không** link tới trang từ app iOS, trang Hỗ trợ hay Chính sách riêng tư: Apple coi mã QR/link ủng hộ trong app là đi vòng thanh toán của họ (mua trong ứng dụng) và có thể từ chối bản gửi duyệt.
- Chỉ dùng để dán link ở Facebook, TikTok, video. Chính sách riêng tư không đổi (game không xử lý tiền hay dữ liệu thanh toán).
- Lưu ý: Netlify cũng bỏ qua build khi thông điệp commit có `[skip ci]`. Muốn trang lên web mà không chạy build iOS, đẩy commit chỉ có `docs/**` hoặc `*.md` (không ghi `[skip ci]`).
