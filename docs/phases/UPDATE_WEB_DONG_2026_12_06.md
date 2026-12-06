# Đóng bản chơi trên web (06/12/2026)

Chủ app quyết định tắt game trên web trước, vì game chưa có giấy phép G4 (cá nhân, Nghị định 147/2024 và 174/2026).

## Đã làm
- `netlify.toml`: lệnh build xoá `dist/assets`, `dist/art`, `dist/thu-am.html` rồi chép `web-only/*` vào `dist`.
- `web-only/index.html` (viết lại, phong cách game: khung gỗ, bảng giấy kem, nút đỏ bo tròn, dải cờ và mái hiên sọc): trang chủ chi tiết gồm giới thiệu, 12 điểm nổi bật, 10 ảnh màn hình trong khung điện thoại, cách chơi tóm tắt, hỏi đáp, nhật ký cập nhật 1.9–1.13, thông tin tác giả, phần English.
- `web-only/huong-dan.html` (mới): hướng dẫn chơi 10 mục (ngày đầu, màn hình chính, pha chế và bánh mì, tiền và vay mượn, uy tín và mở khoá, hàng xóm, mùa và thời tiết, mở rộng quán, máy yếu và lưu ván, hỏi đáp). Nội dung lấy từ `Tutorial.ts`, README và ghi chú phát hành; không hứa tuỳ chọn nào bị ẩn trong Cài đặt (Chế độ nhẹ, chất lượng hình và số khung hình đang ẩn từ 0.33.1).
- `web-only/site.css` (mới): kiểu chung, dùng phông Be Vietnam Pro có sẵn trong `dist/fonts`, không gọi mạng ngoài. Mọi tệp để phẳng trong `web-only/` vì lệnh `cp` không đệ quy.
- `web-only/shot-1..10.jpg`: 10 ảnh màn hình.
- Sửa theo góp ý: game **trả phí** (mua một lần), trang giới thiệu không còn ghi "Miễn phí" (chip, mô tả, hỏi đáp, phần English). `web-only/ung-ho.html` làm lại cùng phong cách (dùng `site.css`, thanh trên, chân trang), giữ nguyên mã chuyển khoản VietQR và mã QR.
- Menu trên cùng dùng chung cho cả 4 trang (Tính năng, Hình ảnh, Hướng dẫn chơi, Cập nhật, Góp ý & hỗ trợ, Ủng hộ). `web-only/support.html` (mới, ghi đè `public/support.html` trên Netlify) là trang Góp ý & hỗ trợ cùng phong cách: 3 nút gửi thư mẫu (báo lỗi, góp ý, cảm nhận) tới email hỗ trợ, hỏi đáp vi + en. Chưa có diễn đàn thật (cần máy chủ hoặc dịch vụ ngoài, sẽ đụng chính sách riêng tư). `public/support.html` giữ bản gọn cho kho dự phòng và bản iOS; **sửa nội dung hỏi đáp thì sửa cả hai**. Cả hai bỏ câu bảo người chơi chỉnh chất lượng hình / 30 khung hình (tuỳ chọn đó bị ẩn trong Cài đặt).
- `web-only/privacy.html` (mới, ghi đè bản trên Netlify): trang chính sách quyền riêng tư cùng menu và phong cách, **tạo từ** `public/privacy.html` bằng `node tools/wrap-privacy.mjs`. Nội dung chính sách sửa cho đúng thực tế sau khi đóng web: mục 4 đổi thành "Trang web" (Netlify chỉ còn trang giới thiệu, hướng dẫn, hỗ trợ, ủng hộ; bỏ đoạn trang thu âm đã xoá; nêu trang Ủng hộ chỉ hiện mã QR, không tải dịch vụ ngoài). "Cập nhật lần cuối" đổi thành 06/12/2026 / December 6, 2026 (cả hai ngôn ngữ). Game vẫn không thu thập dữ liệu nên "Quyền riêng tư của ứng dụng" trong App Store Connect không đổi ("Data Not Collected"). Đã `npm run sync:site` sang kho dự phòng.
- **Hai ngôn ngữ Việt / English** bằng lá cờ ở menu trên cùng (cả 5 trang): chọn được lưu trong trình duyệt, mặc định theo ngôn ngữ trình duyệt; trang chủ và Hướng dẫn chơi có bản tiếng Anh đầy đủ (trước chỉ có đoạn giới thiệu ngắn); hỗ trợ, ủng hộ, quyền riêng tư song ngữ. Không gọi mạng ngoài, không cần máy chủ.
- Trang Ủng hộ chỉ còn mã QR VietQR (theo yêu cầu): bỏ khối "Chuyển nhanh bằng app ngân hàng" và toàn bộ script gọi `api.vietqr.io` / `dl.vietqr.io`; trang không còn gọi mạng ngoài.
- **Mỗi mục menu là một trang riêng** (theo yêu cầu, không cuộn trong một trang): `index.html` (trang chủ: câu chuyện, cách chơi tóm tắt, về tác giả), `tinh-nang.html` (12 tính năng + hỏi nhanh đáp gọn), `hinh-anh.html` (10 ảnh, xếp lưới), `cap-nhat.html` (nhật ký cập nhật), cùng `huong-dan.html`, `support.html`, `ung-ho.html`. Menu giống hệt ở mọi trang, mục đang xem được tô sáng (`aria-current`); nhãn tiếng Anh rút gọn ("Feedback", "Support") và thanh cờ ngôn ngữ nằm cùng hàng menu trên máy tính nên không còn đè chữ.
- **Giao diện theo mùa và ngày lễ** (`web-only/theme.js` + khối cuối `site.css`, không gọi mạng): đổi theo tháng dương lịch (xuân hoa đào, hạ mưa và hoa tím, thu lá rơi, đông tuyết nhẹ) và theo dịp: Tết Nguyên Đán, Trung thu, Giáng sinh, Tết Dương lịch, Quốc khánh 2/9, 30/4–1/5 (âm lịch tính bằng lịch của trình duyệt, có thể lệch 1 ngày). Có dải chúc mừng song ngữ, cờ treo, đèn lồng, hạt rơi; tắt hạt rơi khi người dùng bật "giảm chuyển động". Xem thử: thêm `?theme=tet|trungthu|noel|newyear|quockhanh|30-4` hoặc `?season=xuan|ha|thu|dong` vào địa chỉ.
- `web-only/sw.js` (mới): service worker tự gỡ và xoá bộ nhớ đệm, người từng cài lên màn hình chính không còn thấy game cũ.
- `web-only/ung-ho.html`: link "Về trang chơi game" đổi thành "Về trang chủ". Trang ủng hộ vẫn còn.

## Không đổi
- Mã game, bản iOS (`build:app` không chạy `cp web-only`), `public/privacy.html`, `public/support.html` (App Store đang dùng).
- Ô Marketing URL trên App Store Connect: để trống ở 1.13 (đang chờ duyệt, không sửa được). Khi tạo bản 1.14, điền `https://goc-pho-viet.netlify.app/`; tools/asc-release.mjs chưa tự điền ô này.
- Việc tắt Việt Nam trên App Store Connect chưa làm, chờ chủ app quyết định.

## Mở lại web
Đổi lệnh build trong `netlify.toml` về `npm run build && cp web-only/* dist/`, xoá `web-only/index.html`, `web-only/huong-dan.html`, `web-only/site.css` và `web-only/sw.js`.

README: đã cập nhật; chính sách riêng tư: không đổi (trang chủ tách nhiều trang và giao diện theo mùa không đổi cách xử lý dữ liệu); trang web giới thiệu: đã cập nhật
