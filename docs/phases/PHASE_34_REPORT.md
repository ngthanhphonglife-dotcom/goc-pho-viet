# Phase 34 — Nhân vật có vai trò (bản web 0.34.0)

## Đã làm

**Năm người gắn với việc làm ăn của quán**, mỗi người có mức tin cậy 0–5 (bắt đầu ở 2). Mức tin cậy đổi theo cách người chơi cư xử và tác động lâu dài:

| Người | Vai trò | Tác động (mức 0 → 5) |
|---|---|---|
| Bà Tám | Chủ trọ | Tiền trọ +15% → −15% |
| Anh Khoa | Xe cà phê đầu phố (đối thủ) | Lượng khách −10% → +8% |
| Cô Hai | Mối hàng chợ đầu mối | Giá nhập +8% → −10% |
| Chị Hạnh | Quỹ tín dụng phường | Phí vay ×1,3 → ×0,7 |
| Anh Quân, chị Vy | Sếp cũ, đồng nghiệp cũ | Tiền tip −10% → +15% |

- 15 chuyện mới (`src/data/roleEvents.ts`): sửa cổng sân trọ, bà Tám tính lại tiền trọ, xe đầu phố khai trương, anh Khoa mượn đá rồi trả lại và giới thiệu khách, lời đồn cà phê loãng, cô Hai chào mối / giao trễ / xin ứng trước / trả ơn, Quỹ tín dụng ghé thăm, lớp quản lý tiền, đơn cho phòng họp, lời mời quay lại, sinh nhật phòng cũ.
- Tối Chủ Nhật: đóng đủ tiền trọ thì bà Tám tin hơn, thiếu thì kém tin; trả xong khoản vay đúng hẹn thì Quỹ tín dụng ghi nhận, trễ kỳ thì kém tin.
- Bảng **Người làm ăn với quán** (mở từ Sổ thu chi): chân dung, mức tin cậy, tác động đang áp dụng, mấy thay đổi gần đây.
- Hai chân dung mới: anh Khoa, cô Hai (vẽ vector bằng mã).
- Không có đút lót, doạ nạt hay nói xấu để được lợi; vay mượn có giấy tờ.

## Sửa theo góp ý 07/10 (cùng bản 0.34.0)

- **Đổi tên khu phố**: "Hoa Sữa" → **Hiên Nhà** (phố, đường, phường, chợ, công viên, lễ hội, xe buýt, biển hiệu, bản tiếng Anh). Loài hoa trong lời kể đổi thành hoa sứ. Mã khu vẫn là `hoasua` để ván đã lưu dùng tiếp.
- **Bỏ xe trái cây và Dì Chín**. Tắc và đào vẫn mua ở tạp hoá Cô Ba.
- **Bỏ đèn và người băng qua ở vạch trước quầy** (bên kia đường không có vỉa hè nên người sang đường đi khuất rất vô lý, xe đang ở vạch thì bị đi xuyên). Chỉ còn cụm đèn ở ngã ba.
- **Xe / người vi phạm không còn tự hiện ra**: xe đậu sai chạy từ đầu phố tới rồi tấp vào lề; người vi phạm đi bộ tới; xong việc thì đi khuất khỏi khung nhìn rồi cảnh mới được dọn.
- **Phố thoáng hơn**: xe còn 60%, người qua đường còn khoảng hai phần ba.

## Kiểm thử

- `tests/phase34.spec.ts` (3 bài) và `tests/street034.spec.ts` (2 bài) trên 5 cỡ màn hình; các bài cũ liên quan chạy lại trên iPhone 15.
- Bỏ `tests/fruit.spec.ts`.

## Còn tồn tại

- Chưa có ngã tư thứ hai và vỉa hè bên kia đường (phải vẽ lại nền phố).
- Xe từ đường nhánh nhập vào phố chính vẫn đổi hình tại miệng đường nhánh.
- Anh Khoa và cô Hai mới xuất hiện trong các chuyện, chưa đi lại trên phố.
- Mô tả trên App Store và bản 1.3 đang chờ duyệt vẫn ghi "Hoa Sữa".
- Mức tác động (±%) là số ước lượng, sẽ cân lại ở Phase 39.

README: đã cập nhật; chính sách riêng tư: không đổi.
