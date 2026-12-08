# Phase 83: prompt vẽ lại xe có tài xế, bánh quay (Gemini, tiếng Anh)

Cách gửi: dán **STYLE** (trong `PHASE_75_PROMPTS.md`) vào đầu, đính kèm **bảng H cũ của chính xe đó** làm mẫu (giữ màu sơn, tỉ lệ, nét), ảnh 16:9, nền trắng tinh, các khung cách xa nhau. Vẽ taxi, xe buýt, xe cứu thương trước.

## K1. Xe có tài xế (bắt buộc cho taxi, buýt, xe cứu thương)
```
[STYLE] Reference: the attached sheet of this exact vehicle (same body, paint, proportions, outline, camera angle). Redraw the same 4 views (heading down-left, down-right, up-left, up-right), but now a driver sits at the wheel and is clearly visible through the windshield / side window (left-hand drive: driver on the vehicle's left). Driver: <DRIVER>. Cute hand-painted game style, soft shading, same outline weight as the vehicle. Do not change the vehicle itself. Keep wide white gaps between views.
```
Thay `<DRIVER>`:
- **Taxi:** a middle-aged man, short black hair, white shirt, both hands on the wheel
- **Xe buýt:** a man in a blue uniform cap and blue vest, one hand on the big wheel
- **Xe cứu thương:** a man in a white coat and white cap, both hands on the wheel
(Xe máy, xe ôm, xe công an, xe CSGT đã có người ngồi.)

## K2. Bánh xe lăn (tuỳ chọn, mỗi xe một bảng)
```
[STYLE] Reference: the attached vehicle (do not change anything). Draw the SAME view 4 times in a row (4 frames, same size, same position, same baseline, wide white gaps). The only differences between frames: the wheels' hub and spokes are rotated by 22 degrees more each frame (a looping wheel spin), and the whole body sits 1 px higher in frames 2 and 4. Make 2 rows: row 1 heading down-left, row 2 heading up-right.
```
Game sẽ chạy lặp 4 khung theo tốc độ xe, bỏ bản vẽ tạm bằng code.
