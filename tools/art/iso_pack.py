"""Đóng gói sprite AI cho cảnh quán nhìn chéo -> public/art/iso/*.png + iso.json (kích thước theo đơn vị phòng)."""
import json
from PIL import Image
F = 168 / 110          # hệ số từ bản thử (TW=110) sang cảnh thật (TW=168)
SP = "docs/art/iso_proto/sp/"
# tên: (tệp nguồn, đơn vị phòng trên mỗi pixel nguồn)
ITEMS = {"table": ("A1", .14 * F), "stoolR": ("A2", .095 * F), "stoolB": ("A3", .095 * F), "counter": ("B3", .22 * F), "fridge": ("B1", .19 * F),
         "shelf": ("B2", .15 * F), "plant": ("C1", .26 * F), "succulent": ("C7", .2 * F), "lantern": ("C2", .2 * F), "winR": ("C4", .3 * F),
         "winL": ("C5", .3 * F), "board": ("C6", .29 * F), "door": ("C3door", .27 * F)}
U_HERO = .064 * F
HERO = {"head": "head", "head_blink": "head_blink", "head_talk": "head_talk", "torso": "torso", "armL": "armL", "armR": "armR", "legL": "legL", "legR": "legR"}
OUT = "public/art/iso/"
meta = {"items": {}, "hero": {"u": U_HERO, "parts": {}}}
def save(im, name, unit):
    k = unit * 1.9
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    im.save(OUT + name + ".png", optimize=True)
for n, (src, u) in ITEMS.items():
    im = Image.open(SP + src + ".png").convert("RGBA"); save(im, n, u)
    meta["items"][n] = {"w": round(im.width * u, 1), "h": round(im.height * u, 1)}
pm = json.load(open("public/art/chars_ai/parts.json"))
for n in HERO:
    im = Image.open(f"public/art/chars_ai/{n}.png").convert("RGBA"); save(im, "hero_" + n, U_HERO)
    m = pm[n if n in pm else n]; piv = pm.get(n, {}).get("pivot")
    meta["hero"]["parts"][n] = {"x": m["x"], "y": m["y"], "w": im.width, "h": im.height, **({"pivot": piv} if piv else {})}
im = Image.open("docs/art/iso_proto/back.png").convert("RGBA"); save(im, "hero_back", U_HERO)
meta["hero"]["parts"]["back"] = {"x": 442, "y": 162, "w": im.width, "h": im.height}
json.dump(meta, open(OUT + "iso.json", "w"), indent=1)
import os; print(sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)) // 1024, "KB", len(os.listdir(OUT)), "files")
