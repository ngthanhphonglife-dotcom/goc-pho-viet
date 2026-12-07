# [PHASE 71] Hoạt động chill ngoài giờ — Báo cáo (07/12/2026, bản web 0.84.0)

## Nội dung
Bản đồ khu phố có nút **Chill ngoài giờ** mở bảng ba trò nhẹ. Mỗi trò một lần mỗi ngày, đúng giờ, ở khu đã mở. Đi chơi thì đồng hồ chạy thêm (xe tạm đóng, khách đang chờ ngoài xe về hết) nhưng hồi sức khoẻ. Đang ở trong quán thì phải ra phố trước.

| Trò | Nơi (khu cần mở) | Giờ | Thời gian | Cách chơi | Quà |
|---|---|---|---|---|---|
| Câu cá | Bờ sông (Lv.4) | 5:00–9:00, 16:00–19:00 | 60 phút, +15 sức khoẻ | Ba lần quăng: phao chìm (sau 1,2–3,5 giây) thì giật trong 0,9 giây; giật sớm cá chạy | Cá rô 30.000đ, cá lóc 60.000đ (giật dưới 0,6 giây), cá chép vàng 150.000đ + 2 uy tín (giật dưới 0,38 giây, 40%) |
| Ném vòng ở chợ đêm | Chợ (Lv.2) | 19:00–23:00 | 60 phút, +10 | Ba vòng: kim chạy qua lại, ném khi kim trong ô xanh (rộng 18%); mỗi vòng kim nhanh hơn, ô đổi chỗ | Vòng trúng thứ 1/2/3: hộp sữa đặc 380 ml, gói cà phê hạt 500 g, hộp đào 12 miếng; trúng cả ba lần đầu: Đèn lồng trang trí |
| Đá cầu với tụi nhỏ | Công viên (Lv.3) | 14:00–18:00 | 45 phút, +10 | Cầu rơi xuống, chạm “Đá” khi cầu trong vạch vàng; mỗi lần rơi nhanh hơn 12%; đá hụt hoặc cầu chạm đất là hết (tối đa 12) | Cứ 3 lần +1 uy tín; giữ 8 lần lần đầu: Biển Xin chào |

- Đồ trang trí nhận được vào kho (bảng Trang trí), quà lớn mỗi loại chỉ một lần. Bảng ghi kỷ lục từng trò.
- Đóng bảng giữa chừng thì không tính, không tốn giờ, chơi lại được.
- Lưu `s.chill` (ngày, trò đã chơi hôm nay, kỷ lục, quà đã nhận), làm sạch khi tải save. Chỉ trên máy.

## Tệp
- Mới: `src/core/Chill.ts` (luật, giờ, quà), `src/screens/ChillPanel.ts` (bảng và ba mini-game vẽ bằng thẻ HTML), `tests/phase71.spec.ts`.
- Sửa: `src/app/Boot.ts` (`chill`, `chillPanel`, `chillWhy`, `playChill`), `src/screens/MapPanel.ts` (nút Chill ngoài giờ), `src/screens/screens.css`, `src/core/GameState.ts`, `src/core/save.ts`, `tools/i18n/en_extra.txt`.
- Trang web: `web-only/huong-dan.html` mục 7 thêm thẻ Chill ngoài giờ và hai ảnh (`g-chillPanel.webp`, `g-chillFish.webp`), vi + en.

## Kiểm tra
- `tests/phase71.spec.ts`: nút trên bản đồ, khoá theo giờ (ghi đúng khung giờ), chơi thật câu cá (giật sớm), ném vòng (ba lần ném, nút Về quán), đá cầu (đá hụt); quà tiền / uy tín / nguyên liệu / đồ trang trí, quà lớn chỉ một lần, đồng hồ chạy thêm, hồi sức khoẻ, mỗi ngày một lần, đóng giữa chừng không tính, khu chưa mở thì khoá, không lỗi console. Chạy trên iPhone 15, 1080x1920, iPad.
- Chạy lại phase19 (bản đồ), phase23 (đa ngôn ngữ).
- `npm run check:docs`: OK.

Ảnh: `docs/screens/chill_*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (Hướng dẫn chơi).
