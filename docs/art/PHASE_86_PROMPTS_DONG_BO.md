# Prompt vẽ bổ sung cho đồng bộ chibi (rà soát 23/12/2026, bản 0.101.92)

Rà từ ảnh chụp 31 bảng ở màn dọc 440x956 và mã vẽ bằng `Graphics` trong `src/world`. Phần "đã thấy" là nhìn thấy trong ảnh chụp; phần "chưa thấy" là có trong mã nhưng chưa mở được trong phố 2D để xác nhận.

Cách gửi: cùng một cuộc trò chuyện Gemini với các bảng đã vẽ trước (đính kèm một ảnh nhà hoặc xe cà phê chibi làm mẫu nét). Ảnh 16:9 (hoặc đúng khổ ghi trong từng mục), nền trắng tinh, các món cách xa nhau, không chữ trừ biển vẽ trên vật.

## STYLE (dán đầu mọi prompt)
```
Cozy hand-painted chibi cartoon game art. Clean dark-brown outlines (#4b2e2e), soft flat shading with a subtle watercolor texture, warm sunny colors, cute rounded chibi proportions, chunky simple shapes, slightly weathered Vietnamese street feeling. Pure white background (#FFFFFF), every object separated by wide white margins, no ground shadows, no grid lines, no labels, no text except signs painted on the objects themselves. Same style as the attached reference.
```

## Đã thấy, còn kiểu phẳng / vẽ bằng mã (ưu tiên cao)

### 1. Mặt tiền quán trong bảng "Giấc mơ có mặt bằng" (ảnh ngang 4:3)
Hiện là hộp vẽ bằng mã (mái sọc đỏ trắng, hai cửa kính, bảng "CÀ PHÊ GÓC PHỐ"). Cần 3 ảnh theo giai đoạn: mặt bằng cho thuê, đang sửa sang, đã khai trương.
```
[STYLE] Three separate illustrations of the same small Vietnamese coffee-shop storefront seen straight from the front, 4:3 each, same position and size: (1) empty shop-for-rent: closed rolling shutter, a red "CHO THUE" sign, dusty, one potted plant; (2) under renovation: bamboo scaffolding, paint buckets, a ladder, a banner "SAP KHAI TRUONG", tarp half pulled; (3) grand opening: warm glowing glass windows, red-and-white striped awning, a wooden signboard "CA PHE GOC PHO", string lights, two small tables with blue plastic stools, a chalkboard menu stand, flower pots.
```

### 2. Ki-ốt "Phố Mới Coffee" của anh Khang (bảng Quán đối diện, và vật trên phố, 3 giai đoạn)
Hiện là hình khối xanh ngọc phẳng trên nền xanh da trời.
```
[STYLE] A modern-looking small street coffee kiosk seen straight from the front, three versions on one sheet: (1) "coming soon" with a covered counter and a banner "SAP MO CUA", (2) open: teal-and-black counter with an awning, a signboard "PHO MOI COFFEE", a neon cup sign, a menu board with trendy drinks, a barista-sized empty space behind the counter, paper cups on the counter, (3) "friends" version with a shared hanging lantern and a small wooden stool outside. Same scale as the attached coffee cart.
```

### 3. Màn Rang cà phê (khung dọc 9:16 hoặc từng món riêng)
Hiện là hạt cà phê hình bầu dục xanh phẳng, thanh màu chuyển sắc phẳng.
```
[STYLE] A sheet of roasting-screen assets for a cozy coffee game: a small chibi drum coffee roaster with a glass window, a hopper and a cooling tray; green coffee bean, light-roast bean, medium-roast bean, dark-roast bean, burnt bean (5 separate big beans, same size); a wooden thermometer dial with a needle, a wooden roast-progress bar frame with empty fill (horizontal, 1200x160), a little cartoon smoke puff, a burlap sack of beans, a wooden scoop.
```

### 4. Hình phòng trong bảng "Phòng trọ" (4:3)
Hiện là ảnh phòng 3D nhìn chéo kiểu cũ, màu nâu xỉn, lệch hẳn phong cách.
```
[STYLE] A cozy rented room for a young coffee-cart owner seen straight from the front like a diorama cutaway, 4:3: a small bed with a floral blanket, a fan, a wooden desk with a lamp and notebooks, a window with curtains, a shelf with a rice cooker and cups, a framed photo, a small plant. Four versions on one sheet from bare (just a mattress and one bulb) to comfy (all items above).
```

