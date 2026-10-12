# Phase 37 — Phát triển thương hiệu (bản web 0.39.0)

Theo lộ trình 2: độ nhận biết, bảng hiệu, ly in tên, khách quen theo thương hiệu, tin đồn tốt / xấu. Mọi con số là của trò chơi.

## Đã làm

**Thương hiệu quán** (`src/core/Brand.ts`, lưu trong ván ở `brand`):
- **Độ nhận biết** 0–100: mỗi ly bán ra cộng thêm (khách vừa ý 0,16, bình thường 0,08), dùng ly in tên cộng thêm 0,22, dán tờ rơi ở công viên +3, mua bảng hiệu +5; mỗi sáng phai đi 3% nếu không có gì nhắc tới quán.
- **Khách quen theo thương hiệu**: khoảng độ nhận biết ÷ 4 người; độ nhận biết càng cao khách ghé càng đông (tối đa +15%).
- **Tiếng tăm** −50…50: khách vừa ý thì khen, khách chờ lâu bỏ về thì chê (−2,5 mỗi người); mỗi sáng nguôi đi 12%. Tiếng tăm tốt / xấu đổi lượng khách ±8%.
- **Tin đồn**: tiếng tăm từ 12 trở lên thì sáng hôm sau dễ có tin đồn tốt (thêm 4 độ nhận biết); từ −10 trở xuống thì có tin đồn xấu (mất 3). Tin đồn hiện thành thông báo đầu ngày và ghi trong bảng Thương hiệu.
- **Bảng hiệu**: bảng gỗ sơn tên quán (300.000đ, uy tín Lv.1, mỗi ngày +0,5 độ nhận biết) rồi hộp đèn tên quán (900.000đ, uy tín Lv.3, +1,2 mỗi ngày). Bảng treo trên mái che, hiện đúng tên thương hiệu người chơi đặt; hộp đèn có quầng sáng.
- **Ly in tên quán**: đặt 100 ly giá 150.000đ; còn ly thì mỗi ly bán ra dùng một ly in tên.

**Bảng "Thương hiệu quán"** (`src/screens/BrandPanel.ts`): độ nhận biết, số khách quen, tiếng tăm và tin đồn gần nhất, khách đông hơn bao nhiêu phần trăm, mua bảng hiệu, đặt ly. Mở bằng nút "Thương hiệu quán" trong bảng Uy tín (chạm ô ngôi sao trên màn hình).

Lượng khách nhân thêm phần thương hiệu (`rateParts` có 10 phần, vẫn chặn trần chung như trước).

- Sửa thêm đi xuyên: khách bị người chắn thì bước chéo sang bên để vòng qua (không bước vào bàn ghế, trạm xe buýt) rồi tìm lại đường; người đang né được thì không bị tính là "kẹt" nên không còn đi xuyên qua nhau sau 6 giây. Bỏ lượt chờ 4 giây riêng của khách (làm khách kẹt lâu).

## Kiểm thử

- `tests/phase37.spec.ts`: độ nhận biết và tiếng tăm theo từng ly, ly in tên, tin đồn tốt / xấu, độ nhận biết phai dần, bảng hiệu hai mức hiện trên mái che, điều kiện uy tín, mở từ bảng Uy tín, lưu cùng ván.
- `tests/phase31.spec.ts`, `tests/phase34.spec.ts`: số phần ưu đãi khách là 10.

## Còn tồn tại

- Tin đồn xấu chưa có cách "đính chính" riêng; muốn lấy lại tiếng chỉ có cách phục vụ nhanh, ngon hơn.
- Ly in tên chưa vẽ riêng trên tay khách.

README: đã cập nhật; chính sách riêng tư: không đổi.
