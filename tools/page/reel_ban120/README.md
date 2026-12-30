# Bộ ra mắt 1.20 "Từ một chiếc xe" (31/12/2026)

Reel 33,6 giây, 60 hình/giây, 100 bpm: chiếc xe cà phê lăn một mạch trên phố, tới đâu căn nhà "CHO THUÊ" lật thành quán của mình (cổng trường, bến xe, chợ đêm, trung tâm). Mỗi nơi một bảng gỗ và một phiếu chụp từ bảng Chuỗi quán thật. Chợ đêm cúp điện rồi sáng đèn lại. Cuối phim lùi máy thấy cả bốn quán.

Khác các reel trước: phố xếp từ tranh trong kho game (nhà, xe, cư dân) bằng `comp.js`, không quay màn hình, nên máy lia luôn mượt và không cần worktree.

Dựng:
1. Thư mục làm việc `r120`: chép các tệp ở đây, cùng `page.html`, `render.mjs`, `audio.mjs`, `k.js`, `fix.js`, chữ và `mb_cream.png`, `icon.png` như `reel_ban119` (chạy `tools/page/reel_that/chuan_bi.sh`), rồi `python3 chuan_bi.py <thư mục>` để vẽ bốn quán đủ tầng và gom tranh.
2. Phiếu: chép `phieu.spec.ts.txt` thành `tests/tmpchain.spec.ts`, chạy với "iPhone 17 Pro Max (440x956@3)", lấy `s1a`…`s4b.png` vào `assets/`, xoá tệp test. Tiền và số ly trên phiếu là số thật trong game.
3. `node audio.mjs`, `bash go.sh` (sáu đoạn song song), `bash ghep.sh`, `python3 do_mp4.py out/reel.mp4` đo độ mượt. Chỉ còn các khung bảng gỗ nảy là được.
4. Bài ảnh và tin: `extra.js`, `node stills.mjs`.

Nhớ: bánh xe đẩy, xe buýt và taxi đều phải xoay; đồ rời đi bằng nhịp chậm rồi nhanh (`Math.pow(u, 2.2)`), không bật ngay từ đứng yên.
