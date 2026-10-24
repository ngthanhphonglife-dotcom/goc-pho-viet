# Phase 47: Thời tiết lớn (bản web 0.54.0)

Phase thứ năm của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Bão, ngập nước, nắng nóng gay gắt: có bản tin báo trước, người bán chuẩn bị để đỡ thiệt hại, hàng xóm giúp nhau.

## Đã làm

- **Lịch thời tiết lớn** (`src/core/BigWeather.ts`): cố định theo số ngày (cùng ván luôn giống nhau). Lần đầu từ ngày 5–7, các lần cách nhau 6–10 ngày. Loại theo mùa:

  | Mùa | Có thể gặp |
  |---|---|
  | Thu | bão, ngập |
  | Hạ | nắng nóng, bão |
  | Đông | ngập |
  | Xuân | nắng nóng |

  Bão luôn kéo theo ngập buổi sáng hôm sau.
- **Trong ngày thời tiết lớn:**
  - **Bão** (12:00–24:00): chiều tối mưa lớn, HUD ghi "Bão", mưa dày và xiên theo gió. Khách ×0,6 (căng bạt thì ×0,85); khách gọi đồ nóng nhiều hơn (×1,6), đồ đá ít hơn (×0,8).
  - **Ngập** (06:00–11:00): buổi sáng mưa nhẹ, HUD ghi "Ngập nước", mặt đường phủ nước có gợn sóng. Khách ×0,5 (có bao cát thì ×0,85).
  - **Nắng nóng** (10:00–16:00): HUD ghi "Nắng gắt", nóng hơn 6°C, phố ngả vàng cam. Khách thèm đồ đá (×1,8), ít gọi đồ nóng (×0,4); không có dù, quạt thì khách đứng chờ mau mệt (kiên nhẫn hao ×1,4) và vắng hơn (×0,85); có dù, quạt thì đông hơn (×1,15).
- **Bản tin báo trước 2 ngày:** toast "Bản tin thời tiết: …", ô thời tiết trên HUD có chấm đỏ "!". Bảng Dự báo hiện khung bản tin cho từng ngày sắp tới, kèm việc chuẩn bị (bấm là trừ tiền, hiện "✓ Đã làm"):

  | Thời tiết | Chuẩn bị | Giá | Tác dụng |
  |---|---|---|---|
  | Bão | Chằng mái che, buộc dây | 40.000đ | Không bị lật mái, ly trên khay không đổ |
  | Bão | Căng bạt chắn mưa gió | 60.000đ | Khách trú mưa, đỡ vắng |
  | Ngập | Kê cao hàng, bọc túi nilon | 20.000đ | Nguyên liệu không ướt |
  | Ngập | Bao cát chặn nước trước quầy | 50.000đ | Đỡ vắng khách |
  | Nắng | Thuê dù lớn, quạt phun sương | 80.000đ | Khách không sốt ruột, ghé tránh nắng |
  | Nắng | Đặt thêm 2 bao đá | 40.000đ | +160 viên đá |

- **Không chuẩn bị thì thiệt hại:**
  - Bão lúc 13:00: gió lật mái che, sửa mái −150.000đ, ly trên khay đổ hết.
  - Ngập lúc 06:30: hàng để thấp bị ướt, mất 30% bánh mì, đường, cà phê, ly, trà.
  - Có chuẩn bị thì toast báo bình an.
- **Hàng xóm giúp nhau** (chuyện đời sống mới, `src/data/events.ts`, mỗi lần thời tiết lớn một chuyện):
  - Bão 14:00: mái tôn của Cô Ba bung; phụ chằng lại (Cô Ba +8 thân, uy tín +2) hoặc gọi Chú Tư, xe ôm cùng phụ.
  - Ngập 07:30: Chú Tư nhờ phụ đẩy xe chết máy; pha bình trà nóng mời bà con (uy tín +3, khách đông hơn 6% trong 2 ngày).
  - Nắng 12:00: shipper, người bán vé số nép dưới bóng cây; đặt bình trà đá miễn phí (uy tín +3, khách đông hơn 8% trong 3 ngày).
- **Dịch tiếng Anh** cho các chuỗi mới. Sửa thêm chỗ còn sót từ phase 43–46: đơn vị "ổ" (bộ dịch giờ nhận mẫu "số + một chữ" như "10 ổ"), nguyên liệu bánh mì trong thực đơn, tên ứng dụng ĂnNgay giữ nguyên; tên món người chơi tự đặt không bị đem đi dịch.

## Kiểm thử

- `tests/phase47.spec.ts`: lịch cố định, cách quãng, bão kéo theo ngập; bản tin báo trước, chấm "!"; chuẩn bị trong bảng Dự báo (trừ tiền, chặn khi chưa đủ tiền); ngày bão (thời tiết, nhãn, hiệu ứng, lượng khách, món gọi, đã chằng mái thì không thiệt hại, Cô Ba nhờ phụ); bão không chuẩn bị (−150.000đ, đổ ly); ngập (nước trên đường, mất 30% hàng, kê cao thì không mất); nắng gắt (nhãn, +6°C, đồ đá, dù quạt, thêm đá, bình trà đá miễn phí); bảng Dự báo ghi "Nắng gắt".
- Test các phase cũ tắt thời tiết lớn mặc định (`gpv.test.nobigwx` trong `tests/helpers.ts`).
- Chạy lại: `phase0`, `phase5`, `phase8`, `phase14`, `phase20`, `phase23`, `phase31`, `phase46`, `ui-layout`. Ở `phase23`, phần tiếng Anh qua. Phần đo khung hình (30 khung/giây phải được trên 15 lần cập nhật trong 1,5 giây) không qua trên máy test này; bản trước phase 45 cũng không qua (đo được 4 lần), nên đây là do máy test chậm, không phải lỗi mới.
- Ảnh: `docs/screens/ban_tin_bao_*.png`, `docs/screens/bao_*.png`, `docs/screens/pho_ngap_*.png`, `docs/screens/nang_gat_*.png`.

## Ghi chú

- Lưu trong `state.bigwx` (đã chuẩn bị gì, đã báo trước, thiệt hại đã tính).
- Thời tiết trong game, không dùng dữ liệu thời tiết thật, không mạng.

README: đã cập nhật; chính sách riêng tư: không đổi
