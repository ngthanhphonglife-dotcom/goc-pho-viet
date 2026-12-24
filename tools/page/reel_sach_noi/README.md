# Reel "phố dựng lên như sách nổi" (24/12/2026, ra mắt 1.15)

- `pop.js`: chạy trong game lúc quay, tách từng căn nhà và nhân vật thành mảnh riêng rồi dựng lên từ mép dưới (`POP.dat` đặt giờ dựng, `POP.t` đặt thời điểm). Không đụng mã game.
- `quay.spec.ts.txt`: chép thành `tests/tmpreel.spec.ts` để quay; cảnh D (ban ngày), N (đêm Giáng sinh), P và L (chơi dọc, ngang có giao diện).
- `comp2.js`, `page.html`, `audio.html`: phần dựng hình và nhạc 120 bpm. Tranh và công cụ `render.mjs`, `audio.mjs`, `k.js` lấy từ `../reel_that` (chạy `chuan_bi.sh` trước), thêm `mai_hien.png`, `nen_do.jpg`, `nen_kem.jpg` từ `tools/brand/tranh`.
