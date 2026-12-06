# Góc Phố Việt

Game mô phỏng đời sống và quản lý quầy cà phê ở khu phố Hiên Nhà. Bạn điều hành một xe cà phê nhỏ: đi mua nguyên liệu, pha chế, phục vụ khách, làm giấy tờ với phường, nâng cấp quầy, kết bạn với hàng xóm và mở rộng ra các khu mới của phố. Chạy trên trình duyệt (PWA), chơi được cả màn hình dọc và ngang, có Tiếng Việt và English.

**Phiên bản web hiện tại: 0.77.0.** Bản app trên App Store đánh số riêng (đang phát hành: 1.12, tương ứng web 0.72.1).

- **Chơi trên web: ĐÃ ĐÓNG từ 06/12/2026** (https://goc-pho-viet.netlify.app/ là trang giới thiệu game cho nhà phát triển, phong cách game: ảnh, tính năng, trang Hướng dẫn chơi, nhật ký cập nhật, nút App Store, liên hệ; cùng trang hỗ trợ và chính sách riêng tư). Game chỉ có trên App Store. Mở lại: xem ghi chú đầu `netlify.toml`.
- **Bản app iOS:** [Góc Phố Việt trên App Store](https://apps.apple.com/us/app/g%C3%B3c-ph%E1%BB%91-vi%E1%BB%87t/id6819031562) (trả phí). Mỗi bản mới tự lên TestFlight trước khi gửi duyệt (xem mục [Phát hành](#phát-hành)).

## Game có gì (đến bản web 0.77.0)

| Nhóm | Nội dung |
|---|---|
| **Khu phố** | Phố Hiên Nhà (cây bằng lăng tím, bồn hoa giấy) dài khoảng 8.800 đơn vị, vẽ nhiều lớp parallax, camera kéo và theo nhân vật, ngày đêm 6 khung giờ, nắng / mây / mưa nhẹ / mưa lớn |
| **Đồ hoạ có chiều sâu** | Khu quầy cà phê vẽ nhìn chéo từ trên: xe cà phê, mái che, bàn ghế, ghế dài, thùng rác, bảng menu, chân cột có mặt trên, mặt bên và bóng đổ; vỉa hè lùi vào trong; người bán thấy rõ sau quầy. Mọi khối vẽ có mặt sáng – tối theo nắng chiếu từ trên bên trái; biển hiệu, gờ tường, mái hiên, bậu cửa có độ dày và bóng đổ; cửa sổ và lòng tiệm lõm vào tường; máy lạnh, quầy là khối hộp; đồ vật có bóng đổ mềm; bó vỉa có mặt trên và mặt đứng; dãy nhà xa có hơi sương |
| **Bản đồ & khu vực** | Khu hành chính (mở sẵn), Chợ Hiên Nhà (uy tín Lv.2), Công viên (Lv.3), Bờ sông (Lv.4); có thể dời quầy sang chợ, công viên, bờ sông để bán, mỗi nơi đông khách theo giờ khác nhau |
| **Cốt truyện mở đầu** | Chọn nhân vật nam / nữ; màn mở đầu 5 cảnh: văn phòng → nghỉ việc → mua xe → tìm chỗ bán ở phố Hiên Nhà → đặt tên thương hiệu xe cà phê (tên hiện trên thân xe). Bỏ qua được bất cứ lúc nào |
| **Bắt đầu từ số 0** | Tiền trọ hằng tuần, mượn mẹ không lãi, vay Quỹ tín dụng phường (hư cấu), mua chịu ở tạp hoá Cô Ba khi cạn vốn, Sổ thu chi, nhắc việc. Không bao giờ "chết ván": luôn có đường làm lại |
| **Sự kiện đời sống** | Mỗi ngày có thể có chuyện ngoài ý muốn hợp với hoàn cảnh người chơi (tiền trọ, điện, nợ, hàng xóm...); chuyện nào cũng phải chọn cách xử lý và để lại hệ quả. Khất tiền trọ 3 tuần liền thì bị lùi giờ mở quầy |
| **Luật chung & các lực lượng** | Ai vi phạm cũng bị xử lý (xe hơi, taxi, tiểu thương, cả người chơi), có Sổ trật tự khu phố; 7 lực lượng (cảnh sát giao thông, trật tự đô thị, công an phường, quản lý thị trường, y tế 115, cứu hoả 114, điện lực) đi xe riêng, có lịch làm việc. Mô phỏng giản lược, mức phạt là của trò chơi |
| **Cư dân có bộ óc** | Mỗi người trên phố có nhu cầu tăng theo giờ (đói, thèm cà phê, mệt, muốn nói chuyện) và tự chọn việc: tự ghé quầy xếp hàng, ghé tạp hoá mua đồ ăn, dừng lại trò chuyện với người quen (có bong bóng câu nói), mệt thì về sớm; nhớ quán phục vụ ra sao và kể lại cho người khác (lời khen / chê đổi uy tín); chạm vào người để biết họ đang nghĩ gì |
| **Các tầng lớp trên phố** | Người qua đường thuộc các nhóm có giờ ra đường và thói quen riêng: công nhân đi ca, nhân viên văn phòng và doanh nhân vừa đi vừa nghe điện thoại, sinh viên và học sinh đi thành cặp, shipper vội, khách du lịch dừng chụp ảnh, cô Út đồng nát rao mua ve chai, bà Tư bán xôi rao và mời người đi đường; chú Bảy xe ôm chờ khách sát lề, chở khách đi rồi quay lại |
| **Nhân vật có vai trò** | Bà Tám chủ trọ, anh Khoa (xe cà phê đầu phố), cô Hai mối hàng, chị Hạnh Quỹ tín dụng, anh Quân sếp cũ và đồng nghiệp cũ; mỗi người có mức tin cậy 0–5 đổi theo cách cư xử và tác động lâu dài tới tiền trọ, lượng khách, giá nhập, phí vay, tiền tip; bảng "Người làm ăn với quán" mở từ Sổ thu chi |
| **Bánh mì** | Bánh mì chả (30.000đ, có từ đầu) và bánh mì ốp la (uy tín Lv.2) làm trên quầy riêng: kéo ổ bánh vào lò nướng, chờ vàng giòn rồi lấy ra (sớm thì mềm, lâu thì cháy), kéo dao dọc ổ để xẻ, quệt pa-tê qua lại, kẹp chả lụa, đồ chua, giữ tay rưới tương ớt tới vạch, chiên trứng trong chảo, gói giấy, đưa khách; nguyên liệu mới bán ở tạp hoá; khách gọi bánh mì nhiều vào buổi sáng |
| **Đơn giao hàng** | Uy tín Lv.2 thì đăng ký bán trên ứng dụng giao đồ ăn ĂnNgay (tên hư cấu, miễn phí): 07:00–21:00 có đơn mới báo "Ting!", nhận hoặc từ chối trong bảng Bán hàng; pha sẵn món lên khay, shipper tới quầy đúng giờ tự lấy; ứng dụng giữ 20% tiền món; món ngon, đúng giờ thì được 5 sao và có nhiều đơn hơn; shipper chờ quá 15 phút thì huỷ đơn, 1 sao, uy tín −2; người phụ biết pha sẵn món cho đơn sắp tới giờ; tổng kết ngày có dòng đơn giao hàng |
| **Khách quen "như mọi khi"** | Tám khách quen tên hư cấu (chị Thu, bé Vy, anh Tài, cô Hoa và bạn của họ), mỗi người một món ruột; ghé đủ 3 lần thì thành khách quen, lần sau chỉ nói "Như mọi khi nha!" và người bán phải chọn đúng món (hoặc giở Sổ tay khách quen); nhớ đúng, pha ngon thì thân hơn: boa nhiều hơn, quán đông hơn chút, đủ thân thì dẫn bạn tới thành khách quen mới; nhầm món hoặc để khách bỏ về thì bớt thân; người phụ không đoán thay được |
| **Món của quán** | Uy tín Lv.2 thì tự phối món riêng (tối đa 2 món) trong Quầy hàng › Món của quán: chọn nền (cà phê đậm, cà phê nhẹ, trà), thêm vị (sữa đặc, sữa tươi, đường, tắc, đào), kiểu (đá, lắc, đá bào, nóng); món được chấm 1–5 sao kèm lời nhận xét, có vốn mỗi ly và giá phải chăng gợi ý; đặt tên, định giá 15.000–45.000đ; pha thử một ly trên quầy (các bước ghép từ thao tác thật) rồi ghi lên bảng phấn: tấm giấy "Món của quán" treo trên bảng phấn ngoài phố, khách gọi theo độ ngon và giá; món lạ miệng hay quá đắt thì ít người gọi, khách uống xong không vui |
| **Thời tiết lớn** | Bão (chiều tối mưa lớn, gió thổi mưa xiên), ngập nước (buổi sáng, nước trên đường), nắng nóng gay gắt (gần 40°C, phố ngả vàng cam) theo lịch cố định, cách nhau 6–10 ngày, bão kéo theo ngập sáng hôm sau; bản tin báo trước 2 ngày (toast, dấu "!" trên ô thời tiết), chuẩn bị trong bảng Dự báo: chằng mái che, căng bạt, kê cao hàng, bao cát, thuê dù và quạt phun sương, đặt thêm đá; không chuẩn bị thì mái che hỏng (−150.000đ, đổ ly trên khay), hàng ướt (mất 30%), khách đứng nắng mau mệt; bão, ngập vắng khách, khách gọi đồ nóng; nắng gắt khách thèm đồ đá; hàng xóm giúp nhau: phụ Cô Ba chằng mái, phụ Chú Tư đẩy xe và mời trà nóng, đặt bình trà đá miễn phí |
| **Hội chợ cuối tuần** | Tối Chủ Nhật (từ ngày 7) 16:00–22:00 phố Hiên Nhà thành phố đi bộ: xe cộ tạm tránh, năm gian hàng dựng dưới lòng đường có mái sọc, dây cờ; đăng ký gian riêng 50.000đ ở Quầy hàng › Hội chợ cuối tuần (quầy treo cờ, cắm biển "Gian hội chợ", khách đông hơn 60%); gian trò chơi miễn phí 3 lượt mỗi tối: ném vòng (bấm khi kim vào vùng xanh) và đoán món theo nguyên liệu, mỗi điểm một vé; 22:00 trao giải: "Gian hàng được yêu thích" (bán từ 12 ly, khách vui từ 70%: uy tín +5), "Khéo tay" (từ 4 vé: uy tín +2); bão thì hoãn; không có tiền thật, không may rủi |
| **Phòng trọ và sức khoẻ** | Thanh sức khoẻ dưới đồng hồ: hao dần theo giờ, mỗi ly tự tay pha tốn thêm, nắng gắt mau mệt; dưới 40 thì "hơi mệt" (rót, xay chậm còn 80%, khó canh vạch), dưới 15 "kiệt sức" (65%), cạn sức thì phải ngồi nghỉ 45 phút; về phòng trọ ở đầu phố (hoặc chạm thanh sức khoẻ): chợp mắt 45 phút (2 lần một ngày), ăn cơm bình dân 35.000đ giờ trưa và tối; sắm 7 món cho phòng (nệm mới, quạt máy, rèm cửa, đèn ngủ, tranh, chậu cây, kệ sách) hiện ngay trong hình căn phòng, tăng tiện nghi; sáng ra sức khoẻ = 80 + tiện nghi, hôm qua kiệt sức thì trừ 10 |
| **Giấc mơ có mặt bằng** | Mặt bằng "CHO THUÊ" giữa phố Hiên Nhà (chạm vào, hoặc Kế hoạch lớn › Giấc mơ): đủ uy tín Lv.4, đã đăng ký hộ kinh doanh và dành dụm 8.000.000đ thì ký hợp đồng thuê (cọc 2 tháng + sửa sang); thợ sửa 2 ngày (giàn giáo, băng rôn "Đang sửa sang"); khai trương: lời chúc của hàng xóm, người phụ, khách quen, mẹ gọi điện, uy tín +10; màn kết nhìn lại chặng đường theo lý do nghỉ việc, số ngày, số ly, khách quen, món của quán; rồi chơi tiếp: quán có bảng hiệu tên quán, mái hiên sọc, đèn, bàn ghế; khách đông hơn 25% (ngày khai trương 50%), chờ lâu hơn 30%; tiền thuê 600.000đ mỗi sáng thứ Hai, thiếu thì ghi nợ |
| **Quán có bàn ghế** | Khách nhận ly xong có khi ngồi lại (ngồi thật trên ghế đẩu cạnh xe): 2 ghế quanh bàn đỏ, thêm 2 khi nâng cấp bàn ghế, 2 nữa ở mức cao nhất, 4 ghế trước quán có mặt bằng; ngồi một lúc thì có khi gọi thêm một ly (bong bóng món, thanh chờ): mang ra bàn từ khay hoặc pha ngay cho bàn trong bảng Đơn hàng › Bàn ghế; chờ lâu quá thì đứng dậy về (không mất uy tín); khách đi để lại ly bẩn trên bàn, phải dọn mới có người ngồi, bàn bẩn làm khách đang xếp hàng ngại (kiên nhẫn ×0,9); người phụ trong ca tự mang ra bàn và dọn bàn; tổng kết ngày có dòng khách ngồi lại, ly mang ra bàn, bàn đã dọn |
| **Quán đối diện** | Từ ngày 10, quán đủ uy tín Lv.3 thì anh Khang dựng ki-ốt "Phố Mới Coffee" ở vỉa hè bên kia đường (2 ngày). Khai trương mua 1 tặng 1, có tuần đồng giá 15K: một phần khách vãng lai băng qua vạch (chờ đèn đi bộ) sang bên đó; khách quen không bỏ quán. Giữ khách bằng uy tín, khách quen, thẻ tích điểm (150.000đ), bánh quy tặng kèm (80.000đ/ngày). Chuyện với Khang: chào hỏi, đồng giá, máy pha hư nhờ giúp, rồi bắt tay mỗi quán một gu. Chạm vào ki-ốt để xem bảng Quán đối diện; tổng kết ngày ghi số khách sang bên đó |
| **Chương 2 của câu chuyện** | Sau khai trương quán có mặt bằng, bốn chuyện lần lượt tới: mẹ lên thăm quán mới (dẫn mẹ đi chào hàng xóm, mời mẹ ở lại phụ quán, hay ngồi lại xin lỗi mẹ), chị Vy đồng nghiệp cũ ghé tâm sự chuyện nghỉ việc, anh Quân sếp cũ mời mở chuỗi quán, rồi ngã rẽ: mở chuỗi (khách đông hơn 8%, mỗi thứ Hai nhận 400.000đ tiền thương hiệu), giữ quán nhỏ sống chậm (khách chờ lâu hơn 15%), hay về quê mở quán cho mẹ trông (mỗi thứ Hai gửi lên 250.000đ). Màn kết chương 2 ghép theo những gì đã chọn (mẹ, chị Vy, Khang bên kia đường, khách quen); xem lại trong bảng mặt bằng. Sau đó vẫn chơi tiếp |
| **Sổ ảnh kỷ niệm** | Túi đồ › Sổ ảnh: khoảnh khắc đáng nhớ tự dán vào sổ thành ảnh kiểu polaroid vẽ bằng mã (ly đầu tiên, ly thứ 100 và 1.000, khách quen đầu tiên có chân dung, uy tín Lv.3 / Lv.5, đêm hội chợ, qua cơn bão / ngày ngập / trưa nắng gắt, ngày khai trương, bắt tay với Khang, mẹ lên thăm, ngã rẽ). Chạm ảnh để xem lớn, đọc lời kể, viết ghi chú dưới ảnh. Tự chụp góc phố lúc đang chơi (tối đa 9 tấm, lưu riêng trên máy, không gửi đi đâu), bỏ được ảnh tự chụp |
| **Phố đổi thay theo năm tháng** | Khu phố lớn lên cùng quán (một năm trong game là 28 ngày): ngày 8 tổ dân phố trồng hàng cây bên kia đường (phụ trồng được uy tín), năm sau cây lớn, năm sau nữa thành tán rợp; Cô Ba có cháu nội (xe nôi trước tạp hoá), sửa tạp hoá (giàn giáo 2 ngày rồi mái hiên mới, chậu hoa); anh Tài đổi sang lái xe buýt tuyến 08; có thêm xe hoa; bé Vy chuyển nhà vào Đà Lạt (không còn ghé quán); Chú Tư sơn lại tiệm (bảng hiệu mới có rửa xe); có thêm tiệm bánh (mang tên chị Vy nếu chị đã nghỉ việc ở chương 2). Chuyện người quen kể bằng chuyện đời sống, đổi thay khác lên báo buổi sáng; Bản đồ khu phố có mục "Phố đổi thay"; Sổ tay khách quen có tin mới; Sổ ảnh có thêm hai khoảnh khắc |
| **Thực đơn theo buổi** | Buổi sáng (5:00–11:00) xôi đậu xanh 15K (có từ đầu, tính theo hộp); buổi trưa (11:00–16:00) nước cam 25K (Lv.2); buổi tối (16:00–24:00) sữa chua đá 22K (Lv.2) và chè đậu đỏ 20K (Lv.3). Món của buổi nào chỉ có khách gọi trong buổi đó (cả đơn giao hàng, xe thứ hai); sáng khách chuộng cà phê, trưa chuộng trà. Bảng phấn treo trên quầy tự đổi theo giờ. Tạp hoá Cô Ba bán thêm xôi nấu sẵn, đậu xanh hành phi, cam sành, sữa chua hũ, đậu đỏ nấu, nước cốt dừa. Quầy pha bày đồ của món đang làm: xới xôi, rắc đậu xanh; vắt cam vào bình lắc; cho hũ sữa chua; múc đậu đỏ, rưới nước cốt dừa |
| **Chạy mượt trên máy yếu** | Không vẽ những thứ nằm ngoài khung nhìn (người, xe, đồ vật, ô nền phố), đi tới đâu vẽ tới đó. Chế độ nhẹ (Cài đặt): phố bớt một nửa người qua lại và xe, không có cánh hoa bay, hiệu ứng ít hơn. "Tự chỉnh theo máy" thêm hai bậc: hạ hết chất lượng hình mà vẫn giật thì chuyển 30 khung hình, rồi bật chế độ nhẹ. Bảng đo hiệu năng có thêm số hình đang vẽ. Khung hướng dẫn cho người mới ngắn gọn hơn, chạm tên bước để thu gọn |
| **Cân bằng lại (lộ trình 5)** | Mô phỏng kinh tế tính thêm món theo buổi (giá từng buổi), quán đối diện kéo bớt khách vãng lai và ba con đường chương 2. Ba con đường cân nhau hơn: sống chậm thì ly ngon được khách tip thêm 1.000đ, về quê nhận 300.000đ mỗi tuần (trước 250.000đ), mở chuỗi giữ nguyên. Chạy lại toàn bộ test |
| **Chợ đầu mối sáng sớm (phase 53, 0.68)** | Từ uy tín Lv.2 (mở chợ Hiên Nhà), bảng Tổng kết ngày có nút "Dậy 5:00 đi chợ đầu mối": mua hạt Tây Nguyên / Cầu Đất, sữa tươi, tắc, cam, bánh mì lò sáng nay, rẻ hơn tạp hoá; mặc cả 2 lần mỗi chuyến (65% được giảm 10%, mỗi lần mất 10 phút); đi chợ mất 45 phút đầu ngày (quán mở lúc 06:45). Hàng chợ là lô riêng trong kho, dùng trước: ly pha bằng hàng ngon lên hạng (ly khá thành ngon; hạt Cầu Đất cả ly dở cũng khá lên); hàng tươi quá hạn (bánh mì 1 ngày, sữa / trái cây 2 ngày) thì hỏng. Kho hiện phần hàng chợ và hạn dùng |
| **Rang xay tại quán (phase 54, 0.73)** | Từ uy tín Lv.3, bảng Tổng kết ngày có nút "Dậy sớm rang cà phê": mua hạt xanh 62.000đ một mẻ 500 g (rẻ hơn hạt rang sẵn 110.000đ), chọn rang vừa hoặc rang đậm, canh kim chạy trên thang màu hạt rồi "Ra lò". Vào vùng xanh đậm là hoàn hảo (hạt lên hạng 2), vùng nhạt là khá (hạng 1), ra sớm thì hạt sống, ra muộn thì cháy (hạt thường). Mỗi mẻ mất 25 phút đầu ngày, tối đa 3 mẻ. Kho ghi "Tự rang". |
| **Dạy nghề (phase 55, 0.74)** | Từ uy tín Lv.3, bảng Người phụ quán có nút "Dạy nghề". Kèm người phụ học 3 bài (pha phin, máy pha và đánh sữa, pha lạnh): mỗi người mỗi ngày một bài, 40 phút, cần tay nghề 1 / 2 / 3. Mỗi bài cộng kinh nghiệm, thêm 6% ly Tuyệt hảo và bớt 5% thời gian pha. Lớp pha cà phê cho người trong phố mỗi tuần một lần: 90 phút và 200 g hạt, đổi lại khoảng 12 uy tín (thêm 4 cho mỗi người phụ đã thạo việc). Không thu tiền. |
| **Bảng gọn cho điện thoại (0.69)** | Mọi bảng trong game: chữ tối thiểu 11 px, nút bấm tối thiểu 40 px, thanh kéo dày hơn, ô nhập không bị iOS phóng to. Không đổi luật chơi. |
| **Dụng cụ pha chế dễ nhận ra (0.70)** | Vẽ lại phin (đặt trên ly), tay cầm máy pha, bột cà phê, cây nén, muỗng khuấy, thớt, bình lắc, chồng ly, khay giao món cho giống đồ thật. |
| **Quầy pha giống quầy thật (0.71)** | Kệ gỗ đựng hũ, mặt inox đặt máy, thảm pha ở giữa, thanh gỗ phía ngoài; quầy bánh mì có thớt gỗ sáng phủ kín khoảng giữa. Chỉ đổi giao diện. |
| **Pha dễ hiểu hơn, hướng dẫn gọn (0.67, theo nhận xét App Store)** | Quầy pha: dòng gợi ý to, rõ, đang rót thì báo "Tới vạch rồi, thả tay ra!" / "Quá vạch rồi"; đồ món này không dùng thì mờ đi; nút "?" xem lại cách pha; ly chưa đạt thì hiện lời khuyên cụ thể cho lần sau (không đóng ngay); 10 ly đầu khách dễ tính hơn. Hướng dẫn đầu game: lời ngắn, Chú Tư nói ít, mẹo lần đầu mỗi bảng chỉ một câu, mẹo cách pha khi mở quầy lần đầu |
| **Người phụ quán** | Bốn người phụ (Mai, Tú, Ngân, chị Hạnh), mỗi người một tính cách và điểm mạnh; xếp ca sáng, chiều tối hoặc cả ngày (cùng lúc tối đa 2 người); trong ca họ đứng cạnh xe, tự pha món khách đang chờ và giao ly; trả công theo ca hôm nào có làm; làm nhiều thì lên tay nghề (5 mức); từ tay nghề 2 rảnh là tự pha sẵn món bán chạy lên khay, từ tay nghề 3 tự nhận đơn giao hàng làm được, từ tay nghề 4 nhớ món "như mọi khi" của khách quen và chạy qua tạp hoá mua bù hàng sắp hết (phase 63–64, 0.76–0.77) |
| **Điểm danh và nhiệm vụ sự kiện (phase 63, 0.76)** | Đầu Sổ nhiệm vụ có dải điểm danh 7 ngày thật (tiền, nguyên liệu, uy tín; bỏ lỡ một ngày vẫn giữ chuỗi; chấm đỏ trên nút Nhiệm vụ; lưu trên máy, không thông báo đẩy). Mỗi sự kiện (Lễ hội Hiên Nhà, Trung Thu, Tết) và mỗi mùa có bộ nhiệm vụ riêng, mục tiêu theo cấp uy tín, thưởng lớn hơn việc hằng ngày, hết sự kiện thì mất |
| **Xe cà phê thứ hai** | Mua thêm một xe nhỏ đặt ở chợ, công viên hoặc bờ sông, giao một người phụ trông; trong ca xe tự bán theo lượng khách của khu và tay nghề người trông, dùng chung kho nguyên liệu; tổng kết ngày tách riêng phần xe hai, có phí giữ xe; thấy xe hai và người trông trên phố |
| **Tiêu tiền cuối game** | Thuê người phụ quán, mua xe thứ hai, góp sức xây dựng phố (6 công trình) |
| **Kinh doanh** | Kho nguyên liệu, công thức, quầy pha toàn màn hình như ngoài đời (khách đứng trước quầy gọi món; có máy xay cà phê, máy pha espresso có vòi đánh sữa, ấm siêu tốc, máy xay đá bào, máy dập nắp ly; pha bằng phin hoặc bằng máy; kéo ly ra thảm, đặt phin, múc từng muỗng; kéo ấm, sữa, bình trà tới rồi giữ tay để rót tới vạch; chờ phin nhỏ giọt rồi nhấc; xoay tròn để khuấy, kéo lên xuống để lắc; đưa ly tận tay khách; sai, thiếu, rót lệch hay tràn thì ly kém ngon), khách hàng có hàng chờ và hẹn giờ, giao món – nhận tiền – tip, mua nguyên liệu ở tạp hoá Cô Ba, tổng kết cuối ngày; quầy pha vừa khít các iPhone từ SE đến 16 Pro Max, kể cả tai thỏ |
| **Mùa & sự kiện** | Một năm trong game 28 ngày, 4 mùa (Thu, Đông, Xuân, Hạ mùa mưa) đổi thời tiết, lượng khách và món của mùa; 3 dịp lễ (Lễ hội Hiên Nhà, Trung Thu, Tết Nguyên Đán) có quà và đồ trang trí giới hạn; bảng Lịch mùa xem các mốc sắp tới |
| **Hướng dẫn** | Đặt tên người chơi và tên quán; Chú Tư dẫn qua 4 bước (mua, pha, bán ly đầu, hết Ngày 1); mẹo lần đầu cho từng bảng; xem lại hướng dẫn trong Cài đặt |
| **Hiệu ứng** | Khói cà phê, lá và cánh hoa rơi, đồng tiền bay khi bán, nét mặt khách, hiệu ứng pha chế, pháo giấy khi lên cấp, đèn trang trí sáng ban đêm, mưa loang trên mặt đường |
| **Tiến trình** | Uy tín Lv.1–5, mở khoá món và khách mới, nhiệm vụ chính / phụ / hằng ngày, nâng cấp quầy Lv.1 → Lv.4, trang trí quầy (di chuyển / xoay / xoá), thành tựu, hồ sơ người chơi, túi đồ |
| **Thế giới sống** | NPC có lịch trình theo giờ và biết tìm đường, người qua đường, xe cộ, xe buýt, phản ứng với thời tiết, quan hệ thân thiết với từng NPC, quà tặng, câu chuyện cá nhân, nhật ký |
| **Cơ quan, đơn vị** | Ngoài khu hành chính phường còn có phòng giao dịch Ngân hàng Hiên Nhà (mở tài khoản cho khách quét mã, gửi tiết kiệm có lãi), Điện lực (hợp đồng mua điện cho máy pha chạy điện, tiền điện tự trả mỗi tuần), Đội quản lý thị trường cạnh chợ (đăng ký niêm yết giá, kiểm tra thì được ghi nhận chấp hành tốt), Trường tiểu học (ủng hộ quỹ khuyến học mỗi tuần); mỗi nơi có trụ sở và giờ làm riêng, ngân hàng mở cả sáng Thứ Bảy. Tên hư cấu, mô phỏng giản lược |
| **Thương hiệu quán** | Độ nhận biết (bao nhiêu người biết tên quán) tăng theo từng ly bán, ly in tên, tờ rơi, bảng hiệu và phai dần nếu lâu không thấy quán; tiếng tăm lên xuống theo khách vừa ý / bỏ về, đủ tốt thì có tin đồn tốt, đủ xấu thì có tin đồn xấu; bảng gỗ sơn tên quán và hộp đèn treo trên mái che; khách quen theo thương hiệu làm khách ghé đông hơn tới 15%. Mở từ bảng Uy tín Tin đồn cùng loại cách nhau ít nhất 4 ngày. |
| **Tuyến truyện dài** | Sáu tuyến nhiều chương: Tiệm sách cuối phố (anh Hoàng), Đêm văn nghệ cuối phố (Lan, Nam), Phố Hiên Nhà trong sổ vẽ (Mai), Hộp đồ nghề của ba (Chú Tư), Tạp hoá đầu ngõ (Cô Ba), Trạm nghỉ của shipper (Minh). Mỗi chương một lựa chọn; mỗi tuyến 3 kết khác nhau, kết cho uy tín, độ nhận biết, khách đông hơn và một món quà hiện ra trên phố (kệ sách, sân khấu nhỏ — buổi tối Lan lên hát có tiếng hát và tiếng vỗ tay, giá tranh…). Xem ở Nhật ký hàng xóm → Tuyến truyện dài |
| **Quy định đời thật (đơn giản hoá)** | Giấy phép và giấy tờ bán hàng, các cơ quan phường có giờ làm việc, thuế hằng tuần, công an phường và đoàn kiểm tra đi tuần, nhắc nhở hoặc xử phạt khi thiếu giấy tờ |
| **Âm thanh** | Nhạc nền lo-fi đổi theo giờ, thời tiết và dịp lễ; âm môi trường nhiều lớp (tiếng phố, xe cộ, gió, nước, chim, dế, sấm); tiếng từng thao tác pha chế. Nhạc nền, âm môi trường và hiệu ứng đều tự tổng hợp bằng Web Audio, không dùng file nhạc nào. Lồng tiếng nhân vật đang tạm tắt (`VOICE_ENABLED = false` trong `src/core/Voice.ts`); muốn bật lại thì chạy `tools/voice/gen.py` để tạo lại file giọng nói trước |
| **Lưu game** | 3 ô lưu có ảnh thu nhỏ, tự lưu, sao lưu tự động mỗi sáng (giữ 3 ngày), xuất / nhập file `.json` có mã kiểm tra, khôi phục và xoá có xác nhận; save của bản cũ vẫn dùng được |
| **Cài đặt & trợ năng** | Chất lượng hình Thấp / Vừa / Cao, 30 / 60 khung hình, cỡ chữ, tương phản cao, giảm chuyển động, hỗ trợ mù màu, Tiếng Việt / English (khoảng 1.050 câu), âm lượng nhạc / hiệu ứng / môi trường |
| **Kinh tế** | Bảng số chung `src/data/economy.ts`, lãi mỗi ly 53–77%, chi phí cố định mỗi ngày, trần khách và trần uy tín mỗi ngày, chống lỗi tiền; mô phỏng 90 ngày bằng `npm run sim` |
| **Hiệu năng** | Bộ đo khung hình, tự hạ chất lượng khi máy chậm, nút "Đo hiệu năng máy này" trong Cài đặt |

Không có quảng cáo, không đổi tiền thật, không tài khoản người dùng. Chính sách quyền riêng tư nằm ở `public/privacy.html`.

## Công nghệ

- **TypeScript** + **Vite** (bản dựng web), **PixiJS** vẽ thế giới, giao diện (Master UI) viết bằng **HTML/CSS**.
- Art vector gốc (SVG) được **Python** (`tools/art`) vẽ và xuất ra `public/art`.
- Kiểm thử bằng **Playwright** trên 5 cỡ màn hình; mô phỏng kinh tế bằng `tools/sim`.
- Đóng gói app iOS bằng **Capacitor**.

## Chạy trên máy

```
npm install
npm run dev        # http://localhost:5173/goc-pho-viet/
npm run build      # kiểm tra kiểu và ra thư mục dist/
npm run preview    # chạy bản đã build tại cổng 4173
npm test           # Playwright: 5 màn hình (cần Chromium)
npm run sim        # mô phỏng kinh tế 90 ngày → docs/balance/SIMULATION.md
```

Các test chạy theo từng phase (`tests/phaseNN.spec.ts`, đến `phase34`, cộng `minds035`, `classes035`, `street037`, `phase36`, `phase37`, `phase38`, `story042`, `phase41`, `phase42`, `phase43`, `phase44`, `phase45`, `phase46`, `phase47`, `phase48`, `phase49`, `phase50`, `phase51`, `brew047`, `full052` (bật hết tính năng cùng lúc), `phase56`, `phase57`, `phase58`, `phase59`, `phase60`, `phase61`, `phase62`, `phase63`, `phase64`, `phase64`, `fix067`, `phase53`, `phase54`, `phase55`, `devices0751`, `devices0751b`, `devices0751c`, `devices0751d`) cộng với `audio.spec.ts` và `ui-layout.spec.ts` (bố cục dọc / ngang). Có thể trỏ tới Chromium riêng bằng biến môi trường `PW_CHROMIUM`.

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `src/app` | Khởi động game (`Boot.ts`) |
| `src/core` | Trạng thái và luật chơi: `GameState`, thời gian, thời tiết, mùa (`Seasons`), kinh doanh, uy tín, nâng cấp, trang trí, giấy tờ, kiểm tra, khu vực, thành tựu, hướng dẫn (`Tutorial`), lưu game (`save`), cài đặt, đo hiệu năng (`Perf`), nhạc, âm môi trường (`Ambience`) và hiệu ứng âm thanh |
| `src/world` | Khu phố vẽ bằng PixiJS: thế giới và camera, nhân vật, khách, người qua đường, xe cộ, tuần tra, tìm đường, ánh sáng và thời tiết |
| `src/ui` | Master UI: HUD, nhiệm vụ, menu phải, thanh dưới, popup, toast, hội thoại, điều khiển |
| `src/screens` | Các bảng chức năng: bản đồ, cửa hàng, đơn hàng, quầy, nâng cấp, trang trí, túi đồ, quan hệ, uy tín, nhiệm vụ, giấy tờ, tổng kết ngày, lịch mùa, ván đã lưu, đo hiệu năng |
| `src/data` | Dữ liệu game: vật phẩm, hội thoại, câu chuyện, lịch NPC, khu vực, giấy tờ, trang trí, mùa và sự kiện, bảng kinh tế (`economy.ts`) |
| `src/i18n` | Bản dịch English (`en.ts`) và hàm đổi ngôn ngữ; câu chưa dịch hiện nguyên tiếng Việt |
| `src/sim` | Bộ mô phỏng kinh tế dùng cho `npm run sim` |
| `src/version.ts` | Số phiên bản hiển thị ở Menu chính, tăng mỗi phase |
| `public/art` | Art vector gốc: nhân vật, khu phố theo lớp, vật phẩm, đồ trang trí, xe cộ, icon giao diện |
| `public/fonts`, `public/icons` | Font Be Vietnam Pro và icon app / PWA |
| `public/voice` | Không còn trên kho mã (đã gỡ vì lồng tiếng tạm tắt); chạy `tools/voice/gen.py` để tạo lại khi cần bật lồng tiếng |
| `tools/art` | Script vẽ art bằng Python |
| `tools/voice` | Script tạo giọng nói (`gen.py`) |
| `tools/i18n` | Trích chuỗi và dựng bản dịch (`extract.py`, `build.py`, `en.json`) |
| `tools/sim` | Chạy mô phỏng kinh tế (`run.ts`) |
| `tools/dev` | Script chụp màn hình và duyệt thử bằng Playwright khi phát triển |
| `tests` | Test Playwright theo từng phase |
| `docs/phases` | Lộ trình (`ROADMAP.md`), prompt và báo cáo của từng phase |
| `docs/balance` | Kết quả mô phỏng cân bằng kinh tế |
| `docs/RELEASE_CHECKLIST.md` | Danh sách kiểm tra trước khi phát hành |
| `docs/art`, `docs/screens` | Ảnh xem trước art và ảnh tham chiếu màn hình |

## Vẽ lại art

```
pip install cairosvg pillow fonttools brotli
python tools/art/world.py          # khu phố → public/art/world + docs/art/world_preview.png
python tools/art/characters.py     # nhân vật
python tools/art/items.py          # vật phẩm
python tools/art/decor.py          # đồ trang trí
python tools/art/vehicles.py       # xe cộ
python tools/art/make_icons.py     # icon giao diện → tools/art/icons_svg + public/art/icons
python tools/art/make_app_icons.py # icon app / PWA
```

Hoạ sĩ có thể thay từng lớp SVG trong `public/art/world/` nếu giữ đúng khung hình gốc. Sau đó chạy lại `world.py` để cập nhật vùng bao (bbox) và ảnh nhỏ của từng khu trên bản đồ.

## Phát hành

- **Web:** Netlify (https://goc-pho-viet.netlify.app/); từ 06/12/2026 trang chủ là trang giới thiệu game (`web-only/index.html`, `tinh-nang.html`, `hinh-anh.html`, `huong-dan.html`, `cap-nhat.html`, `site.css`, `theme.js` (đổi giao diện theo mùa/ngày lễ), ảnh `shot-*.jpg`), mã game bị xoá khỏi bản deploy và `web-only/sw.js` gỡ service worker cũ; tự build lại mỗi lần đẩy lên `main` theo `netlify.toml`. Trang hỗ trợ: `/support.html`; chính sách riêng tư: `/privacy.html`. Trang ủng hộ tác giả (mã VietQR, chỉ có trên web, không link từ app iOS, Hỗ trợ hay Chính sách): `/ung-ho.html`; tệp nằm trong `web-only/` và `netlify.toml` chép vào `dist` nên không vào bản iOS.
- **Trước mỗi bản:** làm theo `docs/RELEASE_CHECKLIST.md` (đo hiệu năng trên iPhone thật, chơi thử, build và test) và tăng `VERSION` trong `src/version.ts` và `public/sw.js`.
- **iOS:** bản app dùng Capacitor, nằm trên nhánh `app-capacitor` và build với `--mode app` (đường dẫn tương đối). Workflow `auto-ios-release.yml` tự gộp `main` vào `app-capacitor`, build, ký và đưa lên TestFlight mỗi khi có thay đổi mã. Chỉ bước **Gửi duyệt (Add for Review)** trong App Store Connect là làm tay. Workflow `ios-testflight.yml` chạy tay khi cần.
- **Android / Google Play:** làm sau (cần tài khoản nhà phát triển và đợt thử kín 12 người trong 14 ngày).

Các khoá ký của Apple nằm trong GitHub Secrets (`APPSTORE_*`), không có trong mã nguồn.

## Lộ trình

- **Lộ trình 1 (phase 0 đến 27):** xong. Nền web, vòng chơi cà phê, tiến trình, thế giới sống, mùa và sự kiện, âm thanh, lưu game, cài đặt và trợ năng, kinh tế, hướng dẫn, hiệu ứng, hiệu năng. Chi tiết trong `docs/phases/ROADMAP.md`.
- **Lộ trình 2 (cốt truyện và đời sống khu phố):** xong, mỗi phase đều chơi được trên link web. Đã xong phase 29 đến 34 (cốt truyện mở đầu, bắt đầu từ số 0, bộ máy sự kiện đời sống, luật chung, các lực lượng và phương tiện, nhân vật có vai trò). Phase 35 xong (cư dân có bộ óc, các tầng lớp người); đồ hoạ có chiều sâu đợt 1 (0.36.0) và đợt 2 nhìn chéo ở khu quầy cà phê (0.37.0) xong; 0.37.1 bỏ hết hình ảnh hoa sữa, ảnh và mô tả App Store tự cập nhật; 0.37.2 dời cột điện khỏi mặt tiền UBND, thêm chiều sâu cho các khu (nhà có mái và bệ tường, sạp chợ, đài phun nước, lan can bờ sông, cột đèn); 0.37.3 nhân vật tròn khối (sáng bên trái, tối bên phải ở đầu, thân, tay, chân); tiếp theo vẽ lại các khu còn lại. Phase 36 xong (0.38.0: ngân hàng, điện lực, quản lý thị trường, trường học). Phase 37 xong (0.39.0: thương hiệu quán). Phase 38 xong (0.40.0: ba tuyến truyện dài, mỗi tuyến 3 kết). Phase 39 xong (0.41.0: mô phỏng kinh tế tính cả ngân hàng, thương hiệu, tuyến truyện; độ nhận biết tăng chậm hơn, tin đồn cách nhau ít nhất 4 ngày; chạy lại toàn bộ test). Lộ trình 2 đã xong. Bản 0.42.0: quà của kết truyện hiện ra trên phố, khách cầm ly in tên quán, thêm ba tuyến truyện cho Chú Tư, Cô Ba, Minh; 0.42.1 Lan hát trên sân khấu nhỏ buổi tối.
- **Lộ trình 3 (mở rộng quán và khu phố, phase 40–42):** xong. Phase 40 xong (0.43.0: tiếng hát của Lan, vỗ tay). 0.44.0–0.47.0: làm lại cách pha chế (quầy pha toàn màn hình, máy như ngoài đời). Phase 41 xong (0.48.0: người phụ quán). Phase 42 xong (0.49.0: xe cà phê thứ hai). Chi tiết trong `docs/phases/ROADMAP_3.md`.
- **Lộ trình 4 (quán sống như ngoài đời, phase 43–52):** đã xong. Phase 43 xong (0.50.0: bánh mì), phase 44 xong (0.51.0: đơn giao hàng), phase 45 xong (0.52.0: khách quen "như mọi khi"), phase 46 xong (0.53.0: món của riêng quán), phase 47 xong (0.54.0: thời tiết lớn), phase 48 xong (0.55.0: hội chợ cuối tuần), phase 49 xong (0.56.0: phòng trọ và sức khoẻ), phase 50 xong (0.57.0: giấc mơ có mặt bằng), phase 51 xong (0.58.0: quán có bàn ghế), phase 52 xong (0.59.0: cân bằng lại và kiểm tra toàn bộ). Chi tiết trong `docs/phases/ROADMAP_4.md`.
- **Lộ trình 5 (quán lớn lên cùng khu phố, phase 53–62):** đang làm, bắt đầu từ phase 56 (54–55 làm sau). Phase 56 xong (0.60.0: quán đối diện), phase 57 xong (0.61.0: chương 2 của câu chuyện), phase 58 xong (0.62.0: sổ ảnh kỷ niệm), phase 59 xong (0.63.0: phố đổi thay theo năm tháng), phase 60 xong (0.64.0: thực đơn theo buổi), phase 61 xong (0.65.0: chạy mượt trên máy yếu), phase 62 xong (0.66.0: cân bằng lại và kiểm tra toàn bộ). Bản 0.67.0: sửa theo nhận xét trên App Store (pha nước dễ hiểu hơn, hướng dẫn đầu game gọn hơn). Phase 53 xong (0.68.0: chợ đầu mối sáng sớm), phase 54 xong (0.73.0: rang xay tại quán), phase 55 xong (0.74.0: dạy nghề). Bản 0.75.0: rà soát giao diện; 0.75.1: giao diện (màn pha chế, bảng Cài đặt) vừa khít mọi iPhone từ SE đến 16 Pro Max. Lộ trình 5 đã xong hết các phase. Chi tiết trong `docs/phases/ROADMAP_5.md`. Chi tiết trong `docs/phases/ROADMAP_4.md`.
- **Lộ trình 6 (vòng chơi hằng ngày):** đang làm. Phase 63 xong (0.76.0: điểm danh 7 ngày, nhiệm vụ sự kiện và theo mùa, người phụ tự pha sẵn và nhớ "như mọi khi"). Phase 64 xong (0.77.0: người phụ tự nhận đơn giao hàng và đi chợ mua bù hàng). Chi tiết trong `docs/phases/ROADMAP_6.md`.

Việc còn lại ngoài hai lộ trình: đo hiệu năng trên iPhone thật, Google Play, mua trong ứng dụng (cần cập nhật chính sách riêng tư) và nhờ người bản ngữ soát bản tiếng Anh.

## Giấy phép và ghi công

- Font **Be Vietnam Pro** dùng giấy phép SIL OFL (`public/fonts/OFL.txt`).
- Nhạc nền và hiệu ứng âm thanh tự tổng hợp trong mã, không dùng âm thanh có bản quyền của bên khác.
- Art trong game vẽ mới hoàn toàn bằng mã (SVG), không cắt từ ảnh tham chiếu.
- Thư viện **PixiJS** dùng giấy phép MIT.
- Giọng nói nhân vật (đang tắt) tạo bằng espeak-ng (GPLv3) qua `tools/voice/gen.py`. Các file mp3 không đưa lên kho mã; cần thì tự tạo lại bằng script.
- **Bản quyền: Nguyen Thanh Phong, bảo lưu mọi quyền** (xem file `LICENSE`). Kho mã công khai chỉ để xem và chạy bản web; không được sao chép, sửa đổi hay phân phối lại nếu chưa có sự đồng ý bằng văn bản. Xin phép: ngthanhphong.life@gmail.com.
