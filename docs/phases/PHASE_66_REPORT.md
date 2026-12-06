# Phase 66 (0.79.0): Nâng cấp quán

Tiếp Lộ trình 7 (quán trong nhà). Chủ dự án đồng ý "làm tiếp" sau khi gửi duyệt 1.14 (07/12/2026).

## Nội dung

- **`src/core/Cafe.ts`** (mới): danh sách đồ cho quán, lưu ở `s.cafe.owned`.
  - Bàn thứ tư 800.000đ, bàn thứ năm 1.200.000đ (cần bàn thứ tư): quán từ 3 lên tối đa 5 bàn, 10 chỗ.
  - Tủ bánh ngọt 1.500.000đ: khách uống xong hay gọi thêm bánh (18.000đ), mang ra ngay không pha, không tốn kho.
  - Trang trí: tranh phố cũ 300.000đ (+15% kiên nhẫn trong quán), dây đèn lồng 500.000đ (+10% khách trong quán), chậu cây cảnh 400.000đ (+10% tip trong quán).
- **Khách gọi thêm** (`ShopFloor`): uống xong có 20% (thêm 35% nếu có tủ bánh; bản đầu 25%, nâng sau cân bằng ở phase 67) gọi thêm một lần; có tủ bánh thì phần nhiều gọi bánh, còn lại gọi thêm một ly. Mỗi khách chỉ gọi thêm một lần.
- **Bảng "Nâng cấp quán"** (`src/screens/CafePanel.ts`): chạm quầy pha trong quán, hoặc nút "Nâng cấp quán" trong bảng mặt bằng.
- **Cảnh quán** (`Interior`): bàn mua thêm hiện ở chỗ trống (bàn 4 cạnh tủ mát, bàn 5 góc dưới phải); tủ kính bánh trên đầu quầy; tranh trên tường, dây đèn lồng trên cửa sổ, chậu bonsai cạnh cửa chỉ hiện khi đã mua. Sắp lại bàn thành hai cột, ghế băng chờ chuyển xuống góc trái dưới.
- Người phụ trong quán cũng mang bánh ra; món bánh không tính vào việc pha của người phụ.
- Số liệu ngày: `floor.pastry` (bánh bán), `floor.again` (ly gọi thêm).
- Bản English có đủ chuỗi mới.

## Kiểm thử

`tests/phase66.spec.ts` (mới): điều kiện bàn 5 cần bàn 4, mua cả 6 món qua bảng (trừ đúng 4.700.000đ), hệ số kiên nhẫn / khách / tip, 10 chỗ ngồi, khách gọi thêm bánh rồi mang ra +18.000đ, chỉ gọi thêm một lần, chạm quầy mở bảng. Ảnh `docs/screens/quan_nang_cap_*.png`. Qua cùng `phase65`, `phase23` trên iPhone 15.

Commit kèm `[skip ci]` (không build iOS cho tới khi chủ app muốn ra bản 1.15).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (hướng dẫn chơi, mục mặt bằng)
