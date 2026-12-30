# Phase 109 (0.111.0): sáu ngôn ngữ (bản App Store 1.20)

Yêu cầu 29/12/2026: "Cập nhật nhiều ngôn ngữ như game Xuôi Dòng", "cả game và trang web luôn". Thêm Nhật, Hàn, Pháp, Đức bên cạnh Việt và Anh.

**Game**
- 4.214 câu cho mỗi thứ tiếng: `src/i18n/ja.json`, `ko.json`, `fr.json`, `de.json` (câu tiếng Việt gốc → bản dịch). Mỗi tệp khoảng 400 KB, chỉ tải khi chọn; người chơi tiếng Việt và tiếng Anh không tải thêm gì.
- Lần đầu mở: theo ngôn ngữ của máy (`src/i18n/lang.ts`). Máy tiếng Anh hoặc tiếng khác mà múi giờ Việt Nam thì vẫn là tiếng Việt; ở nước ngoài thì là tiếng Anh (trước đây luôn là tiếng Việt).
- Tiếng Hàn: trợ từ tự chọn theo chữ đứng trước (을/를, 이/가…). Tiếng Nhật: dấu câu rộng, chữ trong bong bóng tự xuống dòng. Tiếng Pháp: khoảng trắng trước dấu hai chấm.
- Chữ không dấu ("Rung", "Xem", "Xong", "Mua …") và tên món viết thường giữa câu trước đây sót cả ở bản tiếng Anh, nay dịch đủ. Thêm khoảng 90 câu nói trên phố chưa có tiếng Anh.
- Cài đặt › Ngôn ngữ: sáu nút, ba cột.

**App Store:** `docs/store/listing.json` có tên, phụ đề, mô tả, từ khoá cho ja, ko, fr, de; `whats-new.json` bản 1.20 đủ sáu thứ tiếng. `tools/asc-release.mjs` tự thêm trang ngôn ngữ còn thiếu (`_locales`) khi gắn build. **Chưa chạy thật** vì 1.20 chưa tạo được khi 1.19 còn chờ duyệt. Ảnh chụp màn hình các thứ tiếng mới tạm dùng bộ ảnh tiếng Việt.

**Trang web:** nút chọn ngôn ngữ (quả địa cầu) thay hai lá cờ. Bốn thứ tiếng mới lấy từ `web-only/dich-<mã>.js` (khoá là câu tiếng Anh), thiếu câu nào hiện tiếng Anh. Trang ghi rõ game có thứ tiếng đó từ bản 1.20. Nhật ký từ bản 1.15 trở về trước để tiếng Anh.

**Kiểm tra:** `tests/phase109_lang.spec.ts` (iPhone 15 dọc, ngang, 17 Pro Max): mọi câu dịch đúng thứ tiếng, không còn chữ Việt hay chữ Anh dùng tạm trong 40 bảng, không chữ nào bị cắt; tự chọn ngôn ngữ theo máy. `tools/i18n/check_langs.py`, `tools/check-dich.mjs` đều OK; `tools/check-site.mjs` sáu ngôn ngữ, 0 chỗ chồng.

**Giới hạn:** bản dịch do Claude làm, chưa có người bản ngữ soát.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (sáu ngôn ngữ, nhật ký 1.20, hướng dẫn mục Ngôn ngữ).
