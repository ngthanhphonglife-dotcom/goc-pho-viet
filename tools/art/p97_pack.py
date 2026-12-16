"""Phase 97: thẻ / khung / tab cho các bảng và bàn bếp bánh mì (ảnh Gemini trong tools/art/p97_src: cards.png, kitchen.png).
Tách nền trắng, cắt từng món, ghi vào public/art/ui97/*.png (giữ tỉ lệ, cắt sát).
Chạy: python3 tools/art/p97_pack.py [preview]   (preview: chỉ ghi tờ xem thử vào /tmp/p97_preview.png)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "p97_src")
OUT = os.path.join(HERE, "..", "..", "public", "art", "ui97")
sys.path.insert(0, HERE)
from p96_pack import cut, trim  # noqa: E402

def objects(path, minpix=3000):
    im = cut(Image.open(path))
    al = np.asarray(im)[..., 3] > 40
    lab, n = ndi.label(ndi.binary_dilation(al, iterations=14))
    objs = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        m = (lab[sl] == i) & al[sl]
        if m.sum() < minpix: continue
        ys, xs = np.nonzero(m)
        cy = sl[0].start + ys.mean(); cx = sl[1].start + xs.mean()
        piece = np.asarray(im)[sl].copy(); piece[..., 3] = np.where(m, piece[..., 3], 0)
        objs.append([cy, cx, trim(Image.fromarray(piece, "RGBA"))])
    # gom theo hàng (cách nhau < 130 px) rồi xếp theo x
    objs.sort(key=lambda o: o[0]); rows = []
    for o in objs:
        if rows and abs(o[0] - rows[-1][-1][0]) < 130: rows[-1].append(o)
        else: rows.append([o])
    return [[o[2] for o in sorted(r, key=lambda o: o[1])] for r in rows]

def split_tabs(strip, n=5):
    """Dải 5 cờ treo trên một thanh: cắt từng cờ theo khoảng trống ở nửa dưới (dưới thanh)."""
    a = np.asarray(strip)[..., 3] > 40
    h = a.shape[0]; low = a[int(h * 0.45):].any(0)
    segs = []; start = None
    for x, v in enumerate(list(low) + [False]):
        if v and start is None: start = x
        if not v and start is not None:
            if x - start > 20: segs.append((start, x))
            start = None
    assert len(segs) == n, segs
    tabs = []
    for x0, x1 in segs:
        t = strip.crop((max(0, x0 - 2), 0, min(strip.width, x1 + 2), strip.height)); tabs.append(trim(t))
    return tabs

CARDS = [["card", "card_sel", "card_lock", "frame_thumb"], ["frame_round", "frame_round_lock", "heart_off", "heart_on"], ["tabs", "pin", "ribbon", "lock"]]
KITCHEN = [["board"], ["board_paper"], ["rail"], ["shelf"], ["counter"], ["tray", "tile"]]

def main():
    pieces = {}
    for names, row in zip(CARDS, objects(os.path.join(SRC, "cards.png"), 1500)):
        assert len(names) == len(row), (names, len(row))
        pieces.update(zip(names, row))
    tabs = split_tabs(pieces.pop("tabs"))
    for i, t in enumerate(tabs): pieces[f"tab{i}"] = t
    krows = objects(os.path.join(SRC, "kitchen.png"))
    # tờ bếp: 2 tấm thớt cùng hàng, thanh treo, kệ, mặt bàn, khay + gạch cùng hàng
    flat = [im for r in krows for im in r]
    for n, im in zip(["board", "board_paper", "rail", "shelf", "counter", "tray", "tile"], flat): pieces[n] = im
    if len(sys.argv) > 1 and sys.argv[1] == "preview":
        names = list(pieces); W = 5 * 260; sheet = Image.new("RGB", (W, ((len(names) + 4) // 5) * 260), (120, 140, 160))
        for i, n in enumerate(names):
            t = pieces[n].copy(); t.thumbnail((250, 250)); sheet.paste(t, ((i % 5) * 260 + 5, (i // 5) * 260 + 5), t)
        sheet.save("/tmp/p97_preview.png"); print({n: pieces[n].size for n in names}); return
    os.makedirs(OUT, exist_ok=True)
    for n, im in pieces.items():
        # thu về tối đa 640 px cạnh dài để nhẹ
        k = min(1.0, 640 / max(im.size)); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        im.save(os.path.join(OUT, n + ".png"), optimize=True)
    print("ghi", len(pieces), "ảnh vào", OUT)

if __name__ == "__main__":
    main()
