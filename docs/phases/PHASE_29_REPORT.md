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
