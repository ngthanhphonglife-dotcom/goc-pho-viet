# Bản 0.47.0: Máy trên quầy pha

Người chơi muốn quầy pha "có các máy giống ngoài đời thật". Người chơi chọn đủ bốn nhóm máy, và muốn **có sẵn tất cả từ đầu** (không phải mua qua Nâng cấp).

## Đã làm

- **Máy xay cà phê:** giữ nút "Giữ để xay", bột ra cốc hứng "Bột vừa xay" (hiện số muỗng đã xay). Chưa xay thì chưa múc được. Xay lệch nhiều so với công thức bị trừ ("xay hơi ít / nhiều").
- **Máy pha espresso**, đặt ngay trên thảm pha, vòi chiết ở trên ly:
  - Cách pha: múc bột vào **tay cầm**, kéo **cây nén** ép bột, kéo tay cầm **gắn vào máy**, rồi giữ nút **Chiết**. Cà phê chảy thành dòng xuống ly, dâng tới vạch thì buông.
  - Bột chưa nén thì cà phê loãng, bị trừ.
  - Nút **Đánh sữa**: giữ cho sữa trong ly nóng lên, có hơi bốc. Món Cacao nóng dùng nút này. Đánh quá lâu thì sữa bị khê.
- **Hai cách pha cà phê** (`alt` trong `src/data/items.ts`): mọi món cà phê (đen, sữa, bạc xỉu, cốm) pha bằng **phin** hoặc bằng **máy** đều đúng. Game tự nhận cách người chơi đang làm và đổi thẻ công thức, gợi ý cho khớp.
- **Ấm siêu tốc:** bấm **Đun**, thanh nhiệt dâng, ấm rung và bốc hơi, sôi thì nút đổi thành "Đã sôi". Rót nước chưa sôi lên phin thì cà phê nhạt, bị trừ. Ấm giữ nóng giữa các ly và nguội dần theo thời gian. Máy pha nâng cấp thì ấm sôi nhanh hơn.
- **Máy xay đá bào:** giữ nút "Xay đá", ra chén "Đá bào" để cho vào ly. Cà phê cốm và Trà đào dùng đá bào.
- **Máy dập nắp ly:** ly lạnh phải dập nắp trước khi đưa khách. Kéo ly vào máy, giữ nút "Dập nắp"; ly có nắp, không cho thêm gì vào được nữa. Quên dập nắp chỉ trừ nhẹ.
- Món cần dùng tiếp theo vẫn được đánh dấu (nút máy nhấp nháy), dòng "Tiếp theo: …" chỉ đúng nút cần bấm.
- Vẽ mới bằng code (`tools/art/items.py`): máy xay cà phê, cốc bột, máy pha espresso, tay cầm, cây nén, máy xay đá, chén đá bào, máy dập nắp, ấm siêu tốc.
- Màn hình xoay ngang: khách và thẻ công thức bên trái, quầy bên phải. Quầy vừa khung trên iPhone, iPad và khi xoay ngang.
- Sửa lỗi có từ 0.45: công thức có hai lượt khuấy (Cacao nóng) bị tính nhầm là sai thứ tự.
- Hướng dẫn ngày đầu và chữ tiếng Anh cập nhật theo các máy.

## Kiểm thử

- `tests/brew047.spec.ts` (thay `brew046`):
  - **Cà phê sữa bằng phin**, thao tác bằng chuột thật: múc khi chưa xay thì bị nhắc; giữ nút xay đủ 2 muỗng; gợi ý bấm Đun, chờ sôi rồi rót; khuấy; thêm đá; kéo ly vào máy dập nắp và giữ cần; đưa khách. Kết quả: Tuyệt hảo.
  - **Cà phê đen bằng máy pha**: múc vào tay cầm, nén, gắn vào máy, giữ nút Chiết tới vạch. Bấm Chiết khi chưa gắn tay cầm thì bị nhắc. Kết quả: Tuyệt hảo.
  - **Cacao nóng**: đánh sữa khi chưa có sữa thì không được; đánh sữa đủ nóng ra Tuyệt hảo.
  - **Trà đào**: đá bào phải xay trước; quên dập nắp ra Ngon.
  - Trà tắc lắc tay, rót trà quá nhiều, đổ ly làm lại, nhấc phin sớm: vẫn như 0.46.
- Chạy lại brew047, phase7, 8, 9, 11, 12, 21, 23, 25, 26.
- Ảnh: `docs/screens/quay_pha_047_*.png`, `docs/screens/quay_pha_047_xong_*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi
