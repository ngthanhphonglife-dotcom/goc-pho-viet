# Trang ủng hộ tác giả (`/ung-ho.html`)

- Mã VietQR để người chơi ủng hộ tự nguyện, **chỉ có trên web** (https://goc-pho-viet.netlify.app/ung-ho.html).
- Tệp nằm trong `web-only/` (`ung-ho.html`, `ung-ho-qr.jpg`). `netlify.toml` chép chúng vào `dist` khi Netlify build; bản iOS build bằng `npm run build:app` nên không chứa trang này.
- **Không** link tới trang từ app iOS, trang Hỗ trợ hay Chính sách riêng tư: Apple coi mã QR/link ủng hộ trong app là đi vòng thanh toán của họ (mua trong ứng dụng) và có thể từ chối bản gửi duyệt.
- Chỉ dùng để dán link ở Facebook, TikTok, video. Chính sách riêng tư không đổi (game không xử lý tiền hay dữ liệu thanh toán).
- Lưu ý: Netlify cũng bỏ qua build khi thông điệp commit có `[skip ci]`. Muốn trang lên web mà không chạy build iOS, đẩy commit chỉ có `docs/**` hoặc `*.md` (không ghi `[skip ci]`).

## Nút mở app ngân hàng

- Người chơi chọn số tiền (20.000 / 50.000 / 100.000đ) (hoặc "Số khác": tự nhập 1.000 đến 500.000.000đ), chọn app ngân hàng trong danh sách sổ xuống rồi bấm nút "Chuyển tới app ngân hàng"; link dạng `https://dl.vietqr.io/pay?app=<app>&ba=<stk>@icb&am=<tiền>&tn=<nội dung>&bn=<tên>` (tài liệu: https://www.vietqr.io/danh-sach-api/deeplink-app-ngan-hang/). `app` là app của người chuyển, `ba` là tài khoản nhận (VietinBank = `icb`).
- Danh sách app lấy lúc mở trang từ `api.vietqr.io/v2/{ios,android}-app-deeplinks`; lỗi mạng thì dùng danh sách rút gọn (icb, bidv, mb, acb, ocb).
- Chưa thử được trên điện thoại thật (máy phát triển không vào được dl.vietqr.io). Cần thử một lần bằng app ngân hàng thật; nếu cấu trúc API khác dự kiến thì trang vẫn dùng danh sách rút gọn.
