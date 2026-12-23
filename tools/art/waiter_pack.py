"""0.101.100: Tâm, phục vụ bàn ngoài phố (bảng đi bộ + chân dung của Khang, tạp dề đổi sang xanh lục),
tủ bánh ngọt và bục hát (ảnh chibi cũ của phòng trong quán) đưa ra phố, icon bánh ngọt.
Chạy từ gốc kho: python3 tools/art/waiter_pack.py   (nguồn: tools/art/waiter_src/pastry.png, stage.png)"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = "tools/art/waiter_src"
GREEN = np.array([50, 128, 108], np.float32)


def apron(im, y0, leg):
    """tô xanh các mảng tối dưới cổ (tạp dề, dây đeo), chừa ống quần (mảng chạm xuống dưới `leg`)"""
    a = np.array(im.convert("RGBA")).astype(np.float32)
    H = a.shape[0]
    mx, mn = a[..., :3].max(-1), a[..., :3].min(-1)
    sat = (mx - mn) / (mx + 1e-6)
    yy = np.arange(H)[:, None]
    m = (a[..., 3] > 10) & (mx < 135) & (mx > 58) & (sat < 0.42) & (yy > y0)
    lab, n = nd.label(m)
    keep = np.zeros_like(m)
    for i, sl in enumerate(nd.find_objects(lab), 1):
        part = lab[sl] == i
        if part.sum() < 25 or sl[0].stop > leg:
            continue
        keep[sl] |= part
    keep = nd.binary_fill_holes(nd.binary_closing(keep, iterations=2)) & (a[..., 3] > 10) & (mx > 50) & (yy > y0) & (mx < 170)
    v = np.clip(mx / 88.0, 0.55, 1.25)[..., None]
    out = a.copy()
    out[..., :3] = np.where(keep[..., None], np.clip(GREEN * v, 0, 255), a[..., :3])
    return Image.fromarray(out.astype(np.uint8), "RGBA")


def clean(im):
    """gọt viền trắng răng cưa còn sót khi tách nền"""
    a = np.array(im.convert("RGBA"))
    solid = a[..., 3] > 128
    for _ in range(2):
        edge = solid & ~nd.binary_erosion(solid)
        solid &= ~(edge & (a[..., :3].min(-1) > 150))
    lab, n = nd.label(solid, np.ones((3, 3)))
    size = nd.sum(solid, lab, range(1, n + 1))
    solid = np.isin(lab, [i + 1 for i, k in enumerate(size) if k > 60])
    a[..., 3] = np.where(solid, a[..., 3], 0)
    return Image.fromarray(a, "RGBA")


def main():
    w = Image.open("public/art/walk/khang.png").convert("RGBA")
    out = apron(w, 148, 362)
    out.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save("public/art/walk/tam.png", optimize=True)
    f = "public/art/walk/" + [n for n in os.listdir("public/art/walk") if n.endswith(".json")][0]
    d = json.load(open(f))
    d["tam"] = {**d["khang"], "file": "tam.png"}
    json.dump(d, open(f, "w"), ensure_ascii=False, separators=(",", ":"))
    p = apron(Image.open("public/art/chars/portrait_khang.png"), 262, 9999)
    p.save("public/art/chars/portrait_tam.png", optimize=True)
    c = "public/art/chars/characters.json"
    raw = open(c, encoding="utf8").read()
    d = json.loads(raw)
    if not any(x["id"] == "tam" for x in d["chars"]):
        k = next(x for x in d["chars"] if x["id"] == "khang")
        d["chars"].append({**k, "id": "tam", "name": "Tâm", "role": "Phục vụ bàn"})
        json.dump(d, open(c, "w", encoding="utf8"), ensure_ascii=False, indent=1 if "\n" in raw.strip() else None)
    for n in ("pastry", "stage"):
        clean(Image.open(f"{SRC}/{n}.png")).save(f"public/art/sync/{n}.png", optimize=True)
    s = clean(Image.open(f"{SRC}/pastry.png"))
    ic = Image.new("RGBA", (232, 232))
    ic.alpha_composite(s, ((232 - s.width) // 2, 232 - s.height - 18))
    ic.resize((192, 192), Image.LANCZOS).save("public/art/items/food_banhngot.png", optimize=True)


if __name__ == "__main__":
    main()
