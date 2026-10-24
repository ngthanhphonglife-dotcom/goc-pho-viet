# Phase 43: Bánh mì và đồ ăn kèm (bản web 0.50.0)

Phase đầu của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Bảng phấn ngoài xe đã ghi "Bánh mì 30K" từ lâu nhưng chưa bán được; giờ làm được ngay trên quầy.

## Đã làm

- **Hai món mới** (`src/data/items.ts`, loại `kind: "food"`):
  - **Bánh mì chả** 30.000đ, có từ đầu. Gồm 1 ổ bánh, 15 g pa-tê, 40 g chả lụa, 25 g đồ chua và rau. Vốn khoảng 14.600đ.
  - **Bánh mì ốp la** 25.000đ, cần uy tín Lv.2. Gồm 1 ổ bánh, 1 trứng, 10 g pa-tê, 25 g đồ chua và rau.
- **Năm nguyên liệu mới**, có phần khởi đầu cho ván mới và ván cũ:

  | Nguyên liệu | Gói ở tạp hoá Cô Ba | Giá gói |
  |---|---|---|
  | Bánh mì ổ | Túi 10 ổ | 40.000đ |
  | Pa-tê | Hộp 200 g | 25.000đ |
  | Chả lụa | Cây 500 g | 90.000đ |
  | Đồ chua, rau | Hũ 500 g | 30.000đ |
  | Trứng gà | Vỉ 10 quả | 35.000đ |

- **Quầy làm bánh** (`src/screens/StallPanels.ts`, chung bảng với quầy pha nhưng bày khác):
  - Hàng trong có hũ pa-tê, chả lụa, đồ chua, trứng, chai tương ớt.
  - Hàng máy có **lò nướng** và **bếp với chảo**.
  - Giữa quầy có rổ bánh mì, dao, **thớt** (ổ bánh đang làm, vạch đo), giấy gói. Phía ngoài là thùng bỏ đi làm lại.
- **Thao tác như thật:**
  - **Nướng bánh:** kéo ổ bánh vào lò, bánh vàng dần. Vạch "Độ giòn" có khoảng vừa; lấy ra sớm thì "chưa giòn", để lâu thì "cháy".
  - **Xẻ bánh:** kéo dao dọc theo ổ bánh trên thớt.
  - **Quệt pa-tê:** kéo hũ pa-tê qua lại trên bánh.
  - **Thêm nhân:** kẹp từng lát chả, từng nắm đồ chua; giữ tay rưới tương ớt tới vạch.
  - **Ốp la:** đập trứng vào chảo, trứng chín dần (vạch "Độ chín"); chín rồi kéo chảo đổ trứng vào bánh. Phải xẻ bánh trước mới cho trứng vào được.
  - **Gói giấy** rồi kéo bánh đưa khách.
  - Nướng bánh và chiên trứng làm song song được, nên món ăn không chấm thứ tự. Quên gói giấy chỉ trừ nhẹ.
- Ổ bánh vẽ có độ vàng theo thời gian nướng, đường xẻ, pa-tê, chả, đồ chua, trứng, tương ớt, giấy gói.
- **Lời khách:** "Cho mình một **ổ** bánh mì…". Nút thực đơn là "Làm món", giá vốn ghi "mỗi ổ".
- **Khách gọi bánh mì** nhiều hơn trước 10:00 và ít hơn sau đó. Người phụ quán và xe thứ hai cũng làm, bán được bánh mì.
- Vẽ mới bằng code (`tools/art/items.py`): ổ bánh mì, hũ pa-tê, chả lụa, hũ đồ chua, trứng, lò nướng, chảo, dao, chai tương ớt, giấy gói, rổ bánh, thớt, trứng ốp la, hình hai món bánh mì.
- Có bản tiếng Anh cho chữ mới.
- Mô phỏng kinh tế 90 ngày (`npm run sim`) vẫn trong khoảng cân bằng.

## Kiểm thử

- Test mới `tests/phase43.spec.ts`:
  - Nguyên liệu mới có sẵn, ván cũ được cấp phần khởi đầu; thực đơn có bánh mì chả 30.000đ, nút "Làm món".
  - **Bánh mì chả bằng chuột thật:** xẻ khi chưa có bánh bị nhắc; nướng tới vàng rồi lấy ra; kéo dao xẻ; quệt pa-tê qua lại; kẹp 3 lát chả; đồ chua; giữ tay rưới tương ớt; gói giấy; đưa khách. Kết quả: Tuyệt hảo.
  - Nướng cháy và quên gói giấy ra Tạm được.
  - **Bánh mì ốp la:** chiên trứng và nướng bánh cùng lúc; cho trứng vào khi chưa xẻ bánh bị nhắc. Kết quả: Tuyệt hảo. Trứng còn sống ra Ngon.
- Sửa các test đếm số món và số nguyên liệu: phase7, 11, 16, 20, 24.
- Chạy lại brew047, phase7, 8, 9, 11, 16, 20, 21, 24, 26, 39, 41, 42.
- Ảnh: `docs/screens/banh_mi_*.png`, `docs/screens/banh_mi_op_la_*.png`.

README: đã cập nhật; chính sách riêng tư: không đổi
