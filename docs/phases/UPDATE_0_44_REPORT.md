# Bản 0.44.0 — Pha chế như ngoài đời

Người chơi yêu cầu bỏ kiểu "bấm nút canh kim ở giữa", thay bằng thao tác giống pha chế thật theo từng món (làm trước Phase 41 của lộ trình 3).

## Đã làm

Mỗi món có 4 bước, mỗi bước là một thao tác thật (`src/data/items.ts`, `src/screens/StallPanels.ts`):

- **Đếm số lượng** — chạm từng lần rồi bấm **Xong**: xúc muỗng cà phê vào phin, vắt tắc, thả đá, thêm đường, cho đào / mứt tắc, khuấy, lắc, đánh kem. Đúng số là chuẩn, lệch một là được, lệch nhiều là hỏng.
- **Giữ để rót / hâm** — giữ nút thì chất lỏng dâng trong ly (đúng màu: sữa đặc, sữa tươi, nước sôi, trà, cà phê, kem cốm), buông tay khi tới vạch đứt nét. Chưa tới vạch hoặc quá vạch đều bị trừ.
- **Chờ** — phin nhỏ giọt, ủ trà: thanh tự chạy, chạm "Nhấc phin" / "Lọc trà" đúng lúc; sớm thì nhạt, để lâu thì đắng.

| Món | Bước 1 | Bước 2 | Bước 3 | Bước 4 |
|---|---|---|---|---|
| Cà phê đen | Xúc 2 muỗng vào phin | Rót nước sôi tới vạch | Chờ nhỏ giọt, nhấc phin | Thả 4 viên đá |
| Cà phê sữa | Rót sữa đặc | Xúc 2 muỗng | Chờ nhỏ giọt | Khuấy 5 vòng |
| Trà tắc | Rót trà | Vắt 3 quả tắc | 2 muỗng đường | Lắc 6 lần |
| Bạc xỉu | Rót sữa đặc | Rót sữa tươi | Rót chút cà phê | Khuấy 4 vòng |
| Trà đào | Rót trà | 2 miếng đào | Lắc 6 lần | Rót ra ly |
| Cà phê cốm (thu) | Rót sữa đặc | Chờ phin | Đánh kem 8 lần | Rót kem |
| Cacao nóng (đông) | Giữ để hâm sữa | Khuấy 6 vòng | Rót sữa đặc | Rót ra ly |
| Trà mứt tắc (xuân) | Ủ trà, lọc đúng lúc | 3 quả mứt | 2 muỗng đường | Khuấy 5 vòng |
| Trà sữa đá (hạ) | Ủ trà đậm | Rót sữa tươi | Rót sữa đặc | Lắc 6 lần |

- Mỗi lần chạm có tiếng của thao tác đó (xúc, vắt, thả đá, khuấy…); chấm điểm có lời nhận xét ("ít quá", "quá vạch", "sớm quá, hơi nhạt", "lâu quá, hơi đắng").
- Máy pha nâng cấp vẫn nới rộng vùng chuẩn như trước. Chất lượng ly (Tạm được / Ngon / Tuyệt hảo) tính như cũ theo tổng điểm 4 bước.
- Sửa lỗi phát hiện khi thử: buông tay sau khi rót không còn bị tính thành lần chạm cho bước kế tiếp.
- Có bản tiếng Anh cho chữ mới.

## Kiểm thử

- `tests/brew044.spec.ts`: mọi món đều có 4 bước đúng kiểu; cà phê đen xúc 2 muỗng, giữ để rót (mực nước dâng khi giữ), nhấc phin sớm bị nhạt, thả dư đá; trà tắc làm chuẩn cả 4 bước ra Tuyệt hảo; cách thử cũ (debugPos + hit) vẫn chạy.
- `phase7` (bước đầu là giữ để rót), `phase12`, `phase21`, `phase23`, `phase25`, `phase26` đạt.

README: đã cập nhật; chính sách riêng tư: không đổi.