### 5. Màn làm bánh mì (đã ghi từ 0.101.34)
Thớt, kệ nguyên liệu, thanh hướng dẫn vàng "Tiếp theo" và thùng còn là hình phẳng.
```
[STYLE] A sheet of bánh mì kitchen assets: a wooden chopping board (top view, 1:1), a stainless tray rack with three small bowls (pâté, pickled carrot, chili sauce), a wooden "NEXT STEP" signboard with a hanging chain (wide, empty so text can be added), a wooden bin with a lid, a bánh mì baguette (whole, split, filled), a knife, a brush, a crisp-bread oven tray.
```

### 6. Ô chọn kiểu quầy trong bảng Trang trí
Hiện là viên nhỏ màu phẳng ("Gỗ vàng mộc", "Xanh bạc hà", "Đỏ gạch hoài cổ").
```
[STYLE] Three tiny chibi coffee-cart variants seen from the front on one sheet, each ~ square, same cart in three paint jobs: (1) warm natural wood with a yellow striped awning, (2) mint green with white trim, (3) brick red retro with a cream awning.
```

## Đã thấy, bảng chỉ có chữ (nên thêm tranh đầu bảng, ngang 3:1)
Dùng một tranh banner nhỏ cho từng bảng: Chill ngoài giờ (cần câu, nón lá chợ đêm, đá cầu), Hội chợ cuối tuần, Sổ trật tự khu phố, Kế hoạch lớn, Cơ quan đơn vị phường, Lịch mùa (4 mùa), Dạy nghề, Tuyển truyện dài.
```
[STYLE] A sheet of 8 wide banner illustrations (3:1 each, cream paper background allowed, soft vignette edges): (1) fishing by the river at dusk with a bamboo rod, (2) weekend fair with bunting and food stalls, (3) a traffic-warden notebook with a whistle and a red stamp, (4) a rolled blueprint with a pencil and a small shop model, (5) a ward office window with a stamp and a queue ticket, (6) four small season emblems in a row (spring peach blossom, summer sun and watermelon, autumn yellow leaves, winter scarf and snow), (7) a young apprentice with a coffee dripper learning from a mentor (no faces needed, hands only), (8) a bookshelf with story books and a ribbon bookmark.
```

## Chưa thấy trong phố 2D (có trong mã `src/world/World.ts`, cần xác nhận khi mở)
Vẽ bằng `Graphics`: biển hiệu thương hiệu (`brandSign`), mặt bằng đang sửa sang (`shopFx`), cây trồng thêm theo thương hiệu (`growthFx`: bằng lăng, đèn, bánh mì…), quán đối diện (`rivalFx`), gian hàng hội chợ (`fairFx`). Nếu ra phố 2D thấy một trong các thứ này còn phẳng thì dùng mục 1 và 2 ở trên, cộng:
```
[STYLE] A sheet of street-side add-ons seen straight from the front: a hanging wooden brand signboard on two chains (blank, three sizes: small, medium, large with a glowing edge), a fair stall with a striped canopy and wooden counter (two colors: red and teal), a lantern-string, a small bánh mì stand with a glass case, a row of lilac (bằng lăng) trees in three growth stages (sapling, young, full bloom).
```

## Đèn đường, bảng thông báo công viên, đèn giao thông, cần điều khiển
README đã ghi "đèn đường" và "bảng thông báo công viên" là kiểu cũ (vẽ bằng mã trong `tools/art/world.py`: `lamp_post`, bảng ở `zone_park`); đèn giao thông vẽ bằng `Signals.ts`; cần điều khiển và icon nút "Cô Ba" ghi ở "Còn kiểu cũ".
```
[STYLE] A sheet of street furniture seen straight from the front, same baseline: a single street lamp with a warm glowing bulb (tall), a double street lamp, a traffic light on a pole (red, yellow, green as three separate images, same pole), a pedestrian crossing light with a walking figure (red and green), a park bulletin board on two wooden posts with pinned notes and a small flyer (blank paper so text can be added later), a round wooden joystick base with a glossy knob (top view, 1:1) and a "Cô Ba" round button icon (a smiling shop-lady chibi head inside a wooden ring).
```

## Đã soát, ổn
Khung bảng và nút cam, chân dung người (40 nhân vật), túi đồ, tạp hoá, hàng sỉ, nâng cấp (biểu tượng vật phẩm), xe và bánh xe, nhà mặt phố, vỉa hè và đường, xe cà phê.
