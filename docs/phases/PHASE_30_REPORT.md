# Phase 30 — Bắt đầu từ số 0 (bản 0.30.0)

Bước 2 của Lộ trình 2. Mục tiêu: người chơi thấy rõ mình khởi nghiệp với túi tiền mỏng — có tiền trọ phải lo, thiếu vốn thì phải mượn, trễ hẹn thì mất uy tín — nhưng không bao giờ "chết ván": luôn có đường làm lại.

Mô phỏng giản lược cho vui, không phải hướng dẫn tài chính. Không có vay nặng lãi, không có ai đòi nợ kiểu doạ dẫm.

## Đã làm

| Hạng mục | Chi tiết |
|---|---|
| **Tiền trọ hằng tuần** | 350.000đ, tự trả vào tối Chủ Nhật khi sang ngày mới. Thiếu thì bà chủ trọ cho khất sang tuần sau, mất 3 uy tín; phần thiếu ghi vào sổ. Tiền không bao giờ âm. |
| **Mượn mẹ** | 500 nghìn / 1 triệu / 2 triệu, không lãi, hẹn 14 ngày. Quá hẹn không bị phạt tiền nhưng chưa vay thêm được khoản nào. |
| **Vay Quỹ tín dụng phường** (hư cấu) | 2 / 5 / 10 triệu, phí cố định 8%, trả đều 4 kỳ vào tối Chủ Nhật. Cần uy tín Lv.2. Trễ kỳ: thêm 2% phí trễ trên phần thiếu và mất 2 uy tín. |
| **Cô Ba cho mua chịu** (đường làm lại) | Khi tiền dưới 60.000đ và không còn pha được ly nào: nhận gói nguyên liệu đủ chừng 10 ly cà phê đen, nợ 150.000đ, hẹn 7 ngày; mỗi 7 ngày được một lần. |
| **Sổ thu chi** | Bảng mới, mở bằng cách chạm vào số tiền trên màn hình: khoản phải trả tối Chủ Nhật, các khoản đang nợ (trả bớt 200 nghìn / trả hết), các lựa chọn vay và lý do nếu chưa vay được. |
| **Nhắc việc** | Sáng Thứ Bảy và Chủ Nhật nhắc tổng phải trả; nhắc trước 2 ngày và khi quá hẹn với khoản mượn mẹ / Cô Ba; sáng nào cạn vốn thì gợi ý mở Sổ thu chi. |
| **Tổng kết ngày Chủ Nhật** | Thêm ô "Tối nay phải trả" liệt kê từng khoản và báo trước nếu thiếu. |
| **Ván cũ** | Lần đầu vào lại được báo một lần về tiền trọ; không bị tính lùi các tuần đã qua. |
| **Lưu trữ** | Sổ nợ được làm sạch khi tải (số âm, khoản trùng, dữ liệu hỏng). |
| **Cân bằng** | Mô phỏng (`npm run sim`) đã tính tiền trọ; kiểu chơi thong thả vẫn có lãi sau khi trả trọ. |
| **Tiếng Anh** | Đã dịch toàn bộ chữ mới. |

## Kiểm tra

- `tests/phase30.spec.ts` — 3 bài × 5 cỡ màn hình: sổ thu chi, tiền trọ, mượn mẹ, vay quỹ, trả bớt / trả hết; thiếu tiền trọ, trễ kỳ góp, quá hẹn, mua chịu, lưu – tải; ván cũ, tiếng Anh, xoay ngang.
- Bài cũ (iPhone 15): Phase 10, 17, 24, 28, 29 — chạy với tiền trọ tắt (`gpv.test.norent`) như quy ước.

## Sửa trong lúc kiểm tra

- Số tiền trên màn hình không bấm được (lớp HUD chặn chạm) → cho phép chạm.
- Nút vay / trả quá thấp trên điện thoại (30px) → cao lên tối thiểu 41px.

## Còn tồn tại

- "Mất chỗ bán" chưa có: thiếu tiền trọ nhiều tuần mới chỉ mất uy tín và khoá vay. Sẽ gắn với luật vỉa hè ở Phase 32.
- Bà chủ trọ, mẹ, nhân viên quỹ tín dụng chưa có hình và lời thoại riêng (mới là chữ trong bảng) — thuộc Phase 34 (nhân vật có vai trò).
- Chưa có phòng trọ để nhìn thấy; tiền trọ là một con số.
- Người chơi thật có thể thấy 350.000đ/tuần nặng hay nhẹ khác với mô phỏng — cần chơi thử để chỉnh ở Phase 39.
