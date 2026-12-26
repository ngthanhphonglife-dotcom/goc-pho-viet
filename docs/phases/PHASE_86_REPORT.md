# Phase 86 (đợt 1: 0.99.0, đợt 2: 0.100.0): phố 2D nhìn ngang vẽ lại bằng ảnh chibi AI

Phố "Ra phố" vẫn là phố 2D nhìn ngang, nhưng nhà, vỉa hè và đường nay là ảnh chibi anh vẽ bằng Gemini (cùng nét với quán bên trong).

## Đã làm
- **12 căn nhà** (bảng A): 8 nhà ống, UBND, trạm y tế, công an, chợ. Mỗi căn xoá nền trắng, đặt đúng mặt đất phố. Biển hiệu ghi chữ vào ảnh bằng font Be Vietnam Pro: SỬA XE CHÚ TƯ, TẠP HOÁ CÔ BA, NGÂN HÀNG HIÊN NHÀ, UBND PHƯỜNG HIÊN NHÀ, CÔNG AN PHƯỜNG, CHỢ HIÊN NHÀ, ĐỘI QUẢN LÝ THỊ TRƯỜNG; nhà "CHO THUÊ" giữ nguyên chữ anh vẽ.
- **Mặt đất** (bảng C): vỉa hè gạch có bó vỉa, đường nhựa có vạch đứt, vạch qua đường (tách riêng, đặt đúng chỗ đèn qua đường). Ghép gương nên không thấy mối nối. Vỉa hè phía gần camera (màn dọc) cũng dùng gạch này.
- **Bảng tin khu phố** (hotspot "board") vẽ bằng mã theo nét nâu của ảnh AI.
- Vùng chạm của các toà nhà (Chú Tư, Cô Ba, ngân hàng, mặt bằng cho thuê, UBND, trạm y tế, công an, chợ, QLTT, nhà bạn) dời theo vị trí nhà mới; chỗ đứng giữ ở vỉa hè.
- Ánh đèn buổi tối: bỏ các ô cửa sổ vẽ tay cũ, thay bằng quầng sáng ấm theo từng căn.

## Cách làm
- `tools/art/street2d_pack.py` cắt `tools/art/street2d_src/A_buildings.png`, `C_ground.png` ra `public/art/street2d/` và `street2d.json` (bố cục: x, y, kích thước từng mảnh).
- `tools/art/world.py` (`AI2D = True`) bỏ nhà / vỉa hè / đường vector, vẫn ghi hotspot, đưa danh sách mảnh vào `layers.json` (lớp `main`, mục `sprites`).
- `World.ts`: lớp `main` vẽ mảnh ảnh AI trước, rồi các khúc SVG (cây, dây điện, công viên, bờ sông) đè lên.

## Đợt 2 (0.100.0): xe có tài xế, đồ vỉa hè, cây, công viên, sông (bảng B, D, E)
- **Xe (bảng D):** xe máy, shipper (thùng xanh), xe ôm chở khách, taxi, xe buýt, xe cứu thương, xe công an, mô tô CSGT, xích lô, đều có tài xế. Cắt ra `public/art/vehicles/*.png` (`vehicles.json` có thêm `file` cho ảnh PNG; xe nào không có `file` vẫn là SVG cũ). Xe máy xanh, xe con xanh / trắng và xe công vụ QLTT được đổi màu từ ảnh gốc. Dòng xe có thêm shipper và xích lô (chạy chậm). Xe buýt, taxi, xe cứu thương, xe công an, CSGT đang dùng ảnh mới.
- **Đồ vỉa hè (bảng B):** cột điện (kéo dài thân cột tới đỉnh phố), biển Đường Hiên Nhà, biển trạm xe buýt, biển Bờ sông 200 m, thùng rác, ghế gỗ, dù, bàn, ghế nhựa đỏ / xanh, chậu cây (ba loại), xe máy đỏ / xanh, xe đạp, mèo cam, chó corgi. Đặt trùng đáy với ảnh vector cũ nên chân đồ vật, vùng va chạm không đổi.
- **Cây, công viên, sông (bảng E):** cây bằng lăng tím (phố và hàng cây ven đường), cây xanh trong công viên, cổng công viên (đã sửa chữ "HIỀN NHA" thành "CÔNG VIÊN HIÊN NHÀ", viết lại theo đường vòm), đài phun nước, lan can đá, dải sông có hai thuyền, đồi bờ bên kia.
- Mảnh ảnh có cờ `top` được vẽ **đè** lên các khúc SVG (cây, cổng, đài phun nước, sông, lan can); mảnh còn lại vẫn vẽ dưới.

## Cách làm (đợt 2)
- `tools/art/street2d_vehicles.py` (bảng D), `tools/art/street2d_props.py` (bảng B, ra `props.json`), `tools/art/street2d_scenery.py` (bảng E, ra `scenery.json`; có sửa chữ cổng bằng inpaint + viết lại chữ).
- `world.py`: bảng `AI_PROPS` ghép id prop cũ → ảnh mới; `scenery_sprites()` đặt cây / cổng / đài / sông; các hàm vector cũ của cây, cổng, đài phun nước, thuyền, lan can, bờ bên kia bị bỏ qua khi `AI2D`.
- `World.ts`: prop và xe nhận ảnh PNG (`file`), sprite có `top`.

## 0.100.1: cân tỉ lệ và tách nền sạch
- **Tỉ lệ:** gạch vỉa hè, hạt nhựa đường, vạch đứt giữa đường, vạch qua đường thu nhỏ để đúng cỡ so với nhà và người (gạch từ ~216×100 còn ~93×43 đơn vị; vạch qua đường 330×430). Độ rộng vỉa hè (530) và đường (540), làn xe, vùng đi lại, đèn giao thông giữ nguyên. Vỉa hè bên gần dùng `nearRow` (chiều cao một hàng gạch) trong `layers.json` thay công thức cũ.
- **Tách nền:** viết `tools/art/matting.py` (tính lại độ trong suốt ở rìa theo màu nét viền, hết viền / quầng trắng); dùng cho nhà, xe, đồ vỉa hè, cây. Nhà: cắt dây điện và cục sứ trắng thò ra hai bên (`trim_sides`); biển ngân hàng đặt lại đúng ô. Xe, cây, xe máy đậu, xe đạp, ghế: khoảng trắng kín giữa nan hoa bánh xe và kẽ cành cây thành trong suốt.

## 0.101.0: người đi bộ nhìn ngang, nhà ống thêm, xe đi bên phải, bánh xe quay, khói xả
- **Người đi bộ nhìn ngang (14 bảng, mỗi bảng 6 khung bước):** `tools/art/walk_pack.py` cắt `street2d_src/walk/*.png` thành dải khung `public/art/walk/<id>.png` + `walk.json` (tách nền sạch, căn tâm, cao 440 px; tự tạo thêm shipper cam và shipper xanh dương bằng đổi màu). `Character.ts`: `WALK_LOOK` ghép id nhân vật → bảng (Chú Tư, Cô Ba, công nhân, bé trai / bé gái, cô nữ sinh, shipper, nhân viên văn phòng, dì bán trái cây, CSGT, công an, quản lý thị trường, bác sĩ, bà bán xôi, mẹ và con); khi đang `walk` nhìn ngang (không che ô, không cầm ly, không nói chuyện) thì ẩn bộ xương và hiện khung ảnh theo nhịp bước. Các nhân vật chưa có bảng vẫn dùng bộ xương cũ. `World.ts` nạp `walk.json` và dựng texture khung mỗi lần raster lại.
- **Nhà (A2, A3, A4):** `street2d_pack.py` thêm `cut_sheet` (lưới 3×2, tự dò khung). Bảng A2: nhà ống kem, đỏ gạch, xanh xám vào dãy trái. Bảng A3: tạp hoá (thay nhà Cô Ba, biển TẠP HOÁ CÔ BA), ngân hàng có ATM (thay `h2`, biển NGÂN HÀNG HIÊN NHÀ). Bảng A4: trạm y tế chữ thập xanh (thay `yte`, biển TRẠM Y TẾ), UBND kiểu Pháp có đồng hồ và cổng sắt (thay `ubnd`, biển UBND PHƯỜNG HIÊN NHÀ). Nhà to hơn (S 1.2 → 1.45, nhà chồng nhẹ lên nhau như phố thật; ngã ba đường nhánh x≈3175–3262 giữ trống). Cây nhỏ ở khúc ngân hàng dời sang cạnh nhà cho thôi che. Chưa dùng (không còn chỗ): A2 cam / xanh ngọc / vàng, A3 công trình / biệt thự / cửa hàng tiện lợi / nhà thờ, A4 phở / cà phê / tiệm bánh mì / tiệm cắt tóc.
- **Xe đi bên phải (luật VN):** `LANES` đổi: làn trên (sát nhà, lane 0, y 2000) chạy sang trái, làn dưới (lane 1, y 2140) chạy sang phải. Xe rẽ vào đường nhánh và xe từ đường nhánh nhập vào đều là rẽ phải ở làn trên; xe bị yêu cầu tấp vào lề thì tấp sang bên phải của xe. Xe buýt chạy làn trên (trạm ở vỉa hè nhà). Test phase18 / 33 / 33b đổi theo (làn 0 cũ là làn 1 mới).
- **Bánh xe quay:** `tools/art/vehicle_wheels.py` dò tâm lốp (khớp vòng viền tối) và cắt bánh tròn từ chính ảnh xe (`<xe>_w0.png`, `_w1.png`; `vehicles.json` có `wheels`, `pw`, `ph`). `Traffic.ts` gắn bánh làm sprite con của xe, quay theo quãng đường / bán kính lốp; xe rung nhẹ khi chạy. Chạy `vehicle_wheels.py` **sau** `street2d_vehicles.py`.
- **Khói xả:** `Vfx.ts` thêm hạt `exhaust` (bay ra sau xe, loãng dần); `World.ts` phát từ ống xả mọi xe đang trong khung nhìn (chờ đèn thì nhả thưa).
- **Kiểm tra đi ngược:** `tests/phase87.spec.ts` lấy mẫu ~600 bước người và ~500 bước xe: hướng di chuyển luôn khớp hướng sprite; mọi xe đúng làn đi bên phải; bánh quay; có khói xả. Kết quả: không có ca đi ngược.
- **Chưa đổi:** xe công vụ trong cảnh xử lý (CSGT, cứu thương, công an, xe vi phạm đỗ sát lề) vẫn chạy từ trái sang ở làn trên, vì cả chuỗi cảnh (`StreetLaw.ts`) viết cho một chiều; cần viết lại theo hướng tới. Bánh xe các xe SVG cũ (xe nhìn trước / sau, xe tải) chưa quay.

## 0.101.1: sửa lỗi sau khi chơi thử trên máy
- **Xích lô chạy lùi:** ảnh xích lô được vẽ quay đầu sang trái (xe kéo ở trước, người đạp ở sau), còn game coi mọi ảnh xe quay sang phải. Thêm `FACES_LEFT` trong `Traffic.ts` (xích lô lật ngược) và chiều quay bánh nhân theo dấu `scale.x`.
- **Bánh xe quay lỗi:** ảnh bánh xe máy / xích lô cắt từ ảnh xe dính cả ống pô, gọng và phanh nên quay theo bánh. `vehicle_wheels.py` nay vẽ bánh sạch bằng mã (lốp, vành, nan hoa, moay-ơ; xích lô nan mảnh) rồi giữ lại phần thân xe che trước bánh (sơn đỏ, quần, thân kem) thành lớp che `_o0/_o1.png` vẽ đè lên bánh quay. Xe ô tô, buýt giữ bánh cắt cũ (mũ bánh sạch).
- **Vỉa hè dưới quá to:** màn hình dài vẫn nhìn thấy tới 3460 đơn vị, phần dưới mép đường là nền độn trống. Chơi dọc nay nhìn đúng 2540 đơn vị (từ trời tới 200 đơn vị dưới mép đường): phố phóng to vừa đủ (nhà, người, xe to hơn ~36% trên điện thoại dài), dải trống dưới còn ~200 đơn vị. Gạch vỉa hè thu thêm (hệ số 0.62 → 0.46). Test `ui-layout` đổi bề ngang nhìn thấy dọc từ 1600 → 1174.
- **Nhà chồng nhau:** `street2d_pack.py` xếp h7, h8, h2 (ngân hàng), h6 nối tiếp, chồng tối đa 60 px (trước tới 120 px khiến nhà bên cạnh che biển NGÂN HÀNG HIÊN NHÀ). Test phase87 kiểm tra mọi cặp nhà liền nhau không chồng quá 72 px.
- **Nhân vật đứng yên / nói chuyện / CSGT xử phạt vẫn là hình cũ:** `Character.ts` nay dùng khung chân khép nhất của bảng ảnh (`stand` trong `walk.json`) cho dáng `idle` / `talk`; vẫy tay, ngồi, pha, bưng, sửa xe vẫn là bộ xương cũ (chưa có ảnh).
- **Người trùng nhau:** thêm biến thể đổi màu áo từ ảnh có sẵn (`boy_b`, `girl_b`, `office_b`, `worker_b`, `chutu_b` trong `walk_pack.py`); thêm sinh viên 1/2, khách văn phòng 2, doanh nhân, công nhân 2, chú hàng xóm vào danh sách; `spawnPasser` chọn hình chưa có mặt trên phố (cùng bảng ảnh cũng tính là trùng). Xe máy đậu dời sát tường để người đi lại không chồng lên.
- **Rà soát nhân vật:** còn hình cũ khi đi: Bạn (nam / nữ), Mai, khách du lịch, Cô Sáu, Chú Năm, Ông Bảy, Bé Na, Anh Phong, lính cứu hoả, thợ điện lực, Chú Bảy xe ôm, Cô Út đồng nát, Anh Khang. Xe còn hình cũ: xe cứu hoả, xe tải điện lực, xe quản lý thị trường, xe đậu, xe nhìn trước / sau. Prompt vẽ bù: `docs/art/PHASE_87_PROMPTS.md`.
- **Chưa làm:** xe công vụ vẫn chạy chiều cũ (xem 0.101.0); đặt thêm đồ vật / người lên dải vỉa hè dưới (nay chỉ còn ~200 đơn vị, bị thanh nút che).

## 0.101.2: Bạn (chủ quầy nam / nữ) vẽ lại bằng ảnh AI
- **Ảnh mới:** 4 bảng anh vẽ bằng Gemini: đi bộ 6 khung và 5 dáng (nói, vẫy tay, ngồi ghế nhựa, bưng ly cà phê đá, ngồi xổm sửa xe) cho Bạn nam (mũ đen, tạp dề nâu) và Bạn nữ (mũ nâu, tóc đuôi ngựa, tạp dề kem). Nguồn: `tools/art/street2d_src/walk/ban_nam.png`, `ban_nu.png` và `tools/art/street2d_src/poses/ban_nam.png`, `ban_nu.png`.
- **Đóng gói:** `walk_pack.py` thêm `pack_poses` (cắt 5 dáng, cùng tỉ lệ với khung đứng của bảng đi bộ, neo ngang theo chân / ghế) → `public/art/walk/ban_nam_poses.png`, `ban_nu_poses.png`; `walk.json` có khoá `poses` {file, n, w, h, order}. Các bảng đi bộ khác không đổi.
- **Code:** `World.ts` nạp bảng dáng (`walkp:<id>`) và dựng texture từng dáng; `Character.ts`: `WalkSheet.poses`, `WALK_LOOK` thêm `player → ban_nam`, `player_f → ban_nu`; dáng `wave` / chạm vui → ảnh vẫy tay, `sit` → ngồi, `serve` → bưng ly, `fix` → sửa xe, `talk` / đang nói → ảnh nói, `idle` và `brew` → khung đứng. Nhân vật khác chưa có bảng dáng nên vẫn như cũ.
- **Test:** `tests/phase87.spec.ts` thêm ca kiểm tra Bạn nam và nữ ở cả 7 dáng đều hiện ảnh mới (không còn bộ xương cũ).
- **Chưa làm:** dáng "pha cà phê" chưa có ảnh riêng (đang dùng khung đứng); ảnh chân dung hội thoại và chủ quán trong quán (nhìn chéo) vẫn là hình cũ.

## 0.101.3: 10 nhân vật đi bộ vẽ lại bằng ảnh AI (Nhóm 2)
- **Ảnh mới (mỗi bảng 6 khung):** Mai, Anh Khang, Chú Bảy xe ôm, Cô Sáu (gánh rau), Ông Bảy (quạt nan), Bé Na (bóng bay), Anh Phong (máy ảnh), khách du lịch (nón vải), lính cứu hoả (cuộn vòi), thợ điện lực (thang gấp). Nguồn `tools/art/street2d_src/walk/<id>.png`; ra `public/art/walk/<id>.png` + `walk.json`.
- **Code:** `WALK_LOOK` thêm mai, khang, xeom, cosau, ongbay, bena, anhphong, dienluc, pccc, `kh_dl1 → dulich`. Đứng yên / nói chuyện dùng khung đứng; vẫy, ngồi, pha, bưng, sửa xe vẫn bộ xương cũ (chưa có bảng dáng).
- **Tách khung:** `walk_pack.py` có thêm cách dự phòng khi khung dính nhau theo chiều ngang (bóng bay của Bé Na): tách theo từng mảng hình liền nhau.
- **Chưa dùng được:** bảng Chú Năm (xe đẩy trái cây): xe đẩy các khung chồng lên khung bên cạnh, chỉ 3 xe cho 6 người, không tách được 6 khung. Để ở `tools/art/street2d_src/walk_pending/chunam.png`, prompt vẽ lại trong `docs/art/PHASE_87_PROMPTS.md`. Chú Năm vẫn hình cũ. Cô Út đồng nát chưa vẽ (đã xong ở 0.101.4).
- **Test:** `tests/phase87.spec.ts` kiểm tra mọi bảng mới đã nạp và người đứng yên dùng ảnh mới.

## 0.101.4: Chú Năm, Cô Út, xe tải, xe nhìn trước / sau, 4 kiểu xe máy có người lái vẽ lại bằng ảnh AI
- **Người:** Chú Năm (vẽ lại, xe đẩy không còn chồng khung) và Cô Út đồng nát: `WALK_LOOK` thêm `chunam`, `dongnat`; `walk_pack.py` ra 6 khung mỗi bảng. Từ nay **cả 14 nhân vật đi bộ đều dùng ảnh mới**.
- **Xe:** `tools/art/street2d_vehicles2.py` (mới) tách từng xe từ 3 ảnh: xe cứu hoả, xe điện lực, xe trật tự (xe bán tải xanh), xe máy đậu (`moto_park`), xe hơi kem nhìn sau / trước, xe máy có người nhìn sau / trước, và 4 xe máy mới (nữ sinh xe ga bạc hà, nhân viên văn phòng xe naked bike, thợ xe Cub vàng, mẹ chở con xe ga xanh ngọc). Ra `public/art/vehicles/*.png` + `vehicles.json`.
- **Bánh xe:** `vehicle_wheels.py` thêm bánh cho 3 xe tải và 4 xe máy mới (cắt bánh thật từ ảnh để quay; xe ga chỉ bánh trước vì bánh sau bị thân che; `RFIX` ép bán kính 61 cho xe naked / Cub vì dò tự động lấy nhầm chắn bùn). Danh sách `SYNTH` thu hẹp, chỉ xe cũ còn dùng bánh vẽ giả.
- **Giao thông:** `Traffic.ts` thêm `moto_girl`, `moto_office`, `moto_worker`, `moto_mom` vào bảng sinh xe và vào `TURN_AS` (rẽ vào nhánh thì thành xe máy nhìn sau).
- **Test:** `tests/phase87.spec.ts` kiểm tra bảng Chú Năm / Cô Út đã nạp, xe mới là PNG và có bánh. Đã chụp thử trong game: xe sạch, đúng cỡ, bánh quay.
- **Còn kiểu cũ:** ảnh nhân vật chính trong quán (isometric), xe chuỗi công an / dịch vụ trong `StreetLaw.ts` vẫn chạy hướng cũ, 4 nhân vật chính (Chú Tư, Cô Ba, Mai, Ông Bảy) chưa có bảng 5 dáng.

## 0.101.5: người đứng đợi món hết "đứng hình"
- **Lỗi (video 13:29):** khách xếp hàng đợi món đứng trơ như ảnh tĩnh. Từ 0.101 người đứng yên dùng một khung ảnh cố định (`stand`) nên mất nhịp thở và đung đưa của bộ xương cũ.
- **Sửa:** `Character.ts`: khung ảnh khi `idle` / `talk` / đang nói thở nhẹ (co giãn dọc ~1.6%), đổi trọng tâm (nghiêng ±1°) và nhún nhịp nhanh hơn khi nói; mỗi nhân vật lệch pha (t khởi tạo ngẫu nhiên) nên cả hàng không nhún cùng lúc. Khi đi bộ không đổi.
- **Test:** `phase87.spec.ts` kiểm tra khung ảnh đứng yên đổi theo thời gian.
- **Còn thấy trong video:** hàng khách đợi chen thành một cụm chồng nhau (khoảng cách xếp hàng hẹp); chưa sửa.

## 0.101.6: Chú Tư, Cô Ba, Mai, Ông Bảy có bảng dáng riêng
- **Ảnh mới:** `tools/art/street2d_src/poses/{chutu,coba,mai,ongbay}.png`. Chú Tư 4 dáng (sửa xe, ngồi, ngồi nói, ngồi vẫy), Cô Ba 2 (đứng nói, đứng vẫy), Mai 2 (ngồi cầm ly, ngồi nói), Ông Bảy 3 (ngồi phe phẩy quạt, ngồi nói, ngồi vẫy). Mỗi dáng ngồi có sẵn ghế nhựa đỏ.
- **Đóng gói:** `walk_pack.py` thêm `POSE_ORDERS` (số dáng và tên dáng riêng từng người; bộ 5 dáng chuẩn của chủ quầy giữ nguyên) và `POSE_SCALE` (dáng ngồi Gemini vẽ to hơn ~20% so với bảng đi bộ nên thu 0.83 / 0.83 / 0.78 cho Chú Tư / Mai / Ông Bảy; Cô Ba khớp sẵn). Dáng riêng giữ đúng tỉ lệ vẽ so với bảng đi bộ cùng nhân vật thay vì co theo chiều cao khung nói.
- **Code:** `Character.ts` nhớ trạng thái đang ngồi (`seatedMem`: sau `sit` / `fix` cho tới khi `walk` / `idle` / `brew` / `serve`), nên vẫy và nói chuyện giữa chừng khi đang ngồi dùng `sit_wave` / `sit_talk`; chọn dáng theo danh sách ưu tiên có sẵn trong bảng (`firstPose`), thiếu thì rơi về dáng cũ.
- **Kiểm tra trong game:** chụp từng dáng ở đúng chỗ của 4 người: cỡ vừa với người đi bộ, ngồi đúng chỗ. Ông Bảy ngồi ghế đẩu đặt trước ghế dài công viên (chân dài ghế che một chút) và Chú Tư đứng sau cột biển Đường Hiên Nhà che một phần: vị trí đặt, chưa chỉnh.
- **Test:** `phase87.spec.ts` kiểm tra đủ các dáng đã nạp.
- **Còn thiếu:** Cô Sáu, Chú Năm, Bé Na, Chú Bảy xe ôm chưa có dáng vẫy / nói riêng (tuỳ chọn), vẫn dùng khung đứng; vẫy khi phản ứng vẫn là bộ xương cũ.

## 0.101.7: dáng nói / vẫy cho Cô Sáu, Bé Na, Chú Bảy xe ôm; sửa chỗ bị che; giãn hàng khách đợi
- **Ảnh mới:** `poses/cosau.png`, `bena.png`, `xeom.png` (2 dáng mỗi người: đứng nói, đứng vẫy). `POSE_ORDERS` thêm 3 người; `POSE_SCALE` cosau 0.79, bena 0.77 (Gemini vẽ to hơn bảng đi bộ ~25%), xeom khớp sẵn.
- **Chú Năm chưa dùng:** bảng dáng mới không có xe đẩy trái cây trong khi bảng đi bộ có, đứng lại sẽ mất xe. Ảnh để ở máy người vẽ, cần vẽ lại kèm xe đẩy (prompt: thêm "keep the wooden fruit cart in front of him, hands on its handles").
- **Chú Tư dời** từ CX+185 sang CX+250 (y 1436) để khỏi bị cột biển "Đường Hiên Nhà" che (`StreetLife.ts`, `schedules.ts` TU, `phase14.spec.ts` cập nhật theo).
- **Ông Bảy dời** từ (6140, 1422) sang (6290, 1452): ngồi ở mép phải, trước ghế dài, chân ghế dài không còn che ghế đẩu.
- **Hàng khách đợi:** `Customers.ts` SLOTS giãn từ ~100 lên ~125 đơn vị (người vẽ lại to hơn bộ xương cũ nên chen thành cụm). Chưa chụp được hàng đầy đủ trong game để xem bằng mắt.
- **Test:** `phase87` thêm 3 người. `phase14` (lịch sinh hoạt) vẫn rớt chập chờn: đã chạy lại trên bản trước 0.101.7, rớt 3/4 lần, vì Anh Hoàng (đi lang thang ngẫu nhiên) đi vào chỗ Mai; không do thay đổi này. Chưa sửa.

## 0.101.8: chân dung hội thoại / hồ sơ từ ảnh AI; sửa 5 test cũ
- **Chân dung:** `tools/art/portrait_pack.py` cắt đầu + vai của khung đứng trong bảng đi bộ gốc (độ phân giải cao, tách nền sạch, áo đổi màu cho các biến thể) → `public/art/chars/portrait_<id>.png` (400x400, trong suốt) cho 40 nhân vật / kiểu khách trong `WALK_LOOK`; sinh `src/data/portraitIds.ts` (`portraitFile(id)`, `whoFile(who)`). Mọi nơi dùng chân dung (hội thoại, Túi đồ, Bạn bè, Khách quen, Nhân viên, Đơn hàng, Nhiệm vụ, Sự kiện, Sổ ảnh, Luật phố, Cố vấn, Vay nợ, chọn nam / nữ) đi qua hàm này; nhân vật chưa có ảnh vẫn dùng `.svg` cũ.
- **Chú Năm:** vẫn cần dáng nói / vẫy kèm xe đẩy (prompt gửi riêng, lưu `chunam.png` vào `street2d_src/poses/`, thêm `POSE_ORDERS`).
- **Hàng khách đợi:** đã chụp hàng đủ 6 người: tách rời, đọc được, kéo dài sang mép phải màn hình.
- **Hướng xe trong Luật phố:** xe vi phạm và xe công vụ đều đi từ trái sang phải, đúng hướng ảnh mới, không cần sửa.
- **Quán trong nhà:** chủ quán và khách đã là ảnh AI nhìn chéo từ Phase 72, không dùng hình cũ.
- **Test:** sửa 5 test lỗi từ trước (đều do test lỗi thời hoặc chờ chưa đủ, không phải lỗi game): phase27 (hình xe hiếm nạp dần, ngưỡng 24, đã kiểm 240 giây không rò), landscape082 (kéo xuống theo thiết kế Phase 77), phase12 (mức 3 cần uy tín và giấy tờ), phase29 (lời Chú Tư hiện tại), phase70 (chờ chuyển cảnh xong). phase6 / 18 / 29 / 87 đổi đuôi `.png` cho chân dung; 15 test qua.

## 0.101.9: Chú Năm có dáng nói / vẫy kèm xe đẩy trái cây
- **Ảnh mới:** `poses/chunam.png` (2 dáng: nói, vẫy; cả hai đều có xe đẩy). `POSE_ORDERS` thêm chunam, `POSE_SCALE` chunam 0.51 (Gemini vẽ to gần gấp đôi bảng đi bộ: 1195 px so với 610 px).
- **Kiểm tra trong game:** Chú Năm ở dáng nói đứng cạnh Chú Tư và Mai: cùng cỡ với người đi bộ, xe đẩy còn nguyên.
- **Test:** `phase87` thêm chunam vào danh sách dáng.
- Từ nay **không còn nhân vật nào thiếu dáng nói / vẫy** trong bộ ảnh đã vẽ.

## 0.101.10: nhà chibi phía sau, cột điện / cây cối bố trí lại, khách đợi có thói quen riêng, cân bằng màn dọc và người phụ bán
- **Nhà phía sau và nhà xa:** lớp `back` và `far` không còn dãy nhà vẽ vector cũ. `tools/art/street2d_backdrop.py` làm sương mờ 10 căn chibi chưa dùng (h3, h4, h10, h11, h12, h14, site, villa, conv, church) thành `bk_*.png` (mờ nhẹ) và `fr_*.png` (mờ nhiều); `world.py` xếp nối nhau với cỡ và lật ngẫu nhiên có hạt giống cố định (`ai_backdrop`), ghi vào `layers.json` (far 6, back 7 căn). `World.ts` vẽ `sprites` cho cả lớp không chia mảnh. Biển trường học / điện lực vẫn đặt trên nhà sau.
- **Cột điện và cây:** cột thứ hai dời sang CX+76 (trục ≈1290), biển "Đường Hiên Nhà" dời sang CX-46; cây tử đằng đầu phố thu nhỏ (0.55) và dời sang CX-140 để không che biển "SỬA XE CHÚ TƯ". Đã chụp 4 đoạn phố (x=600, 1500, 2400, 3100) để xem. Dây điện vẫn là chùm thẳng nối đầu cột, chưa vẽ lại.
- **Màn dọc bớt to:** `PORTRAIT_SPAN` 2540 → 3100; bề ngang nhìn thấy ở 390 px từ 1174 lên 1432 đơn vị (`ui-layout` cập nhật 1432).
- **Người phụ bán sớm hơn:** Tú mở ở uy tín Lv.1 (trước Lv.2), Mai ở Lv.2 + quầy Lv.2 (trước Lv.3). Mốc điểm uy tín giữ nguyên (45 / 140 / 300 / 550; game đã bắt đầu ở 35 điểm).
- **Khách xếp hàng không đứng trơ:** `Customers.ts` thêm `WAIT_HABITS`: mỗi loại khách một thói quen và câu nói riêng. Văn phòng hay coi đồng hồ ("Sắp trễ họp rồi…"), học sinh tán chuyện và vẫy tay, shipper bấm điện thoại giục đơn, khách vãng lai nhìn quanh khen quán. Hai người đứng cạnh nhau quay mặt vào nhau nói qua nói lại. Lời hiện ở bong bóng nhỏ trên bong bóng món, mất khi hàng dịch lên.
- **Người đứng tại chỗ có lời riêng:** `StreetLife.ts` thêm `MURMURS` cho Chú Tư, Cô Ba, Mai, Cô Sáu, Chú Năm, Ông Bảy, Bé Na, Anh Phong, Chú Bảy xe ôm; kịch bản mỗi người dài hơn và khác nhau (nói, vẫy, làm việc).
- **Prompt vẽ tiếp:** `prompt_xe_cafe_ban_pha.html` (5 bảng: xe cà phê 4 cấp, dụng cụ bàn pha, nguyên liệu, đồ uống / món ăn, biểu tượng nâng cấp + mặt bàn). Xe cà phê ngoài phố, bàn pha và tranh dẫn truyện vẫn là hình cũ cho tới khi có ảnh.
- **Test:** phase8/11/14/19/2/34/35/36/41/42/51/55/87, minds035, ui-layout đạt.

## 0.101.11: xe cà phê 4 cấp + bàn pha chibi, thu nhỏ đồ vỉa hè, nhà lớn hơn, nhân vật không nhấp nháy cũ-mới
- **Xe cà phê chibi 4 cấp:** `tools/art/stall_pack.py` cắt 5 bảng Gemini: 4 xe (cấp = bậc mái che), 25 dụng cụ, 20 nguyên liệu, 20 đồ uống / món (đặt 69 biểu tượng 256 px trong `public/art/items/`), bảng phấn A, mặt bàn. Mọi bảng đều lấy biểu tượng qua `src/data/itemIcons.ts` (`itemSrc`: có PNG thì dùng PNG, không thì SVG cũ). Mặt bàn pha có hạt gỗ chibi. Biển tên quán nằm trên tấm biển của xe mới.
- **Thu nhỏ đồ vỉa hè (`PROP_SCALE` trong `world.py`):** dù, bàn, ghế, xe máy đậu, xe đạp, chậu cây, ghế đá, thùng rác, biển chỉ dẫn, trạm xe buýt, biển Bờ sông nhỏ lại 0.55–0.8 (neo đáy-giữa nên chân không đổi chỗ). Bỏ cây nhỏ ở x≈2930 vì che biển CHO THUÊ.
- **Nhà lớn lên:** h1 / h9 / h13 ×1.1, h7 / h8 / h2 rộng thêm ~6%; test chồng nhà nới 72 → 190 px (biển hiệu vẫn nằm ngoài vùng chồng).
- **Hết nhấp nháy hình cũ - mới:** nhân vật có ảnh chibi nay luôn dùng ảnh chibi khi vẫy tay, phản ứng, che ô, cầm ly, vừa đi vừa nói chuyện (trước đây các dáng đó đổi sang hình vector cũ, thấy rõ nhất ở CSGT đứng chốt: vẫy / đứng luân phiên). Ô và ly vẽ đè lên ảnh mới.
- **Đứng chờ / nói chuyện không đứng yên:** khi nói thì nhún, nghiêng, gật theo nhịp; vẫy tay có nhảy nhẹ; đứng chờ thỉnh thoảng dặm chân một bước và đổi hướng nhìn. Người qua đường không chọn hình trùng với bất kỳ nhân vật đang hiện (dân có tên, khách xếp hàng), không chỉ trùng người qua đường.
- **Mèo và chó:** mèo thở, nghiêng đầu, vươn vai, nhảy nhẹ; chó vẫy đuôi rồi chạy lon ton quanh chỗ nằm (`World.updatePets`). Chuyển động bằng mã; muốn tự nhiên hơn nên vẽ thêm bảng đi / ngồi / liếm lông (prompt gửi riêng).
- **Bánh xe máy:** 4 xe máy mới (office, worker, mom, girl) dùng bánh vẽ sạch + lớp che như xe cũ, ống bô và gọng không còn quay theo bánh (`vehicle_wheels.py` SYNTH).
- **Tách nền sạch hơn:** `tools/art/clean_white.py` xoá mảng trắng sót (giữa chân người và thân xe, trong gánh, xích lô, ghế, lính cứu hoả) cho 12 xe và 5 bảng đi bộ.
- **Cỡ nút:** nút trong bảng tối thiểu 42 px (màn dọc bớt to làm nút 38,9 px, test cũ phase31 / ux0331 đòi ≥ 40).
- **Test:** phase1/2/8/11/12/14/17/19/24/27/28/29/31/34/35/36/41/42/87, ux0331, ui-layout đạt; street037 thỉnh thoảng báo hai người đi chồng nhau (ngẫu nhiên, có sẵn từ trước).

## 0.101.12: thu xe cà phê, biểu tượng Quầy hàng chibi, prompt vẽ mèo / chó / bàn ghế
- **Xe cà phê nhỏ lại:** `SC` 1.2 → 1.05 (xe tải cấp 3 thêm ×0.9) để mái / biển xe không che biển SỬA XE CHÚ TƯ; biển tên quán dời theo (test phase29 / ux0331 đổi offset +98 → +84). Đã chụp cấp 0, 1, 3 ngoài phố.
- **Nút Quầy hàng (thanh dưới):** `icon_stall.svg` thay bằng ảnh xe cà phê chibi cấp 1 nhúng vào SVG (một lần, không có script tạo lại).
- **Cỡ nút:** nền nút tối thiểu 46 px (test đo ≥ 40 px sau khi phóng thu).
- **Kiểm tra mèo / chó:** đo vị trí sprite theo thời gian: chó đứng vẫy đuôi rồi chạy sang trái / phải và lật hướng; mèo thở, nghiêng đầu.
- **Prompt vẽ tiếp:** `prompt_meo_cho_ban_ghe.html` (mèo đi 6 khung + 5 dáng; chó chạy 6 khung + 5 dáng; bàn ghế nhựa, dù, ghế dài, biểu tượng nước cam và phin cà phê).

## 0.101.13: mèo, chó, bàn ghế, dù, ghế đá và 2 biểu tượng bằng ảnh chibi thật
- **Mèo và chó đi lại thật:** `tools/art/pets_pack.py` cắt 4 bảng Gemini (mèo đi 6 khung + 5 dáng, chó chạy 6 khung + 5 dáng) thành `public/art/walk/pet_cat*.png`, `pet_dog*.png` và thêm vào `walk.json` (chạy **sau** `walk_pack.py`). `World.updatePets` chuyển trạng thái ngẫu nhiên: mèo ngồi, liếm chân, ngủ, vươn vai, nhảy, dạo ±45 đơn vị trên ghế; chó ngồi, vẫy đuôi, nằm, ngủ, đánh hơi, chạy lon ton ±110 đơn vị. Ảnh quay mặt theo hướng đi.
- **Bàn ghế, dù, ghế đá:** `tools/art/furniture_pack.py` cắt bảng bàn ghế → `prop_table(_round)`, `prop_table_long`, `prop_stool_red/blue`, `prop_parasol`, `prop_bench` (ghi đè `props.json`, giữ chiều cao cũ). Bàn xanh dùng bàn tròn, bàn đỏ dùng bàn dài caro. Bàn ghế nâng cấp cạnh quầy (`seats_1..3`) nay ghép từ các ảnh này tại đúng vị trí cũ (`seats_ai` trong `world.py`); vật cản giữ nguyên.
- **Biểu tượng:** nước cam (`drink_camep`) và phin cà phê (`tool_coffee`) thành PNG chibi; từ nay không còn biểu tượng đồ uống / dụng cụ nào dùng hình vector cũ.
- **Kiểm tra:** chụp quầy cấp 1 và 3 với bàn ghế, mèo ngủ / ngồi trên ghế; phase8/12/14/42/87 đạt (phase14 đôi khi rớt ca lách vật cản, ngẫu nhiên, đã có từ trước).
- **Còn kiểu cũ:** tranh dẫn truyện (intro).

## 0.101.14: tranh mở đầu và chân dung truyện vẽ lại bằng ảnh chibi
- **Ảnh mới (Gemini, anh gửi):** 12 tranh cảnh 16:9 (văn phòng 21:00, nộp đơn nghỉ việc, xe bán, tìm chỗ, ngày đầu mở quán, phòng trọ × nam / nữ) và 1 bảng 9 chân dung (Mẹ, Bà Tám, Anh Quân, Chị Vy, Bác Sáu, Chị Hạnh, Cô Hai, Anh Khoa, khách vội). Nguồn nằm ở `tools/art/story_src/`.
- **Đóng gói:** `tools/art/story_pack.py` bỏ viền giấy (khung trắng bản nam, giấy loang bản nữ), vá dấu sao Gemini ở góc dưới phải (chọn khối sáng gần đúng vị trí đó), cắt giữa đúng 16:9, ra `public/art/story/<cảnh>_<m|f>.jpg` 1280x720. Chân dung tách nền trắng bằng vùng trắng nối với mép (áo trắng bên trong nét viền được giữ), 400x400 bảng 256 màu như chân dung cũ → `p_<id>.png`, ghi `STORY_PNG` trong `portraitIds.ts`. Thư mục tranh còn 3 MB.
- **Code:** `Prologue.ts`, `EventPanel.ts`, `AlbumPanel.ts` đọc `.jpg`; `whoFile()` trả `.png` cho `story/p_x` có trong `STORY_PNG`, chưa có (Cô Út đồng nát, bảo vệ) giữ `.svg`; `DebtPanel.ts` dùng `p_me.png`, `p_hanh.png`. Khung tranh đổi 1080:680 → 16:9 (`.pro-art`, `.pro-artbox`, `.ev-art`). Đã xoá 12 SVG cảnh và 9 SVG chân dung cũ.
- **Tên quán trên xe:** tấm biển trên thân xe trong tranh nhỏ (≈9% bề ngang) nên phone đọc không ra. `.pro-cartname` giờ vẽ một tấm biển gỗ kem to hơn (17% x 17%) đè đúng chỗ, lệch riêng cho bản nữ (`[data-g="f"]`, `dataset.g` đặt trong `Prologue.show`); chữ co theo độ dài tên như cũ.
- **Test:** `phase29.spec.ts` kiểm 12 tranh + 9 chân dung tải được là ảnh thật (thay phép đếm bóng đổ của SVG) và đuôi `.jpg`; `phase31.spec.ts` sửa ví dụ `room_m.jpg` và đợi bảng sự kiện mở xong rồi mới đo chiều cao nút (đo giữa lúc phóng to làm test lúc đạt lúc trượt).
- **Cô Út đồng nát** dùng chân dung chibi có sẵn `chars/portrait_dongnat.png` (sự kiện `scrap` đổi `who`); `p_cout.svg` và `p_guard.svg` (không sự kiện nào dùng) đã xoá, không còn chân dung truyện nào vẽ bằng mã. Bảng còn thêm anh Tín giao hàng và nhóm bạn cũ nhưng chưa có sự kiện nào dùng nên chưa đóng gói.

## 0.101.15: bảng thực đơn nổi không che xe, mẹo màn pha chế không đè đồng hồ
- **Lỗi (TestFlight 13:30):** bảng "BUỔI SÁNG – XÔI ĐẬU XANH 15K" (bảng món của quán + thực đơn theo buổi) treo ở x=1961, đúng lên mép phải mái xe mới và che biển tên quán. `World.placeSpecialBoard`: dời sang cx=2108 (mép trái ≥ 1975, sát mái xe không đè), hẹp 300 → 270, nâng đáy 1384 → 1340 (dây treo tới 1348); đã chụp thử với 2 món + 1 món của quán.
- **Lỗi (màn pha chế):** mẹo lần đầu ("Kéo đồ thả vào ly…" + nút Đã hiểu) là phần tử `.tip` nằm trong luồng của thẻ toàn màn hình: đè lên đồng hồ / tai thỏ (không chừa vùng an toàn), và đẩy khung pha xuống nên hàng dưới (Đá, Muỗng khuấy, Đổ đi làm lại) bị cắt. `screens.css`: trong `.brew-full` mẹo thành lớp nổi `position: absolute` dưới `--safe-t`, không chiếm chỗ trong bố cục; nút Đã hiểu ≥ 44 px. Đã chụp thử với tai thỏ 59 px: hàng dưới đủ, mẹo nằm dưới đồng hồ.
- **Test:** brew047, phase8, devices0751c (iPhone 16 dọc) đạt.

## 0.101.16: nền tranh cho màn pha chế ngoài phố (bước 1 của màn pha chế mới)
- 8 ảnh anh vẽ (dọc 9:16 và ngang 16:9 × ngày / chiều / đêm / mưa) đóng gói ở `public/art/brew/street_<ngay|eve|night|rain>_<p|l>.jpg` (cắt đúng tỉ lệ, nén jpg ~430 KB mỗi ảnh).
- `BrewPanel.scene()` (Boot gán) chọn nền theo giờ (6–16:30 ngày, 16:30–19 chiều, còn lại đêm) và thời tiết (mưa nhẹ / mưa to → mưa); trong quán (`world.inside`) chưa có tranh nên giữ nền cũ. `setScene()` chèn hai lớp `.brew-bg-p` / `.brew-bg-l`, CSS bật theo chiều màn hình.
- Phiếu khách mờ nhẹ để thấy phố, mặt quầy trong suốt để lộ quầy gỗ trong tranh. Chưa đổi bố cục: khách đứng trong tranh và bàn tay góc nhìn thứ nhất chờ các ảnh B–E ở `docs/art/PHASE_88_PROMPTS.html`.
- Test: brew047, phase8, devices0751c (iPhone 16 dọc) đạt; đã chụp thử dọc (iPhone 15 Pro Max có tai thỏ) và ngang (844x390).

## 0.101.17: phòng trong quán vẽ lại bằng bộ tranh mới (phase 89, bước 1)
- 7 bảng anh vẽ (sàn, tường, quầy và thiết bị, bàn ghế, đồ trang trí, hiên) cắt tự động bằng `tools/art/iso2_pack.py` thành 91 món trong suốt (`tools/art/iso2_sprites`, không đóng vào game); `tools/art/iso2_to_iso.py` chọn món dùng, thu về ~1,6 lần kích thước phòng rồi ghi vào `public/art/iso/` + `iso.json` (cơ chế nạp cũ giữ nguyên).
- `Interior.ts`: sàn gạch bông và hai tường (mỗi tường hai tấm: trái tường trơn + cửa sổ chớp, phải tường trơn + cửa ra vào) là sprite thay cho hình vẽ bằng mã; quầy hai đoạn (pha phin + máy tính tiền), tủ bánh thay đoạn đầu khi mua, bếp gas khi mua, bàn gỗ, ghế nhựa đỏ / xanh xen kẽ, tủ mát, cây lá to, cây cọ, thảm, bảng phấn, kệ lọ, đồng hồ, tranh (khi mua), đèn lồng, sân khấu nhỏ khi có nhạc.
- Giữ nguyên lưới 7x7, vị trí bàn / ghế / quầy / lối đi, nên khách, người phụ, chủ quán, đường đi và ngoài phố không đổi. Bỏ tường thấp cột trụ quanh sàn (lối ra phố vẫn ở mép sàn như cũ, có nút "Ra phố").
- Sprite cũ không còn dùng (quầy, kệ, cửa sổ, bảng, cửa) đã xoá khỏi `public/art/iso`.
- Chưa làm: mở rộng phòng lên ~10x8 ô và dựng mặt kính, hiên, bậc cửa (phải đổi lưới đi lại, ShopFloor, lối ra); để bước sau nếu anh vẫn muốn rộng hơn.
- Test: phase65, 66, 67, 72 đạt (iPhone 15); đã chụp thử quán thường và quán đủ nâng cấp.

## 0.101.18: phòng trong quán rộng ra 10x7 ô, có khu ngồi chơi (phase 89, bước 2)
- Sàn: `tools/art/iso2_floor.py` mở phẳng mặt tấm sàn gạch bông của anh, lát lặp lại kiểu phản chiếu (khớp ở đường ron, lùi mép 5%) rồi chiếu lại thành sàn 10 x 7 ô; `iso2_to_iso.py` đưa vào game. Tường phải thành 3 tấm (trơn + bảng tên, cửa ra vào, cửa sổ chớp), tường trái giữ 2 tấm.
- Bên phải (gx 7 đến 10) là khu ngồi chơi: kệ sách sát tường, cây, ghế mây đôi, sofa góc, bàn thấp, thảm tròn, đèn thả; sân khấu nhạc sống dời sang đây (nhạc công ngồi ở `BAR_SPOTS.musician` = 8.9, 1.7). Bàn khách, quầy, tủ mát giữ nguyên chỗ.
- Hai lối ra phố ở mép sàn có bậc cửa: mép phải (gx 10,45, gy 3,5) và mép trước (gx 4, gy 7,45). Cửa vào của khách ở tường phải (gx 5,3).
- Roam: bỏ hộp va chạm tường thấp vô hình còn sót từ 0.101.17 (chủ quán trước đó bị chặn ở gx 7 mà không thấy tường); thêm hộp cho kệ sách, sân khấu, ghế mây, sofa, bàn thấp; `LAND_IN.x1` = 10,75.
- Camera trong quán: dọc thu nhỏ vừa bề ngang 1500, mặc định nhìn giữa phòng.
- Test: sửa `phase73` (đặt chủ quán cạnh ghế khách thay vì đi bộ qua sàn rộng) và `phase77` (lối ra ở gx 10,45); phase65, 66, 67, 72, 73, 75, 76, 77 đạt (iPhone 15); đã chụp ban ngày, tối có nhạc và màn ngang.
- Chưa làm: mặt kính, hiên, hàng rào gạch phía trước (cần đổi cảnh ngoài phố), khách ngồi ở khu ngồi chơi (hiện chỉ để trang trí).

## 0.101.19: sửa lỗi phố 2D sau lần thử TestFlight

- **Nhà dãy sau quá to:** `tools/art/world.py` đổi tỉ lệ nhà dãy sau từ 1.18–1.5 xuống 0.74–0.98, nhà xa từ 1.35–1.75 xuống 0.52–0.72 (đúng phối cảnh: xa thì nhỏ). Chạy lại sinh `back.svg` và `layers.json` (số nhà sau 7→12, nhà xa 5→10); lớp chính không đổi.
- **Nhân vật cũ còn sót:** khi một nhân vật chưa có ảnh dáng riêng (ngồi, sửa xe, vẫy lúc đang ngồi, bưng ly) game vẽ lại hình vector cũ. Nay dùng ảnh mới: ngồi / sửa xe = nửa thân trên của khung đứng hạ xuống mức ghế; bưng ly = khung đứng. (`src/world/Character.ts`.)
- **Xe ôm đứng khác xe ôm chở khách:** ảnh `moto_xeom` (và hai lớp phủ bánh) đổi màu: mũ xanh rêu, áo ghi, xe xanh mint, cho khớp chú Bảy đứng (mũ xanh rêu, áo gile ghi, xe `moto_park`). Mặt người trên xe vẫn là tranh cũ: nên vẽ lại một tranh chú Bảy chở khách (prompt vẽ bù).
- Chưa sửa: các chấm vàng bầu dục (cần ảnh chụp rõ), bố cục HUD.
- Test: phase87, phase75, street034 qua (13 test, iPhone 15).

