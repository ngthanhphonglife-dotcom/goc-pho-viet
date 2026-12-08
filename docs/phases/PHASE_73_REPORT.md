# [PHASE 73] Điều khiển chủ quán tự do — Báo cáo tạm (08/12/2026, bản web 0.85.5, thử trên TestFlight)

Phase đang làm, chưa xong. Đã làm bước A (0.85.3) và bước B (0.85.4–0.85.5).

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

## Còn làm
- Bước C: trò chill (câu cá, ném vòng, đá cầu) chơi thật trong cảnh.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (bản thử TestFlight, chưa phát hành)
