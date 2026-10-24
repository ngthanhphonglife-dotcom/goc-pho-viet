# Phase 46: Món của riêng quán (bản web 0.53.0)

Phase thứ tư của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Người bán tự phối món riêng từ đồ có sẵn trên quầy pha, đặt tên, định giá, pha thử rồi ghi lên bảng phấn.

## Đã làm

- **Phối món** (`src/core/Specials.ts`, `src/screens/SpecialsPanel.ts`; mở từ Quầy hàng › "★ Món của quán"). Cần uy tín Lv.2, tối đa 2 món:
  1. **Nền:** cà phê đậm (2 muỗng), cà phê nhẹ (1 muỗng), trà.
  2. **Thêm vị** (chọn nhiều): sữa đặc, sữa tươi, đường, tắc, đào.
  3. **Kiểu:** đá, lắc (chỉ cho trà), đá bào, nóng.
  4. **Tên:** gợi ý sẵn theo lựa chọn (vd. "Trà tắc đào lắc nhà làm"), sửa được, tối đa 22 ký tự, bỏ ký tự lạ.
  5. **Giá:** 15.000–45.000đ, mặc định là giá phải chăng; có lời nhắc rẻ / vừa / hơi đắt / đắt quá.
- **Chấm vị 1–5 sao** kèm lời nhận xét. Ví dụ: cà phê với sữa đặc +; vừa sữa đặc vừa sữa tươi béo như bạc xỉu +; đào lấn vị cà phê −; sữa gặp trái cây chua dễ vón −; trà tắc đào có đường, lắc với đá được 5 sao; nhiều thứ quá thì lẫn vị −.
- **Công thức ghép từ thao tác thật** trên quầy pha (xay, phin hoặc máy pha, rót, khuấy, lắc, đá, đá bào, đánh sữa, dập nắp). Nguyên liệu mỗi ly tính theo lựa chọn; hiện vốn mỗi ly và lãi. Có sữa thì rót trà ít lại cho khỏi tràn ly.
- **Pha thử:** phải pha thử một ly trên quầy trước khi ghi lên bảng phấn; ly pha thử để lên khay, bán được. Sửa món thì phải pha thử lại và món tạm rời bảng phấn.
- **Bảng phấn:** món đang bán hiện thêm tấm giấy vàng "★ MÓN CỦA QUÁN ★" treo trên đầu bảng phấn ngoài phố (tên + giá, vd. "TRÀ HIÊN NHÀ 29K"), dời theo quầy. Thực đơn trong Quầy hàng có thẻ "★ Của quán".
- **Khách gọi món của quán:** trọng số chọn món theo số sao (1 sao ×0,3 … 5 sao ×2) và giá so với giá phải chăng. Món ≤ 2 sao hoặc đắt hơn giá phải chăng từ 8.000đ thì khách uống xong chỉ "tạm vui": không tip, uy tín +1. Đếm số ly đã bán mỗi món.
- **Hình ly mới** (vẽ bằng mã, `tools/art/items.py`): `drink_rieng_cf`, `drink_rieng_sua`, `drink_rieng_tra`, có nhãn sao vàng; bong bóng gọi món trên phố dùng hình theo nền.
- **Bỏ món** còn ly trên khay hoặc khách đang gọi: vẫn hiện "Món riêng cũ", bán được ly trên khay, không pha thêm, không lỗi.
- **Dịch tiếng Anh** cho các chuỗi mới; lời nhận xét hiện dấu +/− bằng CSS để dịch được.

## Kiểm thử

- `tests/phase46.spec.ts`:
  - Pha thật 90 công thức ghép (3 nền × các kiểu × 9 nhóm vị, kể cả đủ 5 vị) bằng thao tác trên quầy: đều pha được và ra "Tuyệt hảo".
  - Chặn khi thiếu uy tín; chấm sao đổi theo lựa chọn; cà phê không lắc; tên gợi ý; nguyên liệu mỗi ly; lưu món; pha thử bằng thao tác thật; ghi lên bảng phấn; tấm giấy trên bảng phấn; thẻ "★ Của quán"; khách gọi và trả tiền; giá cao thì ít người gọi, khách không vui; làm sạch tên; tối đa 2 món; sửa món phải pha thử lại; bỏ món còn ly trên khay.
- Chạy lại: `phase7`, `phase8`, `phase11`, `phase20`, `phase24` (sửa số hệ số khách đông còn sót từ phase 45: 11 lên 12), `phase43`, `phase45`, `brew047`, `ui-layout`.
- Ảnh: `docs/screens/phoi_mon_*.png`, `docs/screens/mon_cua_quan_*.png`, `docs/screens/bang_phan_mon_rieng_*.png`.

## Ghi chú

- Lưu trong `state.specials` (tên, giá, nền, vị, kiểu, đã pha thử, đang bán, số ly đã bán).
- Tên món do người chơi đặt chỉ nằm trong máy, không gửi đi đâu.

README: đã cập nhật; chính sách riêng tư: không đổi
