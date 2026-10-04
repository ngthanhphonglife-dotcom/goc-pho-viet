# [PHASE 14 — NPC SỐNG: LỊCH TRÌNH + TÌM ĐƯỜNG + ĐÁM ĐÔNG] Báo cáo

## Đã làm
- **Lịch sinh hoạt theo giờ**:
  - **Chú Tư**: 06:00 sửa xe → 11:30 nghỉ trưa → 12:30 sửa xe → 18:30 ngồi hóng mát → 22:00 về nhà.
  - **Cô Ba**: 06:00–21:00 bán tạp hoá → 21:00 dọn hàng → 22:00 về nhà.
  - **Mai**: 06:00 ngồi cà phê → 11:00 đi làm → 15:00 quay lại ngồi → 20:00 về.
  - Người vắng mặt thì không hiện trên phố và không chạm được.
- **Đổi chỗ bằng đi bộ có tìm đường** (né bàn ghế, thùng rác, cột điện); khi giờ nhảy cóc (vào game, sang ngày mới) thì đặt thẳng vào đúng chỗ.
- **Người qua đường có tên** (Anh Hoàng, Lan, Nam, Minh): ban ngày đi lại, 22:00–05:45 về nhà; gặp vật cản thì lách sang làn trống rồi về làn cũ.
- **Đám đông theo giờ**: người qua đường không tên (tối đa 6), đông vào 07–09h, 11–13h, 16–19h; thưa lúc trưa vắng và tối; đêm không có ai.
- **Phản ứng thời tiết**: mưa thì người đi đường, khách xếp hàng và chủ quầy khi rời quầy đều **che ô**, đi nhanh hơn; **Chú Tư và Mai vào mái hiên trú mưa**, tạnh thì quay lại chỗ cũ; mưa nhỏ đường vắng còn một nửa, mưa to gần như không ai ra đường.
- Vị trí ban ngày quen thuộc của mọi nhân vật giữ nguyên, nên nhiệm vụ và hội thoại cũ chạy như trước. Master UI giữ nguyên.

## Kiểm tra (Playwright)
- Phase 14 (2 bài) trên 5 màn hình: đúng việc – đúng chỗ theo từng khung giờ · vắng mặt không chạm được · đêm người qua đường về hết, sáng quay lại · đổi chỗ có đi bộ, không xuyên vật cản · mưa: trú, che ô, tạnh thì về; nhảy giờ lúc mưa · nói chuyện được với người đang trú mưa · mật độ đám đông theo giờ/thời tiết · người qua đường lách cột điện rồi về làn.
- Phase 0, 3, 4, 5, 6, 8 và bài âm thanh chạy lại trên iPhone 15. Các phase còn lại không chạy lại ở bản này.

## Sửa trong lúc làm
- Người qua đường về làn cũ quá sớm nên quẹt vào vật cản → chỉ về làn khi đã đi qua hẳn.
- Mai đứng dậy đi thẳng xuyên thùng rác → bước ra chỗ trống trước rồi mới theo đường đã tìm.

## Ghi chú
- Nhiệm vụ cần gặp Chú Tư / Cô Ba / Mai phải làm trong giờ họ có mặt (đêm họ về nhà).
- Người qua đường không tên không chạm / nói chuyện được.
- Chỗ đứng ban ngày của Chú Tư, Mai vẫn được tính là vật cản cả khi họ đi vắng.
- Phase tiếp theo: **Phase 15 — Quan hệ NPC & Câu chuyện**.
