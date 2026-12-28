# Phase 106 (0.108.0): sắp lại vỉa hè hai bên đường

Người dùng quay màn hình (28/12, 17:55): chậu cây, bằng lăng, ghế, biển, thùng rác, trạm buýt và xe trên vỉa hè đặt lộn xộn, cả bên kia đường.

**Quy tắc mới, ba dải như vỉa hè thật** (`tools/art/street_layout107.py`, chạy sau `street_layout103.py`):

- **Sát tường:** chậu cây ở khe giữa hai nhà, ghế có mèo dưới bóng bằng lăng, ghế chờ buýt giữa ngân hàng và mặt bằng, xe đỏ của khách trọ. Không món nào đứng trước cửa. Bỏ một chậu cây chắn cửa ngân hàng (ngân hàng đã có hai chậu vẽ sẵn).
- **Giữa:** để trống cho người đi, chỉ có xe cà phê.
- **Sát mép đường:** biển tên đường ở đầu phố; một dãy xe đậu (xe ôm chú Bảy, xe xanh, xe đạp); thùng rác, biển trạm buýt, biển Bờ sông. Biển Bờ sông nối cột cao hơn để không che mặt người đi.
- **Bên này đường:** trước mỗi vạch qua đường để trống, hai chậu cây đánh dấu hai bên; bằng lăng, ghế, xe bánh, xe hoa, ki-ốt cùng một hàng, không đè nhau; hàng chậu ngoài cùng cách đều.
- Ki-ốt "Phố Mới Coffee" trước chắn một phần ba vạch qua đường, nay đứng bên phải vạch.
- Bờ sông: ghế ngắm hoàng hôn dời ra giữa hai cột đèn (trước đè gốc cây).
- Chỗ đứng để vào nhà trọ, nhà văn hoá, nha khoa, ngân hàng nay đúng trước cửa thật.

**Kiểm tra:** `tests/phase108_sidewalk.spec.ts` giữ các quy tắc trên (lối đi trống, không chắn cửa, không đè nhau, đầu vạch trống, chỗ chạm tới được), dọc và ngang. Chạy lại 31 bài cũ về phố, khách, xe, khu mới, hội chợ, quán đối diện: đạt.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa có số bản App Store cho thay đổi này).
