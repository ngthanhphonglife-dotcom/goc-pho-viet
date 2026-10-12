"""Dựng khung hình từ chính hình vẽ (SVG) và quy tắc ánh sáng của game Góc Phố Việt."""
import json, math, os, io
import numpy as np
import cairosvg
from PIL import Image, ImageDraw

_R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
ART = os.environ.get("GPV_ART", _R + "/public/art")
def _art_key():
    # khoá bộ nhớ đệm theo nội dung art hiện tại, để art mới trong game không bị lẫn với bản cũ
    import hashlib
    h = hashlib.md5()
    for root, _, fs in sorted(os.walk(ART)):
        for f in sorted(fs):
            p = os.path.join(root, f); st = os.stat(p); h.update(f"{p}{st.st_size}".encode())
    return h.hexdigest()[:10]
CACHE = os.environ.get("GPV_CACHE", "/tmp/gpv-cache-" + _art_key()); os.makedirs(CACHE, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)
WORLD = json.load(open(f"{ART}/world/layers.json"))
CHARS = json.load(open(f"{ART}/chars/characters.json"))
CH = {c["id"]: c for c in CHARS["chars"]}
RIG = CHARS["rig"]
FACES = CHARS["faces"]
WW, WH = WORLD["width"], WORLD["height"]


def png(svg_path, out_name, scale=1.0, w=None, h=None):
    out = f"{CACHE}/{out_name}.png"
    if not os.path.exists(out):
        kw = {}
        if w and h: kw = dict(output_width=int(w), output_height=int(h))
        else: kw = dict(scale=scale)
        cairosvg.svg2png(url=svg_path, write_to=out, **kw)
    return Image.open(out).convert("RGBA")


# ---------------- lớp cảnh ----------------
_layers = {}
def layer(name):
    if name in _layers: return _layers[name]
    if name == "main":
        im = Image.new("RGBA", (WW, WH), (0, 0, 0, 0))
        for ch in WORLD["layers"][3]["chunks"]:
            part = png(f"{ART}/world/{ch['file']}.svg", f"w_{ch['file']}")
            im.alpha_composite(part, (ch["x0"], 0))
    else:
        im = png(f"{ART}/world/{name}.svg", f"w_{name}")
    _layers[name] = im
    return im

PARA = {"far": 0.25, "back": 0.5, "main": 1.0, "front": 1.25}

_props = {}
def prop(pid):
    if pid in _props: return _props[pid]
    p = next(x for x in WORLD["props"] if x["id"] == pid)
    im = png(f"{ART}/world/props/{pid}.svg", f"p_{pid}", w=p["w"], h=p["h"])
    _props[pid] = (im, p)
    return _props[pid]


# ---------------- ánh sáng theo giờ (đúng bảng của Atmosphere.ts) ----------------
KEYS = [
    (0, (0.45, 0.49, 0.74), (0.07, 0.09, 0.24), 0.85, 1, 1), (5, (0.5, 0.54, 0.78), (0.1, 0.13, 0.3), 0.8, 1, 1),
    (6, (1, 0.9, 0.82), (1, 0.8, 0.62), 0.3, 0.15, 0), (8, (1, 1, 1), (1, 1, 1), 0, 0, 0), (15, (1, 1, 1), (1, 1, 1), 0, 0, 0),
    (16.5, (1, 0.93, 0.8), (1, 0.75, 0.45), 0.3, 0, 0), (17.75, (1, 0.78, 0.62), (1, 0.52, 0.3), 0.55, 0.25, 0),
    (18.75, (0.72, 0.62, 0.8), (0.42, 0.3, 0.55), 0.65, 0.8, 0.3), (20, (0.5, 0.54, 0.78), (0.1, 0.13, 0.3), 0.8, 1, 1),
    (24, (0.45, 0.49, 0.74), (0.07, 0.09, 0.24), 0.85, 1, 1),
]
def sample(h):
    i = 0
    while i < len(KEYS) - 2 and h >= KEYS[i + 1][0]: i += 1
    a, b = KEYS[i], KEYS[i + 1]
    t = min(1, max(0, (h - a[0]) / (b[0] - a[0])))
    lp = lambda x, y: x + (y - x) * t
    mix = lambda x, y: tuple(lp(x[k], y[k]) for k in range(3))
    return dict(tint=mix(a[1], b[1]), sky=mix(a[2], b[2]), skyA=lp(a[3], b[3]), light=lp(a[4], b[4]), stars=lp(a[5], b[5]))


