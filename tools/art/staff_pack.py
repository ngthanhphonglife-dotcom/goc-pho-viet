"""Cắt 5 bảng nhân viên (đi từ trước 6, đi từ sau 6, làm việc 4-7) -> public/art/iso/staff_<id>_<khung>.png + staff.json (đơn vị phòng).
Khung làm việc: brew (rót phin), stir (khuấy), serve (bưng khay), bow (cúi chào), thêm idle / wave / talk nếu có."""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
OUT = "public/art/iso/"; S = "tools/art/staff_src/"
K = 1.5            # điểm ảnh xuất ra / đơn vị phòng
HH = 205.0         # chiều cao nhân vật đi (đơn vị phòng), khớp chiều cao nhân vật vector

def bgmask(a):
    mn, mx = a.min(2), a.max(2)
    light = (mn >= 236) & (mx - mn <= 14)
    lab, k = ndi.label(light)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    small = ndi.label(light & ~bg)
    for i, s in enumerate(ndi.sum(light & ~bg, small[0], range(1, small[1] + 1))):
        if s < 700:
            comp = small[0] == i + 1
            ring = ndi.binary_dilation(comp, iterations=3) & ~comp
            if ring.any() and (a[ring].min(1) < 120).mean() < 0.25 and a[comp].min() >= 244: bg |= comp
    return bg

def cut(path, dil=2, minh=120):
    im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(int)
    bg = bgmask(a)
    fg = ndi.binary_erosion(~bg, iterations=1)
    clus, m = ndi.label(ndi.binary_dilation(fg, iterations=dil))
    out = []
    for i, sl in enumerate(ndi.find_objects(clus)):
        if sl[0].stop - sl[0].start < minh: continue
        mask = (clus[sl] == i + 1) & fg[sl]
        mask = despur(mask)
        rgba = np.dstack([np.asarray(im)[sl], (ndi.gaussian_filter(mask.astype(float), 0.7) * 255).astype(np.uint8)])
        out.append((sl[1].start, sl[0].start, Image.fromarray(rgba, "RGBA")))
    return out

def despur(mask):
    """Bỏ nét mảnh dài dính vào nhân vật (vệt mặt quầy trong khung pha chế): giữ phần gần thân sau khi mở ảnh."""
    core = ndi.binary_opening(mask, structure=np.ones((7, 7)))
    keep = ndi.binary_dilation(core, iterations=9)
    lab, n = ndi.label(mask & keep)
    if n > 1:
        sizes = ndi.sum(mask & keep, lab, range(1, n + 1)); keep2 = lab == (1 + int(np.argmax(sizes)))
        # thêm lại mảnh nhỏ gần thân (ly, ấm, hơi nước) thuộc cùng cụm
        return keep2 | (mask & ndi.binary_dilation(keep2, iterations=6) & keep)
    return mask & keep

def box(fr):
    al = np.asarray(fr)[:, :, 3] > 40; ys, xs = np.nonzero(al)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def anchor_feet(fr):
    al = np.asarray(fr)[:, :, 3] > 40; ys, xs = np.nonzero(al)
    top = ys.min(); band = al[top: top + int((ys.max() - top) * 0.5)]
    cx = np.nonzero(band.any(0))[0]; return (cx.min() + cx.max()) / 2, ys.max() + 1

def save(fr, name, unit):
    fr.resize((max(1, round(fr.width * unit * K)), max(1, round(fr.height * unit * K))), Image.LANCZOS).save(OUT + name, optimize=True)

# id, tệp, tên các khung hàng 3
SETS = [("mai", "mai.png", ["brew", "stir", "serve", "bow"]),
        ("tu", "tu.png", ["brew", "stir", "serve", "bow"]),
        ("ngan", "ngan.png", ["brew", "stir", "serve", "idle", "wave", "talk", "bow"]),
        ("hanh", "hanh.png", ["brew", "stir", "serve", "idle", "talk", "bow"]),
        ("khang", "khang.png", ["brew", "stir", "serve", "bow"])]
meta = {}; dbg = []
for sid, fn, w3 in SETS:
    frs = cut(S + fn)
    assert len(frs) == 12 + len(w3), (sid, len(frs))
    frs.sort(key=lambda f: f[1] + f[2].height / 2)
    r1, r2, r3 = frs[:6], frs[6:12], frs[12:]
    r1.sort(key=lambda f: f[0]); r2.sort(key=lambda f: f[0]); r3.sort(key=lambda f: f[0])
    walkh = [f[2].height for f in r1 + r2]
    unit = HH / float(np.median(walkh))
    # chiều cao thân đứng đầy đủ làm chuẩn cho khung bị cắt ngang quầy: khung "serve" (bưng khay) luôn thấy đủ chân
    serve = r3[w3.index("serve")][2]; ref_h = box(serve)[3] - box(serve)[1]
    names = [f"walkF{i}" for i in range(6)] + [f"walkB{i}" for i in range(6)] + w3
    for nm, f in zip(names, r1 + r2 + r3):
        fr = f[2]; x0, y0, x1, y1 = box(fr)
        ax, ay = anchor_feet(fr)
        if nm in ("brew", "stir") and (y1 - y0) < 0.86 * ref_h:   # khung cắt ngang quầy: neo theo đỉnh đầu + chiều cao đứng
            ay = y0 + ref_h
        save(fr, f"staff_{sid}_{nm}.png", unit)
        meta.setdefault(sid, {})[nm] = {"w": round(fr.width * unit, 1), "h": round(fr.height * unit, 1), "ax": round(ax * unit, 1), "ay": round(ay * unit, 1)}
        dbg.append((sid, nm, fr, ax, ay))
json.dump(meta, open(OUT + "staff.json", "w"), indent=1)

sheet = Image.new("RGBA", (2400, 1700), (150, 190, 120, 255)); x = y = 0
for sid, nm, f, ax, ay in dbg:
    f2 = f.copy(); f2.thumbnail((170, 220))
    if x + f2.width > 2400: x = 0; y += 225
    sheet.alpha_composite(f2, (x, y)); x += f2.width + 4
sheet.crop((0, 0, 2400, y + 225)).save("docs/art/staff_frames.png")
print(sum(os.path.getsize(OUT + p) for p in os.listdir(OUT) if p.startswith("staff_")) // 1024, "KB")
