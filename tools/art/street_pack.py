"""Phase 75: cắt 13 bảng phố nhìn chéo (tools/art/street_src) -> public/art/street/*.png + street.json.
Mọi kích thước trong street.json là điểm ảnh thế giới (ô nền rộng 168); tệp ảnh lớn gấp K lần cho màn hình nét."""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
S = "tools/art/street_src/"; OUT = "public/art/street/"
K = 1.0
os.makedirs(OUT, exist_ok=True)

def bgmask(a):
    mn, mx = a.min(2), a.max(2)
    light = (mn >= 236) & (mx - mn <= 16)
    lab, k = ndi.label(light)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    return np.isin(lab, list(edge))

def cut(path, dil=3, big=150, join=140):
    """Tách cụm; mảnh nhỏ (dây điện, giọt nước, cần câu) gộp vào cụm lớn gần nhất. Trả (x0, y0, ảnh RGBA) theo thứ tự tìm thấy."""
    im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(int)
    fg = ndi.binary_erosion(~bgmask(a), iterations=1)
    clus, m = ndi.label(ndi.binary_dilation(fg, iterations=dil))
    objs = ndi.find_objects(clus)
    groups = {i: [i] for i, sl in enumerate(objs) if max(sl[0].stop - sl[0].start, sl[1].stop - sl[1].start) >= big}
    def dist(p, q):
        dy = max(0, p[0].start - q[0].stop, q[0].start - p[0].stop); dx = max(0, p[1].start - q[1].stop, q[1].start - p[1].stop)
        return (dx * dx + dy * dy) ** 0.5
    for i, sl in enumerate(objs):
        if i in groups or (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) < 40: continue
        j = min(groups, key=lambda g: dist(sl, objs[g]))
        if dist(sl, objs[j]) < join: groups[j].append(i)
    out = []
    for g, ids in groups.items():
        y0 = min(objs[i][0].start for i in ids); y1 = max(objs[i][0].stop for i in ids)
        x0 = min(objs[i][1].start for i in ids); x1 = max(objs[i][1].stop for i in ids)
        mask = np.zeros((y1 - y0, x1 - x0), bool)
        for i in ids:
            sl = objs[i]; mask[sl[0].start - y0: sl[0].stop - y0, sl[1].start - x0: sl[1].stop - x0] |= (clus[sl] == i + 1) & fg[sl]
        rgba = np.dstack([np.asarray(im)[y0:y1, x0:x1], (ndi.gaussian_filter(mask.astype(float), 0.7) * 255).astype(np.uint8)])
        out.append((x0, y0, Image.fromarray(rgba, "RGBA")))
    return out

def grid(frs, rows, cols):
    """Xếp theo hàng rồi theo cột."""
    frs = sorted(frs, key=lambda f: f[1] + f[2].height / 2)
    assert len(frs) == rows * cols, (len(frs), rows, cols)
    out = []
    for r in range(rows): out += sorted(frs[r * cols:(r + 1) * cols], key=lambda f: f[0])
    return [f[2] for f in out]

def bottom_x(fr):
    al = np.asarray(fr)[:, :, 3] > 60; ys, xs = np.nonzero(al)
    low = ys >= ys.max() - 4
    return float(np.median(xs[low]))

meta = {}
def save(name, fr, width=None, height=None, anchor="bottom", ax=None, ay=None):
    """width / height: kích thước thế giới (một trong hai); anchor: bottom = đỉnh thấp nhất, center = tâm đáy (xe), tile = tâm mặt ô."""
    s = (width / fr.width) if width else (height / fr.height)
    w, h = fr.width * s, fr.height * s
    fr.resize((max(1, round(w * K)), max(1, round(h * K))), Image.LANCZOS).save(OUT + name + ".png", optimize=True)
    if anchor == "bottom": axf, ayf = bottom_x(fr) / fr.width, 1.0
    elif anchor == "center": axf, ayf = 0.5, 0.9
    elif anchor == "centroid":
        al = np.asarray(fr)[:, :, 3].astype(float); axf = float((al.sum(0) * np.arange(fr.width)).sum() / al.sum()) / fr.width; ayf = 0.99
    elif anchor == "tile": axf, ayf = 0.5, (fr.width / 4) / fr.height
    else: axf, ayf = ax, ay
    meta[name] = {"w": round(w, 1), "h": round(h, 1), "ax": round(axf, 3), "ay": round(ayf, 3)}

# ---- nhà (A1 nhà ống, A2 công trình công cộng, A3 cửa hàng): width = bề ngang thế giới
for sheet, rows, cols, names, widths in [
    ("a1", 3, 2, ["nha1", "nha2", "nha3", "nha4", "nha5", "nha6"], [520] * 6),
    ("a2", 2, 2, ["ubnd", "yte", "congan", "nganhang"], [860, 780, 680, 760]),
    ("a3", 2, 2, ["suaxe", "taphoa", "chothue", "cho"], [520, 560, 520, 1000]),
]:
    frs = grid(cut(S + sheet + ".png", dil=4, big=300, join=160), rows, cols)
    for n, f, w in zip(names, frs, widths): save(n, f, width=w)

