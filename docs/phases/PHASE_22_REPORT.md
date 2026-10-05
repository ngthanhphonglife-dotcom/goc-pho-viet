# [PHASE 22 — LƯU GAME NÂNG CAO] Báo cáo (bản 0.22.0)

## Đã làm
- **3 ô lưu**, mỗi ô một ván riêng. Menu chính có nút **Ván đã lưu** (cùng hàng với Cài đặt). Nút "Tiếp tục" chơi tiếp ô đang dùng và ghi rõ "Ô 2 · Ngày … · tiền" khi không phải ô 1.
- **Ảnh thu nhỏ** cảnh quanh quầy cho từng ô, chụp lại khi bắt đầu ván, mỗi sáng, khi bấm "Lưu game" và khi về Menu.
- Mỗi ô hiện: tên quán (nếu đã đặt), ngày, tiền, uy tín, thời điểm lưu, nhãn "Đang chơi".
- **Tải game:** bấm "Chơi" ở ô nào thì chơi tiếp ô đó; "Ván mới" ở ô trống.
- **Xuất file:** tải về file `goc-pho-viet-o1-ngay9.json` để cất giữ hoặc chuyển máy.
- **Nhập file:** vào ô bất kỳ. File sai loại, thiếu dữ liệu, bị hỏng (không khớp mã kiểm tra) hoặc từ bản game mới hơn đều bị từ chối kèm lý do; không ghi gì khi bị từ chối. Nhập đè lên ô đang có ván phải bấm xác nhận, bản cũ được giữ làm dự phòng.
- **Sao lưu tự động mỗi sáng**, giữ 3 ngày gần nhất cho mỗi ô; "Khôi phục" phải bấm hai lần, bản đang chơi được giữ làm dự phòng.
- **Xoá một ô** và **Xoá toàn bộ dữ liệu**: đều phải bấm hai lần. Xoá toàn bộ không đụng tới Cài đặt.
- **Lưu game** (nút trong Cài đặt khi đang chơi): lưu ngay + báo "Đã lưu vào ô N".
- **Báo khi không lưu được** (bộ nhớ trình duyệt đầy / chế độ riêng tư): lưu tay báo ngay; tự lưu hỏng chỉ báo một lần, không báo dồn.
- Bảng cho biết dữ liệu đang chiếm khoảng bao nhiêu KB.
- **Save của các bản trước vẫn dùng được:** ô 1 dùng đúng khoá cũ nên ván đang chơi không mất.

## Kỹ thuật
- `core/save.ts`: `SaveService` thêm ô (`slot`, `list`, `info`), `backupDaily / dailies / restoreDaily`, `exportText / importText` (mã kiểm tra FNV-1a), `clearAll`, `usage`. Khoá: ô 1 `gpv.save`, ô 2–3 `gpv.save.N`; kèm `.bak`, `gpv.meta.N` (ảnh), `gpv.daily.N`.
- `World.thumbnail()`: vẽ rồi chụp ngay canvas về ảnh JPEG 150×200 (~5–10 KB).
- `screens/SavesPanel.ts`; `MainMenu` thêm nút; `SettingsPanel` thêm "Lưu game".

## Kiểm tra (Playwright)
- `phase22.spec.ts` (3 bài): ba ô và ảnh thu nhỏ; ván mới ở ô 2; lưu tay; sao lưu 4 ngày chỉ giữ 3; khôi phục có xác nhận; đổi qua lại giữa hai ô, tự lưu đúng ô; xuất file (tải xuống thật, đúng tên và nội dung); nhập file; 5 kiểu file hỏng; nhập đè; xoá ô; ô bị lỗi; xoá toàn bộ; save kiểu cũ; bộ nhớ đầy.

- Kết quả: `phase22.spec.ts` đạt trên **cả 5 cỡ màn hình** (15 bài, ngay lượt đầu). Chạy lại trên iPhone 15: Phase 0, 1 (menu, lưu, cài đặt), 4 (lưu vị trí), 17, 20 và bố cục dọc / ngang — 15 bài đều đạt. Các phase khác không chạy lại ở bản này.

## Chưa làm / ghi chú
- Chưa có lưu đám mây / đồng bộ giữa các máy — chuyển máy bằng xuất rồi nhập file.
- Trên iPhone (Safari), file xuất nằm trong ứng dụng Tệp › Tải về; chưa thử trên điện thoại thật.
- Khi đóng gói thành app iOS (Phase 27) cần chuyển chỗ lưu từ bộ nhớ trình duyệt sang bộ nhớ của app; phần này đã tách sẵn (`SaveStore`) nhưng chưa làm.
- Xoá dữ liệu trình duyệt (lịch sử, dữ liệu trang web) sẽ xoá luôn các ván — nên xuất file để cất.
