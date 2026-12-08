# Phase 75: Phố nhìn chéo liền với quán (0.86.0–0.86.3)

Chủ dự án chọn "làm đầy đủ" và yêu cầu mọi thứ đều chuyển động. 13 bảng hình AI (nhà phố, công trình, cửa hàng, ô nền, đồ đường phố, xe, 6 người đi đường, công viên) nằm ở `tools/art/street_src/`, cắt bằng `tools/art/street_pack.py` thành 152 ảnh trong `public/art/street/` (kèm `street.json`, bảng xem thử `docs/art/street_frames.png`).

## Làm được
- **Liền một mạch:** quán, sân hiên, vườn, vỉa hè, đường, công viên, bờ kè, sông và bờ bên kia cùng một cảnh nhìn chéo. Từ trong quán nhìn ra thấy phố; chủ quán đi bộ từ quán ra tận lan can bờ sông, camera đi theo (êm, có vùng chết giữa màn hình).
- **Phố dài** (gy từ -16 đến 33): 10 nhà phố hai phía quán (sau quán và phía vườn), đường hai làn, vạch qua đường, trạm buýt, cột điện, đèn đường, cây, ghế, xe bán hàng; bên kia đường là công viên (cổng vòm, đài phun nước, ghế, bảng tin), kè có lan can, bậc xuống nước, cầu tàu, sông, bờ xa có cây.
- **Mọi thứ đều động** (`src/world/IsoStreet.ts`): xe máy, shipper, xe đạp, taxi, buýt chạy hai làn có tránh nhau, buýt dừng 4 giây ở trạm; 14 người đi bộ (khung bước chân 6 khung, dừng nhìn quanh) đi hai vỉa hè và sang đường ở vạch kẻ, xe nhường người qua đường và chủ quán đứng giữa đường; cây đung đưa; sóng gợn trên sông, vệt sáng, thuyền trôi lắc nhẹ; đài phun nước có tia và vòng gợn; xe bán hàng bốc hơi; đèn đường bật dần từ 17:30, tắt lúc 6:30, nhấp nháy nhẹ; mèo thở.
- **Chiều sâu:** mọi vật xếp lớp theo gx + gy; nhà tự mờ khi che chủ quán.
- **Va chạm:** `src/world/StreetMap.ts` (dữ liệu phố, hộp cấm của nhà, cột đèn, cây, đài phun nước, sông); `Roam.ts` mở rộng khu đi lại (LAND gx 0.3..19.3, gy -15.6..32.6), A* có độ lệch hàng cho gy âm.
- **Bộ nhớ:** chỉ nạp ảnh phố khi vào quán, raster ở min(rs, 0.8); xe nạp hai hướng chạy dọc phố; nhà chưa dùng không nạp. Mỗi khung hình tốn khoảng 0,5 ms trong test.

## Đổi trong quán
Sàn trong nhà vẫn vẽ bằng đồ hoạ; phần ngoài sàn là ô nền sprite (`IsoStreet`). Bỏ hàng rào cây và mép đất dày cũ. Hai xe máy đỗ trên đường dời vào sân. Phố cũ (2D, có Chú Tư, Cô Ba, nhiệm vụ, cửa hàng, bản đồ) vẫn dùng như trước qua nút "Ra phố".

## 0.86.1: tương tác và chill trong phố mới
- **Điểm tương tác** (`POIS` trong `StreetMap.ts`): đứng gần thì nút tương tác hiện tên điểm (như nút "Phục vụ bàn"), biểu tượng nhỏ nổi lên đung đưa trên điểm khi chủ quán lại gần. Mỗi điểm dùng lại mã điểm nóng của phố cũ nên mở đúng bảng cũ và vẫn tính nhiệm vụ "ghé": UBND, trạm y tế, công an, ngân hàng, quản lý thị trường (nhà đầu dãy), sạp chợ sỉ, tiệm Chú Tư, tạp hoá Cô Ba (mở cửa hàng), bảng tin (nhiệm vụ), bản đồ, bảng thông báo công viên (dán tờ rơi), lan can bờ sông (ngắm hoàng hôn).
- **Chill tại chỗ:** câu cá ở lan can cạnh cầu tàu, ném vòng ở bàn chợ đêm trước chợ (chỉ hiện từ 18:30), đá cầu ở sân công viên (quả cầu bay lên xuống). Dùng đúng luật cũ: giờ chơi, khu đã mở, mỗi ngày một lần; mở ChillPanel; xong thì đồng hồ chạy thêm, quán đóng cửa trong lúc đi chơi (không cho đi khi còn khách chờ món).
- Phố đổi bố cục: phía sau quán là nhà cho thuê, công an, trạm y tế, chợ; phía vườn là nhà phố, tiệm sửa xe, tạp hoá, UBND, ngân hàng. Phố dài gy -22..33.

## Còn làm
- Phase 74 (quán thứ hai) dùng phố này; 73b (nhân vật AI còn lại).
- Chưa có: bánh xe quay, mèo vẫy đuôi (cần khung hình); hướng dẫn mũi tên của nhiệm vụ ở phố mới (phố cũ vẫn có).

## Test
`tests/phase75.spec.ts` (đi từ quán tới bờ sông và camera đi theo, nhà chặn đường; xe, người, thuyền chuyển động và xe nhường chủ quán; đèn đêm; điểm tương tác mở đúng bảng, chill tại chỗ), `tests/phase73.spec.ts` cập nhật biên khu đi lại.

## 0.86.3: mèo vẫy đuôi

- Bảng `tools/art/street_src/cat.png` (6 con mèo ngồi) → `k_cat0..3` (con 2, 3 và con 4, 5 lật ngược, căn theo đầu, cùng một khung). Mèo ngồi yên 3 giây rồi vẫy đuôi 3 giây, lặp lại. Dời mèo ra trước nhà phố (gx 8.8, gy 11.4) vì chỗ cũ bị biển báo che.
- `street_pack.py` giữ nguyên mục `k_ringtable`, `k_shuttle` trong street.json khi chạy lại.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)

## 0.86.2: mũi tên nhiệm vụ trong phố mới

- Nhiệm vụ đang theo dõi có bước "ghé thăm" chưa làm: biểu tượng điểm tương ứng ngoài phố có viền vàng nhấp nháy và hiện từ xa (không chỉ khi lại gần 6 ô). `Boot.questVisitId()` → `Interior.setGoal()` → `IsoStreet.setGoal()`.
- Còn làm: bánh xe quay (ảnh xe liền khối; sẽ cho xe rung nhẹ bằng code).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi
