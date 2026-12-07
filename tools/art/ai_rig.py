"""Cắt ảnh AI (tools/art/ai_src/*_rgba.png) thành bộ phận có khớp, rồi dựng thử hoạt hình đi / chớp mắt / nói chuyện."""
import json, math, sys
from PIL import Image, ImageDraw
SRC = "tools/art/ai_src/"
OUT = "public/art/chars_ai/"
W, H = 1696, 2528
PIV = {"head": (860, 775), "armL": (575, 1150), "armR": (1140, 1150), "legL": (700, 1830), "legR": (1030, 1830), "torso": (860, 1800)}
ARM_L = [(420, 1115), (655, 1115), (655, 1280), (590, 1400), (575, 1480), (575, 1720), (420, 1720)]
ARM_R = [(1085, 1115), (1290, 1115), (1290, 1720), (1150, 1720), (1130, 1500), (1095, 1300)]
HEAD_Y, LEG_Y, SPLIT = 800, 1790, 863

def mask(poly=None, box=None):
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m)
    if poly: d.polygon(poly, fill=255)
    if box: d.rectangle(box, fill=255)
    return m

def cut(img, m):
    out = img.copy(); a = Image.new("L", (W, H), 0)
    a.paste(img.getchannel("A"), (0, 0), m); out.putalpha(a); return out

def parts(img):
    full = Image.new("L", (W, H), 255)
    head = mask(box=(0, 0, W, HEAD_Y))
    aL, aR = mask(poly=ARM_L), mask(poly=ARM_R)
    legL = mask(box=(0, LEG_Y, SPLIT, H)); legR = mask(box=(SPLIT, LEG_Y, W, H))
    from PIL import ImageChops
    rest = full
    sub = lambda poly: mask(poly=[(x, max(y, 1165)) for x, y in poly])
    for m in (mask(box=(0, 0, W, 745)), sub(ARM_L), sub(ARM_R), mask(box=(0, 1850, W, H))): rest = ImageChops.subtract(rest, m)
    return {"head": cut(img, head), "armL": cut(img, aL), "armR": cut(img, aR), "legL": cut(img, legL), "legR": cut(img, legR), "torso": cut(img, rest)}

def rot(layer, ang, piv, dx=0, dy=0):
    r = layer.rotate(ang, center=piv, resample=Image.BICUBIC)
    if dx or dy:
        o = Image.new("RGBA", r.size, (0, 0, 0, 0)); o.paste(r, (dx, dy)); r = o
    return r

def compose(P, head_img, walk, bob, talk_open=False):
    s = math.sin(walk * 2 * math.pi)
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dy = int(-abs(s) * 28 + bob)
    legs = [("legL", 10 * s, -int(max(0, s) * 30)), ("legR", -10 * s, -int(max(0, -s) * 30))]
    for k, a, lift in legs: L.alpha_composite(rot(P[k], a, PIV[k], 0, lift))
    body = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    body.alpha_composite(P["torso"])
    body.alpha_composite(rot(P["armL"], 14 * s, PIV["armL"])); body.alpha_composite(rot(P["armR"], -14 * s, PIV["armR"]))
    body.alpha_composite(rot(head_img, 2.5 * s, PIV["head"]))
    L.alpha_composite(rot(body, 0, (W // 2, H // 2), 0, dy))
    return L

if __name__ == "__main__":
    imgs = {n: Image.open(f"{SRC}{n}_rgba.png") for n in ("front", "blink", "talk", "back")}
    P = parts(imgs["front"])
    meta = {}
    for k, v in P.items():
        bb = v.getbbox(); v.crop(bb).save(f"{OUT}{k}.png"); meta[k] = {"x": bb[0], "y": bb[1], "pivot": PIV[k]}
    for n in ("blink", "talk"):
        h = parts(imgs[n])["head"]; bb = h.getbbox(); h.crop(bb).save(f"{OUT}head_{n}.png"); meta["head_" + n] = {"x": bb[0], "y": bb[1]}
    json.dump(meta, open(OUT + "parts.json", "w"), indent=1)
    heads = {"open": P["head"], "blink": parts(imgs["blink"])["head"], "talk": parts(imgs["talk"])["head"]}
    frames = []
    N = 36
    for i in range(N):
        walk = (i % 12) / 12 if i < 24 else 0
        hd = "open"
        if i in (8, 9): hd = "blink"
        if i >= 26: hd = "talk" if (i // 2) % 2 == 0 else "open"
        bob = 0 if i < 24 else 6 * math.sin(i / 3)
        L = compose(P, heads[hd], walk, bob)
        bg = Image.new("RGBA", (W, H), (245, 237, 224, 255)); bg.alpha_composite(L)
        frames.append(bg.crop((330, 100, 1400, 2480)).resize((428, 952), Image.LANCZOS).convert("P", palette=Image.ADAPTIVE))
    out = sys.argv[1] if len(sys.argv) > 1 else "docs/art/ai_rig_test.gif"
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=90, loop=0)
    print("saved", out, len(frames))
