# Phase 64 (0.77.0): Người phụ làm thay thêm việc của chủ

Yêu cầu (06/12/2026): người phụ quán làm thay được nhiều việc hơn để người chơi có thời gian làm các nhiệm vụ khác.

Người phụ vốn đã pha món khách chờ, giao ly, dọn bàn, pha sẵn món bán chạy (phase 63) và nhớ món "như mọi khi". Thêm hai việc vặt khi họ rảnh (không có gì để pha, giao, dọn), làm cứ 6 giây một lần (`Boot.staffChores`):

- **Tay nghề 3 (`STAFF_ORDER_LV`)**: tự **nhận đơn giao hàng** ĂnNgay khi mọi món trong đơn đã mở, đúng buổi và kho đủ nguyên liệu cho cả đơn; không nhận khi đã có 2 đơn đang chờ lấy. Đơn khó vẫn để chủ quyết định.
- **Tay nghề 4 (`STAFF_SHOP_LV`)**: **chạy qua tạp hoá Cô Ba** (giờ 06:00–21:00) mua một gói nguyên liệu khi món bán chạy hôm nay chỉ còn nguyên liệu cho dưới 3 ly. Giá gốc trong ngày, chi phí ghi vào sổ ngày; luôn chừa lại ít nhất 100.000đ cho chủ (`STAFF_SHOP_KEEP`) và tối đa 3 chuyến một ngày (`STAFF_SHOP_TRIPS`). Mỗi việc cộng 0,5 điểm kinh nghiệm.
- Bảng Người phụ quán ghi các mốc tay nghề 2 / 3 / 4; lên tay nghề 3 và 4 có thông báo riêng. Bản English đủ chuỗi mới.

Không đổi dữ liệu lưu, không mạng, không quyền thiết bị.

## Kiểm thử

`tests/phase64.spec.ts` (2 bài): tay nghề 1 không nhận đơn, tay nghề 3 nhận đơn làm được và để lại đơn thiếu nguyên liệu; tay nghề 3 chưa đi chợ, tay nghề 4 mua hạt khi hết, tối đa 3 chuyến, hết tiền (dưới mức chừa lại) thì không mua. Qua cùng `phase23`, `phase41`, `phase42`, `phase44`, `phase45`, `phase51`, `phase63` trên iPhone 15.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (hướng dẫn chơi, mục Người phụ quán)
