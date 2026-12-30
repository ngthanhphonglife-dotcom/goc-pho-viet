# Bộ ra mắt 1.19 "Thư góp ý thành máy bay giấy" (30/12/2026)

Reel 33,6 giây, 60 hình/giây, 100 bpm: lá thư góp ý gấp thành máy bay giấy, bay tới đâu "xé" mở ra cảnh mới tới đó. Mỗi cảnh: thư mở ra lời góp ý, rồi bảng gỗ thả xuống việc đã làm. Bảng chữ đứng yên ít nhất 2,2 giây.

Quay đúng bản 1.19: `git worktree add ../w109 717399d2` (web 0.109.0), nối `node_modules`, đổi cổng 4173 thành 4175 trong `playwright.config.ts`, `npm run build`, chạy `vite preview --port 4175`, chép `quay.spec.ts.txt` thành `tests/tmpreel.spec.ts` (năm bài O, A, B, C, D ra `reel119/room/`). `EVERY=42` để xem thử thưa khung.
Dựng: `bash tools/page/reel_that/chuan_bi.sh <thư mục>`, chép các tệp ở đây vào, thêm kiểu `json` trong `render.mjs`. Bài ảnh và tin: `node stills.mjs`.

## Chống giật (chủ app nhắc 30/12/2026 "thấy dựt dựt"), áp dụng cho mọi reel sau
Bản dựng đầu có khoảng 50 chỗ nhảy hình. Nguyên nhân và cách tránh:
1. **Máy quay lia chậm nhảy từng nấc:** game làm tròn vị trí phố theo điểm ảnh. Trước khi build ở worktree quay phim, áp `muot.patch` (bỏ làm tròn, bỏ giới hạn khung hình lúc mở bảng). Chỉ dùng để quay, không đưa vào game.
2. **Bảng game bật ra, tắt đi trong một khung:** `film(..., pn = [khung mở, khung đóng])` tự làm mờ và phóng êm 14 khung; gọi `close()` sau khung đóng 16 khung.
3. **Chữ trong bảng nhấp nháy:** việc co chữ (`fitRaf`) phải chạy ngay trong khung đó, đã xử lý ở `requestAnimationFrame` giả.
4. **Chạm nút làm bảng đổi cỡ:** `comp.js` hoà khung cũ sang khung mới trong 14 khung (`SOFT`).
5. Lia dài: đỉnh tốc độ dưới khoảng 20 đơn vị phố mỗi khung.

Đo trước khi gửi: `python3 do_muot.py room2/A 510` in ra các khung nhảy bất thường; chỉ còn các khung chạm nút là được. Đo thêm trên tệp mp4 cuối.
