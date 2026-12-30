# Phong cách nội dung Trang Góc Phố Việt (chốt 24/12/2026)

Mẫu chuẩn: reel "Góc Phố Việt đang cập nhật". Áp dụng cho reel, bài ảnh và tin từ nay về sau. Chỗ nào khác kế hoạch nội dung cũ (nền đỏ chấm bi, clip 8–16 giây, chữ "miễn phí") thì theo tệp này.

## Giữ giống nhau ở mọi nội dung
- **Hình thật của game:** cảnh phố quay từ game bản mới nhất, tranh chibi lấy trong kho. Không vẽ người hay đồ vật bằng code, không dùng ảnh cũ.
- **Chất liệu:** giấy kem màu nước, thanh tre, bảng gỗ treo dây, mái hiên sọc đỏ kem, xe cà phê, cánh hoa bay.
- **Màu** (chung với game và trang web): đỏ san hô #d9593f, đỏ đậm cho chữ #b3402b, kem giấy #f6ebd5, giấy sáng #fff9ec, nâu cà phê #4b2e2e, vàng ly #e8b53a, xanh ngọc #79a89a, gỗ #a56f3f.
- **Bộ nhận diện:** logo, ảnh đại diện, ảnh bìa, khung bài, khung tin, bìa reel, bìa tin nổi bật nằm trong `tools/brand/` (`node tools/brand/dung.mjs` dựng lại tất cả vào `tools/brand/ra/`).
- **Chữ:** Be Vietnam Pro Bold, viền kem, mỗi cảnh một câu ngắn (tối đa khoảng 26 ký tự), đặt trên bảng gỗ.
- **Giọng:** gần gũi, vui, 1–2 emoji. Game trả phí nên không viết "miễn phí". Không hứa ngày ra mắt, chỉ nói điều có thật trong game.

## Reel
- **Nhịp đủ chậm để đọc** (chủ app nhắc 29/12/2026 "clip hơi nhanh"): mỗi cảnh có chữ hoặc bảng của game đứng yên ít nhất 2,4 giây, cảnh có hai thao tác 3,6 giây; chuyển cảnh khoảng 0,9 giây. Nhiều cảnh thì kéo dài reel (tới 35 giây) hoặc bớt cảnh, không cắt ngắn từng cảnh.
- 1080×1920, 60 hình/giây, khoảng 20–35 giây, có nhạc và tiếng động của game, khớp nhịp 100 bpm.
- Một ý tưởng dẫn suốt reel (lần này là thanh tải), không phải các cảnh rời ghép lại.
- Chuyển cảnh bằng đồ vật trong thế giới game (cửa cuốn, cà phê dâng, vòng tròn mở từ ly), không cắt hay mờ dần kiểu mặc định.
- Chuyển động có nảy và lắng; xe cộ, người đi bộ, thời tiết đều sống. Chữ hiện ngay khung đầu, khung cuối giữ ít nhất 2,5 giây.
- **Canh đúng giữa khung (x = 540):** bảng, chữ, nhân vật đối xứng hai bên, không dời tâm sang trái để né nút của Reels.
- Vùng an toàn: chữ trong khoảng y 210–1330, hai lề đều 120 (bề ngang tối đa 840).
- Không chớp sáng nhanh toàn màn hình; đèn và pháo hoa sáng lên êm.

## Bài ảnh (1080×1350) và tin (1080×1920)
- Dùng cùng chất liệu, màu và chữ như trên: cảnh game thật hoặc giấy kem làm nền, một câu chính trên bảng gỗ, nhân vật chibi.
- Tin: chừa trống 250 px trên và 340 px dưới. Có thể làm tin động 5–10 giây.

## Phải khác nhau
Giữ chung phong cách nhưng mỗi nội dung một ý tưởng, một cảnh, một kiểu chuyển, một giai điệu và câu chữ riêng. Không dùng lại thanh tải 99% cho chủ đề khác. Ghi nội dung đã làm vào bảng cuối tệp.

## Kiểm tra trước khi gửi
Xem khung hình cỡ thật ở chỗ nhiều chi tiết nhất; nhân vật đủ mắt, tay, chân; chữ đúng dấu, không tràn bảng; không có khung đứng hay giật; bong bóng thoại không đè nhau. Gửi kèm caption để copy, chủ Trang tự đăng.

## Cách dựng
1. `npm run build`, rồi `bash tools/page/reel_that/chuan_bi.sh /home/claude/reel`.
2. Quay cảnh: chép `quay.spec.ts.txt` thành `tests/tmpreel.spec.ts`, sửa kịch bản, chạy Playwright với project "iPhone 17 Pro Max (440x956@3)". Game chạy theo giờ giả nên mỗi khung đều nét; phải để `w.fps = 60`. Xong thì xoá tệp trong `tests/`.
3. Trong thư mục làm việc: `python3 on_dinh.py clipA` khử rung; sửa `comp.js` (hình) và `audio.html` (nhạc).
4. `node render.mjs still 0,5,10` xem mẫu; `node render.mjs v 0 864 out/p1.mp4` dựng từng nửa; `node audio.mjs` ra nhạc; ghép bằng ffmpeg, âm lượng -14 LUFS.

Quay đúng bản đang phát hành khi bản trên `main` đã đi trước: mở mã của bản đó bằng `git worktree` rồi quay ở đó (xem `tools/page/reel_ban117/README.md`).

Lỗi game đã biết khi quay: mặt trăng ban đêm có mảng xám (`Atmosphere.ts`, sửa ở 1.16); nếu chưa sửa thì xoá mặt trăng khỏi khung.

**Dùng bộ dựng này, không dùng các script Python 24 hình/giây** (`demo_*.py`, `noel_*.py`): người dùng đã nhắc 26/12/2026 là phải làm theo kiểu reel mẫu (bảng gỗ, cửa cuốn, 60 hình/giây, nhạc game). Mẫu gọn nhất để sao chép: `tools/page/reel_ban116`; mẫu mới nhất: `tools/page/reel_ban118`.

## Đã làm
| Ngày | Loại | Ý tưởng | Chuyển cảnh |
|---|---|---|---|
| 24/12/2026 | Reel | Thanh tải kẹt 99%, chờ Apple duyệt 1.15 | Cửa cuốn, cà phê dâng, mở từ ly |
| 24/12/2026 | Bài ảnh | Góc phố thay áo mới: so trước (1.14) và bản mới (1.15) | Khung gỗ chia đôi |
| 24/12/2026 | Tin | Hôm nay bạn uống gì? (gắn nhãn dán bình chọn) | Bảng gỗ, ba món |
| 24/12/2026 | Reel | Ra mắt 1.15: phố dựng lên từng căn như sách nổi (`tools/page/reel_sach_noi`) | Nhà gập xuống rồi dựng lại ban đêm, cảnh thu vào điện thoại, điện thoại xoay ngang |
| 24/12/2026 | Bài ảnh | Phố lên đèn Giáng sinh, bản 1.15 đã có | Khung gỗ, chủ quán vẫy tay |
| 24/12/2026 | Tin | Video icon do Apple tạo, "Cập nhật ngày 24 tháng 12" | Không chỉnh |
| 24/12/2026 | Reel | Top 1 trò chơi trả phí: lướt lên đầu bảng (`tools/page/reel_top_1`) | Đẩy lên, phiếu lật thành cửa sổ, ảnh kỷ niệm có đèn chớp |
| 24/12/2026 | Reel | Top 1, bản đêm: cả phố bật đèn, dây đèn xếp thành số 1 trên trời (`tools/page/reel_top_1_dem`) | Một mạch máy quay lên trời rồi hạ xuống phố |
| 26/12/2026 | Reel | Bản 1.16 "phố thoáng hơn": ba bảng gỗ treo từ trên xuống, mỗi bản vá một bảng (`tools/page/reel_ban116`) | Cửa cuốn kéo lên và hạ xuống, icon rơi, bốn cư dân đi vào |
| 28/12/2026 | Reel | Ra mắt 1.17 "Quán mình mở cửa rồi!": vào quán đứng quầy, pha và đưa ly theo nhịp (`tools/page/reel_ban117`) | Máy quay bay qua khe cửa vào quán, hoá đơn in ra làm màn kết, đóng dấu "ĐÃ MỞ CỬA" |
| 28/12/2026 | Bài ảnh | "Vào quán, đứng quầy bán!": ba khách trước quầy, thẻ icon báo bản 1.17 | Bảng gỗ treo dây |
| 28/12/2026 | Tin | "Pha cho ai trước đây?": ba khách đánh số 1, 2, 3 (gắn nhãn dán bình chọn) | Bảng gỗ, ba số |
| 29/12/2026 | Reel | Ra mắt 1.18 "Phố mình có 8 cánh cửa": cả nhà tối mở mặt trước, tới phòng nào đèn phòng đó bật, đóng dấu đúng phách (`tools/page/reel_ban118`, 34 giây) | Máy quay lướt từ phòng này sang phòng kia trong một ngôi nhà cắt lớp, kéo ra thấy cả nhà sáng đèn với 8 dấu đỏ |
| 29/12/2026 | Bài ảnh | "Vào được 8 căn nhà rồi!": ngôi nhà cắt lớp sáng đèn, mỗi phòng một dấu đỏ | Bảng gỗ, thẻ icon |
| 29/12/2026 | Tin | "Bạn vào nhà nào trước?": tám phòng đánh số 1–8 (gắn nhãn dán đặt câu hỏi) | Bảng gỗ, tám số |
