# [PHASE 17 — GIẤY PHÉP, CƠ QUAN & QUY ĐỊNH BÁN HÀNG] Báo cáo

Thêm theo yêu cầu ngày 04/10/2026. Phỏng theo đời thật, **đã đơn giản hoá cho trò chơi** — phí và thời hạn là số trong game, không phải hướng dẫn pháp lý.

## Đã làm
- **5 loại giấy tờ**

  | Giấy | Nơi cấp | Phí | Thời hạn | Dùng để |
  |---|---|---|---|---|
  | Đăng ký hộ kinh doanh | Uỷ ban phường | 100k | không hết hạn (chờ 1 ngày) | nâng bất kỳ hạng mục quầy lên mức 2+; có rồi thì nộp thuế tuần |
  | Giấy phép sử dụng tạm thời vỉa hè | Uỷ ban phường | 50k | 7 ngày | nâng Bàn ghế, đặt đồ trang trí |
  | Giấy khám sức khoẻ | Trạm y tế | 80k | 30 ngày | điều kiện làm cam kết ATTP |
  | Xác nhận kiến thức & cam kết an toàn thực phẩm | Trạm y tế | miễn phí | không hết hạn | cùng giấy khám còn hạn → khách ghé đông hơn 5% |
  | Bình chữa cháy & biên bản phòng cháy | Công an phường | 150k | không hết hạn | nâng Máy pha lên mức 2+ |

- **Khu hành chính phường** (Túi đồ › Giấy tờ › "Đi khu hành chính"): chủ quầy đi ra trạm xe buýt tuyến 08, mất 40 phút trong game. 4 cơ quan có **giờ làm việc**: Uỷ ban phường – Một cửa, Trạm y tế, Đội thuế làm Thứ Hai – Thứ Sáu 07:30–11:30 và 13:30–17:00; Công an phường trực mỗi ngày 07:00–21:00. Ngoài giờ thì nút bị khoá và ghi rõ lý do.
- **Bài hỏi nhanh an toàn thực phẩm**: 3 câu (đổi theo ngày, từ bộ 6 câu), đúng từ 2 câu là đạt; chưa đạt thì làm lại.
- **Thuế hằng tuần**: sáng Thứ Hai tính 3% doanh thu tuần trước (tuần dưới 1.000.000đ được miễn); không nộp trong tuần thì sang tuần sau cộng 10%; nộp ở Đội thuế. Chưa đăng ký hộ kinh doanh thì chưa phải nộp.
- **Thẻ "Giấy tờ"** trong Túi đồ: tình trạng từng giấy (Chưa có / Đang chờ / Còn hạn / Hết hạn), thuế, và **Nội quy bán hàng ở phố Hoa Sữa** (7 điều).
- Sáng ngày mới có thông báo: hồ sơ có kết quả, giấy sắp hết / đã hết hạn, thuế phải nộp.
- Thiếu giấy thì bảng Nâng cấp và nút "Đặt" đồ trang trí báo rõ cần giấy gì. Lưu trong save; save cũ = chưa có giấy tờ.

## Kiểm tra (Playwright)
- Phase 17 trên 5 màn hình: giờ làm việc (ngày thường, nghỉ trưa, cuối tuần) · xin cấp trừ đúng phí, đúng hạn · gia hạn cộng nối · chờ 1 ngày · hết hạn · bài hỏi nhanh sai / đúng · chặn và mở nâng cấp, trang trí theo giấy tờ · +5% khách · thuế: miễn, 3%, trễ +10%, nộp · đi khu hành chính tốn 40 phút · bảng không tràn · lưu/tải · save cũ.
- Phase 0, 8, 11, 12, 13, 16 chạy lại trên iPhone 15. Các phase còn lại không chạy lại ở bản này.

## Sửa trong lúc làm
- Thưởng thành tựu (Phase 16) làm lệch số tiền trong test các phase cũ → test cũ tắt tự xét thành tựu; bài Phase 16 bật riêng.
- Test Phase 12, 13 cấp sẵn giấy tờ ở đầu bài (điều kiện giấy tờ kiểm tra riêng ở bài Phase 17).

## Ghi chú
- **Chưa có hậu quả khi bán hàng mà thiếu giấy** (chưa bị nhắc nhở hay phạt) — phần tuần tra, kiểm tra, xử phạt và giao thông làm ở **Phase 18**.
- Người chơi đang có quầy mức 2+ từ save cũ không bị hạ cấp; chỉ các lần nâng tiếp theo mới cần giấy.
- Không có cơ chế hối lộ / "lót tay"; cơ quan được thể hiện trung tính.
- Khu hành chính hiện là một bảng (chưa có cảnh phố riêng với trụ sở vẽ ra) — có thể vẽ thành khu vực thật ở phase Bản đồ.
