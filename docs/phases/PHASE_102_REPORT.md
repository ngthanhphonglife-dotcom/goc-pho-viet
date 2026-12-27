# Phase 102 (0.105.0): khách đặc biệt và phục vụ Tâm vào trong quán

Làm chiều 27/12 theo lựa chọn của chủ app ("Làm 2 thôi"), trong lúc 1.17 chờ duyệt. Dành cho bản **1.18**.

## Khách đặc biệt
- Ông Bảy, Cô Sáu, Anh Phong tới giờ quen, đủ việc nhờ, hôm nay chưa kể thì bước vào quán gọi món ruột. Mỗi lúc một người. Phiếu gọi món viền tím, có bong bóng ba chấm.
- Nhận ly xong họ đứng lại kể một chương, kể xong mới về. Thưởng, mốc, Sổ ảnh giống ngoài phố.
- Bấm "Ra phố" giữa chừng thì chờ kể xong mới ra. Chờ lâu bỏ về thì một giờ sau (giờ trong game) mới ghé lại.
- Bảy câu nhắc "xe cà phê" có câu riêng khi kể trong quán (`indoor` trong `SpecialGuests.ts`), đủ tiếng Anh.
- Đang đứng ở xe mà chủ vào quán: họ theo vào vẫn đúng mặt, đúng tên. Hàng xóm khác cũng vậy (trước đây bị đổi mặt).

## Tâm
- Bưng ly chủ vừa pha xong, ly pha sẵn trên khay, và lấy bánh trong tủ. Không pha. Không đụng mâm người phụ đang làm.
- Đi thật sau lưng khách, tay bưng đúng món. Màn ngang đứng chờ bên tủ bánh; màn dọc và đêm nhạc thì đi vào từ bên trái.
- Trả công 80.000đ lúc nhận việc đầu tiên trong ngày, chung một lần với ngoài phố. Không đủ tiền thì cậu ấy nghỉ hôm đó.

## Thu nhập (giả lập một ngày trong quán, uy tín 186)
| Ca | Ly | Thu |
|---|---|---|
| Chủ một mình | 70 | 1.923.000đ |
| Chủ + Tâm | 70 | 1.896.000đ |
| Chủ + 1 người phụ | 64 | 1.750.000đ |
| Chủ + 1 người phụ + Tâm | 65 | 1.754.000đ |
| 1 người phụ + Tâm, chủ để yên | 64 | 1.573.000đ |

Tâm giúp nhẹ tay chứ không làm tăng tiền, cân bằng giữ nguyên.

## Trang web (chiều tối 27/12)
- Chụp lại toàn bộ 40 ảnh hướng dẫn và 10 ảnh ngoài phố từ 0.105.0 (`tests/guide-shots2.spec.ts`), 5 ảnh trong quán (`tools/store/web-inside.mjs`).
- Sửa tên bảng theo game (Mối làm ăn, Cơ quan phường), nhãn tiếng Anh, chỗ mở "Xem lại hướng dẫn"; thêm Tiết kiệm pin, Giáng sinh và Tết theo ngày thật.

## Kiểm tra
- `tests/phase102_story_waiter_inside.spec.ts` (5 bài, dọc và ngang): đạt.
- Các bài liên quan màn dọc (phase 23, 25, 50, 62, 88, 90, 98 đến 101, bố cục, cỡ máy): đạt. Chưa chạy lại trọn bộ 264 bài sau phase này.
- Chụp xem iPhone 17 Pro Max dọc và ngang, iPhone SE, iPad: hai người phụ, Tâm, đêm nhạc và ba khách vẫn vừa.
- Chưa thử trên iPhone thật.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật.

Build iOS chiều 27/12: 1.18 build 1270 (web 0.105.0) đã lên TestFlight, thay build 1268. Trang 1.18 trên App Store Connect chưa mở.
