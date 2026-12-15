#!/usr/bin/env python3
"""Phase 89: đưa sprite quán mới (tools/art/iso2_sprites) vào game dưới các khoá của cảnh trong quán.

Mỗi món: khoá -> (sprite nguồn, bề ngang trong phòng px). Ảnh lưu ở ~1.6x kích thước phòng,
iso.json (items) ghi w/h theo đơn vị phòng (Interior/World dùng nguyên cơ chế cũ).
Chạy: python3 tools/art/iso2_to_iso.py
"""
import json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "tools/art/iso2_sprites")
DST = os.path.join(ROOT, "public/art/iso")
SAVE = 1.6
SAVE_OVERRIDE = {"floor": 1.0}   # sàn rất lớn: giữ nhỏ để đỡ bộ nhớ

# khoá: (sprite, bề ngang phòng)
MAP = {
    "floor": ("floor_room", 1428),   # sàn 10x7 ô: dựng bằng iso2_floor.py
    "wallLa": ("wallL_plain", 300), "wallLb": ("wallL_shutter", 300),
    "wallRa": ("wallR_plain", 300), "wallRb": ("wallR_door", 300), "wallRc": ("wallR_shutter", 300),
    "chalk": ("chalk_wall", 118), "wshelf": ("wallshelf", 130), "clock": ("clock", 62), "frame": ("frame_l", 104),
    "stage": ("stage", 160), "rug": ("rug_long", 230),
    "ctrA": ("ctr_phin", 268), "ctrB": ("ctr_cash", 268), "ctrP": ("ctr_pastry", 268),
    "bookshelf": ("bookshelf", 112), "booth": ("booth_a", 172), "coffee": ("coffeetable_a", 118), "rattanA": ("rattan_a", 98), "rattanB": ("rattan_b", 98),
    "rugR": ("rug_round", 240), "pend3": ("pendant3", 80), "doorstep": ("doorstep", 170),
    "stove": ("stove", 186), "palm": ("plant_palm", 128), "plantF": ("plant_flower", 118),
    "table": ("table2_a", 170), "stoolR": ("stoolred_a", 90), "stoolB": ("stoolblue_a", 90),
    "fridge": ("fridge", 128), "plant": ("plant_big", 130), "succulent": ("succulents", 62), "lantern": ("lantern", 58),
}


def main():
    meta = json.load(open(os.path.join(DST, "iso.json")))
    for old in ("counter", "shelf", "winR", "winL", "board", "door", "string"):   # bản vẽ cũ không còn dùng
        meta["items"].pop(old, None)
        f = os.path.join(DST, old + ".png")
        if os.path.exists(f): os.remove(f)
    for key, (src, w) in MAP.items():
        im = Image.open(os.path.join(SRC, src + ".png"))
        h = w * im.height / im.width
        out = im.resize((max(1, round(w * SAVE_OVERRIDE.get(key, SAVE))), max(1, round(h * SAVE_OVERRIDE.get(key, SAVE)))), Image.LANCZOS)
        out.save(os.path.join(DST, key + ".png"), optimize=True)
        meta["items"][key] = {"w": round(w, 1), "h": round(h, 1)}
        print(key, src, round(w), round(h))
    json.dump(meta, open(os.path.join(DST, "iso.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
