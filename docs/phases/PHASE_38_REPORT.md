# Phase 38 — Tuyến truyện dài (bản web 0.40.0)

Theo lộ trình 2: vài tuyến nhiều chương, kết khác nhau theo lựa chọn. Nhân vật, nơi chốn đều là hư cấu.

## Đã làm

**Ba tuyến truyện** (`src/data/arcs.ts`), mỗi tuyến 3 chương có lựa chọn và 1 chương kết, mỗi tuyến 3 kết:

| Tuyến | Người kể | Mở | Các kết |
|---|---|---|---|
| Tiệm sách cuối phố | Anh Hoàng | Ngày 4, uy tín Lv.1 | Góc sách cà phê (kệ sách cạnh quầy + góp tiền làm mái che: khách đông hơn 4%) · Tiệm sách Hiên Nhà (khuyên anh mở chỗ riêng: khách +2%) · Kệ sách cuối tuần (anh đặt quán 20 ly) |
| Đêm văn nghệ cuối phố | Lan, Nam | Ngày 6, uy tín Lv.2 | Đêm nhạc góc phố (cho Lan hát thử ở quán + mời cả đội trà đào: +8 độ nhận biết, khách +3%) · Cậu phụ quán nhỏ (ứng tiền sửa xe cho Nam, được trả lại khi tuyến kết thúc) · Tiếng hát trên sân trường |
| Phố Hiên Nhà trong sổ vẽ | Mai | Ngày 8, uy tín Lv.3 | Triển lãm giữa phố (treo tranh dọc phố + in thiệp có tên quán: +12 độ nhận biết, khách +3%) · Tranh vẽ giúp trường (bán thiệp ủng hộ quỹ khuyến học: +10 uy tín) · Triển lãm ở nhà văn hoá |

**Cách chơi** (`src/core/Arcs.ts`, lưu trong ván ở `arcs`):
- Tới ngày mở, sáng hôm đó có thông báo "Chuyện mới trong tuyến …: ghé gặp …". Chạm vào đúng người để nghe.
- Mỗi chương có hai lựa chọn; một số lựa chọn tốn tiền quán (thiếu tiền thì người chơi tự nói "để mai mốt tính lại", chương vẫn chờ). Chọn xong +1 uy tín, có lựa chọn làm thân thêm với Chú Tư hoặc Cô Ba.
- Chương sau mở từ ngày hôm sau. Chương kết theo các lựa chọn đã có; kết cho uy tín, tim thân thiết, có kết cho thêm độ nhận biết thương hiệu hoặc khách đông hơn lâu dài.
- Chuyện riêng của hàng xóm (theo tim) và hội thoại nhiệm vụ, hướng dẫn luôn được ưu tiên trước tuyến truyện.

**Bảng "Tuyến truyện dài"** (nút trong Nhật ký hàng xóm): mỗi tuyến một thẻ, các chương đã nghe kèm lựa chọn của bạn, kết đã đạt, chương kế tiếp và gặp ai để nghe, điều kiện mở của tuyến chưa mở.

Lượng khách nhân thêm phần tuyến truyện (`rateParts` có 11 phần, vẫn chặn trần chung). Có bản tiếng Anh cho toàn bộ lời thoại mới.

## Kiểm thử

- `tests/phase38.spec.ts`: tuyến mở theo ngày và uy tín, báo một lần, nghe từng chương và ghi lựa chọn, thiếu tiền thì chương chờ, kết "Góc sách cà phê" và phần thưởng, bảng kết theo mọi tổ hợp lựa chọn của cả ba tuyến, trả lại tiền ứng cho Nam, bảng tuyến truyện.
- Bài kiểm tra cũ tắt tuyến truyện (`gpv.test.noarcs`) để hội thoại với Hoàng, Lan, Nam, Mai không đổi.
- `phase24`, `phase28`, `phase31`, `phase34`, `phase37`: số phần ưu đãi khách là 11.

## Còn tồn tại

- Kệ sách, đêm nhạc, tranh treo dọc phố chưa vẽ thành vật trên phố; hiện chỉ ghi trong bảng và cộng khách.
- Chưa có thêm tuyến cho Chú Tư, Cô Ba, Minh.

README: đã cập nhật; chính sách riêng tư: không đổi.