## 0.101.20: nhà "Cho thuê" to hơn, màu vàng; chuẩn bị HUD chibi

- Nhà `h6` (mặt bằng cho thuê) phóng từ 390 lên 470 px bề ngang (cao 624), đổi hồng sang vàng bằng đổi tông màu tường (giữ hoa giấy, biển, cửa cuốn). Sửa `street2d.json` (bố cục) và `h6.png`, chạy lại `tools/art/world.py`. Lần chạy `street2d_pack.py` sau này sẽ ghi đè bố cục: cần giữ `width` của `h6` ≥ 470 trong `tools/art/world.py` / pack.
- HUD (ô lịch, thời tiết, tiền, uy tín, cài đặt, bảng nhiệm vụ, cần điều khiển, thanh menu) vẫn là vẽ bằng mã. Anh yêu cầu đồng bộ chibi: viết 5 bảng prompt Gemini ở `docs/art/PHASE_90_PROMPTS.html`; khi có tranh sẽ cắt và thay biểu tượng / khung trong `MasterUI` + CSS.

## 0.101.21: HUD vẽ lại chibi

- 5 bảng Gemini (biểu tượng, khung, nút Bán hàng + thanh dưới, nút / cần điều khiển, khung chung) cắt bằng `tools/art/hud_pack.py` (nguồn `tools/art/hud_src/`, không đưa lên git) thành 35 mảnh trong `public/art/hud/` (nền trắng → trong suốt, thu về cỡ dùng); thanh menu dưới `bar_nav.png` dựng lại 1584x330 (giữ rãnh nút Bán hàng và hai vạch chia, chỉ kéo giãn đoạn gỗ trơn).
- `src/ui/style.css` (khối Phase 90 cuối tệp): ô lịch, thời tiết, tiền, uy tín, bảng nhiệm vụ dùng khung chín mảnh trong `::before` (bố cục chữ giữ nguyên); nút "+" , ô tích, thanh tiến độ, nút bên phải (có dáng nhấn), nút Bán hàng (to hơn: 340u), thanh dưới, cần điều khiển + núm dùng tranh. Các biểu tượng `icon_weather_*`, `icon_money`, `icon_star`, `icon_settings` là SVG nhúng ảnh chibi nên mọi màn hình khác cũng đổi theo.
- Nút Bán hàng rộng 340u (cũ 278u): `tests/ui-layout.spec.ts` sửa theo.
- Chưa dùng: khung hộp thoại, ruy-băng, nút xanh / đỏ / kem, tab, vạch chia (bảng 5) — cần thay giao diện các bảng popup / màn hình (bước sau).
- Test: ui-layout, ux0331, devices0751b, devices0751d qua (iPhone 15).

## 0.101.22: bảng popup và hộp thoại chibi

- `src/screens/screens.css` (khối Phase 91 cuối tệp), dùng lại tranh trong `public/art/hud/`, không thêm tệp tranh mới:
  - `.card` (mọi bảng): khung gỗ `dlg_panel` chín mảnh trong `::before` (bóng đổ ở đó), lề trong tăng để chữ nằm trong khung
  - `.card .head`: ruy-băng `ribbon` ba mảnh, hai đuôi nhô ra ngoài khung; nút `.x` dùng `close`
  - nút `.btn` kem (`btn_cream`), `.btn.primary` và `.card .close` đỏ (`btn_red`); nút có màu riêng (danger, đáp án đúng / sai, chọn kiểu, quà, hội chợ...) giữ kiểu cũ
  - tab `.seg-btn` dùng `tab` / `tab_on` (chữ nâu trên tab đang chọn cho dễ đọc)
  - hộp thoại: `.dlg-box` khung gỗ, `.dlg-name` đỏ (xanh khi người chơi nói), `.dlg-choice` nút kem
  - chế độ tương phản cao: bỏ khung tranh, trả nền đặc + viền đậm như cũ
- Chụp thử Cài đặt, Túi đồ, Bản đồ, hội thoại (iPhone 15): chữ vừa khung, nút bấm >= 40px.
- Test: phase23, ui-layout, ux0331, devices0751b, devices0751d, phase16 qua (iPhone 15). `ux0331` 0.33.1 từng rớt một lần do đo kích thước lúc bảng đang phóng ra, chạy lại qua.

## 0.101.23: màn pha chế trong quán, dụng cụ và bàn tay chibi (phase 88, bước 2)

- `tools/art/brew_pack.py` (nguồn `tools/art/brew_src/`, không đưa lên git) cắt bộ tranh Gemini mới:
  - 7 nền trong quán `public/art/brew/inside_{day,eve,night,rain}_{p,l}.jpg` (dọc 1080x1920, ngang 1920x1080). Chưa có bản đêm dọc nên tạm chỉnh từ bản chiều dọc (tối, lạnh, giữ đèn ấm); vẽ lại sau thì thay tệp `inside_night_p.jpg`
  - 8 bàn tay `hand_{phin,kettle,stir,ice,cup,lid,bell,thumb}.png` (nền trong suốt)
  - 14 dụng cụ `prop_*.png`; 8 cái thay icon cũ `tool_{grinder,kettle,ekettle,crusher,sealer,cups,teapot,shaker,tray}.png` (ấm siêu tốc dùng ấm nhôm mới). Còn dư `prop_{phin2,papercups,straws,milkcan,spoon2,bin}` chưa dùng
- Ngoài phố: 8 ảnh nền anh gửi lại trùng bản đã dùng ở 0.101.16, giữ nguyên.
- `BrewPanel`: `scene()` có `inside` thì dùng nền `inside_*` (trước đây trong quán không có nền); `data-place` = inside / street. Hàng kệ và hàng máy trong suốt hơn để thấy tranh nền.
- Bàn tay hiện lên 1 giây khi làm thao tác: phin / bột vào phin, đun ấm, khuấy, xúc đá, dập nắp; khách tới quầy thì bấm chuông; giao ly thì đưa ly, ly Chuẩn thì giơ ngón cái. Tắt khi Giảm chuyển động hoặc hiệu ứng tắt; `brewPanel.cues` ghi lại cho test.
- Chưa làm: khách đứng chờ nhìn thẳng (mục D) và khung (mục E) chờ anh vẽ; bố cục kéo thả vẫn là bố cục cũ, sẽ đổi sang góc nhìn thứ nhất khi có đủ tranh.
- Test: brew047, fix067, devices0751, devices0751c, devices0751d qua (iPhone 15).

### 0.101.24 — Xe cà phê vừa tầm người, bỏ tấm giấy buổi, nhà cho thuê, cột điện

Phản hồi TestFlight: xe + mái + bảng phấn to hơn cả người, chủ quầy đứng bán bị che; tấm giấy "BUỔI SÁNG – XÔI ĐẬU XANH 15K" quá to; nhà CHO THUÊ nhỏ, cột điện đặt không hợp lý, người đi xuyên cột.

- `tools/art/world.py`: `STALL_K = 0.66` thu ảnh xe 4 cấp, hộp tên quán (`stall_brand`) và bảng phấn (giữ đáy-giữa); biển tên quán trong `World.ts` thu theo (220×44).
- `Boot.ts`: bỏ tấm giấy thực đơn theo buổi (`setSlotMenu(null)`); `phase60.spec.ts` cập nhật.
- Nhà `h6` (CHO THUÊ) phóng 1.22× giữ đáy; vùng chạm tự khớp. Cột điện cuối dời 3155 → 3800 (giữa UBND và Trạm y tế); vùng chặn quanh mọi cột rộng hơn (90×95) để người không đứng đè lên thân cột.
- Test: phase60, 46, 19, 3, street034, phase87, ui-layout đạt; `street037` thỉnh thoảng báo khách "arriving" chồng người đi bộ ở ~(1830,1758) giờ 7h (chồng thoáng qua, chưa rõ có do bản này).

### 0.101.25 — Ruột các bảng đồng bộ chibi

Phản hồi TestFlight: bên trong các mục (Trang trí, Sổ nhiệm vụ, Phòng trọ, Lịch mùa…) còn đồ hoạ cũ.

- `screens.css` (khối Phase 92): thẻ trong bảng (`.q-card`, `.daily-card`, `.dc-card`, `.ci-cell`, `.rm-item`, `.sv-row`…) đổi sang giấy kem + viền gỗ + bóng; thanh tiến độ (`.daily-bar`, `.rep-bar`, `.rm-track`) máng gỗ + ruột xanh bóng; tranh phòng và ô màu kiểu quầy có khung gỗ; chế độ tương phản cao giữ nền đặc.
- `QuestPanels.ts`: điểm danh dùng hình chibi `ic_money`, `ic_star`, `chk_on` thay emoji / dấu chữ.
- Còn hình vẽ bằng mã, chờ anh vẽ: 12 đồ trang trí + 10 quà truyện (`public/art/decor/*.svg`, dùng cả ở bảng lẫn trên phố), tranh phòng trọ (`roomSvg`), biểu tượng hộp / quà điểm danh. Prompt: `docs/art/PHASE_92_PROMPTS.html`.
- Test: phase63, devices0751b, ui-layout đạt.

## 0.101.26: đối chiếu 19 bảng mới, thêm dáng nói cho bác sĩ

Anh gửi 19 bảng Gemini nhờ xem có gì mới không trùng. Em so từng bảng với ảnh nguồn trong `tools/art/*_src/` (so điểm ảnh thu nhỏ):

- **16 bảng trùng hệt ảnh đã có, không thêm gì:** 5 bảng nhân viên quán (Tú, Ngân, Chị Hạnh, Khang, Mai = `staff_src/`, đã dùng từ phase 73), 4 bảng khách (cụ già, nhân viên văn phòng, nữ sinh áo dài, xe ôm xanh = `guest_src/`), 7 bảng đi bộ ngoài phố (Cô Ba có giỏ, mẹ bế con, nhân viên văn phòng nữ, nam sinh, người bán xe kính, công nhân = `street_src/ped_*.png`, đã cắt thành `public/art/walk/`).
- **4 bảng động tác mới (3 hàng x 4 khung):** bác sĩ, người đàn ông tạp dề xanh lá, hai người phụ nữ (tạp dề xanh lá + áo vàng; tạp dề đỏ mận + áo hoa).
  - **Bác sĩ:** đúng người đang đi trong game (kính, áo choàng trắng, ống nghe) nên dùng được. Em cắt hàng "nói" thành 2 dáng **nói** và **vẫy** (`public/art/walk/doctor_poses.png`, cùng cỡ khung đi bộ). Khi bác sĩ kiểm tra quầy và nói chuyện giờ có tay ra hiệu thay vì đứng yên. Hàng clipboard (viết) chưa dùng vì game chưa có lúc nào bác sĩ ghi chép.
  - **3 bảng còn lại không ghép vào người đã có:** áo quần khác bản đi bộ trong game (Khang đi bộ là tạp dề đen, Dì Chín đội nón lá, Cô Ba tạp dề kem), nên ghép vào sẽ đổi áo mỗi lần họ dừng lại. Em giữ ảnh gốc, chưa đưa vào game; muốn dùng thì cần bảng đi bộ cùng áo (hoặc thành 3 nhân vật mới).
- `tools/art/walk_pack.py`: thêm `STAND_SCALED` cho bảng dáng cắt từ khung đứng (bác sĩ). Nguồn: `tools/art/street2d_src/act/doctor.png` (bảng gốc), `street2d_src/poses/doctor.png` (2 dáng đã ghép).
- Kiểm tra: build OK; phase33, phase79, phase86 (7 test) đạt.

## 0.101.27: thêm 3 người bán hàng rong mới ngoài phố

3 bảng động tác Gemini chưa khớp ai (xem 0.101.26) giờ thành 3 nhân vật mới đi ngoài phố (tên tạm, anh đổi được):

- **Cô Năm (bán bánh)** đứng gần UBND, 6-11h và 15-19h. **Chú Tám (bán trà nóng)** đứng gần trạm y tế, 6-10h và 16-21h. **Cô Mười (bán rau quả)** đứng ở chợ, 7-12h. Hết giờ thì vào nhà (có cửa riêng, như Cô Sáu, Chú Năm).
- Mỗi người có dáng đứng (6 khung thở nhẹ), **nói**, **vẫy**, **bán hàng**, chân dung và câu thoại riêng; chạm vào là nói chuyện như người khác.
- `tools/art/npc_pack.py` (mới) tạo ảnh từ `street2d_src/act/{chutam,comuoi,conam}.png`; `walk_pack.py` thêm id vào `STAND_SCALED`.
- Kiểm tra: build OK; phase33, phase79, phase86 (7 test) đạt; ảnh chụp thử ở 3 chỗ đứng không đè vào đồ vật.

## 0.101.28: chân dung có 6 nét mặt cho 10 nhân vật

Anh gửi 10 bảng biểu cảm (mỗi người 6 nét: bình thường, vui vẫy tay, bực khoanh tay, giận chống nạnh, mời đưa tay, thưởng thức cầm ly). Em cắt thành chân dung vuông 400x400 nền trong suốt:

- **10 người:** Mai, ông Bảy, Chú Tư, Cô Ba, Nam, Lan, Minh (xe ôm xanh), Hoàng (áo sơ mi cà vạt), khách du lịch nón vải (`kh_dl1`), khách nữ váy hoa (`kh_dl3`). Nét "bình thường" thay chân dung nghiêng cũ ở mọi nơi (hội thoại, hồ sơ, sự kiện); 5 nét còn lại là `portrait_<id>_happy|grumpy|angry|offer|sip.png`.
- **Khung hội thoại** đổi nét mặt theo lời: kịch bản có thể ghi `mood` cho từng câu; nếu không ghi thì đoán (câu mở đầu "Chào", "Cảm ơn"… → vui; "làm ăn kiểu gì", "chậm quá"… → giận; "thôi mà", "chán"… → bực). Người không có bảng biểu cảm vẫn dùng chân dung cũ.
- Nguồn: `tools/art/emote_src/<id>.png`; chạy `python3 tools/art/emote_pack.py` để tạo lại (cũng ghi `src/data/portraitMoods.ts`).
- Kiểm tra: build OK; thử mở hội thoại Cô Ba / Mai / Hoàng thấy đúng ảnh, tải được; fix067, phase86 đạt.

## 0.101.29: bong bóng nói chibi, bé đi cặp không chồng đầu, khách mới không hiện đè người

- **Bong bóng lời thoại trên đầu người ngoài phố** dùng ảnh chibi từ bảng UI mới (`tools/art/hud_src/s6.png`, cắt bằng `tools/art/bubble_pack.py` ra `public/art/hud/bub_cream|bub_yellow|bub_red.png`, `tray.png`, `slot.png`, `slot_done.png`). Bong bóng kem = nói, vàng = nghĩ; giãn chín mảnh theo độ dài chữ, mũi đuôi chỉ vào đầu người nói. Chưa tải được ảnh thì tự về bong bóng cũ. Bong bóng đỏ, khay gỗ và hai ô tròn chưa dùng ở đâu (để dành cho cảnh báo / ô đồ).
- **Video 05:43:** hai bé đi cặp bị chồng đầu lên nhau (cách nhau 46) → nới ra 96 (test `classes035` sửa ngưỡng tương ứng).
- **Khách mới hiện ra ở mép phố** không còn đè lên người đang đi sẵn ở đó (thêm `Customers.occupied`). Test `street037` ("không ai đi xuyên qua người khác") vẫn thỉnh thoảng báo một cặp khách đang rời / đang tới đụng nhau gần quầy: lỗi cũ chưa dứt hẳn.
- Kiểm tra: build OK; minds035, classes035, phase79, phase86 đạt (7 test).

## 0.101.30 — Phase 92: đồ trang trí, quà truyện, Phòng trọ, icon điểm danh vẽ chibi
Anh gửi 5 bảng tranh (trang trí 12, quà truyện 10, tranh phòng trống, 7 đồ phòng, 4 icon điểm danh). Em cắt nền trắng (`tools/art/p92_pack.py`, nguồn `tools/art/p92_src/`, bóng đổ giữ lại mờ) rồi ghép:
- **22 món trang trí/quà truyện:** `public/art/decor/<id>.png` thay SVG cũ (xoá 22 tệp .svg); `decor.json` đổi kích thước và điểm chân theo ảnh mới. Đổi `.svg` → `.png` ở `World.ts`, `DecoratePanel.ts`, `BagPanel.ts`. Phố, bảng Trang trí và Túi đồ đều dùng ảnh mới.
- **Phòng trọ:** bỏ phòng vẽ bằng mã. Tranh phòng trống `public/art/room/room.jpg`, 7 món (`nem, quat, rem, den, tranh, cay, ke`) xếp chồng theo món đã sắm (`roomPic`, vị trí trong `ROOM_SPOT`); ban đêm tối đi, có đèn ngủ thì toả sáng. Mỗi dòng đồ có ảnh nhỏ. Test `phase49` đổi kiểm tra `img.rm-base`.
- **Điểm danh:** hộp cà phê hạt (ngày 2), hộp sữa đá (ngày 5), quà lớn (ngày 7) dùng `ci_beans / ci_milk / ci_gift`; `ci_coin` (túi tiền) chưa dùng vì tiền đã có icon HUD.
- Kiểm tra: build OK; phase13, phase49, phase63, phase86 đạt.

## 0.101.31 — Bỏ hết cột điện và dây điện
Anh yêu cầu bỏ hết cột điện để vẽ lại liền mạch sau. Gỡ 4 cột (`pole_0..3`) khỏi `layers.json` cùng vật cản dưới chân cột (người đi bộ không còn bị chặn) và quầng đèn tối quanh cột; xoá `props/pole_*.png`; xoá 48 đường dây điện trong `main_0.svg` và `main_1.svg`. Trong `tools/art/world.py` thêm cờ `NO_POLES = True` để lần sinh lại sau không đưa cột và dây trở lại. Cụm đèn giao thông ở vạch qua đường vẫn giữ (không phải cột điện). Test `phase3` bỏ kiểm tra thứ tự trước cột. Hết lỗi "đi xuyên cột điện".
- Kiểm tra: build OK; phase3 (sửa 2 số cũ: danh sách nhân vật và số ảnh, do 3 NPC mới từ 0.101.27), phase33, phase86 đạt; chụp phố xác nhận không còn cột và dây.

## 0.101.32: icon, logo, màn tải, màn chính vẽ lại chibi (Phase 93)

- Icon mới (web/PWA: `icon-512/192`, `favicon-64`, `icon-maskable-512`, `apple-touch-icon`; thêm `icon-1024.png` cho App Store). Icon App Store chỉ đổi khi gửi duyệt bản mới.
- Logo mới `ui/logo.png` (mái hiên + chữ GÓC PHỐ VIỆT + tách cà phê + hoa tím); `logo_emblem.png` để dành.
- Màn khởi động / màn tải: nền giấy kem + dãy nhà (`load_bg.jpg`), thanh tải tre + thanh xanh ngọc (`load_track/fill.png`), xe cà phê chạy theo thanh (`load_cart.png`), bảng mẹo dán băng keo (`load_tip.png`).
- Màn chính: nền góc phố chibi dọc (`menu_bg_p.jpg`) và ngang (`menu_bg_l.jpg`); ruy-băng khẩu hiệu; nút đỏ/kem/nhấn/tắt (`hud/mb_*.png`).
- Công cụ: `tools/art/p93_pack.py` (nguồn `tools/art/p93_src/`).

## 0.101.33: Cài đặt, Lịch mùa, Dự báo — ruột bảng chibi

- Khung, ruy-băng và nút của 3 bảng đã chibi từ Phase 91; bản này đổi phần ruột còn phẳng.
- Cài đặt: thanh trượt âm lượng là máng gỗ + ruột xanh bóng + núm tròn (`hud/joy_knob.png`); công tắc cùng kiểu; đường kẻ giữa các dòng là nét đứt nâu.
- Lịch mùa: thẻ mùa là tờ giấy tô màu theo mùa; "Thời tiết / Lượng khách" thành thẻ có dấu tick (`chk_on.png`); món của mùa và sự kiện là thẻ giấy kem / vàng viền đỏ cam.
- Dự báo: buổi hiện tại viền đỏ cam; dòng chú thích thành băng giấy nét đứt.
- Chỉ đổi CSS (`screens.css`, khối Phase 94), không đổi dữ liệu hay logic.

## 0.101.34: màn mở đầu, Quầy hàng, Chơi mới, thớt bánh mì (soi từ video 08:13)

- Màn mở đầu cốt truyện: nền giấy + dãy nhà (`load_bg.jpg`), thẻ là bảng gỗ `dlg_panel`, tranh có khung gỗ, nút "Tiếp" đỏ và nút "Bỏ qua" / lựa chọn kem kiểu chibi (trước: nền tím tối, thẻ phẳng, nút đỏ sẫm).
- Bảng Chơi mới: ô nhập tên có viền gỗ; nút Nam/Nữ là thẻ giấy kem.
- Quầy hàng: nút "Pha chế" bớt rộng, giá xuống dưới tên khi chật nên tên món không còn bị bóp thành 3 dòng; thẻ món dùng thẻ giấy kem.
- Nút "Cô Ba" (vào quán) dùng nút đỏ chibi.
- Màn làm bánh mì: thớt gỗ có viền và vân; thùng "Bỏ đi làm lại" bằng gỗ thay cho xám phẳng.
- Chỉ đổi CSS (khối Phase 95 trong `screens.css`).
- Còn cần vẽ (ghi vào báo cáo cho anh): xem phần "Còn kiểu cũ".

## 0.101.35: vỉa hè, đường nhựa, vạch qua đường, decal mặt đất vẽ lại chibi (Phase 94)
- Ảnh Gemini (`tools/art/p94_src/`: sidewalk, road, zebra, decals) → `tools/art/p94_pack.py` ghi `sidewalk.jpg` (gạch 3 tông, mép bó vỉa), `brick.jpg` (vỉa hè bên gần), `road.jpg` (8 chu kỳ vạch kẻ, lật gương liền mạch), `zebra.png`, 12 `decal_*.png`, và viết lại phần mặt đất trong `street2d.json`; sau đó chạy `python3 tools/art/world.py`.
- Vạch qua đường: ảnh gốc dựng đứng và xoè quạt, nhưng người băng đường từ vỉa hè xuống nên vạch phải nằm ngang → tách từng vạch, nắn thẳng, xoay 90°, xếp đều (6 vạch).
- Decal (cánh hoa, lá, rêu, nứt, ô nhảy lò cò, vết cà phê, sỏi, vũng nước, nắp cống, gạch cảnh báo người khiếm thị cạnh vạch qua đường) rải theo danh sách `DECALS` trong `p94_pack.py`.
- Test: phase1, phase33, phase86 qua (10).

## 0.101.36: cân bằng uy tín; trang giới thiệu đổi giao diện theo game chibi
- **Cân bằng uy tín (anh yêu cầu):** mốc điểm các cấp hạ từ 45 / 140 / 300 / 550 xuống **40 / 90 / 180 / 300** (`src/core/Reputation.ts`). Mở mặt bằng (giấc mơ có quán) cần uy tín **Lv.2** thay Lv.3 (`DREAM.needRep`, tức 40 điểm thay 140). Mô phỏng 90 ngày: chơi đều tay đạt Lv.5 vào ngày ~16 (trước 20+). Test cũ chỉnh theo: phase11 (mốc, 310 → 200), phase24 (cận dưới ngày đạt Lv.5 20 → 12). Qua: phase11, 12, 13, 22, 24, 26, 28, 50, 65, 66, 69.
- **Trang giới thiệu (`web-only/`):** làm lại giao diện theo game: tranh phố màu nước làm nền đầu trang (`w-hero-l/p.webp`), logo game (`w-logo.webp`), thẻ giấy khung gỗ (`w-panel.webp`), ruy-băng tiêu đề, nút đỏ / kem như trong game, huy hiệu số bước, bong bóng lời nhắn, mái hiên sọc ở menu và chân trang. `site.css` viết lại (phần mùa / ngày lễ giữ nguyên), `?v=20261216a` ở cả 8 trang và `tools/wrap-privacy.mjs`. Chụp lại 10 ảnh `shot-1..10` từ game 0.101.35 (`tests/site-shots.spec.ts` + `tools/site_shots.py`), thêm mục tính năng "Phố Hiên Nhà vẽ tay", nhật ký cập nhật thêm "Bản kế tiếp" và bản 1.14, ghi chú Lv.2 trong hướng dẫn. Chép sang kho `goc-pho-viet-site` bằng `npm run sync:site`.
- **Prompt vẽ bổ sung:** `docs/art/PHASE_96_PROMPTS.html` (bàn làm bánh mì, thanh hướng dẫn / bong bóng mẹo, phiếu món và ly nước).

## 0.101.37: màn pha chế dùng tranh Phase 96; ảnh trang giới thiệu chụp lại
- **Tranh Phase 96 (anh vẽ, 3 tờ Gemini):** `tools/art/p96_pack.py` tách nền, cắt từng món (theo thành phần liên thông, món dài tràn ô vẫn nguyên) và ghi vào `public/art/items/`. Thay icon: `tool_board` (thớt), `tool_loaf` (ổ bánh vàng), `ing_pate`, `ing_cha`, `ing_dochua`, `tool_sauce`, `ing_egg` (chảo trứng), `tool_tray` (khay), `tool_cups` (ly), `tool_phin` (phin nhỏ giọt). Giữ thêm 17 món chưa dùng dưới tên `p96_*.png` (bánh cháy, bánh xẻ, bánh mì hoàn chỉnh, bánh gói giấy, thùng gỗ, bếp than, rau thơm, chai nước tương, phiếu món 1 và 2, ly cà phê đen / hai lớp / đá / nắp vòm, hũ tip, chuông).
- **Giao diện:** khung gợi ý (`.brew-hint`) là tấm gỗ vẽ tay, bong bóng lời khách (`.bs-bubble`) là tờ giấy ghi (`public/art/brew/ui_plank.png`, `ui_note.png`); trạng thái xanh "dừng" và đỏ "quá tay" vẫn đổi màu như cũ.
- **Chưa nối vào code:** ly theo trạng thái (cà phê đen, hai lớp, đá, nắp vòm), bánh cháy / xẻ / gói, hũ tip, chuông, nút tròn gỗ / xanh, thanh tiến trình và mũi tên gỗ (có sẵn trong `tools/art/p96_src/ui.png`).
- **Trang giới thiệu:** chụp lại 10 ảnh `shot-1..10` từ bản game mới (`tests/site-shots.spec.ts`, tách ảnh mở đầu và ảnh trong game thành hai test).

## 0.101.38: xe cà phê lớn hơn; trang giới thiệu: menu chibi, responsive, ảnh hướng dẫn chụp lại
- **Xe cà phê:** `STALL_K` 0.66 → 0.82 (`tools/art/world.py`, chạy lại `world.py`): xe và bảng phấn lớn hơn, mái xe vẫn không che biển SỬA XE CHÚ TƯ.
- **Menu trang giới thiệu:** thanh gỗ vẽ tay (`w-wood.webp`), mỗi mục là tấm nhãn giấy kem có đinh tán (`w-mb-cream.webp`), mục đang xem màu đỏ (`w-mb-red.webp`) giống nút màn chính của game; cờ ngôn ngữ thành nút tròn viền gỗ. Từ 1000 px một hàng, dưới đó hai hàng (logo + cờ, rồi các mục; dưới 600 px hàng mục cuộn ngang). Thanh menu thẳng hàng với phần nội dung (`--wrap`). Nút cờ 40 px trên điện thoại.
- **Responsive:** kiểm tra 390 / 768 / 1024 / 1440 px cho cả 8 trang: không tràn ngang; mục chạm >= 44 px trên điện thoại; `scroll-padding-top` đủ chỗ cho thanh menu mới.
- **Ảnh hướng dẫn (`g-*.webp`, 40 ảnh):** chụp lại từ game chibi mới bằng `tests/guide-shots.spec.ts` (6 ảnh trong quán) và `tests/guide-shots2.spec.ts` (các bảng còn lại), đổi sang WebP 480 px bằng `tools/guide_shots.py` (vẽ số 1-6 lên `main_map`, vòng khoanh lên `main_sell` và `main_shop`).

## 0.101.38: xe cà phê lớn hơn; trang giới thiệu chibi toàn bộ
- **Xe cà phê:** `STALL_K` 0.66 → 0.82 (`tools/art/world.py`, chạy lại `world.py`); xe vẫn nằm dưới biển SỬA XE CHÚ TƯ, không che.
- **Thanh menu trang giới thiệu:** thanh gỗ (`w-wood.webp`) có dải mái hiên, nút giấy có đinh tán của menu game (`w-mb-cream.webp`, `w-mb-red.webp` cho mục đang xem), cờ ngôn ngữ thành nút tròn viền gỗ; điện thoại / iPad dọc chia hai hàng (logo + cờ, rồi dải nút), từ 980 px một hàng.
- **Responsive:** kiểm 390 / 768 / 1024 / 1440 px cho cả 8 trang, không trang nào tràn ngang.
- **Ảnh trang Hướng dẫn:** 40 ảnh `g-*.webp` chụp lại từ game chibi (`tests/guide-shots2.spec.ts` + `guide-shots.spec.ts`, đổi bằng `tools/guide_shots.py`; màn chính có số 1 đến 6, Bán hàng / Cửa hàng có vòng đỏ).

### 0.101.39 — Trang giới thiệu: icon chibi, menu thả xuống, ruy-băng

- Bỏ toàn bộ emoji, thay bằng icon chibi lấy từ tranh game (`web-only/i-*.webp`).
- Điện thoại: nút Menu thả xuống (lưới 7 mục), không còn thanh kéo ngang.
- Ruy-băng tiêu đề (h2 và đầu trang con) căn giữa, chữ nằm giữa thân băng, không tràn mép.
- Kiểm tra 390/768/1440: không tràn ngang, không ảnh lỗi.

### 0.101.40 — Chân trang chibi

- Chân trang: bảng gỗ như thanh menu, link là nhãn kem, ghi chú trên giấy cuộn, logo tròn; nút lên đầu trang đỏ viền kem.
- Mẹo trong game dùng khung giấy chibi; hỏi đáp có nút tròn kem viền gỗ.

### 0.101.41 — Hướng dẫn chơi: Chill và mục 8

- Ảnh chụp "Câu cá" cũ bị hỏng (chụp nhầm màn chính): chụp lại đúng 3 trò Chill (câu cá, ném vòng, đá cầu), thêm vào mục 7.
- Mục 8 đối chiếu mã: giấc mơ mặt bằng Lv.2 và 2.000.000đ (trước ghi Lv.3, 5.000.000đ), thêm xe hai 10.000.000đ/chi nhánh, Nâng cấp quán, Kế hoạch lớn; bỏ chữ "từ bản 1.14/1.15/0.83/0.84" và rút gọn.

### 0.101.42 — Rà soát trang giới thiệu theo game

- Chân trang: logo, câu giới thiệu, 7 nhãn điều hướng, nút App Store, email hỗ trợ, ghi chú hư cấu © 2026.
- Hướng dẫn: bảng mở khoá uy tín viết lại đúng mã (Lv.2 bạc xỉu, mở mặt bằng; Lv.3 trà đào, xe hai; Lv.4 chị Hạnh, chi nhánh, tip), bỏ chữ "từ bản 1.14", Kế hoạch lớn ghi đúng, thêm 3 ảnh mục 8.
- 28 ảnh bảng chụp lại bằng phố 2D mặc định (trước chụp nhầm phố nhìn chéo tuỳ chọn): `tests/guide-shots2.spec.ts` thêm `noiso: true`.
- Nhật ký: mốc uy tín mới 40/90/180/300.

## 0.101.43: thùng gỗ ở màn bánh mì; prompt vẽ Phase 97
- **Thùng "Bỏ đi làm lại"** (màn bánh mì) dùng ảnh thùng gỗ chibi `p96_bucket` (có sẵn từ Phase 96) thay hộp xám vẽ bằng CSS; nhãn thành miếng giấy kem dưới thùng.
- **Kiểm tra lại phần "Còn kiểu cũ":** thanh gợi ý gỗ và bong bóng giấy có ghim đã dùng ảnh từ 0.101.37 (`ui_plank`, `ui_note`), nên không cần vẽ lại. Các bảng nhiều chữ đã có khung, ruy-băng, nút +/− và nút kem / đỏ; chỉ còn thẻ vật phẩm, khung chân dung, hàng tim, tab khu phố, ghim "Bạn đang ở đây" và mặt thớt / mặt bàn bếp là hình phẳng.
- **Prompt vẽ bổ sung:** `docs/art/PHASE_97_PROMPTS.html` (bảng A: 12 món thẻ, khung, tab cho các bảng; bảng B: 7 món bàn bếp bánh mì gồm thớt lớn, mặt bàn, kệ, ray treo, khay, gạch tường). Chờ anh vẽ rồi mới cắt và ghép.

## 0.101.44: chân trang web gọn lại
- **Chân trang (8 trang):** bỏ hàng 7 nút liên kết vì trùng thanh Menu phía trên (trên điện thoại làm chân trang dài và rối). Còn logo, nút App Store, email, hai liên kết chữ nhỏ (Góp ý & hỗ trợ, Quyền riêng tư) và dòng bản quyền. Chuỗi `?v` đổi thành `20261216o`; `privacy.html` tạo lại bằng `wrap-privacy.mjs`.
- **Nút liên kết ra web trong game:** xem 0.101.45 bên dưới.

## 0.101.45: nút liên kết ra trang web trong Cài đặt
- **Cài đặt:** thêm mục "Về game" (dưới Ngôn ngữ) gồm 3 nút: Trang web, Hỗ trợ, Riêng tư. Bấm mở trình duyệt của máy (`window.open`, iOS mở bằng Safari) tới `https://ngthanhphonglife-dotcom.github.io/goc-pho-viet-site/`, `support.html`, `privacy.html`. Không có nút tới trang Ủng hộ tác giả (tránh vướng quy định thanh toán của App Store). Có bản dịch tiếng Anh (About the game / Website / Support / Privacy).
- **Quyền riêng tư:** không đổi cách xử lý dữ liệu (người chơi tự bấm, game không gửi gì đi); chính sách không đổi.
- Thử: bấm "Hỗ trợ" mở cửa sổ mới; bố cục 3 nút một hàng trên iPhone 15.

## 0.101.46: rà soát tràn chữ/viền toàn game + tranh Phase 97

- Anh vẽ 2 sheet (thẻ/khung/tab và bàn bếp), cắt bằng `tools/art/p97_pack.py` thành 23 ảnh trong `public/art/ui97/`. Đã dùng: khung tròn quanh ảnh chân dung (đặt SAU ảnh để không che mặt), trái tim, bảng đen và dải quầy ở màn bánh mì. Chưa dùng: thẻ/ổ khoá/tab/ghim (kéo giãn bằng border-image sẽ méo góc).
- Công cụ `tests/audit_overflow.spec.ts` mở ~37 panel ở 390x844, 375x667, 844x390 và báo chữ bị cắt, chữ tràn khung, chữ đè nhau, tràn ngang. Chạy: `AUDIT_OUT=/tmp/x AUDIT_ALL=1 AUDIT_SIZE=390x844 npx playwright test tests/audit_overflow.spec.ts`.
- Sửa: hàng nút Dream bị cắt nút thứ 4 (nay xuống dòng, 2 nút một hàng); tiêu đề dài ("Cơ quan, đơn vị phường") đè nút X (nay tối đa 2 dòng, chừa chỗ cho X); thẻ Bản đồ/Nợ/Kế hoạch bị chật chữ (nút xuống dưới chữ khi hẹp); ô sao uy tín "200" tràn viền ở HUD; chip vai trò hẹp lại; từ dài ở màn hình 320px.
- Còn lại (không sửa, theo thiết kế): nhãn thùng "Đổ đi" rộng hơn chỗ 3–4 px; màn rang ở 320px hơi chật.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi

## 0.101.47: trả lại gạch vỉa hè nền cam

- Anh thấy gạch cam trước đó đẹp hơn, còn gạch kem của 0.101.35 nhìn quá to và không hợp. Đã khôi phục `sidewalk.jpg`, `brick.jpg` cũ (1200 px) và chỉnh lại `street2d.json` (`ground` + 8 mảnh vỉa hè bước 1200). Đường nhựa, vạch qua đường nằm ngang và decal mặt đất của Phase 94 giữ nguyên.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi

## 0.101.48: sửa kéo giãn gạch vỉa hè, gỡ gạch dẫn đường, chụp lại ảnh web

- Game đọc `public/art/world/layers.json` (không phải `street2d.json`): bản 0.101.47 mới chỉ trả ảnh cam cũ nhưng mảnh vỉa hè vẫn khổ 1876 px nên ảnh 1200 px bị kéo giãn ~1,56 lần, gạch trông to. Đã sửa `layers.json`: 8 mảnh vỉa hè khổ 1200, bước 1200 (cả `street2d.json` cũng khớp).
- Gỡ hai decal `decal_tactile` (gạch vàng dẫn đường) ở mép vỉa hè vì nhìn lạc quẻ; bỏ khỏi `tools/art/p94_pack.py`.
- Chụp lại ảnh trang web từ bản này: `tests/site-shots.spec.ts` (10 ảnh) và `tests/guide-shots.spec.ts` + `guide-shots2.spec.ts` (42 ảnh Hướng dẫn); trang Cập nhật, Tính năng, Hướng dẫn đã khớp bản mới.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật

## 0.101.49: màn pha chế dùng gạch men Phase 97, sửa màn ngang

- Thảm pha (`.bd-mat`) dùng `public/art/ui97/tile.png` (gạch men xanh–kem) thay cho màu xanh phẳng; nhãn "Kéo ly vào đây" có nền kem, thanh đo mức rót nằm trên nền nâu để chữ không chìm trên gạch.
- Màn ngang: khung khách + thẻ công thức chỉ cao vừa nội dung (trước đó kéo hết chiều cao, trống cả cột); nút Huỷ và ? nằm ngay dưới thẻ công thức, không đè lên bước 3–4.
- Chụp lại ảnh trang web (10 ảnh giới thiệu + 42 ảnh Hướng dẫn) từ bản này.
- Chưa dùng: kệ gỗ, thanh móc, khay men, giấy ghim cho các khung nhỏ trong màn pha (khung xám–xanh ở hàng nguyên liệu và hàng máy vẫn còn kiểu cũ).
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh)

## 0.101.50: kệ gỗ cho màn pha chế

- Hàng nguyên liệu (tab Đường, Sữa đặc…) và hàng máy (máy xay, ấm, máy xay đá, máy dập nắp) nay đặt trên kệ gỗ `public/art/ui97/shelf.png`, bỏ khung xám–xanh cũ; chừa chỗ để nhãn và nút không bị kệ che. Đã chụp kiểm ở 390x844, 375x667 và ngang.
- Còn chưa dùng: thanh móc (`rail`), khay men (`tray`), giấy ghim (`board_paper`/`pin`) cho màn pha; khung "Giá phin/Tay cầm" bên trái vẫn kiểu cũ.
- Chụp lại ảnh trang web (10 + 42 ảnh) từ bản này.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh)

## 0.101.51: sửa lỗi hiển thị trên phố

- Mái vải của xe cà phê (`canopy_0..3`) tách thành hai sprite: phần vải (xếp lớp 1380, sau lưng người bán) và phần quầy + cột (xếp lớp 1534, trước người bán), nên người bán thấy đủ đầu mà chân vẫn nằm sau quầy. Hàng cắt `CANOPY_CUT` trong `World.ts`.
- Người phụ quán đứng ở dx ±82 (trước là ±150, lọt sang tiệm sửa xe và đè cột mái).
- Lá rơi (`Vfx.ts`) vẽ hình lá nhọn có gân thay cho đốm bầu dục.
- Nút trò chuyện/"Xe cà phê Góc Phố" (`.interact`) đổi sang nền kem, viền gỗ; thẻ Hướng dẫn (`.tut`) nền đặc; nút ca làm của người phụ xuống dòng cân đối.
- Chụp lại ảnh trang web (10 + 42 ảnh) từ bản này.
- Chính sách quyền riêng tư: bỏ đoạn "Trang web" nói về GitHub Pages/Netlify (cả tiếng Việt và Anh, ở `public/privacy.html`, `web-only/privacy.html` và kho site); đổi "Cập nhật lần cuối" thành 16/12/2026. Không đổi cách xử lý dữ liệu nên mục Quyền riêng tư trong App Store Connect giữ nguyên.
- README: đã cập nhật; chính sách riêng tư: đã sửa (bỏ đoạn lưu trữ trang web); trang web giới thiệu: đã cập nhật (ảnh)

## 0.101.52: sửa lỗi khách ngồi, người đi xuyên nhà và xe

- Khách ngồi ghế: lưới đi coi ghế đẩu là vật cản nên khách dừng cách ghế một đoạn rồi ngồi lơ lửng, chỉ còn nửa người. Nay khi tới nơi khách được đặt đúng chỗ ghế (`Customers.ts`) và vẽ ngay dưới ghế đẩu (`Character.zBias`), nên ghế che phần chân.
- Mai (nhân vật ngồi sẵn ở ghế số 0) ẩn cố định khi quán có bàn ghế (trước đây chồng lên khách).
- Chỗ đứng đầu hàng chờ dời sang phải bàn ghế (x +90, trước đây nằm sau bàn nên bị che nửa người); các chỗ sau dời theo, cách nhau ≥130 ngang để chạm đúng người. Cập nhật `tests/phase8`, `phase19b`.
- Người phụ quán đứng cách người bán ±96.
- Vùng đi bộ nâng mép trên từ y 1304 lên 1340 (người chơi và khách không còn đứng lọt vào cửa nhà, gara chú Tư); vật cản thân xe cà phê rộng hơn (1540–1905) để không đi xuyên xe.
- Bảng đen thu còn 62% (bốn kiểu `chalkboard_*`), giấy món treo dời xuống theo; bỏ hộp đồ nghề đỏ (`toolbox`) cạnh chú Tư.
- Chụp lại ảnh trang web (10 + 42 ảnh) từ bản này.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh)

## Trang web: menu và chân trang kiểu mới (16/12/2026, không đổi bản game)
- Menu: thanh giấy kem phẳng, chữ nâu rõ, trang đang xem là viên thuốc san hô, hai cờ ngôn ngữ gộp một nút; bỏ tấm gỗ loang và nút gỗ. Bố cục máy tính không còn tràn phải; menu thu thành nút "Menu" từ 1119px trở xuống.
- Chân trang: nền nâu cà phê đặc, chữ kem đậm, hai cột (giới thiệu và nút tải bên trái, liên kết và thư góp ý bên phải), dòng bản quyền ngăn bằng đường kẻ.
- Laptop 14" (1920×~960 ở 100%): tiêu đề, thẻ giấy và nút tải vừa một màn hình đầu trang chủ (cỡ theo chiều cao màn hình).
- Hướng dẫn chơi: mục lục dính bên trái trên màn hình rộng, thẻ hai cột (thẻ lẻ trải hết hàng), ảnh minh hoạ xếp lưới gọn; nội dung 10 mục rà lại, thấy đủ so với game, không cắt.
- Cập nhật: dòng thời gian, mục "Bản kế tiếp" chuyển từ ba đoạn dài sang năm gạch đầu dòng ngắn.
- `site.css` đổi nên chuỗi `?v=` thành `20261216q` ở 8 trang và `tools/wrap-privacy.mjs`. Đã kiểm tra không tràn ngang ở 360–1920px, hai ngôn ngữ, cả 8 trang.
- README: không đổi (không đổi bản game); chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật.

## 0.101.53: bàn pha chế rót nước thật
- Rót ấm nước, sữa đặc, sữa tươi, trà, bình lắc: đồ rót tự nghiêng tới đúng miệng ly (hoặc phin, bình lắc, thớt), có **dòng nước thật** nối từ miệng ấm xuống mặt nước, chảy bằng vệt sọc chuyển động, có gợn sóng chỗ rơi; màu dòng theo đồ đang rót (nước sôi trong xanh, sữa trắng, trà vàng).
- Mực nước **lên dần trong lòng ly** (ly thon xuống đáy, các lớp theo thứ tự đã cho vào), mặt nước gợn khi đang rót.
- Ly trên thảm đổi từ cọc ly xếp chồng sang **một chiếc ly đơn trong suốt**; phin đặt đúng cỡ trên miệng ly; nắp và đá khớp miệng ly mới.
- Luật pha, lượng rót, vạch vàng, chấm điểm không đổi (chỉ đổi phần hiển thị).
- Chụp lại ảnh màn pha chế trên trang web.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh màn pha chế)

