# Phase 76: Ra phố bằng phố nhìn chéo, bước 1 (0.88.0)

Chủ dự án nói rõ phố nhìn chéo (Phase 75) phải **thay** phố 2D ở ngoài, không chỉ nằm sau cửa quán. Phố 2D cũ có hơn 5.000 dòng chơi (người đi đường, công an, xe ôm, đèn giao thông, Chú Tư, Cô Ba, đối thủ, mưa), nên chuyển làm nhiều bước, mỗi bước chơi được và đẩy lên.

## Bước 1 (0.88.0): màn Ra phố là phố nhìn chéo
- Khi **đã khai trương quán** (Phase 50) và không bật "Dùng phố 2D cũ", nút Ra phố hiện cảnh quán + phố nhìn chéo. Chưa có quán thì vẫn là phố 2D (bước 2).
- **Xe cà phê** đặt ở sân hiên (gx 10.5, gy 6.4) có hơi bốc. Chủ quán đứng phía bắc xe, người phụ đứng hai bên, bán bằng đúng luật cũ (bảng Đơn hàng, pha chế, tay nghề, kho).
- **Khách xếp hàng** dọc vỉa hè cạnh xe: đi từ hai đầu phố tới đúng chỗ trong hàng, đứng quay mặt về xe, ngồi ghế nhựa ở sân khi có chỗ, bong bóng món và thanh kiên nhẫn trên đầu khách đầu hàng, quay đi khi về. Logic khách vẫn là `Customers` (đến, xếp hàng, kiên nhẫn, ngồi, về); cảnh chỉ vẽ lại.
- **Tương tác:** chạm khách mở bảng Đơn hàng như phố cũ; đứng gần xe hiện nút "Bán hàng"; các điểm của Phase 75 (UBND, tiệm Chú Tư, tạp hoá Cô Ba, bảng tin, bản đồ, chill) dùng nguyên.
- Vào quán / Ra phố: chuyển giữa hai chế độ của cùng một cảnh (chủ quán về quầy hoặc về xe). Quán vừa khai trương hoặc đổi cài đặt thì màn Ra phố tự đổi kiểu (mờ dần rồi đổi).
- **Đường lui:** Cài đặt, "Dùng phố 2D cũ" (mặc định tắt), cho máy yếu hoặc nếu phố mới có lỗi. Nếu không nạp được ảnh phố mới thì tự về phố 2D.

## Mã
- `src/world/StreetMap.ts`: `CART`, `CART_HERO`, `CART_QUEUE`, `CART_STOOLS`, `CART_STAFF`, `CART_SPAWN`; xe hàng thứ hai (có hơi bốc).
- `src/world/Interior.ts`: `outdoor`, `setOutdoor()`, `updateCart()`, `hitCart()`, `nearCart()`, `CartGuest`, `Near.cart`; chủ quán về chỗ đứng theo chế độ.
- `src/world/World.ts`: `outIso`, `isoView`, `setInside(on, iso)`, `tapCustomer()`.
- `src/app/Boot.ts`: `wantIso()`, `streetMode()`, `cartGuests()`, nối cần điều khiển, chạm, nút tương tác; tự đổi kiểu khi quán khai trương / đổi cài đặt.
- `src/core/settings.ts`, `src/screens/screens.ts`, `src/i18n/en.ts`: cài đặt "Dùng phố 2D cũ".

## Chưa có (các bước sau)
- Phố nhìn chéo khi chưa có quán (mặt bằng cho thuê).
- Phố 2D vẫn chạy ngầm khi Ra phố bằng phố mới (người đi đường, công an, xe ôm, đèn giao thông, đối thủ Khang, xe trái cây, đơn giao hàng với shipper đứng chờ): chưa hiện trong phố mới. Có thể có sự kiện báo bằng thông báo nhưng không thấy hình.
- Xe thứ hai / chi nhánh chưa hiện trong phố mới.
- Hai bộ ảnh (phố 2D và phố chéo) cùng nằm trong bộ nhớ khi Ra phố bằng phố mới: cần đo trên iPhone thật.
- Đi bộ qua cửa để vào quán (hiện bấm nút Vào quán).

## Test
`tests/phase76.spec.ts`: chưa có quán thì phố 2D; khai trương thì tự sang phố chéo; chủ quán đứng ở xe; nút Bán hàng; khách đi tới đúng chỗ trong hàng; chạm khách mở bảng Đơn hàng; vào quán rồi ra phố; bật "Dùng phố 2D cũ" thì về phố 2D.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
