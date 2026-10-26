# Phase 62: Cân bằng lại và kiểm tra toàn bộ (bản web 0.66.0)

Phase cuối trong phần đã làm của Lộ trình 5 (`docs/phases/ROADMAP_5.md`). Mô phỏng kinh tế tính thêm các tính năng mới của lộ trình 5, chỉnh lại ba con đường chương 2 cho cân nhau, rồi chạy lại toàn bộ test.

## Mô phỏng kinh tế (`npm run sim`, `docs/balance/SIMULATION.md`)

- **Món theo buổi:** mỗi buổi tính giá bán và giá vốn trung bình riêng, đúng như cách khách chọn món trong game (`Boot.slotMul`): món của buổi nào chỉ bán buổi đó, sáng chuộng cà phê, trưa chuộng trà, tối bớt cà phê.
- **Quán đối diện:** dựng ki-ốt khi quán đủ Lv.3 từ ngày 10, khai trương sau 2 ngày. Kéo bớt khách vãng lai theo từng giai đoạn (khai trương, đồng giá, bình thường, làm hoà). Người chơi đều tay mua thẻ tích điểm, tặng bánh quy những ngày quán kia khuyến mãi, giúp anh Khang nên làm hoà sớm. Khách quen không bị kéo.
- **Chương 2:** chọn con đường 14 ngày sau khai trương, tính tiền gửi về hằng tuần, khách đông hơn (mở chuỗi), tiền tip thêm (sống chậm).
- Bảng mới "120 ngày, có cả lộ trình 4 và 5" và bảng so sánh ba con đường chương 2 (150 ngày).
- Tuỳ chọn mới để thử: `r5`, `pullMul` (khách bị kéo nhiều / ít hơn), `ch2` (chọn con đường), `save` (đủ uy tín thì để dành tiền thuê mặt bằng).

### Kết quả (120 ngày, có đủ lộ trình 4 và 5)

| | Chơi thong thả | Chơi đều tay | Chơi rất giỏi |
|---|---:|---:|---:|
| Quán đối diện khai trương | ngày 12 | ngày 12 | ngày 12 |
| Hai quán làm hoà | ngày 32 | ngày 24 | ngày 24 |
| Khách vãng lai sang bên kia (cả kỳ) | 135 | 111 | 151 |
| Khai trương quán có mặt bằng | chưa | ngày 64 | ngày 34 |
| Khai trương nếu đủ Lv.4 thì để dành tiền | chưa | ngày 38 | ngày 25 |
| Chọn con đường chương 2 | chưa | ngày 79 | ngày 49 |

- Quán đối diện chỉ làm chậm ngày khai trương khoảng 1–2 ngày, kéo khoảng 2% khách. Quán đông thì khách đứng chờ vẫn nhiều hơn sức pha, nên mất bớt khách vãng lai không làm giảm số ly bao nhiêu. Giữ nguyên các số của quán đối diện.
- Ngày khai trương mặt bằng (64 / 34, trước là 61 / 32) gần như giữ nhịp cũ. Giữ giá thuê 8 triệu: thử 7,5–7,8 triệu thì ngày khai trương nhảy tới 10 ngày, vì ngày khai trương phụ thuộc thứ tự mua sắm (bảng hiệu, công trình, kiểu quầy). Người chơi chịu để dành tiền thì khai trương sớm hơn nhiều (ngày 38 / 25).

## Cân bằng ba con đường chương 2

Trước đây đường "sống chậm" chỉ có khách chờ lâu hơn, trong khi hai đường kia có tiền gửi về mỗi tuần; về cuối game quán luôn đông hơn sức pha nên khách chờ lâu hơn hầu như không thêm tiền.

- **Sống chậm:** thêm "ly ngon được khách tip thêm 1.000đ" (`CH2.slow.tip`, `Chapter2.tipBonus`, áp dụng khi bán ở quầy và mang ra bàn). Màn kết ghi rõ tác dụng mới.
- **Về quê:** tiền gửi lên mỗi tuần 250.000đ → 300.000đ.
- **Mở chuỗi:** giữ nguyên (khách đông hơn 8%, 400.000đ mỗi tuần).

Sau 150 ngày (người chơi đều tay): mở chuỗi 49,6 triệu, sống chậm 48,7 triệu, về quê 48,6 triệu; chênh nhau chưa tới 3% (trước khi chỉnh: sống chậm kém khoảng 7%).

## Sửa lỗi tìm ra khi kiểm tra toàn bộ

- **Bảng vừa mở lại bị ẩn mất:** đóng một bảng rồi mở lại ngay (ví dụ xem màn kết chương 2 lần nữa) thì lệnh "ẩn bảng sau 180 ms" của lần đóng trước vẫn chạy và ẩn luôn bảng vừa mở, người chơi không thấy nút nào để bấm. Máy chậm, khung hình thưa thì dễ gặp. Giờ mở lại thì huỷ lệnh ẩn cũ (`Modal` trong `screens.ts`, bảng tạm trong `MasterUI.ts`).

## Kiểm thử

- `tests/phase62.spec.ts`: bán thật một ly ngon, đường sống chậm được tip thêm đúng 1.000đ; đường khác không; về quê 300.000đ, mở chuỗi 400.000đ; màn kết ghi tác dụng mới.
- `tests/phase57.spec.ts` sửa theo tiền về quê 300.000đ.
- `tests/phase3.spec.ts`: số hình nhân vật 40 → 41 (thêm anh Khang từ phase 56, test cũ chưa cập nhật).
- `tests/phase7.spec.ts`: kho lúc bắt đầu có thêm 6 nguyên liệu món theo buổi (số lượng 0, từ phase 60).
- **Chạy lại toàn bộ test** (máy iPhone 15, 134 bài, chia nhiều đợt): đều qua. `phase14` (người qua đường lách cột điện) có một lần trượt vì canh giờ, chạy lại thì qua. `phase57` trượt vì lỗi bảng bị ẩn ở trên, sửa xong thì qua.

## Ghi chú

- Tiếp theo: các phase để dành 53 (đi chợ đầu mối sáng sớm), 54 (rang xay tại quán), 55 (dạy nghề).

README: đã cập nhật; chính sách riêng tư: không đổi
