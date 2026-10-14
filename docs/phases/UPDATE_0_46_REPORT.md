# Bản 0.46.0: Quầy pha toàn màn hình

Người chơi chưa ưng quầy pha 0.45 ("Vẫn chưa đúng ý tôi") và chọn ba điểm cần đổi: **hình quầy**, **có khách trước quầy**, **thao tác thật hơn**, theo kiểu Good Coffee, Great Coffee. Gợi ý từng bước vẫn giữ.

## Đã làm

- **Cả màn hình là quầy** (`src/screens/StallPanels.ts`, `src/screens/screens.css`), nhìn từ trên xuống:
  - Phía trước là khách (chân dung, tên, lời gọi món "Cho mình một ly … nha!") và thẻ công thức 4 bước. Khi pha sẵn thì chỗ khách là khay pha sẵn.
  - Mặt quầy gỗ có:
    - Hàng hũ, hộp: cà phê bột, đường, sữa đặc, sữa tươi, bình trà, tắc, đào ngâm.
    - Chồng ly và giá phin.
    - Thảm pha cao su với ly và **vạch đo** bên cạnh.
    - Bình lắc (thấy mức bên trong), ấm nước trên bếp có lửa.
    - Xô đá, muỗng khuấy, **thùng đổ ly làm lại**.
- **Thao tác như thật**:
  - **Giữ tay để rót**: kéo ấm / hộp sữa / bình trà tới phin, ly hoặc bình lắc. Dừng trên đó thì đồ nghiêng và có dòng chảy, mức dâng dần; buông tay khi tới vạch xanh. Rót lệch quá 20% bị trừ, lệch quá nửa thì hỏng ly. Rót tràn phin hay tràn ly cũng bị trừ.
  - **Múc từng muỗng / từng quả**: mỗi lần kéo thả là một muỗng cà phê, đường, một muỗng đá, một quả tắc, một miếng đào.
  - **Khuấy**: kéo muỗng vào ly rồi xoay tròn. Mỗi vòng đếm một lần; khuấy xong ly đổi về một màu (cà phê sữa thành màu nâu sữa).
  - **Lắc**: giữ bình lắc, kéo lên xuống. Kéo bình tới ly và giữ tay để rót ra; rót hết mới tính xong.
  - **Phin**: cà phê nhỏ giọt dần xuống ly; chờ hết rồi kéo phin về giá. Nhấc sớm thì nhạt.
  - **Giao món**: kéo ly lên chỗ khách. Ly bay lên tay khách, khách nói cảm nhận ("Ngon quá! Cảm ơn nha!" / "Cũng được" / "Hơi lạ miệng ta…").
- Chạm vào món đếm được vẫn tự cho vào chỗ hợp lý. Chạm vào đồ rót, muỗng, bình lắc thì game chỉ cách làm, không tự rót.
- Đứng lâu trên chỗ không dùng được, hoặc thả sai chỗ, thì có lời nhắc (ví dụ "Phin chưa có cà phê.").
- Công thức có thêm lượng cần rót cho từng bước rót (`amt` trong `src/data/items.ts`).
- Máy pha nâng cấp làm phin nhỏ giọt nhanh hơn và vạch rót rộng hơn.
- Hướng dẫn ngày đầu đổi lời theo quầy mới; có bản tiếng Anh cho chữ mới.
- Hiển thị đúng trên iPhone dọc, iPad và khi xoay ngang.

## Kiểm thử

- Test mới `tests/brew046.spec.ts`:
  - Pha cà phê sữa cho khách bằng chuột thật (giữ tay rót sữa đặc tới vạch, múc 2 muỗng, giữ tay rót nước sôi, nhấc phin, xoay muỗng 3 vòng, thêm đá, đưa ly cho khách) ra Tuyệt hảo.
  - Trà tắc lắc bằng tay kéo lên xuống ra Tuyệt hảo; rót trà quá nhiều ra Tạm được.
  - Đổ ly vào thùng thì làm lại từ đầu; nhấc phin sớm ra Ngon.
- Bỏ `brew045.spec.ts`. Chạy lại brew046, phase7, 8, 9, 11, 12, 21, 23, 25, 26.
- Ảnh: `docs/screens/quay_pha_046_*.png`, `docs/screens/quay_pha_046_xong_*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi
