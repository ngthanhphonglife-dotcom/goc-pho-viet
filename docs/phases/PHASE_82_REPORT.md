# Phase 82 (phần 1): Sửa hình phố nhìn chéo (0.94.0)

Anh gửi ảnh chụp TestFlight 0.92.0, còn nhiều chỗ xấu. Đã sửa:

## Mép phố còn nền tối
- Cả phố đặt trên một mảng cỏ liền (màu cỏ của ô nền): kéo camera ra góc nào cũng không còn khoảng tối.
- Ô nền, vỉa hè, lòng đường và sông lát thêm 10 hàng ra ngoài mỗi đầu phố và rộng ra sau dãy nhà, bên kia sông.
- Hàng cây sau lưng dãy nhà và cây bờ xa kéo dài theo, nhìn từ mép thấy vườn cây chứ không thấy nhà "lơ lửng".
- Xe sinh ra / biến mất ở ngoài tầm nhìn (trên đoạn đường kéo dài), không còn cảnh xe máy chạy giữa nền tối.

## Xe chồng lên nhau
- Chiều dài mỗi xe (để giữ khoảng cách với xe trước) nay lấy theo bề ngang hình vẽ của chính xe đó (buýt khoảng 6,5 ô, taxi khoảng 3,1 ô, xe máy khoảng 1,7 ô) thay cho số đoán trước đây ngắn hơn hình thật. Hết cảnh hai xe buýt / xe buýt với taxi chồng lên nhau.

## Màn chính còn phố 2D
- Nền màn chính là ảnh chụp phố nhìn chéo lúc chiều (quán đã mở, xe cà phê, đài phun nước, sông), 780 px rộng, khoảng 320 KB (`public/art/menu_iso.jpg`).

## Khác
- `tests/phase75.spec.ts`: thử "không xuyên tường" ở cạnh cửa thay cho ngay cửa (từ Phase 81 đi thẳng vào cửa là vào quán).

## Mã
- `src/world/IsoStreet.ts`: nền cỏ liền, lát kéo dài (EXT, GX0), sông kéo dài, xe sinh / mất ở đoạn kéo dài, chiều dài xe theo hình.
- `src/world/StreetMap.ts`: hàng cây sau dãy nhà, cây bờ xa kéo dài.
- `src/screens/screens.ts`: nền màn chính.
- `tests/phase82.spec.ts`: màn chính dùng ảnh mới; bốn góc camera không có nền tối; chạy phố 50 giây không có hai xe cùng làn chồng nhau. Phase 65, 73, 75 đến 81 vẫn đạt.

## Phần 2 (chờ hình)
Khung động tác nhân vật (đứng thở, nói, làm việc) theo `docs/art/PHASE_82_PROMPTS.md`; chuyển động cảnh bằng code.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
