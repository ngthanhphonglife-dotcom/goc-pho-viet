# Bản 0.67.0: Pha dễ hiểu hơn, hướng dẫn gọn hơn (theo nhận xét App Store)

Bản sửa ngoài lộ trình, làm theo hai nhận xét 5 sao trên App Store (ngày 22/11/2026, điểm chung 4,7/5, 13 xếp hạng):

1. *"Mà sốp viết hướng dẫn làm nước hơi khó hiểu, em bị chê pha dở."*
2. *"Hướng dẫn đầu mong làm ít chi tiết lại chứ nhiều quá mình hay quên xong ko bt làm j…"*

## Nguyên nhân tìm ra

- **Rót quá tay vì dòng gợi ý nhảy bước sớm.** Một bước rót được tính là xong khi đã rót 85% vạch, nên dòng "Tiếp theo" đổi sang bước kế trong lúc người chơi còn đang giữ tay. Người mới tưởng phải rót tiếp nên rót quá vạch, ly bị chê "rót hơi nhiều".
- **Lời chê chỉ hiện khoảng 1 giây** rồi bảng đóng, chưa kịp đọc vì sao ly dở và lần sau sửa thế nào.
- **Dòng gợi ý nhỏ, chữ nhạt** ở sát mép dưới, trên quầy có hơn 20 món đồ, món nào cũng sáng như nhau.
- **Hướng dẫn đầu game nhiều chữ:** Chú Tư nói 4 câu dài; mẹo lần đầu mỗi bảng dài 2–3 ý; xong hướng dẫn thì không có chỗ xem lại cách pha.

## Đã sửa

**Quầy pha (`src/screens/StallPanels.ts`, `screens.css`)**
- Dòng gợi ý to, nền vàng, chữ đậm.
- Đang giữ tay rót hoặc giữ nút máy (xay, chiết, đánh sữa): dòng gợi ý báo liên tục "Giữ tay… (x%)", tới vạch thì đổi xanh nhấp nháy "Tới vạch rồi, thả tay ra!", quá vạch thì đỏ "Quá vạch rồi! Thả tay ra ngay"; vạch trên thước đo cũng sáng xanh.
- Đồ món đang pha không dùng thì làm mờ (vẫn kéo được).
- Nút "?" cạnh nút Huỷ: mở khung "Cách pha" bốn dòng (kéo thả, giữ tay tới vạch vàng, làm theo món đang nhún, đưa ly cho khách).
- Ly chưa đạt "Tuyệt hảo": hiện khung "Lần sau:" với tối đa hai lời khuyên cụ thể theo lỗi (rót quá / thiếu vạch, xay sai, thiếu bước, sai thứ tự, nhấc phin sớm, quên dập nắp, nước chưa sôi…), có nút "Đã hiểu"; tự đóng sau 6 giây. Đóng bảng lúc đang đọc vẫn tính ly đã giao.
- 10 ly đầu (bán chưa đủ 10 ly): độ lệch cho phép khi rót / xay rộng gấp 1,5 lần, không bị trừ vì sai thứ tự.

**Hướng dẫn (`src/core/Tutorial.ts`)**
- Chú Tư mở đầu còn 3 câu ngắn (trước 4 câu dài), lời khen sau ly đầu cũng ngắn lại.
- Bốn bước hướng dẫn mỗi bước một câu ngắn, chỉ thẳng thao tác ("Chạm Cửa hàng › bấm + một món › Mua hàng.").
- Mẹo lần đầu của 12 bảng rút còn một câu mỗi mẹo.
- Thêm mẹo cách pha hiện lần đầu mở quầy pha.

**Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/fix067.spec.ts`:
  - đồ không dùng bị mờ, đồ cần dùng không mờ; nút "?" mở / đóng khung cách pha;
  - giữ tay rót sữa đặc thật: dòng gợi ý đổi "Giữ tay" → "Tới vạch rồi, thả tay ra!" (thước đo sáng xanh) → "Quá vạch rồi"; thả tay thì về "Tiếp theo";
  - giao ly rót quá và thiếu bước: khung lời khuyên ở lại, chưa đóng bảng sau 2 giây, có lời khuyên đúng lỗi; bấm "Đã hiểu" mới trả kết quả;
  - độ lệch cho phép của người mới gấp 1,5 lần, bán đủ 10 ly thì như cũ;
  - Chú Tư mở đầu tối đa 3 câu, mỗi câu dưới 95 chữ; mẹo cách pha hiện đúng một lần khi mở quầy lần đầu.
- Test cũ chấm như trước (tắt chế độ người mới và khung lời khuyên bằng `gpv.test.nobeginner`, `gpv.test.noreview`).
- `tests/phase25.spec.ts` sửa theo lời thoại mới của Chú Tư (3 câu) và mẹo cách pha.
- Chạy lại: `brew047`, `phase25`, `phase26`, `phase43`, `phase60`, `phase61`, `ui-layout`: đều qua.

README: đã cập nhật; chính sách riêng tư: không đổi
