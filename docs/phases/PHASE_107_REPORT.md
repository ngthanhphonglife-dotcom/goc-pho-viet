# Phase 107 (0.109.0): góp ý của người chơi, phần 1 (bản App Store 1.19)

Từ đánh giá 1 sao ngày 29/12/2026 (ghi trong Project: `claude/gop-y-nguoi-choi.md`).

- **Giao ly không cần theo hàng** (`Customers.waitingBy`, `Boot.serveReady / brewFor / finishSale`): khách nào đang đứng chờ cũng giao được. Bảng Đơn hàng: khách đầu hàng đủ ba nút, khách đứng sau một nút đúng việc (giao ly có sẵn, hoặc pha ngay); ai có ly trên khay thì viền xanh. Chạm khách nào ngoài phố cũng mở bảng.
- **Người phụ** đưa ly cho người tới trước nhất trong số khách có ly trên khay; còn ly chờ đưa thì chưa pha ly khác.
- **Xe thứ hai, chia ca:** tối đa hai người trông (`Cart2State.helpers`; ván cũ có `helper` vẫn đọc được). Thêm người thứ hai thì tự chia một sáng, một chiều tối; đổi ca ngay trong bảng Xe thứ hai. Cùng ca thì hai người cùng pha.
- **Xe thứ hai, trang trí:** bảng Trang trí có hai mục "Xe chính", "Xe thứ hai". Sơn riêng (mua một kiểu dùng cho cả hai xe), đặt tối đa 8 món quanh xe, có tên quán trên biển. Sức hút của xe nào thì kéo khách cho xe đó. Có xe thứ hai thì mỗi món mua được 6 cái thay vì 3. Dời xe thì đồ đi theo.
- Khi vào chế độ sắp xếp, máy quay nhìn đúng chỗ xe đang đứng (trước đây xe dời khu khác thì vẫn nhìn về phố Hiên Nhà).

**Kiểm tra:** `tests/phase109_serve_cart2.spec.ts` trên ba cỡ màn hình; 25 bài cũ về khách, người phụ, trang trí, xe hai, chi nhánh, đơn giao hàng: đạt. `phase42` sửa một dòng vì chọn người thứ hai nay là thêm người, không còn là thay người.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.19, ảnh bảng xe thứ hai).