def multiply(im, tint):
    a = np.asarray(im).astype(np.float32)
    a[..., 0] *= tint[0]; a[..., 1] *= tint[1]; a[..., 2] *= tint[2]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")


_glow = None
def glow_tex():
    global _glow
    if _glow is None:
        n = 128
        yy, xx = np.mgrid[0:n, 0:n]
        d = np.sqrt((xx - 63.5) ** 2 + (yy - 63.5) ** 2) / 64
        d = np.clip(d, 0, 1)
        a = np.where(d < 0.35, 1 - (1 - 0.55) * d / 0.35, 0.55 * (1 - (d - 0.35) / 0.65))
        a = np.clip(a, 0, 1)
        _glow = (a, np.array([255, 214, 140]) * (1 - np.clip((d - 0.0) / 1.0, 0, 1))[..., None] * 0 + np.array([255, 190, 110]))
    return _glow


def add_glow(base_f, cx, cy, rx, ry, alpha, color=(255, 196, 120)):
    """Cộng màu quầng sáng vào ảnh float (H,W,3)."""
    H, W = base_f.shape[:2]
    x0, x1 = int(max(0, cx - rx)), int(min(W, cx + rx)); y0, y1 = int(max(0, cy - ry)), int(min(H, cy + ry))
    if x1 <= x0 or y1 <= y0: return
    yy, xx = np.mgrid[y0:y1, x0:x1]
    d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    a = np.where(d < 0.35, 1 - 0.45 * d / 0.35, 0.55 * (1 - (d - 0.35) / 0.65))
    a = np.clip(a, 0, 1) * alpha
    for k in range(3): base_f[y0:y1, x0:x1, k] += a * color[k]


def add_rect_light(base_f, x, y, w, h, alpha, color=(255, 198, 112)):
    H, W = base_f.shape[:2]
    x0, x1, y0, y1 = int(max(0, x)), int(min(W, x + w)), int(max(0, y)), int(min(H, y + h))
    if x1 <= x0 or y1 <= y0: return
    for k in range(3): base_f[y0:y1, x0:x1, k] += alpha * color[k]


# ---------------- nhân vật (ghép đúng bộ khớp của game) ----------------
_sheets = {}
RS = 2
def sheet(cid):
    if cid in _sheets: return _sheets[cid]
    c = CH[cid]
    im = png(f"{ART}/chars/{c['file']}", f"c_{cid}", scale=RS)
    parts = {}
    for k, p in c["parts"].items():
        parts[k] = im.crop((p["x"] * RS, p["y"] * RS, (p["x"] + p["w"]) * RS, (p["y"] + p["h"]) * RS))
    _sheets[cid] = parts
    return parts

_faces = {}
def faces():
    if _faces: return _faces
    im = png(f"{ART}/chars/{FACES['file']}", "c_faces", scale=RS)
    for k, p in FACES["parts"].items():
        _faces[k] = im.crop((p["x"] * RS, p["y"] * RS, (p["x"] + p["w"]) * RS, (p["y"] + p["h"]) * RS))
    return _faces

def T(x, y): return np.array([[1, 0, x], [0, 1, y], [0, 0, 1]], float)
def R(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], float)
def S(x, y): return np.array([[x, 0, 0], [0, y, 0], [0, 0, 1]], float)


