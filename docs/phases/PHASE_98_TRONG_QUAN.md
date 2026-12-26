# Phase 98: bán trong quán, đứng sau quầy (kế hoạch, 26/12/2026)

Chủ app: "Khi nào vào quán thì bán bên trong còn khi nào ra phố thì bán trên xe", "Bên trong quán sẽ làm lại tất cả xóa cái cũ đi", rồi gửi ảnh game Coffee Rush: "Khi vào quán thì làm kiểu này nè mà phải đồng bộ phong cách chibi ngoài phố".
Học cách chơi (đứng sau quầy, ba khách, ba mâm), không chép tranh, bố cục hay tên của game đó. Món, đồ nghề, khách, nét vẽ là của Góc Phố Việt.
Không dùng lại mã, tranh, bố cục phòng cũ (phase 65–86) và bản nháp "phòng vuông" chiều 26/12. Prompt cũ `claude/gemini-trong-quan-v2.md` hết hiệu lực.
Bản 1.17 giữ nguyên để gửi duyệt; phần này vào bản 1.18.

## Màn hình (ảnh mẫu: `docs/art/trong_quan/trong_quan_that.png`)

Từ trên xuống: thanh thông tin (ngày giờ, tiền, uy tín, "Ra phố", cài đặt) → ba khách nhìn thẳng, mỗi người một phiếu (món, giá, thanh chờ) → mặt quầy bày đồ nghề → ba mâm tráng men, mỗi mâm một ly đang pha và các bước còn lại.
- Màn ngang: đồ nghề một hàng. Màn dọc: đồ nghề hai hàng, mâm cao hơn. Không có cần điều khiển và thanh menu dưới.
- Cảnh ngoài cửa sổ là **bên kia đường** (vỉa hè, ghế gỗ, chậu cây, bằng lăng, đèn đường, trời), không phải tạp hoá Cô Ba hay tiệm Chú Tư: các nhà đó cùng dãy với quán (chủ app nhắc 26/12). Ki-ốt Phố Mới Coffee, xe hoa chị Hồng nằm bên kia đường nên sau này có thể vẽ thêm khi đã mở.
- Mỗi tranh nền dùng cho cả hai chiều: màn ngang lấy dải dưới của tranh, màn dọc lấy phần giữa.

## Cách chơi

- Chạm "Quán của bạn" trên phố → "Vào quán"; nút "Ra phố" để về. Vào quán thì xe nghỉ, ra phố thì quán nghỉ. Còn khách đang chờ thì phục vụ xong mới đổi chỗ.
- Khách tới → phiếu và mâm hiện ra. Chạm đồ nghề, nguyên liệu vào mâm đang chọn (viền vàng); chạm mâm khác để đổi. Bước kế tiếp viền vàng, xong có dấu ✓. Phin nhỏ giọt và máy pha chạy riêng nên làm được nhiều ly cùng lúc. Đủ bước thì chạm mâm để đưa khách.
- Bước pha rút từ công thức đang có (`src/data/items.ts`), mỗi món 2–5 lần chạm; giá, nguyên liệu, uy tín, khách quen, người phụ, tủ bánh giữ như ngoài xe. Màn pha chi tiết từng thao tác vẫn dùng ngoài xe.
- Đề xuất để có lý do chọn: trong quán mưa không mất khách, bán nhanh, cùng lúc ba khách; ngoài phố gặp hàng xóm, làm nhiệm vụ, lễ hội.
- Mở bản lưu luôn đứng ngoài phố.

## Tranh đã có, dùng lại

Ly, phin, máy pha, ấm, ấm trà, bình lắc, đá, máy dập nắp, các nguyên liệu, tủ bánh, thành phẩm các món (`public/art/items`); ly đang pha vẽ theo từng lớp (`src/screens/cup.ts`); 11 khách nhìn thẳng (Mai, Hoàng, chị Hạnh, Ông Bảy, Lan, Minh, Nam, Chú Tư, Cô Ba, hai khách du lịch).

## Tranh cần vẽ (một prompt gộp, 5 ảnh)

