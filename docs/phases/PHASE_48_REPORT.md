# Phase 48: Hội chợ cuối tuần (bản web 0.55.0)

Phase thứ sáu của Lộ trình 4 (`docs/phases/ROADMAP_4.md`). Tối Chủ Nhật cả phố dựng gian hàng; quán có gian riêng; gian trò chơi miễn phí; cuối buổi trao giải bằng uy tín.

## Đã làm

- **Lịch** (`src/core/Fair.ts`): tối Chủ Nhật từ ngày 7, 16:00–22:00. Ngày có bão (phase 47) thì hoãn sang Chủ Nhật sau. Bản tin buổi sáng nhắc "Tối mai / Tối nay có hội chợ".
- **Phố đi bộ** (`World.setFair`):
  - Trong giờ hội chợ xe cộ tạm tránh (mật độ xe về 0, hết hội chợ trả lại như cũ).
  - Năm gian hàng dựng dưới lòng đường: Đồ khô Cô Ba, Trái cây, Trò chơi, Xôi nóng, Đồ thủ công. Mỗi gian có mái sọc, diềm, bàn bày hàng, bảng tên, nối nhau bằng dây cờ đuôi nheo. Gian trò chơi có chai và vòng.
  - Gian trò chơi chạm được (điểm tương tác "Gian trò chơi", có cả nút tương tác khi đứng gần).
- **Gian riêng của quán:**
  - Đăng ký ở Quầy hàng › "🎪 Hội chợ cuối tuần", phí 50.000đ (ban tổ chức thu). Đăng ký được từ trước tới 22:00 hôm hội chợ.
  - Khi có gian: quầy treo dây cờ trước mái che, cắm biển "GIAN HỘI CHỢ"; khách đông hơn 60% trong giờ hội chợ. Không có gian thì vẫn đông hơn 15%.
  - Ly bán trong giờ hội chợ được tính cho gian (số ly, số khách vui).
- **Gian trò chơi** (miễn phí, 3 lượt mỗi tối, thắng nhờ khéo tay và hiểu biết, không may rủi):
  - **Ném vòng:** kim chạy qua lại, bấm "Ném" khi kim vào vùng xanh; 3 lần ném, mỗi lần trúng một vé.
  - **Đoán món:** đọc nguyên liệu của một ly, chọn đúng tên món trong 3 món đang bán; 3 câu, mỗi câu đúng một vé.
- **Trao giải lúc 22:00** (bảng kết quả):
  - "🏆 Gian hàng được yêu thích": bán từ 12 ly, khách vui từ 70%: uy tín +5. Có gian mà chưa đạt thì uy tín +1.
  - "🎁 Khéo tay": từ 4 vé: uy tín +2.
  - Đóng quầy trước 22:00 thì sáng hôm sau vẫn được trao giải còn sót. Mỗi hội chợ trao một lần. Đếm số lần quán nhận giải.
- **Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/phase48.spec.ts`: lịch Chủ Nhật; đăng ký gian (trừ tiền, chặn đăng ký trùng, ngày không có hội chợ); 16:00 phố đi bộ (gian hàng, cờ trên quầy, xe tạm tránh, điểm chạm, lượng khách); ném vòng trúng 3, đoán món đúng 3, ném trượt 0, hết lượt; ly bán ở hội chợ được tính; 22:00 trao giải (+5 và +2, đếm số lần, phố trở lại, mật độ xe như cũ, không trao hai lần); bão thì hoãn.
- Test các phase cũ tắt hội chợ mặc định (`gpv.test.nofair`).
- Chạy lại: `phase7`, `phase8`, `phase18`, `phase19`, `phase46`, `phase47`, `ui-layout`, phần tiếng Anh của `phase23`.
- Ảnh: `docs/screens/hoi_cho_*.png`, `docs/screens/tro_choi_hoi_cho_*.png`, `docs/screens/trao_giai_hoi_cho_*.png`.

## Ghi chú

- Lưu trong `state.fair` (theo ngày: đã đăng ký, lượt chơi, vé, ly bán, khách vui, đã trao giải; tổng số lần nhận giải).
- Không có tiền thật, không mua bán vé, không trò may rủi.

README: đã cập nhật; chính sách riêng tư: không đổi
