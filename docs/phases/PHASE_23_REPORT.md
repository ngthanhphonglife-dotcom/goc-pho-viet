# [PHASE 23 — CÀI ĐẶT ĐẦY ĐỦ, TRỢ NĂNG, ĐA NGÔN NGỮ] Báo cáo (bản 0.23.0)

## Đã làm
**Hiển thị**
- **Chất lượng hình** Thấp / Vừa / Cao: giới hạn độ nét (tối đa 1,5 / 2 / 3 điểm ảnh thật mỗi điểm màn hình) và số cánh hoa bay (10 / 18 / 26). Máy nóng hoặc giật thì chọn Thấp.
- **Khung hình** 30 / 60 mỗi giây (30 đỡ tốn pin).

**Trợ năng**
- **Cỡ chữ** Thường / Lớn (115%) / Rất lớn (130%) cho các bảng và hội thoại. Mọi bảng giờ đều cuộn được bên trong nên chữ to không tràn màn hình.
- **Tương phản cao:** chữ đậm hơn, viền rõ, nền bảng đặc, bỏ chữ nghiêng nhạt.
- **Giảm chuyển động:** bỏ hiệu ứng trượt / mờ dần, bỏ cánh hoa bay, camera tới nơi ngay. Mặc định theo cài đặt "giảm chuyển động" của máy.
- **Hỗ trợ mù màu:** thanh pha chế có hoa văn sọc và đổi sang xanh dương – cam; thanh kiên nhẫn của khách đổi xanh dương → cam → nâu sẫm; nhãn còn hạn / hết hạn, giá tăng / giảm không còn chỉ dựa vào xanh lá – đỏ.

**Ngôn ngữ: Tiếng Việt / English**
- Chọn trong Cài đặt › Ngôn ngữ; game lưu rồi tự tải lại.
- Bản tiếng Anh gồm khoảng **1.050 câu**: menu, màn hình chơi, mọi bảng, thông báo, nhiệm vụ, thành tựu, giấy tờ và nội quy, bài hỏi nhanh, lời thoại, 24 câu chuyện hàng xóm, mùa và sự kiện, bản đồ, lưu game, cài đặt.
- Giữ tiếng Việt có chủ ý: biển hiệu vẽ trên phố (SỬA XE, TẠP HOÁ…), tên riêng (Chú Tư → "Uncle Tư", Hoa Sữa, Bạc xỉu), đơn vị tiền "đ".
- Câu nào chưa có bản dịch thì hiện nguyên tiếng Việt chứ không lỗi.

## Kỹ thuật
- `src/i18n/`: game vẫn viết bằng tiếng Việt; bản tiếng Anh dịch ở tầng hiển thị — mọi chữ đưa lên trang đi qua `tr()` (theo dõi thay đổi của trang), tra theo câu gốc. Câu có chỗ chèn số / tên khớp theo mẫu; câu ghép nhiều mảnh thì tách theo dấu ngăn rồi dịch từng mảnh. Hội thoại dịch cả kịch bản trước khi chạy chữ.
- `tools/i18n/extract.py` gom mọi câu tiếng Việt trong mã; `build.py` ghép với `en.json` + `en_extra.txt` thành `src/i18n/en.ts` và **báo câu nào chưa có bản dịch** → thêm tính năng mới không quên dịch.
- `Settings` thêm `lang, quality, fps, text, contrast, reduceMotion, colorblind`; `World.setQuality / setReduceMotion / fps`.

## Kiểm tra (Playwright)
- `phase23.spec.ts` (2 bài):
  - Đồ hoạ (độ nét thật đổi, hình vẽ lại), 30 khung hình (đếm số lần cập nhật), cỡ chữ (đo tỉ lệ, 6 bảng + hội thoại vẫn vừa màn hình ở mức Rất lớn), tương phản, giảm chuyển động, mù màu, lưu lại sau khi mở lại.
  - English: đổi ngôn ngữ, menu, màn hình chơi (chữ không bị cắt), đi qua 15 bảng, lịch mùa ngày lễ hội, thông báo có chèn số và tên, hội thoại; **gom mọi câu còn tiếng Việt lọt ra màn hình — phải bằng 0**; đổi lại Tiếng Việt.

- Kết quả: `phase23.spec.ts` đạt trên **cả 5 cỡ màn hình** (10 bài). Chạy lại trên iPhone 15: Phase 0, 1, 6, 19 bổ sung, 21, 22, âm thanh và bố cục dọc / ngang — 22 bài đều đạt. Các phase khác không chạy lại ở bản này.

## Lỗi gặp và đã sửa
- Số thứ tự bản dịch bị lệch khi thêm câu mới vào mã → đổi sang khoá theo chính câu gốc.
- Mẫu câu ngắn ("Ngày {0} · {1}") nuốt cả đoạn nhiều câu → chỗ chèn không được vắt qua ranh giới câu.
- Lượt đầu còn 24 câu chưa dịch (nguyên liệu kèm số lượng, món theo mùa bị khoá, "+10 uy tín"…) → bổ sung.
- Nhãn dài trong Cài đặt đẩy số % ra ngoài bảng khi chữ to → chia lại hàng.

## Chưa làm / ghi chú
- **Bản dịch do tôi viết, chưa có người bản ngữ đọc lại**; lời thoại miền Nam (nghen, hông, chớ…) dịch thành tiếng Anh thường nên mất chất giọng.
- Bài kiểm tra chỉ đi qua các bảng chính; những câu hiếm gặp (một số thông báo lỗi, bảng tổng kết ngày, bài hỏi nhanh) có trong từ điển nhưng chưa được kiểm trên màn hình.
- Số nhiều tiếng Anh viết đơn giản ("1 customers", "result in 1 day(s)").
- Chữ trên hình vẽ (biển hiệu, bảng menu trên xe) không dịch.
- Chưa có trình đọc màn hình đầy đủ (các nút có nhãn, nhưng canvas phố không mô tả được cho người khiếm thị).
- Cỡ chữ không áp dụng cho nút trên màn hình chơi (đã có "Cỡ nút" riêng) và thông báo nổi.
- Chưa thử trên điện thoại thật.
