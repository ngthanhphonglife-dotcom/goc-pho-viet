# Phase 98: trong quán, làm mới hoàn toàn (kế hoạch, 26/12/2026)

Chủ app: "Khi nào vào quán thì bán bên trong còn khi nào ra phố thì bán trên xe" và "Bên trong quán sẽ làm lại tất cả xóa cái cũ đi".
Không dùng lại mã, tranh hay bố cục của các phòng cũ (phase 65–86). Bộ prompt cũ `claude/gemini-trong-quan-v2.md` và `docs/art/PHASE_89_PROMPTS.html` (đã xoá) hết hiệu lực.
Bản 1.17 giữ nguyên để gửi duyệt; phần này vào bản 1.18.

## Cách chơi

- **Cửa vào:** căn nhà "Quán của bạn" trên phố (tranh `shop_open.png`, đã khai trương). Chạm nhà → "Vào quán". Trong quán, chạm cửa hoặc đi tới cửa → "Ra phố".
- **Mỗi lúc một chỗ bán:** vào quán thì xe ngoài phố nghỉ, ra phố thì quán nghỉ. Khách đang chờ được phục vụ xong hoặc tự về rồi mới đổi chỗ được, không bị mất khách oan.
- **Luật bán giữ như ở xe:** gọi món, kiên nhẫn, màn pha, giá, nguyên liệu, người phụ, khách quen, khách đặc biệt. Quầy trong quán đóng vai chiếc xe, nên dùng chung mã hàng khách (`Customers`) với toạ độ khác, không viết hệ thứ hai.
- **Khác nhau để có lý do chọn:** (đề xuất, chốt lúc làm)
  - Trong quán: mưa không mất khách, khách ngồi bàn lâu hơn và gọi thêm nhiều hơn, không bị nhắc vỉa hè; có tiền thuê mỗi tuần như hiện nay.
  - Ngoài phố: gặp hàng xóm, người qua đường, làm nhiệm vụ, lễ hội; bán được cho xe dừng.
- Mở bản lưu luôn đứng ngoài phố. Hết ngày quán tự đóng.

## Bố cục

Một tranh vuông 2400 x 2400 đơn vị dùng cho cả hai chiều máy:
- Cầm dọc thấy khung 1109 x 2400, máy quay theo chủ quán, mặc định giữa quầy (x từ 645).
- Cầm ngang thấy khung 2400 x 1109 (y từ 640), vừa đủ cả phòng, không phải kéo.

| Thứ | Vị trí (đơn vị) |
|---|---|
| Trần, đèn treo | y 0–560 (chỉ thấy khi cầm dọc) |
| Chân tường / đầu sàn | y 1150 |
| Cửa ra phố | x 90–560, y 560–1150 |
| Tường pha chế (bảng, kệ) | x 760–1640, y 560–900 |
| Quầy | x 730–1670, mặt quầy y 1110, chân y 1385; chủ quán đứng sau, chân y 1240 |
| Cửa sổ lớn | x 1780–2270, y 560–960 |
| Khách xếp hàng | trước quầy, chân y 1490–1500, từ trái sang |
| Bàn | (330, 1440), (1985, 1440), (690, 1735), (1710, 1735), mỗi bàn 2 ghế |
| Sàn trống phía dưới | y 1850–2400 (nằm dưới nút khi cầm dọc) |

Người cao 300 đơn vị: to hơn ngoài phố khoảng một phần ba ở cả hai chiều. Vùng phải trống nút: dọc y 650–1700, ngang y 640–1480.
Sơ đồ: `docs/art/trong_quan/so_do_quan_moi.png`.

## Các bước

1. **Ảnh mẫu** cả quán (prompt 1). Chủ app duyệt nét và không khí trước. Chưa viết mã.
2. **Tranh rời** (prompt 2–5) trong cùng cuộc trò chuyện Gemini để giữ nét.
3. **Dựng phòng:** cắt nền, ghép lớp, đi lại, vào / ra; chụp dọc, ngang, iPad gửi duyệt.
4. **Bán trong quán:** hàng khách, bàn, pha, người phụ, tủ bánh, đêm nhạc.
5. **Sáng tối, mưa, Noel, Tết; chữ tiếng Anh; test; trang web.** Rồi TestFlight 1.18.

## Prompt Gemini

Đính kèm cho prompt 1: `docs/art/trong_quan/1_net_ve_pho.png` (nét vẽ) và `docs/art/trong_quan/2_so_do_vi_tri.png` (vị trí). Prompt 2–5 gửi tiếp trong cùng cuộc trò chuyện, sau khi ảnh mẫu được duyệt.

### 1. Ảnh mẫu cả quán (vuông 1:1)

