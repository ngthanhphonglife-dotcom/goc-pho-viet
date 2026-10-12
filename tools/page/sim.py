"""Mô phỏng hành động như trong game (src/world: Character.ts, StreetLife.ts, Customers.ts) để dựng reel.
Mọi số đều lấy từ mã của game: kịch bản chủ quầy, tốc độ đi bộ, hàng chờ khách, bong bóng món, nhịp chớp mắt."""
import math, random, os
from PIL import Image, ImageDraw
import gamelib as g

CX = 1080
# kịch bản đứng tại chỗ (StreetLife.ts › STATIONED)
SCRIPTS = {
    "player": [("idle", 4), ("brew", 3.2), ("idle", 2), ("serve", 1.6)],
    "chutu": [("fix", 6), ("sit", 2.2)],
    "coba": [("idle", 5), ("wave", 1.6), ("idle", 4), ("talk", 2.2)],
    "mai": [("sit", 6), ("talk", 2)],
    "cosau": [("idle", 5), ("wave", 1.6)],
    "chunam": [("idle", 5), ("talk", 2)],
    "ongbay": [("sit", 6)],
    "bena": [("idle", 3), ("wave", 1.6)],
    "anhphong": [("idle", 5)],
    "xeom": [("idle", 6), ("wave", 1.6)],
}
PLAYER_POS = (CX + 662, 1395)          # chủ quầy đứng sau xe cà phê
SLOTS = [(CX + 640, 1592), (CX + 720, 1720), (CX + 830, 1760), (CX + 940, 1720)]  # chỗ đứng của khách
WALKER_SPEED = {"hoang": 112, "lan": 96, "nam": 96, "minh": 150}
TYPES = {  # customerTypes.ts
    "office": dict(looks=["kh_vp1", "kh_vp2"], patience=40, speed=125),
    "student": dict(looks=["kh_hs1", "kh_hs2"], patience=55, speed=105),
    "shipper": dict(looks=["kh_ship1", "kh_ship2"], patience=30, speed=150),
    "casual": dict(looks=["kh_dl1", "kh_dl2", "kh_dl3"], patience=60, speed=110),
}
CAP = {"player", "player_f", "chutu", "minh", "kh_ship1", "kh_ship2", "congan", "tratu", "csgt", "qltt", "pccc", "dienluc", "cn1", "xeom"}


def scale(cid): return g.CH[cid].get("scale", 1)


def pose(anim, t, umb=False, react=False):
    """Character.ts › applyPose."""
    br = math.sin(t * 2.1)
    P = dict(thighF=0, thighB=0, shinF=0, shinB=0, armF=0.1 + 0.03 * br, armB=-0.1 - 0.03 * br, lean=0, bob=br * 1.2, head=0.02 * math.sin(t * 1.3))
    drop = 0
    if anim == "walk":
        p = t * 8.2
        P.update(thighF=-0.5 * math.sin(p), thighB=0.5 * math.sin(p), shinF=0.6 * max(0, math.sin(p + 2.3)), shinB=0.6 * max(0, math.sin(p + 2.3 + math.pi)),
                 armF=0.45 * math.sin(p), armB=-0.45 * math.sin(p), bob=-3.2 * abs(math.cos(p)), lean=0.05)
    elif anim == "brew": P.update(armF=-1.25 + 0.22 * math.sin(t * 9), armB=-0.9 + 0.12 * math.sin(t * 9 + 1.2), lean=0.07, head=0.08)
    elif anim == "serve": P.update(armF=-1.5 + 0.05 * br, armB=-0.25, lean=0.04)
    elif anim in ("sit", "fix"):
        drop = 24; P.update(thighF=-1.2, thighB=-1.12, shinF=1.2, shinB=1.12, armF=-0.45 + 0.04 * br, armB=-0.35)
        if anim == "fix": P.update(lean=0.2, head=0.1, armF=-1.15 + 0.3 * math.sin(t * 6.5), armB=-0.95 + 0.12 * math.sin(t * 6.5 + 1))
    elif anim == "talk": P.update(armF=-0.55 + 0.25 * math.sin(t * 4.2))
    if umb: P["armF"] = -1.35
    if react and not umb: P.update(armF=-2.65 + 0.35 * math.sin(t * 11), lean=-0.03 if anim != "walk" else P["lean"])
    if anim == "wave" and not umb: P.update(armF=-2.65 + 0.35 * math.sin(t * 11), lean=-0.03)
    P["bob"] = P["bob"] + drop
    return P


def face_for(cid, anim, t, ph, base="normal"):
    f = base
    if anim in ("serve", "wave"): f = "happy"
    elif anim == "talk": f = "talk" if int(t / 0.18) % 2 else "normal"
    if cid in CAP and f == "happy": f = "normal"           # vành mũ che mất mắt cười
    if f == "normal" and ((t + ph) % (2.2 + (hash(cid) % 5) * 0.62 + 0.4)) < 0.12: f = "blink"   # chớp mắt 0,12 giây
    return f


def script_anim(cid, tt, offset=0.0):
    sc = SCRIPTS[cid]; tot = sum(d for _, d in sc); u = (tt + offset) % tot
    for a, d in sc:
        if u < d: return a
        u -= d
    return "idle"


def polyline_pos(pts, speed, t):
    """Đi dọc đường gấp khúc với tốc độ không đổi. Trả (x, y, dirx, đã_tới)."""
    left = speed * max(0.0, t); x, y = pts[0]; dx = 0
    for (x2, y2) in pts[1:]:
        d = math.hypot(x2 - x, y2 - y)
        if abs(x2 - x) > 2: dx = 1 if x2 > x else -1
        if d >= left: k = left / d if d else 0; return x + (x2 - x) * k, y + (y2 - y) * k, dx, False
        left -= d; x, y = x2, y2
    return x, y, dx, True


def bubble_img(recipe, k, mood=None):
    """Bong bóng món (Customers.ts › drawBubble): ô kem viền nâu, biểu tượng món, thanh kiên nhẫn; hoặc trái tim khi vui."""
    S = 3; W, H = 124, 124
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    ox, oy = 62 * S, 110 * S
    def P(x, y): return (ox + x * S, oy + y * S)
    d.rounded_rectangle([*P(-52, -104), *P(52, -8)], 22 * S, fill=(255, 250, 241, 255), outline=(75, 46, 46, 255), width=5 * S)
    d.polygon([P(-12, -10), P(12, -10), P(0, 8)], fill=(255, 250, 241, 255), outline=(75, 46, 46, 255))
    d.rectangle([*P(-12, -12), *P(12, -7)], fill=(255, 250, 241, 255))
    if mood == "happy":
        for cx_ in (-13, 13): d.ellipse([*P(cx_ - 15, -81), *P(cx_ + 15, -51)], fill=(226, 72, 61, 255))
        d.polygon([P(-27, -60), P(27, -60), P(0, -30)], fill=(226, 72, 61, 255))
    else:
        try:
            ic = g.png(f"{g.ART}/items/drink_{recipe}.svg", f"drink_{recipe}", w=70 * S, h=70 * S)
            im.alpha_composite(ic, (int(ox - 35 * S), int(oy - 99 * S)))
        except Exception: pass
    return im.resize((int(W * k), int(H * k)), Image.LANCZOS), (int(62 * k), int(110 * k))


def bar(im, frac):
    d = ImageDraw.Draw(im); x0, y0 = 62 - 38, 110 - 26
    d.rounded_rectangle([x0, y0, x0 + 76, y0 + 10], 5, fill=(217, 210, 198, 255))
    col = (90, 168, 79, 255) if frac > .5 else (233, 185, 58, 255) if frac > .25 else (217, 70, 59, 255)
    if frac > 0: d.rounded_rectangle([x0, y0, x0 + max(10, 76 * frac), y0 + 10], 5, fill=col)


def customers(tt, view_cx, rain, seed, serve_at=5.4):
    """Hai khách: A đang đợi ở chỗ 0 rồi được phục vụ và rời quầy; B đi từ mép phố vào xếp hàng, dồn lên chỗ 0."""
    r = random.Random(seed); out = []
    ta, tb = r.sample(list(TYPES), 2)
    rec = r.choice(["sua", "tratac", "bacxiu", "tradao"]); rec2 = r.choice(["sua", "tratac", "bacxiu", "tradao"])
    rm = 1.25 if rain else 1.0
    la, lb = r.choice(TYPES[ta]["looks"]), r.choice(TYPES[tb]["looks"])
    # --- A
    sp = TYPES[ta]["speed"] * scale(la) * rm
    s0 = SLOTS[0]; maxp = TYPES[ta]["patience"]
    if tt < serve_at:
        a = dict(id=la, foot=s0, pose=pose("idle", tt), face=face_for(la, "idle", tt, 0.7), dir=-1, umbrella=rain)
        out.append(a); bub = (recipe_bubble(rec, s0, la, 0.78 - tt / maxp * 0.5, 0))
    else:
        t2 = tt - serve_at; exit_left = r.random() < 0.7
        edge = -160 if exit_left else 2 * CX + 3000
        pts = [s0, (s0[0], 1740), (edge, 1740)]
        x, y, dx, done = polyline_pos(pts, sp * 1.1, t2)
        react = t2 < 1.2
        a = dict(id=la, foot=(x, y), pose=pose("walk", tt, rain, react), face="happy" if la not in CAP else "normal", dir=dx or -1, umbrella=rain)
        out.append(a)
        bub = [heart_bubble(la, (x, y))] if t2 < 2.2 else []
    imgs = list(bub) if isinstance(bub, list) else [bub]
    # --- B
    spb = TYPES[tb]["speed"] * scale(lb) * rm
    start = (view_cx + 1080 + 70, 1736); s1 = SLOTS[1]
    d_to1 = math.hypot(start[0] - s1[0], start[1] - s1[1]) / spb
    if d_to1 < serve_at + 0.3:   # tới chỗ 1 trước khi A rời hàng → đứng đợi rồi dồn lên chỗ 0
        if tt < d_to1: pts, t3 = [start, s1], tt
        elif tt < serve_at + 0.3: pts, t3 = [start, s1], 1e9
        else: pts, t3 = [s1, s0], tt - (serve_at + 0.3)
    else: pts, t3 = [start, s0], tt
    x, y, dx, done = polyline_pos(pts, spb, t3)
    moving = not done
    slot = 0 if (pts[-1] == s0 and done) else 1 if (pts[-1] == s1 and done) else None
    b = dict(id=lb, foot=(x, y), pose=pose("walk" if moving else "idle", tt, rain), face=face_for(lb, "idle", tt, 1.1), dir=(dx or -1) if moving else -1, umbrella=rain)
    out.append(b)
    if slot is not None: imgs.append(recipe_bubble(rec2, (x, y), lb, 0.9 - 0.02 * tt, slot))
    return out, imgs


def recipe_bubble(recipe, foot, cid, frac, slot):
    im, anc = bubble_img(recipe, 1.0); bar(im, frac) if False else None
    big = im.copy(); d = ImageDraw.Draw(big)
    x0, y0 = 62 - 38, 110 - 26
    d.rounded_rectangle([x0, y0 - 4, x0 + 76, y0 + 6], 5, fill=(217, 210, 198, 255))
    col = (90, 168, 79, 255) if frac > .5 else (233, 185, 58, 255) if frac > .25 else (217, 70, 59, 255)
    d.rounded_rectangle([x0, y0 - 4, x0 + max(8, 76 * max(0, min(1, frac))), y0 + 6], 5, fill=col)
    y = foot[1]; top = foot[1] - 322 * scale(cid) - (34 if slot > 0 and slot % 2 == 0 else 0)
    return dict(kind="img", img=big, anchor=anc, foot=(foot[0], 3000), at=(foot[0], top))


def heart_bubble(cid, foot):
    im, anc = bubble_img("sua", 1.0, "happy")
    return dict(kind="img", img=im, anchor=anc, foot=(foot[0], 3000), at=(foot[0], foot[1] - 322 * scale(cid)))
