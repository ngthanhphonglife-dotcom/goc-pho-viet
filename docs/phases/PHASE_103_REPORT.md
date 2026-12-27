# Phase 103 (0.106.0): vào trong UBND và ngân hàng, sửa căn nhà đang sửa sang

**Vào bên trong.** Chạm UBND hoặc ngân hàng trong giờ làm thì vào phòng thật: nền phòng, người trực, quầy là ba lớp (`src/screens/InsidePanel.ts`, dữ liệu ở `src/data/rooms.ts`). Chọn việc, xem lại đơn, nộp, đóng dấu. UBND làm đăng ký kinh doanh, giấy vỉa hè, hợp đồng điện, thuế; ngân hàng mở tài khoản, gửi, rút. Bấm "Ra phố" hoặc chạm cửa để ra. Hết giờ thì cửa đóng; trong phòng giờ game đứng yên. Bảng Cơ quan phường với các việc này chỉ còn xem tình trạng và nút "Đi tới đó". Ván cũ giữ nguyên giấy tờ, tiền gửi.

**Tranh.** Nguồn ở `tools/art/p103_src`, cắt bằng `tools/art/trong_nha/cat.py`. Nền phòng cắt bỏ mép phải (dấu của Gemini), tăng nét rồi thu về cao 1600.

**Căn nhà đang sửa sang** (chủ app khoanh đỏ): chân nhà thò xuống vỉa hè, giàn giáo nhỏ, lộ bảng "CHO THUÊ". Đã sửa:
- chân nhà Cho thuê, Nhà trọ, Quản lý thị trường ngang hàng nhà bên; Sửa xe Chú Tư nhích lên; bóng chân tường, dây đèn, vòng Noel, biển mới của Chú Tư dời theo;
- giàn giáo phủ hết mặt tiền, có mảng cửa cuốn che bảng "CHO THUÊ" (`tools/art/scaff_front.py`), đang sửa thì không treo đèn;
- giàn giáo Tạp hoá Cô Ba phủ đủ bề ngang; hai tranh giàn giáo sạch mảng trắng;
- tranh quán đã khai trương tăng nét 1,5 lần.

**Kiểm tra:** `phase103_inside` (mới), 17, 19, 23, 32, 36, 37, 50, 59, 86, 86_xmas, 88, 90, 98, 99, 102, `fix108_shop`, `ui_0105_1`, `ui_0105_2`, `devices0751b`, `audit_overflow`, `audit_scroll`, `audit_text` màn dọc; `phase103_inside`, 17, 36, `fix108_shop`, `audit_overflow`, `ui_0105_1`, `ui-layout` màn ngang. Xem ảnh chụp ở iPhone SE, 17 Pro Max dọc và ngang.

**Còn lại:** phase 104, 105 (đã đủ tranh).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.18, hướng dẫn chơi), ảnh phố chưa chụp lại.
