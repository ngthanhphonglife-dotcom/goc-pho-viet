# Phase 75: prompt vẽ phố nhìn chéo (Gemini, tiếng Anh)

Dán **STYLE** vào đầu mỗi prompt, rồi dán prompt của bảng. Mỗi bảng một lần gửi, ảnh 16:9. Nhớ giữ nhân vật / phong cách cùng một cuộc trò chuyện để các bảng đồng bộ.

## STYLE (dán đầu mọi prompt)
```
Cozy hand-painted cartoon game art for an isometric (2:1 dimetric, about 26.5 degrees) city-builder. Clean dark-brown outlines (#4b2e2e), soft flat shading with a subtle watercolor texture, warm sunny colors, a little weathered and lived-in, Vietnamese urban street. Pure white background (#FFFFFF), every object separated by wide white margins, no shadows on the ground, no grid lines, no labels, no captions. Leave every shop signboard BLANK (plain colored panel, no text, no logos). Camera orientation: the street runs from lower-left to upper-right of the image; every building's main facade faces the lower-right, its visible left wall faces the lower-left and is a plain side wall, the roof is visible from above. All objects in one sheet use the same scale.
```

## A1. Nhà ống (6 căn)
```
[STYLE] A sheet of 6 Vietnamese narrow tube houses (nha ong), 3 rows x 2: two 3-storey, two 4-storey, two 2-storey with a shop on the ground floor. Pastel facades (mint, salmon, butter yellow, light blue, lilac, cream), balconies with iron railings and potted plants, air-conditioner units, tangled power wires hanging at the top, tiled roof or flat roof with a water tank. Ground floor with rolled shutter or glass door, blank signboard above it. Each building about 3 tiles wide along the street.
```

## A2. Công trình công cộng (4)
```
[STYLE] A sheet of 4 Vietnamese public buildings, 2 x 2: (1) ward People's Committee office, two storeys, yellow facade, red tile roof, flagpole with a red flag with a yellow star; (2) small health station with a green cross sign and a ramp; (3) small police post, two storeys, cream and olive green; (4) bank branch, modern glass front, small ATM booth beside it. All signboards blank.
```

## A3. Cửa hàng và chợ (4)
```
[STYLE] A sheet of 4 street shops, 2 x 2: (1) motorbike repair shop, open front, stacked tires, tools on the wall; (2) corner grocery shop with shelves of snacks, drinks and a hanging striped awning; (3) a vacant shophouse with a rolled-down shutter and a blank "for rent" board; (4) a covered market hall with a big arched entrance, a red tile roof and fruit and vegetable crates in front. All signboards blank.
```

## B. Ô nền (mỗi ô hình thoi 2:1, mặt phẳng, không có độ dày)
```
[STYLE] A sheet of ground tiles, each a flat diamond (rhombus) with width:height exactly 2:1, top view only, 4 rows x 4, seamless inside, 16 tiles: sidewalk paving bricks (3 variants), sidewalk tile with a raised curb along its lower-right edge, asphalt road (2 variants), asphalt with a white dashed center line running lower-left to upper-right, zebra crossing running across the road, road with a manhole, grass (2 variants), grass with small flowers, plaza paving with a pattern, concrete riverbank edge, plain water with soft ripples.
```

## C. Đồ đường phố (20)
```
[STYLE] A sheet of 20 street props, 4 rows x 5: concrete utility pole with a few wires, street lamp, bus stop sign, green public trash bin, wooden park bench, hoa sua (milkwood) tree with white flowers, flame tree (phuong) with red flowers, big banyan-like tree, banana plants, potted plants (3 sizes), street food cart with striped awning, blue plastic table, red plastic stool, parked motorbike (facing lower-right), parked bicycle, blank street sign on a pole, mailbox, small cat sitting, wooden fence segment (bamboo).
```

## D. Xe chạy (mỗi xe 4 hướng)
```
[STYLE] A sheet of vehicles, each shown in 4 directions in one row (facing lower-right, facing upper-left, facing lower-left, facing upper-right), 5 rows: motorbike with a rider (helmet, casual clothes), delivery motorbike with a green jacket rider and a box, bicycle with rider, small car (taxi, white and green), city bus (blue and white, blank destination board). Same scale across the sheet.
```

## E. Người đi đường (mỗi người đi từ trước 6 khung và đi từ sau 6 khung)
Làm cho từng nhân vật một bảng như bảng nhân viên trước đây, gửi ảnh mẫu bảng cũ kèm theo để giữ phong cách.
```
[STYLE] Reference: match the character proportions and outline style of the attached sheet. One character per sheet, 2 rows x 6 frames: row 1 = walking cycle seen from the FRONT (lower-right facing), row 2 = the same walking cycle seen from the BACK. Characters (one sheet each): (1) old woman in a conical hat carrying baskets on a shoulder pole, (2) schoolboy with backpack, (3) office worker with a tote bag, (4) street vendor pushing a small cart, (5) construction worker with a hard hat, (6) mother carrying a child.
```

## F. Công viên và bờ sông (10)
```
[STYLE] A sheet of 10 park and riverside objects: green garden arch gate (blank sign), small round fountain, riverside railing segment (white concrete balusters), wooden pier, small blue fishing boat, bigger boat with a roof, reeds and lily pads, public notice board (blank), park lamp, stone steps down to the water.
```

## Sau khi có hình
Gửi lại bảng nào xong thì tôi cắt và ghép: ô nền và nhà trước (dựng phố), rồi đồ đường phố, xe, người đi đường, cuối cùng công viên và bờ sông.
