# Phase 54: Rang xay tại quán (bản web 0.73.0)

Phase để dành của Lộ trình 5, làm sau phase 53. Người chơi tự rang hạt tại quán: rẻ hơn hạt rang sẵn, rang đẹp thì ly pha ngon hơn, đổi lại quán mở cửa muộn hơn.

## Cách chơi
- **Mở:** từ uy tín Lv.3. Bảng Tổng kết ngày có thêm nút **"Dậy sớm rang cà phê"** (cạnh "Dậy 5:00 đi chợ đầu mối" nếu có).
- **Bảng Rang cà phê** (`src/screens/RoastPanel.ts`): chọn **Rang vừa** (thơm, chua nhẹ) hoặc **Rang đậm** (đậm, đắng, thơm khói), bấm "Cho mẻ vào máy". Kim chạy trên thang màu hạt trong 7 giây, bấm **"Ra lò"** đúng lúc.
- **Chấm** (`src/core/Roast.ts`, `ZONES`): vùng xanh đậm = hoàn hảo; vùng nhạt quanh nó = khá; ra sớm = hạt sống; ra muộn (quá vạch cháy) = cháy. Rang đậm có vùng đẹp hẹp và gần vạch cháy hơn.
- **Giá và thời gian:** mỗi mẻ hạt xanh 62.000đ (hạt rang sẵn ở tạp hoá 110.000đ), ra 500 g. Mỗi mẻ mất 25 phút đầu ngày, tối đa 3 mẻ (quán mở muộn nhất 07:15). Tiền hạt tính vào chi phí ngày.
- **Hạt rang đẹp là một lô trong kho**, cùng cơ chế với hàng chợ đầu mối: hoàn hảo là hạng 2 (ly dở thành khá, ly khá thành ngon), khá là hạng 1 (ly khá thành ngon). Hạt sống hoặc cháy vẫn vào kho nhưng chỉ là hạt thường. Bảng Nguyên liệu ghi "Tự rang".
- Chợ đầu mối và rang xay dùng chung một lô hạt: hạng cao hơn thắng. Hạt tự rang lên hạng kể cả khi tắt chợ đầu mối.

## Thay đổi trong mã
- `src/core/Roast.ts` (mới), `src/screens/RoastPanel.ts` (mới).
- `src/core/Wholesale.ts`: `mergeLot` dùng chung, `Lot.src`, `lift` tính cả hạt tự rang.
- `src/core/GameState.ts`: `roast` (số mẻ, số mẻ hoàn hảo, kiểu rang). Save cũ không có thì coi như rỗng.
- `src/app/Boot.ts` (`goRoast`), `src/screens/DaySummaryPanel.ts` (nút), `src/screens/StallPanels.ts` (nhãn kho), `src/screens/screens.css`, `tools/i18n/en_extra.txt`, `tests/helpers.ts` (cờ `gpv.test.noroast`).

## Test
`tests/phase54.spec.ts`: chấm vùng (cả hai kiểu rang), chưa có nút ở Lv.2, có nút ở Lv.3, mua và rang ba mẻ (hoàn hảo, khá, sống), tiền và kho đúng, hết mẻ thì khoá nút, về quán mất 75 phút, ly lên hạng, nhãn "Tự rang"; tắt đi thì không có nút. `phase53` vẫn đạt.

## Chưa làm
Phối gu riêng cho quán (trộn hai loại hạt); `npm run sim` chưa chạy lại cho phase này. "What's new" chưa đổi: bản 1.12 đang chờ duyệt không có phase này, nội dung cho bản sau thêm khi phát hành.

README: đã cập nhật; chính sách riêng tư: không đổi
