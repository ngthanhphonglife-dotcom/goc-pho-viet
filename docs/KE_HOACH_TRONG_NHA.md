# Kế hoạch: vào bên trong các toà nhà (27/12/2026)

Ý của chủ app: làm thủ tục thì phải bước vào trong, gặp người, làm ở quầy; không bấm vào nhà rồi hiện bảng như giờ.

## Cách chơi
Tới cửa → vào trong → thấy phòng và người trực sau quầy → chạm người trực → chọn việc → nộp giấy, đóng dấu → nhận kết quả → ra phố. Mỗi việc tối đa 3 lần chạm. Hết giờ làm việc thì cửa đóng, có bảng giờ mở cửa. Dùng lại cách dựng của quán (CounterPanel): nền, người, quầy là ba lớp.

Bảng "Cơ quan phường" còn là nơi xem giờ mở cửa và giấy còn thiếu, có nút dẫn đường; không làm thủ tục ở đó nữa.

## Từng nơi
| Nơi | Việc bên trong | Có sẵn trong game? |
|---|---|---|
| UBND phường (3 quầy: Một cửa, Thuế, Điện lực) | Đăng ký kinh doanh, giấy vỉa hè, nộp thuế, hợp đồng điện | Có |
| Ngân hàng | Mở tài khoản, gửi, rút tiết kiệm | Có |
| Trạm y tế | Khám sức khoẻ, bài hỏi an toàn thực phẩm | Có |
| Công an phường | Bình chữa cháy, Sổ trật tự | Có |
| Quản lý thị trường | Niêm yết giá, nguồn gốc hàng | Có |
| Nhà trọ Bà Tám | Nghỉ, ăn cơm, sắm đồ phòng | Có |
| Nhà văn hoá | Ủng hộ quỹ khuyến học (chuyển từ Trường), xem hoạt động phố | Một phần |
| Nha khoa | Khám răng định kỳ, cộng sức khoẻ | Mới |

Thuế, Điện lực, Trường chưa có toà nhà trên phố nên gộp như trên.

## Chia đợt
1. Phase 103: khung "vào bên trong" + UBND + Ngân hàng.
2. Phase 104: Y tế, Công an, Quản lý thị trường.
3. Phase 105: Nhà trọ, Nhà văn hoá, Nha khoa.
Để dành: Tạp hoá Cô Ba, Sửa xe Chú Tư. Ra ở bản sau 1.18. Ván đang chơi giữ nguyên giấy tờ, tiền gửi.

## Tranh cần vẽ: 12 tấm
8 phòng (mỗi phòng một tấm riêng để đủ nét), 2 tấm quầy, 2 tấm người. Đợt 1 chỉ cần tấm 1, 2, 9, 11. Đính kèm `mau-phong-cach-trong-nha.jpg`: 8 mặt tiền đánh số, phòng UBND bản nháp, ba nhân vật.

**Chốt 27/12, 20:35:** tấm 1 đã đạt (`tools/art/p103_src/room1_ubnd_v2.png`, 2986x1280). Góc nhìn: đứng trong nhìn ra phố, cửa nằm đúng chỗ như mặt tiền. Chạm cửa là ra phố. Bàn và người trực đặt hai bên cửa, trước cửa sổ. UBND có hai bàn: "Một cửa" bên trái, "Thuế · Điện" bên phải; biển giữa ghi tên phường. Màn dọc lia sang bàn đang chọn.

Sau khi dán prompt gốc ở dưới, dán thêm đoạn chỉnh này (thay quy tắc VIEWPOINT và mô tả phòng 2 đến 8):

