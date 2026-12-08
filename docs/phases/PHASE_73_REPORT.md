# [PHASE 73] Điều khiển chủ quán tự do — Báo cáo tạm (08/12/2026, bản web 0.85.6, thử trên TestFlight)

Phase đang làm, chưa xong. Đã làm bước A (0.85.3) và bước B (0.85.4–0.85.5), nhân viên AI (0.85.6).

## Bước A (0.85.3): chủ quán đi tự do trong quán
- Cần điều khiển (joystick) ngoài phố nay dùng được trong quán: kéo là chủ quán rời quầy đi tự do khắp quán, sân hiên, vườn, vỉa hè (nút tương tác ngoài phố ẩn khi ở trong quán).
- `src/world/Roam.ts` (mới): bản đồ va chạm (tường có hai lối vào, quầy, tủ mát, mặt bàn, cây, đèn, xe, hàng rào, bàn ngoài trời), `slide` (đi trượt dọc vật cản), `stickToGrid` (cần điều khiển → hướng đi trên lưới chéo), `findPath` (A* trên lưới 0,25 rồi nắn thẳng; đích không tới được thì đi tới chỗ gần nhất).
- `Interior`: `roam` (vector cần), `heroAt`; chủ quán đứng nguyên chỗ khi thả cần, quay mặt theo hướng đi (khung đi từ trước / từ sau); khi cần pha chế thì tự đi về quầy; `tripTo` (bưng món, lau bàn) tìm đường từ chỗ đang đứng thay vì từ quầy; về quầy theo đường vòng qua bàn, quầy.
- `Boot`: cần điều khiển trong quán gửi vào `interior.roam`, không làm nhân vật ngoài phố đi.
- Test: `tests/phase73.spec.ts` (đi tự do, không xuyên quầy, không ra khỏi khu đất, `tripTo` từ chỗ xa rồi tự về quầy); các test quán 65–72 giữ nguyên.

## Bước B (0.85.4): tương tác theo khoảng cách
- Đứng gần khách đang chờ món (trong 1,6 ô) thì hiện nút "Phục vụ bàn N"; gần bàn có ly bẩn thì hiện "Dọn bàn N" (nút tương tác dưới phải, `Interior.nearby`, `Boot.interiorInteract`). Bấm nút chạy đúng luồng cũ như chạm khách / chạm ly: có món pha sẵn thì đưa ngay, chưa có thì mở pha món.
- Chủ quán đang đi tự do thì đưa món / lau bàn xong đứng nguyên chỗ (không tự về quầy); vòng tiến độ vẫn hiện. Lúc pha món chủ quán tự về quầy.
- Chạm thẳng vào khách / ly trên màn hình vẫn dùng được như trước.
- Test: `phase73` thêm ca đứng gần khách, nút hiện đúng chữ, bấm nút mở pha món.

- **Bảng phiếu món (0.85.5):** dải phiếu phía trên cảnh quán (dưới ô lịch), mỗi khách chờ món một phiếu "Bàn N + tên món + thanh kiên nhẫn" (xanh, vàng, đỏ theo mức chờ), bàn có ly bẩn có phiếu "Dọn ly". Chạm phiếu = chạm khách / ly (cùng luồng `floorTap` / `floorClean`). Cuộn ngang khi nhiều phiếu (`Boot.syncTickets`, `.tickets` trong `style.css`). Ảnh: `docs/screens/quan_phieu_mon.png`.
- Test: `phase73` có ca bảng phiếu (đúng số phiếu, nằm trong màn hình, chạm phiếu mở pha món); chạy trên iPhone 15, Pro Max, 360x640.

## Nhân viên AI (0.85.6)
- 5 bảng nhận từ người chơi (Mai, Tú, Ngân, Chị Hạnh, Khang): mỗi bảng đi từ trước 6, đi từ sau 6, làm việc 4–7 khung (rót phin, khuấy, bưng khay, cúi chào; Ngân và Chị Hạnh có thêm đứng, vẫy, nói). Nguồn `tools/art/staff_src/`, cắt bằng `tools/art/staff_pack.py` (có bước gỡ vệt mặt quầy dính trong khung pha chế), ra `public/art/iso/staff_*.png` + `staff.json`, xem thử `docs/art/staff_frames.png`.
- `StaffAI` (trong `GuestAI.ts`): rót phin xen khuấy khi pha, bưng khay khi đưa món, đứng chờ thỉnh thoảng vẫy / nói / cúi chào; `staffSet` ánh xạ mã vector cũ (`mai`, `sv1`, `sv2`, `kh_vp2`, `khang`). Nạp lười cùng ảnh quán.
- Đã nhận thêm hình cho bước C (chưa ghép): `tools/art/chill_src/hero_chill.png` (chủ quán câu cá, ném vòng, đá cầu, 3x6 khung) và `props_chill.png` (cần câu, bến gỗ, cá, ủng, giỏ, bàn ném vòng, vòng, cầu, giỏ quà, bảng thưởng, lau sậy).

## Chuyển động mượt (0.85.7)
- **Hết trượt chân:** khung đi tính theo quãng đường đã đi (`gait += quãng/190`), không theo đồng hồ; đi chậm thì chân bước chậm, đứng thì dừng khung. Nhịp nhún theo khung bước (`GAIT_CYCLE` chung cho khách, chủ quán, người phụ).
- **Người phụ / phục vụ nay đi thật:** `Interior.errand(key, bàn, "serve"|"fix")` — khi Boot tính xong một lần đưa món / dọn bàn của Mai, Tú... hay phục vụ, họ đi từ chỗ đứng tới bàn (tìm đường né quầy, bàn), bưng khay đưa 1 giây (dọn 1,4 giây) rồi đi về chỗ. Chỉ là hình ảnh; tiền và việc vẫn tính như cũ. Dùng chung `stepTrip` với chủ quán.
- **Chuyển cảnh:** quay hướng thì thân ép nhẹ 0,14 giây; chủ quán tăng / giảm tốc êm khi chạm / thả cần (không giật từ 0 lên tốc độ đi); thở nhẹ khi đứng.
- **Đứng rảnh có sinh khí:** chủ quán đứng ở ngoài quầy thì cứ ~16 giây vẫy tay, nói chuyện, quay nhìn sang phía kia.
- Test: `phase73` thêm ca người phụ đi ra bàn rồi về, chủ quán tăng tốc êm (bước đầu ngắn hơn bước sau).

## Trò chill dùng hình mới (0.85.8)
- Hình người chơi vẽ (`tools/art/chill_src/`) cắt bằng `tools/art/chill_pack.py` ra `public/art/chill/`: 18 khung chủ quán (câu cá, ném vòng, đá cầu, mỗi trò 6 khung) và 12 đồ vật (cần câu, bến gỗ, cá chép vàng, cá bạc, ủng, giỏ, bàn ném vòng, vòng, cầu, giỏ quà, bảng thưởng, lau sậy); lòng vòng và lòng cần câu được làm trong suốt. Xem thử: `docs/art/chill_frames.png`.
- `ChillPanel`: ba mini-game giữ nguyên luật và nút (test Phase 71 không đổi) nhưng chủ quán nay hoạt hình theo từng bước: câu cá (kéo cần, quăng, chờ, cá cắn, giật, giơ cá), ném vòng (vung tay, vòng bay, reo mừng / tiếc), đá cầu (đá chân trái / phải theo nhịp, hụt thì ôm đầu, giỏi thì reo). Bến gỗ, lau sậy, bàn ném vòng, cầu hiện bằng hình thật; cá bắt được hiện đúng loại.
- **Chưa làm:** chơi các trò này ngay trong cảnh (đi tới bến sông / bàn ném vòng bằng cần điều khiển). Ba nơi chơi nằm ở khu bản đồ ngoài quán, chưa có cảnh chéo; sẽ làm cùng Phase 75 (viết lại khu phố nhìn chéo).

## Hạ chi phí mở quán (0.85.9)
- Mở quán vẫn cần uy tín Lv.3 và giấy hộ kinh doanh, nhưng tiền cọc + sửa sang giảm từ 5.000.000đ xuống 2.000.000đ (cọc 1.300.000đ + sửa 700.000đ). Tiền thuê hằng tuần giữ 400.000đ. Sửa ở `DREAM` (`src/core/Dream.ts`); bảng giấc mơ, thanh dành dụm và mô phỏng kinh tế tự theo.
- Test `phase50` (thanh dành dụm "/ 2.000.000đ", còn 10 triệu sau khi ký) và `phase65` cập nhật.

## Bong bóng món gọn hơn (0.85.10)
- Người chơi thử trên máy thật: bong bóng gọi món to, chồng lên nhau và che quầy / người phụ, lại trùng với dải phiếu món. Nay bong bóng nhỏ hơn (148x50, chữ 25), hai khách cùng bàn lệch sang hai bên và so le độ cao, đuôi chỉ về phía khách; vùng chạm giữ nguyên. Ảnh: `docs/screens/quan_phieu_mon.png`.

## Còn làm
- Bước C còn lại: chơi trò chill ngay trong cảnh (cùng Phase 75, khu phố nhìn chéo).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (bản thử TestFlight, chưa phát hành)
