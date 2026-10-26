# Phase 60: Thực đơn theo buổi (bản web 0.64.0)

Phase thứ năm làm của Lộ trình 5 (`docs/phases/ROADMAP_5.md`). Mỗi buổi trong ngày quán có món riêng, bảng phấn tự đổi theo giờ, khách mỗi buổi gọi món khác nhau.

## Đã làm

- **Bốn món mới** (`src/data/items.ts`, mỗi món một buổi):

  | Buổi | Món | Giá | Mở | Vốn |
  |---|---|---|---|---|
  | Sáng (5:00–11:00) | Xôi đậu xanh (tính theo hộp) | 15.000đ | Từ đầu | 8.800đ |
  | Trưa (11:00–16:00) | Nước cam | 25.000đ | Lv.2 | 13.100đ |
  | Tối (16:00–24:00) | Sữa chua đá | 22.000đ | Lv.2 | 8.800đ |
  | Tối | Chè đậu đỏ | 20.000đ | Lv.3 | 8.500đ |

- **Nguyên liệu mới ở tạp hoá Cô Ba:**

  | Nguyên liệu | Gói | Giá |
  |---|---|---|
  | Xôi nấu sẵn | Nồi 20 vá | 60.000đ |
  | Đậu xanh, hành phi | Hũ 300 g | 30.000đ |
  | Cam sành | Túi 12 trái | 42.000đ |
  | Sữa chua hũ | Lốc 8 hũ | 48.000đ |
  | Đậu đỏ nấu | Hũ 500 g | 35.000đ |
  | Nước cốt dừa | Hộp 400 ml | 30.000đ |

  Hình nguyên liệu và hình món vẽ vector gốc (`tools/art/items.py`).
- **Pha trên quầy như thật.** Món theo buổi thì quầy bày đồ của món đó thay cho mấy hũ ít dùng:
  - xôi: lấy hộp, xới 2 vá xôi, rắc 2 muỗng đậu xanh hành phi, đưa khách;
  - nước cam: vắt 3 trái cam vào bình lắc, đường, đá, lắc, rót ra ly, dập nắp;
  - sữa chua đá: cho hũ sữa chua, chút sữa đặc, đá bào, khuấy nhẹ;
  - chè: múc 3 muỗng đậu đỏ, đá bào, rưới nước cốt dừa.

  Xôi, sữa chua, đậu đỏ không cho vào bình lắc được. Lời khách nói đúng đơn vị: "một hộp xôi", "Làm sẵn một hộp…".
- **Khách gọi theo buổi** (`Boot.slotOk`, `Boot.slotMul`): món của buổi nào chỉ có khách gọi trong buổi đó (cả đơn giao hàng và xe thứ hai). Buổi sáng khách chuộng cà phê (×1,3), buổi trưa chuộng trà (×1,4), buổi tối bớt cà phê (×0,8).
- **Bảng phấn tự đổi theo giờ:** tấm giấy treo trên bảng phấn ghi "— BUỔI SÁNG —" và các món của buổi đang mở, dưới phần món của quán (phase 46).
- **Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/phase60.spec.ts`:
  - món mở theo cấp uy tín; tạp hoá có 6 gói hàng mới;
  - bảng phấn sáng / trưa / tối;
  - 600 lượt khách gọi mỗi buổi: món buổi khác không ai gọi; sáng nhiều cà phê hơn trưa, trưa nhiều trà hơn sáng; đơn giao hàng theo buổi;
  - quầy bày đúng đồ; pha đủ 4 món bằng thao tác thật đều được "Tuyệt hảo";
  - xôi, sữa chua không cho vào bình lắc;
  - tắt tính năng thì không có món, không có hàng mới.
- Test các phase cũ tắt tính năng mặc định (`gpv.test.noslots`); `full052` bật thêm thực đơn theo buổi.
- Chạy lại: `phase24` (bảng giá), `phase43` (bánh mì), `phase46` (món của quán, bảng phấn), `brew047` (quầy pha), `full052` (bật hết tính năng, có thêm thực đơn theo buổi): đều qua.
- Ảnh: `docs/screens/thuc_don_sang_*.png`, `docs/screens/pha_xoi_*.png`.

## Ghi chú

- Mô phỏng kinh tế (`npm run sim`) đã có 4 món mới trong bảng giá. Vì mô phỏng chưa tách món theo buổi, giá bán trung bình hạ một chút: người chơi đều tay khai trương quán ngày 65 (trước ngày 61), người chơi giỏi ngày 33 (trước ngày 32). Phase 62 sẽ cân bằng lại.
- Tiếp theo: phase 61, chạy mượt trên máy yếu.

README: đã cập nhật; chính sách riêng tư: không đổi
