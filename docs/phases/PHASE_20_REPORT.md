# [PHASE 20 — MÙA & SỰ KIỆN] Báo cáo (bản 0.20.0)

## Đã làm
**Bốn mùa** — một năm trong game dài 28 ngày, mỗi mùa 7 ngày:
| Mùa | Ngày trong năm | Thời tiết | Khách | Món của mùa | Phố |
|---|---|---|---|---|---|
| Thu | 1–7 | Nắng nhẹ, thỉnh thoảng mưa chiều | Bình thường | Cà phê cốm (32.000đ) | Hoa sữa trắng bay |
| Đông | 8–14 | Nhiều mây, lạnh hơn 8°C, ít mưa to | −8% | Cacao nóng (30.000đ) | Phủ màu lạnh |
| Xuân | 15–21 | Mát hơn 3°C, hay mưa phùn | +5% | Trà mứt tắc (28.000đ) | Cánh hoa đào hồng bay |
| Hạ (mùa mưa) | 22–28 | Nóng hơn 2°C, chiều tối mưa nhiều | +8% | Trà sữa đá (30.000đ) | Nắng vàng |
- Món của mùa dùng nguyên liệu sẵn có, chỉ bán đúng mùa, khách gọi nhiều hơn hẳn món thường. Hết mùa thì món bị khoá kèm dòng "chỉ bán vào mùa …".

**Ba dịp lễ**
| Dịp | Ngày trong năm | Khách | Phố | Quà (mỗi năm một lần) | Đồ trang trí chỉ bán dịp này |
|---|---|---|---|---|---|
| Lễ hội Hoa Sữa | 5–6 | +30% | Dây cờ nhiều màu | +5 uy tín | Cờ hội Hoa Sữa (70.000đ) |
| Tết Trung Thu | 7 | +10% ban ngày, +50% từ 17:00 | Đèn lồng | 1 đèn ông sao | Đèn ông sao (90.000đ) |
| Tết Nguyên Đán | 15–17 | +40% | Đèn lồng đỏ, hoa đào | Lì xì 100.000đ | Cành đào Tết (150.000đ) |
- Đồ giới hạn: mua trong dịp thì giữ mãi; hết dịp không mua thêm được, món chưa có thì ẩn khỏi bảng Trang trí.

**Bảng Lịch mùa** — chạm tờ lịch (góc trên trái màn hình chơi): mùa hiện tại, thời tiết, lượng khách, món của mùa; sự kiện đang diễn ra với nút nhận quà; 5 mốc sắp tới (còn mấy ngày).
- Sáng ngày đầu mùa / ngày đầu sự kiện có thông báo.

## Kỹ thuật
- `src/data/seasons.ts` (mùa, sự kiện), `src/core/Seasons.ts` (tính theo số ngày; chỉ lưu quà đã nhận), `src/screens/SeasonPanel.ts`.
- `weather.ts`: dự báo và nhiệt độ theo mùa. `Business`: món theo mùa. `Decor`: đồ giới hạn + tặng đồ.
- `World.setSeason()`: lớp màu phủ, cánh hoa bay (26 cánh, chỉ chạy khi phố đang chuyển động), dây cờ / đèn lồng vẽ trong lớp phố nên sáng tối theo giờ.
- Art mới: 4 biểu tượng đồ uống, 3 món trang trí.

## Kiểm tra (Playwright)
- `phase20.spec.ts` (2 bài): từng mùa (thời tiết, nhiệt độ, lượng khách, thực đơn, vẻ ngoài), từng sự kiện (trang trí phố, lượng khách, quà chỉ nhận một lần, năm sau nhận lại), đồ giới hạn, khách chuộng món của mùa, mùa hạ mưa nhiều hơn mùa thu, bảng Lịch mùa vừa màn hình, thông báo đổi mùa khi sang ngày, lưu / tải lại.
- Kết quả: `phase20.spec.ts` đạt trên **cả 5 cỡ màn hình** (lượt đầu bài "khách chuộng món của mùa" hỏng vì ngưỡng đếm ngẫu nhiên đặt quá sát; đã sửa bài kiểm tra cho đúng thống kê rồi chạy lại đủ 5 màn hình).
- Chạy lại trên iPhone 15: Phase 0, 5, 7, 8, 11, 13, 16 và Phase 19 bổ sung (dời quầy, chế độ ngang) — 15 bài đều đạt. Các phase khác (1–4, 6, 9, 10, 12, 14, 15, 17, 18, 19) không chạy lại ở bản này.
- Các test cũ chạy với mùa tắt (luôn mùa thu, không sự kiện, thực đơn 5 món) qua cờ thử nghiệm, vì chúng tính sẵn thời tiết và lượng khách theo số ngày.

## Chưa làm / ghi chú
- Cây hoa sữa trên phố vẫn nở quanh năm (hình phố chưa đổi theo mùa; chỉ có màu phủ và cánh hoa bay).
- Chưa có nhiệm vụ riêng cho sự kiện, chưa có trang phục / nhân vật theo dịp.
- Hệ số khách của mùa, sự kiện, nơi bán và các khu đang nhân dồn với nhau — cân lại ở Phase 24.
- Trà đào vẫn chưa có nguyên liệu đào riêng (ghi chú cũ).
- Chưa thử trên điện thoại thật.
