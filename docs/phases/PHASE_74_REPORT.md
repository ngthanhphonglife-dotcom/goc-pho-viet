# Phase 74: Chi nhánh, quán thứ hai ở khu khác (0.87.0)

Hệ thống xe cà phê thứ hai (Phase 42: người trông, bán tự động, sổ riêng, phí giữ xe) đã có sẵn, nên chi nhánh được làm thành **bước nâng cấp của xe hai** thay vì viết một hệ thống mới. Như vậy tiền, kho nguyên liệu, người phụ, ca làm đều dùng chung, không có hai bản logic.

## Luật chơi
- Điều kiện nâng lên chi nhánh: đã có xe thứ hai; đã khai trương quán có mặt bằng (Phase 50); uy tín Lv.4; xe hai đang đặt ở **công viên hoặc bờ sông**; đủ **6.000.000đ**.
- Khi là chi nhánh: khách ghé tăng từ hệ số 0,7 lên 1,3 (theo khu và giờ như cũ); người trông pha được gấp đôi số ly mỗi phút; thuê chỗ, điện nước **160.000đ** mỗi ngày có bán (xe thường 40.000đ). Chi nhánh chỉ dời được giữa công viên và bờ sông.
- Người trông chi nhánh chọn trong bảng như xe hai (Mai, Tú, Ngân, Hạnh, Khang); đổi ca ở bảng Người phụ.
- Bảng **Doanh thu chuỗi** (trong bảng Xe thứ hai / Chi nhánh): quán chính hôm nay, chi nhánh hôm nay, cả chuỗi; dòng 7 ngày gần nhất (quán chính, lãi chi nhánh sau thuê chỗ).

## Mã
- `src/core/Cart2.ts`: `BRANCH`, `Cart2State.branch`, `branchBlocked`, `upgradeBranch()`, `upkeep`, `cafeOpen` (Boot gắn `dream.open`), hệ số khách theo `branch`, `zoneBlocked` chặn khu không hợp.
- `src/core/DayStats.ts`: phí cuối ngày theo `branch`.
- `src/app/Boot.ts`: `upgradeBranch()`, năng suất gấp đôi trong `cart2Minute`.
- `src/screens/Cart2Panel.ts`: thẻ "Nâng thành chi nhánh", mục "Doanh thu chuỗi", nhãn chi nhánh.
- `src/i18n/en.ts`: bản tiếng Anh các câu mới.
- `src/world/IsoStreet.ts`: xe rung theo tốc độ (xe là một ảnh liền khối nên không có bánh quay).

## Chưa có
- Hình riêng cho chi nhánh trên phố: vẫn hiện xe hai và người trông như cũ (cần ảnh AI quán nhỏ để thay).
- Chi nhánh chưa có ngày khai trương riêng, khách đặc biệt hay sự kiện riêng.

## Test
`tests/phase74.spec.ts`: điều kiện từng bước (chưa có xe, chưa khai trương, sai khu), nâng cấp qua bảng, trừ 6.000.000đ, phí 160.000đ, hệ số khách cao hơn, bán nhiều hơn cùng giờ, không dời ra khu khác, sổ chuỗi. `tests/phase42.spec.ts` vẫn đạt.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
