# 0.105.3: trả lại phần nhà bị cắt xén (27/12)

Chủ app gửi bảng nhà gốc để đối chiếu. Bảng trùng nguồn đang dùng, nhưng khi tách nhà đã cắt mất một số phần:

- **Nặng:** Sửa xe Chú Tư (chân nhà, bánh xe, máy bơm hơi, mép phải mái), Công an (cạnh phải, cục lạnh), Quản lý thị trường và nhà Cho thuê (đoạn chân nhà).
- **Nhẹ:** Chợ, Tạp hoá, Trạm y tế, Nha khoa; bốn nhà lớp sau (cờ, biển, tôn, chậu cây).

**Sửa:** `tools/art/uncrop.py` nối lại phần thiếu từ bảng gốc, giữ biển hiệu và màu đã chỉnh; tăng nét lại 6 căn. Đặt lại vị trí trong `layers.json` cho chân nhà chạm vỉa hè; Chú Tư và Công an thu nhỏ để đứng vừa giữa hai nhà bên.

**Lưu ý:** đừng chạy lại `street2d_pack.py` cho bảng A, khung cắt cũ trong đó còn sai.

**Kiểm tra:** đối chiếu 22 nhà với bốn bảng gốc; ảnh chụp cả con phố; phase19, 34, 86, 88, 89, 99, 102 và `ui_0105_2_sharp` màn dọc.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi chữ, ảnh phố chưa chụp lại.
