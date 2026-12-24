# Tự tạo và đăng Fanpage Góc Phố Việt

**Từ 24/12/2026 mọi reel, bài và tin theo phong cách trong [`reel_that/PHONG_CACH.md`](reel_that/PHONG_CACH.md).** Phần dưới là bộ tạo tự động kiểu cũ.

Mỗi ngày: một bài ảnh 1080×1350, một tin 1080×1920, một reel 9:16 (8 giây, nhạc lo-fi tự tạo), caption.
Chủ đề lấy từ `topics.py` (không lặp trong 11 ngày gần nhất). Muốn thêm chủ đề, thêm một mục vào danh sách.

- `bash tools/page/run.sh`: tạo gói và chạy thử (không đăng).
- `bash tools/page/run.sh --that`: tạo và đăng thật bằng Meta Graph API.

Token Page lưu thành "Network secret" của môi trường cloud (hosts `graph.facebook.com`, `rupload.facebook.com`, header `Authorization` tiền tố `OAuth`). Không ghi token vào kho.
Page ID: 1324569670746992 (đặt lại bằng biến FB_PAGE_ID nếu đổi Page).
Nếu có biến FB_PAGE_TOKEN thì dùng nó thay cho secret.