Đính kèm: `1_net_ve_pho.png` (nét), `2_bo_cuc_quay.png` (bố cục), `3_khach_can_ve.png` (16 khách đang nhìn nghiêng), `4_ben_kia_duong.jpg` (cảnh ngoài cửa), đều ở `docs/art/trong_quan/`.
Khách theo số: 1 kh_vp1, 2 kh_vp2, 3 kh_hs1, 4 kh_hs2, 5 kh_ship1, 6 kh_ship2, 7 kh_dl2, 8 cosau, 9 anhphong, 10 cn1, 11 cn2, 12 sv1, 13 sv2, 14 xeom, 15 dongnat, 16 doanhnhan.

```
You are drawing art for my cozy Vietnamese coffee mobile game. I need 5 separate images. Draw IMAGE 1 now. Each time I write "next", draw the following image, always in the same style.

I attach 4 references:
- Reference 1: the game's street and the outside of the shop. Copy this art style exactly: hand-painted chibi cartoon, dark brown outlines of the same thickness, soft watercolor shading, warm daylight, slightly worn old Vietnamese houses.
- Reference 2: a rough mock-up of the new screen (player standing behind the counter). Use it for composition and object design. Its wall, window and counter are only placeholders: paint them properly.
- Reference 3: 16 customers of the game seen from the side, numbered.
- Reference 4: what is outside the shop when looking OUT from the inside, across the road.

Rules for every image: highest resolution, horizontal 16:9, no text, no letters, no numbers, no logo, no watermark, not a 3D render, not photorealistic.

IMAGE 1, shop interior background. What the owner sees when looking from behind the counter toward the customers, straight-on, no strong perspective. NO counter, NO people, NO machines in this picture.
- Ochre-yellow lime plaster wall with a few peeling patches, dark wood wainscot along the bottom fifth.
- In the center, one large wooden window with open green shutters; its sill sits just above the wainscot and its top is at about two thirds of the picture height. Through it we look OUT at the opposite side of the road, exactly as in Reference 4: near paved sidewalk with a parked red motorbike and a bicycle, the grey road, then the far sidewalk with wooden benches, plant pots, purple flowering trees, a street lamp, a low park wall, soft green treetops and blue sky. The shops and houses of Reference 1 stand in the same row as this shop, so they must NOT be visible: no houses, no shop fronts, no signs outside. The edge of our red-and-white striped awning hangs at the top of the window.
- At the far left, the shop's wooden glass door standing open to the same view of Reference 4.
- On the right, two wooden shelves with coffee jars, tea tins, cups and small plants, and a green chalkboard with coffee-cup drawings only.
- At the top, dark ceiling beams, three warm rattan lamps, hanging plants, one red paper lantern.
- A small round table with two plastic stools in the soft background near the door.
- Keep the area around and just below the window calm, because three customers will stand there.

IMAGE 2, counter surfaces. The whole picture is filled edge to edge by three flat horizontal bands, straight front view, each band continuing evenly from left edge to right edge, no objects on them:
- top 45%: cream terrazzo stone counter top, light and clean, very soft pattern;
- next 8%: rounded polished wooden counter edge;
- bottom 47%: front of the counter below the edge, warm brown wooden boards with one narrow row of old Vietnamese cement tiles in cream, muted teal and terracotta along the top.

IMAGE 3, equipment sheet on a pure white background #FFFFFF. 10 separate objects in 2 rows of 5, wide white gaps, nothing touching, no ground shadows, straight front view slightly from above:
Row 1: (1) two-group espresso machine in brushed steel and cream enamel with an empty drip tray and no cups; (2) wooden stand with three empty round slots for Vietnamese phin filters; (3) wooden rack with stacks of clear plastic cups, lids and straws; (4) insulated steel ice box, lid open, full of ice cubes with a scoop; (5) glass cake cabinet with Vietnamese banh mi, sponge cakes and flan.
Row 2: (6) small gas stove with an old aluminium kettle; (7) wide rectangular white enamel tray with a blue rim, empty, seen from above at a gentle angle; (8) the same enamel tray in a square version, empty; (9) small wooden box with three bottles of syrup with pumps, blank labels; (10) small steel pedal bin.

IMAGE 4, customers 1 to 8 of Reference 3, redrawn facing the viewer. Pure white background #FFFFFF, 2 rows of 4, wide white gaps, nothing touching. Each one: waist up, looking straight at us, friendly closed-mouth smile, arms relaxed at the sides, same head size, same height, cut off flat at the waist. Keep each person's hair, hat or helmet, clothes, colors, age and gender exactly as in Reference 3. Number 2 gets slightly different hair and a light blue shirt so that he does not look like number 1. Number 8 does not carry the shoulder pole.

IMAGE 5, customers 9 to 16 of Reference 3, with exactly the same rules, size and framing as image 4, plus these details:
- number 11 is a young woman, clean plain blue safety helmet, hair tied back;
- numbers 12 and 13 are university students, older than the schoolchildren 3 and 4, same clothes colors but a different hairstyle;
- number 16 is a businessman around forty, side-parted hair, navy suit jacket over the white shirt.
```

### Đã nhận 26/12 18:37 (5 ảnh, nguồn ở `tools/art/trong_quan/src/`)

- Nền quán, mặt quầy, đồ nghề: đẹp, đúng hướng nhìn. Bản gửi chỉ 1344 x 756, **cần bản cỡ đầy đủ (2688 x 1512)** rồi thay cùng tên. Dấu sao của Gemini nằm ngoài phần được cắt dùng.
- Khách (2 ảnh, đủ cỡ): Gemini vẽ 16 người mới, không theo 16 người trong ảnh số 3. Nét hợp với khách cũ nên dùng làm **khách ghé quán**: 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16. Chưa dùng: 1 (mũ vẽ lẫn mặt trước với mặt sau), 5 và 6 (áo cài khuy kiểu Trung Hoa, không hợp phố Việt).
- Còn thiếu 8 khách quen nhìn thẳng cho khớp người ngoài phố: ảnh `docs/art/trong_quan/5_khach_quen.png` (1 kh_vp1 anh Duy, 2 kh_ship1 anh Tài, 3 kh_ship2, 4 kh_dl2 ông Tám, 5 cosau, 6 anhphong, 7 cn1 anh Lực, 8 xeom). Bé Bin dùng khách 3, bé Vy dùng khách 4, chị Thu dùng khách 11. Chưa có tranh thì khách quen đó chỉ ghé xe ngoài phố.
- Dựng ảnh mẫu: `cat.py` (cắt nền) → `lo.py` (vá lỗ trắng) → `gen.py` → `shot.mjs`.

```
Redraw the 8 people in the attached picture so that they face the viewer. Each number shows the SAME person twice: a close-up of the head and the full figure. Keep each person exactly recognizable: same hair, hat or helmet with the same color, same glasses, same face age, same clothes and colors as in the attached picture. Do not invent new people.

One image, horizontal 16:9, highest resolution, pure white background #FFFFFF, 2 rows of 4 in the same order, wide white gaps, nothing touching. Each person: waist up, looking straight at us, friendly closed-mouth smile, arms relaxed at the sides, same head size, cut off flat at the waist. Same style as the attached picture: hand-painted chibi cartoon, dark brown outlines, soft watercolor shading.

1: office worker, side-parted dark hair, glasses, white shirt, dark green tie. 2: delivery man, ORANGE open-face helmet with a white stripe and black visor, orange jacket. 3: delivery man, BLUE open-face helmet with a white stripe and black visor, blue jacket. 4: man around sixty, grey hair, black baseball cap, grey-green work shirt. 5: Vietnamese market woman around sixty, conical leaf hat, cream blouse with small orange flowers, no shoulder pole. 6: young photographer, messy black hair, white T-shirt, grey vest, backpack straps, camera around the neck. 7: construction worker, YELLOW hard hat, blue shirt, orange safety vest. 8: motorbike-taxi driver around fifty, GREEN open-face helmet, stubble, white T-shirt, grey vest.

No text, no numbers, no logo, no watermark, not a 3D render.
```

Bản chiều, đêm, mưa: chỉnh màu từ tranh ngày trước, thiếu mới xin vẽ thêm. Noel và Tết dùng lại đồ treo ngoài phố trước.

## Các bước (bước 1, 2 xong 26/12, xem `PHASE_98_REPORT.md`)

1. Nhận 5 ảnh, cắt nền, thay vào ảnh mẫu, gửi chủ app duyệt lại phần nhìn.
2. Dựng màn sau quầy (dọc, ngang, iPad), vào / ra quán, ba khách, ba mâm, bán được các món nước.
3. Bánh, khách quen, khách đặc biệt, người phụ, đêm nhạc, tiệc sinh nhật.
4. Sáng tối, mưa, Noel, Tết, tiếng Anh, hướng dẫn lần đầu, test, trang web. TestFlight 1.18.
