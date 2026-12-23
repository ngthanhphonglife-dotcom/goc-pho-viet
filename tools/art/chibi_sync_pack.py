"""0.101.93: tách 4 bảng ảnh Gemini (tools/art/chibi_sync_src) thành từng món chibi, ghi vào public/art/sync/.
  storefront.png → shop_rent / shop_work / shop_open   (mặt tiền bảng Giấc mơ; chữ bị sai trên ảnh được xoá, game chèn chữ đúng)
  kiosk.png      → kiosk_coming / kiosk_open / kiosk_friends  (ki-ốt Phố Mới Coffee)
  roast.png      → roaster, bean0..4, dial, bar, smoke, sack, scoop   (màn Rang cà phê)
  room.png       → room0..3   (Phòng trọ: trống → đủ đồ)
Chạy: python3 tools/art/chibi_sync_pack.py"""
import os, sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "chibi_sync_src")
OUT = os.path.join(HERE, "..", "..", "public", "art", "sync")
sys.path.insert(0, HERE)
from p96_pack import cut, trim  # noqa: E402


def parts(name, dil=14, minpix=1500, region=None):
    im = cut(Image.open(os.path.join(SRC, name)))
    if region:
        x0, y0, x1, y1 = region
        mask = np.zeros(im.size[::-1], bool); mask[y0:y1, x0:x1] = True
    else:
        mask = np.ones(im.size[::-1], bool)
    al = (np.asarray(im)[..., 3] > 40) & mask
    lab, n = ndi.label(ndi.binary_dilation(al, iterations=dil))
    out = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        m = (lab[sl] == i) & al[sl]
        if m.sum() < minpix: continue
        piece = np.asarray(im)[sl].copy(); piece[..., 3] = np.where(m, piece[..., 3], 0)
        out.append(((sl[1].start, sl[0].start), trim(Image.fromarray(piece, "RGBA"))))
    return out


def save(im, name):
    os.makedirs(OUT, exist_ok=True)
    im.save(os.path.join(OUT, name + ".png"), optimize=True)
    print(name, im.size)


def erase_text(im, rect, light_text, thr):
    """Xoá chữ sai trên ảnh (inpaint trong khung rect): light_text = chữ sáng trên nền tối."""
    a = np.array(im.convert("RGBA")); rgb = a[..., :3].copy()
    x0, y0, x1, y1 = rect
    sub = rgb[y0:y1, x0:x1].astype(np.int16)
    lum = sub[..., 0] * 0.3 + sub[..., 1] * 0.59 + sub[..., 2] * 0.11
    m = (lum > thr) if light_text else (lum < thr)
    full = np.zeros(rgb.shape[:2], np.uint8); full[y0:y1, x0:x1] = m * 255
    full = cv2.dilate(full, np.ones((3, 3), np.uint8), iterations=2)
    out = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), full, 5, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
    a[..., :3] = out
    return Image.fromarray(a, "RGBA")


def dial_face(im):
    """Mặt đồng hồ không kim (kim quay do game vẽ): xoá kim và chấm giữa bằng inpaint theo đường đo tay (kim ở 66,110 → 127,45)."""
    a = np.array(im.convert("RGBA")); rgb = a[..., :3].astype(int)
    lum = rgb[..., 0] * .3 + rgb[..., 1] * .59 + rgb[..., 2] * .11
    H, W = lum.shape; Y, X = np.mgrid[:H, :W]
    p0 = np.array([66., 110.]); p1 = np.array([127., 45.]); v = p1 - p0; L = np.hypot(*v); v /= L
    t = (X - p0[0]) * v[0] + (Y - p0[1]) * v[1]; d = np.abs(-(X - p0[0]) * v[1] + (Y - p0[1]) * v[0])
    m = ((t > -4) & (t < L + 4) & (d < 9) & (lum < 185)).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=2)
    out = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2BGR), m, 5, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
    a[..., :3] = out
    return Image.fromarray(a, "RGBA")


def padded(im, w, h):
    c = Image.new("RGBA", (w, h), (0, 0, 0, 0)); c.paste(im, ((w - im.width) // 2, (h - im.height) // 2), im); return c


def main():
    s = sorted(parts("storefront.png"), key=lambda o: o[0][0])
    rent, work, opn = [i for _, i in s]
    save(rent, "shop_rent")
    save(erase_text(work, (126, 362, 294, 388), False, 110), "shop_work")     # "SẬP KHÁI TRƯỜNG" sai chính tả: game chèn "SẮP KHAI TRƯƠNG"
    save(erase_text(opn, (108, 284, 278, 316), True, 170), "shop_open")       # "GÓC PHỞ" sai: game chèn tên quán của người chơi
    k = sorted(parts("kiosk.png"), key=lambda o: o[0][0])
    for (_, im), n in zip(k, ["kiosk_coming", "kiosk_open", "kiosk_friends"]): save(im, n)
    # màn rang
    objs = parts("roast.png", dil=14, minpix=20000)
    by = {}
    for (x, y), im in objs:
        if x < 100 and y < 100: by["roaster"] = im
        elif y > 500 and x < 200: by["smoke"] = im
        elif y > 500 and x < 600: by["sack"] = im
        elif y > 500: by["scoop"] = im
        elif y > 300 and x < 500: by["dial"] = im
        elif y > 300: by["bar"] = im
    for n, im in by.items(): save(im, n)
    save(dial_face(by["dial"]), "dial_face")
    beans = sorted(parts("roast.png", dil=3, minpix=2000, region=(440, 80, 1130, 275)), key=lambda o: o[0][0])
    assert len(beans) == 5, len(beans)
    bw = max(i.width for _, i in beans) + 6; bh = max(i.height for _, i in beans) + 6
    for n, (_, im) in enumerate(beans): save(padded(im, bw, bh), f"bean{n}")
    # phòng trọ: 2x2, trống → đủ đồ
    r = sorted(parts("room.png", dil=6, minpix=50000), key=lambda o: (o[0][1] // 300, o[0][0]))
    for n, (_, im) in enumerate(r): save(im, f"room{n}")


if __name__ == "__main__":
    main()
