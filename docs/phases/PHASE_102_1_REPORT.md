# 0.105.1: rà soát chữ lệch trong mọi bảng (27/12)

Chủ app chụp bảng Quầy hàng: tên bảng nằm thấp, chân chữ bị cắt.

- **Nguyên nhân:** phần dải đỏ của `ribbon.png` chỉ cao 78% ảnh (dưới là đuôi nơ), tâm ở 39,4%, còn chữ và nút đóng canh ở 50%; dòng chữ quá hẹp nên cắt chân chữ y, g, q.
- **Sửa mọi bảng:** tên bảng và nút đóng nằm giữa dải, tên dài tự thu cho vừa một dòng. Chữ trong nút tự vừa khung (`fitButtons` trong `screens.ts`): thu tới 22% cho một dòng, dài nữa thì xuống hàng gọn.
- **Từng bảng:** Quầy hàng (giá thẳng hàng), Quán đối diện, Rang cà phê, Cơ quan phường, Người phụ, Dịch vụ quán, Lịch mùa, Tuyến truyện, Trang trí màn ngang.
- **Màn chính:** nút bên phải bỏ viền trong (`tools/art/btn_side_clean.py`), chữ không đè viền; "Ngày", thời tiết, tiền, uy tín, số nhiệm vụ, thanh dưới không chạm mép.
- **Kiểm tra:** soi 36 bảng ở iPhone 17 Pro Max dọc, iPhone SE, màn ngang; `tests/ui_0105_1_titles.spec.ts` và 55 bài liên quan đạt.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi chữ.
