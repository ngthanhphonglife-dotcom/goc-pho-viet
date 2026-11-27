# Phase 53: Chợ đầu mối sáng sớm (bản web 0.68.0)

Phase để dành của Lộ trình 5 (`docs/phases/ROADMAP_5.md`), làm sau phase 62. Thêm một việc mới cho người chơi đã mở chợ Hiên Nhà: dậy sớm đi chợ đầu mối lấy hàng rẻ và ngon, đổi lại quán mở cửa muộn hơn.

## Cách chơi

- **Mở:** từ uy tín Lv.2 (cùng lúc mở chợ Hiên Nhà). Trên bảng Tổng kết ngày (cả khi hết ngày lẫn khi kết thúc sớm) có thêm nút **"Dậy 5:00 đi chợ đầu mối"** cạnh "Sang ngày mới".
- **Chuyến đi:** chọn nút thì sang ngày mới như thường, rồi mở bảng **Chợ đầu mối** (`src/screens/WholesalePanel.ts`). Mua nhiều lần được. Bấm "Về quán" thì đồng hồ chạy thêm **45 phút** (quán mở lúc 06:45), mỗi lần mặc cả thêm 10 phút. Đó là cái giá: mất khách buổi sớm.
- **Hàng ở chợ** (`GOODS` trong `src/core/Wholesale.ts`, giá tạp hoá để so):
  - Hạt Tây Nguyên rang đậm, gói 500 g, 98.000đ (tạp hoá 110.000đ). Hạng 1, để lâu được.
  - Hạt Cầu Đất thơm, gói 500 g, 130.000đ. Hạng 2, để lâu được.
  - Sữa tươi mới vắt, hộp 1 lít, 26.000đ (36.000đ). Dùng trong 2 ngày.
  - Tắc vườn mới hái, bịch 20 quả, 14.000đ (18.000đ). Dùng trong 2 ngày.
  - Cam sành mới hái, túi 12 trái, 34.000đ (42.000đ). Dùng trong 2 ngày.
  - Bánh mì lò sáng nay, túi 10 ổ, 32.000đ (40.000đ). Chỉ dùng trong ngày.
- **Mặc cả vừa phải:** tối đa 2 lần mỗi chuyến, mỗi món một lần. 65% được giảm 10%, không thành thì giá vẫn vậy (không bị phạt). Kết quả cố định theo ngày và món nên không "dò" bằng cách thử lại.
- **Hàng chợ là một lô nằm trong kho** (`wholesale.lots`: số lượng, hạng, ngày hết hạn). Pha ly thì trừ lô này trước (dùng hàng tươi trước hàng để lâu).
- **Nguyên liệu tốt thì ly ngon hơn:** ly pha khi lô đủ cho một ly thì lên hạng. Hạng 1: ly khá (2) thành ngon (3). Hạng 2 (Cầu Đất): ly dở (1) lên khá, ly khá lên ngon. Áp dụng cả khi pha theo đơn, pha lên khay, xe thứ hai và người phụ. Thông báo ly lên khay ghi "(nhờ nguyên liệu ngon)".
- **Hàng tươi quá hạn thì hỏng:** sang ngày mới, lô quá hạn bị bỏ khỏi kho và tờ báo buổi sáng ghi một dòng. Bảng Nguyên liệu hiện phần hàng chợ còn lại và hạn dùng.

## Thay đổi trong mã

- `src/core/Wholesale.ts` (mới): bảng hàng, mua, mặc cả, lô hàng, lên hạng, hỏng. Trạng thái lưu ở `state.wholesale` (save cũ không có thì coi như rỗng).
- `src/core/Business.ts`: `use(r, q)` (pha và trả chất lượng đã lên hạng), `finishBrew`/`consume` trừ hàng chợ; `lastQuality`.
- `src/app/Boot.ts`: gắn chợ, `goWholesale()`, hàng hỏng khi sang ngày mới; bốn chỗ pha ly dùng `use`/`finishBrew`.
- `src/screens/DaySummaryPanel.ts`, `StallPanels.ts` (bảng Nguyên liệu), `screens.css`.
- Cờ test `gpv.test.nowholesale` (mặc định tắt trong test cũ; test mới bật bằng `wholesale: true`).
- Bản dịch tiếng Anh cho mọi chuỗi mới (`tools/i18n/en_extra.txt`).

## Kiểm thử

- `tests/phase53.spec.ts` (2 bài): không có nút khi uy tín Lv.1; có nút ở Lv.2; sang ngày mới rồi mở chợ; mua đúng số lượng và tiền, ghi chi phí; mặc cả (thắng giảm đúng 10%, thua giữ giá, mỗi món một lần); về quán đồng hồ 06:55 (45 + 10 phút); kho hiện hàng chợ; ly lên hạng theo hạng 1 và 2, cả khi pha lên khay; hết lô thì không lên hạng; bánh mì hỏng sau 1 ngày, sữa sau 2 ngày; tắt tính năng thì không có nút và không lên hạng.
- Chạy lại các test cũ liên quan (`phase5`, `phase7`, `phase8`, `phase10`, `phase42`, `phase51`, `fix067`): đều qua.

## Ghi chú

- **Chưa chạy `npm run sim`.** Chợ là việc tuỳ chọn nên mô phỏng 90/120 ngày chưa tính nó. Ước tính tay: gói hạt Tây Nguyên rẻ hơn 12.000đ và có ~25 ly (20 g mỗi ly), nếu phần lớn ly khá thành ngon thì tip thêm 2.000–3.000đ mỗi ly. Đổi lại mất 45 phút đầu ngày. Nên mô phỏng khi tính cân bằng lần sau.
- Chưa đưa vào bản iOS: commit mã dùng `[skip ci]` để không build iOS khi bản 1.11 đang chờ duyệt. Lần đẩy mã tiếp theo (hoặc chạy tay workflow) sẽ build bản có phase 53.
- Tiếp theo: các phase để dành 54 (rang xay tại quán), 55 (dạy nghề).

README: đã cập nhật; chính sách riêng tư: không đổi
