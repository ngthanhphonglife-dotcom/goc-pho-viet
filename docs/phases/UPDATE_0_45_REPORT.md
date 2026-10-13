# Bản 0.45.0 — Quầy pha kéo thả

Người chơi không thích kiểu đếm/giữ/chờ của 0.44 ("Cơ chế cách pha này không phải ý tôi") và chọn **kéo thả trên quầy**, giống quầy pha của các game quán cà phê nhỏ: thấy cả quầy, kéo đồ nghề và nguyên liệu vào đúng chỗ theo thứ tự.

## Đã làm

- **Quầy pha** (`src/screens/StallPanels.ts`, `src/screens/screens.css`): kệ trên (cà phê bột, sữa đặc, sữa tươi, đường, bình trà, tắc, đào ngâm), giữa (chồng ly, giá phin, thảm pha có ly, bình lắc, ấm nước sôi), dưới (đá, muỗng khuấy, khay **Giao món**).
- Kéo một món thả vào chỗ đặt; chạm cũng được (món tự vào chỗ hợp lý). Món cần dùng tiếp theo nhún nhẹ có dấu ▼; dòng gợi ý "Tiếp theo: …" ghi rõ, có đếm "đã x/n".
- Ly thấy rõ từng lớp: sữa đặc, cà phê, sữa tươi, trà, đá. Phin đặt lên ly, rót nước sôi thì cà phê nhỏ giọt dần; phải chờ rồi nhấc phin về giá.
- Làm sai thì có lời nhắc ("chưa có cà phê trong phin", "Nhấc phin ra trước đã"…). Khi giao món: thiếu bước, sai số lượng, thừa món, sai thứ tự, nhấc phin sớm đều bị trừ. Không lỗi là **Tuyệt hảo**, ít lỗi là **Ngon**, nhiều lỗi là **Tạm được**.
- Mỗi món có trình tự riêng (`src/data/items.ts`), ví dụ cà phê đen: lấy ly, đặt phin, 2 muỗng cà phê, rót nước sôi, chờ nhỏ giọt, nhấc phin, 1 muỗng đường, đá, giao. Trà tắc, trà đào, trà sữa dùng bình lắc rồi rót ra ly.
- Vẽ thêm biểu tượng đồ nghề bằng code (`tools/art/items.py`): phin, ấm, bình lắc, muỗng, khay, hũ cà phê, bình trà, chồng ly, đá.
- Hướng dẫn ngày đầu đổi lời theo quầy mới; có bản tiếng Anh cho chữ mới.

## Kiểm thử

- Test mới `tests/brew045.spec.ts`: kéo thả bằng chuột thật cả ly cà phê đen (bị chặn khi rót nước trước khi có cà phê, khi giao lúc phin còn trên ly) → Tuyệt hảo; trà tắc thiếu đường → Tạm được; nhấc phin sớm → Ngon.
- Bỏ `brew044.spec.ts`; sửa phase7, 8, 9, 21, 23, 26 theo quầy mới. Chạy lại phase7, 8, 9, 11, 12, 21, 23, 25, 26: đạt.
- Ảnh: `docs/screens/quay_pha_*.png`, `docs/screens/quay_pha_xong_*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi
