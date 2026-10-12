# Phase 35 (phần 1) — Cư dân có bộ óc (bản web 0.35.0)

Theo góp ý 11/10: gameplay có chiều sâu hơn, mỗi người trong game có suy nghĩ, tự hành động, tự tương tác; đồng thời sửa các chỗ chưa hợp lý.

## Đã làm

**Bộ óc cư dân** (`src/world/Minds.ts`):
- Mỗi người có bốn nhu cầu tăng theo giờ: đói, thèm cà phê (buổi sáng tăng nhanh gấp 1,8), mệt, muốn nói chuyện; có tiền trong túi; có cảm nhận về quán của người chơi (−5 … +5); nhớ ai là bạn.
- Người đi dạo (Hoàng, Lan, Nam, Minh) tự chọn việc theo nhu cầu lớn nhất:
  - thèm cà phê → tự vào hàng chờ trước quầy, đúng hình người đó (tối đa 2 lần một ngày);
  - đói → đi tới trước tạp hoá Cô Ba, đứng mua bánh mì rồi đi tiếp;
  - muốn nói chuyện → gặp người đi ngược chiều (hoặc bạn quen) thì bước lại gần, quay mặt vào nhau, nói qua lại với bong bóng câu nói;
  - mệt → đi về nhà sớm.
- Người qua đường không tên cũng có nhu cầu, cũng dừng lại trò chuyện với nhau.
- Người đứng làm việc tại chỗ (Chú Tư, Cô Ba, Mai, cô Sáu, chú Năm, ông Bảy, bé Na, anh Phong) có nhu cầu và suy nghĩ riêng nhưng không bỏ chỗ.
- **Nhớ và kể lại**: được phục vụ vui vẻ thì thích quán hơn; phục vụ chưa vừa ý hoặc để chờ tới bỏ đi thì chê. Trò chuyện thì người có cảm nhận rõ kể cho người kia; lời khen / chê lan ra đổi uy tín (tối đa 3 điểm mỗi ngày, có thông báo lần đầu).
- **Chạm vào người** để nói chuyện: câu đầu tiên là điều họ đang nghĩ (thèm cà phê, đói, vừa đi đâu về, nghĩ gì về quán).
- Cảm nhận và bạn bè của người có tên được lưu cùng ván.

## Sửa chỗ chưa hợp lý

- Hàng chờ trước quầy giãn ra và đứng so le, bong bóng món không còn đè lên nhau.
- Người qua đường lách quanh khách đang xếp hàng và người đang đứng nói chuyện, không đi xuyên qua.
- Không cho hai đám trò chuyện đứng chồng lên nhau một chỗ.

## Kiểm thử

- `tests/minds035.spec.ts` (2 bài) trên 5 cỡ màn hình; các bài cũ liên quan (khách, đám đông, khu vực, phố) chạy lại trên iPhone 15.
- Bài cũ mặc định tắt bộ óc để kết quả ổn định (`gpv.test.nominds`).

## Còn tồn tại

- Phần 2 của Phase 35 (thêm các tầng lớp: công nhân, xe ôm, vé số, đồng nát, sinh viên, chủ doanh nghiệp…) chưa làm.
- Người đi dạo chưa tự ngồi ghế đá công viên, chưa tự đi chợ mua rau; ghé tạp hoá chỉ mua bánh mì.
- Mức nhu cầu và mức lan uy tín là số ước lượng, sẽ cân lại ở Phase 39.

## Phần 2 — Đủ các tầng lớp (0.35.1)

- 8 hình người mới (vẽ vector bằng mã): công nhân (2), chú Bảy xe ôm, cô Út đồng nát, sinh viên (2), doanh nhân, bà Tư bán xôi; thêm xe máy đậu và xe máy chở khách.
- Người qua đường thuộc một trong 10 nhóm (`src/data/classes.ts`), ra đường theo giờ: sáng sớm công nhân và học sinh, giữa ngày khách du lịch và shipper, chiều tối sinh viên.
- Thói quen thấy được: sinh viên / học sinh đi thành cặp; khách du lịch dừng chụp ảnh; đồng nát đi chậm, rao mua ve chai; bán xôi rao, gặp người thì dừng lại mời; văn phòng / doanh nhân vừa đi vừa nghe điện thoại; người vội (đi ca, giao hàng) và người nghe điện thoại không dừng lại tán gẫu.
- Chú Bảy xe ôm chờ khách ở góc sát lề (chỗ cũ của xe trái cây) từ 6:00 tới 21:00, xe máy đậu bên cạnh; có người đi ngang thì chở khách chạy vào làn xe, hơn một phút sau quay lại.
- Không làm người bán vé số như lộ trình ghi, vì game không có cờ bạc; thay bằng bà bán xôi rong.
- Sửa bài kiểm thử thẻ "Ngày mới" trượt từ 0.33.0 (thẻ chỉ sống 3 giây, bài cũ đọc hai lần nên có lúc trúng lúc thẻ vừa gỡ).
- Kiểm thử: `tests/classes035.spec.ts` (2 bài) đạt trên 5 cỡ màn hình; các bài cũ chạy lại trên iPhone 15, đã sửa số người đếm được ở `phase14` (thêm chú Bảy); chưa chạy lại hết loạt bài cũ sau lần sửa cuối.

## Đồ hoạ có chiều sâu — đợt 1 (0.36.0)

Theo góp ý 11/10 (ảnh mẫu tham chiếu, vẽ lại bằng mã, không cắt từ ảnh):
- Mọi khối có viền được phủ lớp sáng – tối theo nắng chiếu từ trên (`tools/art/svgkit.py`: `outlined` tự thêm `gpvVol`); đặt `GPV_FLAT=1` để vẽ phẳng như cũ.
- Hàm vẽ khối mới: `panel` (tấm có độ dày, thấy mặt dưới), `block` (khối hộp có mặt trên, mặt bên), `recess` (ô lõm vào tường), `cast` (bóng đổ mềm), `ground_shadow`.
- Áp vào phố: biển hiệu, gờ tầng, mái hiên bê tông, bậu cửa sổ, sàn ban công có độ dày và bóng đổ xuống tường; cửa sổ và lòng tiệm lõm sâu; máy lạnh và quầy tạp hoá là khối hộp; nắng xiên trên mặt tường; chân tường tối dần; bó vỉa có mặt trên và mặt đứng, rãnh nước tối dưới chân; mọi đồ vật trên phố có bóng đổ mềm; dãy nhà xa có hơi sương.
- Nhân vật, xe, đồ trang trí, vật phẩm cũng có lớp sáng – tối.
- Đợt sau: vẽ lại nhà phố chi tiết hơn (cây leo, chậu hoa, quần áo phơi), quầy cà phê và hai tiệm kỹ hơn, nhân vật to hơn chút.

README: đã cập nhật; chính sách riêng tư: không đổi.

## Đồ hoạ nhìn chéo từ trên — đợt 2 (0.37.0)

Theo góp ý 11/10 ("đồ hoạ còn phẳng", chọn Hướng 2: nhìn chéo ba phần tư từ trên, vẫn cuộn ngang):
- Hàm vẽ nhìn chéo trong `tools/art/svgkit.py`: `ob` (lùi một điểm vào trong phố), `obox` (khối hộp thấy mặt trên và mặt bên phải), `oshadow` (bóng đổ hình bình hành).
- Khu quầy cà phê vẽ lại: xe cà phê có thân và mặt quầy dày, cột và bánh sau lùi vào trong, đồ trên quầy đặt trên mặt quầy; mái che có mép sau lùi vào trong; ghế nhựa, bàn thấp, ghế dài, thùng rác, bảng menu chữ A, chân cột điện, cột biển tên đường có khối và bóng đổ.
- Vỉa hè: hàng gạch giãn dần về phía người xem, mạch gạch chạy theo hướng lùi vào trong, viên gạch có cạnh sáng – tối. Hai tiệm Chú Tư, Cô Ba thấy nền và vách bên trong.
- Nhân vật mẫu mới: mắt to hơn, có lông mày, mũi, nếp áo; tạp dề người chơi có túi, đường may, bút; Cô Ba áo hoa, tạp dề ren.
- Người bán thấy rõ sau quầy: mặt quầy giữ như cũ, mái che ngắn lại, đồ trên quầy dồn sang hai bên, chỗ đứng người bán lùi gần quầy hơn. Điểm tương tác tiệm Chú Tư dời sang trái để không tranh với quầy.
- Bỏ ngã ba (đường nhánh cắt ngang vỉa hè không hợp lý): phố chính liền một mạch, đèn giao thông mặc định tắt; mã đèn vẫn giữ, bài kiểm tra cũ bật lại bằng `gpv.test.lights`.
- Còn tồn tại: các khu khác (hành chính, chợ, công viên, bờ sông) và dãy nhà chưa vẽ lại theo kiểu nhìn chéo; nhân vật còn lại chưa vẽ theo kiểu mới.

README: đã cập nhật; chính sách riêng tư: không đổi.

## Bỏ hình ảnh hoa sữa, App Store tự cập nhật (0.37.1)

- Cây trên phố đổi thành bằng lăng tím (hàm `BANGLANG` trong `tools/art/svgkit.py`); bụi hoa tiền cảnh và bồn cây vỉa hè bên này là hoa giấy hồng – cam (`HOAGIAY`); logo và tranh mở đầu đổi theo.
- Chữ "hoa sứ" trong mùa, chuyện của Cô Ba, Mai, lời Lan, công trình "Trồng thêm cây" đổi thành bằng lăng; mùa thu rơi lá vàng, mùa hạ rơi cánh bằng lăng tím. Có bản tiếng Anh.
- Ảnh App Store chụp lại (`tools/store/shots.spec.ts`, bảng nhiệm vụ thu gọn, cư dân có bộ óc và các tầng lớp).
- `docs/store/listing.json`: mô tả, văn bản quảng bá, từ khoá mới (vi, en), không còn hoa sữa, xe trái cây, ngã ba.
- Sửa người đi xuyên đồ vật và xuyên nhau (đo bằng một bài mô phỏng 5 khung giờ: trước 0.37.1 hơn 1.200 lần chồng lên ghế, bàn, người; sau còn vài lần chạm thoáng qua):
  - bàn ghế nâng cấp dời lên sát quầy, mỗi món là một vật cản riêng; đồ trang trí người chơi đặt cũng là vật cản; đồ đang ẩn thì không chắn;
  - người đi đường né cả người khác (không chỉ khách đang xếp hàng), hai người ngược chiều né về hai phía; không còn làn trống thì đi chậm theo sau hoặc đứng chờ, chặn lâu thì quay lại; không bao giờ bước vào trong vật cản, lỡ chồng lên người khác thì tách ra;
  - khách tới quầy gặp người chắn thì đứng chờ; cư dân đi mua đồ cũng né; hai người đứng nói chuyện cùng một hàng, ở chỗ trống.
- **Không ai đi xuyên** (góp ý 12/10): người qua đường, cư dân, khách không còn đi xuyên bàn ghế, quầy, cột, thùng rác, đồ trang trí (vật cản đổi theo bàn ghế đang đặt và đồ người chơi đặt), không đi xuyên qua nhau (chốt chặn chung `StreetLife.canStep` dùng cho người đi dọc phố, người đi theo lịch, khách tới quầy, người đi trò chuyện); hai người đối mặt không lối thoát thì một người quay lại sau 4 giây thay vì đứng chôn chân; người và khách vào phố cùng lúc không còn xuất hiện chồng lên nhau. Kiểm thử mới `tests/street037.spec.ts` (chạy 5 khung giờ, đếm chỗ xuyên vật, xuyên người, người kẹt).
- `tools/asc-release.mjs attach`: tự tạo phiên bản mới nếu chưa có, gắn build, điền "Có gì mới", mô tả, quảng bá, từ khoá, thay ảnh màn hình iPhone 6,9" và iPad 13" khi ảnh trong kho khác ảnh trên App Store Connect. Không bao giờ tự gửi duyệt.

README: đã cập nhật; chính sách riêng tư: không đổi.

## Cột điện, chiều sâu các khu (0.37.2)

- Cột điện cuối phố dời từ trước mặt tiền UBND phường (x 3395) về trước dãy "Mặt bằng cho thuê" (x 3155); dây điện kết thúc trước UBND.
- Nhà ở mọi khu: thấy mặt trên bờ mái lùi vào trong, có bệ chân tường. Mái bạt các sạp có độ dày ở đầu mái; thân sạp chợ là khối hộp.
- Cột đèn có chân đế khối và bóng đổ; đài phun nước công viên là bể tròn có thành; trụ cổng và bảng thông báo công viên, trụ và tay vịn lan can bờ sông, cột hiên và bậc thềm UBND là khối có mặt trên, mặt bên.

README: đã cập nhật; chính sách riêng tư: không đổi.

## Nhân vật tròn khối (0.37.3)

- Mọi nhân vật (người chơi, hàng xóm, khách, các tầng lớp, lực lượng) có thêm lớp sáng bên trái – tối bên phải ở đầu, tóc, thân áo, tay, chân, đồ cầm tay (`gpvSide` trong `tools/art/svgkit.py`, bật bằng `svgkit.SIDE = True` trong `characters.py`), cùng lớp sáng trên – tối dưới đã có: thân người trông tròn, không còn phẳng như giấy cắt.

README: đã cập nhật; chính sách riêng tư: không đổi.