def _draw_part(canvas, img, anchor, M):
    px, py = anchor
    F = M @ T(-px, -py) @ S(1 / RS, 1 / RS)
    Fi = np.linalg.inv(F)
    out = img.transform(canvas.size, Image.AFFINE, (Fi[0, 0], Fi[0, 1], Fi[0, 2], Fi[1, 0], Fi[1, 1], Fi[1, 2]), resample=Image.BICUBIC)
    canvas.alpha_composite(out)


POSES = {
    "stand": dict(thighF=0, thighB=0, shinF=0, shinB=0, armF=0.1, armB=-0.1, lean=0, head=0.02),
    "serve": dict(thighF=0, thighB=0, shinF=0, shinB=0, armF=-1.5, armB=-0.25, lean=0.04, head=0.02),
    "talk": dict(thighF=0, thighB=0, shinF=0, shinB=0, armF=-0.7, armB=-0.1, lean=0, head=0.02),
    "wave": dict(thighF=0, thighB=0, shinF=0, shinB=0, armF=-2.65, armB=-0.1, lean=-0.03, head=0.02),
    "brew": dict(thighF=0, thighB=0, shinF=0, shinB=0, armF=-1.25, armB=-0.9, lean=0.07, head=0.08),
}
def walk_pose(t):
    p = t * 8.2
    return dict(thighF=-0.5 * math.sin(p), thighB=0.5 * math.sin(p), shinF=0.6 * max(0, math.sin(p + 2.3)), shinB=0.6 * max(0, math.sin(p + 2.3 + math.pi)),
                armF=0.45 * math.sin(p), armB=-0.45 * math.sin(p), lean=0.05, head=0.02, bob=-3.2 * abs(math.cos(p)))


def char_image(cid, pose="stand", face="normal", k=1.0, direction=1, umbrella=False, bob=0):
    """Trả về (ảnh RGBA, (ax, ay)) với (ax, ay) là chân nhân vật trong ảnh. k = px ảnh trên đơn vị thế giới."""
    r = RIG; info = CH[cid]; parts = sheet(cid)
    P = POSES[pose] if isinstance(pose, str) else pose
    Wc, Hc = int(560 * k), int(480 * k)
    ax, ay = Wc // 2, int(Hc - 36 * k)
    canvas = Image.new("RGBA", (Wc, Hc), (0, 0, 0, 0))
    bobv = P.get("bob", bob) if isinstance(P, dict) else bob
    root = T(ax, ay) @ S(k * direction, k) @ T(0, bobv)
    def A(k_): return (info["parts"][k_]["px"], info["parts"][k_]["py"])
    upper = root @ T(0, r["torsoY"]) @ R(P["lean"]) @ T(0, -r["torsoY"])
    # lưng + tay sau
    if "back" in parts: _draw_part(canvas, parts["back"], A("back"), upper @ T(0, r["torsoY"]))
    _draw_part(canvas, parts["arm"], A("arm"), upper @ T(-r["shoulderX"], r["shoulderY"]) @ R(P["armB"]))
    # chân sau, chân trước
    for hx, th, sh in ((-r["hipX"], P["thighB"], P["shinB"]), (r["hipX"], P["thighF"], P["shinF"])):
        leg = root @ T(hx, r["hipY"]) @ R(th)
        _draw_part(canvas, parts["thigh"], A("thigh"), leg)
        _draw_part(canvas, parts["shin"], A("shin"), leg @ T(0, r["knee"]) @ R(sh))
    # thân, đầu, mặt
    _draw_part(canvas, parts["torso"], A("torso"), upper @ T(0, r["torsoY"]))
    head = upper @ T(0, r["headY"]) @ R(P["head"])
    _draw_part(canvas, parts["head"], A("head"), head)
    fi = FACES["parts"][face]
    _draw_part(canvas, faces()[face], (fi["px"], fi["py"]), head)
    if "glasses" in parts: _draw_part(canvas, parts["glasses"], A("glasses"), head)
    # tay trước (+ vật cầm)
    arm = upper @ T(r["shoulderX"], r["shoulderY"]) @ R(P["armF"])
    _draw_part(canvas, parts["arm"], A("arm"), arm)
    if "hand" in parts: _draw_part(canvas, parts["hand"], A("hand"), arm @ T(0, r["hand"]))
    return canvas, (ax, ay)


# ---------------- khung nhìn ----------------
VIEW_W, VIEW_H = 1080, 1920
Y0 = WH - VIEW_H  # 420


def _paste_world(base, im, wx, wy, cx, y0, p=1.0):
    """Dán ảnh có góc trái trên ở (wx, wy) của thế giới; lớp cuộn chậm p."""
    vx, vy = int(round(wx - cx * p)), int(round(wy - y0))
    if vx >= base.width or vy >= base.height or vx + im.width <= 0 or vy + im.height <= 0: return
    base.alpha_composite(im, (vx, vy)) if (vx >= 0 and vy >= 0) else _paste_clip(base, im, vx, vy)

def _paste_clip(base, im, vx, vy):
    sx, sy = max(0, -vx), max(0, -vy)
    crop = im.crop((sx, sy, im.width, im.height))
    base.alpha_composite(crop, (max(0, vx), max(0, vy)))


def _layer_crop(name, cx, y0, p, vw=VIEW_W, vh=VIEW_H):
    """Cắt đúng vùng nhìn thấy của một lớp (nhanh hơn dán cả lớp)."""
    im = layer(name)
    x0 = int(round(cx * p))
    return im.crop((x0, y0, x0 + vw, y0 + vh))  # PIL tự đệm trong suốt ngoài biên


SKY = None
def sky_img():
    global SKY
    if SKY is None: SKY = png(f"{ART}/world/sky.svg", "w_sky")
    return SKY


def rain_streaks(base, t, level=1.0, seed=3, angle=0.22):
    VIEW_W, VIEW_H = base.size
    d = ImageDraw.Draw(base, "RGBA")
    rng = np.random.default_rng(seed)
    n = int(260 * level)
    xs = rng.random(n) * (VIEW_W + 400) - 200; ys0 = rng.random(n) * VIEW_H; sp = 1500 + rng.random(n) * 900; ln = 60 + rng.random(n) * 70
    for i in range(n):
        y = (ys0[i] + t * sp[i]) % (VIEW_H + 160) - 80
        x = xs[i] - y * angle
        d.line([(x, y), (x - ln[i] * angle, y + ln[i])], fill=(225, 238, 250, 120), width=3)


def view(cx, hour=10.0, weather="sunny", actors=None, extra_props=None, t=0.0, wet=None, y0=None, stall=True, stall_props=None, rain=None, vw=VIEW_W, vh=VIEW_H, flash=0.0):
    """Dựng một khung hình 1080x1920 cho camera ở cx (mép trái), giờ `hour`, thời tiết sunny|cloudy|lightRain|heavyRain.
    actors: danh sách dict {kind:'char'|'prop'|'img', foot:(wx,wy), ...} sắp xếp theo chân (y) cùng đồ vật trên phố."""
    s = sample(hour)
    cloud, rn = {"sunny": (0, 0), "cloudy": (0.7, 0), "lightRain": (0.85, 0.4), "heavyRain": (1, 1)}[weather]
    if rain is not None: rn = rain
    wet = (rn > 0) if wet is None else wet
    # --- trời
    if y0 is None: y0 = max(0, WH - vh)
    base = Image.new("RGBA", (vw, vh), (0, 0, 0, 255))
    sky = sky_img().crop((0, y0, 1080, y0 + vh))
    if vw > 1080:
        sk2 = Image.new("RGBA", (vw, sky.height)); [sk2.paste(sky.resize((vw, sky.height)), (0, 0))]; sky = sk2
    base.alpha_composite(sky)
    # phủ màu trời
    ov = Image.new("RGBA", (vw, max(0, 1300 - y0)), tuple(int(c * 255) for c in s["sky"]) + (int(255 * s["skyA"]),))
    base.alpha_composite(ov, (0, 0))
    if cloud > 0:
        gv = int(255 * (0.82 - 0.2 * cloud))
        cl = Image.new("RGBA", ov.size, (gv, gv + 4, gv + 10, int(255 * cloud * 0.55)))
        base.alpha_composite(cl, (0, 0))
    if s["stars"] > 0.02:
        d = ImageDraw.Draw(base, "RGBA"); seed = 7
        for i in range(70):
            seed = (seed * 16807) % 2147483647; fx = seed / 2147483647
            seed = (seed * 16807) % 2147483647; fy = seed / 2147483647
            seed = (seed * 16807) % 2147483647; fr = seed / 2147483647
            seed = (seed * 16807) % 2147483647; fa = seed / 2147483647
            x, y, r = fx * 1080, fy * 900 - y0, 1.5 + fr * 2.5
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 246, 216, int(255 * (0.5 + fa * 0.5) * s["stars"])))
        d.ellipse([820 - 46, 300 - 46 - y0, 820 + 46, 300 + 46 - y0], fill=(255, 243, 196, int(255 * s["stars"])))
        d.ellipse([838 - 40, 288 - 40 - y0, 838 + 40, 288 + 40 - y0], fill=(27, 35, 80, int(255 * 0.55 * s["stars"])))
    # --- các lớp phố (nhân màu theo giờ)
    world = Image.new("RGBA", (vw, vh), (0, 0, 0, 0))
    for name in ("far", "back"):
        world.alpha_composite(_layer_crop(name, cx, y0, PARA[name], vw, vh))
    world.alpha_composite(_layer_crop("main", cx, y0, 1.0, vw, vh))
    # --- đồ vật + nhân vật xếp theo chân
    items = []
    default_props = ["pole_0", "pole_1", "pole_2", "pole_3", "street_sign", "bin", "parasol", "table_blue", "stool_blue_a", "stool_blue_b", "cat", "pot_alley", "bench_l",
                     "bike_red", "bike_fix", "stool_tu", "toolbox", "dog", "pot_c1", "pot_c2", "bicycle", "bench_r", "bus_stop", "river_sign", "zbench_0", "zbench_1"]
    if stall:
        default_props += stall_props or ["cart", "canopy_2", "machine_2", "chalkboard_2", "stool_a", "stool_b", "table_red"]
    for pid in default_props + (extra_props or []):
        im, p = prop(pid)
        items.append((p["foot"], "img", im, (p["x"], p["y"])))
    for a in actors or []:
        items.append((a["foot"][1], "actor", a, None))
    items.sort(key=lambda z: z[0])
    for foot, kind, obj, pos in items:
        if kind == "img":
            _paste_world(world, obj, pos[0], pos[1], cx, y0)
        else:
            a = obj
            if a.get("kind") == "img":
                im = a["img"]; ax_, ay_ = a.get("anchor", (im.width // 2, im.height)); at = a.get("at", a["foot"])
                _paste_world(world, im, at[0] - ax_, at[1] - ay_, cx, y0)
            else:
                k = a.get("k", 1.0)
                # bóng
                sh = Image.new("RGBA", (int(140 * k), int(30 * k)), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([0, 0, sh.width - 1, sh.height - 1], fill=(0, 0, 0, 41))
                _paste_world(world, sh, a["foot"][0] - sh.width / 2, a["foot"][1] - sh.height / 2, cx, y0)
                im, (ax_, ay_) = char_image(a["id"], a.get("pose", "stand"), a.get("face", "normal"), k, a.get("dir", 1), bob=a.get("bob", 0))
                if a.get("umbrella"): umbrella(im, ax_, ay_, k, a["id"])
                _paste_world(world, im, a["foot"][0] - ax_, a["foot"][1] - ay_, cx, y0)
    world.alpha_composite(_layer_crop("front", cx, y0, PARA["front"], vw, vh))
    world = multiply(world, s["tint"])
    base.alpha_composite(world)
    # --- đường ướt khi mưa
    if wet:
        w = Image.new("RGBA", (vw, vh), (0, 0, 0, 0)); d = ImageDraw.Draw(w, "RGBA")
        d.rectangle([0, 1270 - y0, vw, vh], fill=(0x24, 0x32, 0x4d, int(255 * 0.3)))
        rng = np.random.default_rng(5)
        for i in range(46):
            x = rng.random() * WW; y = 1300 + rng.random() * 900; ww = 80 + rng.random() * 260
            vx = x - cx
            if -ww < vx < vw: d.rounded_rectangle([vx, y - y0, vx + ww, y - y0 + 5], 3, fill=(230, 241, 250, 70))
        for i in range(16):
            x = rng.random() * WW; y = (1840 + rng.random() * 380) if i % 2 else (1330 + rng.random() * 420)
            rx = 70 + rng.random() * 90; ry = 12 + rng.random() * 10; vx = x - cx
            if -rx < vx < vw + rx: d.ellipse([vx - rx, y - y0 - ry, vx + rx, y - y0 + ry], fill=(188, 214, 234, 100))
        base.alpha_composite(w)
    # --- đèn (cộng màu): theo bảng lights của game
    if s["light"] > 0.02:
        f = np.asarray(base.convert("RGB")).astype(np.float32)
        for l in WORLD["lights"]:
            lx = l["x"] - cx; ly = l["y"] - y0
            if l["t"] == "glow":
                if -l["r"] < lx < vw + l["r"]: add_glow(f, lx, ly, l["r"], l.get("ry", l["r"]), l["a"] * s["light"])
            else:
                if -l["w"] < lx < vw: add_rect_light(f, lx, ly, l["w"], l["h"], l["a"] * s["light"] * 0.55)
        base = Image.fromarray(np.clip(f, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    # --- mưa rơi
    if rn > 0: rain_streaks(base, t, rn)
    if flash > 0:
        base.alpha_composite(Image.new("RGBA", base.size, (235, 240, 255, int(255 * min(1, flash)))))
    return base


def umbrella(im, ax, ay, k, cid):
    cols = [(0xd9, 0x46, 0x3b), (0x3f, 0x7d, 0xb5), (0xf2, 0xc1, 0x4e), (0x3f, 0x8f, 0x6b), (0x8e, 0x5b, 0xb5), (0xe8, 0x75, 0x6a)]
    h = 0
    for ch in cid: h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    col = cols[h % len(cols)]
    top = -RIG["height"] - 70; cx = 14
    def bez(p0, p1, p2, n=14): return [((1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0], (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]) for u in np.linspace(0, 1, n)]
    pts = bez((cx - 118, top + 26), (cx - 100, top - 60), (cx, top - 66)) + bez((cx, top - 66), (cx + 100, top - 60), (cx + 118, top + 26)) \
        + bez((cx + 118, top + 26), (cx + 60, top + 2), (cx, top + 26)) + bez((cx, top + 26), (cx - 60, top + 2), (cx - 118, top + 26))
    P = [(ax + x * k, ay + y * k) for x, y in pts]
    d = ImageDraw.Draw(im, "RGBA")
    d.line([(ax + cx * k, ay + (RIG["shoulderY"] + 40) * k), (ax + cx * k, ay + (top - 40) * k)], fill=(0x4b, 0x2e, 0x2e, 255), width=max(2, int(7 * k)))
    d.polygon(P, fill=col + (255,), outline=(0x4b, 0x2e, 0x2e, 255))


def shot(cx, out=(1080, 1920), zoom=1.0, **kw):
    """Khung hình ra cỡ `out`, zoom > 1 = góc nhìn rộng hơn (thấy nhiều phố hơn)."""
    vw, vh = int(out[0] * zoom), int(out[1] * zoom)
    im = view(cx, vw=vw, vh=vh, **kw)
    if (vw, vh) != tuple(out): im = im.resize(out, Image.LANCZOS)
    return im
