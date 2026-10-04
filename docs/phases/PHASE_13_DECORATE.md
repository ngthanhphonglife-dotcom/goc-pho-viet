# PHASE 13 — TRANG TRÍ & TUỲ BIẾN (prompt)

Tham chiếu: bảng 3.13. Master UI giữ nguyên (nút "Trang trí" có sẵn giờ mở bảng thật; thanh sắp xếp là lớp phủ tạm, không đổi HUD).

## Việc phải làm
1. **Đồ trang trí** mua bằng tiền trong game, 9 món thuộc 4 nhóm (cây, đèn, bảng, đồ ngồi); mỗi món tối đa 3 cái, trên phố tối đa 12 món. Art vẽ vector gốc.
2. **Kiểu quầy**: 3 màu sơn thân xe (Gỗ vàng mộc có sẵn, Xanh bạc hà, Đỏ gạch hoài cổ) — mua một lần, đổi qua lại tự do.
3. **Chế độ sắp xếp**: chạm món để chọn; kéo, hoặc chạm vỉa hè để dời; **Xoay** (lật ngang); **Cất đi** (về kho, không mất tiền); **Xong**. Trong lúc sắp xếp đồng hồ dừng, chủ quầy không đi, khách không tới.
4. **Tác dụng lên khách**: mỗi món có điểm Sức hút; tổng sức hút (tối đa 25) = +1% lượng khách mỗi điểm.
5. Đồ chỉ đặt được trong vùng vỉa hè; xếp trước/sau theo vị trí chân như các vật khác.
6. Lưu trong save; save cũ = chưa có đồ, kiểu quầy ban đầu.

## Test (5 màn hình)
bảng Trang trí không tràn · mua trừ tiền, vào kho · Đặt → vào chế độ sắp xếp, món được chọn · chạm vỉa hè dời đúng chỗ · kéo dời đúng quãng · giới hạn vùng đặt · Xoay · Cất về kho · đồng hồ dừng khi sắp xếp, chạm không làm chủ quầy đi · giới hạn 3 cái/món và 12 món · sức hút và % khách, trần 25 · kiểu quầy mua/đổi, đổi hình · lưu/tải · save cũ · test phase trước vẫn đạt.
