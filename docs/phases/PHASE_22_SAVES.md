# [PHASE 22 — LƯU GAME NÂNG CAO]

**Mục tiêu:** người chơi không sợ mất ván: nhiều ô lưu có ảnh, tải lại ván nào cũng được, xuất / nhập file, có bản sao lưu để quay lại, xoá dữ liệu khi muốn.

## Việc phải làm
1. 3 ô lưu độc lập, mỗi ô có ảnh thu nhỏ chụp cảnh quầy; game tự lưu vào ô đang chơi.
2. Bảng "Ván đã lưu" ở Menu chính: chơi tiếp ô nào cũng được, bắt đầu ván mới ở ô trống.
3. Xuất một ô ra file; nhập file vào một ô (kiểm tra file hỏng / sai loại, báo lỗi rõ).
4. Sao lưu tự động mỗi sáng (giữ 3 ngày gần nhất), khôi phục được.
5. Xoá một ô, xoá toàn bộ — đều phải bấm xác nhận.
6. Nút "Lưu game" trong Cài đặt; báo khi không lưu được.
7. Save của các bản trước (một ô, khoá `gpv.save`) vẫn mở được.

## Ràng buộc
- Dữ liệu chỉ nằm trên máy người chơi, không gửi đi đâu; không tài khoản, không đám mây.

## Tiêu chí xong
- `phase22.spec.ts` đạt trên 5 cỡ màn hình; test cũ liên quan vẫn đạt.
