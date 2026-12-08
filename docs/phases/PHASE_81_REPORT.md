# Phase 81: Phố cũ hiện hình trong phố nhìn chéo (0.93.0)

Các việc của phố 2D vốn vẫn chạy ngầm (lịch tuần tra, quán đối diện, xe trái cây, xe ôm) nay hiện ra trên phố nhìn chéo, khớp đúng lúc hội thoại / sự kiện xảy ra.

## Tuần tra (theo lịch Patrol của phố cũ)
- **CSGT:** giờ cao điểm (6:45–8:30, 16:30–18:30) ra đứng ở mép vạch qua đường, nhìn ra đường; ngoài giờ đứng trước trụ sở công an.
- **Công an phường:** lượt tuần 9:00 và 20:00 đi dọc vỉa hè tới trước xe cà phê, dừng nhìn rồi đi tiếp; ngoài giờ ở trước trụ sở.
- **Trật tự đô thị (QLTT) / y tế phường (bác sĩ):** lúc ghé kiểm tra thì đi nhanh tới trước xe cà phê, đứng nhìn chủ quán và nói chuyện trong lúc hội thoại kiểm tra hiện ra; xong thì về.
- Các nhân vật đứng làm nhiệm vụ quay mặt về phía cần nhìn (chủ quán / lòng đường).

## Quán đối diện, xe trái cây, xe ôm
- **Ki-ốt Phố Mới Coffee** trên vỉa hè công viên, sát vạch qua đường: đang dựng (bạt, bảng "SẮP KHAI TRƯƠNG") → mở bán (thân xanh ngọc, ô cửa có kệ ly, máy pha, mái hiên sọc, bảng tên) → bạn bè ("PHỐ MỚI ♥ GÓC PHỐ", sọc hồng). Anh Khang (khung AI nhân viên) đứng trong ô cửa, pha khi có khách. Đứng gần thì có nút mở bảng quán đối diện; chủ quán không đi xuyên ki-ốt.
- **Xe trái cây Dì Chín** trước dãy tiệm cạnh trạm buýt: xe hàng, đống trái cây, người bán; chỉ có khi Dì Chín đang bán; có nút tương tác.
- **Xe ôm:** mỗi lần xe ôm phố cũ chở khách, phố nhìn chéo có một xe ôm chở khách chạy ra từ gần quán.
- **Đèn nháy** xanh / đỏ trên xe công an, xe CSGT (đuôi xe) và xe cứu thương (trên nóc).

## Đi thẳng vào cửa
- Đẩy cần điều khiển vào cửa quán (ngoài phố) hoặc ra lối ra (trong quán) khoảng 0,3 giây là đổi cảnh, không cần bấm nút. Bị chặn (còn khách chờ) thì báo, nghỉ 1,5 giây mới báo lại. Nút vẫn dùng được.

## Mã
- `src/world/StreetMap.ts`: `NPC_ROUTES` có `home` / `duty` theo `officer` + `on`; `CART_INSPECT`, `RIVAL_K`, `FRUIT_K`; POI `rival`, `fruit` (có `need`).
- `src/world/IsoStreet.ts`: `setState()` (StreetState), chuyển lộ trình nhân vật; ki-ốt (hai lớp vẽ trước / sau anh Khang); xe trái cây; `spawnKind()`; đèn nháy; `poiOn()`, `extraBoxes`.
- `src/world/Roam.ts`: `setRoamExtra()` vật cản lúc có lúc không.
- `src/world/Interior.ts`: nhận `view.street`, lọc POI, `xeomRide()`, `doorPush`.
- `src/world/Patrol.ts`: `modes`. `src/world/World.ts`: gắn `street` vào view khi ở phố nhìn chéo; xe ôm phố cũ gọi `interior.xeomRide()`.
- `src/app/Boot.ts`: đi thẳng vào cửa là gọi `toggleInside`.
- `tests/phase81.spec.ts`: QLTT tới trước xe khi kiểm tra, CSGT đứng chốt giờ cao điểm, ki-ốt có nút và chặn đường, xe trái cây có nút, xe ôm chạy ra, đi vào cửa / ra lối ra đổi cảnh. Phase 65, 73, 75 đến 80 vẫn đạt.

## Ý kiến về ảnh động (GIF / video từ Gemini)
Không dùng: khung video AI vẽ lại khác nhau (rung, méo), khó tách nền, rất nặng (bộ ảnh phố đã khoảng 25 MB). Thay bằng bảng khung động tác cho nhân vật (prompt `docs/art/PHASE_82_PROMPTS.md`) và chuyển động cảnh bằng code (Phase 82).

## Còn lại
- Xe cà phê chuyển khu theo uy tín (phố 2D dài hơn) vẫn chưa có: xe cố định ở sân hiên.
- Bỏ hẳn phố 2D (hiện vẫn là đường lui trong Cài đặt).
- Chưa đo bộ nhớ trên iPhone thật.

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (chưa phát hành bản App Store mới)
