# Phase 24 — Báo cáo: Kinh tế & Cân bằng (bản 0.24.0)

## Trước khi cân bằng (đo bằng mô phỏng)
- Chơi đều tay: uy tín tối đa ở ngày 5, mua hết mọi thứ ở ngày 8, sau 90 ngày dư hơn 82 triệu.
- Chơi rất giỏi: mua hết ở ngày 5, sau 90 ngày dư 148 triệu.
- Các ưu đãi "khách đông hơn" nhân dồn tới hơn 5 lần (≈ 23 khách/phút) — vượt xa sức một người pha.
- Giá vốn chỉ 16–33% giá bán; Trà đào không tốn đào.

## Đã làm
- **Bảng số chung** `src/data/economy.ts`: giá vốn từng món, trần khách, trần ưu đãi, trần uy tín/ngày, chi phí cố định, hàm làm sạch số tiền.
- **Giá nguyên liệu mới**: cà phê 110k/500g, sữa đặc 30k, sữa tươi 36k, đường 25k, đá 12k, trà 40k, tắc 18k, ly 40k, **Đào ngâm 36k/12 miếng** (mới). Giá bán giữ nguyên. Tỉ lệ lãi mỗi ly 53–77%.
- **Nâng cấp**: mức 1 giữ nguyên; mức 2 và 3 tăng (Mái che 900k/2,8tr · Máy pha 1,5tr/4,5tr · Menu 700k/2,2tr · Bàn ghế 800k/2,5tr). Tổng 16,52 triệu.
- **Trang trí**: khoảng 100k cho mỗi điểm sức hút (60k–600k).
- **Trần khách**: tổng ưu đãi tối đa ×2,2; tối đa 6 khách/phút.
- **Uy tín từ bán hàng**: tối đa +12 mỗi ngày (thưởng nhiệm vụ, câu chuyện, hoàng hôn không tính).
- **Chi phí cố định** mỗi ngày có bán: 25k / 50k / 90k / 140k theo cấp quầy; không làm tiền âm; ngày không bán thì không tính.
- **Chống lỗi tiền**: tiền luôn là số nguyên 0…999.999.999; giỏ hàng âm/lẻ/hỏng bị loại; kho tối đa 99.999; file lưu nhập vào bị đưa về khoảng hợp lệ; các phần thưởng đã kiểm tra chỉ nhận một lần; không có đường bán lại đồ lấy tiền.
- **Hiển thị**: bảng Quầy hàng ghi "Vốn … · lãi … mỗi ly"; Tổng kết ngày có dòng chi phí cố định.
- **Mô phỏng**: `npm run sim` → `docs/balance/SIMULATION.md`.

## Sau khi cân bằng (mô phỏng 90 ngày)
| | Thong thả | Đều tay | Rất giỏi |
|---|---:|---:|---:|
| Uy tín Lv.5 | ngày 24 | ngày 17 | ngày 13 |
| Quầy Lv.2 | ngày 4 | ngày 3 | ngày 3 |
| Quầy Lv.3 | ngày 19 | ngày 9 | ngày 6 |
| Quầy Lv.4 (tối đa) | ngày 68 | ngày 25 | ngày 15 |
| Mua hết mọi thứ | ngày 69 | ngày 25 | ngày 16 |
| Tiền cuối kỳ | 4.300.500đ | 47.494.500đ | 102.136.000đ |
| Lãi mỗi ngày (7 ngày cuối) | 190.286đ | 713.857đ | 1.348.714đ |

(Số chính xác nằm trong `docs/balance/SIMULATION.md`, tạo lại bằng `npm run sim`.)

## Kiểm thử
- `tests/phase24.spec.ts` (3 bài) trên 5 màn hình: 15/15 đạt.
- Các bài cũ có liên quan (Phase 6–13, 15–20, 22, 23) chỉ chạy trên iPhone 15: 31/31 đạt sau khi sửa; trong đó 3 bài phải cập nhật số theo bảng giá mới (Phase 7, 20) và thêm một câu dịch (Phase 23). Đã sửa số mong đợi ở Phase 9, 10, 12, 13, 16.
- Chưa chạy lại Phase 0–5, 14, 21, âm thanh, bố cục UI (không đụng tới tiền).
- Chưa thử trên điện thoại thật.

## Còn tồn tại
- Mô phỏng là ước lượng trung bình với 3 kiểu chơi giả định, chưa đối chiếu với người chơi thật.
- Sau khi mua hết mọi thứ, tiền vẫn dồn lại (chơi rất giỏi ≈ 100 triệu sau 90 ngày) — chưa có chỗ tiêu tiền cuối game.
- Save cũ: nâng cấp đã mua giữ nguyên; giá mới chỉ áp cho lần mua sau.
- Món theo mùa vẫn dùng nguyên liệu sẵn có (chưa có cốm, cacao riêng).
