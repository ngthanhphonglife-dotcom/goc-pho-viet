# Phase 84 (0.97.0): về phố 2D, tài xế chibi

## Anh yêu cầu
1. Tài xế vẽ bằng code không giống ảnh AI → làm lại theo kiểu chibi của phố hiện tại.
2. Góc nhìn phố nhìn chéo từ trên xuống chưa ổn → quay về góc nhìn cũ (anh chọn: chỉ phố ngoài, quán bên trong giữ nhìn chéo).

## Đã làm
- **Ra phố mặc định là phố 2D cũ.** Cài đặt đổi từ `oldStreet` (tắt) sang `isoStreet` (mặc định tắt): "Dùng phố nhìn chéo (thử nghiệm)". Mọi người chơi cũ cũng về phố 2D, vì khoá cũ bị bỏ. Phố nhìn chéo vẫn giữ nguyên mã và test, chỉ không còn là mặc định. Quán bên trong vẫn nhìn chéo.
- **Tài xế chibi:** `tools/art/street_pack.py` cắt nửa trên (đầu và vai, đáy mờ dần) từ ba nhân vật AI có sẵn thành `d_vendor_*`, `d_qltt_*`, `d_bacsi_*` (F nhìn trước, B nhìn sau): taxi = người bán hàng đội nón, buýt = áo xám nón xanh (quản lý thị trường), xe cứu thương = bác sĩ. Đặt đúng kính lái từng hướng. Thay bản vẽ bằng code.
- Test: cờ `gpv.test.iso` (helpers bật mặc định, `noiso: true` để thử mặc định thật) và `tests/phase84.spec.ts`.

## Còn lại
- Tài xế cắt từ nhân vật đã có nên mặt trùng người khác ngoài phố; bản riêng cần ảnh vẽ (prompt K1 trong `docs/art/PHASE_83_PROMPTS.md`).
- Phố 2D cũ chưa có đường rộng, bụi, khói (những thứ này chỉ làm cho phố nhìn chéo).

README: đã cập nhật; chính sách riêng tư: không đổi; trang web giới thiệu: không đổi (không nhắc góc nhìn phố)
