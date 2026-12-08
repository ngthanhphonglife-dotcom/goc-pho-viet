# [PHASE 73] Điều khiển chủ quán tự do — Báo cáo tạm (08/12/2026, bản web 0.85.3, thử trên TestFlight)

Phase đang làm, chưa xong. Đã làm bước A.

## Bước A (0.85.3): chủ quán đi tự do trong quán
- Cần điều khiển (joystick) ngoài phố nay dùng được trong quán: kéo là chủ quán rời quầy đi tự do khắp quán, sân hiên, vườn, vỉa hè (nút tương tác ngoài phố ẩn khi ở trong quán).
- `src/world/Roam.ts` (mới): bản đồ va chạm (tường có hai lối vào, quầy, tủ mát, mặt bàn, cây, đèn, xe, hàng rào, bàn ngoài trời), `slide` (đi trượt dọc vật cản), `stickToGrid` (cần điều khiển → hướng đi trên lưới chéo), `findPath` (A* trên lưới 0,25 rồi nắn thẳng; đích không tới được thì đi tới chỗ gần nhất).
- `Interior`: `roam` (vector cần), `heroAt`; chủ quán đứng nguyên chỗ khi thả cần, quay mặt theo hướng đi (khung đi từ trước / từ sau); khi cần pha chế thì tự đi về quầy; `tripTo` (bưng món, lau bàn) tìm đường từ chỗ đang đứng thay vì từ quầy; về quầy theo đường vòng qua bàn, quầy.
- `Boot`: cần điều khiển trong quán gửi vào `interior.roam`, không làm nhân vật ngoài phố đi.
- Test: `tests/phase73.spec.ts` (đi tự do, không xuyên quầy, không ra khỏi khu đất, `tripTo` từ chỗ xa rồi tự về quầy); các test quán 65–72 giữ nguyên.

## Còn làm
- Bước B: tương tác theo khoảng cách (tới gần quầy / bàn / ghế thì hiện nút làm việc), vòng tiến độ khi tự đưa món, lau bàn, bảng phiếu món.
- Bước C: trò chill (câu cá, ném vòng, đá cầu) chơi thật trong cảnh.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (bản thử TestFlight, chưa phát hành)
