# Phase 36 — Cơ quan, đơn vị (bản web 0.38.0)

Theo lộ trình 2: thêm các cơ quan, đơn vị có trụ sở, giờ làm và việc người chơi cần tới đó. Tên đều hư cấu, không dùng biểu tượng thật; mọi con số là của trò chơi.

## Đã làm

**Bốn đơn vị mới** (`src/data/papers.ts`, `src/core/Papers.ts`):
- **Phòng giao dịch Ngân hàng Hiên Nhà** — Thứ Hai đến Thứ Sáu 08:00–16:30, sáng Thứ Bảy 08:00–11:30. Mở tài khoản cho quầy (miễn phí): khách quét mã chuyển khoản nên ghé đông hơn 3%. Gửi tiết kiệm 100.000đ / 500.000đ, lãi 0,5% mỗi tuần cộng vào đầu tuần, rút hết bất cứ lúc nào trong giờ làm.
- **Điện lực Hiên Nhà** — Hợp đồng mua điện cho quầy (200.000đ, chờ 1 ngày). Máy pha chạy điện (mức 2 trở lên) cần cả biên bản phòng cháy và hợp đồng điện. Đầu mỗi tuần tự trả tiền điện theo mức máy pha (35.000đ / 55.000đ / 80.000đ).
- **Đội quản lý thị trường** (cạnh chợ) — Đăng ký niêm yết giá & sổ ghi nguồn gốc hàng (miễn phí, hạn 30 ngày). Còn hạn thì khi đội kiểm tra quầy, quầy được ghi nhận chấp hành tốt (+2 uy tín), không phải giải trình.
- **Trường tiểu học Hiên Nhà** — Ủng hộ quỹ khuyến học 100.000đ, mỗi tuần một lần, +2 uy tín.
- Bệnh viện: giữ Trạm y tế phường làm nơi khám sức khoẻ (đã có từ Phase 17).

**Bảng "Cơ quan, đơn vị phường"**: 4 cơ quan khu hành chính, rồi mục "Các cơ quan, đơn vị khác" có dòng trụ sở; thẻ Giấy tờ trong Túi đồ hiện đủ 8 loại giấy. Chạm vào trụ sở trên phố thì bảng mở và cuộn tới đúng nơi đó.

**Trụ sở trên phố** (`tools/art/world.py`): tầng trệt nhà mái tôn gần trạm xe buýt thành phòng giao dịch ngân hàng (cửa kính, bảng giờ giao dịch, cây ATM giản lược); nhà cạnh chợ thành trụ sở đội quản lý thị trường; nhà phía sau công viên có biển trường tiểu học, nhà phía sau bờ sông có biển điện lực.

**Mô phỏng kinh tế** (`npm run sim`) tính thêm hợp đồng điện và tiền điện hằng tuần.

## Kiểm thử

- `tests/phase36.spec.ts`: giờ làm (cả sáng Thứ Bảy), mở tài khoản, gửi / rút tiết kiệm, lãi đầu tuần, đăng ký niêm yết giá và lượt kiểm tra, hợp đồng điện chặn máy pha, tiền điện tự trả, ủng hộ quỹ khuyến học mỗi tuần một lần, trụ sở chạm được trên phố.
- `tests/phase17.spec.ts` cập nhật: 8 thẻ cơ quan, 10 thẻ giấy tờ, máy pha mức 2 cần thêm hợp đồng điện.
- Sửa kèm: kiểm tra bản tiếng Anh không còn báo nhầm câu hội thoại đang hiện dần từng chữ là "chưa dịch".
- Chạy lại các bài liên quan (17, 18, 23, 25, 33, 36) trên iPhone 15: đạt, trừ bài đo 30 / 60 khung hình của Phase 23 (máy test vẽ bằng GPU giả lập quá chậm, không liên quan phase này).

## Còn tồn tại

- Trường học và điện lực chỉ có biển trên nhà phía sau (không đi tới tận nơi); việc làm ở đó qua bảng cơ quan.
- Ngân hàng chưa có vay vốn riêng (khoản vay vẫn ở Quỹ tín dụng phường của Phase 30).

README: đã cập nhật; chính sách riêng tư: không đổi.
