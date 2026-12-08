# Phase 77: Tách phố bên ngoài và quán bên trong (0.89.0)

Chủ dự án yêu cầu "tách biệt khu phố bên ngoài và quán bên trong". Trước đó phố nhìn chéo và phòng quán nằm chung một cảnh (ra khỏi cửa quán là thấy ngay đường, xe, sông). Nay là **hai cảnh riêng**, đi qua cửa để đổi.

## Ngoài phố (Ra phố)
- Chỉ có phố: sân hiên, vỉa hè, đường, công viên, sông, xe cà phê, khách xếp hàng. Phòng quán (sàn, tường, bàn ghế, quầy) không còn hiện.
- Quán là **mặt tiền đặc** (khối 7x7, cao 360): tường kem, chân tường gỗ, cửa kính ở giữa, hai cửa sổ, mái hiên sọc đỏ trắng, bảng tên quán (chữ lấy tên quán của người chơi), mái bằng có gờ. Mặt bên ra vườn có hai cửa sổ. Hiện vẽ bằng đồ hoạ vector; có hình AI riêng cho mặt tiền thì thay vào sau.
- Mặt tiền chia dải 1 ô để xếp lớp đúng: chủ quán, khách, cây đứng sát tường không bị tường đè nhầm.
- Chủ quán không đi xuyên vào quán được (va chạm khối quán). Đứng trước cửa (gx 7,6; gy 3,5) thì nút tương tác thành **Vào quán**.

## Trong quán (Vào quán)
- Chỉ có phòng quán. Phố, xe, người đi bộ, công viên, sông, sân hiên, vườn ẩn hẳn (không còn vẽ và không còn chạy mô phỏng phố: nhẹ hơn).
- Chủ quán chỉ đi trong phòng (gx, gy 0,3..7,75, kể cả bậc cửa), không ra phố được. Camera chỉ nhìn phòng, không kéo ra ngoài.
- Đứng ở lối ra (mặt phải gy 3..4 hoặc mặt trước gx 3..5) thì nút tương tác thành **Ra phố**. Nút "Ra phố" đỏ góc phải vẫn dùng được.

## Sửa lỗi "bấm Tiếp tục thì đứng màn hình" (xem video 08/12)
Màn hình trống màu kem khoảng 2–3 giây sau "Tiếp tục" là lúc nạp ảnh phố nhìn chéo (hơn 150 ảnh), không có chữ báo nên giống như game đứng. Nay màn chuyển cảnh hiện dòng "Đang tải phố…" (xuất hiện sau 0,4 giây nếu còn đang nạp). Tốc độ nạp chưa đổi: cần đo trên iPhone thật.

## Mã
- `src/world/Interior.ts`: `buildFacade()` (mặt tiền), `applyScene()` (bật / tắt từng cảnh bằng `renderable`, không đụng `visible`), `floorG` (sàn tách khỏi nền), `outObjs` / `roomObjs`, `WORLD_IN` (camera phòng), điểm cửa `Near.door`, chỉ cập nhật phố khi ở ngoài phố.
- `src/world/IsoStreet.ts`: `put()` ghi nhớ mọi vật của phố, `setShown()`.
- `src/world/Roam.ts`: `setRoamScene()`, `LAND_IN`, bản đồ va chạm riêng cho từng cảnh (trong quán: tường, quầy, tủ, bàn; ngoài phố: khối quán, nhà phố, cây, cột đèn, bàn sân hiên).
- `src/app/Boot.ts`: nút tương tác `door` gọi `toggleInside()`; màn tải có nhãn.
- `src/screens/screens.ts`, `screens.css`: `Fader.run(between, ms, label)`.
- `src/i18n/en.ts`: "Đang tải phố…".

## Chưa có
- Mặt tiền quán là đồ hoạ vector, chưa phải hình vẽ AI.
- Vào / ra bằng cách đi bộ qua cửa mới có nút tương tác (bấm nút), chưa tự đi xuyên cửa.
- Chủ quán vào quán thì đứng ở quầy (không xuất hiện ở cửa), ra phố thì đứng cạnh xe.
- Các bước sau của Phase 76 (phố chéo khi chưa có quán, chuyển nốt Chú Tư, Cô Ba, công an, xe ôm sang phố mới).

## Test
`tests/phase77.spec.ts`: ngoài phố chỉ hiện đồ ngoài phố, trong quán chỉ hiện đồ trong quán; mặt tiền chặn; nút "Vào quán" / "Ra phố" ở cửa; camera và vùng đi lại trong quán; đổi cảnh hai chiều. `tests/phase75.spec.ts` cập nhật cho cảnh ngoài phố (phố, xe, người, đèn, điểm tương tác); phase 65, 70, 72, 73, 76 vẫn đạt (phase 70 thỉnh thoảng lệch thời gian khi chạy, chạy lại thì đạt).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
