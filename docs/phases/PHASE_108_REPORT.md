# Phase 108 (0.110.0): uy tín Lv.6–10 và chuỗi quán (bản App Store 1.20)

Từ đánh giá 1 sao ngày 29/12/2026: "tới Lv.5 là hết nhiệm vụ", "muốn nâng từ xe lên hệ thống".

- **Uy tín:** thêm Lv.6 (480 điểm), Lv.7 (720), Lv.8 (1.040), Lv.9 (1.450), Lv.10 (2.000). Tip thêm 3.000đ từ Lv.7, 4.000đ từ Lv.9. Theo mô phỏng, người chơi đều tay tới Lv.6 khoảng ngày 21, Lv.10 khoảng ngày 105. Bảng Uy tín tự cuộn tới cấp đang có.
- **Nhiệm vụ chính:** mười ba nhiệm vụ nối sau "Đạt 280 uy tín". Ván cũ đã xong nhiệm vụ đó thì vào game là nhận tiếp (`QuestSystem.resume`).
- **Chuỗi quán** (`src/core/Chain.ts`, `src/screens/ChainPanel.ts`, mở từ Kế hoạch lớn): cần quán có mặt bằng đã khai trương.

| Quán | Cấp | Giá mở | Lời một ngày thường ở mức 1 (đúng món) |
|---|---|---:|---:|
| Cổng trường | Lv.6 | 6.000.000đ | khoảng 0,2–0,3 triệu |
| Bến xe | Lv.7 | 12.000.000đ | 0,3–0,4 triệu |
| Chợ đêm | Lv.8 | 20.000.000đ | 0,4–0,6 triệu |
| Trung tâm | Lv.9 | 32.000.000đ | 0,6–0,8 triệu |

  - Mỗi quán: quản lý (4 người, mỗi người một điểm mạnh; chọn người đang ở quán khác thì hai quán đổi cho nhau), món chủ lực (đúng món khách thích trong tuần thì thêm 30% số ly), nề nếp (giảm 9 mỗi ngày, ghé thăm tốn 45 phút thì đầy lại), ba mức quán.
  - 40% số ngày có một chuyện cần quyết định (7 chuyện, hai cách). Không chọn thì quản lý tự làm theo cách thứ hai.
  - Tiền lời chốt trong bảng Tổng kết ngày, cộng vào ví khi sang ngày mới; quán nề nếp từ 50 trở lên thì góp 1 uy tín mỗi ngày.
- Tranh mặt tiền bốn quán ghép từ tranh nhà có sẵn: `tools/art/chain_sites.py` ra `public/art/chain/`.
- Bốn thành tựu mới. Bảng Xe thứ hai đổi "Doanh thu chuỗi" thành "Cộng cả hai nơi" để khỏi lẫn với chuỗi quán.

**Kiểm tra:** `tests/phase110_chain.spec.ts` (iPhone 15, 15 nằm ngang, 17 Pro Max, iPad; có tiếng Anh và đo tràn chữ); 37 bài cũ về uy tín, nhiệm vụ, tổng kết ngày, xe hai, chi nhánh, kinh tế. `phase11`, `phase16` sửa số cấp và số thành tựu. `phase5:9` trượt từ trước (điểm ảnh lấy mẫu đèn cửa nằm trên căn nhà đã dời chỗ), chưa sửa.

**Chưa build TestFlight:** App Store Connect chỉ cho một phiên bản đang soạn; bản 1.19 gửi duyệt xong mới tạo 1.20.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: đã cập nhật (nhật ký 1.20).

## 0.110.1 (29/12/2026): đi xuyên xe, Xuất file trong app iPhone

- **Đi xuyên xe cà phê** (người dùng thấy ở khung 09:00 trên trang web, nhưng là lỗi của game từ 0.101.107): khách tới từ bên trái đi vòng sau xe ở mức y 1536, trúng chỗ người bán đứng, trước lớp mái vải. Nay đi ở 1432, khuất hẳn sau mái (`AROUND.back`). Lưới đường đi của mọi người trừ người chơi coi cả chỗ người bán là vật cản (`navBoxes(true)`, `SELLER_Y0`). Người qua đường rẽ lên dải sau sớm hơn (`DETOUR.left` 820), né nhau trong dải đó (1410–1512), không tràn ra lối trước xe. Đo 10 phút giả lập: lượt khách trong lòng xe 1.006 → 0, lượt người qua đường ở lối trước xe 458 → 190, thời gian khách tới quầy 16 → 17 giây.
- **Xuất file trong app iPhone:** khung Capacitor chặn link `blob:` có `download`, nên bấm Xuất file không ra gì mà game vẫn báo "Đã xuất". Nay trong app thì mở bảng chia sẻ của máy (`navigator.share` kèm file), chỉ báo xong khi máy đã nhận file; huỷ thì nói chưa xuất. Trình duyệt vẫn tải file như cũ. **Chưa thử được trên iPhone thật: cần bấm thử trên TestFlight khi build 1.20.**
- Trang web: quay lại khung 09:00 (`m-pho`) và ảnh số 1; `tests/site-media.spec.ts` giữ người bán ở xe, có ba khách xếp hàng.
- Kiểm tra: `tests/phase110_street.spec.ts` (đi 400 giây với 33 khách; xuất, huỷ, nhập lại file) trên iPhone 15, 15 ngang, iPad; mã cũ trượt bài này. 40 bài cũ về phố, khách, ván lưu đạt. `minds035` sửa chỗ cư dân đang nghỉ ngoài đầu phố.

README: đã cập nhật; chính sách riêng tư: không đổi (câu về Xuất file, Nhập file vẫn đúng); trang web giới thiệu: đã cập nhật (phim, ảnh, nhật ký 1.20, hỏi đáp chuyển máy).
