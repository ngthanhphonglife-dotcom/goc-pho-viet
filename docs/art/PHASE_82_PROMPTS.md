# Phase 82: prompt vẽ khung động tác cho nhân vật phố (Gemini, tiếng Anh)

Không dùng GIF / video: mỗi khung video AI vẽ lại khác nhau (rung, méo), khó tách nền, rất nặng. Dùng **bảng khung hình** như bảng đi bộ: cùng nét, cùng tỉ lệ, game cho chạy lặp.

Cách gửi: dán **STYLE** (trong `PHASE_75_PROMPTS.md`) vào đầu, đính kèm **bảng đi bộ của chính nhân vật đó** làm mẫu (để giữ mặt, áo, tỉ lệ), mỗi nhân vật một bảng, ảnh 16:9, nền trắng tinh, các khung cách xa nhau.

## J. Bảng động tác (mỗi nhân vật một bảng, 3 hàng x 4 khung, nhìn từ phía trước hơi chéo xuống phải)
```
[STYLE] Reference: the attached walking sheet of this exact character (same face, clothes, colors, proportions, outline). One character, 3 rows x 4 frames, all frames facing the lower-right, full body, feet on the same baseline, same size in every frame, wide white gaps between frames:
row 1 = IDLE breathing loop (4 frames: tiny shoulder rise and fall, one blink frame),
row 2 = TALKING loop (4 frames: mouth open / closed, one hand gesturing),
row 3 = WORK loop (4 frames) = <ACTION>.
```
Thay `<ACTION>` theo nhân vật:
- **Chú Tư:** squatting slightly and turning a wrench on an invisible bolt, arm moving up and down
- **Cô Ba:** fanning herself with a paper hand-fan, then waving hello
- **Công an phường:** standing at ease, then raising a hand to salute
- **CSGT:** directing traffic: blowing a whistle and sweeping one arm left and right with a white glove
- **Bác sĩ:** looking at a clipboard, then nodding and writing
- **Quản lý thị trường:** writing on his clipboard, then pointing forward politely
- **Anh Khang (quán đối diện):** pouring coffee from a kettle, then wiping the counter (đính kèm bảng nhân viên Khang)
- **Người bán trái cây (Dì Chín):** fanning flies away from fruit, then handing a bag forward

## Thứ tự nên vẽ
CSGT và Chú Tư trước (đứng ngay chỗ người chơi thấy nhiều nhất), rồi Cô Ba, công an, bác sĩ, QLTT, Khang, Dì Chín.

## Không cần vẽ
Cây, nhà, nước, đèn, mái hiên, khói, chim, lá rơi: làm bằng code (nhẹ, mượt hơn ảnh động).
