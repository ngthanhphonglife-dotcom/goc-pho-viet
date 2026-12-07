"""Cắt 4 bảng khách (đi trước 6, đi sau 6, ngồi 4) + bảng đồ ngoài trời (8 vật) -> public/art/iso/guest_*.png, prop_*.png + guests.json, props.json (đơn vị phòng)."""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
OUT = "public/art/iso/"
G = "tools/art/guest_src/"; P = "tools/art/prop_src/"
K = 1.5                      # điểm ảnh xuất ra / đơn vị phòng

def bgmask(a):
    """Nền = vùng gần trắng nối với mép ảnh (áo trắng nằm trong viền nên được giữ)."""
    mn, mx = a.min(2), a.max(2)
    light = (mn >= 236) & (mx - mn <= 14)
    lab, k = ndi.label(light)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    # túi nền nhỏ kẹp giữa tay và thân: trắng tinh, không viền quanh -> coi là nền
    small = ndi.label(light & ~bg)
    for i, s in enumerate(ndi.sum(light & ~bg, small[0], range(1, small[1] + 1))):
        if s < 700:
            comp = small[0] == i + 1
            ring = ndi.binary_dilation(comp, iterations=3) & ~comp
            if ring.any() and (a[ring].min(1) < 120).mean() < 0.25 and a[comp].min() >= 244: bg |= comp
    return bg

def cut(path, dil, minh=120):
    im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(int)
    bg = bgmask(a)
    fg = ndi.binary_erosion(~bg, iterations=1)
    clus, m = ndi.label(ndi.binary_dilation(fg, iterations=dil))
    out = []
    for i, sl in enumerate(ndi.find_objects(clus)):
        if sl[0].stop - sl[0].start < minh: continue
        mask = (clus[sl] == i + 1) & fg[sl]
        rgba = np.dstack([np.asarray(im)[sl], (ndi.gaussian_filter(mask.astype(float), 0.7) * 255).astype(np.uint8)])
        out.append((sl[1].start, sl[0].start, Image.fromarray(rgba, "RGBA")))
    return out

def anchor_feet(fr):
    al = np.asarray(fr)[:, :, 3] > 40; ys, xs = np.nonzero(al)
    top = ys.min(); band = al[top: top + int((ys.max() - top) * 0.5)]
    cx = np.nonzero(band.any(0))[0]; return (cx.min() + cx.max()) / 2, ys.max() + 1

def anchor_base(fr):
    al = np.asarray(fr)[:, :, 3] > 40; ys, xs = np.nonzero(al)
    bot = ys.max(); band = al[max(0, bot - int((bot - ys.min()) * 0.1)): bot + 1]
    cx = np.nonzero(band.any(0))[0]; return (cx.min() + cx.max()) / 2, bot + 1

def stool_anchor(fr):
    """Ghế nhựa đỏ trong khung ngồi: neo ở giữa đáy ghế (điểm chạm đất của ghế)."""
    a = np.asarray(fr).astype(int); h = a.shape[0]
    red = (a[..., 0] > 150) & (a[..., 1] < 90) & (a[..., 2] < 90) & (a[..., 3] > 200)
    red[: int(h * 0.55)] = False
    ys, xs = np.nonzero(red)
    return (xs.min() + xs.max()) / 2, ys.max() + 5

def save(fr, name, unit):
    fr.resize((max(1, round(fr.width * unit * K)), max(1, round(fr.height * unit * K))), Image.LANCZOS).save(OUT + name, optimize=True)

SETS = [("office", "office.png", 205.0), ("student", "student.png", 198.0), ("elder", "elder.png", 188.0), ("shipper", "shipper.png", 206.0)]
gmeta = {}; dbg = []
for sid, fn, hh in SETS:
    frs = cut(G + fn, 2)
    assert len(frs) == 16, (sid, len(frs))
    frs.sort(key=lambda f: f[1] + f[2].height / 2)          # theo hàng (cao -> thấp)
    rows = [sorted(frs[0:6], key=lambda f: f[0]), sorted(frs[6:12], key=lambda f: f[0]), sorted(frs[12:16], key=lambda f: f[0])]
    walkh = [f[2].height for f in rows[0] + rows[1]]
    unit = hh / float(np.median(walkh))
    names = [f"walkF{i}" for i in range(6)] + [f"walkB{i}" for i in range(6)] + [f"sit{i}" for i in range(4)]
    for nm, f in zip(names, rows[0] + rows[1] + rows[2]):
        fr = f[2]
        ax, ay = stool_anchor(fr) if nm.startswith("sit") else anchor_feet(fr)
        save(fr, f"guest_{sid}_{nm}.png", unit)
        gmeta.setdefault(sid, {})[nm] = {"w": round(fr.width * unit, 1), "h": round(fr.height * unit, 1), "ax": round(ax * unit, 1), "ay": round(ay * unit, 1)}
        dbg.append((sid, nm, fr))
json.dump(gmeta, open(OUT + "guests.json", "w"), indent=1)

# ---- đồ ngoài trời
PROPS = [("phuong", "h", 420), ("bang", "h", 340), ("chuoi", "h", 210), ("xemay", "h", 150),
         ("den", "h", 340), ("raotre", "w", 200), ("banghe", "w", 190), ("xebm", "h", 220)]
cl = cut(P + "outdoor.png", 7, 200)
assert len(cl) == 8, len(cl)
cl.sort(key=lambda f: (f[1] + f[2].height / 2 > 768, f[0]))
pmeta = {}
for (nm, by, tgt), f in zip(PROPS, cl):
    fr = f[2]
    if nm == "den":   # quầng sáng đèn: vàng nhạt -> trong suốt dần
        a = np.array(fr).astype(int); mn = a[..., :3].min(2)
        glow = (mn >= 200) & (a[..., 3] > 0)
        lab, k = ndi.label(glow)
        a[..., 3] = np.where(glow, np.clip((255 - mn) * 5, 0, 255) * a[..., 3] // 255, a[..., 3])
        fr = Image.fromarray(a.astype(np.uint8), "RGBA")
    if nm == "raotre":   # khe trắng giữa các thanh tre -> trong suốt
        a = np.array(fr).astype(int); mn, mx = a[..., :3].min(2), a[..., :3].max(2)
        a[..., 3] = np.where((mn >= 222) & (mx - mn <= 22), 0, a[..., 3]); fr = Image.fromarray(a.astype(np.uint8), "RGBA")
    unit = tgt / (fr.height if by == "h" else fr.width)
    ax, ay = anchor_base(fr)
    save(fr, f"prop_{nm}.png", unit)
    pmeta[nm] = {"w": round(fr.width * unit, 1), "h": round(fr.height * unit, 1), "ax": round(ax * unit, 1), "ay": round(ay * unit, 1)}
    dbg.append(("prop", nm, fr))
json.dump(pmeta, open(OUT + "props.json", "w"), indent=1)

sheet = Image.new("RGBA", (2400, 1500), (150, 190, 120, 255)); x = y = 0
for sid, nm, f in dbg:
    f2 = f.copy(); f2.thumbnail((180, 230))
    if x + f2.width > 2400: x = 0; y += 235
    sheet.alpha_composite(f2, (x, y)); x += f2.width + 4
sheet.crop((0, 0, 2400, y + 235)).save("docs/art/guest_prop_frames.png")
print(sum(os.path.getsize(OUT + p) for p in os.listdir(OUT) if p.startswith(("guest_", "prop_"))) // 1024, "KB")
