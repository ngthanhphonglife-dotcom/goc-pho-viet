# Bộ ra mắt 1.19 "Thư góp ý thành máy bay giấy" (30/12/2026)

Reel 33,6 giây, 60 hình/giây, 100 bpm: lá thư góp ý gấp thành máy bay giấy, bay tới đâu "xé" mở ra cảnh mới tới đó. Mỗi cảnh: thư mở ra lời góp ý, rồi bảng gỗ thả xuống việc đã làm. Bảng chữ đứng yên ít nhất 2,2 giây.

Quay đúng bản 1.19: `git worktree add ../w109 717399d2` (web 0.109.0), nối `node_modules`, đổi cổng 4173 thành 4175 trong `playwright.config.ts`, `npm run build`, chạy `vite preview --port 4175`, chép `quay.spec.ts.txt` thành `tests/tmpreel.spec.ts` (năm bài O, A, B, C, D ra `reel119/room/`). `EVERY=42` để xem thử thưa khung.
Dựng: `bash tools/page/reel_that/chuan_bi.sh <thư mục>`, chép các tệp ở đây vào, thêm kiểu `json` trong `render.mjs`. Bài ảnh và tin: `node stills.mjs`.
