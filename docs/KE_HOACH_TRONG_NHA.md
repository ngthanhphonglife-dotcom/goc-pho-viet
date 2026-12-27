# Kế hoạch: vào bên trong các toà nhà (27/12/2026)

Ý của chủ app: làm thủ tục thì phải bước vào trong, gặp người, làm ở quầy; không bấm vào nhà rồi hiện bảng như giờ.

## Cách chơi
Tới cửa → vào trong → thấy phòng và người trực sau quầy → chạm người trực → chọn việc → nộp giấy, đóng dấu → nhận kết quả → ra phố. Mỗi việc tối đa 3 lần chạm. Hết giờ làm việc thì cửa đóng, có bảng giờ mở cửa. Dùng lại cách dựng của quán (CounterPanel): nền, người, quầy là ba lớp.

Bảng "Cơ quan phường" còn là nơi xem giờ mở cửa và giấy còn thiếu, có nút dẫn đường; không làm thủ tục ở đó nữa.

## Từng nơi
| Nơi | Việc bên trong | Có sẵn trong game? |
|---|---|---|
| UBND phường (một quầy Một cửa, gồm Thuế và Điện lực) | Đăng ký kinh doanh, giấy vỉa hè, nộp thuế, hợp đồng điện | Có |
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
Để dành: Tạp hoá Cô Ba, Sửa xe Chú Tư. **27/12, 22:30: xong cả ba đợt (web 0.106.0 và 0.107.0), vào luôn bản thử 1.18.** Ván đang chơi giữ nguyên giấy tờ, tiền gửi.

## Tranh cần vẽ: 12 tấm
8 phòng (mỗi phòng một tấm riêng để đủ nét), 2 tấm quầy, 2 tấm người. Đợt 1 chỉ cần tấm 1, 2, 9, 11. Đính kèm `mau-mat-tien.jpg`.

**Chốt 27/12, 20:35:** tấm 1 đã đạt (`tools/art/p103_src/room1_ubnd_v2.png`, 2986x1280); 20:42 chủ app muốn vẽ lại cả bộ từ tấm 1, bản này giữ làm dự phòng. Góc nhìn: đứng trong nhìn ra phố, cửa nằm đúng chỗ như mặt tiền. Chạm cửa là ra phố. Bàn và người trực đặt hai bên cửa, trước cửa sổ. UBND có hai bàn: "Một cửa" bên trái, "Thuế · Điện" bên phải; biển giữa ghi tên phường. Màn dọc lia sang bàn đang chọn.

**Soát thực tế 27/12, 20:55:** chủ app muốn phòng vừa khớp mặt tiền vừa giống ngoài đời. Vẽ lại cả bộ; hai tấm UBND (`room1_ubnd_v3.png`) và Ngân hàng (`room2_bank_fix.png`) giữ làm dự phòng.

**Chốt tấm 1, 20:56:** `room1_ubnd_v4.png` (2986x1280): máy lấy số, bảng niêm yết, ghế chờ, bình nước. Ghế chờ nằm dưới cửa sổ phải nên UBND chỉ đặt **một quầy bên trái** làm hết việc (đăng ký, vỉa hè, thuế, điện), đúng kiểu "một cửa"; bên phải là khu chờ, khách khác có thể ngồi. Biển: "Một cửa" (trái), "UBND phường Hiên Nhà" (giữa), "Khu vực chờ" (phải). Các phòng khác cũng chỉ cần một bên cửa trống để đặt quầy.

**Chốt tấm 2, 20:57:** dùng `room2_bank_v2_fix.png` (vách và biển đã chỉnh về màu mặt tiền bằng `tools/art/p103_bank_color2.py`). Quầy giao dịch đặt bên trái cửa, khu chờ bên phải.

**Nhận tranh 27/12, 21:40:** chủ app vẽ lại cả 8 phòng, lưu trong `tools/art/p103_src/`: `room1_ubnd_v5`, `room2_bank_v3`, `room3_yte`, `room4_congan`, `room5_qltt`, `room6_nhatro`, `room7_nhavanhoa`, `room8_nhakhoa`. Bản 0.106.0 dùng `room1_ubnd_v4` và `room2_bank_v2_fix`; **28/12, 03:01 chủ app chọn tranh mới cho cả hai: từ 0.107.1 dùng `room1_ubnd_v5` và `room2_bank_v3_fix`.** Tranh công an có tường xanh ngọc, mặt tiền xanh ô liu: chỉnh màu khi làm phase 104. Quạt trần che một phần biển ở tấm 5 và 6. 21:44 nhận nốt tấm 10 (`desks_b.png`) và 12 (`people_b.png`): đủ 12 tấm.

