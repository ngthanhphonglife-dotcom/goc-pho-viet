# [PHASE 13 — TRANG TRÍ & TUỲ BIẾN] Báo cáo

## Đã làm
- **Bảng Trang trí** (nút "Trang trí" ở thanh dưới): sức hút hiện có, kiểu quầy, danh sách đồ, nút Sắp xếp.
- **9 món đồ trang trí** (vẽ vector gốc), mua bằng tiền trong game: Chậu cây nhỏ (40k, +1), Chậu hoa (60k, +2), Cây cảnh lớn (150k, +3), Đèn lồng (120k, +3), Dây đèn (180k, +4), Bảng Mở cửa (80k, +2), Biển Xin chào (100k, +2), Ghế băng gỗ (140k, +3), Xe đạp hoa (220k, +5). Mỗi món tối đa 3 cái; trên phố tối đa 12 món.
- **Kiểu quầy**: 3 màu sơn thân xe — Gỗ vàng mộc (có sẵn), Xanh bạc hà, Đỏ gạch hoài cổ (120k mỗi kiểu, mua một lần, đổi qua lại tự do).
- **Chế độ sắp xếp**: chạm món để chọn (có vòng sáng dưới chân); kéo, hoặc chạm vỉa hè để dời; **Xoay** (lật ngang); **Cất đi** (về kho, không mất tiền); **Xong**. Trong lúc sắp xếp đồng hồ dừng, chủ quầy đứng yên, khách không tới.
- **Tác dụng lên khách**: tổng Sức hút của đồ đang đặt (tối đa 25) → mỗi điểm +1% lượng khách.
- Đồ chỉ nằm trong vùng vỉa hè; xếp trước/sau theo vị trí chân như người và vật khác. Lưu trong save; save cũ = chưa có đồ. Master UI giữ nguyên bố cục (thanh sắp xếp là lớp phủ tạm).

## Kiểm tra (Playwright)
- Phase 13 trên 5 màn hình: bảng không tràn · mua, vào kho · Đặt → chế độ sắp xếp, món được chọn · chạm vỉa hè dời đúng chỗ · kéo dời đúng quãng · giới hạn vùng · Xoay · Cất · đồng hồ dừng, chủ quầy không đi · giới hạn 3 cái/món, 12 món · sức hút + % khách, trần 25 · kiểu quầy mua/đổi · lưu/tải · save cũ.
- Phase 0, 2, 4, 8, 12 chạy lại trên iPhone 15 (các phase chạm tới thao tác chạm trên phố, lượng khách, hình quầy). Các phase còn lại và bài âm thanh không chạy lại ở bản này.

## Ghi chú
- Đồ trang trí không cản đường đi (người đi xuyên qua được) để không làm kẹt lối khách xếp hàng.
- "Xoay" là lật ngang (hình 2D).
- Đèn lồng / dây đèn chưa toả sáng buổi tối — để dành Phase 24 (VFX).
- Mái, bảng hiệu đổi theo Nâng cấp (Phase 12); Phase này thêm màu sơn thân xe.
- Phase tiếp theo: **Phase 14 — NPC sống: lịch trình + tìm đường + đám đông**.
