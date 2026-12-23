"""0.101.102: xếp lại phố cho có chiều sâu, sửa thẳng public/art/world/layers.json (chạy lại nhiều lần vẫn như nhau).
- Dãy nhà sau (lớp back) nhích lên 100, trước chân nhà là con đường nhỏ lane.jpg.
- Bóng tiếp đất dưới chân mọi căn nhà mặt phố, gốc cây, cột đèn, bảng thông báo.
- Bảng thông báo công viên dời sang trái, hai cây bằng lăng giãn ra: không còn dính nhau.
Chạy: python3 tools/art/depth_layout.py (sau tools/gen_pavement.py; nếu chạy lại tools/art/world.py thì phải chạy lại file này)."""
import json, os
import numpy as np
from PIL import Image

F = "public/art/world/layers.json"
S = "public/art/street2d/"
BACK_BASE = 1240          # chân nhà lớp sau (trước là 1340, bị vỉa hè cắt ngang)
LANE_Y, LANE_H = 1200, 78
MOVE = {"fx_notice": 6780, "tree_zone1": 7285, "tree_zone2": 7600, "fx_lamp1_70": 7000}       # tâm x mới
SIZE = {"tree_zone1": 467, "tree_zone2": 425}                                # hai cây cạnh nhau thu nhỏ một chút cho tán đỡ chồng


def opaque(f):
    a = np.asarray(Image.open(S + f).convert("RGBA"))[..., 3] > 120
    ys = np.where(a.any(1))[0]
    low = a[int(ys[-1]) - 40:int(ys[-1]) - 4].mean(0) > 0.5
    xs = np.where(low)[0]
    return a.shape[1], a.shape[0], ys[-1], xs[0], xs[-1]


def main():
    d = json.load(open(F, encoding="utf8"))
    L = {l["name"]: l for l in d["layers"]}
    b = L["back"]
    b["sprites"] = [s for s in b["sprites"] if s["file"] != "lane.jpg"]
    for s in b["sprites"]:
        s["y"] = BACK_BASE - s["h"]
    x, k = 0, 0
    while x < b["width"]:
        b["sprites"].append({"file": "lane.jpg", "x": x, "y": LANE_Y, "w": 1200, "h": LANE_H, "flip": bool(k % 2)}); x += 1200; k += 1

    m = L["main"]
    m["nearTop"], m["nearRow"] = "near.jpg", 225
    sp = [s for s in m["sprites"] if not s["file"].startswith("sh_")]
    for s in sp:
        i = s.get("id") or ""
        for key, cx in MOVE.items():
            if i == key or i.startswith(key + "_") or key == "fx_lamp1_70" and i in ("fx_lamp1_7070", "fx_lamp1_7000"):
                if key in SIZE:
                    base, w = s["y"] + s["h"], SIZE[key]
                    s["h"] = round(s["h"] * w / s["w"]); s["w"] = w; s["y"] = base - s["h"]
                s["x"] = round(cx - s["w"] / 2)
                if key == "fx_notice": s["id"] = "fx_notice_%d" % cx
                if key == "fx_lamp1_70": s["id"] = "fx_lamp1_%d" % cx
    out = []
    for s in sp:
        i, f = s.get("id") or "", s["file"]
        if i and not s.get("top") and i != "board":                       # nhà mặt phố
            w, h, by, x0, x1 = opaque(f)
            base = s["y"] + s["h"] * (by + 1) / h
            kx = s["w"] / w
            out.append({"file": "sh_wall.png", "x": round(s["x"] + x0 * kx - 14), "y": round(base - 8), "w": round((x1 - x0) * kx + 34), "h": 56, "flip": False})
        out.append(s)
    # bóng tròn phải nằm dưới mọi vật đứng (vẽ ngay trước cây / đèn đầu tiên)
    tops = [k for k, s in enumerate(out) if s.get("top")]
    ov = []
    for s in out:
        i = s.get("id") or ""
        if not s.get("top"): continue
        cx, base = s["x"] + s["w"] / 2, s["y"] + s["h"]
        if i.startswith("tree"): w, h = (230, 46) if i != "tree_street" else (150, 32)
        elif i.startswith("fx_lamp"): w, h = 120, 30
        elif i.startswith("fx_notice"): w, h = 290, 40
        else: continue
        ov.append({"file": "sh_oval.png", "x": round(cx - w / 2 + 12), "y": round(base - h * 0.62), "w": w, "h": h, "flip": False, "top": True})
    out[tops[0]:tops[0]] = ov
    m["sprites"] = out

    # vùng chạm, chỗ đứng, vật cản đi theo
    for h in d["hotspots"]:
        if h["id"] == "flyer":
            cx = MOVE["fx_notice"]
            h["rect"] = [cx - 120, 1030, cx + 120, 1320]; h["stand"] = [cx, h["stand"][1]]
    keep = [s for s in d["solids"] if not (s[1] == 1300 and s[3] in (1346, 1348) and s[0] > 7100 and s[0] < 7700) and not (s[1] == 1300 and s[3] == 1330)]
    for key in ("tree_zone1", "tree_zone2"):
        keep.append([MOVE[key] - 22, 1300, MOVE[key] + 24, 1348])
    d["solids"] = [[MOVE["fx_lamp1_70"] - 16, 1300, MOVE["fx_lamp1_70"] + 16, 1334] if s[:2] == [7054, 1300] else s for s in keep]
    for l in d["lights"]:
        if l.get("x") == 7070: l["x"] = MOVE["fx_lamp1_70"]
    json.dump(d, open(F, "w", encoding="utf8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
