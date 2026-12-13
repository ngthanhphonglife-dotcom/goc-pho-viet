# Phase 86: prompt vẽ lại phố 2D nhìn ngang bằng ảnh chibi AI (Gemini, tiếng Anh)

Mục tiêu: phố "Ra phố" vẫn là phố 2D nhìn ngang (nhà thành một dải ở trên, vỉa hè ở giữa, đường nhựa ở dưới), nhưng mọi thứ vẽ lại cùng nét chibi như quán bên trong. Bố cục giữ đúng phố cũ (xem `docs/art/street_panorama.png`).

Cách gửi: dán **STYLE** vào đầu mỗi prompt, mỗi bảng một lần gửi, ảnh 16:9, nền trắng tinh, các món cách xa nhau. Giữ cùng một cuộc trò chuyện để các bảng đồng bộ, và đính kèm một ảnh quán trong nhà (hoặc bảng nhân vật chibi đã có) làm mẫu nét.

## STYLE (dán đầu mọi prompt)
```
Cozy hand-painted chibi cartoon game art for a 2D SIDE-VIEW street scene (flat front elevation, no perspective, no isometric). Clean dark-brown outlines (#4b2e2e), soft flat shading with a subtle watercolor texture, warm sunny colors, slightly weathered and lived-in Vietnamese street. Cute rounded chibi proportions, chunky simple shapes. Pure white background (#FFFFFF), every object separated by wide white margins, no ground shadows, no grid lines, no labels, no text except signs painted on the objects themselves. Same style as the attached reference.
```

## A. Nhà mặt phố (nhìn thẳng từ phía trước, đáy các nhà cùng một đường thẳng)
```
[STYLE] A sheet of Vietnamese street buildings seen straight from the front, all bottoms on the same baseline, 3 rows x 4: row 1 = four narrow tube houses (3 to 4 storeys, pastel facades, balconies with plants, air-conditioner units, tangled wires on top), row 2 = four more tube houses in different colors and heights (one with a rolled-down shutter and a red "CHO THUE" sign), row 3 = a yellow two-storey ward People's Committee office with a red flag, a small green clinic with a green cross, a small blue police post, a wide market building with a red tiled roof and fruit stalls in front.
```
Các căn cần có biển riêng (vẽ trên chính ảnh): **SỬA XE Chú Tư** (có lốp xe chất cạnh cửa), **TẠP HOÁ Cô Ba** (kệ bánh kẹo, nước), **NGÂN HÀNG HIỀN NHÀ**, **Ủy ban nhân dân phường**, **TRẠM Y TẾ**, **CÔNG AN PHƯỜNG**, **CHỢ HIỀN NHÀ**, **Đội quản lý thị trường**, **MẶT BẰNG CHO THUÊ**. Mỗi căn một ảnh riêng nếu bảng quá đông.

## A2. Thêm 6 nhà ống (cho phố đỡ lặp)
Gửi trong cùng cuộc trò chuyện với bảng A (đính kèm bảng A để giữ nét). Chỉ cần 6 căn, 2 hàng x 3.
```
[STYLE] Using the attached street-buildings sheet as the exact style reference, draw a NEW sheet of 6 different Vietnamese narrow tube houses seen straight from the front, 2 rows x 3, all bottoms on the same baseline, each house clearly separated by wide white margins, NO wires or cables connecting the houses to each other. Each house 3 to 4 storeys and a different shape and color from the first sheet (avoid mint green, yellow, pink, blue and purple walls already used): (1) cream-white house with a brown wooden door, a small altar shelf and potted flowers on the balcony, (2) terracotta-orange house with a tiled roof and a bakery-style striped awning, (3) pale teal house with a rooftop terrace, a water tank and a clothes line, (4) brick-red house with white window frames and a roll-up shutter, (5) light grey-blue modern house with a glass front and a tall plant, (6) warm beige two-storey house with a small tiled roof, a Vietnamese flag and a hanging sign board. Keep the same chibi proportions, outline, watercolor texture, weathered stains, air-conditioners and balcony railings. Leave every shop sign board blank (plain rectangle) so text can be added later.
```

