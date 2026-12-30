# Phase 112 (0.114.0): mục tiêu ngày mai (bản App Store 1.21)

Chủ app chọn đề xuất số 2 (30/12/2026). Ý: cuối ngày luôn có một lý do gần để mở game chơi tiếp.

**Cách chơi**
- Bảng Tổng kết ngày có thẻ "Mục tiêu ngày mai": một việc, một dòng vì sao, phần thưởng, nút "Đổi việc khác". Bấm "Sang ngày mới" là nhận việc đang hiện.
- Hôm sau: lời chào buổi sáng nhắc việc; việc nằm đầu Sổ nhiệm vụ, và ở dòng còn trống của bảng "Nhiệm vụ chính" khi chỉ có một nhiệm vụ chính.
- Đạt thì tự nhận thưởng ngay (20.000đ + 10.000đ mỗi cấp uy tín, +1 uy tín, từ Lv.3 là +2). Không đạt thì không phạt.

**Bảy loại việc, xét theo ngày vừa bán, việc gấp đứng trước:** để dành đủ tiền trọ và trả góp (tối mai tới hạn mà thiếu tiền), nhập nguyên liệu cho món bán chạy nhất (còn dưới 5 ly), quen tay một món (đã pha 3–7 ly), làm hài lòng khách (hôm nay từ 2 khách bỏ đi), nâng quầy (đủ tiền hoặc còn thiếu không quá tiền lời hôm nay), đủ điểm lên cấp (còn tối đa 15 điểm), bán hơn hôm nay một ly. Việc vừa làm hôm nay thì mai xếp sau.

**Dữ liệu:** `goal` trong ván lưu (`src/core/Goal.ts`), hỏng thì bỏ khi đọc. Tiến độ đọc thẳng từ ván, không đếm riêng. Ván cũ có mục tiêu từ tối đầu tiên sau khi cập nhật. Test cũ tắt bằng `gpv.test.nogoal`, bật bằng `goal: true`.

**Kiểm tra:** `tests/phase112_goal.spec.ts` (8 bài, có năm thứ tiếng) qua trên iPhone 15 dọc, ngang và iPad. Chạy lại 9 tệp bài cũ ở iPhone 15 dọc: 37 qua, 1 trượt (`phase5` "đèn đêm") đã trượt sẵn ở 0.113.0, do bài thử đo điểm sáng ở vị trí đèn cũ.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.21, trạng thái 1.20, sáu ngôn ngữ).
