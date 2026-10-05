# Phase 27 — Hiệu năng & Phát hành

Yêu cầu (ROADMAP, tham chiếu 3.17, 3.16 §11): 60 FPS trên máy phổ thông, mức đồ hoạ, kiểm tra tải nặng, đóng gói iOS/Android (Capacitor).
Kèm theo: khắc phục các tồn tại của Phase 26.

Hiện trạng trước phase: phần đóng gói đã có sẵn ở nhánh `app-capacitor`, mỗi lần đẩy lên `main` workflow "Auto iOS TestFlight" tự gộp, build và gửi lên TestFlight (xem runbook trong Project). Phase này không đụng vào nhánh app.

Việc cần làm:
1. Bộ đo khung hình trong game (`src/core/Perf.ts`), ô số khung hình bật/tắt được.
2. Tự hạ chất lượng hình khi giật; người chơi tự chọn mức thì tắt tự động.
3. Nút "Đo hiệu năng máy này" trong Cài đặt: đo 5 giây, hiện kết quả và lời khuyên, áp dụng bằng một nút.
4. Bài thử tải nặng: phố đông nhất, mưa to, hiệu ứng dày, chạy lâu; kiểm tra giới hạn số lượng và rò bộ nhớ.
5. Tồn tại Phase 26: lá rơi ở các khu mới, hiệu ứng mưa (vòng nước, nhỏ giọt mái che, xe bắn nước), mẹo cho Lịch mùa và Nhật ký.
6. Danh sách kiểm tra trước khi phát hành.