Prompt gộp, dùng cùng `mau-mat-tien.jpg` (8 mặt tiền và ba nhân vật, không có phòng nào):

```
You will draw 12 images for my cozy Vietnamese street game, numbered 1 to 12. Draw them ONE AT A TIME, one image per reply, each at the highest resolution you can. Start with image 1. When I type "next", or a number, draw that one.

THE ATTACHED REFERENCE has two parts.
Top: the 8 building fronts on my street, numbered 1 to 8.
Bottom: finished people in my game, for the style of images 11 and 12.
Rooms 1 to 8 are the INSIDE of the building with the same number.

TWO GOALS FOR EVERY ROOM, both equally important:
A. SAME BUILDING. Study the front with the same number first. Same wall paint, same door type and color, same window type, same shutters or bars, same trim. Someone who sees the room must know at once which building it is.
B. REAL LIFE. It must look like a real, working place of that kind in Vietnam today, with the real furniture and equipment people see when they go there, in believable sizes and places. Clean and in use, only lightly worn. No fantasy decoration, no hanging plants everywhere, nothing that would not be there in real life.
The 8 rooms must all look different: different walls, door, windows, ceiling, floor and furniture.

VIEW: we stand inside and look toward the street. The front door is visible and open, at the same place as on that front: middle door outside means middle door inside, left door outside means left door inside. Through the door and windows we see the same sunny street in every room: tiled sidewalk, gray road with a white dashed line, an old low wall, green trees and a purple flowering tree.

CAMERA, identical in all rooms: straight-on at eye level, wide 21:9 landscape, fill the whole frame. Ceiling is the top 15 percent, floor is the bottom 15 percent, the door is about half the picture height.

LEAVE SPACE: a service desk with a person will be added later on the left and on the right of the door. So the wall or window directly beside the door stays simple and the floor in front of it stays empty. Nothing in front of the door. All furniture stands at the far left end and the far right end, against the side walls.

STYLE: hand-painted 2D chibi game art like the building fronts, clean dark-brown outlines, soft watercolor texture, warm daylight, crisp sharp lines, not blurry. No people. No text, no letters, no numbers, no logos, no flags, no emblems, no portraits, no watermark, no 3D, no photo look. Signs, screens and posters stay blank or show only simple shapes.

1. Ward office, one-stop public service hall.
Building: cream-yellow walls, three arched bays with cream columns, teal-green double door in the middle arch, one window with teal-green louvered shutters in each side arch, plain red sign with a thin gold line above the door and above each window, round clock above the door.
Real life: white ceiling with two ceiling fans and long tube lights, light polished floor tiles. Left end: queue ticket machine, tall notice board with rows of blank paper sheets behind glass, filing cabinet. Right end: a row of linked metal waiting chairs, water dispenser with a big bottle, small writing table with pens, one potted plant.
2. Bank transaction office.
Building: clean white walls, teal panels and white columns, wide glass double door with gray metal frame in the middle, long plain blue sign above it, tall metal-framed glass windows on both sides.
Real life: modern and spotless, no peeling paint, white ceiling with recessed lights and an air conditioner, security camera in the corner, shiny granite floor. Left end: queue ticket machine, brochure rack with blank leaflets, tall plant in a white pot. Right end: row of blue waiting chairs, wall screen with a blank rate table, fire extinguisher.
3. Ward health station.
Building: cream walls, teal-blue band along the top, wide teal-blue folding glass door in the middle, plain white sign above it, one window with teal-blue louvered shutters on each side.
Real life: lower half of the walls covered with white ceramic tiles, white ceiling with a fan and tube lights, white floor tiles. Left end: glass medicine cabinet with neat boxes and bottles, small vaccine fridge, wash basin with soap and a mirror. Right end: exam bed with a white sheet and a green folding screen, standing scale with height rod, steel trolley with tray and cotton jar, three small waste bins with lids, blank health posters.
4. Ward police duty room.
Building: low one-storey room, olive-green upper wall and blue lower wall, blue metal door with bars on the LEFT, wide window with vertical iron bars on the RIGHT, small plain red sign above the door, plain yellow plate between them.
Real life: white ceiling with one fan and tube light, plain gray floor tiles. Left end: key cabinet on the wall, two red fire extinguishers under a blank safety board, gray steel filing cabinet. Right end: wooden bench for visitors, white board with a blank duty table, water dispenser, two motorbike helmets on a hook.
5. Market inspection office.
Building: lilac walls, gray trim, wide entrance in the middle with a gray roller shutter rolled up, plain green sign above it, one tall white-framed window on each side.
Real life: white ceiling with tube lights and an air conditioner, beige floor tiles. Left end: gray steel shelves with cardboard boxes closed with plain tape, sample jars and coffee bags. Right end: digital table scale and platform scale, steel filing cabinet with blank folders, small tea table with a tea set and two chairs.
6. Boarding house, ground floor.
Building: mint-green walls, wide entrance in the middle with a cream roller shutter rolled up and the cream awning visible outside, plain yellow sign above it, one window with brown louvered shutters on the right.
Real life: a typical cheap rental house entrance, low white ceiling with one fan and a bulb, old patterned cement tiles. Left end: two parked motorbikes side by side against the wall, a row of small electricity meters on the wall, key board, mailboxes. Right end: narrow tiled staircase with a metal handrail going up, shoe rack with sandals, two big water bottles, broom, blank paper with house rules on the wall.
7. Neighborhood culture house.
Building: off-white walls, brown wooden double door on the LEFT, window with iron bars and brown louvered shutters on the RIGHT, plain white sign above, small dark air vent above the door.
Real life: community meeting hall, white ceiling with two fans and tube lights, dark-red floor tiles. Left end: stacks of red plastic chairs, folded ping-pong table, bookcase with books and newspapers, trophy shelf. Right end: low stage with a dark-red curtain, wooden speaker stand with a microphone, big black loudspeaker, a drum, a guitar on a stand, blank bulletin board.
8. Dental clinic.
Building: clean blue-gray walls, white trim, wide white-framed glass double door in the middle with tall glass panels beside it, plain white sign with a blue-gray border above.
Real life: small modern private clinic, spotless, white ceiling with recessed lights and an air conditioner, glossy white floor. Left end: light-blue waiting sofa, slipper rack, water dispenser, large-leaf plant in a terracotta pot. Right end: behind a half-height frosted glass partition a dental chair with its lamp and instrument tray, white tool cabinet, sink, poster with a simple tooth drawing.

IMAGES 9 and 10 are DESKS. 4:3, plain pure white background, 4 desks in a 2x2 grid with very wide gaps, straight front view, no people, no glass screen in front, things standing only at the left and right ends of the top, the middle of each top kept clear. Real office furniture, in the colors of its building.
9. (a) building 1: long light-wood service counter with a teal-green front panel, computer monitor seen from behind, stamp rack, tray of folders; (b) building 2: white and teal bank counter with a blue stripe, monitor from behind, banknote counting machine, pen on a chain; (c) building 3: white metal desk with a teal-blue edge, blood-pressure monitor, stethoscope, thermometer jar, blank record books; (d) building 4: wooden duty desk with a blue front panel, desk telephone, thick logbook, desk lamp.
10. (a) building 5: gray office desk with a lilac panel, monitor from behind, small digital scale, magnifying glass, folders; (b) building 6: old brown wooden table with a glass top, teapot and cups, thick notebook, bunch of room keys; (c) building 7: long table with a dark-red tablecloth, wooden donation box, blank leaflets, thermos and cups; (d) building 8: white and light-blue reception desk, monitor from behind, tooth model, hand-gel bottle.

IMAGES 11 and 12 are PEOPLE. 4:3, plain pure white background, 4 characters in one row with wide gaps, chibi, facing the camera straight on, waist-up, arms visible and resting in front, same head size, face and eye style as the people in the reference, friendly smile, real work clothes.
11. (a) ward officer, woman about 35, white shirt, hair in a bun, blank name card on a lanyard; (b) bank teller, young woman, white blouse, teal and blue neck scarf, blank name tag; (c) nurse, woman about 40, white medical blouse with teal-blue collar, stethoscope, hair tied back; (d) policeman on duty, about 30, plain dark-green uniform shirt without any badge or emblem.
12. (a) market inspector, man about 45, light-blue uniform shirt, glasses, clipboard; (b) boarding-house landlady, about 60, floral pajama-style blouse, curly grey hair, key ring; (c) culture-house keeper, cheerful man about 55, short-sleeved checked shirt, reading glasses hanging on a cord; (d) dentist, man about 35, light-blue scrubs, mask pulled under the chin.

Now draw image 1.
```