## 0.101.54: người ngồi lên ghế, chủ quán không đi xuyên xe
Soi từ video quay trên máy anh (17/12 06:15).
- **Khách ngồi ghế đẩu ngồi phía sau ghế** (lơ lửng, ghế vẽ đè lên): người ngồi nay vẽ **trước** ghế/bàn, hông hạ xuống đúng mặt ghế nên ngồi LÊN ghế; áp dụng cả 3 cấp bàn ghế (`Seat.z`, `Character.zFloor`, `Character.seatLower`). Trước đây ghế vẽ đè lên thân người ở mọi cấp, riêng cấp 1 trở lên cả bộ bàn ghế (`seats_1..3`, foot 1690) che luôn người ngồi.
- **Chủ quán đi xuyên xe cà phê:** vật cản của xe chỉ là một dải mỏng dưới gầm (y 1504–1540), còn thân xe và quầy đi xuyên được. Nay vật cản phủ cả thân xe (`layers.json`: `cart.boxes` = [1540,1418,1905,1540]), phía sau quầy (y 1340–1418) vẫn đi được. Chủ quán rời quầy **bước ra cạnh xe** (bên trái sau quầy rồi đi xuống), quay lại cũng vào bằng đường đó; mọi người đi bộ và khách cũng không cắt qua xe nữa. Người phụ quán đứng cố định cạnh chủ quán nên không đi xuyên.
- Chụp lại ảnh App Store (iPhone, iPad) và ảnh trên trang web.
- Kiểm tra: phase4, phase5, phase7, phase8, phase19b, phase41, phase43, phase51, full052, street034, street037 đều qua.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.55: chủ quán và người phụ nằm gọn dưới mái xe
Soi từ ảnh chụp trên máy anh (17/12 07:30, khoanh quanh xe).
- Đầu và mũ của chủ quán và người phụ **đè lên mái vải sọc** của xe (nhìn như xuyên mái): người đứng trong xe nay nhỏ lại 20% và hạ xuống 8 đơn vị (`STALL_K`, `STALL_DY` trong `StaffView.ts`; `Character.kVis`, `Character.dyVis`) nên đầu nằm dưới mái, không còn đè lên sọc. Chủ quán rời quầy thì lớn dần về cỡ thường.
- Người phụ đầu tiên đứng bên phải chủ quán (chỗ trống), không còn đứng sau máy pha làm máy che mặt; người thứ hai mới đứng bên trái.
- Chụp lại ảnh App Store và ảnh trang web.
- Kiểm tra: phase4, phase8, phase41, phase51, street037 qua.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.56: bỏ ghế đen cũ cạnh chú Tư
- Bỏ chiếc ghế đẩu đen kiểu cũ (`stool_tu`, hình vẽ cũ) đặt cạnh chú Tư sửa xe: xoá khỏi `layers.json`, chú Tư vẫn ngồi sửa xe như cũ.
- Soi lại người đứng trong xe sau 0.101.55: chủ quán và người phụ đứng dưới mái vải, không đè lên sọc mái (ảnh anh gửi 08:09 vẫn là bản trước 0.101.55; kiểm tra số bản ở Menu chính).
- Chụp lại ảnh App Store và ảnh trang web.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.57: chặn chỗ đứng dưới bánh xe cà phê
- Video 08:56 của anh: đi lên xuống gần xe, nhân vật đứng ngay dưới bánh xe nên thân người đè lên bánh và thùng xe, trông như đi xuyên.
- Thêm một khối chặn dưới bánh xe (`cart.boxes` thứ hai: x 1556–1730, y 1540–1584) nên chân nhân vật luôn cách bánh xe ≥ 45 px; khách xếp hàng (y 1592) và ghế khách không bị ảnh hưởng. Đường đi lên/xuống vẫn qua phía trái xe (hành lang sau quầy giữ nguyên).
- Test: phase4, 5, 8, 19b, 41, 43, 51, street034, street037, full052 đều qua.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.58: người phụ, khe cạnh xe chú Tư, khung hướng dẫn chibi
- Người phụ thứ hai dời khỏi chỗ máy pha (slot trái dx −96 → −158) nên không còn bị máy che mặt.
- Video 11:33 của anh: người chơi lách qua khe giữa đuôi xe máy chú Tư và xe cà phê rồi bước lên bánh sau xe máy. Thêm khối chặn `cart.boxes` thứ ba (x 1496–1545, y 1340–1420) bịt khe đó; người chơi ra vào quầy bằng lối bên phải (đã chạy thử đi và về); mép phải khối chặn thân xe nới 1905 → 1920 cho xe cấp 3.
- Khung "Hướng dẫn 1/4" (`.tut`) vẽ lại chibi: nền giấy `hud/dlg_panel`, nhãn bước `btn_red`, nút Bỏ qua `btn_cream`, chữ nâu như HUD.
- Test: phase4, 5, 8, 19b, 25, 27, 29, 43, 51, 61, fix067, street034, street037, full052 qua; `ux0331` (nút Cài đặt cao 39,6 px < 40) lỗi từ trước, không liên quan.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.59: mở lại lối đi trái, tách xe máy chú Tư khỏi xe cà phê
- Anh báo (12:20): bản 0.101.58 chặn không đi qua trái được và đi xuống vẫn đè lên xe. Em gỡ khối chặn khe (0.101.58) vì nó nhốt người chơi trong quầy.
- Gốc lỗi: đuôi xe máy chú Tư (`bike_fix`, ảnh rộng tới x 1532) chạm mép trái xe cà phê (1540), nên chỗ lách qua luôn đè lên xe máy. Dời `bike_fix` sang trái 70 px (x 1310 → 1240), dời chú Tư theo (CX+250 → CX+180, cả `StreetLife.ts` và `schedules.ts`, chỗ trú mưa CX+300 → CX+230).
- `bike_fix` đổi từ `solid` mỏng sang `boxes` [1278,1345,1436,1412] để người chơi không đi ngay trên bánh xe máy: đi trái từ quầy thì dừng ở đuôi xe máy, bấm xuống là qua khe giữa đuôi xe máy và xe cà phê rồi ra phố (đã chạy thử: trái, xuống, rồi trái dọc phố; `goTo` (1000,1440) cũng tới).
- Test: phase2, 3, 4, 5, 8, 19b, 29, 32, 41, 43, 51, 59, street034, street037, full052 qua; `phase14` (2 bài) lỗi y hệt ở bản trước, không liên quan.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.60: bàn pha chế làm lại, bước 1 (anh gửi 2 video 12:24 và 12:27 làm mẫu)
Anh chê bàn pha cũ xấu, lộn xộn, có bàn tay giả, thiếu trình tự và hiệu ứng; video mẫu là game quầy cà phê: mỗi máy một chỗ cố định, bước nào cũng có chỗ sáng để chạm, có số bước. Anh chọn: chạm đúng chỗ sáng, giữ bàn gỗ hiện tại xếp lại gọn, dùng tranh chibi có sẵn trước.
- **Bỏ hẳn bàn tay giả** (`handCue` chỉ còn ghi lại thao tác, không vẽ ảnh `hand_*`; CSS ẩn `.brew-hand`).
- **Chạm / giữ đúng chỗ sáng:** món đang sáng chạm một cái thì bay tới chỗ làm kèm hạt sáng (`fly`, `burst`). Đồ rót (ấm, sữa đặc, sữa tươi, trà, nước cốt dừa, bình lắc rót) **giữ tay yên** tại món đang sáng 0,24 giây thì tự nghiêng tới ly/phin/bình, dòng nước chảy tới khi buông (vẫn phải buông đúng vạch vàng); muỗng giữ tay thì tự khuấy; bình lắc giữ tay thì tự lắc. Kéo thả bằng tay vẫn dùng được, mọi luật pha và chấm điểm không đổi.
- **Chỗ nhận cũng sáng** (`bd-next-to`): ly, phin, bình lắc... nhấp nháy vàng cùng món nguồn.
- **Biểu ngữ số bước** ở đáy: vòng tròn đỏ ghi số bước hiện tại + việc cần làm; xong một bước thì có tiếng "ting" và dòng bước nảy lên.
- **Bàn gọn hơn:** máy / chỗ để không dùng trong món này (xay đá, dập nắp, giá phin, tay cầm, máy pha...) và đồ không dùng được ẩn hẳn thay vì mờ đi; chỉ còn đồ của món.
- Test: brew047, phase7, 8, 9, 12, 21, 25, 26, 43, 45, 46, 49 (lỗi một lần, chạy lại qua), 60, 69, fix067, devices0751, devices0751d qua.
- **Chưa làm (bước sau, chờ anh xem bản này):** đổi hẳn bố cục sang một hàng máy cố định kiểu quầy đá hoa của video mẫu, vẽ thêm tranh máy / khay (nếu anh muốn vẽ bằng Gemini em soạn prompt), hiệu ứng hơi nước và âm thanh riêng cho từng máy.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.61: bàn pha chế làm lại, bước 2 (làm từng bước theo lời anh)
- **Một cách pha mỗi lần:** món cà phê có hai đường (phin / máy pha) nên bàn trước đây bày cả hai. Giờ mặc định chỉ bày phin (ấm, giá phin, máy xay); nút nhỏ "Đổi sang máy pha" ở góc phải kệ mới hiện tay cầm, cây nén, máy pha và ẩn ấm / giá phin (nút mờ đi và không đổi được khi đã làm dở). Món trà, sinh tố... không có nút.
- **Đã thử bằng tay thật cả món trà đào, cà phê sữa, bạc xỉu, trà tắc** (chạm hoặc giữ tay vào món đang sáng, không kéo): trà đào pha trọn từ ly tới khách ra "Tuyệt hảo". Sửa 3 chỗ thử ra:
  - Bình lắc giữ tay không tự lắc (thiếu chỗ nhận) → đã tự lắc.
  - Chạm lâu hơn 0,6 giây trên món sáng bị báo "Thả vào đúng chỗ" → nay tính là chạm.
  - Tới bước dập nắp, ly không sáng để đưa vào máy → nay ly sáng, chạm ly là vào máy dập nắp, rồi giữ nút Dập nắp.
- Test: brew047 (thêm bấm nút đổi sang máy pha trước khi dùng tay cầm), phase4, 5, 7, 8, 9, 12, 19b, 21, 25, 26, 41, 43, 45, 46, 49, 51, 60, 69, fix067, devices0751, devices0751d đều qua.
- **Chưa làm (bước 3):** hiệu ứng hơi nước, nhỏ giọt, rung máy xay và âm thanh riêng từng máy; màn làm bánh mì chưa đụng tới.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.62: đường và vỉa hè vẽ lại sạch, bỏ mảnh lơ lửng trên trời, người phụ dùng hình chibi mới
- **Đường / vỉa hè:** gạch vỉa hè, dải gạch gần camera và mặt đường trước bẩn (cỏ dại, nắp cống xám, vết ố). Vẽ lại bằng `tools/gen_pavement.py` (gạch đỏ đất sạch có viền, bờ đá, nhựa đường xám ấm, vạch kẻ đều), ghép lật ngang / dọc vẫn khít. Bỏ các vết bẩn (nứt, rêu, sỏi, lá, vết cà phê, vũng nước) khỏi `layers.json`; giữ cánh hoa, ô nhảy, nắp cống.
- **Mảnh lơ lửng trên trời:** `congan.png` và `cho.png` có mảnh rời (lốp xe, giỏ trái cây) ở mép trên, hiện giữa trời. Đã xoá vùng alpha rời, chỉ giữ toà nhà.
- **Người phụ bán:** khi pha chế mà không có dáng riêng thì trước đây hiện hình cũ (đầu tròn không mặt). Nay luôn dùng khung đứng chibi mới, nhún nhẹ theo nhịp tay. Cả hai người phụ đứng trong xe (bỏ chỗ đứng ngoài hè bên trái xe).
- **Xử lý ở 0.101.63:** hình xe trong Sổ trật tự, bàn khách ngồi; vỉa hè bẩn quanh hai nhóm người đi bộ. Khung tiêu đề Sổ nhiệm vụ cùng kiểu chibi với các bảng khác, chờ anh chỉ rõ chỗ cũ.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.63: đường và vỉa hè vẽ lại như ngoài đời; Sổ trật tự dùng xe chibi; bàn ghế khách không còn đè nhau
- **Vỉa hè và mặt đường như ngoài đời** (`tools/gen_pavement.py`, bản 0.101.62 sạch nhưng vẫn kiểu hoạt hình): gạch lát vuông terrazzo ấm có hạt đá, khe vữa, bó vỉa bê tông; nhựa đường sẫm có hạt đá, vệt bánh xe, mảng vá và vết nứt mảnh, rãnh bê tông sát vỉa; vạch kẻ giữa đường và vạch qua đường là sơn trắng sạch (đã bỏ vạch rách mép cũ). Gạch gần camera dùng cùng kiểu (3 hàng, lật dọc khớp). Ghép gương ngang vẫn liền mạch.
- **Sổ trật tự khu phố:** hình xe các lực lượng vẫn là SVG vẽ phẳng cũ; nay dùng ảnh chibi (`LawPanel.ts`).
- **Bàn ghế khách ngồi (cấp 3):** bàn dài đặt đè lên ghế của bàn tròn nên bốn khách chồng nhau và một người bị cột biển che. Dời bàn dài sang trái cột biển (`seats_3.png`, `layers.json`, vị trí ghế `Boot.seatList`, `tools/art/world.py`).
- Test: phase4, 5, 8, 12, 19b, 32, 33, 41, 43, 51, 86 qua; `phase82` rớt do kiểm `menu_iso.jpg` (màn chính đã đổi từ 0.101.32, test cũ).
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.64: khách ngồi đủ người, bớt nóng máy, chạy được iOS 15 cũ, sửa nút về phố, chữ bong bóng rõ hơn
Từ video 21:13 và các đánh giá / email trên App Store (xem `claude/web-phase86-report-latest.md`).
- **Khách ngồi bị cụt nửa người:** khách chưa có ảnh ngồi đủ chân nên trước đây chỉ vẽ nửa thân trên đặt lên ghế. Nay khách nhận ly xong **đứng uống cạnh ghế, quay mặt vào bàn**, cầm ly, đủ người (`Customers.ts`, `SEAT_STAND`). Giữ nguyên bàn ghế, số chỗ, gọi thêm, dọn bàn. Khi nào có ảnh ngồi chibi cho khách thì đổi lại ngồi.
- **Máy nóng (đánh giá "Nóng"):** mặc định mới là chất lượng **Vừa** (tối đa 2 điểm ảnh, thay vì 3) và **30 khung hình**; màn nét (≥2x) tắt khử răng cưa. Người đã lưu cài đặt cũ ở mức Cao / 60 được hạ một lần (cờ `heatV`), ai tự chỉnh sau đó được giữ nguyên. Cài đặt vẫn đổi lại được.
- **Không vào được game trên iPhone XS iOS 15.1 / iPhone 6s Plus:** gốc là mã dùng tính năng Safari chưa có ở iOS < 15.4 / 16.4: (1) biểu thức chính quy có lookbehind `(?<=…)` ở `i18n/index.ts` (Safari từ iOS 16.4: máy cũ báo lỗi cú pháp, cả mã game không chạy, màn trắng); viết lại cắt câu bằng hàm tay `splitSentences`; (2) `structuredClone` (iOS 15.4+) ở `GameState.ts`, `save.ts`: thay bằng `deepClone` (`core/clone.ts`, dự phòng JSON); (3) đơn vị CSS `dvh` (iOS 15.4+) ở 18 chỗ: đổi sang biến `--dvh` (dùng `dvh` khi có, `vh` khi không, và tự đo `innerHeight` ở `ui/viewport.ts`). Mục tiêu triển khai iOS của app vẫn là 15.0. Chưa thử được trên máy iOS 15 thật: nhờ hai người phản hồi thử lại bản này.
- **Nút "Đi tới Phố Hiên Nhà" không nhúc nhích khi quầy ở công viên:** phố Hiên Nhà không có điểm đến riêng nên "đi tới" = về sau quầy, mà quầy đã dời. Nay đứng trước chỗ đặt quầy gốc (`Boot.travel`). Test `phase19b` thêm ca này.
- **Chữ dễ đọc, bớt rối:** chữ trong bong bóng lời thoại to hơn (30 → 36, khách 28 → 34), đậm và đen hơn; tối đa 2 bong bóng người qua đường cùng lúc; số người qua đường tối đa 6 → 4 (`CROWD_MAX`).
- Test sửa theo mặc định mới: phase23, phase27, phase51 (khách "idle" thay "sit"), phase19b.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (chụp lại ảnh)

## 0.101.65: người qua đường không đi xuyên bàn ghế

- Video 21/12: người đi phố lướt sát / chồng lên chân bàn ghế dưới phố (bàn tròn + ghế xanh, ghế đỏ + bàn ca-rô). Ô chặn khớp với bàn nhưng phần ghế vẽ nhô xuống dưới ô.
- `StreetLife.pad`: dải đệm 38 px phía trước (nam) và 30 px hai bên mỗi ô bàn ghế sát làn đi bộ; `steer()` coi dải đó là vật cản (wall / navHit) nên người qua đường đi lệch xa hơn.
- Test mới `tests/phase86_seatpad.spec.ts`: 3 phút giả lập đám đông, 0 lần chồng lên bàn ghế, khoảng cách tối thiểu ≥ 44 px.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.66: mặt tiền quán ngoài phố

- Ảnh anh gửi 21/12: khi mặt bằng đã thành quán, mặt tiền là hộp kem vẽ bằng mã (cửa kính xanh, cửa nâu) đè lên căn nhà vàng chibi, lệch trái so với cửa cuốn; ghế đá `bench_r` và bàn ghế đỏ trước cửa che chân cửa.
- `World.placeShop`: bỏ hộp kem; mở luôn cửa cuốn của căn nhà (lòng quán ấm: quầy, kệ, đèn treo), mái hiên sọc và bảng hiệu căn giữa cửa (x 3042); giàn giáo "đang sửa sang" cũng căn lại. Ghế đá `bench_r` ẩn khi mặt bằng đã ký / mở; bỏ bộ bàn ghế trước cửa.
- Còn lại: trong quán nhìn chéo vẫn là kiểu cũ; anh chọn hướng A (mặt cắt ngang 2D), đang chờ duyệt ảnh mẫu.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.67: trong quán nhìn ngang (mặt cắt 2D), bước 1 + 2 + 3

- Video 21/12: trong quán là phòng nhìn chéo kiểu cũ, nhỏ, lệch phong cách chibi ngoài phố, đồ chồng nhau, người bé, trắng loè khi đổi cảnh. Anh chọn hướng A: mặt cắt ngang 2D. Anh nhờ Gemini vẽ phòng trống, quầy, bộ bàn ghế và bộ đồ trang trí.
- Ảnh Gemini được cắt nền và tách từng món (29 sprite, `public/art/room2/`, ~2,8 MB). Nền phòng 1080 x 1977 (JPG). Quầy tách làm hai lớp (đồ trên quầy / mặt đá và thân gỗ) để chủ quán và nhân viên đứng **giữa** hai lớp: thấy nửa thân trên sau quầy.
- `src/world/SideRoom.ts` (mới): cùng giao diện với `Interior` (hit / nearby / tripTo / errand / roam / doorPush / layout / panBy / release / setTextures) nên Boot dùng chung. Người là `Character` chibi (bảng đi bộ, dáng ngồi, nói, vẫy), tỉ lệ theo độ sâu y; zIndex = y của chân.
- 5 bàn (2 cột chừa lối giữa, bàn 5 ở giữa hàng trước), mỗi bàn 2 ghế; khách vào từ cửa (làn sau, lối giữa hoặc mép ngoài, rồi tới ghế), ngồi bằng dáng ngồi chibi, ra về đi ngược lại. Bong bóng món + thanh kiên nhẫn, ly bẩn, đĩa món, bóng bay tiệc, nốt nhạc, vòng tiến độ giữ như cũ.
- Chủ quán: đi bằng cần điều khiển (trượt dọc bàn, quầy; vòng qua đầu phải quầy để ra khỏi chỗ sau quầy), bưng món / lau bàn tới cả 10 ghế, về quầy. Đẩy cần lên phía cửa 0,3 giây là ra phố (không còn bước đổi cảnh 1 giây trắng: chỉ còn mờ 0,35 giây).
- `World`: `isoRoom` (phòng nhìn chéo, còn dùng cho phố nhìn chéo) + `side` (phòng mới); `interior` là getter chọn theo `inside`. Vào quán chỉ nạp ~3 MB ảnh quán mới (không nạp bộ ảnh nhìn chéo ~vài chục MB) nên vào quán nhanh hơn. Quay lại phòng cũ: `localStorage["gpv.room.iso"] = "1"` (bước 4 sẽ xoá hẳn).
- Test: `tests/phase86_sideroom.spec.ts` (khách ngồi đúng ghế, chạm khách, bưng tới 10 ghế, đi tự do không xuyên bàn, đẩy cửa). Test các phase cũ 65–82 ép dùng phòng cũ (`helpers.boot` đặt `gpv.test.isoroom`), sẽ chuyển dần ở bước 4.
- Còn lại (bước 4): xoá phòng nhìn chéo trong quán, đổi các test cũ; khách chỉ 5 bộ có dáng ngồi riêng (ban_nam, ban_nu, chutu, mai, ongbay), các bộ khác ngồi bằng nửa thân trên.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.68: trong quán nhìn ngang chỉnh tỉ lệ

Video 21/12 cho thấy khách ngồi quá to, đè lên bàn, bong bóng chồng nhau. Thu nhỏ người (PH 340→255), đồ nội thất (FURN 1.2→0.86), dời lại 5 bàn và chỗ ngồi (SEAT_DX 112), tăng vùng sàn phía trước; chủ quán và người phụ đứng sau quầy to thêm tối đa 32% để thấy nửa thân trên. Test phase86_sideroom và phase84 qua.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chỉ chụp lại ảnh)

## 0.101.69: quầy trong quán sát đáy màn hình

Anh muốn quầy gần màn hình (phía người chơi) thay vì dựa tường sau. Quầy dời xuống y 1950 (sát đáy phòng, ngay trên thanh menu), chủ quán và người phụ đứng phía sau (trên) quầy, thấy nửa thân trên. 5 bàn xếp lại: hàng trên 3 bàn (x 235 / 560 / 885, y 1535), hàng dưới 2 bàn (x 300 / 820, y 1670). Đường đi mới: hành lang trước quầy (y 1800), hành lang giữa hai hàng (y 1600), lối giữa x 560; khách vào theo làn sau rồi xuống khe giữa bàn 1 và 2. Bỏ vùng cấm sau quầy (không còn tường sau). Bong bóng món so le theo ghế chẵn / lẻ để bớt chồng nhau. Tủ bánh đặt trên quầy; mèo, cây, sân khấu dời cho khỏi hành lang.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chỉ chụp lại ảnh)

## 0.101.70: khách ra quầy gọi món; tiếng và hiệu ứng pha chế

Học từ game Tiny Coffee Shop Story (anh gửi video 21/12): khách đi tới quầy gọi món, nhận ly ở quầy rồi mới đi ngồi.
- **Luồng quầy (chỉ phòng nhìn ngang):** `ShopFloor.counterMode`; khách mới có `slot` (0..2, tối đa 3 người đứng ở quầy), đi từ cửa theo hành lang phải tới ô quầy, đứng gọi món (bong bóng món + thanh kiên nhẫn như cũ). Chạm khách (hoặc nút "Phục vụ ở quầy") thì đưa ly có sẵn trên khay hoặc pha ngay; nhận xong khách cầm ly tự đi về ghế qua hành lang giữa các bàn (`fromSlot`, `SideRoom.route`). Gọi thêm lần hai vẫn ở bàn, chủ quán bưng ra như cũ. Người phụ phục vụ ngay ở quầy (không đi ra bàn).
- Chủ quán đứng ở đầu phải quầy (HOME 850,1928), người phụ ở đầu trái và đầu phải để không chắn khách.
- **Tiếng pha chế mới (`Sfx.ts`, tổng hợp bằng Web Audio):** `grind` (xay hạt), `shot` (chiết espresso), `froth` (đánh sữa), `crush` (xay đá), `seal` (dập nắp, kèm "ting"), `tamp` (nén cà phê), `clink` (đặt ly), `latch` (khoá tay cầm). Thay các tiếng mượn tạm (xay = khuấy, chiết = nhỏ giọt, dập = chạm).
- **Hiệu ứng:** khi giữ máy (xay, chiết, đánh sữa, xay đá, dập) cứ 0,45 giây có hạt bốc / rơi trên ly; dập nắp xong có sao bắn quanh ly.
- Test: `phase86_sideroom` viết lại theo luồng quầy; brew047, phase21, 26 (hai ca cuối), 60, 61 qua. `phase26` ca đầu vẫn rớt (giới hạn hạt khói 60 so với 34 do chất lượng mặc định Vừa từ 0.101.64, không liên quan).
- Còn lại: hộp thoại gọi món có nút trả lời kiểu "Cho tôi một ly… / Được!", bàn ghế kéo thả (bước 2), sân hiên, sự kiện Giáng sinh.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chỉ chụp lại ảnh)

## 0.101.71: sắp xếp bàn trong quán bằng kéo thả

- **Nút "Sắp xếp"** (dưới nút Ra phố, chỉ trong quán nhìn ngang) bật chế độ sắp xếp: khách tạm nghỉ, mỗi bàn có vòng xanh; kéo bàn tới chỗ mới (lưới 10 px, bàn đổi cỡ theo độ sâu), thả là lưu. Bấm "Xong" để mở quán lại.
- **Luật đặt bàn (`SideRoom.canPlace`):** trong khoảng sàn y 1520–1860, không sát tường, không đè bàn khác, không vướng quầy / chỗ khách đứng ở quầy / tủ lạnh / lối ra vào, và **mọi ghế, mọi ô quầy, chỗ chủ quán vẫn tới được từ cửa** (BFS trên lưới). Vi phạm thì vòng đỏ và báo lý do; thả vào chỗ sai thì bàn về chỗ cũ.
- **Lưu:** `CafeState.tablePos` (5 vị trí), áp lại mỗi lần vào quán; chưa kéo thì dùng vị trí mặc định.
- **Tìm đường A* (lưới 20 px, rút gọn đường):** thay các đường đi cố định (hành lang giữa, khe giữa bàn) bằng tìm đường tự động cho khách vào / ra, khách từ quầy đi về ghế, chủ quán và người phụ bưng / dọn; có bộ nhớ đệm, xoá khi bàn đổi.
- Phiếu món ghi "Quầy" cho khách đang đứng ở quầy.
- Test: `tests/phase86_arrange.spec.ts` (kéo bàn, lưu, từ chối đè bàn / vào quầy, bưng tới cả 10 ghế, đường khách không xuyên bàn); phase86_sideroom qua.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chỉ chụp lại ảnh)

## 0.101.72: chuyển game sang chỉ chơi màn hình ngang; phòng trong quán rộng

