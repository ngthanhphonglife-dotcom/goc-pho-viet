# Phase 45: Khách quen nói "như mọi khi" (bản web 0.52.0)

Phase thứ ba của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Vài người khách hay ghé quán, ai cũng có món ruột. Quen rồi thì họ chỉ nói "Như mọi khi nha!", người bán phải nhớ.

## Đã làm

- **Tám khách quen** (`src/core/Regulars.ts`, tên hư cấu, dùng dáng khách có sẵn):

  | Khách | Món ruột | Ghé từ | Dẫn bạn tới |
  |---|---|---|---|
  | Chị Thu (công nhân xưởng may) | Cà phê sữa | đầu game | Anh Lực |
  | Bé Vy (học sinh lớp 9) | Trà tắc | đầu game | Bé Bin |
  | Cô Hoa (đi chợ sớm) | Bánh mì chả | đầu game | Ông Tám |
  | Anh Tài (shipper) | Cà phê đen | uy tín Lv.3 (khi shipper bắt đầu ghé quán) | Anh Duy |
  | Anh Lực | Bánh mì ốp la | được chị Thu dẫn tới | |
  | Bé Bin | Trà đào | được Vy dẫn tới | |
  | Anh Duy | Bạc xỉu | được anh Tài dẫn tới | |
  | Ông Tám | Cà phê đen | được cô Hoa dẫn tới | |

- **Khách quen ghé quán:** mỗi lần ra khách có 22% là một khách quen (nếu có người chưa ghé hôm nay, món ruột đang bán và đúng loại khách của cấp uy tín). Mỗi người ghé tối đa một lần một ngày.
- **Thành khách quen:** ba lần đầu khách gọi món rõ ràng. Phục vụ đủ 3 lần thì thành khách quen, có toast báo và món ruột ghi vào sổ tay.
- **"Như mọi khi nha!":**
  - Bong bóng trên đầu khách là trái tim với ba chấm, chưa lộ món.
  - Bảng Đơn hàng hiện tên khách, mốc thân và câu "Như mọi khi nha!", không hiện món và giá. Người bán bấm "Món gì nhỉ?" rồi chọn một món trong thực đơn, hoặc "Giở sổ tay".
  - Chọn đúng: +8 thân thiết, khách khen "Nhớ hay ghê!". Chọn sai: −4, khách nhắc lại món ruột. Sau đó món hiện ra, giao ly sẵn hoặc pha như thường; ở quầy pha khách nói "Như mọi khi nha!".
  - Người phụ không đoán thay: không tự giao ly, không pha sẵn cho khách quen chưa được chọn món.
- **Độ thân (0–100):**
  - Nhớ đúng rồi phục vụ: +4, ly hoàn hảo thêm +2. Nhầm món thì phục vụ xong không cộng. Khách quen bỏ về vì chờ lâu: −8.
  - Mốc: Khách quen (boa ×1,1), Thân từ 30 điểm (boa ×1,25), Khách ruột từ 70 điểm (boa ×1,5).
  - Mỗi khách quen từ mức Thân trở lên làm quán đông hơn 2% (đưa vào `rateParts`, vẫn chịu trần chung).
  - Đủ 50 điểm thì lần phục vụ đó khách dẫn một người bạn tới; người bạn vào hàng ngay (nếu món ruột đang bán) và thành người quen mới.
- **Sổ tay khách quen** (`src/screens/RegularsPanel.ts`): mở từ bảng Đơn hàng. Mỗi người có chân dung, mốc thân, thanh thân thiết, đôi dòng về họ, món ruột (ghi "quán chưa bán" nếu chưa mở), số lần nhớ đúng / nhầm / đã ghé. Người chưa quen hiện dấu "?" và ai sẽ dẫn họ tới.
- **Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/phase45.spec.ts`: ba lần ghé thành khách quen; "như mọi khi" ẩn món, không giao ly sẵn được; giở sổ tay; chọn sai (khách nhắc lại món, không cộng thân); chọn đúng (+8), quầy pha hiện "Như mọi khi nha!", phục vụ ly hoàn hảo (+6); lên mốc Thân (boa ×1,25, quán đông hơn 2%); dẫn bạn tới (Anh Lực); chọn khách quen sẽ ghé theo món đang bán, loại khách và lượt trong ngày; bỏ về thì bớt thân; sổ tay hiện số lần nhớ đúng / nhầm.
- Chạy lại: `phase8`, `phase9`, `phase10`, `phase11`, `phase28`, `phase31`, `phase34`, `phase37`, `phase38`, `phase41`, `phase43`, `phase44`, `brew047` (các test đếm số hệ số khách đông cập nhật từ 11 lên 12).
- Ảnh: `docs/screens/nhu_moi_khi_*.png`, `docs/screens/so_tay_khach_quen_*.png`.

## Ghi chú

- Lưu trong `state.regulars` (số lần ghé, độ thân, đã quen, đã dẫn bạn, số lần nhớ đúng / nhầm). Ván cũ bắt đầu từ số 0.
- Không có tiền thật, không mạng, không dữ liệu rời máy.

README: đã cập nhật; chính sách riêng tư: không đổi
