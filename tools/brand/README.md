# Bộ nhận diện Góc Phố Việt (24/12/2026, theo đồ hoạ bản 1.15)

Một nguồn cho game, trang web và Fanpage: cùng logo, icon, tranh góc phố, bảng màu (`web-only/site.css`) và chữ Be Vietnam Pro.

- `python3 tools/brand/manh.py`: cắt lại các mảnh tranh từ tranh gốc của game vào `tranh/`. Hai cảnh `canh_ngay.jpg`, `canh_dem.jpg` và `xe.png` lấy từ bộ dựng reel (`tools/page/reel_that`).
- `node tools/brand/dung.mjs [lọc tên]`: dựng ảnh Fanpage và ảnh chia sẻ trang web vào `ra/`. Muốn làm bài hay tin mới thì thêm một dòng `bai(...)` hoặc `tin(...)`.
- `ra/web-og-1200x630.jpg` chép sang `web-only/og.jpg` rồi `npm run sync:site`.

Khi game đổi logo, icon hay tranh góc phố: chạy lại cả hai lệnh, thay ảnh trên Trang và trang web cùng lúc.
