# Phase 63 (0.76.0): Điểm danh, nhiệm vụ sự kiện / mùa, người phụ rảnh tay

Yêu cầu (06/12/2026): thêm điểm danh hằng ngày; thêm nhiệm vụ sự kiện theo mùa và ngày lễ; người phụ bán khi đã thuê thì pha chế giúp luôn để người chơi có thời gian làm nhiệm vụ khác.

## Điểm danh hằng ngày (`src/core/CheckIn.ts`)

- Theo **ngày thật** của máy (giờ địa phương), vòng 7 ngày: 30.000đ, nguyên liệu (cà phê hạt + sữa đặc), +2 uy tín, 50.000đ, nguyên liệu (sữa tươi, đá, ly), +3 uy tín và 20.000đ, ngày 7: 120.000đ và +5 uy tín.
- Bỏ lỡ **một** ngày vẫn giữ chuỗi; bỏ lỡ hai ngày trở lên thì quay về ngày 1. Đồng hồ máy bị lùi không cho nhận lại. Hết vòng 7 ngày thì vòng sau lại từ ngày 1 (chuỗi liên tiếp và chuỗi dài nhất vẫn được đếm).
- Dải 7 ô nằm đầu Sổ nhiệm vụ (`QuestLogPanel`), nút "Điểm danh"; chấm đỏ trên nút Nhiệm vụ (HUD) khi chưa điểm danh hoặc có thưởng chưa nhận; nhắc một lần bằng dòng chữ khi vào game. **Không** thông báo đẩy, không mạng, không tài khoản nên chính sách riêng tư không đổi.
- Lưu `checkin` trong ván lưu (`last`, `streak`, `total`, `best`, `run`).

## Nhiệm vụ sự kiện và theo mùa (`src/core/EventQuests.ts`)

- Mỗi sự kiện (Lễ hội Hiên Nhà 2 ngày, Trung Thu 1 ngày, Tết 3 ngày) có 3 nhiệm vụ; mỗi mùa (7 ngày) có 2 nhiệm vụ, trong đó một việc là bán món riêng của mùa. Mục tiêu tăng theo cấp uy tín lúc mở; thưởng tiền và uy tín lớn hơn việc hằng ngày.
- Dùng chung khoá đếm với việc hằng ngày (`sell-any`, `happy`, `revenue`, `sell:<món>`) và thêm `sell-evening` (bán từ 17:00). Hết sự kiện / mùa thì bộ nhiệm vụ bị bỏ (chưa nhận thì mất); năm sau mở bộ mới.
- Hiện trong Sổ nhiệm vụ dưới dải điểm danh ("Sự kiện: …", "Theo mùa: …", còn bao nhiêu ngày). Khi test tắt mùa (`gpv.test.noseason`) thì không có nhiệm vụ này.
- Lưu `eventq` trong ván lưu.

## Người phụ rảnh tay (`Staff.ts`, `Boot.staffTick`)

Người phụ vào ca vốn đã tự pha món khách đang chờ và giao ly. Thêm:
- **Tay nghề 2**: rảnh thì tự pha sẵn món **bán chạy nhất hôm nay** lên khay (mục tiêu 2 ly ở tay nghề 2, tối đa 4 ly ở tay nghề 4), mỗi món tối đa 2 ly, chỉ khi còn nguyên liệu cho ít nhất 3 ly (chừa phần cho chủ) và đúng buổi của món.
- **Tay nghề 4**: nhớ món "như mọi khi" của khách quen, tự đoán đúng, pha và giao, chủ khỏi phải đoán (vẫn tính khách quen thân thêm).
- Bảng Người phụ quán ghi rõ các mốc này; lên tay nghề 2 / 4 có thông báo riêng.

## Kiểm thử

- `tests/phase63.spec.ts` (mới, 3 bài): điểm danh (chuỗi, giữ chuỗi khi bỏ một ngày, về ngày 1 khi bỏ hai ngày, vòng 7 ngày, đồng hồ lùi, quà tiền / nguyên liệu / uy tín, giao diện); nhiệm vụ sự kiện (Lễ hội, nhiệm vụ mùa, đếm khi bán thật, nhận thưởng một lần, hết sự kiện thì mất, mục tiêu theo cấp); người phụ pha sẵn và nhớ món quen.
- `tests/helpers.ts`: mặc định tắt nhắc điểm danh và chấm đỏ cho các test cũ (`gpv.test.nocheckin`, bật bằng `checkin: true`).
- Qua: `phase11`, `phase20`, `phase23` (English), `phase41`, `phase55`, `phase63` trên iPhone 15. Bản tiếng Anh có đủ chuỗi mới (`tools/i18n/en_extra.txt`).

## Ghi chú

- Chưa nằm trong bản App Store nào (1.13 = web 0.75.1 đang chờ Apple duyệt; phase này dự kiến vào 1.14). Trang Hướng dẫn chơi trên web đã ghi "từ bản 1.14"; `docs/store/whats-new.json` khoá `default` đã đổi sang nội dung phase này.
- Việc có thể làm tiếp: thêm ngày lễ mới (Quốc khánh, 30/4, Noel…) cần art và lịch riêng; hiện chỉ có ba sự kiện sẵn trong năm 28 ngày.

README: đã cập nhật; chính sách riêng tư: không đổi (điểm danh dùng ngày của máy, không mạng, không thông báo đẩy); trang web giới thiệu: đã cập nhật (trang Hướng dẫn chơi)
