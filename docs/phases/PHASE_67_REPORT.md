# Phase 67 (0.80.0): Hoạt động trong quán

Phase cuối của Lộ trình 7 (quán trong nhà). Chủ dự án bảo "tiếp tục" (07/12/2026).

## Nội dung (`src/core/Cafe.ts`, `Boot`, `CafePanel`, `Interior`)

- **Đánh giá sao:** cuối mỗi ngày có bán trong quán, khách chấm điểm 1–5: `1,6 + 3,2 × tỉ lệ khách vui − 1,5 × tỉ lệ bỏ về − 0,4 nếu còn trên 2 bàn bẩn + 0,2 × số đồ trang trí`. Điểm quán là trung bình trượt (ngày mới nặng dần, tối đa 6 ngày), mặc định 3,0. Đánh giá kéo khách trong quán: `0,85 + 0,06 × sao` (1★ ×0,91, 3★ ×1,03, 5★ ×1,15). Sao hiện dưới bảng tên quán và trong bảng Nâng cấp quán.
- **Phục vụ bàn (Khang):** thuê / cho nghỉ trong bảng; công 80.000đ (sau cân bằng; bản đầu 120.000đ) trả khi vào quán lần đầu mỗi ngày (thiếu tiền thì nghỉ). Cứ 2,6 giây: mang bánh, mang ly có sẵn trên khay ra bàn, hoặc dọn bàn. Không pha. Đứng giữa quầy và tủ mát.
- **Đêm nhạc acoustic:** 300.000đ, đặt trong ngày trước 18:00. 18:00–21:00: khách trong quán +40%, tip +20%; người chơi đàn ngồi ở ghế băng góc quán, nốt nhạc bay.
- **Tiệc sinh nhật:** mỗi ngày quán đã mở và từ 3★ có 35% một nhóm 4 người hỏi đặt (14, 15, 16 hoặc 19 giờ). Nhận trong bảng; tới giờ, đang ở trong quán và có đủ 4 ghế trống thì cả nhóm vào (bóng bay buộc ở góc bàn). Phục vụ đủ cả nhóm: +150.000đ, +3 uy tín. Một người bỏ về là tiệc hỏng.
- Số liệu ngày `floor` thêm `happy`, `lost`. Bản English có đủ chuỗi mới.

## Cân bằng (`npm run sim`, 120 ngày, lộ trình 4 + 5 + 7)

Mô phỏng thêm cờ `r7`: sau khai trương, người chơi đều tay bán trong quán 60% thời gian (thong thả 30%), đánh giá giả định 4★ / 3,4★; mua đồ cho quán theo giá rẻ trước khi dư 600.000đ (thong thả chỉ mua món dưới 500.000đ); đều tay thuê phục vụ bàn sau khi có bàn thứ tư, đặt đêm nhạc mỗi tuần, nhận tiệc sinh nhật. Phục vụ bàn tăng sức phục vụ trong quán 20%, mỗi bàn thêm 5%.

Bản đầu (công phục vụ bàn 120.000đ, gọi thêm bánh +25%) làm người chơi đều tay **lỗ** khoảng 2,7 triệu sau 120 ngày so với không vào quán. Đã chỉnh: công **80.000đ**, có tủ bánh thì khách gọi thêm **+35%**.

| | Chơi thong thả | Chơi đều tay | Chơi rất giỏi |
|---|---:|---:|---:|
| Khai trương quán | chưa | ngày 42 | ngày 18 |
| Mua đủ 6 món cho quán | chưa | ngày 48 | ngày 20 |
| Tiền cuối kỳ (có / không có quán trong nhà) | 668.000đ / 668.000đ | 35.396.250đ / 32.866.500đ | 102.878.750đ / 93.968.500đ |
| Lãi mỗi ngày, 7 ngày cuối (có / không) | 177.000đ / 177.000đ | 859.071đ / 663.929đ | 1.368.571đ / 1.137.857đ |

Quán trong nhà đáng đầu tư (+8–10% tiền cuối kỳ, +20–30% lãi mỗi ngày về cuối) nhưng không làm game dễ quá. Người chơi thong thả vẫn chưa mở quán trong 120 ngày.

## Kiểm thử

`tests/phase67.spec.ts` (mới): công thức đánh giá và trung bình trượt; thuê phục vụ bàn, trả công khi vào quán, phục vụ bàn mang ly ra; đặt đêm nhạc (trừ tiền, chỉ một lần), hiệu lực lúc 18:30; nhận tiệc, đến giờ 4 khách nhóm tiệc vào, phục vụ đủ được thưởng. Ảnh `docs/screens/quan_hoat_dong_*.png`. Qua cùng `phase65`, `phase66`, `phase50`, `phase23` trên iPhone 15.

Commit kèm `[skip ci]`.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (hướng dẫn chơi, mục mặt bằng)
