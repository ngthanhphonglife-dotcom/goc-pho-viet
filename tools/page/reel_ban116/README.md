# Reel "Phố thoáng hơn" (bản 1.16, 26/12/2026)

20,8 giây, 60 hình/giây, 100 bpm. Giấy tải mở bằng cửa cuốn, cảnh phố thật, ba bảng gỗ treo dây từ trên xuống (mỗi bản vá một bảng), cửa cuốn hạ xuống, icon rơi, bốn cư dân đi vào. Chữ canh giữa x = 540.

Dựng: `bash tools/page/reel_that/chuan_bi.sh /home/claude/reel116`, chép `comp.js`, `page.html`, `audio.html` của thư mục này vào đó. Quay cảnh A bằng `tools/page/reel_that/quay.spec.ts.txt` đã sửa (queue(4), deco 'xmas', 840 khung, thêm xe và khách ở khung 330/500/560/650), rồi `python3 on_dinh.py clipA`, `node render.mjs v 0 624 out/p1.mp4`, `node render.mjs v 624 1248 out/p2.mp4`, `node audio.mjs`, ghép bằng ffmpeg (loudnorm -14 LUFS).