Anh muốn chỉ chơi ngang để có nhiều diện tích làm. Phố, menu, bảng pha chế và các bảng khác vốn đã có bố cục ngang (media query ≥ 6:5), nên việc chính là trong quán và cấu hình xoay máy.
- **App iOS:** `Info.plist` (nhánh `app-capacitor`) chỉ còn `LandscapeLeft` / `LandscapeRight` cho iPhone và iPad, iPad thêm `UIRequiresFullScreen` (App Store bắt buộc khi không hỗ trợ đủ hướng). Web: `manifest.webmanifest` `"orientation": "landscape"`; màn hình đang dọc hiện lời nhắc "Xoay ngang điện thoại để chơi" (`#rotate`, class `need-land`; test tắt bằng `gpv.test.norotate`).
- **Phòng trong quán rộng 2880 x 1977** (trước 1080 x 1977): `tools/gen_room_wide.py` dựng từ ảnh phòng cũ (nay là `tools/art/room_src.jpg`, không còn nằm trong `public/`): sàn gạch chiếu lại theo phối cảnh nhẹ hơn, tâm giữa phòng, tường vữa và ván ốp lặp theo chu kỳ, hai đầu tường trái / phải (lật), hai cửa sổ và cửa ra vào dán từ ảnh gốc. Ảnh 1,2 MB. Nếu anh nhờ Gemini vẽ phòng ngang thật thì thay `room_wide.jpg` và chỉnh vị trí đồ.
- **Bố cục mới:** cả bề rộng phòng vừa khít màn hình (k = bề rộng / 2880), đáy phòng ở 82% chiều cao, trên thanh menu. Quầy ở góc dưới bên phải sát cửa (x 1700–2260), chủ quán ở đầu phải quầy, khách ra quầy chỉ vài bước; 5 bàn xếp rộng ở nửa trái và giữa (x 560–1460), còn nhiều chỗ để kéo bàn; tủ lạnh, giá sách, cây, mèo, sân khấu nhạc dời theo. Bảng tên quán, đồng hồ, tranh dời xuống phần tường thấp vì phần trên của phòng bị cắt trên điện thoại.
- **Nút:** cần điều khiển và nút "Phục vụ ở quầy" trong chế độ ngang trước đây bị luật CSS sau ghi đè (đè lên cột nút bên phải); nay dùng `#controls .joystick / .interact`: cần điều khiển ở góc dưới trái, nút tương tác dời sang trái cột nút.
- **Tìm đường:** lưới A* rộng 142 x 32 ô (trước 52 x 32); luật đặt bàn: vùng cấm quanh tủ lạnh và cửa theo toạ độ mới.
- **Ảnh cửa hàng:** iPhone chụp ngang 2868 x 1320 (`tools/store/playwright.config.ts`, vùng an toàn trái / phải 59), iPad vẫn ngang 2752 x 2064; ảnh 09 đổi thành "trong quán" (thay ảnh cơ quan, đơn vị).
- Test: `playwright.config.ts` thêm dự án "iPhone 15 ngang (844x390@3)"; `phase86_sideroom`, `phase86_arrange` qua cả dọc lẫn ngang (toạ độ cập nhật); `phase0` manifest đổi sang "landscape".
- **Trang web giới thiệu:** ảnh game chụp ngang (840 x 388, hướng dẫn 800 x 370), khung điện thoại ngang, `site.css` chỉnh lại lưới và cỡ khung, chuỗi `?v=20261221a`; "Bản kế tiếp" ở `cap-nhat.html` và `tinh-nang.html` ghi quán nhìn ngang, chơi màn hình ngang, kéo thả bàn (vi + en).
- Test: `phase0` ca "Master UI sắc nét" ở màn dọc rớt vì backing store 780 so với 1170 (rớt cả ở bản trước thay đổi này: mặc định chất lượng Vừa, 2 điểm ảnh, từ 0.101.64), không liên quan.
- Chưa làm: dọn phòng nhìn chéo cũ (bước 4), sân hiên, sự kiện Giáng sinh.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh ngang, chữ)

## 0.101.73: phố ngang gần hơn; phòng trong quán dựng lại đúng khổ ngang

Video 21/12 (iPhone ngang 2868 x 1320): phố còn nhỏ, vỉa hè trống; trong quán sàn gạch quá to, trần bị cắt, bàn ghế bé. Anh nhờ tối ưu phố cho màn ngang và vẽ lại trong quán cho màn ngang.
- **Phố ngang:** `LAND_VIEW_H` 1900 → 1650, `LAND_FOCUS` 0.52 → 0.56: nhân vật, xe, biển hiệu to hơn khoảng 15%, bớt dải vỉa hè và mặt đường trống.
- **Phòng mới 2400 x 1000** (`tools/gen_room_land.py` → `public/art/room2/room_land.jpg`, thay `room_wide.jpg`): mặt cắt ngang đúng tỉ lệ màn hình. Trần gỗ + xà, thanh gờ, tường vữa, ván ốp, 3 cửa sổ, cửa ra vào (dán từ ảnh gốc thu 1/2), sàn gạch hoa dựng mới bằng mã (kem, teal, đất nung, nhạt hơn) chiếu phối cảnh thật, gạch nhỏ ~28 px trên điện thoại. Thấy trọn tường và sàn, không còn cắt trần.
- **Bố cục:** quầy góc dưới phải (x 1520–2020), 3 ô khách đứng gọi món, chủ quán đầu phải; 5 bàn xếp thoáng nửa trái (hàng trên y 650, hàng dưới y 800), bàn ghế to hơn (FURN 0.9), người cao 235 px phòng (PH); bảng tên quán, đồng hồ, tranh, đèn lồng treo giữa các cửa sổ; tủ lạnh sau quầy; cây, mèo, sân khấu ở bên trái. Bong bóng món to hơn (190 x 62, chữ 31).
- **Luật / đường đi theo toạ độ mới:** sàn đi được y 520–985, lưới A* 116 x 25, vùng đặt bàn y 600–880, cửa ở (2195, 530), tốc độ `SPEED` 290.
- Test: `phase86_sideroom`, `phase86_arrange` qua cả dọc lẫn ngang (toạ độ cập nhật).
- Chưa làm: bảng nhiệm vụ chính còn che góc trái phố khi chơi ngang (có nút thu gọn).
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh chụp lại)

## 0.101.74: quầy trong quán to hơn, vào giữa sàn (bản 1/3 dựng lại trong quán)

Anh gửi video game Tiny Coffee Shop Story và nhờ vẽ lại trong quán vẫn chibi nhưng theo kiểu đó (quầy, pha chế...). Làm 3 bản: (1) phòng + quầy lớn, khách đứng sau quầy quay mặt ra; (2) cận cảnh khách ở quầy: chân dung lớn, khung thoại, nút trả lời, phiếu món; (3) màn pha chế từng bước rồi đặt ly lên khay.
- **Bản 1:** quầy rộng 730 px (trước 500), x 1100–1830, dời vào giữa sàn; máy pha, máy tính tiền, tủ bánh thấy rõ hơn. 3 ô khách đứng sau quầy (x 1224 / 1465 / 1706, y 790) nên chỉ lộ đầu và vai như game tham khảo; chủ quán đứng đầu phải quầy; nhân viên / bồi bàn ở hai đầu quầy; 5 bàn xếp lại nửa trái (300/680/1060 hàng trên, 480/860 hàng dưới).
- Ảnh App Store số 09: chờ thông báo "Vào quán!" tắt hẳn trước khi chụp.
- Test: `phase86_sideroom`, `phase86_arrange` (toạ độ quầy mới) qua cả ngang lẫn dọc.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh chụp lại)

## 0.101.75: cận cảnh khách ở quầy (bản 2/3 dựng lại trong quán)

- **Cảnh mới** (`src/ui/CounterScene.ts`, CSS cuối `style.css`): chạm khách đang đứng ở quầy thì hiện cận cảnh: nền quầy đá cẩm thạch (`art/brew/inside_day_l.jpg`, phủ kín màn hình, mặt quầy luôn trong khung), chân dung khách lớn sau quầy (nhép nhẹ khi nói), khung thoại chữ chạy. Trình tự: "Chào mừng quý khách!" → khách gọi món (câu cũ "Cho một ly … nha!") → nút trả lời ("Được rồi!" / "Có ngay ạ!" / "Dạ, em làm liền!") → phiếu kẹp giấy "Đơn số N" kèm hình ly + tên món → vào pha như cũ. Đưa ly: ly hiện trên quầy, "Mời bạn dùng!" → khách "Cảm ơn!" → khách nhận ly, tính tiền như cũ. Chạm khung để bỏ qua chữ chạy / câu; không có tiếng thoại (anh dặn).
- `Boot.floorTap`: chỉ dùng cảnh cho khách ở ô quầy (`slot`), kiểm hết nguyên liệu trước khi mở cảnh; khách bỏ đi trong lúc cảnh chạy thì trả ly về khay; `busyScene` chặn chạm khách khác. Số đơn `orderNo` tính lại mỗi lần vào quán.
- Test: `tests/phase86_counter.spec.ts` (chào, gọi món, trả lời, phiếu, đưa ly, tiền tăng); các test cũ tắt cảnh bằng `gpv.test.nocscene` (`helpers.boot`, bật bằng `cscene: true`). Cũng bổ sung bản dịch tiếng Anh các câu mới và lời nhắc xoay ngang (thiếu từ 0.101.72, làm rớt phase23 English).
- Bản 3 còn lại: màn pha chế từng bước (cối xay → tay cầm → nén → máy espresso → nước nóng → đá → rót ly) rồi đặt ly lên khay.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh chụp lại)

## 0.101.76: mặt tiền quán khi khai trương hết dính cái cũ

- Anh báo: ngoài phố, khi khai trương quán mới còn dính phần cũ. Soi ra: ảnh căn nhà có sẵn cửa cuốn đóng và bảng "CHO THUÊ" (rộng cx ± 168, cao y 1100–1343 theo toạ độ phố), còn lòng quán vẽ bằng mã chỉ rộng 284 và cao tới 1272, nên hai bên và dưới vẫn lộ nan cửa cuốn.
- `World.placeShop` (stage open): vẽ lại phủ kín khung cửa cuốn (344 x 300): lòng quán ấm, bảng thực đơn nhỏ, máy pha, đèn treo, kệ lọ, quầy gỗ, bậc thềm đá che chân cửa; mái hiên sọc 11 sọc căn giữa cửa; bảng hiệu giữ nguyên.
- Test: phase50 (mặt tiền theo giai đoạn) qua; kiểm bằng ảnh chụp trước / sau ở phố 2D.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh chụp lại)

## 0.101.77: sự kiện Giáng sinh (theo ngày thật của máy)

- **Thời gian:** 20/12 đến 01/01 theo ngày thật (không theo ngày trong game, vì Giáng sinh không nằm trong năm 28 ngày của game). `src/core/Xmas.ts` (`xmasOn`, `claimXmas`); test tắt bằng `gpv.test.noxmas` (`helpers.boot`, bật bằng `xmas: true`).
- **Phố:** dây đèn nhỏ nhiều màu, vòng thông có nơ đỏ và quả cầu treo dọc phố (`World.drawDeco`, kiểu `xmas`), tuyết trắng rơi (dùng lại hạt cánh hoa, số hạt theo chất lượng). Sự kiện của mùa trong game (Tết, Trung Thu, Lễ hội) vẫn được ưu tiên về trang trí.
- **Quà:** mỗi mùa lễ nhận một lần 50.000đ và +3 uy tín, tự nhận khi vào game kèm thông báo "Giáng sinh vui vẻ!". Lưu trong `seasons.claimed` ("xmas-2026"; 01/01 vẫn tính mùa của năm trước). Không nhận khi đang hướng dẫn đầu game.
- Test: `tests/phase86_xmas.spec.ts` (giả ngày 24/12: có đèn + tuyết + quà một lần; giả ngày 20/11: không có). Không thêm dữ liệu rời máy nên chính sách riêng tư không đổi.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (mục "Giáng sinh" ở Bản kế tiếp, vi + en)

## 0.101.78: Giáng sinh cả trong quán

- Anh hỏi "còn mở quán thì sao": từ 20/12 đến 01/01 trong quán cũng có không khí lễ. `SideRoom.drawXmas`: dây đèn nhiều màu chạy dọc tường trên, ba vòng thông có nơ đỏ ở khoảng tường giữa các cửa sổ, hai ngôi sao vàng treo. Cùng điều kiện ngày thật với phố (`xmasOn`); test tắt mặc định (`gpv.test.noxmas`) nên ảnh App Store và ảnh trang web không đổi.
- Kiểm bằng ảnh chụp trong quán (quầy giữa sàn): đèn, vòng, sao không đè cửa sổ, đồng hồ, bảng tên quán.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi

## 0.101.79: mặt tiền quán khai trương dùng tranh chibi

- Anh gửi ảnh phố: mặt tiền quán đã khai trương vẫn là hộp nâu phẳng vẽ bằng mã, lệch với tranh chibi xung quanh. `World.placeShop` (stage open) nay dựng lòng quán bằng tường vữa ấm + ván ốp, bảng thực đơn, và các tranh chibi có sẵn của trong quán (`art/room2`: `counter_f`, `counter_b`, `pendant`, `shelf`): quầy gỗ mặt đá, máy pha, máy xay, tủ kệ, máy tính tiền, chuông, hai đèn treo, kệ lọ. Tải bằng `Assets.load` (dùng lại ảnh quán, không thêm tệp); dựng lại / huỷ khi đổi giai đoạn mặt bằng (`shopSprTok`).
- Test: phase50 qua; kiểm bằng ảnh chụp phố 2D (phóng to).
- Cũng gửi anh bộ prompt Gemini vẽ lại toàn bộ trong quán, mô tả khớp phố ngoài (`claude/gemini-trong-quan-v2.md`).
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.80: gỡ Vào quán

- Anh yêu cầu "bỏ phần trong quán luôn" (chọn mức: bỏ hết, nút Vào quán cũng bỏ). `src/core/Inside.ts` (`insideOn()`, mặc định tắt): `Boot.toggleInside` không vào được, nút "Vào quán" / "Sắp xếp" luôn ẩn, bảng Mặt bằng (`DreamPanel`) và bảng Nâng cấp quán (`CafePanel`) không còn nút / dòng hướng dẫn "Vào quán". Ngoài phố vẫn có mặt tiền quán khai trương (0.101.79). Người chơi đã khai trương vẫn giữ bonus khách và tiền thuê như cũ; bán ở xe cà phê.
- **Mã giữ lại, không ai vào được:** `SideRoom`, `ShopFloor`, `CounterScene`, phòng nhìn chéo `Interior`, các test phase 65–86 (bật lại bằng `sessionStorage gpv.test.inside = "1"`, đã đặt mặc định trong `tests/helpers.ts`; `noinside: true` để thử bản thật). Dev bật bằng `localStorage["gpv.inside"] = "1"`. Có thể xoá hẳn sau khi có tranh Gemini mới (bước 4).
- Ảnh App Store số 09 (`tools/store/shots.spec.ts`) đổi thành mặt tiền quán đã khai trương ngoài phố (giữ tên tệp 09_trong_quan).
- Tài liệu: What's new (`docs/store/whats-new.json`, khoá `default`), "Bản kế tiếp" ở `cap-nhat.html`, `tinh-nang.html` (vi + en) bỏ phần quán trong nhà. `huong-dan.html` vẫn mô tả bản 1.14 đang phát hành (có Vào quán).
- Lưu ý: người dùng bản 1.14 đã mở quán sẽ không còn bán trong nhà ở bản này; các thứ mua cho quán (bàn, tủ bánh, bếp nhỏ, phục vụ bàn, đêm nhạc, tiệc) chưa có chỗ hiển thị.
- Test: `tests/phase86_noinside.spec.ts` (không nút, toggleInside không vào, bảng mặt bằng không có nút Vào quán); phase86_sideroom vẫn qua với cờ test.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (Bản kế tiếp, Tính năng)

## 0.101.81: bỏ ảnh cũ ở mặt tiền quán khai trương
- Anh khoanh đỏ lớp ảnh quầy, đèn treo, kệ lọ trong mặt tiền quán đã mở: đó là tranh trong quán cũ (`public/art/room2`) vẽ đè lên căn nhà ngoài phố, nay trong quán đã gỡ nên bỏ luôn.
- `World.placeShop`: xoá `shopSprites` (counter_f, counter_b, pendant, shelf) và bảng thực đơn, tường vữa phẳng; thay bằng lòng quán tối ấm (nền nâu, ánh đèn ấm, bóng dưới mái hiên, nền gỗ), hai đèn treo và quầy gỗ vẽ bằng mã. Giữ biển hiệu và mái hiên sọc. Bỏ import `Assets` không dùng.
- Không đổi dữ liệu người chơi, quyền hay mạng. Chụp lại ảnh App Store (09 là mặt tiền mới) và ảnh trang web.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.82: bảng và hộp thoại màn ngang hiện đủ, bớt phải kéo
- Anh yêu cầu tối ưu các bảng hub, hộp thoại, bảng hiện lên khi bấm mục ở màn ngang để hiện đầy đủ, tránh phải kéo. Đo bằng công cụ mới `tests/audit_scroll.spec.ts` (mở từng bảng ở 844x390, 667x375, 932x430, 1180x820, báo bảng nào còn cuộn dọc và cuộn bao nhiêu px). Trước khi sửa: ở 844x390 hầu như bảng nào cũng cuộn (khung chỉ rộng 1180 đơn vị, khoảng 45% bề ngang, tiêu đề cao).
- **CSS (cuối `screens.css`, chỉ khi `min-aspect-ratio: 6/5`):** khung bảng rộng `min(100vw - 28px, 2400u)`, tiêu đề và nút X mỏng hơn, nút Đóng ở đáy thấp hơn (vẫn ≥ 32px để chạm); danh sách chia cột (hàng hoá 3 cột, thực đơn / nhân sự / kế hoạch / bản đồ / nâng cấp / nhật ký 2 cột, đồ trang trí 5 cột, túi đồ 6 cột), bỏ khung cuộn lồng nhau; ảnh lớn ở Phòng trọ / Giấc mơ / Đối thủ nằm bên trái, chữ và nút bên phải; tab ở một hàng.
- **Tự thu cỡ (`Modal.fit` ở `screens.ts`):** nếu nội dung còn dài hơn khung một chút, đặt `--u` và `--fs-min` của thân bảng nhỏ lại tối đa 22% (chữ không dưới 9px) cho vừa khung; dài hơn nữa thì giữ cỡ thường và cho cuộn. Chạy lại khi nội dung đổi (MutationObserver) và khi đổi cỡ cửa sổ. Màn dọc không đổi.
- Kết quả ở 844x390: từ 27 bảng phải kéo còn khoảng 13; hết kéo ở Túi đồ, Cửa hàng (Tạp hoá), Nâng cấp, Thương hiệu, Giỏ hàng, Chill, Giấc mơ, Đối thủ, Hội chợ, Khách quen, Lưu, Mùa, Luật... Còn kéo (nội dung vốn dài): Quầy hàng, Nhập sỉ, Sổ thu chi, Trang trí, Bản đồ, Kế hoạch, Vai trò, Phòng trọ, Nhân sự, Nhật ký, Văn phòng, Sổ nhiệm vụ, Cài đặt.
- Test: phase9, phase30, landscape082, phase8, phase24, phase29, phase60, phase62, phase86, phase87 qua. Rớt sẵn trên bản trước (kiểm bằng cách tạm bỏ thay đổi): phase1 ca đầu (nút Menu thấp hơn 44px), phase2 hai ca, phase21 ca đầu.
- Không đổi dữ liệu người chơi, quyền hay mạng.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.83: gọn thêm sáu bảng dài ở màn ngang
- Anh chọn làm tiếp các bảng còn phải kéo ở 0.101.82. Đo lại bằng `tests/audit_scroll.spec.ts` ở 844x390: Quầy hàng, Nhập sỉ, Sổ thu chi, Trang trí, Nhân sự, Phòng trọ nay hiện đủ, không phải kéo (cả 6 trước đó dài hơn khung 98 đến 214 px).
- **Quầy hàng:** thẻ món xếp lưới (tên + giá / nguyên liệu / vốn lãi), nút Pha chế ở giữa với dòng "Còn pha được" ngay dưới; khay pha sẵn và nút "Đóng quầy, xem tổng kết ngày" chung một hàng.
- **Nhập sỉ:** dòng giờ chợ và tiền của bạn chung một hàng. **Sổ thu chi:** khung đầu bảng và nút "Người làm ăn với quán" thấp hơn, các nút số tiền vay nằm một hàng (nút tiền giữ đủ 40px để bấm chắc).
- **Trang trí:** mỗi món là thẻ ngang (hình bên trái), nút giá và Đặt cùng hàng; ba kiểu quầy một hàng thấp. **Nhân sự:** tên và điểm mạnh chung một hàng, bốn nút ca chung một hàng (viền nút gọn hơn nên nhãn chỉ hai dòng). **Phòng trọ:** ảnh phòng nhỏ lại, đồ nội thất 4 cột.
- **Chung:** nút trong bảng ở màn ngang tối thiểu 34px (trước 40px; nút tiền vay giữ 40px); khi tự thu cỡ, nút xuống tới 30px. `Modal.fit` thu cỡ tối đa 26% (trước 22%, chữ vẫn không dưới 9px), thử tới mức thu tối đa trước khi bỏ cuộc, lặp tối đa 6 lần.
- Còn kéo (nội dung vốn dài): Nhật ký, Văn phòng, Cài đặt, Bản đồ, Kế hoạch, Vai trò, Sổ nhiệm vụ.
- Test: phase8, 9, 24, 29, 30 (cả dọc), 60, 62, landscape082 qua. Không đổi dữ liệu người chơi, quyền hay mạng.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.84: mặt tiền quán khai trương bỏ hộp nâu tối
- Anh khoanh đỏ lại mặt tiền quán đã mở: hộp nâu tối có hai đèn treo và quầy gỗ (vẽ bằng mã từ 0.101.81) vẫn trông như ảnh cũ, nên bỏ luôn.
- `World.placeShop` (giai đoạn open): thay bằng cửa kính sáng như các tiệm bên cạnh: cửa sổ kính lớn (có thanh chia, vệt sáng chéo, ánh đèn ấm hắt phía dưới, chân gỗ) và cửa ra vào gỗ có ô kính bên phải; vẫn phủ kín khung cửa cuốn cũ của căn nhà. Giữ mái hiên sọc, bảng hiệu và bậc thềm. Không thêm chữ nào ngoài tên quán (test phase50 kiểm danh sách chữ).
- Test: phase50 (mặt tiền theo giai đoạn) qua. Chụp lại ảnh App Store (09 là mặt tiền mới) và ảnh trang web. Không đổi dữ liệu người chơi, quyền hay mạng.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.85: gọn thêm bốn bảng ở màn ngang
- Anh bảo làm nốt các bảng còn phải kéo. Đo bằng `tests/audit_scroll.spec.ts` ở 844x390 (đã thêm `AUDIT_ONLY` để đo vài bảng và `AUDIT_SHOTS` để chụp ảnh mọi bảng): Bản đồ, Kế hoạch lớn, Vai trò, Sổ nhiệm vụ trước đó thiếu 125 đến 143 px, nay hiện đủ, không phải kéo.
- **Bản đồ khu phố:** dải đường thấp hơn, bỏ dòng mô tả phụ, thẻ khu chia ba cột (hình nhỏ, nút xếp dọc, chữ nút hai dòng).
- **Kế hoạch lớn:** bốn mục người phụ / xe / giấc mơ / nhờ Mai thành lưới hai cột; tiêu đề và dòng giải thích giữ cả hàng.
- **Vai trò:** thẻ chia ba cột, ảnh nhỏ, dòng ảnh hưởng nằm riêng một dòng dưới tên (thử để chung dòng thì tên bị bóp thành nhiều dòng nên bỏ).
- **Sổ nhiệm vụ:** danh sách nhiệm vụ chia hai cột, bỏ khung cuộn lồng, ô điểm danh thấp hơn.
- **Không đổi:** Nhật ký hàng xóm (8 nhân vật, mỗi người 4 chương), Cơ quan, Cài đặt vẫn phải kéo vì nội dung vốn dài. Đã thử chia cột Nhật ký và Cài đặt nhưng chữ bị bóp và dòng chồng nhau nên bỏ. Máy nhỏ 667x375 vẫn còn kéo ở Kế hoạch, Vai trò, Nhân sự, Nhập sỉ, Sổ nhiệm vụ (thiếu 66 đến 155 px).
- Test: phase28, 34, 41, 42, 71, ui-layout, devices0760 qua ở màn ngang; phase59 lúc qua lúc rớt khi chạy lại (thứ tự sự kiện ngẫu nhiên, chờ "g-tai" nhưng gặp "role-landlord-gate"; chỉ đổi CSS nên không liên quan, chưa tìm ra vì sao bản trước ít rớt hơn). Không đổi dữ liệu người chơi, quyền hay mạng.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.86: bố cục lại Cài đặt và Nhật ký hàng xóm cho màn ngang
- Anh nhờ làm như nhà thiết kế giao diện game: thông tin chính thấy ngay, không phải kéo, nút đủ lớn, mỗi bảng có một trọng tâm. Bản này bố cục lại hai bảng (đổi cấu trúc, không chỉ ép chữ).
- **Cài đặt (bản cơ bản mà người chơi thấy):** hai cột. Trái: ba thanh âm lượng và Rung. Phải: Ngôn ngữ (kèm lời giải thích), ba nút liên kết Trang web / Hỗ trợ / Riêng tư. Các nút hành động (Lưu game, Xem lại hướng dẫn, Về Menu, Đóng) chung một hàng ở đáy. Khung thấp hơn, không phải kéo. Cuối `screens.css`, chỉ khi `min-aspect-ratio: 6/5` và `[data-basic]`; thêm class `set-l`, `set-lang`, `set-h-lang`, `set-h-about` ở `SettingsPanel`.
- **Nhật ký hàng xóm:** hàng ảnh + tên bảy nhân vật ở trên để chọn (`FriendPanels.ts`, `.fr-tabs`); bên dưới chỉ hiện một người: ảnh, tim, thanh điểm, việc hôm nay, sở thích ở bên trái; bốn chương truyện ở bên phải. Màn dọc giữ danh sách cũ (hàng chọn ẩn). Luật CSS gắn với `.fr-tabs + .fr-list` để không ảnh hưởng bảng Tuyến truyện dài (cũng dùng `.fr-card`). Mở bảng thì chọn người đầu tiên. Thẻ ẩn vẫn nằm trong DOM nên test đếm / đọc chữ vẫn chạy.
- **Chưa đổi:** bảng Cơ quan (nhiều test bấm nút ở nhiều cơ quan cùng lúc, hiện một cơ quan mỗi lần sẽ làm vỡ các test đó, cần sửa test kèm theo). Cài đặt đầy đủ (chế độ thử nghiệm, `gpv.test.fullset`) không đổi.
- `tests/audit_scroll.spec.ts` thêm `AUDIT_BASIC=1` để đo bảng Cài đặt cơ bản đúng như người chơi thấy (trước đó đo bản đầy đủ nên báo dài hơn thật).
- Test: phase15, phase38 qua ở màn ngang (lần đầu rớt vì thẻ ẩn và thuộc tính `data-friend` trùng, đã sửa); phase0 và phase23 ca đầu rớt sẵn như các bản trước. Không đổi dữ liệu người chơi, quyền hay mạng.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.87: bỏ hẳn mặt tiền vẽ bằng mã của quán đã mở
- Anh khoanh đỏ lại phần mặt tiền (mái hiên sọc, cửa kính, cửa gỗ) và nhắc: "đã bảo xoá mà vẫn còn". Ở 0.101.84 em chỉ thay hộp nâu bằng cửa kính, nên vẫn còn một mặt tiền vẽ bằng mã.
- `World.placeShop` (giai đoạn open): xoá toàn bộ phần vẽ cửa sổ kính, cửa gỗ, khung cửa, bậc thềm đá và mái hiên sọc. Chỉ còn bảng hiệu tên quán trên căn nhà. Giai đoạn "đang sửa sang" không đổi.
- **Lưu ý:** bên dưới là ảnh căn nhà gốc, có sẵn cửa cuốn đóng và bảng "CHO THUÊ" (vẽ trong ảnh nên không tắt được bằng mã). Muốn gọn hẳn thì cần sửa ảnh nhà hoặc chờ tranh mới.
- Anh dặn tạm khoan làm phần mở quán, nên bản này chỉ gỡ đúng phần khoanh đỏ.
- Test: phase50 qua. Không đổi dữ liệu người chơi, quyền hay mạng.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.88: bỏ luôn bảng hiệu quán đã mở
- Sau 0.101.87 còn bảng hiệu "CÀ PHÊ GÓC PHỐ" nằm trên căn nhà còn cửa cuốn và "CHO THUÊ" trong ảnh. Anh bảo bỏ luôn bảng hiệu.
- `World.placeShop` (giai đoạn open): không vẽ gì nữa (lớp `shop` và `shop-front` ẩn). Giai đoạn "đang sửa sang" không đổi. `tests/phase50.spec.ts`: quán đã mở không còn chữ nào và lớp vẽ ẩn.
- Căn nhà hiện đúng như ảnh gốc (cửa cuốn đóng, "CHO THUÊ"). Phần mở quán đang tạm dừng theo lời anh; muốn gọn hẳn thì cần sửa ảnh nhà hoặc chờ tranh mới.
- Test: phase50 qua. Không đổi dữ liệu người chơi, quyền hay mạng.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.89: bỏ ảnh AI dán ở công viên và sông
- Anh khoanh đỏ công viên và sông: nhìn như tấm hình dán (sông là khối chữ nhật cắt thẳng hai bên, cây, đài phun nước, bụi cỏ viền đậm lệch với nền). Anh chọn "bỏ cả công viên dán".
- `public/art/world/layers.json` (lớp main): bỏ 10 ảnh `tree_park0..3`, `park_gate`, `park_fountain`, `river_hills`, `river_water`, `river_rail0`, `river_rail1`. `tools/art/world.py` (`scenery_sprites`) bỏ phần đặt các ảnh đó, giữ `tree_street` và `tree_zone0..3`. Tệp ảnh `sc_*.png` vẫn nằm trong `public/art/street2d/` (chưa dùng), có thể xoá sau.
- Nền cũ vẽ bằng mã hiện ra: bãi cỏ, hàng rào đen, bụi cỏ, cột đèn, mặt nước phẳng có cầu. Mặt nước vẫn là khối chữ nhật, mép trái cắt ngang cả toà nhà Trường tiểu học; chờ anh quyết bỏ nốt hay vẽ lại. Các khu công viên, bờ sông, điểm chạm "Lan can bờ sông" và trò chill vẫn hoạt động như cũ.
- Test: `phase86` (không còn 6 id ảnh dán trong lớp main) và `phase19b` qua. Không đổi dữ liệu người chơi, quyền hay mạng.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chụp lại ảnh)

## 0.101.90: chơi lại được cả màn hình dọc
- Anh chọn "Cho chơi lại cả dọc". Từ 0.101.72 đến 0.101.89 game chỉ chơi ngang và hiện nhắc xoay máy; giờ bỏ hạn chế đó.
- `src/main.ts`: không còn đặt lớp `need-land` nên không còn hiện nhắc xoay máy (phần `#rotate` trong `index.html` và CSS giữ lại, không bao giờ hiện). `public/manifest.webmanifest`: `orientation` về `any`. Giao diện dọc là bố cục dọc cũ trong CSS; kiểm tra tay màn menu, phố và bảng Bản đồ ở 390x844 đều ổn.
- iOS (nhánh `app-capacitor`, `ios/App/App/Info.plist`): thêm lại Portrait cho iPhone, cả bốn hướng cho iPad, bỏ `UIRequiresFullScreen`. Thực chất là hoàn tác commit d22ae135.
- Ảnh trang web chụp lại ở màn dọc (390x844, rộng 420 / hướng dẫn 480) và khôi phục khung điện thoại dọc: hoàn tác phần `web-only/*.html`, `site.css` của 0.101.72, `tools/site_shots.py`, `tools/guide_shots.py` về cỡ dọc; chuỗi `?v=20261222a`.
- Trang web giới thiệu và `docs/store/whats-new.json`: sửa dòng "chơi màn hình ngang" thành chơi được cả dọc lẫn ngang; bỏ luôn câu tả mặt tiền quán (mái hiên, quầy gỗ) vì mặt tiền đã gỡ từ 0.101.87–88.
- Test: `phase0` kiểm manifest `any`; hồi quy chạy ở dự án dọc (phase0, 8, 9, 24, 29, 30, ui-layout) chỉ rớt "Master UI sắc nét" như cũ (backing store 780 so với 1170 ở màn dọc). Ảnh App Store vẫn chụp ngang.
- 0.101.89 không có bản TestFlight riêng (CI bị huỷ khi xếp hàng); mã của nó nằm trong 0.101.90.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật

## 0.101.91: khách ngồi có chân, hết trùng nhân vật, bánh sau xe quay, công viên và sông có chiều sâu

- **Khách ngồi ghế:** khách chưa có dáng ngồi riêng không còn đứng cạnh ghế: nhân vật hạ thấp xuống ghế, vẽ thêm đùi (lấy màu quần từ ảnh đứng) và cẳng chân, giày cắt từ nửa dưới ảnh đứng, chân chạm đất. Trạng thái ngồi dùng lại hoạt ảnh "sit" (phase51 sửa cho khớp).
- **Trùng nhân vật:** người qua đường và khách chọn dáng chưa có ai đang hiện trên phố (so theo id và bảng dáng đi); cặp đi cùng nhau cũng khác dáng; hết dáng khác thì không sinh thêm.
- **Bánh xe:** xe tay ga bé gái (`moto_girl`) và xe mẹ chở con (`moto_mom`) trước đây chỉ có bánh trước nên bánh sau đứng yên. Thêm bánh sau vẽ bằng mã + lớp che (ống pô, thân xe) bằng `tools/art/vehicle_wheels_rear.py`; chỉ chạy lại bánh và `vehicles.json`.
- **Công viên và sông:** vẽ lại `zone_park()`, `zone_river()` trong `tools/art/world.py`: hàng cây xa mờ sương, bãi cỏ chuyển màu xa gần với vệt cắt cỏ theo phối cảnh, lối đi thu nhỏ về xa, cây xa/giữa/gần có bóng, bụi thấp thay hàng rào đen; sông có bờ xa mờ sương, nước chuyển màu, gợn sóng theo phối cảnh, bờ trái cong mềm (không cắt toà nhà), kè đá có mặt trước và mép trên, đèn đứng trên kè thay vì dưới nước, cầu có bóng. Chỉ lấy `main_3.svg`, `main_4.svg` và hai ảnh khu (`congvien.png`, `bosong.png`).
- **Trang web:** ảnh dọc chụp lại ở khung iPhone 17 Pro Max (440x956, ảnh 420x913 và 480x1043); bỏ hai ảnh "trong quán" vì game không còn cảnh vào quán. Thêm dự án Playwright "iPhone 17 Pro Max".
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh dọc khung 17 Pro Max, bỏ ảnh trong quán).

## 0.101.92: bỏ hẳn cảnh công viên và sông dựng lên

- Video 23/12: bản 0.101.91 vẫn nhìn như hình dán ban đêm: lối đi thành "tam giác xám" như quả núi, mặt nước là khối có mép cong lòi ra giữa nền. Anh bảo xoá.
- `tools/art/world.py` (`zone_park`, `zone_river`): bỏ bãi cỏ, lối đi, cây xa, hồ, cầu, bờ cỏ. Công viên chỉ còn hàng bụi thấp, bảng thông báo (điểm chạm dán tờ rơi), hai cột đèn; bờ sông chỉ còn kè đá thấp, điểm chạm "Lan can bờ sông", hai cột đèn. Phố nối liền với các dãy nhà phía sau, hết mảng dựng. Các khu, điểm chạm và trò chill vẫn hoạt động như cũ. Chỉ lấy `main_3.svg`, `main_4.svg`, `congvien.png`, `bosong.png`.
- **Bánh xe quay nhìn thấy được:** video 23/12 anh báo bánh chưa xoay. Soi từng khung hình 60 fps: bánh có quay (`Traffic.ts`, góc = quãng đường / bán kính) nhưng mâm xe hơi, buýt, xe tải gần đối xứng và lốp trơn nên mắt không thấy. `tools/art/vehicle_wheels_marks.py` vẽ thêm gai lốp (20 khối, 4 khối dài) và một chấm vàng lệch tâm lên cả 42 ảnh bánh (`wheels_marked.json` để không vẽ chồng).
- Ảnh App Store và ảnh trang web chụp lại.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (bản kế tiếp, chụp lại ảnh)

## 0.101.93: bốn bảng ảnh chibi mới vào game

Anh vẽ xong 4 bảng ảnh Gemini theo prompt `docs/art/PHASE_86_PROMPTS_DONG_BO.md` (mục 1–4). Tách nền và cắt bằng `tools/art/chibi_sync_pack.py` (nguồn trong `tools/art/chibi_sync_src/`), ghi ra `public/art/sync/`.

- **Mặt tiền quán, bảng "Giấc mơ có mặt bằng"** (`shopSvg`, dùng cả ở màn kết chương 2 và Album): 3 tranh cho thuê / đang sửa sang / đã khai trương thay hộp vẽ bằng mã. Ảnh gốc viết sai chính tả ("SẬP KHÁI TRƯỜNG", "CÀ PHÊ GÓC PHỞ") nên chữ trên băng-rôn và bảng hiệu được xoá (inpaint) và game chèn chữ đúng: "SẮP KHAI TRƯƠNG", và tên quán của người chơi.
- **Ki-ốt "Phố Mới Coffee"**: bảng Quán đối diện (`kioskSvg`) dùng 3 tranh sắp mở / đang bán / bắt tay; băng-rôn chương trình ("MUA 1 TẶNG 1", "ĐỒNG GIÁ 15K", "TRÀ SỮA NHÀ LÀM") do game chèn lên mặt quầy. Trên phố (`World.placeRival`) ki-ốt là hai sprite: thân ở sau anh Khang, từ mặt quầy trở xuống ở trước anh; bỏ phần vẽ bằng `Graphics`. Tên quán đã có trên tranh nên bỏ nhãn chữ "PHỐ MỚI COFFEE", "SẮP KHAI TRƯƠNG" (test phase56 sửa theo).
- **Màn Rang cà phê**: máy rang chibi có khói khi đang rang, đồng hồ nhiệt (mặt đồng hồ đã xoá kim, kim do CSS quay theo độ chín), hạt 5 mức (xanh → cháy) chồng mờ dần theo vị trí kim, bao hạt, muỗng; thang màu nằm trong khung gỗ (`border-image` bar.png). Bỏ hạt bầu dục vẽ bằng CSS.
- **Phòng trọ**: tranh 4 bậc theo tổng tiện nghi (0 · 1–9 · 10–19 · 20+) thay cho căn phòng 3D cũ chồng từng món (`roomStage`). Hình nhỏ từng món ở danh sách sắm đồ vẫn là ảnh cũ.
- Còn lại chưa thay: giàn giáo "ĐANG SỬA SANG" trên phố (vẽ bằng mã), ki-ốt trong bản đồ iso cũ; 5 mục prompt chưa vẽ (bánh mì, kiểu quầy, banner, đồ trên phố, đèn đường) chờ anh gửi ảnh.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (ảnh chụp mới, nhật ký "Bản kế tiếp").

## 0.101.94: sửa lỗi vào game thấy phố trống

- **Lỗi:** bản 0.101.93, bấm Tiếp tục với save có ki-ốt Phố Mới (Ngày 11) thì HUD hiện nhưng phố trống trơn, chỉ còn nền xanh.
- **Nguyên nhân:** `World.rasterize()` huỷ toàn bộ `this.textures` mỗi lần dựng lại phố (đổi cỡ vẽ), mà ảnh ki-ốt trong `rivalTex` vẫn được giữ lại → `placeRival` dùng texture đã huỷ (`source` rỗng) → Pixi báo `alphaMode of null` ở mỗi khung hình, cả phố ngừng vẽ. Test cũ không bắt được vì chỉ dựng phố một lần.
- **Sửa:** `rasterize()` xoá `rivalTex` (và huỷ phần cắt mặt quầy) trước khi huỷ texture, `placeRival` dựng lại.
- **Test mới:** `tests/phase86_continue_rival.spec.ts` (dựng save Ngày 11 có ki-ốt và quán, tải lại, bấm Tiếp tục, không được có lỗi vẽ); chạy trên bản cũ thì fail, bản mới pass.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi.

## 0.101.95: năm bảng ảnh chibi cuối của đợt đồng bộ

- **Bánh mì (bảng 5):** thớt, thùng rác, tấm gỗ nút "Tiếp theo", ổ bánh mì 3 trạng thái (nguyên, bổ đôi, đã nhồi pa-tê/chả/đồ chua/sốt) thay hình CSS cũ.
- **Xe cà phê (bảng 6):** ô chọn kiểu quầy trong Trang trí dùng ảnh 3 kiểu xe chibi.
- **Biển tiêu đề (bảng 7):** 8 biển (Chill, Hội chợ, Luật, Kế hoạch, Văn phòng, Mùa, Cố vấn, Chuyện phố) hiện đầu các bảng tương ứng; ẩn khi xoay ngang để không chiếm chỗ.
- **Đồ bên đường (bảng 8):** bảng hiệu thương hiệu (tấm gỗ nhỏ/vừa), gian hội chợ (đỏ/xanh ngọc), cây bằng lăng 3 cỡ ở đoạn phố mới trồng, xe bánh mì khi mở bán, đèn giao thông (3 trạng thái, vẫn đổi đèn theo chu kỳ).
- **Đồ đạc phố (bảng 9):** cột đèn công viên/ven sông và bảng thông báo là sprite thay hình SVG cũ (vùng chạm bảng thông báo giữ nguyên).
- **Chưa thay (chủ ý):** cần điều khiển (cần có núm di chuyển được), nút Cô Ba (nhãn thay đổi theo ngữ cảnh), dây đèn lồng, giàn giáo "ĐANG SỬA SANG", ki-ốt bản đồ iso, ảnh nhỏ đồ trong phòng. Đã cắt sẵn `lanterns`, `ped_*`, `bm_tray`, `bm_knife`, `bm_brush`, `bm_oven`, `joy_base`, `coba_btn` trong `public/art/sync/` cho đợt sau.
- Công cụ: `tools/art/chibi_sync_pack2.py` (cắt bảng, đục lỗ trắng kín, cắt tấm gỗ biển); `tools/art/world.py` xuất cột đèn/bảng thông báo thành sprite `fx_*` trong `layers.json`.
- Kiểm tra: build OK; chạy lại phase13, 33, 37, 43, 48, 50, 56, 34, 28, 15, 86, ui-layout (dọc và ngang) đều pass.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi.

## 0.101.96: nốt phần đồng bộ chibi còn lại, gỡ hai biển cũ

- **Gỡ hai biển cũ:** anh khoanh đỏ biển xanh "TRƯỜNG TIỂU HỌC HIÊN NHÀ" và biển đỏ "ĐIỆN LỰC HIÊN NHÀ" trên nhà phía sau công viên và bờ sông (vẽ bằng mã, nằm trong `back.svg`). `tools/art/world.py` (`layer_back`) không vẽ chúng nữa; chỉ thay `public/art/world/back.svg`.
- **Dây đèn lồng (mùa Trung Thu):** `World.drawDeco` dùng ảnh dây đèn chibi (`art/sync/lanterns.png`, mỗi đoạn 540 đơn vị) thay đèn vẽ bằng mã; cờ, Tết, Giáng sinh giữ nguyên.
- **Nút tương tác:** icon bong bóng thoại SVG đổi thành mặt Cô Ba chibi (`art/sync/coba_btn.png`); nhãn vẫn đổi theo đối tượng ở gần.
- **Giữ nguyên chủ ý:** cần điều khiển (đã là ảnh chibi kem + núm di chuyển được, ảnh "cần gạt" của Gemini không dùng được làm nền); đèn người đi bộ (game không có đèn riêng cho người đi bộ); giàn giáo "ĐANG SỬA SANG", ki-ốt bản đồ iso, ảnh nhỏ đồ trong phòng: cần ảnh mới.
- Test: phase6, 7, 12, 16, 17, 20, 86, 86_xmas, 19b, 36, street037, story042, ui-layout... qua.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi.

## 0.101.97: giàn giáo và đồ phòng trọ vẽ chibi

- Anh gửi bảng Gemini (2 giàn giáo + 7 đồ phòng), nguồn `tools/art/chibi_sync_src/scaff.png`, cắt bằng `tools/art/chibi_sync_pack3.py`.
- **Giàn giáo trên phố:** mặt bằng cho thuê khi "đang sửa" (`World.placeShop`, `scaff_a`) và tạp hoá Cô Ba khi sửa sang (`placeGrowth`, `scaff_b`) là sprite chibi (đã có bảng "ĐANG SỬA SANG" trên tranh, ruột rỗng để thấy nhà). Bỏ phần vẽ bằng `Graphics` và chữ; `World.shopShown.texts` và `growthShown.texts` không còn "ĐANG SỬA SANG" nên `phase50`, `phase59` sửa theo.
- **Phòng trọ:** hình nhỏ 7 món sắm đồ (nệm, quạt, rèm, đèn ngủ, tranh, chậu cây, kệ sách) thay `public/art/room/*.png` (ảnh nhỏ hơn ảnh cũ, khoảng 150 px).
- Ghi chú: biển ghi "ĐANG SỬA SANG" do Gemini vẽ; đã soi, đúng chính tả.
- Test: phase50, phase86, phase49 qua; `phase59` rớt ở dòng 67 như các bản trước (thứ tự sự kiện ngẫu nhiên, sau dòng kiểm giàn giáo đã qua).
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi.

## 0.101.98: dọn mã và ảnh phòng trong quán

Vào quán đã gỡ khỏi game từ 0.101.80 nhưng mã và ảnh vẫn nằm trong kho. Bản này xoá hẳn phần chết:

- **Mã đã xoá:** `SideRoom` (quán nhìn ngang), `Interior` (quán và phố nhìn chéo), `CounterScene` (cận cảnh quầy), `Inside.ts`, `IsoStreet`, `StreetMap`, `HeroAI`, `GuestAI`, `Roam` (khoảng 3.700 dòng). `World.ts` và `Boot.ts` bỏ hết chỗ gọi: nút Vào quán / Sắp xếp, thanh phiếu món, `toggleInside`, `floorTap`, `floorSale`, `pastrySale`, tick tiệc / khách đặc biệt / phục vụ bàn trong quán.
- **Cài đặt:** gỡ tuỳ chọn "Dùng phố nhìn chéo (thử nghiệm)" (không còn phố nhìn chéo để bật). Bảng Giấc mơ bỏ nút "Nâng cấp quán" vì đồ trong đó chỉ có tác dụng trong quán (đã gỡ); `CafePanel` còn trong mã nhưng không mở được.
- **Ảnh đã xoá:** `public/art/iso` (19 MB), `public/art/street` (26 MB), `public/art/room2` (2,9 MB), 8 nền pha chế `brew/inside_*`; hai script `gen_room_*`. `public/art/room` (đồ phòng trọ) giữ nguyên.
- **CSS:** gỡ `.inside-btn`, `.tickets`, `.ticket`, khối `.cscene` / `.cs-*`.
- **Test:** xoá các test chỉ kiểm trong quán / phố nhìn chéo (phase65–70, 72, 73, 75–82, 84, `phase86_arrange / counter / noinside / sideroom`, `landscape082`); `guide-shots` bỏ hai ảnh trong quán; `helpers.ts` bỏ các cờ `gpv.test.inside / isoroom / nocscene / nopreiso / iso`.
- **Còn giữ (có chủ ý):** `ShopFloor`, `Cafe`, `SpecialGuests` và các hàm `spawnSpecial`, `cafeAct`, `buyCafe` vì kinh tế và save còn đọc chúng (người chơi cũ có thể đã mua đồ quán); khách ngồi trong nhà không còn xuất hiện (tốc độ khách = 0). Đồ quán đã mua giữ nguyên trong save nhưng chưa có chỗ dùng.
- **Kiểm tra:** `tsc` sạch, `npm run build` xong, các test phase 13, 15, 28, 49, 50, 56, 71, 86 và `86_continue_rival` đều qua.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký bản kế tiếp, bỏ phần hướng dẫn quán trong nhà và khách đặc biệt)

## 0.101.99: khách đặc biệt ra xe cà phê ngoài phố

Anh chọn "Chuyển ra phố" cho khách đặc biệt, tiệc sinh nhật và phục vụ bàn (trước chỉ xảy ra trong quán). Bản này làm phần **khách đặc biệt**:

- **Cách ghé:** Ông Bảy, Cô Sáu, Anh Phong là ba người đứng cố định ngoài phố. Tới giờ quen (Ông Bảy 7–10 giờ và 15–17:30, Cô Sáu 10:30–13:30, Anh Phong 17:30–20:30), chưa kể hôm nay, đủ việc nhờ và từ ngày 3, `Minds.invite` ẩn người đó đi và cho một khách thay thế xếp hàng ở xe, gọi đúng món ruột (cà phê đen / trà tắc / cà phê sữa). Phục vụ xong, khách kể một chương (`Boot.specialStory`, hộp thoại như cũ), nhận thưởng; người đó trở về đúng chỗ cũ (`Mind.home`), không bị nhân đôi. Nếu khách bị dọn (sang ngày, về menu) thì sau 90 phút trong game tự trả về chỗ cũ.
- **Việc nhờ đổi cho làm được ngoài phố** (mua tranh, bếp, đêm nhạc, đèn lồng gắn với đồ trong quán nên bỏ): kiểu `own` / `rating` / `music` thành `rep` (mốc uy tín); lời kể và dòng nhắc sửa theo. Ông Bảy: bán 3 rồi 5 ly cà phê đen trong ngày. Cô Sáu: uy tín Lv.3 (90) rồi Lv.4 (180). Anh Phong: bán 4 rồi 6 ly cà phê sữa trong ngày. Phần thưởng và kỷ niệm trong Sổ ảnh giữ nguyên.
- **Test:** `tests/phase87_specials_street.spec.ts` (tới giờ thì được mời, gọi đúng món, phục vụ thì kể chương 1, về lại chỗ cũ, chương 2 chỉ mở khi bán đủ 3 ly); `tsc`, build qua.
- **Chưa làm:** tiệc sinh nhật và phục vụ bàn. Hai thứ này đều gắn với bảng Nâng cấp quán (thuê phục vụ, đặt tiệc, đêm nhạc), bảng đó đang ẩn vì đồ trong đó chỉ dùng được trong quán. Cần quyết định đưa bảng đó ra phố (đồ nào còn có nghĩa ở xe) hay bỏ hẳn.
- Trang web: hướng dẫn "Khách đặc biệt" (vi + en) và ảnh viết lại theo cách ghé xe; nhật ký "Bản kế tiếp" ghi lại khách đặc biệt.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (hướng dẫn, nhật ký, ảnh chụp lại)

