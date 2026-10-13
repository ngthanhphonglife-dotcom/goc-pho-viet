# Phase 40 — Âm thanh cho truyện (bản web 0.43.0)

Mở đầu lộ trình 3 (`docs/phases/ROADMAP_3.md`). Mọi âm thanh tổng hợp trực tiếp bằng Web Audio, không dùng file âm thanh hay bài hát có sẵn.

## Đã làm

- **Tiếng hát của Lan** (`src/core/Singer.ts`): khi Lan đứng hát trên sân khấu nhỏ (kết "Đêm nhạc góc phố", 19:00–21:00), phát một bài hát ngũ cung tự soạn (hai câu, 92 nhịp mỗi phút): giọng "la la" từ hai dao động lệch nhẹ, rung giọng 5,4 lần mỗi giây, trượt nhẹ vào nốt, lọc dải cho ra âm "a"; đàn gảy rải hợp âm mỗi hai phách.
- **To nhỏ theo khoảng cách:** đứng ngay sân khấu nghe rõ nhất, kéo khung nhìn ra xa hơn khoảng 1.100 đơn vị thì im; âm lượng theo Cài đặt › Âm nhạc.
- **Nhạc nền nhỏ lại** còn khoảng một phần ba khi đang nghe hát.
- **Vỗ tay** (tiếng mới "clap": hơn hai chục tiếng vỗ ngắn chồng nhau) sau mỗi bài khi khung nhìn đang gần sân khấu.

## Kiểm thử

- `tests/story042.spec.ts`: khung nhìn ở sân khấu thì tiếng hát to nhất và nhạc nền nhỏ lại; hát xong một bài thì có tiếng vỗ tay; kéo khung nhìn ra xa thì im.

README: đã cập nhật; chính sách riêng tư: không đổi.
