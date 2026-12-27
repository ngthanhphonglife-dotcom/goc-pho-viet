# Reel "Đứng sau quầy" (bản 1.17 sắp ra mắt, 27/12/2026)

20,8 giây, 60 hình/giây, 100 bpm; cùng kiểu với `reel_ban116` nhưng cảnh là màn quầy trong quán, đặt trong khung giấy (hình cuối ghi "Sắp ra mắt"; khi 1.17 được duyệt thì đổi thành "Đã có").
Quay: `tools/page/demo_counter.spec.ts.txt` (chép thành `tests/zz_counter.spec.ts`, xong xoá): bot tự pha, CDP screencast 720x1280 theo thời gian thực. Đổi thành chuỗi khung 60 hình/giây: concat theo mốc thời gian rồi `-vf fps=60 -start_number 0` (tên khung phải bắt đầu từ 0000).
Dựng: `chuan_bi.sh`, chép `comp.js`, `page.html`, `audio.html` vào thư mục làm việc, `fix.js` rỗng (`window.FIX=[]`), rồi `render.mjs`, `audio.mjs` như `reel_ban116`.
