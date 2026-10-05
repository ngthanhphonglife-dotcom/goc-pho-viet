# Phase 24 — Kinh tế & Cân bằng

Yêu cầu (ROADMAP, tham chiếu 3.19): bảng giá vốn / giá bán, chi phí nâng cấp, mô phỏng 30 / 90 ngày, chống lỗi tiền vô hạn.

Việc cần làm:
1. Một nơi duy nhất chứa các con số kinh tế (`src/data/economy.ts`); giá vốn tính thẳng từ công thức + giá gói.
2. Công cụ mô phỏng không cần mở game (`src/sim/economy.ts`, `npm run sim`) cho 3 kiểu chơi, 30 và 90 ngày.
3. Cân bằng lại giá nguyên liệu, nâng cấp, trang trí; chặn trần các ưu đãi khách cộng dồn; nhịp lên uy tín.
4. Chống lỗi tiền: số hỏng, giỏ hàng lạ, thưởng nhận lại, file lưu bị sửa số.
5. Trà đào có nguyên liệu riêng (Đào ngâm). Giữ giá bán theo bảng phấn trên quầy.
6. Kiểm thử trên 5 màn hình; chạy lại các bài cũ có liên quan đến tiền.
