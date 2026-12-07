# Phase 69 (0.82.0): Bếp nhỏ trong quán

Lộ trình 8, hướng "Bếp và món ăn trong quán".

- **Bếp nhỏ** (`Cafe`, món `kitchen`, 2.000.000đ, nhóm "Quầy bánh và bếp"): bếp gas, chảo gang có trứng ốp la, nồi nhỏ, hơi bốc, đặt trên quầy sau lưng chỗ máy tính tiền (`Interior`).
- **Hai món của bếp** (`RECIPES`, cờ `cafe: true`): bánh mì chảo 38.000đ (bánh mì, 2 trứng, pa-tê, chả, rau; không gói giấy, dọn trên chảo) và bánh mì thập cẩm 35.000đ (trứng, chả, pa-tê, đồ chua, gói giấy). Làm trên quầy bằng đúng đồ nghề bánh mì (lò, thớt, dao, chảo, tương ớt) nên không thêm luật pha mới. Icon mới vẽ bằng `tools/art/items.py` (`food_banhmichao`, `food_banhmithapcam`).
- Món của bếp chỉ lên thực đơn khi có bếp (`Business.kitchen`), và chỉ khách **trong quán** gọi (`pickRecipe`); vào giờ ăn (6–9h, 11–13h, 17:30–19:30) khách trong quán gọi nhiều gấp đôi. Người phụ trong ca làm được như bánh mì.
- Bản English có đủ chuỗi mới.

## Kiểm thử

`tests/phase69.spec.ts` (mới): chưa có bếp thì không có món; mua bếp trừ 2 triệu, thực đơn có 2 món; ngoài phố 300 lần chọn món không ra món của bếp; trong quán giờ trưa hơn 10% khách gọi món của bếp; làm trọn một bánh mì chảo trên quầy. Ảnh `docs/screens/quan_bep_*.png`.

Commit kèm `[skip ci]`.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (hướng dẫn chơi, mục mặt bằng)
