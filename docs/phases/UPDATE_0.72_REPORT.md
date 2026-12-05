# Bản 0.72.0: vẽ lại thêm dụng cụ

Góp ý: các hình khác cũng cần giống thực tế, dễ nhận ra.

Đã rà toàn bộ icon dụng cụ, nguyên liệu, món ăn, đồ uống. Phần còn lại đã dễ nhận ra; vẽ lại thêm bốn hình còn mơ hồ (`public/art/items/`):
- `tool_board.svg`: thớt gỗ có vân và lỗ treo (trước chỉ là tấm chữ nhật trơn).
- `tool_shaker.svg`: bình lắc inox ba phần (thân, nắp lọc, nắp nhỏ).
- `tool_cups.svg`: chồng ly nhựa lồng nhau, miệng loe.
- `tool_tray.svg`: khay gỗ hai quai có ly cà phê (trước là biển "GIAO MÓN").

Cộng với năm hình ở bản 0.70 (phin, tay cầm, bột cà phê, cây nén, muỗng). Test `brew047` đạt.

README: đã cập nhật; chính sách riêng tư: không đổi

## 0.72.1: sửa tràn quầy pha ở máy tai thỏ
Kệ gỗ và mặt inox ở 0.71 làm quầy cao thêm, máy 430×932 trở lên bị tràn đáy (hàng đá/muỗng đè lên thanh gợi ý). Đã giảm khoảng đệm và chiều cao tối thiểu của thảm pha; đo lại ở 360, 390, 430: không còn tràn. Chụp lại bộ ảnh App Store iPhone (`docs/store/iphone/`, `tools/store/shots.spec.ts`).
