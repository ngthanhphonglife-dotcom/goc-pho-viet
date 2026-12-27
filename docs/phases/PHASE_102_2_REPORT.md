# 0.105.2: toà nhà trên phố nét hơn (27/12)

Chủ app thấy các toà nhà mờ. Có hai nguyên nhân:

- **Phố vẽ nhỏ hơn màn hình:** mức Vừa vẽ ở 2 điểm ảnh mỗi điểm màn hình, máy 3x phải kéo to 1,5 lần. Nay iPhone 12 trở lên (`World.sharpPhone`) vẽ ở 2,5. iPhone X, XS, 11 và chế độ Tiết kiệm pin giữ như cũ.
- **8 tranh nhà lưu quá nhỏ**, bị phóng 1,14 đến 1,68 lần: Sửa xe Chú Tư, nhà cho thuê, nhà đầu phố, Công an, Chợ, Quản lý thị trường, h9, Nha khoa. Đã tăng nét bằng Real-ESRGAN (`tools/art/sharpen/`), giữ màu và nét vẽ gốc.

**Bộ nhớ tranh phố** (17 Pro Max, dọc): 62 MB ở mức 2, 138 MB ở mức 3. Bài đo phase99 (đỉnh dưới 220 MB) vẫn đạt. Chưa đo độ nóng trên máy thật.

**Kiểm tra:** `tests/ui_0105_2_sharp.spec.ts` (tranh nhà không bị phóng quá 5%, mức nét theo máy), phase23, 27, 99: 11 bài dọc, 7 bài ngang đạt.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi.
