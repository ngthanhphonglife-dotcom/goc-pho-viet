# Phase 78: Phố nhìn chéo cả lúc chưa có quán (0.90.0, Phase 76 bước 2)

Trước đây chỉ khi quán đã khai trương thì Ra phố mới là phố nhìn chéo; chưa có quán vẫn là phố 2D. Nay **mọi ván** đều ra phố nhìn chéo; phố 2D chỉ còn là đường lui ("Dùng phố 2D cũ" trong Cài đặt).

## Mặt bằng trên phố
- **Chưa thuê** (`rent`): mặt tiền quán với cửa cuốn kéo xuống ở cửa chính và hai cửa sổ, không mái hiên, bảng sáng chữ đỏ "CHO THUÊ". Đứng trước cửa thì nút tương tác là "Mặt bằng cho thuê" và mở bảng thuê mặt bằng (như điểm "forrent" ở phố 2D).
- **Đã ký, đang sửa** (`soon`): cùng mặt tiền, bảng "SẮP KHAI TRƯƠNG", nút "Mặt bằng đang sửa" (mở bảng giấc mơ).
- **Đã khai trương** (`open`): mặt tiền quán như Phase 77 (cửa kính, mái hiên sọc, bảng tên quán). Đổi trạng thái là mặt tiền tự dựng lại, không cần đổi cảnh.
- Nút đỏ "Vào quán" vẫn ẩn cho tới khi khai trương.
- Xe cà phê, khách xếp hàng, chủ quán đứng bán giống bản 0.88.0, dùng được ngay từ ngày đầu.

## Mã
- `src/world/Interior.ts`: `InteriorView.shop / shopSign`, `buildFacade()` dựng lại theo trạng thái (cửa cuốn, bảng sáng), nhãn cửa theo trạng thái.
- `src/app/Boot.ts`: `wantIso()` không còn đòi đã khai trương (cần bật `dream`); cờ thử `gpv.test.nopreiso`; nút cửa mở bảng thuê khi chưa khai trương; truyền `shop`.
- `tests/helpers.ts`: các test phase cũ mặc định tắt phố nhìn chéo lúc chưa có quán (giữ phố 2D); bật bằng `preiso: true`.
- `src/i18n/en.ts`: CHO THUÊ, SẮP KHAI TRƯƠNG, nhãn cửa.

## Chưa có
- Hướng dẫn ngày đầu và các việc ở phố 2D (Chú Tư, Cô Ba, công an, cơ quan) vẫn chạy bằng điểm tương tác của phố mới (đã có từ 0.86.1); người đi đường, công an tuần tra, xe ôm, đối thủ, xe trái cây chưa hiện hình trong phố mới (cần bảng nhân vật mới: `docs/art/PHASE_79_PROMPTS.md`).
- Chuyển xe cà phê giữa các khu theo uy tín (phố 2D dài hơn) chưa có trong phố mới: xe cố định ở sân hiên.
- Mặt tiền quán vẫn là đồ hoạ mã (prompt hình AI ở `PHASE_79_PROMPTS.md`, bảng I).
- Chưa đo bộ nhớ trên iPhone thật: nay ván mới cũng nạp cả bộ ảnh phố nhìn chéo ngay lúc vào game.

## Test
`tests/phase78.spec.ts`: ván mới là phố nhìn chéo, bảng CHO THUÊ, không có nút Vào quán, đứng trước cửa mở bảng thuê mặt bằng, đã ký thì SẮP KHAI TRƯƠNG, khai trương thì mặt tiền quán và nút Vào quán. Phase 50, 65, 73, 76, 77 vẫn đạt.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
