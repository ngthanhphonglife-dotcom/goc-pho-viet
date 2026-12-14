> 0.101.8: chân dung hội thoại đã cắt từ ảnh AI. Chú Năm: prompt riêng gửi qua tệp prompt_chu_nam.html.
> 0.101.7: đã xong hết, chỉ còn dáng nói / vẫy của Chú Năm (cần vẽ lại kèm xe đẩy trái cây).
> 0.101.3: **10 nhân vật đi bộ Nhóm 2 đã xong** (còn Chú Năm, Cô Út). Prompt vẽ lại Chú Năm ở cuối tệp.
> 0.101.2: **Bạn (nam / nữ) đã xong** (đi bộ + 5 dáng). Các mục Bạn bên dưới chỉ để tham khảo.

# Phase 87 (0.101.1): rà soát nhân vật / xe còn dùng hình cũ, prompt vẽ bù (Gemini, tiếng Anh)

Dán **STYLE** (xem `PHASE_86_PROMPTS.md`) vào đầu mỗi prompt, mỗi nhân vật một lần gửi, giữ cùng một cuộc trò chuyện với các bảng đi bộ đã vẽ để nét đồng bộ (đính kèm bảng `girl` hoặc `office` làm mẫu nét). Ảnh nền trắng tinh, các khung cách nhau xa.

## 1. Đã có ảnh mới (không cần vẽ thêm)
Đi bộ, đứng, nói chuyện: Chú Tư, Cô Ba, Minh (shipper), Lan, Nam, Anh Hoàng, công nhân, Bà Tư bán xôi, Dì Chín, công an, trật tự đô thị, quản lý thị trường, CSGT, cán bộ y tế, khách văn phòng, học sinh, shipper, cô hàng xóm.
0.101.1 thêm 5 biến thể đổi màu áo từ ảnh có sẵn để người qua đường đỡ trùng: `boy_b`, `girl_b`, `office_b`, `worker_b`, `chutu_b` (dùng cho khách học sinh 1/2, sinh viên 1/2, khách văn phòng 1/2, doanh nhân, công nhân 2, chú hàng xóm).

## 2. Còn dùng hình dựng sẵn (cũ), cần vẽ bảng đi bộ 6 khung
Mỗi nhân vật một ảnh: 6 khung đi bộ nhìn ngang quay sang phải, cùng cỡ, chân chạm cùng một đường, khoảng trắng rộng giữa các khung.
```
[STYLE] Reference: the attached chibi walk-cycle sheet (same line weight, face style, proportions). Draw ONE walk cycle of <CHARACTER> in pure side view facing RIGHT, 6 frames in a row, same size, feet on the same baseline, wide white gaps between frames, no ground shadow, no text.
```
Thay `<CHARACTER>` lần lượt:
1. **Bạn (chủ quầy, nam)**: young man in a cream apron over a white shirt and dark trousers, small brown cap. (và **nữ**: same outfit, ponytail.)
2. **Mai**: young woman customer, long hair, soft blue blouse, cream skirt, small shoulder bag.
3. **Khách du lịch**: tourist with a bucket hat, backpack, camera on the chest, shorts and sandals.
4. **Cô Sáu bán rau**: middle-aged woman, conical hat, carrying two baskets of vegetables on a shoulder pole.
5. **Chú Năm bán trái cây**: middle-aged man, straw hat, pushing a small wooden fruit cart (cart included in every frame).
6. **Ông Bảy**: old man, white short hair, light brown shirt, holding a bamboo fan, walking slowly.
7. **Bé Na**: little girl about 5, two pigtails, yellow dress, holding a balloon.
8. **Anh Phong**: young photographer, grey vest, big camera on a strap, small backpack.
9. **Lính cứu hoả**: firefighter in a dark red-orange jacket, helmet, boots, carrying a coil of hose.
10. **Thợ điện lực**: electrician in a blue uniform and white helmet, tool belt, carrying a short ladder.
11. **Chú Bảy xe ôm**: middle-aged man, green helmet, grey vest, holding a spare helmet.
12. **Cô Út đồng nát**: woman with a headscarf carrying a big sack of recyclables on the back.
13. **Anh Khang** (chủ quán Phố Mới Coffee): young man in a black apron over a white shirt, slicked hair.

## 3. Dáng đứng yên theo việc làm (hiện vẫn dùng hình dựng sẵn)
Ngồi, pha cà phê, bưng ly, sửa xe, vẫy tay chưa có ảnh mới. Mỗi nhân vật chính (Bạn, Chú Tư, Cô Ba, Mai, Ông Bảy) một bảng 5 dáng nhìn ngang quay sang phải:
```
[STYLE] Reference: the attached chibi walk-cycle sheet of this exact character. Draw 5 poses of the same character in pure side view facing RIGHT, in a row with wide white gaps, feet on the same baseline: (1) standing and talking with one hand raised, (2) waving, (3) sitting on a small plastic stool, (4) holding out a glass of iced coffee with both hands, (5) crouching and fixing something with a wrench.
```

## 4. Xe còn là hình cũ (vẽ lại cho cùng nét chibi, nhìn ngang quay sang phải, có người lái)
```
[STYLE] A sheet of vehicles in pure side view, all facing RIGHT, wheels on the same baseline, WITH a visible chibi driver: (1) red fire truck, (2) electricity-company utility truck with a small crane, (3) market-inspection pickup truck (grey-blue, with a loudspeaker), (4) parked scooter without rider (side view), (5) white car seen from the BACK and (6) the same car seen from the FRONT, (7) motorbike with rider seen from the BACK and (8) from the FRONT.
```
Xe 1–3 đang dùng cho cảnh cứu hoả, thợ điện, quản lý thị trường; 5–8 dùng khi xe rẽ vào đường nhánh ở ngã ba. Muốn bánh quay: gửi thêm bảng 4 khung bánh như `PHASE_83_PROMPTS.md` (mục K2).

## 5. Người lái xe cùng bộ với người đi bộ
Hiện người ngồi trên xe máy chỉ có vài kiểu (áo vàng ba lô, shipper xanh, xe ôm, CSGT). Để người đi đường và người chạy xe đồng bộ, vẽ thêm 4 xe máy nhìn ngang (đỏ/xanh/xám/kem), mỗi xe một người lái có sẵn ngoài phố:
```
[STYLE] Four motorbikes in pure side view facing RIGHT, each with a chibi rider matching these walkers: (1) schoolgirl with ponytail and red scarf, white helmet, (2) office man with glasses, white shirt and tie, black helmet, (3) construction worker in an orange vest and a yellow helmet, (4) mother in a floral blouse with a small boy sitting in front, light blue helmet.
```


## Vẽ lại Chú Năm (xe đẩy trái cây): bảng cũ bị xe đẩy chồng khung
STYLE + Reference: bảng đi bộ chibi đã vẽ. "Draw ONE walk cycle of a middle-aged man in a straw conical hat, cream short-sleeve shirt, dark trousers, sandals, pushing a small wooden fruit cart in front of him. 6 frames in a row, pure side view facing RIGHT, same size, feet on the same baseline. IMPORTANT: every frame must contain its OWN complete cart (wheel, crate, fruit) in front of the man, and the six frames must be separated by wide white gaps so that no cart or person touches or overlaps the next frame (make each frame cell wide, leave at least 15% empty white between frames). No ground shadow, no text."
