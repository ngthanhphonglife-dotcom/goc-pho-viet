# Phase 69 (0.82.0): Bếp nhỏ trong quán

Lộ trình 8, hướng "Bếp và món ăn trong quán".

- **Bếp nhỏ** (`Cafe`, món `kitchen`, 2.000.000đ, nhóm "Quầy bánh và bếp"): bếp gas, chảo gang có trứng ốp la, nồi nhỏ, hơi bốc, đặt trên quầy sau lưng chỗ máy tính tiền (`Interior`).
- **Hai món của bếp** (`RECIPES`, cờ `cafe: true`): bánh mì chảo 45.000đ (bánh mì, 2 trứng, pa-tê, chả, rau; không gói giấy, dọn trên chảo) và bánh mì thập cẩm 40.000đ (trứng, chả, pa-tê, đồ chua, gói giấy). Làm trên quầy bằng đúng đồ nghề bánh mì (lò, thớt, dao, chảo, tương ớt) nên không thêm luật pha mới. Icon mới vẽ bằng `tools/art/items.py` (`food_banhmichao`, `food_banhmithapcam`).
- Món của bếp chỉ lên thực đơn khi có bếp (`Business.kitchen`), và chỉ khách **trong quán** gọi (`pickRecipe`); vào giờ ăn (6–9h, 11–13h, 17:30–19:30) khách trong quán gọi nhiều gấp đôi. Người phụ trong ca làm được như bánh mì.
- Bản English có đủ chuỗi mới.

## Cân bằng (`npm run sim`, 120 ngày, lộ trình 4 + 5 + 7)

Mô phỏng thêm: có bếp thì khoảng 20% khách trong quán gọi món của bếp thay cho đồ uống. Giá đầu (38.000đ / 35.000đ) lãi mỗi phần chỉ hơn đồ uống chút ít, bếp 2 triệu gần như không hoàn vốn; đã nâng lên **45.000đ / 40.000đ** (lãi 23.100đ / 21.900đ mỗi phần, tỉ lệ lãi 51–55% như bánh mì chả).

Kiểm tra lại cũng phát hiện mô phỏng đang tính nhầm món của bếp vào thực đơn ngoài phố (làm số "không có quán trong nhà" cao lên); đã sửa (`!r.cafe`).

| | Chơi đều tay | Chơi rất giỏi |
|---|---:|---:|
| Mua đủ 7 món cho quán | ngày 51 | ngày 23 |
| Tiền cuối kỳ (có / không có quán trong nhà) | 35.930.250đ / 32.866.500đ | 105.719.750đ / 93.968.500đ |
| Lãi mỗi ngày, 7 ngày cuối (có / không) | 894.929đ / 663.929đ | 1.416.857đ / 1.137.857đ |

## Kiểm tra trước khi sang phase mới

- Chạy lại toàn bộ test phase 63–69 trên màn hình nhỏ (360×640) và iPad: 10/10 qua mỗi máy.
- **Màn hình ngang:** quán trong nhà bị thu rất nhỏ (phòng cao 1800 đơn vị phải nhét vừa chiều cao 390px). Đã sửa: khi ngang, phòng phóng to (thấy khoảng 1000 đơn vị chiều cao) và kéo lên xuống để xem phần còn lại (`Interior.panBy`, kéo trong `World`). Test `tests/landscape082.spec.ts`, ảnh `docs/screens/quan_ngang*.png`.

## Kiểm thử

`tests/phase69.spec.ts` (mới): chưa có bếp thì không có món; mua bếp trừ 2 triệu, thực đơn có 2 món; ngoài phố 300 lần chọn món không ra món của bếp; trong quán giờ trưa hơn 10% khách gọi món của bếp; làm trọn một bánh mì chảo trên quầy. Ảnh `docs/screens/quan_bep_*.png`.

Commit kèm `[skip ci]`.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (hướng dẫn chơi, mục mặt bằng)
