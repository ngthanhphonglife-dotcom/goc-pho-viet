# Bản 0.75.0: rà soát giao diện bảng trên điện thoại

Đo từng bảng ở 360×640, 390×844, 430×932, 412×915 và hai cỡ màn ngang (640×360, 844×390): không bảng nào tràn khỏi màn hình.

## Sửa
- **Quầy pha:** cỡ chữ theo `--s` có sàn 9px khi chơi dọc (sàn 11px làm lệch bố cục máy 360×640, test kéo muỗng hỏng), nhãn nhỏ nhất trước đó chỉ 5–8px. Nút tròn "?" và nút "Huỷ" rộng tối thiểu 40px (trước đó chỉ 12–38px, bị bóp thành hình thoi). 
- **Quầy pha, màn ngang:** không áp sàn chữ (làm bố cục tràn), "?" và "Huỷ" chuyển xuống góc dưới cột trái, không đè lên khay.
- Các bảng còn lại (Tổng kết ngày, Sự kiện, Thời tiết, Uy tín, Lên cấp, Hiệu năng, Album, Rang, Dạy nghề...) đạt: chữ ≥ 11px, nút ≥ 40px.

## Chưa làm
Màn ngang trên điện thoại vẫn nhỏ hơn dọc (cảnh pha thiết kế cho khung dọc). `npm run sim` chưa chạy lại. Không build iOS (`[skip ci]`).

README: đã cập nhật; chính sách riêng tư: không đổi
