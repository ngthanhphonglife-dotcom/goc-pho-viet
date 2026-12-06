# Bản 0.75.1: Giao diện vừa khít mọi iPhone (SE → 16 Pro Max)

Người chơi gửi ảnh chụp màn pha trên iPhone: hàng đồ nghề dưới cùng bị thanh "Tiếp theo:" che. Rà lại từ iPhone 11 đến mới nhất.

## Nguyên nhân

- Cỡ quầy pha (`--s` trong `.brew-stage`) chỉ tính theo bề ngang và 45% chiều cao, không trừ tai thỏ / thanh Home (`--safe-t`, `--safe-b`) và không chừa chỗ cho phần chữ không co được (chữ nhỏ nhất 9px).
- Nút "?" và "Huỷ" nằm đè lên dòng bước cuối của thẻ công thức; "?" chạm "Huỷ".
- Nhãn dài ("Đậu xanh, hành phi") xuống 3 dòng, làm hàng nguyên liệu trên cùng cao thêm ~20px trên máy nhỏ.

## Đã sửa (`src/screens/screens.css`)

- `--s` trừ vùng an toàn và một khoảng cố định: 132px (máy thường), 194px (máy cao ≤ 720px như iPhone SE).
- Màn dọc: nút "?" và "Huỷ" dời xuống dưới thẻ công thức (thêm đệm dưới), "?" lùi sang trái, không chạm "Huỷ".
- Nhãn hàng nguyên liệu trên cùng rộng hơn ô, tối đa 2 dòng.
- Chế độ ngang: bảng cao tối đa 96% chiều cao nên lấn tai thỏ / thanh Home 2–3px trên mọi mẫu (ngoài iPhone SE). Giờ `max-height` trừ cả vùng an toàn (`screens.css`, quy tắc `min-aspect-ratio: 6/5`).
- Màn dọc: khung "Cách pha" đè lên nút "?" và "Huỷ" (máy SE không bấm "?" để ẩn được). Giờ khung nằm dưới thẻ công thức (`StallPanels.ts`, `toggleHowto`).
- Rà tiếp HUD và 11 bảng (Quầy, Nguyên liệu, Nâng cấp, Trang trí, Nhiệm vụ, Nhật ký, Túi, Cơ quan, Danh tiếng, Cửa hàng, Cài đặt): chỉ bảng Cài đặt (nội dung dài) lấn tai thỏ 2–6px vì lớp nền bảng căn giữa theo cả màn hình. Giờ `.overlay` (`src/ui/style.css`) có đệm vùng an toàn trên và dưới nên mọi bảng căn giữa trong vùng an toàn.

## Kiểm thử

- Đo cả 15 món trên 8 khung máy (SE, 11, 11 Pro/X, 12 mini, 13/14, 15/16, 16 Pro, 16 Pro Max): bàn pha không tràn, hàng cuối không lòi, thanh gợi ý nằm trong màn hình, nút không đè thẻ.
- `tests/devices0751.spec.ts` (mới): 8 khung máy × 5 món (có món nhãn dài, thẻ dài); qua hết.
- `tests/devices0751b.spec.ts` (mới): HUD không tràn / không đè nhau / không lấn tai thỏ + 11 bảng nằm trong vùng an toàn, nút ✕ bấm được; 8 khung máy, qua hết.
- `tests/devices0751c.spec.ts` (mới): menu, hội thoại có lựa chọn, quầy pha (2 món) trên 8 khung máy × dọc và ngang (16 bài); qua hết, không cần sửa mã thêm.
- `tests/devices0751d.spec.ts` (mới): HUD + 11 bảng + bảng kết ngày + khung "Cách pha" + bảng nhận xét ly, 8 khung máy × dọc và ngang (16 bài); qua hết.
- `tests/brew047`, `ui-layout`, `phase23`, `ux0331` qua ở iPhone 15 và 15 Pro Max (tai thỏ).
- `tests/ux0331.spec.ts` (bài âm thanh) trượt từ trước trên bản 0.75.0: tiếng bước chân chen vào cuối nhật ký âm thanh; sửa bài test tìm "tap" trong 8 tiếng cuối.

## Ghi chú

- Chưa nằm trong bản App Store nào (đang phát hành 1.12 = web 0.72.1; bản 1.13 chỉ làm khi được yêu cầu).

README: đã cập nhật; chính sách riêng tư: không đổi
