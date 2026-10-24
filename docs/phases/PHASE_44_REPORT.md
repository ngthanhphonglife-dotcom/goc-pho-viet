# Phase 44: Đơn giao hàng (bản web 0.51.0)

Phase thứ hai của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Quán nhận đơn qua một ứng dụng giao đồ ăn hư cấu tên **ĂnNgay**; shipper tới quầy lấy món đúng giờ.

## Đã làm

- **Ứng dụng ĂnNgay** (`src/core/Delivery.ts`, mới):
  - Đăng ký miễn phí khi đạt uy tín Lv.2, trong bảng Bán hàng (`OrdersPanel`, khung `.dl-box`).
  - Từ 07:00 đến 21:00 có đơn mới, trung bình 0,7 đơn mỗi giờ game; tối đa 2 đơn mở cùng lúc. Đơn có 1–3 món trong thực đơn đang bán. Trời mưa thì đơn nhiều hơn (×1,6).
  - Đơn mới báo toast "Ting!". Nhận hoặc từ chối trên bảng; không nhận thì hết hạn sau 12 phút.
  - Giờ shipper tới: 40–70 phút sau khi có đơn.
- **Shipper tới quầy** (`Boot.deliveryMinute`, `World.pickupView`):
  - Tới giờ, shipper (dáng `kh_ship2`) đứng chờ cạnh xe. Món đủ trên khay thì tự lấy ngay.
  - Tiền về ví sau khi ứng dụng giữ 20% tiền món (đơn 55.000đ về 44.000đ).
  - Chờ quá 15 phút thì shipper huỷ đơn: 1 sao, uy tín −2.
- **Đánh giá sao:** theo độ ngon trung bình các món trên khay; shipper phải chờ quá 5 phút thì trừ 1 sao. Điểm là trung bình 20 đánh giá gần nhất. Từ 4,7 sao trở lên có nhiều đơn hơn (×1,3); dưới 4 sao ít hẳn (×0,6, dưới 3 sao ×0,3).
- **Người phụ pha sẵn** món cho đơn đã nhận sắp tới giờ (trong 30 phút).
- **Tổng kết ngày** (`DaySummaryPanel`): dòng "Đơn giao hàng ĂnNgay: N đơn (đã trừ phí ứng dụng)" và số đơn bị huỷ. Lịch sử ngày lưu `delivery {orders, paid, fee, failed}`. Đơn còn dở lúc sang ngày thì ứng dụng tự huỷ, không trừ sao.
- **Dịch tiếng Anh** cho các chuỗi mới (và vài chuỗi còn sót của người phụ, xe thứ hai).

## Kiểm thử

- `tests/phase44.spec.ts`: đăng ký (chặn khi thiếu uy tín), đơn mới trong giờ / không có ngoài giờ, hết hạn 12 phút, nhận và từ chối, shipper lấy món đúng giờ (+44.000đ, 5 sao), shipper chờ rồi huỷ (1 sao, uy tín −2, shipper rời đi), hệ số đơn theo sao, tổng kết ngày và tự huỷ đơn khi sang ngày.
- Chạy lại: `phase8`, `phase9`, `phase10`, `phase28`, `phase41`, `phase42`, `phase43`, `brew047`.
- Ảnh: `docs/screens/don_giao_hang_*.png`, `docs/screens/shipper_cho_*.png`.

## Ghi chú

- ĂnNgay là ứng dụng trong game, tên hư cấu; không có mạng, tài khoản hay dữ liệu thật nào rời máy.
- Không có tiền thật, không đánh bạc.

README: đã cập nhật; chính sách riêng tư: không đổi
