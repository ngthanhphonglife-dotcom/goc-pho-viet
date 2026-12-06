# Phase 65 (0.78.0): Cảnh trong quán

Yêu cầu (06/12/2026): tới một cấp uy tín thì từ bán xe cà phê mở quán được, vào trong quán bán như các game quản lý quán mà chủ dự án gửi hình; mở rộng thêm hoạt động. Chủ dự án chọn hướng B (cảnh trong quán riêng), mở quán từ Lv.3 và bớt tiền thuê.

## Mở quán sớm hơn, rẻ hơn (`src/core/Dream.ts`)

- Uy tín cần: **Lv.3** (trước Lv.4). Tiền cần: cọc 2 tháng **3.200.000đ** + sửa sang **1.800.000đ** = **5.000.000đ** (trước 8.000.000đ). Tiền thuê **400.000đ** mỗi sáng thứ Hai (trước 600.000đ). Vẫn cần đăng ký hộ kinh doanh, sửa sang 2 ngày.

## Cảnh trong quán (`src/world/Interior.ts`)

- Góc nhìn từ trên xuống chéo 3/4 như các game quản lý quán chủ dự án gửi (Hàng Rong Tuổi Thơ…), vẽ hoàn toàn bằng mã (PixiJS Graphics), đơn vị thiết kế 1080 × 1800. Dải tường sau trên cùng: bảng phấn thực đơn, đồng hồ, tranh phố, hai cửa sổ nhìn ra phố (trời đổi màu theo giờ: ngày, hoàng hôn, đêm có trăng), kệ hũ, bảng tên quán treo dây, quầy sau lưng có máy pha, máy xay, máy tính tiền. Sàn gạch bông. Quầy pha nhìn từ trên (mặt quầy che chân người đứng sau, lộ nửa người trên; trên quầy có hũ bánh, chồng ly, khay), tủ mát nước ngọt, 3 bàn gỗ (khăn, lọ hoa, hũ đường) với ghế nhựa đỏ, cây xanh các góc, ghế băng chờ có tờ báo, thảm chùi chân và vệt nắng ở cửa.
- Sửa sau góp ý (cùng ngày): bản đầu là nhìn ngang, bàn ghế đơn giản, người sau quầy chỉ lộ đầu, bảng nhiệm vụ che bảng tên → đổi sang nhìn từ trên xuống, vẽ lại bàn ghế, hạ quầy, ẩn bảng nhiệm vụ chính và cần điều khiển khi ở trong quán (nút Nhiệm vụ vẫn mở được). Khách ngồi ghế phía sau bàn, quay mặt ra phía người chơi, mặt bàn che phần chân, như các game mẫu (nhân vật dùng chung bộ hình ngoài phố, đầu vẽ chéo 3/4 nên nhìn thẳng ra được).
- Chủ quán đứng giữa quầy, người phụ trong ca đứng hai bên (động tác pha / đưa ly). Khách là nhân vật có khớp như ngoài phố: đi từ cửa tới ghế, ngồi, uống, đứng dậy ra về. Bong bóng tên món kèm thanh chờ (xanh / vàng / đỏ), viền xanh khi khay đã có món ấy. Ly bẩn hiện trên bàn.
- Phòng vừa chiều ngang màn hình dọc, dồn xuống sát trên thanh dưới (nút Bán hàng); tường và sàn kéo dài ra ngoài khung nên không hở nền trên mọi màn hình. Khi ở trong, phố bị ẩn (`World.setInside`), không kéo camera, cần điều khiển đi lại bị ẩn.

## Luật chơi trong quán (`src/core/ShopFloor.ts`, `Boot`)

- Nút đỏ **"Vào quán"** dưới menu phải (và nút trong bảng mặt bằng) khi quán đã khai trương; bấm lại **"Ra phố"**. Không vào được khi còn khách chờ ở xe; không ra được khi còn khách trong quán chờ món. Hết ngày quán đóng cửa, sáng mai ra phố; tải ván luôn bắt đầu ngoài phố.
- Khách tới theo cùng công thức lượng khách ngoài phố nhưng như trời nắng (trong nhà không sợ mưa), nhân hệ số quán (+25%, ngày khai trương +50%) và **+15%** trong nhà; khi đang ở trong, xe ngoài phố không có khách mới.
- Chạm khách đang chờ: khay có món thì mang ra ngay, chưa có thì mở quầy pha để pha cho khách (đủ nguyên liệu). Tiền, tip, uy tín (có trần mỗi ngày), số liệu ngày, thành tựu, nhiệm vụ chính / hằng ngày / sự kiện đều tính như bán ngoài phố. Chờ quá lâu (48 giây × hệ số kiên nhẫn) thì bỏ về, trừ uy tín.
- Uống xong khách về để lại ly trên bàn; bàn bẩn không có khách ngồi cho tới khi chạm để dọn. Số liệu ngày ghi `floor: { served, cleaned }`.
- Người phụ trong ca: mang ly có sẵn ra bàn, dọn bàn, pha món khách trong quán đang gọi (tính vào `staffNeed`), rảnh thì pha sẵn món bán chạy và làm việc vặt như ngoài phố.

## Cân bằng (`npm run sim`, 120 ngày, lộ trình 4 + 5)

| | Chơi thong thả | Chơi đều tay | Chơi rất giỏi |
|---|---:|---:|---:|
| Khai trương quán (giá cũ: Lv.4, 8 triệu, phase 62) | chưa | ngày 64 | ngày 34 |
| Khai trương quán (giá mới: Lv.3, 5 triệu) | chưa | ngày 42 | ngày 18 |
| Khai trương nếu để dành tiền (cũ → mới) | chưa → chưa | ngày 38 → 33 | ngày 25 → 21 |
| Tiền cuối kỳ (giá mới) | 668.000đ | 32.866.500đ | 93.968.500đ |

Mở quán sớm hơn khoảng 3 tuần với người chơi đều tay, đúng ý muốn; không ai bị tiền thuê làm âm tiền (tiền thuê tự trừ phần còn có, nợ dồn tuần sau). Người chơi thong thả vẫn chưa mở quán trong 120 ngày vì chưa đủ vốn. Mô phỏng chưa tính phần khách đông hơn 15% trong nhà (chỉ tính hệ số quán +25%), nên thu nhập thật sau khai trương cao hơn một chút; theo dõi thêm ở phase 66.

## Kiểm thử

- `tests/phase65.spec.ts` (mới): điều kiện Lv.3 + 5 triệu, nút Vào quán / Ra phố, phố ngừng có khách, khách vào ngồi gọi món, chặn ra phố khi còn khách chờ, mang ly ra có tiền, khách về để lại ly, dọn bàn, người phụ pha và mang ra, khách bỏ về, ra phố dọn khách. Ảnh `docs/screens/trong_quan_*.png`. Qua trên iPhone 15 và iPad.
- `tests/phase50.spec.ts`: sửa theo giá mới (5.000.000đ, thuê 400.000đ).
- Bản English có đủ chuỗi mới; tên món trong bong bóng dịch theo ngôn ngữ.

Chính sách riêng tư: không đổi (không mạng, không quyền thiết bị, dữ liệu vẫn chỉ trên máy).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (hướng dẫn chơi: mốc Lv.3, giá mới, cách bán trong quán)
