# [PHASE 21 — ÂM THANH & KHÔNG KHÍ] Báo cáo (bản 0.21.0)

## Đã làm
**Âm môi trường nhiều lớp** (chạy liên tục, tự hoà trộn theo hoàn cảnh)
| Lớp | Khi nào nghe rõ |
|---|---|
| Tiếng phố | Ban ngày, càng đông người càng rõ; đêm và mưa to thì lắng xuống |
| Xe cộ xa | Theo mật độ xe (giờ cao điểm sáng / chiều); ở công viên và bờ sông nhỏ hơn |
| Gió | Mùa đông, khi mưa, ở bờ sông |
| Nước | Bờ sông (sóng vỗ), công viên (đài phun nước) |
| Tiếng người lao xao | Chợ buổi sáng, ngày lễ hội, lúc phố đông |

**Âm rời**
- Chim hót buổi sáng và cuối chiều (công viên nhiều hơn); không hót khi mưa và mùa đông.
- Dế kêu ban đêm (trừ khi mưa và mùa đông). Sấm thỉnh thoảng khi mưa to. Còi xe thưa lúc cao điểm.
- Xe chạy ngang giữa màn hình có tiếng lướt qua, đi từ tai này sang tai kia theo hướng xe; xe buýt trầm, dài hơn và có tiếng xì phanh.

**Nhạc nền**: thêm "sáng sớm" (05:30–08:30, tươi và cao hơn) và "lễ hội" (ngày có sự kiện: nhanh, rộn ràng); buổi tối, đêm, mưa đổi tông và bắt đầu từ đoạn hợp âm khác để nghe khác nhau rõ hơn.

**Tiếng thao tác**
- Pha chế: mỗi lần bấm phát tiếng của thao tác đó — xúc cà phê, rót nước, nhỏ giọt, thêm đá, khuấy, vắt tắc, hơi nóng.
- Bước chân khi chủ quầy đi.

**Cài đặt**: thêm thanh **Âm môi trường** (mặc định 70%), tách khỏi Âm nhạc và Hiệu ứng; lưu lại.

## Kỹ thuật
- `src/core/Ambience.ts`: `mix()` và `chances()` là hàm thuần tính mức từng lớp / xác suất âm rời theo hoàn cảnh; lớp nền là nhiễu nâu qua bộ lọc + dao động chậm.
- `Sfx`: thêm âm dạng nhiễu (rót, xúc, hơi nóng, bước chân) và `brewSound()` chọn tiếng theo tên bước.
- Tất cả tổng hợp bằng Web Audio, không thêm file âm thanh nào.
- **Cân mức âm bằng đo đạc:** đo mức trung bình và đỉnh của từng lớp trong trình duyệt rồi chỉnh. Lượt đầu xe lướt qua, sấm to gấp 5 lần nhạc và tiếng xe nền gấp 5 lần — đã hạ: phố yên tĩnh ≈ 1/4 nhạc nền, phố đông ≈ ngang nhạc nền, xe lướt qua và sấm không vượt tiếng "ting" nhận tiền.

## Kiểm tra (Playwright)
- `phase21.spec.ts` (2 bài): công thức pha trộn theo nơi / giờ / thời tiết / mùa / lễ hội; xác suất chim, dế, sấm, còi; hoàn cảnh lấy đúng từ thế giới (nhìn sang bờ sông có tiếng nước); âm rời phát đúng lúc; xe lướt qua; bước chân; nhạc 6 không khí; thanh Âm môi trường (0 thì tắt hẳn, lưu lại); tiếng pha chế đúng thứ tự thao tác.

- Kết quả: `phase21.spec.ts` đạt trên **cả 5 cỡ màn hình** (10 bài). Chạy lại trên iPhone 15: bài âm thanh cũ, Phase 1 (cài đặt), 7 (pha chế), 18 (xe cộ), 20 (mùa) — 12 bài đều đạt. Các phase khác không chạy lại ở bản này.

## Chưa làm / ghi chú
- **Tôi không nghe được âm thanh** — chỉ đo được mức to nhỏ và kiểm tra logic. Âm sắc (nghe có "giống" tiếng chim, tiếng nước, tiếng xe không) cần bạn nghe thử và góp ý; âm tổng hợp đơn giản nên sẽ không giống thu âm thật.
- Chưa có tiếng rao hàng, tiếng trẻ con, tiếng chuông xe đạp (cần giọng / thu âm thật).
- Lồng tiếng nhân vật vẫn tạm tắt.
- Tiếng mưa vẫn theo thanh "Hiệu ứng" (như cũ), chưa chuyển sang "Âm môi trường".
- Chưa thử trên điện thoại thật (iPhone chỉ phát âm sau lần chạm đầu tiên và khi không bật chế độ im lặng).
