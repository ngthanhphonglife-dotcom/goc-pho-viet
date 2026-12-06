# Bản 0.75.1: Màn pha chế vừa khít mọi iPhone (SE → 16 Pro Max)

Người chơi gửi ảnh chụp màn pha trên iPhone: hàng đồ nghề dưới cùng bị thanh "Tiếp theo:" che. Rà lại từ iPhone 11 đến mới nhất.

## Nguyên nhân

- Cỡ quầy pha (`--s` trong `.brew-stage`) chỉ tính theo bề ngang và 45% chiều cao, không trừ tai thỏ / thanh Home (`--safe-t`, `--safe-b`) và không chừa chỗ cho phần chữ không co được (chữ nhỏ nhất 9px).
- Nút "?" và "Huỷ" nằm đè lên dòng bước cuối của thẻ công thức; "?" chạm "Huỷ".
- Nhãn dài ("Đậu xanh, hành phi") xuống 3 dòng, làm hàng nguyên liệu trên cùng cao thêm ~20px trên máy nhỏ.

## Đã sửa (`src/screens/screens.css`)

- `--s` trừ vùng an toàn và một khoảng cố định: 132px (máy thường), 194px (máy cao ≤ 720px như iPhone SE).
- Màn dọc: nút "?" và "Huỷ" dời xuống dưới thẻ công thức (thêm đệm dưới), "?" lùi sang trái, không chạm "Huỷ".
- Nhãn hàng nguyên liệu trên cùng rộng hơn ô, tối đa 2 dòng.

## Kiểm thử

- Đo cả 15 món trên 8 khung máy (SE, 11, 11 Pro/X, 12 mini, 13/14, 15/16, 16 Pro, 16 Pro Max): bàn pha không tràn, hàng cuối không lòi, thanh gợi ý nằm trong màn hình, nút không đè thẻ.
- `tests/devices0751.spec.ts` (mới): 8 khung máy × 5 món (có món nhãn dài, thẻ dài); qua hết.
- `tests/brew047.spec.ts`, `tests/ui-layout.spec.ts` qua ở iPhone 15 và 360x640.

## Ghi chú

- Chưa nằm trong bản App Store nào (đang phát hành 1.12 = web 0.72.1; bản 1.13 chỉ làm khi được yêu cầu).

README: đã cập nhật; chính sách riêng tư: không đổi
