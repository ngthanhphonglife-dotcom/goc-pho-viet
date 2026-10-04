# [PHASE 15 — QUAN HỆ NPC & CÂU CHUYỆN] Báo cáo

## Đã làm
- **Tim thân thiết 0–5** với 7 hàng xóm: Chú Tư, Cô Ba, Mai, Anh Hoàng, Lan, Nam, Shipper Minh (mốc 20 / 50 / 100 / 170 / 260 điểm).
- **Trò chuyện**: lần đầu mỗi ngày với mỗi người +3 điểm.
- **Tặng nước**: khi khay có ly pha sẵn, hội thoại có thêm lựa chọn "🎁 Tặng một ly nước" → chọn ly để tặng. Mỗi người mỗi ngày một lần. Điểm = sở thích (rất thích 12 · thích 7 · bình thường 4 · không hợp 1) × chất lượng ly (Tạm được ×0,6 · Ngon ×1 · Tuyệt hảo ×1,5). Tặng món nào thì Nhật ký ghi lại người đó thích món ấy tới đâu.
- **Câu chuyện cá nhân mở dần — 24 chương** (Chú Tư, Cô Ba, Mai mỗi người 4 chương ở 1–4 tim; Anh Hoàng, Lan, Nam, Minh mỗi người 3 chương ở 1–3 tim). Đủ tim thì lần trò chuyện kế tiếp nhân vật kể chuyện; nghe xong +2 uy tín và được ghi vào Nhật ký.
- **Bạn thân (5 tim)**: quà một lần +100.000đ, +10 uy tín.
- **Nhật ký hàng xóm** (mở bằng nút "Nhật ký" trong Sổ nhiệm vụ): chân dung, tim, thanh tiến độ, việc hôm nay (đã trò chuyện / đã tặng), sở thích đã biết, các chương đã nghe kèm tóm tắt, chương chưa mở ghi cần mấy tim.
- Lựa chọn tặng nước không chen vào hội thoại đang giao / trả nhiệm vụ. Lưu trong save. Master UI giữ nguyên.

## Kiểm tra (Playwright)
- Phase 15 trên 5 màn hình: mốc tim · điểm quà theo sở thích × chất lượng · trò chuyện +3 một lần/ngày · khay trống không có lựa chọn tặng · hội thoại nhiệm vụ không bị chen · tặng: trừ ly, cộng điểm, biết sở thích, một lần/ngày · lên tim → kể chuyện, ghi nhật ký, +uy tín · sang ngày tặng tiếp · 5 tim nhận quà một lần · bảng Nhật ký / Tặng nước không tràn · lưu/tải.
- Phase 0, 6, 7, 11 chạy lại trên iPhone 15. Các phase còn lại không chạy lại ở bản này.

## Ghi chú
- Lời thoại 24 chương do mình viết mới, giọng miền Nam; bạn đọc trong `src/data/stories.ts` và báo chỗ muốn sửa.
- Chưa có tranh riêng cho từng chương chuyện (chỉ có hội thoại + tóm tắt trong Nhật ký).
- Mốc điểm và điểm quà là số tạm; cân lại ở Phase 22.
- Phase tiếp theo: **Phase 16 — Túi đồ, Hồ sơ người chơi, Thành tựu**.