```
Image 1 is perfect and approved. From now on image 1 is the master for layout, camera, floor line and style. Forget the earlier VIEWPOINT rule. New rule for images 2 to 8:

We stand inside and look toward the street. The front door IS visible, open, and it sits at the same place as on the front of that building in the reference: middle door outside means middle door inside, left door outside means left door inside. The door has the same type, shape and color as outside. Through the door and windows we see the same street as in image 1.
Desks and people will be added later NEXT TO the door, in front of the wall or window beside it. So keep the wall parts beside the door simple, and keep the floor in front of them empty. Never put furniture in front of the door. Tall furniture only at the far left and far right ends. No people, no desk, no text, all signs blank, wide 21:9, highest resolution.

2. Bank (front 2): wide glass double door with metal frame in the middle, blank long blue sign above it, teal wall panels with white columns beside the door, tall metal-framed glass windows left and right, white ceiling with small round lights. Left end: small steel safe, tall plant in a white pot. Right end: blue waiting sofa, blank blue rate board.
3. Health station (front 3): wide teal-blue folding glass door in the middle, blank white sign above it, cream walls with moss stains in the lower corners, teal-blue band along the top, one window with open teal-blue louvered shutters on each side. Left end: tall medicine shelves, wash basin. Right end: white curtain with an exam bed, height scale.
4. Police post (front 4): low room with red-tile roof rafters, olive-green upper wall and blue lower wall, open blue metal door with bars on the LEFT, wide window with vertical iron bars on the RIGHT, small blank red sign above the door, blank yellow plate between them. Left end: key rack, two red fire extinguishers. Right end: wooden bench, blank notice board, desk fan.
5. Market inspection office (front 5): wide entrance in the middle with the gray roller shutter rolled up, blank green sign above it, lilac walls with brown peeling patches in the lower corners, one tall white-framed window with a gray slatted awning on each side. Left end: shelves with sample goods (jars, coffee bags, boxes). Right end: old weighing scale, stacks of blank green folders.
6. Boarding house (front 6): wide entrance in the middle-left with the cream roller shutter rolled up and the cream awning visible outside, narrow open doorway just right of it, blank yellow sign above, mint-green peeling walls, wooden beams, one window with brown louvered shutters on the right. Left end: mailboxes, key board, plants in terracotta pots. Right end: wooden staircase going up, shoes at its foot.
7. Culture house (front 7): brown wooden double door on the LEFT, window with iron bars and open brown louvered shutters on the RIGHT, blank white sign above, off-white walls with green moss stains, small dark air vent above the door, string lights. Left end: stacked plastic chairs, drum, guitar. Right end: small low stage with a red curtain, bookshelf.
8. Dental clinic (front 8): wide glass double door with white frame in the middle and tall glass panels beside it, blank white sign with a blue-gray border above, clean blue-gray walls, round flat ceiling lights. Left end: small tool cabinet, large-leaf plant in a terracotta pot. Right end: dental chair with a lamp, tooth-shaped wall clock.

Images 9 to 12 stay as described before. Now draw image 2.
```

Prompt gốc:

```
You will draw 12 images for my cozy Vietnamese street game, numbered 1 to 12. Draw them ONE AT A TIME, one image per reply, each at the highest resolution you can. Start with image 1. When I type "next", or a number, draw that one.

THE ATTACHED REFERENCE has three parts. Top: the 8 building fronts on my street, numbered 1 to 8. Middle: an old draft of room 1, use it only as a guide for style, camera and scale, do not copy its layout. Bottom: finished people in my game. Rooms 1 to 8 are the INSIDE of the building with the same number.

VIEWPOINT: the player has just walked in through the front door and looks at the BACK WALL. The front door is behind the viewer. So draw NO front door, NO entrance and NO street. Windows look out on a quiet back garden with trees and an old wall. Soft daylight comes from the viewer's side onto the floor.

MATCH THE BUILDING: study the front with the same number before drawing. Keep the same number of bays, the same window type and window count, the same paint colors in the same places, the same trim, the same peeling patches and stains. Someone who sees the room must know at once which building it is.

STYLE, same as the reference: hand-painted 2D chibi game art, clean dark-brown outlines, soft watercolor texture, warm daylight, crisp sharp lines, not blurry. No text, no letters, no numbers, no logos, no flags, no emblems, no watermark, no 3D, no photo look. Do not copy the signs or the red numbers. All signs and papers stay blank.

IMAGES 1 to 8 are EMPTY ROOMS. Wide 21:9 landscape, straight-on view, same camera, same wall height, same floor line and same scale as the room in the reference. Fill the whole frame. No people. No desk or counter: keep the middle of the wall plain and the floor in front of it empty, because a desk and a person will be added there. Put furniture only near the left and right ends.
1. Ward office (front 1). The front has three equal arched bays with cream columns and the gate in the middle, so the back wall also has exactly three equal arches with cream columns, evenly spaced and symmetrical. The left and right arches each hold one window with open teal-green louvered shutters. The middle arch has no window, only plain cream wall. One blank red sign with a thin gold line hangs high inside each arch, three signs in total, same size. A round clock like the one on the roof hangs above the middle arch. Cream-yellow peeling walls, teal-green wood panels on the lower wall, wooden ceiling beams, ceiling fan, light tiled floor. Left end: filing shelves, a flower pot. Right end: wooden waiting bench, a leafy plant.
2. Bank (front 2). The front is a narrow white part on the left and a wide teal part on the right, so split the back wall the same way: left third white, right two thirds teal panels with white columns. A long plain blue band runs high across the teal part, like the blue sign outside. One wide metal-framed window with several panes, like the upper window outside, placed toward the right, not in the middle. White ceiling with small round lights. Left end: small steel safe door, tall plant in a white pot. Right end: blue waiting sofa, blank blue rate board, plant in a terracotta pot.
3. Health station (front 3). Cream walls with green moss stains low in the corners, a thick teal-blue band along the top, two windows with open teal-blue louvered shutters placed left and right like the upper floor outside. Left end: tall medicine shelves, as seen through the glass outside, and a wash basin. Right end: white curtain with an exam bed, height and weight scale, eye chart with simple shapes, leafy pot in terracotta.
4. Police post (front 4). A low one-storey house: lower ceiling with visible red-tile roof rafters. Olive-green upper wall and blue lower wall, split at the same height as outside. One wide window with vertical iron bars and a plain ledge above it, on the right side like outside. Left end: blue metal cabinet with the same bars as the blue door, key rack. Right end: wooden bench, two red fire extinguishers, small desk fan. A blank yellow notice plate and a blank notice board on the wall.
5. Market inspection office (front 5). Lilac walls with brown peeling patches in the lower corners, gray-purple trim, two tall narrow white-framed windows placed left and right, each with a small gray slatted awning above, like upstairs outside. Left end: shelves with sample goods (jars, coffee bags, boxes). Right end: an old weighing scale, stacks of blank green folders, a small wall air conditioner like outside.
6. Boarding house (front 6). Narrow old tube house. Mint-green peeling walls, dark-red tile and wood ceiling, one brown wooden double door in the back wall leading to an inner corridor, one window with brown louvered shutters on the right like upstairs outside, three small dark air vents high on the wall. Left end: row of mailboxes, key board, two plants in terracotta pots. Right end: wooden staircase going up, shoes at its foot, a small cabinet. A plain cream cloth awning, like the one outside, over the key board.
7. Culture house (front 7). Off-white walls with green moss stains and tan peeling patches in the corners, one window with iron bars and brown louvered shutters on the right like the ground floor outside, a small wall shelf with a little red-tiled canopy, flowers and a vase, like the second floor outside. Left end: stacked plastic chairs, a drum, a guitar, bookshelf. Right end: small low stage with a red curtain. String lights, blank notice board.
8. Dental clinic (front 8). Clean blue-gray walls, white trim. The front is a narrow part on the left with small windows and a wide part on the right with big three-pane windows, so do the same on the back wall: one small window on the left, one wide three-pane window on the right. Round flat ceiling lights. Left end: small tool cabinet, waiting chairs, large-leaf plant in a terracotta pot like at the entrance. Right end: dental chair with a lamp. Tooth-shaped wall clock.

IMAGES 9 and 10 are DESKS. 4:3, plain pure white background, 4 desks in a 2x2 grid with very wide gaps, straight front view, no people, items standing on top at the left and right ends, the middle of each top kept clear. Each desk uses the colors of its building.
9. (a) building 1: dark wooden desk with a teal-green panel, a stamp, folders and a tea set; (b) building 2: white teller counter with teal and blue trim, a banknote counter and a pen on a chain; (c) building 3: cream desk with teal-blue trim, a blood-pressure monitor and a jar of cotton; (d) building 4: wooden duty desk with a blue front, an old telephone and a logbook.
10. (a) building 5: gray and lilac office desk with a small scale and a magnifying glass; (b) building 6: brown wooden table with a mint-green cloth, a key box, a teapot and a notebook; (c) building 7: brown wooden table with a red striped cloth, a donation box and flyers; (d) building 8: white and light-blue reception desk with a tooth model and a small plant.

IMAGES 11 and 12 are PEOPLE. 4:3, plain pure white background, 4 characters in one row with wide gaps, chibi, facing the camera straight on, waist-up, arms visible and resting in front, same head size, face and eye style as the people in the reference, friendly smile.
11. (a) ward officer, woman about 35, white shirt, hair in a bun, holding a folder; (b) bank teller, young woman, white blouse and blue scarf; (c) nurse, woman about 40, white uniform and cap; (d) policeman on duty, about 30, plain green uniform without any badge or emblem.
12. (a) market inspector, man about 45, light-blue shirt, glasses, clipboard; (b) boarding-house landlady, about 60, floral blouse, curly grey hair, key ring; (c) culture-house keeper, cheerful man about 50, beret and brown vest; (d) dentist, man about 35, light-blue scrubs, mask pulled under the chin.

Now draw image 1.
```
