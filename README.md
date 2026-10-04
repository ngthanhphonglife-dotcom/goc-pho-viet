# Góc Phố Việt

Game mô phỏng đời sống và quản lý quầy cà phê ở khu phố Hoa Sữa. Bạn điều hành một xe cà phê nhỏ: đi mua nguyên liệu, pha chế, phục vụ khách, làm giấy tờ với phường, nâng cấp quầy, kết bạn với hàng xóm và mở rộng ra các khu mới của phố. Chạy trên trình duyệt (PWA), chơi được cả màn hình dọc và ngang.

**Phiên bản hiện tại: 0.19.1 (Phase 19).**

- **Chơi:** https://ngthanhphonglife-dotcom.github.io/goc-pho-viet/
- **Cài lên iPhone:** mở link bằng Safari → nút Chia sẻ → **Thêm vào Màn hình chính**.
- **Cài lên Android:** mở bằng Chrome → menu ⋮ → **Cài đặt ứng dụng**.
- **Bản app iOS:** đang chuẩn bị đưa lên App Store (xem mục [Phát hành](#phát-hành)).

## Game có gì (đến bản 0.19.1)

| Nhóm | Nội dung |
|---|---|
| **Khu phố** | Phố Hoa Sữa dài khoảng 8.800 đơn vị, vẽ nhiều lớp parallax, camera kéo và theo nhân vật, ngày đêm 6 khung giờ, nắng / mây / mưa nhẹ / mưa lớn |
| **Bản đồ & khu vực** | Khu hành chính (mở sẵn), Chợ Hoa Sữa (uy tín Lv.2), Công viên (Lv.3), Bờ sông (Lv.4); có thể dời quầy sang chợ, công viên, bờ sông để bán, mỗi nơi đông khách theo giờ khác nhau |
| **Kinh doanh** | Kho nguyên liệu, công thức, minigame pha chế theo bước, khách hàng có hàng chờ và hẹn giờ, giao món – nhận tiền – tip, mua nguyên liệu ở tạp hoá Cô Ba, tổng kết cuối ngày |
| **Tiến trình** | Uy tín Lv.1–5, mở khoá món và khách mới, nhiệm vụ chính / phụ / hằng ngày, nâng cấp quầy Lv.1 → Lv.4, trang trí quầy (di chuyển / xoay / xoá), thành tựu, hồ sơ người chơi, túi đồ |
| **Thế giới sống** | NPC có lịch trình theo giờ và biết tìm đường, người qua đường, xe cộ, xe buýt, phản ứng với thời tiết, quan hệ thân thiết với từng NPC, quà tặng, câu chuyện cá nhân, nhật ký |
| **Quy định đời thật (đơn giản hoá)** | Giấy phép và giấy tờ bán hàng, các cơ quan phường có giờ làm việc, thuế hằng tuần, công an phường và đoàn kiểm tra đi tuần, nhắc nhở hoặc xử phạt khi thiếu giấy tờ |
| **Âm thanh** | Nhạc nền lo-fi và hiệu ứng được tổng hợp trực tiếp bằng Web Audio, không dùng file nhạc nào. Lồng tiếng nhân vật đang tạm tắt (`VOICE_ENABLED = false` trong `src/core/Voice.ts`) |
| **Lưu game** | Tự động lưu trên máy (`localStorage`), tải lại được khi mở game |

Không có quảng cáo, không đổi tiền thật, không tài khoản người dùng. Chính sách quyền riêng tư nằm ở `public/privacy.html`.

## Công nghệ

- **TypeScript** + **Vite** (bản dựng web), **PixiJS** vẽ thế giới, giao diện (Master UI) viết bằng **HTML/CSS**.
- Art vector gốc (SVG) được **Python** (`tools/art`) vẽ và xuất ra `public/art`.
- Kiểm thử bằng **Playwright** trên 5 cỡ màn hình.
- Đóng gói app iOS bằng **Capacitor**.

## Chạy trên máy

```
npm install
npm run dev        # http://localhost:5173/goc-pho-viet/
npm run build      # kiểm tra kiểu và ra thư mục dist/
npm run preview    # chạy bản đã build tại cổng 4173
npm test           # Playwright: 5 màn hình (cần Chromium)
```

Các test chạy theo từng phase (`tests/phaseNN.spec.ts`) cộng với `audio.spec.ts` và `ui-layout.spec.ts` (bố cục dọc / ngang). Có thể trỏ tới Chromium riêng bằng biến môi trường `PW_CHROMIUM`.

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `src/app` | Khởi động game (`Boot.ts`) |
| `src/core` | Trạng thái và luật chơi: `GameState`, thời gian, thời tiết, kinh doanh, uy tín, nâng cấp, trang trí, giấy tờ, kiểm tra, khu vực, thành tựu, lưu game, cài đặt, nhạc và âm thanh |
| `src/world` | Khu phố vẽ bằng PixiJS: thế giới và camera, nhân vật, khách, người qua đường, xe cộ, tuần tra, tìm đường, ánh sáng và thời tiết |
| `src/ui` | Master UI: HUD, nhiệm vụ, menu phải, thanh dưới, popup, toast, hội thoại, điều khiển |
| `src/screens` | Các bảng chức năng: bản đồ, cửa hàng, đơn hàng, quầy, nâng cấp, trang trí, túi đồ, quan hệ, uy tín, nhiệm vụ, giấy tờ, tổng kết ngày |
| `src/data` | Dữ liệu game: vật phẩm, hội thoại, câu chuyện, lịch NPC, khu vực, giấy tờ, trang trí |
| `src/version.ts` | Số phiên bản hiển thị ở Menu chính, tăng mỗi phase |
| `public/art` | Art vector gốc: nhân vật, khu phố theo lớp, vật phẩm, đồ trang trí, xe cộ, icon giao diện |
| `public/fonts`, `public/icons` | Font Be Vietnam Pro và icon app / PWA |
| `public/voice` | Giọng nói đã tạo sẵn (đang không dùng vì lồng tiếng tạm tắt) |
| `tools/art` | Script vẽ art bằng Python |
| `tools/voice` | Script tạo giọng nói (`gen.py`) |
| `tools/dev` | Script chụp màn hình và duyệt thử bằng Playwright khi phát triển |
| `tests` | Test Playwright theo từng phase |
| `docs/phases` | Lộ trình (`ROADMAP.md`), prompt và báo cáo của từng phase |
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

- **Web:** mỗi lần đẩy lên `main`, workflow `deploy.yml` tự build và đăng lên GitHub Pages. Đường dẫn gốc của bản web là `/goc-pho-viet/`.
- **iOS:** bản app dùng Capacitor, nằm trên nhánh `app-capacitor` và build với `--mode app` (đường dẫn tương đối). Workflow `auto-ios-release.yml` tự gộp `main` vào `app-capacitor`, build, ký và đưa lên TestFlight mỗi khi có thay đổi mã. Chỉ bước **Gửi duyệt (Add for Review)** trong App Store Connect là làm tay. Workflow `ios-testflight.yml` chạy tay khi cần.
- **Android / Google Play:** làm sau.

Các khoá ký của Apple nằm trong GitHub Secrets (`APPSTORE_*`), không có trong mã nguồn.

## Lộ trình

Làm tuần tự từng phase, mỗi phase xong đều chơi được trên link web. Phase 0 đến 19 đã xong. Còn lại:

| Phase | Nội dung |
|---|---|
| 20 | Mùa và sự kiện: 4 mùa, Tết, Lễ hội Hoa Sữa, Trung Thu |
| 21 | Âm thanh và không khí nhiều lớp |
| 22 | Lưu game nâng cao: nhiều slot, xuất / nhập file |
| 23 | Cài đặt đầy đủ, trợ năng, đa ngôn ngữ (Việt / English) |
| 24 | Kinh tế và cân bằng |
| 25 | Hướng dẫn và ngày đầu tiên |
| 26 | Animation, hiệu ứng và hoàn thiện |
| 27 | Hiệu năng và phát hành đầy đủ |

Chi tiết từng phase xem `docs/phases/ROADMAP.md`.

## Giấy phép và ghi công

- Font **Be Vietnam Pro** dùng giấy phép SIL OFL (`public/fonts/OFL.txt`).
- Nhạc nền và hiệu ứng âm thanh tự tổng hợp trong mã, không dùng âm thanh có bản quyền của bên khác.
- Art trong game vẽ mới hoàn toàn bằng mã (SVG), không cắt từ ảnh tham chiếu.
- Kho mã này chưa kèm giấy phép mã nguồn mở nào, nên mặc định mọi quyền được bảo lưu.