# ---- ô nền 4x4: mặt ô là hình thoi rộng 168 (+ vành viền)
TILES = ["gach", "gachvang", "lat", "bovia", "nhua", "nhua2", "nhuavach", "vachsang", "nap", "co", "co2", "cohoa", "gachbong", "bosong", "nuoc", "nuocsen"]
for n, f in zip(TILES, grid(cut(S + "tiles.png", dil=3, big=150, join=30), 4, 4)): save("t_" + n, f, width=172, anchor="tile")

# ---- đồ đường phố 4x5
PROPS = [("coted", 440), ("den", 340), ("tramxe", 330), ("thungrac", 95), ("ghe", 150),
         ("cay_sua", 330), ("cay_phuong", 340), ("cay_da", 400), ("chuoi", 210), ("chau1", 80),
         ("chau2", 120), ("xehang", 180), ("banxanh", 70), ("ghenhua", 55), ("xemay", 115),
         ("xedap", 100), ("bien", 230), ("hopthu", 160), ("meo", 58), ("raotre", 200)]
for (n, v), f in zip(PROPS, grid(cut(S + "props.png", dil=3, big=60, join=30), 4, 5)):
    save("p_" + n, f, height=v) if n not in ("ghe", "raotre") else save("p_" + n, f, width=v)

# ---- xe 5x4 (hướng: dr = xuống phải +gx, ul = lên trái -gx, dl = xuống trái +gy, ur = lên phải -gy)
VEH = [("moto", 190), ("ship", 200), ("xedap", 190), ("taxi", 360), ("buyt", 640)]
frs = grid(cut(S + "vehicles.png", dil=4, big=100, join=40), 5, 4)
for r, (n, w) in enumerate(VEH):
    for d, f in zip(["dr", "ul", "dl", "ur"], frs[r * 4:(r + 1) * 4]): save(f"v_{n}_{d}", f, width=w, anchor="center")

# ---- Phase 80: xe lực lượng, xe ôm có khách, xe cứu thương 4x4 (cùng thứ tự hướng như bảng xe)
VEH2 = [("congan", 215), ("csgt", 215), ("xeom", 205), ("cuuthuong", 380)]
frs = grid(cut(S + "vehicles2.png", dil=4, big=100, join=40), 4, 4)
for r, (n, w) in enumerate(VEH2):
    for d, f in zip(["dr", "ul", "dl", "ur"], frs[r * 4:(r + 1) * 4]): save(f"v_{n}_{d}", f, width=w, anchor="center")

# ---- Phase 80: mặt tiền quán (facade.png: trái = đang mở, phải = cho thuê). Neo ở góc chân tường trước (ô 7,7);
# mặt cửa (hướng xuống phải) dài 560 px ảnh = 7 ô = 588 px thế giới. Mặt bên trong ảnh ngắn hơn (khoảng 5,5 ô).
FS = 588 / 560
for n, (x0, y0, f) in zip(["q_open", "q_rent"], sorted(cut(S + "facade.png", dil=4, big=300, join=160), key=lambda f: f[0])):
    save(n, f, width=f.width * FS, anchor="custom", ax=601 / f.width, ay=1063 / f.height)

# ---- công viên, bờ sông 2x5
PARK = [("cong", 270, "w"), ("phunnuoc", 300, "w"), ("lancan", 190, "w"), ("cauta", 430, "w"), ("thuyen", 330, "w"),
        ("thuyenmai", 430, "w"), ("sen", 220, "w"), ("bangtin", 150, "w"), ("den2", 390, "h"), ("bacthem", 260, "w")]
for (n, v, k), f in zip(PARK, grid(cut(S + "park.png", dil=3, big=100, join=60), 2, 5)):
    save("k_" + n, f, **({"width": v} if k == "w" else {"height": v}))

# ---- người đi đường: mỗi người 12 khung (đi từ trước 6, đi từ sau 6); cùng chiều cao 205
PED = ["granny", "boy", "office", "vendor", "worker", "mother", "chutu", "coba", "congan", "csgt", "bacsi", "qltt"]
for pid in PED:
    frs = cut(S + f"ped_{pid}.png", dil=4, big=250, join=120)
    assert len(frs) == 12, (pid, len(frs))
    frs.sort(key=lambda f: f[1] + f[2].height / 2)
    r1 = [f[2] for f in sorted(frs[:6], key=lambda f: f[0])]; r2 = [f[2] for f in sorted(frs[6:], key=lambda f: f[0])]
    hs = [f.height for f in r1 + r2]; unit = 205.0 / float(np.median(hs))
    for i, f in enumerate(r1): save(f"c_{pid}_walkF{i}", f, width=f.width * unit, anchor="centroid")
    for i, f in enumerate(r2): save(f"c_{pid}_walkB{i}", f, width=f.width * unit, anchor="centroid")

# ---- Phase 82: bảng động tác (act_<id>.png: 3 hàng x 4 khung: đứng thở, nói chuyện, làm việc), cùng chiều cao người với bảng đi bộ
ACT_ROWS = ["idle", "talk", "work"]
for fn in sorted(os.listdir(S)):
    if not (fn.startswith("act_") and fn.endswith(".png")): continue
    pid = fn[4:-4]
    frs = cut(S + fn, dil=4, big=250, join=120)
    assert len(frs) == 12, (pid, len(frs))
    frs.sort(key=lambda f: f[1] + f[2].height / 2)
    rows = [[f[2] for f in sorted(frs[r * 4:(r + 1) * 4], key=lambda f: f[0])] for r in range(3)]
    unit = 205.0 / float(np.median([f.height for f in rows[0]]))   # người đứng cao bằng khung đi
    for name, row in zip(ACT_ROWS, rows):
        for i, f in enumerate(row):   # neo ở giữa hai bàn chân (dải 10% dưới cùng): tay vung ra không làm người xê dịch giữa các khung
            al = np.asarray(f)[:, :, 3] > 60; ys, xs = np.nonzero(al); band = ys >= ys.max() - max(6, int(0.1 * f.height))
            save(f"c_{pid}_{name}{i}", f, width=f.width * unit, anchor="custom", ax=float(np.median(xs[band])) / f.width, ay=0.99)

# ---- mèo vẫy đuôi (cat.png: 6 con ngồi; dùng con 2, 3 và con 4, 5 lật ngược), căn theo đầu, cùng một khung
cf = sorted(cut(S + "cat.png", dil=6, big=300, join=200), key=lambda f: f[0])
assert len(cf) == 6
pick = [(cf[1][2], False), (cf[2][2], False), (cf[3][2], True), (cf[4][2], True)]
pick = [im.transpose(Image.FLIP_LEFT_RIGHT) if fl else im for im, fl in pick]
def headx(im):
    ys, xs = np.nonzero(np.asarray(im)[:40, :, 3] > 60); return float(np.median(xs))
hxs = [headx(im) for im in pick]
L = max(hxs); Rr = max(im.width - h for im, h in zip(pick, hxs)); Hc = max(im.height for im in pick)
paws = pick[1].height                       # con đuôi dựng thẳng: đáy ảnh là chân
sc = 58 / paws
for i, (im, h) in enumerate(zip(pick, hxs)):
    cv = Image.new("RGBA", (round(L + Rr), Hc), (0, 0, 0, 0)); cv.alpha_composite(im, (round(L - h), 0))
    save(f"k_cat{i}", cv, width=cv.width * sc, anchor="custom", ax=L / cv.width, ay=paws / Hc)

# ---- Phase 83: tài xế = đầu và vai cắt từ nhân vật chibi AI có sẵn (cùng nét với phố). d_<id>_F nhìn trước, d_<id>_B nhìn sau; neo ở giữa đầu
for _id in ("vendor", "qltt", "bacsi"):
    for _d in ("F", "B"):
        _n = f"c_{_id}_walk{_d}0"; _m = meta[_n]
        _im = Image.open(OUT + _n + ".png").convert("RGBA"); _ch = round(_im.height * 0.5)
        _cr = _im.crop((0, 0, _im.width, _ch)); _a = np.asarray(_cr).copy()
        _f0 = int(_ch * 0.62)
        for _y in range(_f0, _ch): _a[_y, :, 3] = (_a[_y, :, 3] * (1 - (_y - _f0) / (_ch - _f0)) ** 1.2).astype(np.uint8)   # đáy mờ dần: hoà vào táp-lô
        _dn = f"d_{_id}_{_d}"; Image.fromarray(_a).save(OUT + _dn + ".png", optimize=True)
        meta[_dn] = {"w": _m["w"], "h": round(_m["h"] * _ch / _im.height, 1), "ax": 0.5, "ay": 0.36}

# k_ringtable, k_shuttle chép tay từ ảnh chill: giữ nguyên mục cũ trong street.json (nếu có)
if os.path.exists(OUT + "street.json"):
    _old = json.load(open(OUT + "street.json"))
    for _k in ("k_ringtable", "k_shuttle"):
        if _k in _old: meta.setdefault(_k, _old[_k])
json.dump(meta, open(OUT + "street.json", "w"), indent=0)
tot = sum(os.path.getsize(OUT + p) for p in os.listdir(OUT) if p.endswith(".png"))
print(len(meta), "ảnh,", tot // 1024, "KB")
# bảng xem thử
sheet = Image.new("RGBA", (2400, 1800), (150, 190, 120, 255)); x = y = 0; rowh = 0
for fn in sorted(os.listdir(OUT)):
    if not fn.endswith(".png") or fn.startswith("c_") and not fn.endswith("walkF0.png"): continue
    im = Image.open(OUT + fn); im.thumbnail((210, 260))
    if x + im.width > 2400: x = 0; y += rowh + 6; rowh = 0
    sheet.alpha_composite(im, (x, y)); x += im.width + 6; rowh = max(rowh, im.height)
sheet.crop((0, 0, 2400, y + rowh + 6)).save("docs/art/street_frames.png")
