# Phase 55: Dạy nghề (bản web 0.74.0)

Phase để dành cuối của Lộ trình 5. Bạn dạy lại người phụ và bà con trong phố: người phụ lên tay nhanh hơn, quán thêm uy tín. Không thu tiền thật của ai.

## Cách chơi
- **Mở:** từ uy tín Lv.3. Bảng Người phụ quán có thêm nút **"Dạy nghề"**, mở bảng Dạy nghề (`src/screens/MentorPanel.ts`).
- **Kèm người phụ** (`src/core/Mentor.ts`, `LESSONS`): chỉ kèm người đã nhận. Ba bài theo thứ tự: Pha phin (tay nghề 1), Máy pha và đánh sữa (cần tay nghề 2), Pha lạnh (cần tay nghề 3). Mỗi người một bài mỗi ngày, mỗi bài mất **40 phút** đồng hồ của bạn và cộng 8 kinh nghiệm. Mỗi bài đã học thêm **6% ly Tuyệt hảo** và bớt **5% thời gian pha** cho người đó (cả ở xe thứ hai). Sau 21:00 không kèm nữa.
- **Lớp pha cà phê cho người trong phố:** mỗi tuần một lớp (7 ngày), mất **90 phút** và **200 g hạt**, được **12 uy tín**, thêm 4 cho mỗi người phụ đang làm đã đạt tay nghề 3 trở lên. Không thu tiền.

## Thay đổi trong mã
- `src/core/Mentor.ts` (mới), `src/screens/MentorPanel.ts` (mới).
- `src/core/Staff.ts`: hai hook `lessonGood`, `lessonFast` dùng trong `roll` và `brewTime`.
- `src/core/GameState.ts`: `mentor` (bài đã học, ngày kèm, ngày mở lớp). Save cũ không có thì coi như rỗng.
- `src/app/Boot.ts` (`teachStaff`, `holdMentorClass`), `src/screens/StaffPanel.ts` (nút), `src/screens/screens.css`, `tools/i18n/en_extra.txt`, `tests/helpers.ts` (cờ `gpv.test.nomentor`).

## Test
`tests/phase55.spec.ts`: không có nút ở Lv.2, có ở Lv.3, kèm bài 1 (40 phút, +8 kinh nghiệm, nhanh hơn), giới hạn một bài mỗi ngày, bài 2 cần tay nghề 2, bài 3 cần tay nghề 3, hết bài, muộn thì không kèm / không mở lớp, mở lớp (uy tín, hạt, 90 phút), mỗi tuần một lần, thiếu hạt thì không mở; tắt đi thì không có nút. `phase41`, `phase42` vẫn đạt.

## Chưa làm
`npm run sim` chưa chạy lại; "What's new" chưa đổi (bản 1.12 đang chờ duyệt không có phase 54–55, thêm khi phát hành bản sau).

README: đã cập nhật; chính sách riêng tư: không đổi
