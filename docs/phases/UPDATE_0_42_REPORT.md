# Bản 0.42.0 — Làm đầy phố từ truyện

Sau lộ trình 2. Người chơi chọn hướng "làm đầy phố từ truyện". Nhân vật, nơi chốn đều hư cấu.

## Đã làm

**Kết truyện hiện ra trên phố** — mỗi kết của tuyến truyện dài tặng một món quà (đồ trang trí không bán), tự đặt cạnh quầy, dời / lật / cất được trong Trang trí và cộng sức hút như đồ thường:

| Tuyến | Kết | Quà |
|---|---|---|
| Tiệm sách cuối phố | Góc sách cà phê · Tiệm sách Hiên Nhà · Kệ sách cuối tuần | Kệ sách của anh Hoàng (+5) · Bảng Tiệm sách Hiên Nhà (+3) · Thùng sách cuối tuần (+2) |
| Đêm văn nghệ cuối phố | Đêm nhạc góc phố · Cậu phụ quán nhỏ / Tiếng hát trên sân trường | Sân khấu nhỏ của Lan (+5) · Ảnh đội văn nghệ (+2) |
| Phố Hiên Nhà trong sổ vẽ | Triển lãm giữa phố · Tranh vẽ giúp trường / Triển lãm ở nhà văn hoá | Giá tranh của Mai (+5) · Tranh xe cà phê (+3) |
| Hộp đồ nghề của ba (mới) | mọi kết | Hộp đồ nghề của Chú Tư (+3) |
| Tạp hoá đầu ngõ (mới) | Góc sáng Hiên Nhà · Tình làng nghĩa xóm | Gánh xôi sáng của Cô Ba (+4) |
| Trạm nghỉ của shipper (mới) | Trạm nghỉ shipper · Em gái vào trường y | Trạm nghỉ shipper (+4) |

10 món vẽ vector gốc mới trong `tools/art/decor.py`.

**Khách cầm ly đi trên phố** — phục vụ xong, khách cầm ly cà phê trên tay đi về; nếu quán còn ly in tên thì ly có dải màu thương hiệu. Ly gắn vào tay nên đung đưa theo bước đi; khách che dù thì không cầm ly (`src/world/Character.ts`).

**Ba tuyến truyện mới** (`src/data/arcs.ts`), mỗi tuyến 3 chương có lựa chọn và 1 chương kết, 3 kết:
- **Hộp đồ nghề của ba** (Chú Tư, Cô Ba kể chương 2; mở từ Ngày 10, uy tín Lv.3): con trai rủ chú ra Đà Nẵng. Kết: Truyền nghề cho Nam (khách +2%) · Chuyến xe ra Đà Nẵng · Góc phố vẫn có Chú Tư.
- **Tạp hoá đầu ngõ** (Cô Ba, Mai kể chương 2; Ngày 12, Lv.3): cửa hàng tiện lợi mới mở đầu phố. Kết: Góc sáng Hiên Nhà (khách +3%) · Tình làng nghĩa xóm (+10 uy tín) · Tiệm tạp hoá như xưa.
- **Trạm nghỉ của shipper** (Minh; Ngày 14, Lv.4): em gái Minh đậu trường y, anh em shipper không chỗ nghỉ trưa. Kết: Trạm nghỉ shipper (khách +3%, +100.000đ) · Em gái vào trường y · Mỗi đơn một niềm vui.

Lời thoại gọi người chơi là "anh chị" (không đoán giới tính). Có bản tiếng Anh cho toàn bộ nội dung mới.

## Kiểm thử

- `tests/story042.spec.ts`: kết theo mọi tổ hợp lựa chọn của ba tuyến mới, điều kiện mở theo ngày và uy tín, đồ quà không bán và chỉ hiện khi đã có, đạt kết "Góc sách cà phê" thì kệ sách tự đặt trên phố, khách cầm ly (ẩn khi che dù).
- `phase38` (6 tuyến), `phase13`, `phase20` (Trang trí), `phase36` (ngân hàng), `phase8` (khách) đạt.

## 0.42.1 — Lan hát buổi tối

- Đạt kết "Đêm nhạc góc phố" và sân khấu nhỏ đang đặt trên phố: 19:00–21:00 trời không mưa, Lan đứng trên sân khấu hát trước micro, nốt nhạc bay lên, sân khấu có quầng đèn ấm.
- Người qua đường đi ngang thường dừng lại nghe một lúc; trong giờ hát khách ghé quán đông hơn 10%.
- Chạm vào Lan lúc đang hát vẫn trò chuyện được; hát xong Lan đi tiếp theo lịch (tìm lại đường, không đi xuyên vật cản).
- Cột đèn của sân khấu cao hơn để dây đèn không che mặt người hát.
- `tests/story042.spec.ts`: chưa đạt kết thì không hát; đạt kết thì 19:30 Lan đứng đúng chỗ, đang hát, khách ×1,1; quá 21:00 thì nghỉ.

## Còn tồn tại

- Chưa có tiếng hát (chỉ có hình và nốt nhạc).

README: đã cập nhật; chính sách riêng tư: không đổi.
