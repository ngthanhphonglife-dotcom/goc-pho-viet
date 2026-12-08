# Phase 83 (0.96.0): đường rộng, xe có bụi và khói, tài xế

## Vấn đề anh nêu
Đường quá hẹp, xe trông như tấm hình trượt trên mặt đường, không có bánh lăn hay khói bụi, xe lướt sát quầy / người đi, trong xe không có tài xế.

## Đã làm
- **Đường rộng 5 ô** (trước 3 ô, `ROAD.x1 = 15 + EAST`, `EAST = 2` trong `StreetMap.ts`). Mọi thứ phía công viên, sông, bờ xa, quán đối diện (Phố Mới Coffee), điểm tương tác phía đông dời sang phải 2 ô. Làn xuống ở gx 13,25, làn lên ở gx 15,75, vạch giữa ở gx 14; vỉa hè hai bên giữ nguyên. Hai làn cách nhau 2,5 ô nên xe buýt không còn che hàng khách xếp ở vỉa hè.
- **Bụi và khói** (vẽ bằng code, không thêm ảnh): mỗi xe có lớp bụi dưới xe (tung sau bánh, nhiều theo tốc độ) và lớp khói trên xe (ống xả; xe buýt khói đậm và to hơn; tăng ga thì khói nhiều gấp ~2,6; xe đạp không khói).
- **Nhường người:** nhân vật có tên đứng sát lòng đường (ví dụ CSGT ở chốt) cũng được xe nhường, như người qua đường và chủ quán.
- **Tài xế:** taxi, xe buýt, xe cứu thương có người ngồi lái. Tạm vẽ bằng code (đầu, vai, nón) đặt đúng kính lái từng hướng. Phong cách chưa khớp ảnh AI, nên bản đẹp chờ ảnh vẽ lại (prompt K1 trong `docs/art/PHASE_83_PROMPTS.md`).

## Chưa làm được bằng code
Bánh xe lăn thật: bánh nằm trong ảnh xe, code không xoay riêng được. Cần ảnh nhiều khung (prompt K2, tuỳ chọn). Hiện xe có nhún theo tốc độ + bụi + khói.

## Kiểm tra
phase73, phase75, phase81, phase82 đạt (12/12, một thiết bị). Test cập nhật toạ độ bờ sông (+2) và quán đối diện.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