## 0.101.100: Dịch vụ quán ra phố (phục vụ bàn, tủ bánh, bếp gas mini, đêm nhạc, tiệc sinh nhật)

Anh bảo "cái nào phù hợp với phố thì đem ra". Bảng Nâng cấp quán cũ thành bảng **Dịch vụ quán**, mở từ Nâng cấp quầy, không cần mở mặt bằng mới dùng được.

- **Đem ra phố:**
  - **Phục vụ bàn (Tâm, 80.000đ mỗi ngày có làm, từ uy tín Lv.2):** nhân vật mới đứng cạnh xe, đi thật ra bàn mang bánh, mang ly có sẵn trên khay, dọn bàn bẩn rồi về chỗ (`src/world/Waiter.ts`, `Boot.waiterTick`). Trước đây phục vụ bàn dùng hình anh Khang, mà anh Khang giờ đứng ở ki-ốt đối diện, nên đổi sang Tâm: bảng đi bộ và chân dung lấy từ Khang, tạp dề đổi xanh lục (`tools/art/waiter_pack.py`). Trả công lúc nhận việc đầu tiên trong ngày; thiếu tiền thì hôm đó nghỉ.
  - **Tủ bánh ngọt (1,5 triệu, Lv.2):** tủ kính chibi đặt cạnh đầu xe; khách ngồi bàn gọi thêm nhiều hơn (40% → 60%), hơn nửa gọi bánh 18.000đ, mang ra ngay không cần pha.
  - **Bếp gas mini (2 triệu, Lv.3):** bán bánh mì thập cẩm cho mọi khách, bánh mì chảo chỉ khách ngồi bàn gọi.
  - **Đêm nhạc acoustic (300.000đ một tối, đặt trước 18:00, Lv.2):** bục hát chibi dựng cạnh xe 18:00–21:00, có người hát, tiếng hát và nốt nhạc; khách đông hơn 40%, tip hơn 20%. Mưa thì tạm nghỉ, mưa cả tối thì trả lại tiền. Tối đó Lan nghỉ hát ở sân khấu nhỏ.
  - **Tiệc sinh nhật 4 người (Lv.2, cần 4 ghế quanh xe, 35% số ngày):** nhận ngay ở bảng Đơn hàng hoặc Dịch vụ quán; 25 phút trước giờ hẹn thì chừa bàn; cả nhóm ra ngồi rồi gọi món, đủ 4 phần thì thêm 150.000đ và 3 uy tín; một người chờ lâu bỏ về thì tiệc không trọn vẹn.
- **Bỏ hẳn:** thêm bàn 4 và 5 (đã có Nâng cấp › Bàn ghế), tranh, dây đèn lồng, chậu cây (đã có Trang trí), gian phụ, tầng lầu, sân thượng, điểm đánh giá quán. Save cũ vẫn mở được, đồ cũ nằm yên trong save. **Không hoàn tiền** (anh chốt 23/12): bản App Store 1.14 (web 0.78.0) chưa có bảng Nâng cấp quán (có từ 0.79.0), nên người chơi chưa ai mua các món này.
- **Khách đặc biệt:** bảng Dịch vụ quán hiện lại chương và việc nhờ của ba người. Bổ sung tiếng Anh cho 28 câu kể bị thiếu từ 0.101.99.
- **Tổng kết ngày:** thêm dòng "Phục vụ bàn, đêm nhạc" (trừ vào lợi nhuận) và số phần bánh ngọt.
- **Dọn mã:** xoá `ShopFloor.ts` và phần quán trong nhà còn sót trong `Boot.ts`.
- **Cân bằng** (`npm run sim`, 120 ngày): người chơi đều tay lãi mỗi ngày khoảng 664.000đ → 852.000đ, chơi rất giỏi 1.138.000đ → 1.359.000đ, chơi thong thả không đổi.
- **Test:** `tests/phase88_services_street.spec.ts` (5 ca: mua và phục vụ bàn, tiệc, đêm nhạc và mưa, tiếng Anh và save cũ, lời kể khách đặc biệt có tiếng Anh).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (hướng dẫn, tính năng, nhật ký, ảnh chụp lại)

## 0.101.101: bỏ hàng bụi công viên và tường đá bờ sông

- Anh khoanh đỏ (ảnh và video 23/12, 18:41) hàng bụi xanh ở công viên và dải tường đá ở bờ sông: hai phần cuối cùng còn vẽ bằng mã ở hai khu này, trông lạc với phố chibi. Đã bỏ (`tools/art/world.py`, `zone_park`, `zone_river`; chỉ lấy `main_3.svg`, `main_4.svg`). Vỉa hè nối liền chân dãy nhà phía sau. Cột đèn, bảng thông báo, ghế, cây giữ nguyên.
- Điểm chạm dán tờ rơi và ngắm hoàng hôn vẫn hoạt động như cũ; tên "Lan can bờ sông" đổi thành "Bờ sông", lời tả hai khu trong Bản đồ viết lại cho đúng cảnh (bỏ bãi cỏ, đài phun nước, lan can, thuyền).
- Ảnh nhỏ năm khu trong Bản đồ và Xe thứ hai (`public/art/world/zones/*.png`) chụp lại từ game thật (`tests/zone-thumbs.spec.ts`, chạy với `ZONE_THUMBS`): ảnh cũ còn vỉa hè cũ, ảnh Chợ có mảnh vỡ lơ lửng. Lưu ý: chạy lại `world.py` sẽ ghi đè các ảnh này, phải chụp lại sau đó.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi nội dung (chụp lại ảnh)

## 0.101.102: phố có chiều sâu xa gần, đổi kiểu quầy, chị Hạnh, cây và bảng

Bốn điểm anh góp ý (23/12, 20:00):

- **Chiều sâu phố.** Trước đây vỉa hè lát gạch cao đều từ chân nhà tới mép đường nên nhìn như một bức tường, dãy nhà sau bị vỉa hè cắt ngang chân. Nay: gạch theo phối cảnh (hàng xa thấp và nhạt, hàng gần cao và rõ), dãy nhà sau nhích lên và cách phố mình một con đường nhỏ có vỉa hè riêng (`lane.jpg`), có bóng tiếp đất dưới chân nhà, gốc cây, cột đèn, bảng thông báo; người đi sát nhà nhỏ hơn người đi sát mép đường (0,92 đến 1,06). Vỉa hè bên này đường có ảnh riêng, gạch to hơn vì gần mắt. Công cụ: `tools/gen_pavement.py` (vẽ mặt đất) rồi `tools/art/depth_layout.py` (xếp lại `layers.json`; chạy lại `world.py` thì phải chạy lại file này).
- **Đổi xe không được.** Từ khi xe vẽ lại bằng chibi, các lớp màu cũ là ảnh trống nên chọn Xanh bạc hà hay Đỏ gạch ở Trang trí không thấy gì đổi. Nay có ảnh xe riêng cho từng kiểu ở cả bốn cấp (`tools/art/cart_styles.py`), đổi là thấy ngay, chỉ giữ ảnh đang dùng trong bộ nhớ hình. Chữ tên quán trên xe đỏ đổi sang nâu đỏ (trước là màu kem trên nền kem, không đọc được).
- **Chị Hạnh (phụ quán)** đang dùng nhầm dáng nam văn phòng. Nay có chân dung và bảng đi bộ riêng: tóc ngang vai, áo hoa xanh (`tools/art/hanh_pack.py`).
- **Cây và bảng thông báo công viên** không còn dính nhau: bảng dời sang trái, đèn và hai cây bằng lăng giãn ra; điểm chạm dán tờ rơi, vật cản và ánh đèn đi theo.
- **Bảng hiệu tên quán trên mái xe** (mua ở Thương hiệu) bị trống chữ vì chữ nằm dưới tấm gỗ: đã đưa chữ lên trên.
- Mái xe đổi cùng lúc với thân xe khi nâng cấp (trước có thể trễ một nhịp). Ảnh nhỏ năm khu trong Bản đồ chụp lại.
- Test mới: `tests/phase89_depth_style.spec.ts` (đổi kiểu ở 4 cấp, xoay máy vẫn giữ kiểu, bố cục cây / đèn / bảng, đường nhỏ trước dãy nhà sau).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký bản kế tiếp, ảnh chụp lại)

## 0.101.103: xuống được vỉa hè dưới, bỏ bàn ghế, ly pha thật hơn, nhà có tên

Các điểm anh góp ý (23/12, 22:01 đến 22:16):

- **Ảnh cắt chưa sạch.** Rà toàn bộ ảnh phố bằng `tools/art/white_holes.py`, cắt lại bằng `tools/art/clean_cutout.py`: nền trắng kẹt sau dây phơi đồ, song sắt, ban công, tán cây, quai phin. Đồ vốn màu trắng (vải, hoa, ly nhựa, vạch phấn) giữ nguyên.
- **Dây trang trí Noel** treo lơ lửng trên trời: đã gỡ, dịp Giáng sinh còn tuyết rơi và phần quà. Chờ tranh mới có cột đỡ.
- **Xe công an và các xe chuyên dụng** có mâm xe năm chấu, bánh quay theo quãng đường, chạy đúng làn, đèn chớp nằm trên nóc xe.
- **Bỏ khu bàn ghế.** Hết cảnh khách ngồi bị cắt ngang người. Xe cà phê dời xuống gần đường, khách nhận ly đứng uống quanh xe (4 chỗ), không còn ly bẩn phải dọn. Mục nâng cấp Bàn ghế bỏ: save cũ được hoàn đủ tiền đã mua, tác dụng "khách chịu chờ lâu hơn" chuyển sang Mái che. Bộ bàn xanh và cây dù ở đầu phố cũng gỡ.
- **Đi xuống vỉa hè dưới** qua vạch sang đường (mỗi khu một vạch), xe dừng nhường, máy quay đi theo; ngoài vạch thì không băng qua đường. Cây và ghế bên dưới là tranh chibi.
- **Nhà có tên:** Nhà trọ Bà Tám (phòng của bạn), Nhà văn hoá khu phố, Nha khoa Nụ Cười, Siêu thị mini, Tiệm bánh Hoa Sữa, Điện nước Minh Phát, Photo in ấn An Khang (`tools/art/signs_pack.py`).
- **Ly khi pha** (`src/screens/cup.ts`): vẽ theo đúng dáng ly, lớp nào vào trước nằm dưới, chỗ giáp nhau loang nhẹ, mặt nước bầu dục, đá nổi và đá chìm; màu lấy theo tranh món. Xong mọi bước thì ly đổi sang tranh thành phẩm của món. Dòng rót chạm đúng mặt nước. Phin tách khỏi chiếc ly thuỷ tinh vẽ kèm, đĩa phin gác lên vành ly.
- **Tấm bảng trên mái xe** (mua ở Thương hiệu) bị dư vì thân xe đã có biển: đã gỡ. Món này đổi thành "Sơn lại biển tên trên xe" và "Đèn rọi biển tên", ai đã mua vẫn giữ tác dụng.
- Cánh hoa rơi ép theo mặt đất, nằm dưới gốc cây.
- Test mới: `tests/phase90_street103.spec.ts`; các test cũ cập nhật theo vị trí xe và cách uống mới.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký bản kế tiếp, hướng dẫn, ảnh chụp lại)

## 0.101.104: dây trang trí ngày lễ có cột đỡ, xe hoa chibi, hai món nóng vẽ lại

Gắn tấm 6 hình anh vẽ bằng Gemini (nền hồng, cắt bằng `tools/art/noel_pack.py`):

- **Dây đèn Noel, dây cờ, dây lồng đèn** có hai cột gỗ đứng trên vỉa hè, thay hẳn dây vẽ bằng mã treo lơ lửng. Một bộ ôm ngay sau xe cà phê; đầu cột nằm dưới bảng hiệu nên không che tên tiệm. Người đi trước, sau cột đúng thứ tự và tránh chân cột. Dây đèn và lồng đèn có quầng sáng ban đêm.
- Tết dùng dây lồng đèn có cành hoa đào; Trung thu dùng cùng dây nhưng bỏ hoa đào.
- **Xe hoa của chị Hồng** (ngày 50, vỉa hè dưới) là tranh chibi.
- **Cacao nóng, trà mứt tắc** là ly giấy và ly quai có khói, hết cảnh món nóng mà có đá.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký bản kế tiếp, ảnh chụp lại)

## 0.101.105: icon và màn chờ của app iPhone / iPad

- **Icon app** trên iPhone và App Store vẫn là hình phẳng cũ: icon chibi (0.101.32) mới đổi cho web, nhánh `app-capacitor` giữ tệp riêng nên bị sót. Nay đã thay; `tools/app-strip.mjs` (nhánh app) tự chép `public/icons/icon-1024.png` vào mỗi lần build nên không sót nữa.
- Icon cắt sát hình hơn cho tách cà phê rõ ở cỡ nhỏ, bỏ dấu mờ của máy vẽ ở góc (`tools/art/app_icon.py`). Icon web đổi theo.
- **Ảnh App Store** (24/12, anh chọn chụp dọc): bộ iPhone chụp màn hình dọc 1320×2868; iPad giữ nằm ngang vì cầm dọc game chừa hai dải tối hai bên. Ảnh pha chế và phố lễ hội lên vị trí 2 và 3; ảnh "đã khai trương" thay bằng phố lên đèn lồng.
- **Màn chờ lúc mở app** là logo mặc định của Capacitor trên nền trắng: thay bằng nền giấy kem và logo Góc Phố Việt, hợp cả dọc lẫn ngang.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (icon)

## 0.101.106: mua đồ trang trí mà không đặt được (bản 1.16)

Người chơi báo qua email sáng 25/12 (iPhone 11 Pro, bản 1.15).

- **Nguyên nhân:** đặt đồ ra vỉa hè cần Giấy phép vỉa hè. Game có báo, nhưng dòng báo nằm dưới lớp bảng đang mở nên người chơi không thấy gì, tưởng nút "Đặt" hỏng. Mọi thông báo khác hiện lúc bảng đang mở cũng bị che như vậy.
- **Sửa:** thông báo nổi trên mọi bảng. Bảng Trang trí có khung "Cần Giấy phép vỉa hè mới đặt được đồ ra phố" (phí, thời hạn, giờ làm việc) và nút "Đi xin giấy", thấy ngay từ trước khi mua. Giấy hết hạn thì khung ghi rõ là hết hạn.
- **Trăng khuyết** vẽ lại đúng hình, hết mảng xám trên trời đêm.
- Kiểm thử: `tests/fix106_permit.spec.ts`; `phase13`, `phase17` đạt ở cả dọc và ngang. Thử trọn luồng mua, đi xin, đóng phí, đặt trên cỡ iPhone 11 Pro dọc, ngang và iPad.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.16, hỏi đáp)

## 0.101.107: đèn giao thông thừa, trang trí Noel trên nhà, lối đi quanh xe (bản 1.16)

Chủ app xem bản 1.16 trên TestFlight (25/12) và góp ý ba việc.

- **Ba cột đèn giao thông trước UBND:** ngã ba đã bỏ từ 0.37 và đèn được tắt, nhưng lệnh tắt chỉ ẩn bản vẽ bằng mã, không ẩn ảnh chibi thêm ở 0.101.95. Ảnh tải xong trước lệnh tắt thì ở lại, nên lúc có lúc không. Đã ẩn cả hai. Kiểm thử: `tests/fix107_signals.spec.ts`.
- **Noel:** bỏ các cặp cột gỗ trên vỉa hè. Mỗi nhà một dây đèn dưới mái hoặc trên cửa, hai vòng thông (cửa nhà trọ, đầu hồi chợ); vị trí ở `World.XMAS_STRINGS`, `XMAS_WREATHS`. Tranh cắt từ `deco_xmas.png` bằng `tools/art/noel_nha.py`. Dây cờ, lồng đèn, Tết vẫn dùng cột.
- **Khách kẹt quanh xe:** lối trước bánh xe chỉ vừa một người mà khách tới và khách về đi ngược chiều. Nay đi một chiều (`AROUND` trong `src/world/stall.ts`): khách từ bên trái đi vòng sau xe rồi nhập hàng bên phải, khách về đi lối trước xe sang trái. Khách đứng uống dùng chỗ xa xe trước, và đứng né đồ trang trí người chơi đặt.

Đo bằng mô phỏng 7 phút, đông khách, có biển Welcome cạnh xe:

| | Trước | Sau |
|---|---|---|
| Thời gian đi mà phải đứng chờ | 17,9% | 0,6% |
| Số cặp người đứng chồng lên nhau quanh xe (trung bình) | 1,32 | 0,37 |
| Khách phục vụ được | 59 | 67 |

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.16)

## 0.101.108: khai trương mặt bằng mà phố vẫn như cũ (cho bản 1.17)

Người chơi "ki te" hỏi qua email sáng 26/12: "Chức năng mở mặt bằng thuê có tác dụng gì, tại sao mở xong nó vẫn như cũ".

- **Nguyên nhân:** từ 0.101.87–0.101.88 đã bỏ mặt tiền và bảng hiệu vẽ bằng mã, nhưng không có gì thay vào. Khai trương xong căn nhà vẫn đóng cửa cuốn, treo bảng "CHO THUÊ". Tác dụng (khách +25%, chờ lâu hơn 30%) vẫn chạy ngầm. Phần "Vào quán" gỡ ở bản 1.15 mà trang hướng dẫn vẫn bảo bấm.
- **Sửa:** khi đã khai trương, tranh phố vẽ mặt tiền chibi `shop_open.png` thay cho `h6.png` (`World.SHOP_OPEN`), tên quán chèn lên bảng gỗ, tối có quầng sáng ở cửa, dây đèn Noel dời lên trên lan can. Ván đã khai trương từ trước tự hiện đúng. Chỗ chạm trước nhà đổi tên: Mặt bằng cho thuê, Đang sửa sang, Quán của bạn.
- **Bảng Giấc mơ có mặt bằng** ghi rõ mở quán được gì (trước và sau khi ký), và rằng vẫn bán ở xe cà phê.
- **Trang web:** sửa mục hướng dẫn, thêm hỏi đáp.
- Kiểm thử: `tests/fix108_shop.spec.ts` (so điểm ảnh căn nhà), `phase50` cập nhật.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (hướng dẫn, hỏi đáp, nhật ký 1.17)

## 0.101.109: rà soát chữ trong toàn game (cho bản 1.17)

Chủ app (26/12): "rà soát lại game xem nội dung dài dòng quá không, tất cả mọi thứ, nâng cao giúp người dùng trải nghiệm tốt nhất".

**Cách đo:** `tests/audit_text.spec.ts` mở 35 bảng ở màn dọc, đếm chữ và độ dài phải cuộn; `tests/audit_toast.spec.ts` ghi mọi thông báo trong một ngày bán. Cả hai chỉ chạy khi đặt `AUDIT_OUT`.

**Nguyên tắc từ nay:** mỗi thẻ có tên, một dòng "được gì", nút bấm. Không lặp điều nhãn hoặc nút đã nói. Giải thích phụ đặt trong `more()` (dòng chạm để mở). Giá, điều kiện, hạn dùng, mức phạt, lãi vay luôn hiện. Lời thoại và chuyện không quá 135 ký tự.

| Bảng | Số chữ trước | Sau | Phải cuộn trước (lần màn hình) | Sau |
|---|---:|---:|---:|---:|
| Quầy hàng | 572 | 214 | 1,7 | 0,4 |
| Cơ quan phường | 401 | 190 | 1,1 | 0,7 |
| Nhật ký hàng xóm | 461 | 262 | 1,4 | 0,7 |
| Giấy tờ | 573 | 350 | 1,2 | 0,5 |
| Bản đồ khu phố | 242 | 134 | 0,5 | 0,0 |
| Kế hoạch lớn | 262 | 140 | 0,7 | 0,2 |
| Người phụ quán | 326 | 217 | 0,5 | 0,1 |
| **Cả 35 bảng** | 7342 | 4817 (−34%) | 13,8 | 6,8 (−51%) |

- **Quầy hàng:** món pha được lên trước; thẻ còn tên, giá, "Lãi · còn mấy ly"; chạm món để xem công thức và vốn; thiếu gì ghi đúng món đó; món chưa mở gom vào một dòng. Bỏ câu nội bộ "bán hàng có ở phase sau" bị lọt ra.
- **Tạp hoá:** đồ hết, sắp hết (của món đã mở) lên đầu; nút "Thêm N món sắp hết".
- **Giấy tờ, Cơ quan, Sổ trật tự:** tên giấy ngắn lại, bỏ dòng trạng thái lặp, nội quy và mức phạt nằm trong dòng chạm để mở; vụ gần đây lên đầu.
- **Sổ nhiệm vụ:** việc xong chờ nhận thưởng lên đầu, việc đã nhận xuống cuối.
- **Thông báo:** chuyện người khác bị xử lý không báo giữa màn hình nữa, chỉ ghi vào Sổ trật tự. Khoảng 35 câu còn lại rút ngắn.
- **Chuyện đời sống:** 45 đoạn dài rút còn một hơi đọc, giữ ý, giữ lựa chọn và phần thưởng.
- **Bản tiếng Anh:** dịch mọi câu mới; sửa vài câu ghép sai có sẵn (đơn vị ở tạp hoá, ca làm của người phụ, dấu ★ ○ • đứng đầu câu).
- **Kiểm thử:** cập nhật câu chữ trong 20 bài. Trượt sẵn từ trước, không do lần này (đã so với bản cũ): `phase0`, `phase3`, `phase9:118`, `phase14` (2), `phase19:35`, `phase19b:29`, `phase26:25`, `phase27:19`, `phase59:23` (lúc được lúc không), `devices0751c`.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.17, tên giấy phép)

## Còn kiểu cũ (chờ anh vẽ tiếp)
Dãy nhà xa phía sau và bầu trời (lớp parallax), xe đậu của chú Bảy (`moto_park`), xe tải (trật tự đô thị, điện lực, cứu hoả), xe nhìn trước / sau ở đường nhánh, người đi bộ nhìn ngang, bảng thông báo công viên, đèn đường. Nhà ống vẫn dùng lại vài mẫu (lật gương) vì bảng A chỉ có 8 nhà ống: nên vẽ thêm 4–6 mẫu (prompt A2 trong `docs/art/PHASE_86_PROMPTS.md`). Bảng xe còn thiếu: xe tải, xe cứu hoả, xe thang điện lực, xe đậu không người.

**Soi từ video 08:13 (0.101.34), phần cần vẽ hoặc làm lớn hơn code:**
1. ~~Vỉa hè phố~~ (đã vẽ lại ở 0.101.35), cỏ, vệt xi măng.
2. Màn làm bánh mì: thớt, kệ nguyên liệu, thanh hướng dẫn vàng "Tiếp theo" và thùng còn là hình phẳng; cần bộ ảnh bàn bếp (thớt, thùng rác gỗ, khay nguyên liệu, thanh hướng dẫn dạng bảng gỗ) như bộ đã làm cho màn pha cà phê.
3. Các bảng nhiều chữ (Bản đồ, Sổ nhiệm vụ, Nhật ký hàng xóm, Kế hoạch lớn, Đơn hàng, Tạp hoá, Nâng cấp): khung đã chibi nhưng ruột là thẻ phẳng chữ dày; cần bộ thẻ nhỏ (tab, thẻ vật phẩm, nút +/−, khung ảnh người) để thay dần.
4. Thanh mẹo "Đã hiểu" ở đầu mỗi bảng và dòng hướng dẫn tối "Chạm vỉa hè…": hộp phẳng; nên vẽ bong bóng giấy có ghim.
5. Cần điều khiển (joystick) và icon nút "Cô Ba": hình cũ.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (giao diện mới, ảnh chụp mới, nhật ký)

## Dọn nốt quán trong nhà cũ (26/12, không đổi bản)

- Chủ app: "Bên trong quán sẽ làm lại tất cả xóa cái cũ đi". Mã và tranh trong game đã gỡ từ 0.101.98; lần này xoá nốt nguồn tranh và công cụ dựng phòng nhìn chéo (`tools/art/iso*`, `room_src.jpg`, `docs/art/iso_proto`, `PHASE_89_PROMPTS.html`, phần nền trong quán của `brew_pack.py`). Cần thì vẫn lấy lại được từ lịch sử git.
- README bỏ tám hàng tả quán trong nhà cũ. Kế hoạch quán mới: `docs/phases/PHASE_98_TRONG_QUAN.md`.
- Mặt tiền quán trên phố: chủ app chốt giữ, sau này là cửa vào.
- README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi.
