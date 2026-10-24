# Phase 49: Phòng trọ và sức khoẻ (bản web 0.56.0)

Phase thứ bảy của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Người bán có sức khoẻ: làm cả ngày thì mệt, tay pha chậm; về phòng trọ nghỉ, ăn cơm cho lại sức; sắm đồ cho phòng để sáng ra khoẻ hơn.

## Đã làm

- **Sức khoẻ 0–100** (`src/core/Health.ts`):
  - Hao 0,06 mỗi phút game (cả ngày khoảng 65); mỗi ly / ổ tự tay làm tốn thêm 0,8; giờ nắng gắt (phase 47) hao ×1,5. Nhảy giờ (chợp mắt, chuyện đời sống) không tính hao.
  - Thanh sức khoẻ dưới đồng hồ trên HUD: xanh / vàng / đỏ theo mức. Chạm vào mở Phòng trọ (không mở Lịch mùa).
- **Mệt thì pha chậm** (`BrewPanel.speed`, `ease`):

  | Mức | Sức khoẻ | Rót, xay, chiết | Canh vạch |
  |---|---|---|---|
  | Khoẻ | từ 40 | 100% | như thường |
  | Hơi mệt | 15–40 | 80% | khó hơn (85%) |
  | Kiệt sức | dưới 15 | 65% | khó hơn nhiều (70%) |

  Chuyển mức thì có toast nhắc. Cạn sức (0) thì phải ngồi nghỉ 45 phút (đồng hồ nhảy, +25 sức khoẻ, mỗi ngày một lần).
- **Phòng trọ** (`src/screens/RoomPanel.ts`): về nhà ở đầu phố (điểm "home") hoặc chạm thanh sức khoẻ.
  - Hình căn phòng vẽ bằng mã (SVG): tường, sàn gỗ, cửa sổ (ban đêm có trăng), chỗ ngủ (chiếu cũ hoặc nệm mới), bàn nhỏ; các món đã sắm hiện ngay trong hình.
  - **Chợp mắt** 45 phút: +25 (cộng thêm theo tiện nghi), tối đa 2 lần một ngày; không cho khi đang khoẻ (từ 95) hoặc quá khuya.
  - **Ăn cơm bình dân** 35.000đ: +15, giờ trưa 11:00–14:00 và tối 17:30–20:30, mỗi bữa một lần.
  - **Sắm sửa phòng:**

    | Món | Giá | Tiện nghi |
    |---|---|---|
    | Nệm mới | 300.000đ | +7 |
    | Quạt máy | 150.000đ | +5 |
    | Rèm cửa | 120.000đ | +3 |
    | Đèn ngủ | 80.000đ | +3 |
    | Tranh treo tường | 90.000đ | +3 |
    | Chậu cây xanh | 60.000đ | +2 |
    | Kệ sách nhỏ | 100.000đ | +2 |

- **Ngủ dậy:** sáng ra sức khoẻ = 75 + tiện nghi (tối đa 100); hôm qua kiệt sức thì trừ 10. Bản tin buổi sáng ghi "Ngủ dậy, sức khoẻ …".
- **Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/phase49.spec.ts`: bắt đầu 100, hao theo giờ, nhảy giờ không hao, nắng gắt ×1,5; pha một ly tốn 0,8; hơi mệt (toast, thanh vàng, tốc độ 0,8, canh vạch 85%, rót sữa đặc 1 giây chỉ được 80%); kiệt sức (ngồi nghỉ 45 phút, +25); phòng trọ qua điểm "home" (hình, sức khoẻ); chợp mắt (+25, +45 phút, còn 1 lần); ăn cơm (ngoài giờ không được, trong giờ −35.000đ +15, bữa thứ hai bị chặn); sắm nệm + quạt (tiện nghi 12, sáng mai 87); chạm thanh sức khoẻ mở phòng; hết ngày ngủ dậy còn 77 (75 + 12 − 10 vì hôm qua kiệt sức).
- Test các phase cũ tắt sức khoẻ mặc định (`gpv.test.nohealth`).
- Chạy lại: `phase0`, `phase6`, `phase8`, `phase20`, `phase43`, `phase46`, `phase48`, `brew047`, `ui-layout`, phần tiếng Anh của `phase23`.
- Ảnh: `docs/screens/phong_tro_*.png`, `docs/screens/suc_khoe_hud_*.png`.

## Ghi chú

- Lưu trong `state.health` (sức khoẻ, lượt chợp mắt, bữa đã ăn, đồ trong phòng, ngày kiệt sức).
- Chỉ là sức khoẻ của nhân vật trong game; không đọc dữ liệu sức khoẻ thật, không mạng.

README: đã cập nhật; chính sách riêng tư: không đổi
