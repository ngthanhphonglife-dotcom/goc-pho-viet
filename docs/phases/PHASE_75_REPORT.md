# Phase 75a: Phố nhìn chéo liền với quán (0.86.0)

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

## Còn làm
- **75b:** chuyển tương tác của phố cũ (NPC, nhiệm vụ, cửa hàng, vùng bản đồ) sang phố mới.
- **75c:** chill chơi thật trong cảnh (câu cá ở cầu tàu, ném vòng chợ đêm, đá cầu ở công viên).
- Phase 74 (quán thứ hai) dùng phố này.
- Chưa có: bánh xe quay, mèo vẫy đuôi (cần khung hình).

## Test
`tests/phase75.spec.ts` (đi từ quán tới bờ sông và camera đi theo, nhà chặn đường; xe, người, thuyền chuyển động và xe nhường chủ quán; đèn đêm), `tests/phase73.spec.ts` cập nhật biên khu đi lại.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
