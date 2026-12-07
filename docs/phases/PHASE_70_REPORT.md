# [PHASE 70] Khách đặc biệt và chuyện trong quán — Báo cáo (07/12/2026, bản web 0.83.0)

## Nội dung
Ba người quen trên phố thỉnh thoảng vào quán trong nhà, ngồi lâu và kể chuyện. Mỗi người một chuỗi ba chương; hết mỗi chương họ nhờ một việc nhỏ, làm xong thì lần sau họ ghé kể tiếp. Hết chương ba là một kỷ niệm dán vào Sổ ảnh.

| Khách | Giờ hay ghé | Món ruột | Truyện | Việc nhờ trước chương 2 / chương 3 | Kỷ niệm |
|---|---|---|---|---|---|
| Ông Bảy | 7:00–10:00, 15:00–17:30 | Cà phê đen | Phố Hiên Nhà ngày xưa | Treo Tranh phố cũ / bán 5 ly cà phê đen trong một ngày | Tấm ảnh phố xưa |
| Cô Sáu | 10:30–13:30 | Trà tắc | Gánh rau của má | Có Bếp nhỏ / quán đạt từ 4 sao | Gánh rau có người nối |
| Anh Phong | 17:30–20:30 | Cà phê sữa | Tấm ảnh lúc phố lên đèn | Đêm nhạc đang diễn / treo Dây đèn lồng | Quán lúc phố lên đèn |

- **Luật:** mỗi lượt dò (15 giây chơi) nếu quán còn ghế trống, chưa có khách đặc biệt nào trong quán và có người đủ điều kiện (đúng giờ quen, hôm nay chưa kể, đã xong việc nhờ) thì 50% một người vào. Mỗi người tối đa một chương mỗi ngày.
- **Trong quán:** khách đặc biệt có ngôi sao vàng ở góc bong bóng, chờ lâu gấp đôi, ngồi lâu gấp 1,8 và không gọi thêm. Mang món ra (người chơi, người phụ hay phục vụ bàn đều được) thì sau chưa tới một giây là hội thoại kể chương (chân dung có sẵn của nhân vật); trong lúc kể khách khác không mất kiên nhẫn.
- **Thưởng mỗi chương:** 50.000đ + 2 uy tín, 80.000đ + 3, 150.000đ + 4. Sau mỗi chương có dòng nhắc việc nhờ tiếp theo.
- **Bảng Nâng cấp quán** có mục **Khách đặc biệt**: mỗi người một thẻ (Chương n/3 hoặc Đã kể hết) kèm dòng nhắc giờ ghé hoặc việc đang nhờ.
- **Sổ ảnh:** thêm ba khoảnh khắc vẽ bằng mã (ảnh cũ ngả màu và chân dung Ông Bảy; đòn gánh hai thúng rau với Cô Sáu và con gái; quán lên đèn lúc hoàng hôn với Anh Phong và máy ảnh).
- **Lưu trữ:** `s.vips` (số chương đã kể, ngày kể gần nhất), làm sạch khi tải save (chỉ giữ id hợp lệ, số chương 0–3). Chỉ trên máy.

## Tệp
- Mới: `src/core/SpecialGuests.ts` (dữ liệu ba người, điều kiện, tiến độ), `tests/phase70.spec.ts`.
- Sửa: `src/app/Boot.ts` (`vips`, `specialCtx`, `specialTick`, `spawnSpecial`, `specialStory`; tên khách đặc biệt hiện ở màn pha), `src/core/ShopFloor.ts` (cờ `special`, chờ / ngồi lâu hơn, không gọi thêm), `src/world/Interior.ts` (ngôi sao trên bong bóng), `src/screens/CafePanel.ts` (mục Khách đặc biệt), `src/core/Album.ts` + `src/screens/AlbumPanel.ts` (ba khoảnh khắc mới), `src/core/GameState.ts`, `src/core/save.ts`, `tools/i18n/en_extra.txt` (bản tiếng Anh cho toàn bộ lời kể, gợi ý, thông báo).
- Trang web: `web-only/huong-dan.html` (mục 8 thêm thẻ Khách đặc biệt và ảnh `g-specialGuest.webp`, vi + en).

## Kiểm tra
- `tests/phase70.spec.ts`: giờ quen, dò ngẫu nhiên tự đưa khách vào, chờ lâu gấp đôi, hội thoại đúng người kể, thưởng, mỗi ngày một chương, từng việc nhờ (tranh, 5 ly đen, bếp, 4 sao, đêm nhạc phải đang diễn, đèn lồng), ba kỷ niệm trong Sổ ảnh, mục Khách đặc biệt trong bảng, không lỗi console. Chạy trên iPhone 15, 1080x1920 và iPad.
- Chạy lại: phase23 (đa ngôn ngữ), phase58 (sổ ảnh), phase65–67, phase69: đều qua.
- Test các phase cũ tắt khách đặc biệt bằng cờ `gpv.test.novips` (trong `tests/helpers.ts`, bật lại bằng `vips: true`), vì hội thoại kể chuyện mở ra bất ngờ khi khách đặc biệt được mang món. `tests/phase65.spec.ts` tắt "gọi thêm" của Phase 66 ở bước chờ khách về (trước đây 20% lần chạy khách ngồi lại gọi thêm nên test chập chờn).
- `npm run check:docs`: OK.

Ảnh: `docs/screens/khach_dac_biet_*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (Hướng dẫn chơi).
