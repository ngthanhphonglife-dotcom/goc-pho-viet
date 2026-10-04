# [PHASE 19 — BẢN ĐỒ & MỞ RỘNG KHU VỰC]

**Mục tiêu:** phố không chỉ còn một đoạn. Nút Bản đồ hoạt động; thêm khu mới mở dần theo uy tín; khu hành chính được vẽ thành nơi đi tới được.

## Việc phải làm
1. Nối thêm 4 khu về bên phải phố Hoa Sữa (vẽ vector gốc, cùng phong cách): **Khu hành chính** (UBND phường, trạm y tế, công an phường), **Chợ Hoa Sữa**, **Công viên Hoa Sữa**, **Bờ sông**.
2. Mở khu theo cấp uy tín: Khu hành chính mở sẵn; Chợ Lv.2; Công viên Lv.3; Bờ sông Lv.4. Khu chưa mở: camera, người chơi, người qua đường, xe cộ đều dừng ở mép.
3. Bảng **Bản đồ khu phố**: dải bản đồ + thẻ từng khu (ảnh, mô tả, lợi ích, trạng thái), nút "Đi tới", chỉ nhiệm vụ đang theo dõi nằm ở khu nào.
4. Mỗi khu một lợi ích:
   - Khu hành chính: chạm UBND / trạm y tế / công an phường để mở bảng giấy tờ (thay chuyến xe buýt 40 phút).
   - Chợ: sạp sỉ bán nguyên liệu rẻ hơn 15%, chỉ 06:00–11:00.
   - Công viên: khách ghé quầy +10%; dán tờ rơi mỗi ngày một lần → hôm đó thêm +15%.
   - Bờ sông: 17:00–21:00 khách +10%; ngắm hoàng hôn (17:00–18:30) mỗi ngày một lần → +2 uy tín.
5. Lưu / tải lại; save cũ không lỗi và không báo lại các khu đã đủ điều kiện.

## Ràng buộc
- Không cờ bạc, không đổi tiền thật, không trao đổi giữa người chơi.
- Cơ quan vẽ giản lược, không dùng huy hiệu / phù hiệu thật; không có cơ chế "lót tay".
- Art vẽ mới bằng mã, không cắt từ ảnh tham khảo.

## Tiêu chí xong
- Test `phase19.spec.ts` đạt trên 5 cỡ màn hình; các test cũ liên quan vẫn đạt.
