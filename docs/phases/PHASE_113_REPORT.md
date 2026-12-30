# Phase 113 (0.115.0): dù che mưa cùng nét tranh, cầm ở tay (bản App Store 1.21)

Chủ app báo (30/12/2026): trời mưa nhân vật bật dù nhìn không đồng bộ với game và dính vào người. Đúng là lỗi: dù cũ vẽ bằng mã (tô phẳng), cán là một đường thẳng đè từ đỉnh đầu xuống giữa mặt, không có tay cầm.

**Đã làm**
- Tranh dù mới `public/art/walk/umbrella.png`, tạo bằng `tools/art/umbrella.py`: tán lấy từ tranh `prop_parasol.png` đổi thành sáu cặp màu, tay cầm cắt từ dải đi bộ có sẵn (tay trần và tay áo dài), cán gỗ chữ J.
- Cán và tay nằm sau người, tán nằm trên đầu; dù đi theo đầu ở từng khung bước (mục `head` trong `walk.json`), quay trái phải đúng tay, nghiêng nhẹ theo dáng.
- Người đội nón lá, mũ bảo hiểm hoặc đang bận tay (đẩy xe, bưng hàng, chống gậy, cầm bóng bay) không cầm dù: danh sách `NO_BROLLY` trong `src/world/Character.ts`.
- Trời mưa, bong bóng gọi món và bong bóng nói chuyện nâng lên trên tán dù.
- Lá và cánh hoa bay theo mùa có hình chiếc lá hai đầu nhọn, có gân, xoay khi rơi (trước là chấm tròn dẹt).
- Thêm nhân vật mới hoặc vẽ lại dải đi bộ thì chạy lại `python3 tools/art/umbrella.py [ảnh xem thử]`.

**Kiểm tra:** `tests/phase113_umbrella.spec.ts` (mới) qua trên iPhone 15 dọc, ngang, iPhone 17 Pro Max và iPad; `phase14` sửa theo quy tắc mới (bài "lịch sinh hoạt" trượt sẵn từ trước, ở bước khác).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.21, sáu ngôn ngữ).
