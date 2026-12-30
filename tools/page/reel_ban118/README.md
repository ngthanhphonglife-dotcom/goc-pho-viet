# Bộ ra mắt 1.18 "Ngôi nhà cắt lớp" (29/12/2026)

Reel 34 giây (bản đầu 24 giây, chủ app thấy nhanh nên làm chậm lại), 60 hình/giây, 100 bpm: cả ngôi nhà tối mở mặt trước, máy quay lần theo từng phòng, đèn bật, giấy tờ được đóng dấu đúng phách, về quán nghe đêm nhạc rồi kéo ra thấy cả nhà sáng đèn với 8 dấu đỏ.

Dựng: `bash tools/page/reel_that/chuan_bi.sh <thư mục>`, chép các tệp ở đây vào (thêm kiểu `json` trong `render.mjs`). Quay bằng `quay.spec.ts.txt` (chép thành `tests/tmpreel.spec.ts`, có `TASK='{"ubnd":"biz",...}'`, `ONLY=home` để quay lại một phòng), ra `room/<phòng>/000.jpg`. Bên trong nhà ở web 0.109.0 giống hệt bản 1.18. Bài ảnh và tin: `node stills.mjs`.
