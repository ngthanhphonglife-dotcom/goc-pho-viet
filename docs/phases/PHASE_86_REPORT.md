# Phase 86 đợt 1 (0.99.0): phố 2D nhìn ngang vẽ lại bằng ảnh chibi AI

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

## Còn kiểu cũ (chờ anh vẽ tiếp)
Dãy nhà xa phía sau (lớp parallax), cây / công viên / bờ sông, đồ vỉa hè (cột điện, ghế, xe máy…), xe cộ trên đường, người đi bộ nhìn ngang. Nhà ống dùng lại một số mẫu (lật gương) vì bảng A chỉ có 8 nhà ống: nên vẽ thêm 4–6 mẫu để phố đỡ lặp.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa chụp lại ảnh phố; sẽ làm khi xong cả đợt)
