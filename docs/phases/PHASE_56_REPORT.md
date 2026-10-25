# Phase 56: Quán đối diện (bản web 0.60.0)

Phase đầu tiên làm của Lộ trình 5 (`docs/phases/ROADMAP_5.md`). Người chơi chọn làm từ phase 56; phase 53, 54, 55 làm sau.
Quán đông thì có người mở theo: anh Khang dựng ki-ốt "Phố Mới Coffee" ở vỉa hè bên kia đường, kéo bớt khách vãng lai. Cạnh tranh lành mạnh, rồi hai quán bắt tay.

## Đã làm

- **Lúc nào có quán đối diện** (`src/core/Rival.ts`): từ ngày 10, khi quán đã có uy tín Lv.3. Sáng hôm đó thợ tới dựng ki-ốt, 2 ngày sau khai trương.
- **Ki-ốt vẽ bằng mã** (`World.setRival`) trên vỉa hè bên kia đường, ngay đầu vạch qua đường, giữa hai bồn cây:
  - lúc đang dựng: khung, bạt, bảng "SẮP KHAI TRƯƠNG";
  - lúc đã mở: thân xanh ngọc, mái hiên sọc, bảng hiệu "PHỐ MỚI COFFEE", máy pha, kệ ly, băng-rôn theo chương trình.
- **Nhân vật mới anh Khang** (vẽ vector gốc trong `tools/art/characters.py`): đứng quầy ki-ốt, có khách tới thì pha.
- **Khách vãng lai sang bên kia:** mỗi lượt khách mới (không phải khách quen), một phần đi tới đầu vạch, chờ đèn cho người đi bộ, băng qua đường, đứng mua cạnh quầy ki-ốt rồi đi. Khách quen không bao giờ bỏ quán.

  | Chương trình bên kia | Phần khách vãng lai sang bên đó |
  |---|---|
  | 3 ngày khai trương: mua 1 tặng 1 | 32% |
  | 4 ngày đồng giá 15K | 28% |
  | Bán bình thường | 15% |
  | Sau khi bắt tay | 5% |

- **Quán mình giữ khách nhờ** (nhân vào phần trên):

  | Yếu tố | Giảm |
  |---|---|
  | Uy tín, mỗi cấp trên Lv.3 | 6% (tối đa 60%) |
  | Mỗi khách quen | 3% (tối đa 30%) |
  | Thẻ tích điểm (150.000đ, một lần) | 30% |
  | Bánh quy tặng kèm hôm nay (80.000đ) | 50% |

- **Bảng Quán đối diện** (`src/screens/RivalPanel.ts`, chạm vào ki-ốt): chương trình bên đó, số khách sang bên đó hôm nay và 7 ngày, cứ 100 khách vãng lai thì bao nhiêu người sang bên đó, các yếu tố giữ khách, nút in thẻ tích điểm và tặng bánh quy.
- **Chuyện với quán đối diện** (`src/data/rivalEvents.ts`, kể theo thứ tự):
  1. Chú Tư báo có người dựng ki-ốt: qua chào hỏi (+uy tín) hoặc kệ.
  2. Ngày khai trương: mang qua ly phin chúc mừng, treo bảng "Cà phê phin truyền thống" (khách đông hơn 3 ngày), hoặc bán như thường.
  3. Ngày thứ 4: bên kia đồng giá 15K cả tuần. Giữ giá giữ chất lượng, tặng bánh quy cả tuần, hoặc qua nói chuyện thẳng thắn.
  4. Ngày thứ 8: máy pha bên kia hư, Khang nhờ bán lại đá và cà phê. Giúp thì được trả tiền và thêm uy tín.
  5. Ngày thứ 12 (đã giúp hoặc đã nói chuyện; không thì ngày thứ 20): Khang đề nghị mỗi quán một gu, bên đó bán trà sữa, mình bán cà phê phin. Bắt tay thì khách đông hơn 7 ngày và bên kia chỉ còn kéo 5% khách. Từ chối thì 10 ngày sau Khang hỏi lại.
- **Tổng kết ngày:** dòng "Khách vãng lai sang quán đối diện: … người".
- **Dịch tiếng Anh** cho các chuỗi mới.

## Kiểm thử

- `tests/phase56.spec.ts`:
  - chưa tới ngày 10 hoặc chưa đủ uy tín thì chưa có ki-ốt;
  - dựng ki-ốt (chuyện Chú Tư, bảng "SẮP KHAI TRƯƠNG", bảng còn 2 ngày), khai trương (băng-rôn, anh Khang đứng quầy, 32%);
  - khách sang bên kia: chờ đèn đỏ ở mép đường, băng qua, đứng mua, anh Khang pha, rồi đi;
  - bảng Quán đối diện (số khách, phần trăm), in thẻ tích điểm, tặng bánh quy, uy tín và khách quen giảm phần khách mất;
  - đồng giá, máy hư (tiền, đá, cà phê), bắt tay (ki-ốt đổi băng-rôn "TRÀ SỮA NHÀ LÀM", còn 5%);
  - tổng kết ngày; tắt tính năng thì không có ki-ốt.
- Test các phase cũ tắt tính năng mặc định (`gpv.test.norival`); `full052` bật thêm quán đối diện.
- Chạy lại: `phase45` (khách quen), `phase51` (bàn ghế), `full052` (bật hết tính năng, có thêm quán đối diện): đều qua.
- Ảnh: `docs/screens/quan_doi_dien_*.png`, `docs/screens/bang_quan_doi_dien_*.png`, `docs/screens/hai_quan_bat_tay_*.png`.

## Ghi chú

- Số liệu lưu trong `rival` của ván chơi; ngày lưu `today.rival`, lịch sử ngày (`rival`).
- Mô phỏng kinh tế chưa tính quán đối diện; phase 62 sẽ cân bằng lại.
- Tiếp theo: phase 57, chương 2 của câu chuyện.

README: đã cập nhật; chính sách riêng tư: không đổi
