# [PHASE 12 — NÂNG CẤP QUẦY] Báo cáo

## Đã làm
- **4 hạng mục × 3 mức**, mua bằng tiền trong game ở nút **Nâng cấp** (thanh dưới):
  - **Mái che** (150k / 400k / 900k): trời mưa đỡ vắng khách 25 / 50 / 75%.
  - **Máy pha** (250k / 600k / 1,2tr): vùng pha ngon rộng hơn 20 / 40 / 60%.
  - **Bảng menu** (100k / 300k / 700k): khách ghé nhiều hơn 8 / 16 / 24%.
  - **Bàn ghế** (120k / 350k / 800k): khách chịu chờ lâu hơn 15 / 30 / 45%.
- **Điều kiện**: mức 2 cần uy tín Lv.2, mức 3 cần uy tín Lv.3; thiếu tiền hoặc thiếu uy tín thì nút khoá và ghi rõ lý do.
- **Cấp quầy Lv.1 → Lv.4** = 1 + mức thấp nhất trong 4 hạng mục: Xe cà phê nhỏ → Xe cà phê khang trang → Quầy cà phê → Quán cà phê góc phố. Lên cấp có thông báo.
- **Quầy đổi hình trên phố** (vẽ vector gốc, 18 hình mới): 4 kiểu mái (bạt nâu → sọc đỏ → bạt xanh lớn → mái ngói có biển), 4 kiểu máy (ấm phin → ấm inox → máy pha đỏ → máy hai vòi), 4 kiểu bảng menu, thêm bàn ghế + dù + bộ bàn thứ hai; cấp quầy thêm dây cờ (Lv.2), dây đèn (Lv.3), lồng đèn + bồn hoa (Lv.4).
- **Bảng Nâng cấp**: cấp quầy, tiền đang có, mỗi hạng mục có chấm mức, tác dụng hiện tại, mức kế tiếp và giá.
- Lưu trong save; save cũ = chưa nâng cấp, hình quầy như trước. Master UI giữ nguyên bố cục.

## Kiểm tra (Playwright)
- Phase 12 trên 5 màn hình: ván mới hình như cũ · mua trừ đúng tiền, chỉ đổi đúng món · thiếu tiền / thiếu uy tín không mua được · đủ 4 món → quầy lên cấp + thông báo · 4 tác dụng đúng số (lượng khách, ngày mưa, kiên nhẫn, vùng pha) · tối đa 3 mức, quầy Lv.4 · bảng không tràn · lưu/tải giữ hình · save cũ.
- Phase 0, 2, 3, 4, 7, 8, 11 chạy lại trên iPhone 15 (các phase chạm tới hình quầy, pha chế, khách). Phase 1, 5, 6, 9, 10 và bài âm thanh không chạy lại ở bản này.

## Ghi chú
- Tiền nâng cấp là khoản đầu tư, **không** tính vào "chi phí" trong bảng Tổng kết ngày.
- Bảng menu trên phố ghi sẵn Bạc xỉu / Trà đào từ mức 1–2 dù món có thể chưa mở theo uy tín (hình minh hoạ).
- Giá và tác dụng là số tạm; cân bằng lại ở Phase 22.
- Phase tiếp theo: **Phase 13 — Trang trí & Tuỳ biến**.
