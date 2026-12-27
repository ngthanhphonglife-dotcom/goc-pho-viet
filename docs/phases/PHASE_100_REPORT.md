# Phase 100 (0.103.0): người phụ đứng quầy, quán đón Tết

Làm sáng 27/12 trong lúc 1.17 chờ duyệt, dành cho bản **1.18**. Chưa build iOS: đẩy với `[skip ci]` để build 1264 (0.102.1) vẫn là bản mới nhất cho 1.17.

## Người phụ trong quán
- Ai trong ca thì vào đứng quầy (tối đa hai người, như ngoài xe). Mỗi người nhận một mâm chủ chưa chọn, khách sốt ruột nhất trước; làm từng bước rồi đưa khách.
- Mâm chủ đang làm thì để yên. Chủ ngưng tay 5 giây (`COUNTER.idle`) thì họ làm giúp cả mâm đó.
- Ly ngon theo tay nghề, được cộng kinh nghiệm. Hết ca thì mâm đang dở trả lại cho chủ. Rảnh thì vẫn nhận đơn giao, đi chợ giùm.
- Người phụ trong quán làm chậm hơn ngoài xe 1,9 lần (`COUNTER.crewSlow`). Mô phỏng một ngày, uy tín 186, chưa trừ nguyên liệu và công: chủ làm cùng một người 66 ly, 1,95 triệu; một người phụ, chủ để yên 55 ly, 1,47 triệu; hai người phụ, chủ để yên 68 ly, 1,84 triệu.
- Màn hình: thẻ tên góc trái (đang rảnh / đang làm món gì), chân dung nhỏ ở góc mâm.

## Ngày lễ
- Trong quán (`FEST` trong `CounterPanel.ts`): Tết có dây lồng đèn, cành đào, câu đối; Noel có dây đèn, vòng thông; Trung thu có lồng đèn, đèn ông sao; lễ hội có dây cờ.
- Tết theo ngày thật (`src/core/TetReal.ts`): 23 tháng Chạp tới mùng 7, bảng ngày mùng 1 cho 2027 đến 2036 theo lịch Việt Nam. Năm 2027: 30/01 đến 12/02. Lì xì 100.000đ một lần mỗi năm.
- Ngoài phố: Tết, Trung thu, lễ hội treo trên mặt nhà như Noel, bỏ cột trên vỉa hè. Tranh cắt bằng `python3 tools/art/tet_pack.py` từ tranh cũ (dời về `tools/art/noel/`), không cần vẽ thêm.

## Ảnh App Store
Thêm `02_trong_quan.png` (chụp từ bản 0.102.1), bỏ ảnh tuyến truyện, đánh số lại. Lên cửa hàng khi 1.17 được rút hoặc khi mở 1.18.

## Kiểm tra
`tests/phase100_tet_crew.spec.ts` (3 bài). Đã chạy lại phase 20, 41, 42, 55, 63, 64, 86, 90, 98, 99 (dọc; 90, 98, 99, 100 cả ngang): đạt. Sửa `phase42` để chờ một nhịp, `phase90` theo cách treo mới.

Build iOS sáng 27/12 với số 1.18 theo ý chủ app (1.17 vẫn chờ duyệt với build 1262).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật.
