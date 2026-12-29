"""Chân dung hội thoại / hồ sơ từ ảnh AI: cắt đầu + vai của khung đứng trong bảng đi bộ gốc (độ phân giải cao)
→ public/art/chars/portrait_<id>.png (400x400, nền trong suốt) + src/data/portraitIds.ts.
Chạy: python3 tools/art/portrait_pack.py   (id → bảng lấy từ WALK_LOOK trong src/world/Character.ts)"""
import json, os, re, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import walk_pack as W
from matting import matte

ROOT = os.path.join(HERE, "..", "..")
OUT = os.path.join(ROOT, "public", "art", "chars")
SIZE = 400
FIG_FRAC = 0.50      # cạnh khung cắt = 50% chiều cao nhân vật (đầu chibi to, thấy đầu + vai + một chút ngực)


def walk_look():
    src = open(os.path.join(ROOT, "src", "world", "Character.ts"), encoding="utf-8").read()
    body = re.search(r"WALK_LOOK: Record<string, string> = \{(.*?)\};", src, re.S).group(1)
    return dict(re.findall(r"(\w+): \"(\w+)\"", body))


def stand_frame(name, base, hue=None, specs=None):
    rgb = np.array(Image.open(os.path.join(W.SRC, base + ".png")).convert("RGB"))
    fg, groups, comps = W.frames_of(rgb)
    meta = json.load(open(os.path.join(ROOT, "public", "art", "walk", "walk.json")))
    st = meta[base]["stand"]
    x0, x1 = groups[st]
    if comps is not None:
        m = comps[st].copy()
    else:
        m = np.zeros_like(fg); m[:, x0:x1 + 1] = fg[:, x0:x1 + 1]
    ys, xs = np.where(m)
    y0, y1, xa, xb = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = matte(rgb, m)[y0:y1, xa:xb]
    if hue:
        rgba = W.recolor(rgba, *hue)
    for sp in specs or []:
        rgba = W.recolor(rgba, *sp)
    return rgba


def portrait(rgba):
    h, w = rgba.shape[:2]
    al = rgba[..., 3] > 40
    top = al[: int(h * 0.42)]
    cols = np.where(top.any(0))[0]
    cx = (cols.min() + cols.max()) / 2
    side = max(FIG_FRAC * h, (cols.max() - cols.min()) * 1.08)
    x0 = int(round(cx - side / 2)); y0 = -int(side * 0.06)
    side = int(round(side))
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(Image.fromarray(rgba, "RGBA"), (-x0, -y0))
    return canvas.resize((SIZE, SIZE), Image.LANCZOS)


def main():
    look = walk_look()
    sheets = {}
    for pid, sheet in look.items():
        if sheet not in sheets:
            if sheet in W.VARIANTS:
                base, specs = W.VARIANTS[sheet]
                sheets[sheet] = portrait(stand_frame(sheet, base, specs=specs))
            elif sheet in ("shipper_o", "shipper_b"):
                hue = (0.22, 0.45, 0.07, 1.5, 1.25) if sheet == "shipper_o" else (0.22, 0.45, 0.58)
                sheets[sheet] = portrait(stand_frame(sheet, "shipper", hue=hue))
            else:
                sheets[sheet] = portrait(stand_frame(sheet, sheet))
        q = sheets[sheet].quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        q.save(os.path.join(OUT, "portrait_%s.png" % pid), optimize=True)
    ids = sorted(look)
    with open(os.path.join(ROOT, "src", "data", "portraitIds.ts"), "w", encoding="utf-8") as f:
        f.write("// Tạo bởi tools/art/portrait_pack.py — các id có chân dung ảnh AI (.png); còn lại dùng .svg cũ.\n")
        f.write("export const PORTRAIT_PNG = new Set<string>(%s);\n" % json.dumps(ids))
        f.write("/** Đường dẫn chân dung của một nhân vật / kiểu khách (đã có ảnh AI thì .png, chưa thì .svg). */\n")
        f.write("export const portraitFile = (id: string): string => `portrait_${id}${PORTRAIT_PNG.has(id) ? \".png\" : \".svg\"}`;\n")
    print(len(ids), "chân dung")


if __name__ == "__main__":
    main()
