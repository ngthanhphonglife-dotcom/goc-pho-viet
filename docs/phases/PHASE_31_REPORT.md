# Phase 31 — Bộ máy sự kiện đời sống (bản 0.31.0)

Bước 3 của Lộ trình 2, kèm phần khắc phục tồn tại của Phase 30. Mục tiêu: mỗi ngày chơi có thể có **chuyện ngoài ý muốn** tìm tới, hợp với hoàn cảnh của người chơi; chuyện nào cũng phải chọn cách xử lý, và lựa chọn để lại hậu quả kéo dài. Đây là nền cho mọi "drama" ở các phase sau.

Chuyện đời thường, mô phỏng cho vui: không bạo lực, không đút lót; người của tổ dân phố, công an phường, quỹ tín dụng, điện lực đều làm đúng việc của mình.

## Khắc phục tồn tại của Phase 30

| Tồn tại | Đã xử lý |
|---|---|
| Chưa có "mất chỗ" khi thiếu tiền trọ nhiều tuần | Khất đủ **3 tuần liền**: bà Tám lấy lại chỗ gửi xe trong sân trọ → **8 giờ mới mở quầy** (thay vì 6 giờ) cho tới khi trả hết phần thiếu. Sổ thu chi ghi rõ lý do. Trả hết là được gửi lại — vẫn có đường lùi. |
| Bà chủ trọ, mẹ, nhân viên quỹ chưa có hình và lời thoại | Vẽ thêm **Bà Tám chủ trọ, Mẹ, chị Hạnh (Quỹ tín dụng phường)**; mỗi người có chuyện riêng: bà Tám gõ cửa khi thiếu tiền trọ (xin khất / gửi trước / quét sân trừ nợ), mẹ gọi và lên thăm, chị Hạnh ghé quầy hoặc mời làm việc khi trễ kỳ (xin giãn lịch trả). Sổ thu chi dùng đúng hình của mẹ và chị Hạnh. |
| Chưa có phòng trọ để nhìn thấy | Có tranh **phòng trọ** (bản nam / nữ), hiện trong các chuyện xảy ra ở nhà. |
| Mức 350.000đ/tuần chưa có người thật chơi thử | **Chưa xử lý được** — cần người chơi thật; để ở Phase 39. |

## Bộ máy sự kiện

- **Mỗi sáng** bộ máy xét hoàn cảnh: ngày trong tuần, tiền, uy tín, nợ và tiền trọ, thời tiết, cấp mái che, chiếc xe đã mua, lý do nghỉ việc, hôm qua bán được bao nhiêu và có khách bỏ đi không, thân với hàng xóm tới đâu, những việc đã làm trước đó.
- Từ **ngày 3**, cách nhau ít nhất 1 ngày, mỗi sáng có 60% khả năng xảy ra một chuyện (chọn ngẫu nhiên có trọng số trong các chuyện hợp hoàn cảnh). Đang học việc với Chú Tư thì chưa có chuyện.
- Bảng **"Chuyện hôm nay"**: hình người tới (hoặc tranh), lời kể, 2–3 lựa chọn. Không có nút đóng — chuyện đã tới thì phải trả lời. Lựa chọn chưa chọn được (thiếu tiền, chưa đủ thân, thiếu hàng) bị khoá kèm lý do; chuyện nào cũng luôn còn ít nhất một lối đi kể cả khi trắng tay.
- **Hậu quả ngay:** tiền, uy tín, nguyên liệu, tình thân với hàng xóm, tiền trọ còn thiếu, hạn trả nợ, mất buổi sáng (đồng hồ nhảy giờ).
- **Hậu quả kéo dài:** khách đông / vắng hơn trong vài ngày (nhân với nhau, chặn trong khoảng −40% … +40%); **chuyện nối tiếp** hẹn vài ngày sau (vd. nhận đơn 15 ly → sáng mai phải có đủ hàng để giao); ghi nhớ việc đã làm để chuyện sau xét tới.
- Sổ thu chi có mục **"Chuyện đang ảnh hưởng tới quán"**; lời nhắc buổi sáng nhắc các hậu quả còn hiệu lực.
- Thoát giữa chừng thì chuyện vẫn chờ, vào lại hiện lại. Dữ liệu lưu được làm sạch khi tải.

## 27 chuyện đầu tiên

| Nhóm | Chuyện |
|---|---|
| Phòng trọ, nợ nần | Bà Tám gõ cửa · Không còn chỗ gửi xe · Mẹ gọi · Mẹ lên thăm · Quà dưới quê · Chị Hạnh ghé quầy · Quỹ tín dụng mời làm việc |
| Công ty cũ | Sếp cũ đi ngang · Tin nhắn của sếp cũ · Đơn đặt cho cả phòng · Tới giờ giao đơn |
| Ngoài phố | Mái bạt dột · Bánh xe xẹp · Thông báo cúp điện · Được khen trên mạng · Bị chê trên nhóm khu phố · Chiếc ví bỏ quên · Chủ chiếc ví · Bà con góp ý · Tổ dân phố họp · Sáng nay ê ẩm · Mối hàng báo tin · Xin ngồi học nhờ · Cô đồng nát |
| Theo lý do nghỉ việc | Bạn cũ rủ đi chơi (tự làm chủ) · Vị khách sành cà phê (mê cà phê) · Việc nhà (vì gia đình) |

Người mới có hình: Bà Tám, Mẹ, chị Hạnh, anh Quân (sếp cũ), chị Vy (đồng nghiệp cũ), bác Sáu tổ trưởng, cô Út đồng nát, một vị khách.

## Kiểm tra

- `tests/phase31.spec.ts` — 4 bài × 5 cỡ màn hình: chuyện tìm tới và phải chọn; hậu quả ngay, kéo dài, nối tiếp; chọn theo hoàn cảnh; mọi chuyện đều có lối đi; thiếu tiền trọ 1–2–3 tuần; lưu – tải; dữ liệu hỏng; xoay ngang; toàn bộ chữ đã dịch tiếng Anh; mặc định tắt cho bài cũ.
- Bài cũ (iPhone 15): Phase 10, 24, 25, 29, 30.

## Còn tồn tại

- Chuyện mới chỉ tới **buổi sáng**, một ngày tối đa một chuyện; chưa có chuyện xảy ra giữa buổi bán ngay trên phố (sẽ có ở Phase 32–33 khi lực lượng xử lý vi phạm trên phố).
- Chuyện hiện bằng **bảng chữ + hình chân dung**; nhân vật chưa thật sự đi tới quầy trên phố.
- Hậu quả kéo dài mới tác động tới **lượng khách**; chưa đổi giá nhập, tiền tip hay sự kiên nhẫn của khách.
- 27 chuyện chơi lâu sẽ lặp; cần thêm ở các phase 34–38.
- Tần suất (60% mỗi sáng) và độ lớn hậu quả mới ước lượng, chưa đưa vào mô phỏng cân bằng — để Phase 39.
- Mức tiền trọ 350.000đ/tuần vẫn cần người chơi thật thử.
