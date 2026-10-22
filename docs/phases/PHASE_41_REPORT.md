# Phase 41: Người phụ quán (bản web 0.48.0)

Lộ trình 3 (`docs/phases/ROADMAP_3.md`). Quầy pha giờ làm bằng tay, mỗi ly tốn thời gian, nên lúc đông khách cần người phụ.

## Đã làm

- **Bốn người phụ** (`src/core/Staff.ts`), tên hư cấu, hình nhân vật có sẵn của game. Mỗi người một tính cách và một điểm mạnh:

  | Người | Tính cách | Điểm mạnh | Lương / ngày | Cần |
  |---|---|---|---|---|
  | Mai | Sinh viên mỹ thuật, nhớ tên khách quen | Giao món nhanh nhất, khách vui boa thêm 10% | 150.000đ | Uy tín Lv.3, quầy Lv.2 |
  | Tú | Sinh viên năm hai lanh lẹ, hay làm vội | Pha nhanh nhất (8 giây/ly) nhưng ít ly Tuyệt hảo | 120.000đ | Uy tín Lv.2 |
  | Ngân | Vui tính, nói chuyện có duyên | Giữ khách: khách đang chờ mất kiên nhẫn chậm hơn 40% | 130.000đ | Uy tín Lv.2 |
  | Chị Hạnh | Từng đứng quầy mười năm, kỹ tính | Pha khéo: 60% ly Tuyệt hảo ngay từ đầu | 200.000đ | Uy tín Lv.4 |

- **Xếp ca:** Nghỉ, Ca sáng 6:00–14:00, Ca chiều tối 14:00–22:00, Cả ngày 6:00–22:00. Ca nửa ngày trả 60% lương. Xe nhỏ nên cùng một giờ tối đa 2 người phụ; xếp người thứ ba trùng giờ thì game báo.
- **Trong ca:**
  - Người phụ đứng hai bên xe cà phê trên phố (`src/world/StaffView.ts`), có động tác pha và đưa ly.
  - Họ giao ly trên khay cho khách đầu hàng nếu khay có đúng món.
  - Lúc rảnh, họ tự pha món khách đang xếp hàng cần mà khay chưa có. Không pha trùng ly người chơi hay người phụ khác đang pha, có trừ nguyên liệu.
  - Chất lượng ly theo tay nghề của từng người.
  - Mai đang trong ca thì không đi dạo trên phố nữa mà đứng ở xe.
- **Tiền công:** chỉ trả hôm nào người đó có làm (pha hoặc giao ít nhất một ly). Dòng "Tiền công người phụ" trong tổng kết cuối ngày là tổng công những người có làm; tiền trừ khi sang ngày như trước.
- **Tay nghề 5 mức** (Mới vào, Quen tay, Thạo việc, Lành nghề, Cao tay):
  - Pha một ly được 1 kinh nghiệm, giao một ly được 0,5.
  - Mỗi mức pha nhanh hơn 8%, thêm 8% ly Tuyệt hảo, giao nhanh hơn 6%.
  - Lên mức thì có thông báo.
- **Bảng Người phụ quán** (`src/screens/StaffPanel.ts`), mở từ Nâng cấp › Kế hoạch lớn › Xem người phụ. Mỗi người có:
  - chân dung, tính cách, điểm mạnh;
  - thanh tay nghề;
  - thời gian pha, tỉ lệ ly ngon, lương;
  - bốn nút xếp ca;
  - nhãn "Đang đứng quầy" khi đang trong ca.
- **Giữ bản cũ:** nút "Nhờ Mai" trong Kế hoạch lớn vẫn còn, bấm vào thì Mai làm cả ngày. Ván cũ đang nhờ Mai sẽ tự thành Mai làm cả ngày.
- Mô phỏng kinh tế (`npm run sim`) giữ mô hình Mai như cũ.
- Có bản tiếng Anh cho chữ mới.

## Kiểm thử

- Test mới `tests/phase41.spec.ts`:
  - Bảng có 4 người; chị Hạnh khoá khi chưa đủ uy tín.
  - Xếp ca sáng cho Tú, Ngân; xếp chị Hạnh cả ngày bị từ chối vì quá 2 người, ca chiều tối thì được.
  - Hai người hiện cạnh xe; Ngân làm khách bớt sốt ruột (×0,6).
  - Khách gọi cà phê đen, khay trống: người phụ tự pha rồi giao, có ghi tiền công ca nửa ngày.
  - Lên tay nghề làm pha nhanh hơn.
  - Sang ca chiều thì đổi người; tổng kết cuối ngày đúng số tiền công; cho nghỉ.
- Chạy lại phase8, 9, 10, 24, 25, 26, 28 (Mai phụ bán bản cũ) và brew047.
- Ảnh: `docs/screens/nguoi_phu_quan_*.png`, `docs/screens/nguoi_phu_pha_*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi
