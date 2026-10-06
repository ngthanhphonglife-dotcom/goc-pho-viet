# Phase 32 — Luật chung cho mọi người (bản 0.32.0)

Bước 4 của Lộ trình 2, kèm phần khắc phục tồn tại của Phase 31. Mục tiêu: người chơi **nhìn thấy** trên phố rằng ai vi phạm cũng bị xử lý — giám đốc đi xe hơi, tài xế taxi, tiểu thương, học sinh, cán bộ ngoài giờ, và cả chính mình — theo cùng một cách.

Mô phỏng giản lược cho vui: mức phạt là con số của trò chơi, không phải hướng dẫn pháp luật. Không bạo lực, không đút lót, không xin xỏ được; lực lượng làm đúng việc, nói năng ôn tồn.

## Khắc phục tồn tại của Phase 31

| Tồn tại | Đã xử lý |
|---|---|
| Chuyện chỉ tới buổi sáng | Có thêm **chuyện giữa buổi bán**: mỗi ngày 45% khả năng, vào một giờ ngẫu nhiên từ 9:00 tới 17:00 (ngoài chuyện buổi sáng). |
| Nhân vật chưa thật sự xuất hiện trên phố | Các chuyện về vi phạm giờ **diễn ra ngay trên phố**: người của lực lượng đi bộ tới chỗ người / xe vi phạm, làm việc, rồi rời đi. Các chuyện khác vẫn là bảng chữ + chân dung. |
| Hậu quả kéo dài chỉ tác động lượng khách | Thêm hai loại: **tiền tip** (vd. khách du lịch boa rộng tay +50% trong 2 ngày) và **giá nhập nguyên liệu** (vd. mối hàng tăng giá +12% trong 5 ngày, hoặc dậy sớm ra chợ đầu mối −6%). |
| 27 chuyện sẽ lặp | Thêm 6 chuyện (tổng 33): đoàn khách hỏi đường, cà phê hạt lên giá, thùng hàng của Cô Ba, xe hơi trước quầy, xe khách tràn xuống đường, Chú Tư nhờ nói giúp. Vẫn cần thêm ở các phase sau. |
| Chưa đưa vào mô phỏng cân bằng | Mô phỏng (`npm run sim`) có mô hình chuyện đời sống; so với không có chuyện, tổng số ly 90 ngày lệch dưới 1% ở cả ba kiểu chơi. |

## Luật chung

- **Năm lỗi thường ngày**, mỗi lỗi một lực lượng phụ trách: đậu xe sai chỗ và băng qua đường sai chỗ (Cảnh sát giao thông); lấn chiếm vỉa hè và xả rác (Trật tự đô thị); gây ồn sau 21 giờ (Công an phường).
- **Một cách tính cho mọi người:** lần đầu trong 14 ngày → nhắc nhở; tái phạm → phạt; lần thứ ba trở đi → phạt gấp đôi và lập biên bản. Riêng học sinh: nhắc nhở và báo về nhà trường, không phạt tiền.
- **12 "người" đủ tầng lớp** có thể vi phạm: anh Quân giám đốc (xe hơi), bà chủ tiệm vàng (xe hơi), tài xế taxi, shipper Minh, một cán bộ phường ngoài giờ, Cô Ba, Chú Tư, khách du lịch, nhân viên văn phòng, học sinh, chú hàng xóm về hưu, và người chơi.
- **Vụ tự phát:** từ 7:00 tới 21:30, cứ khoảng 2,5–5,5 giờ (giờ trong game) lại có một người / xe trên phố phạm lỗi, chọn đều trong mọi tầng lớp. Sau 21 giờ là lỗi gây ồn.
- **Cảnh trên phố:** xe đậu sát lề hoặc người đứng trên vỉa hè có biển đỏ ghi tên lỗi → người của lực lượng đi bộ tới → làm việc vài giây, biển đổi thành kết quả ("Nhắc nhở", "Phạt 300.000đ"…) → xe dời đi, ai về việc nấy. Có thông báo ghi rõ ai, tầng lớp nào, lỗi gì, kết quả.
- **Người chơi cũng vậy:** bị phạt thì trừ tiền (không bao giờ âm) và −1 uy tín. Đợt kiểm tra vỉa hè sẵn có (Phase 18) cũng ghi vào cùng một cuốn sổ.
- **Sổ trật tự khu phố** (mở từ Khu hành chính phường): tổng số vụ và tiền phạt, bảng lỗi, 20 vụ gần nhất, và bảng "Ai đã bị xử lý" — nhìn là thấy tầng lớp nào cũng có tên.

## Drama từ luật chung

- *Thùng hàng của Cô Ba:* phụ cô dọn (cô quý hơn, không ai bị gì) / đứng nhìn / ra nói đỡ — nói đỡ cũng không được bỏ qua: "ai tôi cũng làm như nhau".
- *Xe hơi trước quầy:* nhờ sếp cũ dời xe, hay bán vội để anh bị lập biên bản ngay trước quầy mình.
- *Xe khách tràn xuống đường:* ra xếp xe, hay xin thông cảm rồi chính mình bị ghi sổ.
- *Chú Tư nhờ nói giúp* (sau khi chú bị phạt): không xin xỏ được, nhưng có thể phụ chú làm cho đúng.

## Sửa theo góp ý trong lúc làm

- **Xe trái cây đứng một mình, không ai bán:** thêm **Dì Chín** bán trái cây. 6 giờ sáng dì đẩy xe từ đầu phố ra, đứng bán cạnh xe cả ngày (chạm vào dì để nói chuyện), 18:30 đẩy xe về; ban đêm không còn xe đứng trơ trọi. Bài kiểm tra: `tests/fruit.spec.ts`.
- **Chưa có ngã ba / ngã tư và đèn giao thông:** chưa làm ở bản này. Đây là thay đổi lớn về tranh phố và cách xe chạy, đã ghi vào đầu việc của Phase 33 (cùng với xe của các lực lượng và việc xử lý xe vượt đèn).

## Kiểm tra

- `tests/phase32.spec.ts` — 4 bài × 5 cỡ màn hình: cảnh xử lý trên phố; cùng một luật cho 6 tầng lớp và người chơi; học sinh; hết 14 ngày tính lại; sổ trật tự; vụ tự phát; chuyện giữa buổi; lựa chọn dẫn tới xử lý trên phố; tiền tip và giá nhập; lưu – tải; dữ liệu hỏng; tiếng Anh; xoay ngang; mặc định tắt cho bài cũ.
- Bài cũ (iPhone 15): Phase 17, 18, 24, 28, 30, 31.
- Lỗi tìm ra khi kiểm tra và đã sửa: hai vụ xảy ra chồng nhau thì vụ đang dựng cảnh không được ghi sổ.

## Còn tồn tại

- Mới có **3 lực lượng** và họ **đi bộ** tới; chưa có xe của lực lượng (xe tuần tra, xe tải nhỏ của trật tự đô thị) — đó là Phase 33.
- Người vi phạm phần lớn là **hình đại diện** (xe đậu, người đứng có biển lỗi); chưa có hoạt cảnh riêng cho từng lỗi (vứt rác, băng qua đường).
- **Chưa có ngã ba / ngã tư và đèn giao thông** (góp ý 06/10) — làm ở Phase 33.
- Xe đang chạy chưa bị xử lý (vượt đèn, không đội nón bảo hiểm); mới có xe đậu.
- Dì Chín mới đứng bán và đẩy xe; chưa mua được trái cây của dì, xe chưa có hình người đẩy riêng.
- Anh Quân, bà chủ tiệm vàng… mới là cái tên trong sổ và chiếc xe; chưa phải nhân vật có đời sống riêng (Phase 34–35).
- Tần suất vụ tự phát và mức phạt là ước lượng; cần người chơi thật thử (Phase 39).
- Mức tiền trọ 350.000đ/tuần vẫn cần người chơi thật thử.
