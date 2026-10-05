# Bản 0.28.0 — Báo cáo: chỗ tiêu tiền cuối game, soát tiếng Anh, ảnh App Store mới

## 1. Kế hoạch lớn (chỗ tiêu tiền cuối game)
Vào từ nút cuối bảng Nâng cấp.
- **Nhờ Mai phụ bán**: Mai tự giao ly pha sẵn trên khay cho khách đầu hàng, khoảng 3,5 giây một ly. Cần uy tín Lv.3 và quầy Lv.2. Tiền công 150.000đ, chỉ tính những ngày Mai có giao ít nhất một ly; hiện thành một dòng trong Tổng kết ngày.
- **Góp sức cho phố**: 6 công trình làm lần lượt — sửa đèn đường (1 triệu), trồng cây hoa sữa (2), bảng tin mới (3), ghế đá công viên (5), sân chơi trẻ em (8), tài trợ Lễ hội Hoa Sữa (12). Tổng 31 triệu. Mỗi công trình: +5 uy tín và +2% khách (vẫn nằm trong trần ưu đãi ×2,2).
- Mô phỏng 90 ngày sau khi thêm: người chơi đều tay xong 6 công trình ở ngày 70, cuối kỳ còn khoảng 15 triệu (trước là 47 triệu); người chơi rất giỏi xong ở ngày 42, cuối kỳ còn khoảng 60 triệu (trước là 102 triệu); người chơi thong thả chưa tới.
- Chưa làm: quầy thứ hai, đồ trang trí hiếm (cần vẽ thêm hình). Công trình chưa hiện thành hình trên phố.

## 2. Soát bản tiếng Anh
Tôi đọc lại toàn bộ 1.153 câu và sửa 27 câu, thêm 1 mẫu câu:
- Thống nhất cách gọi: "quầy" = cart, "quán" = café (các câu viết gần đây dùng lẫn "stall").
- Hướng dẫn gọi đúng tên nút đang hiện trên màn hình (Cart, không phải Stall).
- Sửa vài câu gượng ("accepted with a smile the …" → "happily took the …"), "To menu" → "Main menu", "30 frames" → "30 frames per second" / "fps".
- "Khách ghé quán" có hai cách dịch khác nhau → dùng một cách (Walk-in customer).
- Thêm mẫu cho nguyên liệu mới (Peach slices 2 slices).
Vẫn là bản do tôi viết và tự soát, chưa có người bản ngữ đọc.

## 3. Ảnh App Store mới
`docs/store/iphone/` (7 ảnh 1320×2868) và `docs/store/ipad/` (7 ảnh 2752×2064, nằm ngang), chụp từ bản 0.28 bằng `tools/store/shots.spec.ts`:
1. Phố ban ngày (đang lễ hội Hoa Sữa) 2. Mưa to 3. Đêm, đèn trang trí sáng 4. Đơn hàng 5. Pha chế 6. Tết 7. Hoàng hôn ở bờ sông (quầy dời ra đó).
Mọi thứ trong ảnh là hình thật của game, không ghép. Ảnh là tiếng Việt; chưa chụp bộ tiếng Anh.

## Kiểm thử
- `tests/phase28.spec.ts` (2 bài) trên 5 màn hình: 10/10 đạt.
- Bài cũ chỉ chạy trên iPhone 15 (Phase 10, 12, 16, 22, 23, 24, 25, 27, bố cục UI): 20/20 đạt. Trong đó có bài tiếng Anh của Phase 23 và 25 (đã sửa một câu mong đợi theo bản dịch mới).
- Chưa chạy lại các phase còn lại. Chưa thử trên điện thoại thật.
