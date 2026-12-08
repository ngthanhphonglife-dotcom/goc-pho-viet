# Phase 79: Nhân vật có tên trên phố nhìn chéo (0.91.0, Phase 76 bước 3 một phần)

Sáu bảng nhân vật anh vẽ (đi từ trước 6 khung, từ sau 6 khung) đã được cắt và đưa vào phố nhìn chéo.

## Nhân vật và lộ trình
- **Chú Tư**: loanh quanh trước tiệm sửa xe, đứng lâu rồi đổi chỗ.
- **Cô Ba**: trước tạp hoá, xách giỏ đi qua đi lại vài bước.
- **Bác sĩ**: trước trạm y tế.
- **Công an phường**: tuần tra vỉa hè từ trụ sở công an về phía quán và ngược lại, dừng ở mỗi điểm vài giây.
- **Quản lý thị trường**: tuần vỉa hè từ nhà số 1 xuống cuối phố, cầm bìa kẹp giấy.
- **Cảnh sát giao thông**: đứng ở mép đường cạnh vạch qua đường, thỉnh thoảng đổi chỗ.
Mỗi người đứng yên ở điểm dừng (khung đứng chờ có vẫy tay / nói), rồi đi tiếp bằng khung đi, quay mặt theo hướng đi (trước / sau, trái / phải).

## Mã
- `tools/art/street_pack.py`: thêm 6 mã vào danh sách bảng người; `public/art/street/c_<id>_walkF/B0..5.png` và `street.json` (tổng 230 ảnh, khoảng 19,5 MB).
- `src/world/StreetMap.ts`: `NPC_ROUTES` (điểm dừng, tốc độ, giây đứng), `NPC_SETS`; `streetAssets` nạp thêm ảnh.
- `src/world/IsoStreet.ts`: `updateNpcs()` đi theo lộ trình; dùng chung `StaffAI` với người đi đường; ẩn / hiện theo cảnh phố; `npcState` cho test.
- `tests/phase79.spec.ts`: đủ 6 nhân vật, hiện đúng cảnh, công an / QLTT thực sự đi, không ai rời vỉa hè / sân trước nhà. Phase 75, 76, 77, 78 vẫn đạt.

## Còn lại của bước 3
- Xe công an, xe CSGT, xe ôm có khách, xe cứu thương (bảng H) và mặt tiền AI (bảng I): chờ hình.
- Quầy đối thủ, xe trái cây, người đi đường của phố 2D cũ chưa có hình trong phố mới; xe cà phê vẫn cố định ở sân hiên.
- Nhân vật chưa tránh chủ quán / chưa có hội thoại riêng (chạm vào vẫn đi qua điểm tương tác của tiệm như 0.86.1).
- Chưa đo bộ nhớ / độ mượt trên iPhone thật.

## Sửa lỗi 0.91.1: Về Menu rồi chơi ván mới thì màn hình trống
Anh quay video: đang chơi, vào Cài đặt → Về Menu → ván mới; sau phần mở đầu chỉ còn nền xanh nhạt, không có phố.
- **Nguyên nhân 1:** khi rời phố nhìn chéo, quán huỷ mọi vật trong lớp cảnh, kể cả hai nét vẽ tủ bánh và bếp gas trên quầy (`pastryG`, `kitchenG`) vốn được tạo một lần. Lần nạp phố thứ hai vẽ lại vào vật đã huỷ → lỗi giữa chừng → game rút về phố 2D.
- **Nguyên nhân 2:** khi lỗi giữa chừng, dải texture của quán vẫn là dải cũ, nên lúc dọn đã huỷ nhầm texture của phố 2D → phố 2D cũng trống, chỉ còn nền.
- Sửa: tạo lại hai nét vẽ mỗi lần dựng quán (`Interior.buildScene`); luôn ghi đúng dải texture kể cả khi lỗi, và xoá dải sau khi dọn (`World.buildInterior`, `releaseInterior`).
- Test mới trong `tests/phase79.spec.ts`: ván mới → Về Menu → ván mới, ba vòng, lần nào cũng ra phố nhìn chéo đủ 6 nhân vật, không có cảnh báo "Không nạp được phố".

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