## B. Đồ vỉa hè và biển báo
```
[STYLE] A sheet of 24 small chibi street props in side view: electric pole with wires, street sign "DUONG HIEN NHA", bus stop sign with a blue bus icon, direction sign "BO SONG 200 m", red-white striped barrier pole, green trash bin "GIU PHO SACH DEP", wooden park bench, striped red-and-white parasol, blue and red plastic stools and a small low table, chalkboard menu stand "CA PHE 25K / TRA TAC 20K / BANH MI 30K", bulletin board with notes, potted plants (3 kinds), street lamp (single and double), red scooter, blue scooter, parked bicycle with basket, an orange tabby cat sitting, a corgi dog sitting, rolled tyres stack, coffee cart (wooden, striped awning).
```

## C. Mặt đất (lặp ngang được)
```
[STYLE] Three seamless horizontally-tileable strips, each 1600 x 200 px, side view, flat: (1) sidewalk paving with brown rectangular tiles and a darker curb edge on the bottom, (2) grey asphalt road with a dashed white centre line and a little wear, (3) the same asphalt with a white zebra crossing (wide, 6 stripes). Strips must tile left-right with no visible seam.
```

## D. Xe chạy (nhìn ngang, MỖI XE ĐÚNG MỘT HƯỚNG, quay sang phải; game tự lật cho hướng ngược lại)
```
[STYLE] A sheet of 9 vehicles in pure side view, all facing RIGHT, wheels on the same baseline, 3 rows x 3, WITH a visible chibi driver (and rider) in each: red motorbike with a rider, delivery rider with a green box, motorbike taxi (xe om) with rider and a passenger, green-and-white taxi with a driver visible through the window, blue-and-white city bus with a driver, white ambulance with a red cross and blue light, police car (green) with blue-red light, traffic police motorbike (cream-colored) with a rider in a white helmet, a cyclo or bicycle with a rider.
```
Muốn bánh quay thật: gửi thêm bảng **K2** ở `PHASE_83_PROMPTS.md` cho từng xe (4 khung bánh xoay).

## E. Cây, công viên, bờ sông (nền xa)
```
[STYLE] A sheet of background scenery in side view: 4 big green trees with purple blossoms, 3 round park trees, a green park entrance arch with the sign "CONG VIEN HIEN NHA", a stone fountain with water, a low white balustrade (river embankment) segment that tiles horizontally, a river strip with two small boats (one red, one blue), distant green hills, a pale blue sky strip with soft clouds (tileable horizontally).
```

## F. Người đi bộ (nhìn ngang, đi sang phải 6 khung; game lật cho hướng ngược lại)
```
[STYLE] Reference: the attached chibi character sheet of this exact character (same face, clothes, colors, proportions, outline). Draw ONE walk cycle in pure side view facing RIGHT, 6 frames in a row, same size, feet on the same baseline, wide white gaps. Characters, one sheet each: Chu Tu (mechanic), Co Ba (shopkeeper), doctor, ward police officer, market inspector, traffic police officer, fruit vendor Di Chin, office worker, student, shipper, granny, mother with child, boy, construction worker.
```
Các nhân vật đã có bảng đi từ trước và từ sau (phố nhìn chéo): đính kèm bảng đó để giữ mặt và áo.

## Thứ tự nên vẽ
A (nhà) và C (mặt đất) trước vì chiếm cả màn hình, rồi B, D, E, cuối cùng F. Khi có A + C là ghép được phố mới chạy thử; B, D, E, F thay dần.

## Sau khi có hình
Gửi ảnh; tôi cắt từng món (`tools/art/` có sẵn công cụ cắt bảng), ghép vào phố 2D, giữ nguyên chỗ đứng của các điểm tương tác cũ (Chú Tư, Cô Ba, UBND, trạm y tế, công an, ngân hàng, chợ, công viên, bờ sông).
