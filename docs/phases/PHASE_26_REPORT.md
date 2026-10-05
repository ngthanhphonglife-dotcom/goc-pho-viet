# Phase 26 — Báo cáo: Chuyển động, hiệu ứng & trau chuốt (bản 0.26.0)

## Phần 1 — Khắc phục tồn tại của Phase 25
- **Mẹo lần đầu**: mở các bảng Nâng cấp, Trang trí, Bản đồ, Khu hành chính, Nguyên liệu, Uy tín, Túi đồ, Sổ nhiệm vụ lần đầu sẽ có một dòng mẹo ngắn và nút "Đã hiểu". Mỗi bảng chỉ hiện một lần.
- **Xem lại hướng dẫn**: nút mới trong Cài đặt (khi đang trong game). Chú Tư nói lại, 4 bước chạy lại, mẹo hiện lại; không thưởng lần hai.
- **Vòng sáng đi theo vào trong bảng**: dấu + của Đá viên → nút Mua hàng; nút Pha chế; nút Giao ly pha sẵn.
- **Nhiệm vụ "Nói chuyện với chú Tư"** tự hoàn thành sau lời mở đầu (nhận thưởng luôn), không phải đi tìm chú lần nữa.
- Chưa làm được: thử trên điện thoại thật (tôi không có máy thật để chạy).

## Phần 2 — Hiệu ứng
- **Khói cà phê** bốc lên ở quầy suốt giờ bán (06:00–22:00), dày hơn khi đang pha.
- **Lá rơi** từ tán cây hoa sữa và cây cuối phố, rơi xuống vỉa hè rồi tan. (Cánh hoa sữa bay theo mùa đã có từ Phase 20.)
- **Bán hàng**: đồng tiền bay từ khách về ô tiền (3 đồng, có tip thì 5), số tiền nổi lên trên đầu khách, ô tiền nảy nhẹ; khách vui có tim, ly Tuyệt hảo có sao.
- **Nét mặt khách**: vui thì cười, không vừa ý hoặc bỏ đi thì mặt buồn (vẽ thêm mặt buồn cho mọi nhân vật).
- **Pha chế**: giọt rơi, khói bốc, đá rơi vào ly đúng theo thao tác; chạm chuẩn thì ly nảy và toả sao. Pha Tuyệt hảo thì chủ quầy cười.
- **Chuyển cảnh**: sang ngày mới có thẻ "Ngày N · Thứ …" kèm tên mùa, tự mất sau 3 giây, không chặn thao tác.
- **Lên cấp uy tín / xong hướng dẫn**: pháo giấy.
- **Đèn trang trí sáng ban đêm**: Đèn lồng, Dây đèn, Đèn ông sao có quầng sáng khi trời tối (tồn tại cũ từ Phase 13).
- **Giảm chuyển động** tắt toàn bộ; **chất lượng Thấp** giới hạn 16 hạt (Vừa 34, Cao 60).

## Kiểm thử
- `tests/phase26.spec.ts` (3 bài) và `tests/phase25.spec.ts` (3 bài, đã mở rộng cho phần khắc phục) trên 5 màn hình: 30/30 đạt.
- Bài cũ chỉ chạy trên iPhone 15 (Phase 1, 3, 6, 7, 8, 10, 11, 13, 15, 20, 22, 23, 24, bố cục UI): 29/29 đạt. Các bài cũ chạy với hướng dẫn và hiệu ứng tắt (công tắc riêng cho kiểm thử).
- Chưa chạy lại các phase còn lại. Chưa thử trên điện thoại thật.
- Ảnh chụp hiệu ứng trong docs/screens được chụp bằng cách dừng hiệu ứng giữa chừng, vì máy kiểm thử vẽ chậm.

## Còn tồn tại
- Máy kiểm thử vẽ rất chậm nên chưa đo được hiệu ứng có làm tụt khung hình trên điện thoại thật hay không — để Phase 27.
- Chưa có hiệu ứng riêng cho mưa rơi xuống mái che, xe chạy qua vũng nước.
- Lá chỉ rơi ở phố Hoa Sữa, các khu mới chưa có.
- Mẹo lần đầu chưa có cho bảng Lịch mùa, Nhật ký hàng xóm.
