# Phase 80: Mặt tiền quán và xe lực lượng vẽ bằng AI (0.92.0, Phase 76 bước 3 tiếp)

Hai bảng anh vẽ (bảng H xe, bảng I mặt tiền) đã được cắt và đưa vào phố nhìn chéo.

## Mặt tiền quán (bảng I)
- **Cho thuê / sắp khai trương:** ảnh nhà có cửa cuốn, bảng kem; game viết "CHO THUÊ" hoặc "SẮP KHAI TRƯƠNG" chữ đỏ lên bảng.
- **Đã khai trương:** ảnh cửa kính sáng đèn, mái hiên sọc đỏ trắng, chậu cây, bảng xanh; game viết tên quán chữ kem.
- Ảnh neo ở góc chân tường trước của khối quán; mặt cửa khớp 7 ô (cửa vẫn ở giữa mặt, đúng điểm "Vào quán"). Mặt bên trong ảnh ngắn hơn (khoảng 5,5 ô) nên phần đất sau góc trái lát cỏ.
- Không có ảnh thì tự lùi về mặt tiền vẽ bằng mã như Phase 77.

## Xe (bảng H)
- Thêm vào dòng xe hai làn: xe ôm chở khách (khoảng 9%), xe công an (2,5%), xe CSGT (2,5%), xe cứu thương (2%, chạy nhanh hơn). Cùng hướng chạy, cùng cách dừng nhường người qua đường như xe khác.
- Chưa nối với tuần tra / xe ôm của phố 2D (các việc đó vẫn chạy bằng điểm tương tác cũ).

## Mã
- `tools/art/street_pack.py`: cắt `vehicles2.png` (4 xe x 4 hướng) và `facade.png` (q_open, q_rent). Bộ ảnh phố: 248 ảnh, khoảng 24,7 MB (tăng khoảng 5 MB, chủ yếu do hai ảnh mặt tiền).
- `src/world/StreetMap.ts`: `VEHICLES` thêm 4 loại, `streetAssets` nạp q_open, q_rent.
- `src/world/IsoStreet.ts`: tỉ lệ sinh xe mới, độ dài, tốc độ; lát cỏ dưới khối quán.
- `src/world/Interior.ts`: `facadeArt()` dựng mặt tiền ảnh, đặt bảng chữ đúng chỗ bảng trên ảnh; giới hạn bề ngang chữ theo bảng.
- `tests/phase80.spec.ts`: ảnh mặt tiền đổi đúng theo cho thuê / sắp khai trương / đã mở; chạy phố đủ lâu thì gặp đủ 4 loại xe mới. Phase 65, 73, 75 đến 79 vẫn đạt.

## Còn lại
- Quầy đối thủ, xe trái cây; nối tuần tra công an, xe ôm, giao hàng của phố 2D vào phố mới rồi bỏ phố 2D.
- Chưa đo bộ nhớ / độ mượt trên iPhone thật (bộ ảnh phố giờ khoảng 24,7 MB).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
