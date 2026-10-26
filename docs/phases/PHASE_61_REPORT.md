# Phase 61: Chạy mượt trên máy yếu (bản web 0.65.0)

Phase thứ sáu làm của Lộ trình 5 (`docs/phases/ROADMAP_5.md`). Bớt việc vẽ cho máy, thêm chế độ nhẹ, tự chỉnh theo máy kỹ hơn, và làm hướng dẫn cho người mới gọn lại.

## Đã làm

- **Không vẽ những thứ ngoài khung nhìn** (`World.cullView`, chạy trước mỗi lần vẽ, lúc chụp ảnh thu nhỏ và lúc chụp ảnh Sổ ảnh):
  - người, xe, đồ vật, chữ và các ô nền phố (lớp xa, lớp sau, phố chính, lớp trước) nằm xa khung nhìn quá 700 đơn vị thì bỏ qua khi vẽ, đi tới đâu vẽ tới đó;
  - đồ vẽ theo toạ độ cả phố (bảng hiệu, mặt bằng, ki-ốt…) vẫn vẽ như cũ.

  Đo trên máy test, cảnh quanh quầy lúc 8 giờ sáng, có người và xe: còn vẽ 106/145 hình (bớt khoảng 27%). Phần phố mở càng dài thì bớt càng nhiều. Máy test vẽ không màn hình nên thời gian vẽ mỗi khung đo được gần 0 ms cả khi bật lẫn tắt, chưa so được độ mượt thật; cần thử trên iPhone.
- **Chế độ nhẹ** (Cài đặt › Hiển thị › "Chế độ nhẹ"): người qua đường và xe cộ còn một nửa, không có cánh hoa bay, hiệu ứng ở mức thấp.
- **Tự chỉnh theo máy thêm hai bậc:** trước đây hạ tới chất lượng Thấp là dừng. Giờ vẫn giật thì chuyển 30 khung hình, nếu còn giật nữa thì bật chế độ nhẹ. Mỗi lần đổi đều báo cho người chơi và đổi lại được trong Cài đặt.
- **Bảng đo hiệu năng** có thêm dòng "Hình đang vẽ: X / Y (ngoài màn hình thì không vẽ)" và ghi rõ khi đang ở chế độ nhẹ.
- **Hướng dẫn cho người mới gọn hơn:**
  - lời từng bước ngắn lại (bước pha từ một đoạn dài xuống một câu, vì quầy pha đã có dòng gợi ý từng thao tác);
  - chạm tên bước để thu gọn khung hướng dẫn cho đỡ che màn hình, chạm lần nữa để mở lại.
- **Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/phase61.spec.ts`:
  - số hình đang vẽ khi bật và tắt việc bỏ qua; người ở xa không vẽ, quanh quầy thì vẽ;
  - ô nền phố được vẽ đúng theo khung nhìn ở đầu phố và cuối phố;
  - chế độ nhẹ (bớt người, bớt xe, không cánh hoa), nút trong Cài đặt;
  - bảng đo hiệu năng có số hình đang vẽ;
  - khung hướng dẫn: lời ngắn, thu gọn và mở lại.
- `tests/phase27.spec.ts` sửa theo bậc tự chỉnh mới: thấp nhất → 30 khung hình → chế độ nhẹ → thôi.
- Chạy lại: `phase14` (đám đông), `phase25` (hướng dẫn, có kiểm tra chữ đã dịch), `phase33` (xe cộ), `phase58` (chụp ảnh Sổ ảnh), `ui-layout`, `full052`: đều qua.

## Ghi chú

- Tiếp theo: phase 62, cân bằng lại và kiểm tra toàn bộ (có tính các món theo buổi và quán đối diện); sau đó tới các phase để dành 53–55.

README: đã cập nhật; chính sách riêng tư: không đổi
