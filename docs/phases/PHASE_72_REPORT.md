# [PHASE 72] Quán nhìn chéo vẽ bằng AI + khu đất rộng — Báo cáo (07/12/2026, bản web 0.85.0, thử trên TestFlight)

## Nội dung
- Cảnh trong quán viết lại theo góc chéo 2:1 (isometric): hai tường sau, sàn gạch bông 7x7 ô, quầy pha sát tường trái (chủ quán đứng sau quầy), tủ mát, kệ, cửa sổ, bảng phấn, cửa ra vào. Sprite do người chơi vẽ bằng Gemini (nguồn `tools/art/iso_src/`, cắt bằng `tools/art/iso_slice.py`, đóng gói `tools/art/iso_pack.py` → `public/art/iso/`).
- Khu đất rộng quanh quán (như game tham khảo Farm And Feast, không sao chép nhân vật): sân hiên bên phải với 3 bàn ngoài trời có ô, vườn cỏ và cây phía trước, đèn đường, vỉa hè, đường có vạch kẻ. Vẽ tạm bằng mã (mặt đất, ô, đèn); sẽ thay bằng hình AI khi có.
- Chủ quán `src/world/HeroAI.ts`: dùng khung hình thật từ ba bảng tư thế (`tools/art/pose_src/`, cắt bằng `tools/art/pose_pack.py`): đi từ trước ×6, đi từ sau ×6, đứng, pha phin, khuấy, cầm ly, bưng khay, lau bàn, vẫy, nói. Còn bản ghép khớp (đầu / thân / tay / chân, chớp mắt, nhép miệng) làm dự phòng.
- Chủ quán tự rời quầy bưng món ra bàn (khi người chơi mang món ra) và ra lau bàn (khi dọn ly bẩn), rồi về quầy (`Interior.tripTo`, nối ở `Boot.floorSale` / `floorClean`).
- Khung nhìn: thu nhỏ để thấy cả quán lẫn sân vườn, kéo hai chiều (dọc và ngang), bong bóng món phóng to cho dễ đọc.
- Giữ nguyên mọi luật: số bàn (3–5), tủ bánh, bếp, tranh / đèn lồng / cây cảnh, nhóm tiệc (bóng bay), đêm nhạc, khách đặc biệt (ngôi sao), ly bẩn, thanh kiên nhẫn, chạm quầy mở bảng Nâng cấp.

## Tệp
- Mới: `src/world/HeroAI.ts`, `public/art/iso/*` (sprite, khung hình, `iso.json`, `poses.json`), `tools/art/iso_pack.py`, `tools/art/pose_pack.py`, `tools/art/pose_src/`, `tests/phase72.spec.ts`, `docs/art/pose_frames.png`.
- Sửa: `src/world/Interior.ts` (viết lại), `src/world/World.ts` (tải và raster sprite, kéo hai chiều), `src/app/Boot.ts` (chuyến đi của chủ quán), `tests/phase66.spec.ts` (toạ độ chạm quầy), `src/version.ts`, `public/sw.js`.

## Bổ sung 0.85.1 (cùng ngày, sau khi nhận hình AI của khách và đồ ngoài trời)
- **Khách AI** (`src/world/GuestAI.ts`, `tools/art/guest_pack.py`, `public/art/iso/guest_*`, `guests.json`): 4 bộ nhân vật (văn phòng, nữ sinh, bà cụ, shipper), mỗi bộ 16 khung: đi từ trước 6, đi từ sau 6, ngồi 4 (ngồi yên, nhấp ly, nói, vẫy). Ánh xạ theo mã nhân vật cũ (`aiSet`); khách đặc biệt, người phụ, phục vụ vẫn dùng hình vector. Khung ngồi có sẵn ghế nhựa đỏ nên ghế trong cảnh bị ẩn khi có khách ngồi; ghế trong cảnh thu nhỏ 0,68 cho khớp. Tâm trạng: đang chờ món thì nói / vẫy (vẫy khi kiên nhẫn dưới 45%), đang dùng thì nhấp ly.
- **Đồ ngoài trời AI** (`props.json`, `prop_*.png`): cây phượng, cây bàng, chuối, xe máy, đèn đường, hàng rào tre, bàn ghế nhựa vỉa hè, xe bánh mì; thay cây, đèn, bàn tạm.
- **Phân chia trong / ngoài**: tường thấp màu đất nung có cột trụ bao khu ăn (mặt trước và mặt phải), hai lối vào có bậc đá (nối đường đất ở vườn và sân hiên).
- **Học từ video Farm And Feast**: bàn đánh số, vòng tiến độ khi chủ quán lau bàn / đưa món, đĩa và ly trước khách đang dùng. Chưa làm: điều khiển nhân vật tự do bằng cần điều khiển, bảng phiếu món phía trên (để phase 73).
- Test: `phase72` (chuyến đi của chủ quán chạy theo bước mô phỏng thay vì chờ đồng hồ, tránh lỗi trên máy ảo chậm), các test quán 65–71 giữ nguyên.

## Sửa lỗi 0.85.2 (màn phố trống sau khi cập nhật và bấm "Tiếp tục")
- Hiện tượng (iPhone, bản TestFlight 0.85.1): vào "Tiếp tục" thì chỉ thấy nền xanh nhạt và HUD, không có phố, nhân vật. Chromium không tái hiện được.
- Nghi ngờ nguyên nhân: 0.85.1 nạp sẵn toàn bộ ảnh quán (sprite chéo, chủ quán, 4 bộ khách, đồ ngoài trời, hơn 100 ảnh PNG, khoảng 9 MB nén, giải nén thành hàng trăm MB) ngay khi dựng phố, dù người chơi chưa vào quán. Trên iPhone dễ hết bộ nhớ / mất ngữ cảnh WebGL nên phố không vẽ được. Đây là giả thuyết, chưa xác nhận trên máy thật.
- Sửa: ảnh quán chỉ nạp khi bấm vào quán (`World.loadInterior()`, có toast "Chưa nạp được quán. Thử lại nhé." nếu lỗi) và giải phóng khi ra phố (`World.releaseInterior()`, `Interior.release()`). Phố không còn phụ thuộc ảnh quán.
- Test: `phase72` kiểm tra ảnh quán có khi ở trong quán và về 0 sau khi ra phố. `phase27` "mẹo lần đầu ở Lịch mùa" đang lỗi từ trước (test chờ câu cũ), không liên quan phase này.

## Còn thiếu (làm tiếp)
- Người phụ, phục vụ và khách đặc biệt vẫn là hình vector cũ; chờ hình AI.
- Điều khiển chủ quán tự do (cần điều khiển, tương tác theo khoảng cách) học từ Farm And Feast: phase 73.
- Trò chill (Phase 71) vẫn là bảng bấm; làm lại thành chơi thật điều khiển nhân vật (phase 73).
- Khung hình chủ quán còn một vài viền nhỏ ở khung lau bàn (đã bỏ cái bàn trong ảnh).

Ảnh: `docs/screens/quan_cheo*.png`, `docs/screens/quan_ngang*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (bản thử TestFlight, chưa phát hành).
