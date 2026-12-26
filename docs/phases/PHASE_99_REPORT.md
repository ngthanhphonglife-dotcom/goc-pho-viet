# Phase 99 (0.102.1): đỡ nóng máy, đỡ hao pin, máy 4 GB vào được game

Chủ app báo 26/12: "Nhiều người chơi nói nóng máy, hao pin, cần tối ưu lại và tối ưu kiểm tra thêm máy XS không vào được game".

## Vì sao iPhone XS không vào được (nguyên nhân tìm thấy bằng đo, chưa thử trên máy XS thật)

iPhone XS có 4 GB bộ nhớ, iOS tắt trang game khi dùng quá nhiều. Đo trên khung 375x812, tổng dung lượng canvas game cấp phát mà iOS chưa kịp dọn:

| Lúc | Trước (0.102.0) | Sau (0.102.1) |
|---|---|---|
| Tới màn chính | 200 MB | 50 MB |
| Bấm Chơi tiếp, ván đã mở nhiều khu | 895 MB | 63 MB |
| Xoay ngang rồi xoay dọc | 1.240 MB | 68 MB |

- Mỗi lần dựng lại phố chép lại cả 58 bảng nhân vật đi bộ (124 MB). Nay dựng một lần, dùng thẳng ảnh đã tải (`World.buildWalkSheets`).
- Mỗi khúc phố tải xong là dựng lại cả phố. Nay chờ đủ rồi dựng một lần (`loadChunks`).
- Canvas cũ bỏ đi mà không trả bộ nhớ. Nay trả ngay (`freeTexture`).
- 46 hình khớp vector cũ của nhân vật vẫn nạp dù không còn hiện. Nay bỏ nạp.
- Màu chân khi ngồi tính lúc mở game (phải giải mã cả 42 bảng). Nay tính sẵn trong `walk.json` bằng `node tools/art/legs.mjs`: **chạy lại sau mỗi lần cắt thêm bảng đi bộ**.
- `SafeBoot`: lần trước bị hệ máy tắt giữa chừng thì lần này tự bật Tiết kiệm pin trước khi dựng phố và báo một dòng. Chỉ lưu dấu trong máy (`gpv.running`).
- Đã soát mã: không dùng hàm nào mới hơn iOS 15 (bản thấp nhất app hỗ trợ).

## Nóng máy, hao pin

- **Mở bảng:** phố đứng hình, không vẽ lại (trước vẽ liên tục phía sau bảng). Phần tính toán vẫn chạy 20 nhịp mỗi giây.
- **Trong quán:** không vẽ phố, vòng lặp ngủ giữa hai nhịp; số lần đánh thức giảm từ 120 xuống khoảng 20 mỗi giây.
- **40 giây không chạm:** phố chạy 20 khung hình, chạm là trở lại ngay.
- **Hiệu ứng CSS lặp mãi** (chấm đỏ, khách thở, đồ nghề nhấp nhô, mâm sáng) chạy vài nhịp rồi nghỉ. Mưa trong quán trượt cả lớp thay vì vẽ lại nền.
- **Âm thanh:** lệnh đổi mức chỉ gửi khi mức đổi (trước gửi mỗi khung hình, hàng đợi dài ra theo giờ chơi); lớp âm im 5 giây thì rút dây; `latencyHint: "balanced"`.
- **Thanh thông tin:** chỉ ghi chữ khi chữ đổi, chỉ đo lại ô vừa đổi.
- **Cài đặt** có công tắc "Tiết kiệm pin" (hình thấp, 30 khung hình, bớt người và xe).

Chưa đo được độ nóng và pin thật: cần chơi trên iPhone.

## Kiểm tra

`tests/phase99_perf.spec.ts` (4 bài): bộ nhớ khi chơi tiếp và xoay máy, phố nghỉ khi mở bảng, nhận biết lần bị tắt, vẽ lại sau khi iOS thu hồi WebGL.

README: đã cập nhật; chính sách riêng tư: không đổi (dấu "đang chạy" chỉ nằm trong máy); trang web giới thiệu: chờ chủ app chọn bản phát hành rồi cập nhật.

Đã chạy khoảng 130 bài liên quan (dọc và ngang). Các bài còn trượt đều trượt sẵn ở bản cũ: `phase3`, `phase9:118`, `phase26:25`, `phase27:19`, `phase2` ở màn ngang (2 bài). Chưa chạy trọn cả 253 bài.
