# Phase 68 (0.81.0): Nhân vật quay mặt ra khi đi lại trong quán

Mở Lộ trình 8 (`docs/phases/ROADMAP_8.md`). Chủ dự án chọn làm nhân vật quay mặt ra trước khi đi lại (giống các game quản lý quán).

- **`Character.front`** (mới): khi đi (`walk`) mà `front = true`, nhân vật đi thẳng ra / vào màn hình: hai chân dạng ra hai bên hông, bước bằng cách nhấc lần lượt từng chân, tay đánh nhẹ hai bên, người nhún. Đầu vẽ chéo 3/4 sẵn nên nhìn thẳng ra được, không cần vẽ thêm bộ hình mới cho 40 nhân vật.
- **Lối đi trong quán** (`Interior`): khách không đi chéo xuyên bàn nữa mà đi theo lối: từ cửa (tường phải) đi ngang tới lối giữa hai cột bàn (dáng nghiêng), đi thẳng xuống lối giữa tới hàng ghế (quay mặt ra), rồi ngang vào ghế. Ra về đi ngược lại. Cửa dời lên ngang lối đi.

## Kiểm thử

`tests/phase68.spec.ts` (mới): 5 khách vào quán, giữa đường có khách đang đi lối giữa ở dáng quay mặt ra; tới nơi tất cả ngồi gọi món. Ảnh `docs/screens/quan_di_lai_*.png`. Qua cùng `phase65`–`phase67`.

Commit kèm `[skip ci]`.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chỉ đổi hình)