```
Draw one square 1:1 illustration, highest resolution available: the inside of a small Vietnamese street-corner coffee shop for a cozy mobile game.

I attach two images. Image 1 shows the game's street and the outside of this same shop: copy its art style exactly (hand-painted 2D chibi game art, dark brown ink outlines of the same thickness, soft watercolor shading, slightly worn old-house charm, warm daylight). Image 2 is a flat layout sketch: use it ONLY for the position and size of things, never for its flat style.

View: straight-on front view like a stage set, camera slightly high, no strong perspective, the back wall parallel to the picture. The floor starts a little above the middle of the picture and fills everything below it.

Layout, following image 2:
- Top: dark wooden ceiling beams, four warm rattan pendant lamps, a row of small transom windows with daylight.
- Back wall: ochre-yellow lime plaster with a few peeling patches like the shop's outside, dark wood wainscot along the bottom.
- Left: the shop's wooden double door with glass panes, standing open, the sunny yellow old-town street visible outside.
- Center wall: a green chalkboard with small coffee-cup drawings and no letters, and two wooden shelves with jars of coffee beans, tea tins, cups and phin filters.
- Center: a long wooden counter with a cream stone top, facing us. On top from left to right: glass cake cabinet, espresso machine, coffee grinder, an empty space in the middle where the owner stands, phin coffee set, old brass cash register.
- Right: one large window with green wooden shutters open to the street, flower pots on the sill.
- Floor: old Vietnamese encaustic cement tiles, small soft pattern in cream, muted teal and terracotta, low contrast so people stand out.
- Four small round wooden tables with black iron legs, each with one red and one blue plastic stool, two at the sides of the counter and two lower down.
- Potted palms and monstera, a small shelf of old books, a red paper lantern, framed pictures of old streets, a sleeping cat in a basket near the door.
- The lower quarter of the picture is only empty tiled floor.

No people. No text, letters, numbers, logo or watermark anywhere. Not a 3D render, not isometric, not photorealistic.
```

### 2. Phòng trống (vuông 1:1)

```
Take the approved picture and redraw exactly the same room, same camera, same size and same positions, but completely EMPTY: remove the counter, everything on it, all tables, stools, plants, lamps, lantern, framed pictures, books, chalkboard, shelves and the cat. Keep only ceiling beams, walls, wainscot, transom windows, the open door, the large window with its shutters, and the tiled floor continuing cleanly where the furniture stood. Square 1:1, highest resolution. No people, no text, no watermark.
```

### 3. Quầy và đồ trên quầy (ngang 16:9)

```
Now draw a sprite sheet from the same picture, same style, same front view, on a perfectly flat pure magenta background #FF00FF. Every item separate with wide empty gaps, nothing touching or overlapping, no shadows on the background, no white outline.
Top half: the long wooden counter alone, with its cream stone top completely bare.
Bottom half, one row: glass cake cabinet with Vietnamese cakes, espresso machine, coffee grinder, phin coffee set with a kettle, brass cash register, stack of glasses, small tip jar, brass service bell.
No text, no letters, no people. Horizontal 16:9, highest resolution.
```

### 4. Bàn ghế và đồ trang trí (ngang 16:9)

```
Now another sprite sheet from the same picture, same style, same front view, on a perfectly flat pure magenta background #FF00FF. Every item separate with wide empty gaps, nothing touching or overlapping, no shadows on the background, no white outline.
Row 1: round wooden table with iron legs, red plastic stool, blue plastic stool, wooden stool, low wooden bench, small stage with a microphone stand.
Row 2: green chalkboard with coffee-cup drawings and no letters, wooden shelf with jars, wooden shelf with cups and phin filters, bookshelf with old books, two framed street pictures, round wall clock without numbers.
Row 3: rattan pendant lamp with a cord, red paper lantern, potted palm, monstera, hanging plant, cat sleeping in a basket.
No text, no letters, no people. Horizontal 16:9, highest resolution.
```

### 5. Nền màn pha chế trong quán (gửi hai lần: dọc 9:16, rồi ngang 16:9)

```
Now draw the same coffee shop seen by the owner standing BEHIND the counter and looking at the customers' side. Bottom third: the bare cream stone counter top with a wooden edge, completely empty. Behind it, softly out of focus: the tables and stools, the tiled floor, the ochre wall, the open door with the sunny street. Same style, colors and objects as before. Keep the middle of the picture calm and empty for a customer. No people, no text, no watermark. Vertical 9:16, highest resolution.
```

Bản chiều, đêm, mưa: em chỉnh màu từ tranh ngày trước; chỗ nào không đẹp mới xin vẽ thêm. Noel và Tết dùng lại đồ treo ngoài phố trước, thiếu mới vẽ.
