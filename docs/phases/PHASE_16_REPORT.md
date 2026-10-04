# [PHASE 16 — TÚI ĐỒ, HỒ SƠ NGƯỜI CHƠI, THÀNH TỰU] Báo cáo

## Đã làm
- Nút **Túi đồ** (cột phải) mở một bảng nhiều thẻ:
  - **Túi đồ**: 8 nguyên liệu kèm số lượng (hết thì mờ đi), ly pha sẵn trên khay kèm chất lượng, đồ trang trí đã mua (trong kho / đang đặt), kiểu quầy đã có.
  - **Hồ sơ**: đặt **tên mình** và **tên quán** (tối đa 16 ký tự), ngày mở quán, cấp uy tín, cấp quầy, số liệu cả đời (ly đã bán, doanh thu, tip, khách hài lòng / bỏ đi, ly Tuyệt hảo), tim thân thiết, chuyện đã nghe, nhiệm vụ đã xong, số thành tựu.
  - **Thành tựu**: 24 mục, đã đạt xếp lên trước, mục chưa đạt có thanh tiến độ.
- **Số liệu cả đời** cộng dồn mỗi lần bán / khách bỏ đi / tặng nước / nhận thưởng việc hằng ngày; lưu trong save.
- **Thành tựu tự mở** khi đủ điều kiện (xét mỗi giây lúc đang chơi và không mở bảng nào): báo "🏆 Thành tựu…" và thưởng tiền một lần (10k–150k).
- Master UI giữ nguyên bố cục.

## Kiểm tra (Playwright)
- Phase 16 trên 5 màn hình: ba thẻ không tràn · túi đồ đúng số lượng · đổi tên (gọn khoảng trắng, cắt 16 ký tự, rỗng giữ tên cũ) · bán hàng cộng số liệu · thành tựu mở đúng lúc, thưởng một lần, tự xét khi đang chơi, mở nhiều cái cùng lúc thưởng đúng tổng · xếp thứ tự + tiến độ · lưu/tải không thưởng lại.
- Phase 0, 8, 11, 15 chạy lại trên iPhone 15. Các phase còn lại không chạy lại ở bản này.

## Ghi chú
- Save cũ bắt đầu số liệu cả đời từ 0 (trước đây chưa ghi).
- Tên người chơi mới chỉ hiện trong Hồ sơ; hội thoại vẫn gọi "Bạn". Màn đặt tên lúc mở đầu thuộc phase Hướng dẫn.
- Thẻ thứ tư **Giấy tờ** thuộc Phase 17 (thêm theo yêu cầu mới).
