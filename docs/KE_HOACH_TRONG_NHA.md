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
8 phòng (mỗi phòng một tấm riêng để đủ nét), 2 tấm quầy, 2 tấm người. Đợt 1 chỉ cần tấm 1, 2, 9, 11. Đính kèm `mau-mat-tien.jpg`.

**Chốt 27/12, 20:35:** tấm 1 đã đạt (`tools/art/p103_src/room1_ubnd_v2.png`, 2986x1280); 20:42 chủ app muốn vẽ lại cả bộ từ tấm 1, bản này giữ làm dự phòng. Góc nhìn: đứng trong nhìn ra phố, cửa nằm đúng chỗ như mặt tiền. Chạm cửa là ra phố. Bàn và người trực đặt hai bên cửa, trước cửa sổ. UBND có hai bàn: "Một cửa" bên trái, "Thuế · Điện" bên phải; biển giữa ghi tên phường. Màn dọc lia sang bàn đang chọn.

Prompt gộp, dùng cùng `mau-mat-tien.jpg` (8 mặt tiền và ba nhân vật; chủ app yêu cầu không đưa phòng UBND vào ảnh mẫu vì mỗi nhà một mặt tiền khác nhau):

```
You will draw 12 images for my cozy Vietnamese street game, numbered 1 to 12. Draw them ONE AT A TIME, one image per reply, each at the highest resolution you can. Start with image 1. When I type "next", or a number, draw that one.

THE ATTACHED REFERENCE has two parts.
Top: the 8 building fronts on my street, numbered 1 to 8.
Bottom: finished people in my game, for the style of images 11 and 12.
Rooms 1 to 8 are the INSIDE of the building with the same number. Build each room only from its own front. The 8 buildings are all different, so the rooms must all look different too: different wall colors, different door, different windows, different ceiling and floor. Do not reuse the layout or the furniture of one room in another.

VIEW: we stand inside and look toward the street. The front door is visible and open, and it sits at the same place as on the front of that building: middle door outside means middle door inside, left door outside means left door inside. The door has the same type, shape and color as outside. Through the door and windows we see the same sunny street in every room: tiled sidewalk, gray road with a white dashed line, an old low wall, green trees and a purple flowering tree.

CAMERA, identical in all rooms so they fit the same game screen: straight-on view at eye level, the wall with the door fills the picture, ceiling is the top 15 percent, floor is the bottom 15 percent, the door is about half the picture height.

MATCH THE BUILDING: study the front with the same number before drawing. Same wall paint in the same places, same window type, same shutters or bars, same trim, same peeling patches and stains. Someone who sees the room must know at once which building it is.

LEAVE SPACE: desks and people will be added later NEXT TO the door, in front of the wall or window beside it. Keep the wall parts beside the door simple and the floor in front of them empty. Never put furniture in front of the door. Tall furniture only at the far left and far right ends.

STYLE, same as the building fronts in the reference: hand-painted 2D chibi game art, clean dark-brown outlines, soft watercolor texture, warm daylight, crisp sharp lines, not blurry. No text, no letters, no numbers, no logos, no flags, no emblems, no watermark, no 3D, no photo look. Do not copy the words on the signs or the red numbers. All signs and papers stay blank.

IMAGES 1 to 8 are EMPTY ROOMS: wide 21:9 landscape, straight-on, fill the whole frame, no people, no desk or counter.
1. Ward office (front 1): three arched bays with cream columns like the front, wide open teal-green double door in the middle arch, one window with open teal-green louvered shutters in the left arch and one in the right arch, one blank red sign with a thin gold line above the door and one above each window, round clock like the one on the roof high above the door, cream-yellow peeling walls, teal-green wood panels on the lower wall, wooden ceiling beams with one fan, light cream floor tiles. Left end: filing shelves with folders. Right end: wooden waiting bench, pot of pink flowers like the balcony outside.
2. Bank (front 2): wide glass double door with metal frame in the middle, blank long blue sign above it, teal wall panels with white columns beside the door, tall metal-framed glass windows left and right, white ceiling with small round lights, shiny light-gray floor tiles. Left end: small steel safe, tall plant in a white pot. Right end: blue waiting sofa, blank blue rate board.
3. Health station (front 3): wide teal-blue folding glass door in the middle, blank white sign above it, cream walls with moss stains in the lower corners, teal-blue band along the top, one window with open teal-blue louvered shutters on each side, plain white ceiling with one fan, white and mint checkered floor. Left end: tall medicine shelves, wash basin. Right end: white curtain with an exam bed, height scale.
4. Police post (front 4): low room with red-tile roof rafters, olive-green upper wall and blue lower wall, open blue metal door with bars on the LEFT, wide window with vertical iron bars on the RIGHT, small blank red sign above the door, blank yellow plate between them, worn gray cement floor. Left end: key rack, two red fire extinguishers. Right end: wooden bench, blank notice board, desk fan.
5. Market inspection office (front 5): wide entrance in the middle with the gray roller shutter rolled up, blank green sign above it, lilac walls with brown peeling patches in the lower corners, one tall white-framed window with a gray slatted awning on each side, plain gray ceiling with a long tube light, beige floor tiles. Left end: shelves with sample goods (jars, coffee bags, boxes). Right end: old weighing scale, stacks of blank green folders.
6. Boarding house (front 6): wide entrance in the middle-left with the cream roller shutter rolled up and the cream awning visible outside, narrow open doorway just right of it, blank yellow sign above, mint-green peeling walls, dark wooden beams, old patterned cement floor tiles, one window with brown louvered shutters on the right. Left end: mailboxes, key board, plants in terracotta pots. Right end: wooden staircase going up, shoes at its foot.
7. Culture house (front 7): brown wooden double door on the LEFT, window with iron bars and open brown louvered shutters on the RIGHT, blank white sign above, off-white walls with green moss stains, small dark air vent above the door, string lights, dark-red floor tiles. Left end: stacked plastic chairs, drum, guitar. Right end: small low stage with a red curtain, bookshelf.
8. Dental clinic (front 8): wide glass double door with white frame in the middle and tall glass panels beside it, blank white sign with a blue-gray border above, clean blue-gray walls, white ceiling with round flat lights, glossy white floor. Left end: small tool cabinet, large-leaf plant in a terracotta pot. Right end: dental chair with a lamp, tooth-shaped wall clock.

IMAGES 9 and 10 are DESKS. 4:3, plain pure white background, 4 desks in a 2x2 grid with very wide gaps, straight front view, no people, items standing on top at the left and right ends, the middle of each top kept clear. Each desk uses the colors of its building.
9. (a) building 1: dark wooden desk with a teal-green panel, a stamp, folders and a tea set; (b) building 2: white teller counter with teal and blue trim, a banknote counter and a pen on a chain; (c) building 3: cream desk with teal-blue trim, a blood-pressure monitor and a jar of cotton; (d) building 4: wooden duty desk with a blue front, an old telephone and a logbook.
10. (a) building 5: gray and lilac office desk with a small scale and a magnifying glass; (b) building 6: brown wooden table with a mint-green cloth, a key box, a teapot and a notebook; (c) building 7: brown wooden table with a red striped cloth, a donation box and flyers; (d) building 8: white and light-blue reception desk with a tooth model and a small plant.

IMAGES 11 and 12 are PEOPLE. 4:3, plain pure white background, 4 characters in one row with wide gaps, chibi, facing the camera straight on, waist-up, arms visible and resting in front, same head size, face and eye style as the people in the reference, friendly smile.
11. (a) ward officer, woman about 35, white shirt, hair in a bun, holding a folder; (b) bank teller, young woman, white blouse and blue scarf; (c) nurse, woman about 40, white uniform and cap; (d) policeman on duty, about 30, plain green uniform without any badge or emblem.
12. (a) market inspector, man about 45, light-blue shirt, glasses, clipboard; (b) boarding-house landlady, about 60, floral blouse, curly grey hair, key ring; (c) culture-house keeper, cheerful man about 50, beret and brown vest; (d) dentist, man about 35, light-blue scrubs, mask pulled under the chin.

Now draw image 1.
```
