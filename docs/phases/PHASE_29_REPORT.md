# Phase 29 — Báo cáo: Cốt truyện mở đầu (bản 0.29.0)

Phase đầu của Lộ trình 2 (`docs/phases/ROADMAP_STORY.md`).

## Đã làm
- **Chọn nhân vật nam / nữ** ở bảng Chơi mới. Vẽ thêm chủ quầy nữ (nón đỏ, tóc đuôi ngựa); hình trên phố, chân dung trong hội thoại và trong Hồ sơ đổi theo.
- **Màn mở đầu 5 cảnh** có tranh minh hoạ (vẽ bằng mã, không có người nên dùng chung cho nam / nữ):
  1. Văn phòng lúc 21 giờ.
  2. Lá đơn xin nghỉ việc — chọn lý do (tự do / mê cà phê / gia đình). Lý do được lưu để các phase sau dùng.
  3. Mua xe: sổ tiết kiệm 6.000.000đ; **xe cũ 4.200.000đ** (còn 1.000.000đ) hoặc **xe còn mới 4.500.000đ** (còn 700.000đ, nguyên liệu ban đầu gấp đôi).
  4. Tìm chỗ: trước cổng cơ quan (bị nhắc không được bán), thuê mặt bằng (8 triệu/tháng, không đủ tiền), góc vỉa hè có kẻ vạch ở phố Hoa Sữa (chốt). Chọn sai thì nghe lý do rồi chọn lại.
  5. Đặt **tên thương hiệu xe cà phê**.
- **Tên thương hiệu hiện trên thân xe** ngoài phố (dòng dưới chữ CÀ PHÊ), tự thu nhỏ cho vừa, đổi màu theo kiểu quầy, đổi ngay khi sửa tên trong Hồ sơ.
- Lời Chú Tư và mô tả ván mới viết lại theo cốt truyện mới.
- Bỏ qua được bất cứ lúc nào (khi đó: xe cũ, 1.000.000đ). Thoát giữa chừng thì lần sau xem lại từ đầu. Ván cũ không bị ảnh hưởng (chủ quầy nam, không có mở đầu).
- Dịch đủ tiếng Anh. Màn mở đầu có bố cục riêng khi xoay ngang.

## Kiểm thử
- `tests/phase29.spec.ts` (3 bài) trên 5 màn hình: 15/15 đạt (gồm cả xoay ngang và bản tiếng Anh).
- Bài cũ chỉ chạy trên iPhone 15 (Phase 0–4, 6, 12, 13, 16, 19b, 22, 23, 25, 27, 28, bố cục UI): 37/37 đạt. Các bài cũ chạy với màn mở đầu tắt (công tắc riêng cho kiểm thử).
- Chưa chạy lại các phase còn lại. Chưa thử trên điện thoại thật.

## Còn tồn tại
- Tranh mở đầu không có nhân vật; chưa có cảnh sếp, đồng nghiệp, người bán xe.
- Lý do nghỉ việc mới chỉ được lưu, chưa ảnh hưởng tới lời thoại hay diễn biến.
- "Bắt đầu từ số 0" mới thể hiện ở tiền mặt ban đầu; chưa có tiền trọ, nợ, áp lực (Phase 30).
- Chỉ bán được ở phố Hoa Sữa lúc đầu; hai chỗ còn lại trong truyện chỉ là tình huống.
- Thương hiệu mới là cái tên trên xe; phần phát triển thương hiệu ở Phase 37.

---

## Bổ sung 0.29.1 — khắc phục tồn tại của Phase 29

| Tồn tại | Đã xử lý |
|---|---|
| Tranh mở đầu không có người | Cả 5 cảnh đều có người, mỗi cảnh hai bản nam / nữ (10 tranh). Văn phòng: nhân vật chính ngồi tăng ca; nộp đơn: sếp và đồng nghiệp ngạc nhiên; mua xe: ông Bảy bán xe; tìm chỗ: Chú Tư đứng chào; ngày đầu: nhân vật chính đã mặc tạp dề, đội nón. Trước khi ra bán nhân vật còn mặc đồ công sở. |
| Lý do nghỉ việc chỉ được lưu | Mỗi lý do cho một món khởi đầu nhỏ và đổi lời Chú Tư chào: *Muốn tự làm chủ* +150.000đ; *Mê cà phê* +300g cà phê hạt; *Vì gia đình* Chú Tư và Cô Ba +12 điểm thân thiết. Lý do hiện trong Hồ sơ. Bỏ qua mở đầu thì không có món nào. |
| Thương hiệu chỉ là cái tên trên xe | Tên thương hiệu hiện trên đầu sổ Tổng kết ngày; Hồ sơ gọi đúng là "Tên thương hiệu". Phần *phát triển* thương hiệu (độ nhận biết, bảng hiệu, đồng phục…) vẫn là Phase 37. |
| "Bắt đầu từ số 0" mới là tiền ban đầu | Không làm ở đây: tiền trọ, vay, nợ chính là nội dung Phase 30. |

Kiểm tra: `tests/phase29.spec.ts` thêm 1 bài (tranh đủ 10 bản và có người, quà theo lý do, lời Chú Tư, thương hiệu trên sổ).
