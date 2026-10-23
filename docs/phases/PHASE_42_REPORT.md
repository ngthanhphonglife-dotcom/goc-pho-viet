# Phase 42: Xe cà phê thứ hai (bản web 0.49.0)

Lộ trình 3 (`docs/phases/ROADMAP_3.md`). Quán đã có người phụ (Phase 41), giờ mở thêm xe thứ hai ở khu khác cho người phụ trông.

## Đã làm

- **Mua xe** (`src/core/Cart2.ts`): 5.000.000đ, cần uy tín Lv.3.
  - Đặt ở khu có chỗ bán, đã mở và khác khu quầy chính đang đứng: Chợ (sáng đông), Công viên (chiều đông), Bờ sông (tối đông).
  - Xe hai là bản nhỏ của xe chính: thân xe, mái che, máy pha, bảng phấn. Khách ghé bằng 70% xe chính vì chưa có thương hiệu.
- **Người trông:** chọn một người phụ.
  - Người đó trông xe hai và không đứng quầy chính nữa; nếu đang nghỉ thì tự xếp làm cả ngày.
  - Đổi người thì người trông cũ về nghỉ.
  - Ca làm vẫn đổi trong bảng Người phụ quán, có nhãn "Trông xe thứ hai".
- **Tự bán trong ca** (`Boot.cart2Minute`), tính theo từng phút game:
  - Khách ghé theo giờ, thời tiết, uy tín và độ đông của khu.
  - Người trông pha kịp bao nhiêu (theo tay nghề) thì bán bấy nhiêu.
  - Món chọn ngẫu nhiên trong những món đang bán và còn đủ nguyên liệu, dùng chung kho. Chất lượng ly theo tay nghề; tiền và tip vào ví ngay.
  - Người trông được tính công và kinh nghiệm như ở quầy chính.
  - Hết nguyên liệu thì khách về, báo một lần.
- **Sổ bán hàng tách riêng:**
  - Tổng kết cuối ngày có dòng "Xe thứ hai: N ly (doanh thu và tip)" và "Giữ xe thứ hai, điện nước −40.000đ" (chỉ tính ngày có bán). Lợi nhuận là tổng hai xe.
  - Lịch sử ngày lưu riêng số liệu xe hai.
  - Bảng Xe thứ hai hiện số ly, doanh thu, tip hôm nay và mấy ngày trước.
  - Ly xe hai không tính vào nhiệm vụ bán ly của quầy chính.
- **Trên phố:** ra khu đặt xe hai sẽ thấy chiếc xe và người trông đứng sau quầy làm động tác pha, đưa ly. Người đi đường tránh xe hai như tránh xe chính.
- **Bản đồ:** khu có xe hai ghi "Xe thứ hai đang bán ở đây". Quầy chính không dời tới khu xe hai đang đứng.
- **Bảng Xe thứ hai** (`src/screens/Cart2Panel.ts`), mở từ Nâng cấp › Kế hoạch lớn › Xem xe thứ hai: mua xe, tình trạng, sổ hôm nay, chọn người trông (chân dung), dời xe sang khu khác.
- Có bản tiếng Anh cho chữ mới.

## Kiểm thử

- Test mới `tests/phase42.spec.ts`:
  - Khu quầy chính và khu chưa mở không đặt được; mua xe đặt ở chợ thì trừ 5.000.000đ, xe hiện trên phố.
  - Giao Tú trông: Tú làm cả ngày, không đứng quầy chính, hiện sau xe hai.
  - Hai giờ buổi sáng ở chợ: bán ít nhất 3 ly, tiền vào ví, trừ nguyên liệu, Tú có công 120.000đ và kinh nghiệm; chợ sáng đông hơn chiều.
  - Hết nguyên liệu thì khách về, có báo.
  - Quầy chính không dời tới chợ được; bản đồ có đánh dấu.
  - Dời xe hai ra công viên, đổi Ngân trông thì Tú về nghỉ.
  - Tổng kết ngày có dòng xe hai và phí giữ xe; lịch sử lưu đúng.
- Chạy lại phase41, 28, 19 (dời quầy, khu phố), 10, 24, 9.
- Ảnh: `docs/screens/xe_thu_hai_bang_*.png`, `docs/screens/xe_thu_hai_pho_*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi
