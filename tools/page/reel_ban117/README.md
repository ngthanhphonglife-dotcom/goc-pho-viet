# Bộ ra mắt 1.17 "Vào quán đứng quầy" (28/12/2026)

Reel 20,4 giây, 60 hình/giây, 100 bpm: bảng "Quán mình mở cửa rồi!" trước quán, máy quay bay qua khe cửa vào trong (nhạc vọng ra rồi mở hẳn), pha và đưa ba ly theo nhịp, hoá đơn in ra làm màn kết, đóng dấu "ĐÃ MỞ CỬA".

Dựng: `bash tools/page/reel_that/chuan_bi.sh <thư mục>`, chép các tệp ở đây vào. Quay bằng `quay.spec.ts.txt` trong bản mã 9e1461be (web 0.102.0, đúng bản 1.17; mở bằng `git worktree`): bài A (`VH=768 N=200`, ra `str/`) và B (`VH=800 N=1100`, ra `cnt2/` và `tap.json`). Đồng hồ giả trong tệp quay điều khiển cả hoạt hình CSS nên mỗi khung đều nét. `render.mjs` cần thêm kiểu `json`. `tap.js` là `window.TAP=` cộng nội dung `tap.json`. Bài ảnh và tin: `node stills.mjs`.
