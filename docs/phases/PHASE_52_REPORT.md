# Phase 52: Cân bằng lại và kiểm tra toàn bộ (bản web 0.59.0)

Phase cuối của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Chạy mô phỏng kinh tế có đủ các tính năng mới (phase 43–51), chỉnh lại giá mặt bằng và sức khoẻ, rồi kiểm tra mọi tính năng bật cùng lúc.

## Mô phỏng kinh tế

- `src/sim/economy.ts` có thêm tuỳ chọn `r4`: đơn giao hàng (từ Lv.2), hội chợ Chủ Nhật, một bữa cơm mỗi ngày, thuê mặt bằng khi đủ uy tín Lv.4, có giấy phép hộ kinh doanh và đủ tiền (còn dư 500.000đ), tiền thuê mỗi thứ Hai, quán đông hơn ×1,25 sau khai trương. Tuỳ chọn `dreamCost` để thử giá khác.
- `npm run sim` in thêm bảng "120 ngày, có cả lộ trình 4" (ghi vào `docs/balance/SIMULATION.md`).
- Ngày khai trương quán (120 ngày) theo giá mặt bằng:

  | Giá thuê + sửa | Chơi thong thả | Chơi đều tay | Chơi giỏi |
  |---|---|---|---|
  | 10 triệu (cũ) | chưa tới | ngày 63 | ngày 39 |
  | **8 triệu (mới)** | chưa tới | **ngày 61** | **ngày 32** |
  | 6 triệu | chưa tới | ngày 47 | ngày 30 |

  Chọn 8 triệu: người chơi đều tay tới đích khoảng tháng thứ hai, người giỏi khoảng một tháng; vẫn là mục tiêu lớn chứ không quá dễ. Người chơi thong thả vẫn chơi được bình thường (không phải trả gì thêm).

## Đã chỉnh

| Chỗ | Trước | Sau | Vì sao |
|---|---|---|---|
| Mặt bằng: cọc + sửa sang | 6.000.000 + 4.000.000đ | 4.800.000 (cọc 2 tháng) + 3.200.000đ = 8 triệu | 10 triệu quá xa với người chơi đều tay |
| Tiền thuê mặt bằng mỗi tuần | 700.000đ | 600.000đ | khớp tiền cọc 2 tháng; lãi sau khai trương vẫn rõ |
| Sức khoẻ hao mỗi phút | 0,06 | 0,05 | bán 50 ly mỗi ngày tới chiều đã kiệt sức, phải nghỉ quá nhiều |
| Mỗi ly tự tay pha | 0,8 | 0,5 | như trên |
| Sức khoẻ sáng ra (chưa có đồ trong phòng) | 75 | 80 | đầu game chưa có tiền sắm phòng vẫn đủ sức bán buổi sáng |

Chữ trong game, bản dịch tiếng Anh, README và test phase 49 / 50 sửa theo số mới.

## Kiểm tra toàn bộ

- **Test mới `tests/full052.spec.ts`:** bật hết tính năng cùng lúc (khách tự đến, đám đông, xe cộ, tuần tra, chuyện đời sống, tiền trọ, mùa, đèn, thời tiết lớn, hội chợ, sức khoẻ, mặt bằng, bàn ghế, khách quen, món của quán, đơn giao hàng). Một "người chơi máy" bán từ 15:00 thứ Bảy qua Chủ Nhật có hội chợ và nắng gắt tới sáng thứ Hai: giao ly, đoán món khách quen, mang ra bàn, dọn bàn, nhận đơn giao hàng, chợp mắt khi mệt, trả lời chuyện đời sống, trật tự đô thị, xem tổng kết ngày.
  - Kết quả: 54 ly, tiền 2,95 → 4,93 triệu, hội chợ bán 11 ly (11 khách vui), sức khoẻ cuối 77, hàng chờ dài nhất 5, tối đa 2 khách ngồi bàn, 2 tổng kết ngày, không kẹt bảng nào.
- **Chạy lại** các test Lộ trình 4 và các test có dính tới số liệu: `phase11`, `phase14`, `phase24`, `phase28`, `phase31`, `phase34`, `phase37`, `phase38`, `phase43` → `phase51`, `ui-layout`, `full052`: đều qua.
  - `phase50` lần đầu quá giờ vì máy chậm, chạy lại riêng thì qua.
  - `phase51`: chỗ chờ khách đi tới ghế đổi sang tua nhanh thế giới (`w.step`) thay vì chờ thời gian thật. Máy test hiện chỉ vẽ khoảng 1 khung hình/giây khi chạy không màn hình, nên khách đi rất chậm; bản 0.58.0 cũng hỏng y như vậy trên máy này, không phải lỗi game.
- Lần chạy toàn bộ 61 file chỉ kịp 19 file trong giới hạn 2 giờ của máy test (`audio` → `phase20`). `phase11` và `phase14` lỗi khi chạy song song với test khác, chạy riêng thì qua; các file còn lại đều qua.
- `phase23` (kiểm tra 30 khung hình/giây) vẫn hỏng trên máy test này như từ trước phase 45; không phải lỗi mới.

## Ghi chú

- Lộ trình 4 xong. Lộ trình tiếp theo sẽ bàn cùng người chơi.

README: đã cập nhật; chính sách riêng tư: không đổi
