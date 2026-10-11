# Phase 35 (phần 1) — Cư dân có bộ óc (bản web 0.35.0)

Theo góp ý 11/10: gameplay có chiều sâu hơn, mỗi người trong game có suy nghĩ, tự hành động, tự tương tác; đồng thời sửa các chỗ chưa hợp lý.

## Đã làm

**Bộ óc cư dân** (`src/world/Minds.ts`):
- Mỗi người có bốn nhu cầu tăng theo giờ: đói, thèm cà phê (buổi sáng tăng nhanh gấp 1,8), mệt, muốn nói chuyện; có tiền trong túi; có cảm nhận về quán của người chơi (−5 … +5); nhớ ai là bạn.
- Người đi dạo (Hoàng, Lan, Nam, Minh) tự chọn việc theo nhu cầu lớn nhất:
  - thèm cà phê → tự vào hàng chờ trước quầy, đúng hình người đó (tối đa 2 lần một ngày);
  - đói → đi tới trước tạp hoá Cô Ba, đứng mua bánh mì rồi đi tiếp;
  - muốn nói chuyện → gặp người đi ngược chiều (hoặc bạn quen) thì bước lại gần, quay mặt vào nhau, nói qua lại với bong bóng câu nói;
  - mệt → đi về nhà sớm.
- Người qua đường không tên cũng có nhu cầu, cũng dừng lại trò chuyện với nhau.
- Người đứng làm việc tại chỗ (Chú Tư, Cô Ba, Mai, cô Sáu, chú Năm, ông Bảy, bé Na, anh Phong) có nhu cầu và suy nghĩ riêng nhưng không bỏ chỗ.
- **Nhớ và kể lại**: được phục vụ vui vẻ thì thích quán hơn; phục vụ chưa vừa ý hoặc để chờ tới bỏ đi thì chê. Trò chuyện thì người có cảm nhận rõ kể cho người kia; lời khen / chê lan ra đổi uy tín (tối đa 3 điểm mỗi ngày, có thông báo lần đầu).
- **Chạm vào người** để nói chuyện: câu đầu tiên là điều họ đang nghĩ (thèm cà phê, đói, vừa đi đâu về, nghĩ gì về quán).
- Cảm nhận và bạn bè của người có tên được lưu cùng ván.

## Sửa chỗ chưa hợp lý

- Hàng chờ trước quầy giãn ra và đứng so le, bong bóng món không còn đè lên nhau.
- Người qua đường lách quanh khách đang xếp hàng và người đang đứng nói chuyện, không đi xuyên qua.
- Không cho hai đám trò chuyện đứng chồng lên nhau một chỗ.

## Kiểm thử

- `tests/minds035.spec.ts` (2 bài) trên 5 cỡ màn hình; các bài cũ liên quan (khách, đám đông, khu vực, phố) chạy lại trên iPhone 15.
- Bài cũ mặc định tắt bộ óc để kết quả ổn định (`gpv.test.nominds`).

## Còn tồn tại

- Phần 2 của Phase 35 (thêm các tầng lớp: công nhân, xe ôm, vé số, đồng nát, sinh viên, chủ doanh nghiệp…) chưa làm.
- Người đi dạo chưa tự ngồi ghế đá công viên, chưa tự đi chợ mua rau; ghé tạp hoá chỉ mua bánh mì.
- Mức nhu cầu và mức lan uy tín là số ước lượng, sẽ cân lại ở Phase 39.

README: đã cập nhật; chính sách riêng tư: không đổi.
