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

## Còn thiếu (làm tiếp)
- Khách và người phụ vẫn là hình vector cũ (thu cho vừa cảnh); chờ hình AI.
- Cây, xe máy, đèn đường, hàng rào, bàn ngoài trời đang tạm; chờ hình AI.
- Trò chill (Phase 71) vẫn là bảng bấm; làm lại thành chơi thật điều khiển nhân vật (phase 73).
- Khung hình chủ quán còn một vài viền nhỏ ở khung lau bàn (đã bỏ cái bàn trong ảnh).

Ảnh: `docs/screens/quan_cheo*.png`, `docs/screens/quan_ngang*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (bản thử TestFlight, chưa phát hành).
