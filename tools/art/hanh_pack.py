"""0.101.102: chị Hạnh (người phụ quán) — trước dùng nhầm dáng nam văn phòng (kh_vp2). Lấy bảng đi bộ và chân dung "cô hàng xóm" (mother),
bỏ em bé, áo hoa đổi sang nền xanh, tóc sậm hơn. Chạy từ gốc kho: python3 tools/art/hanh_pack.py"""
import json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage


def darker_hair(f, y1):
    """tóc sậm hơn (f: float, vùng trên y1)"""
    mx, mn = f[..., :3].max(-1), f[..., :3].min(-1)
    s = (mx - mn) / (mx + 1e-6)
    yy = np.arange(f.shape[0])[:, None]
    hair = (yy < y1) & (f[..., 0] > f[..., 2] * 1.12) & (s < 0.55) & (f[..., 3] > 10)
    k = (hair * np.clip((205 - mx) / 70, 0, 1))[..., None]                       # vệt bóng tóc sáng dần, không gãy màu
    f[..., :3] *= 1 - k * np.array([0.38, 0.38, 0.32], np.float32)


def blue_shirt(f, seeds, y0, y1, open_y=None):
    """Đổi nền áo kem sang xanh: chỉ tô trong lòng áo (vùng kín giữa các nét viền), hoa hồng và lá giữ màu, chuyển mềm nên không lốm đốm."""
    lum = f[..., :3] @ np.array([0.3, 0.59, 0.11], np.float32)
    yy = np.arange(f.shape[0])[:, None]
    lab, _ = ndimage.label((lum > 132) & (f[..., 3] > 200) & (yy > y0) & (yy < y1))
    ids = {int(lab[y, x]) for x, y in seeds} - {0}
    m = ndimage.binary_closing(np.isin(lab, list(ids)), iterations=2)
    m = ndimage.gaussian_filter(m.astype(np.float32), 0.6)
    sm = np.stack([ndimage.gaussian_filter(f[..., c], 0.8) for c in range(3)], -1)
    pink = np.clip(((sm[..., 0] - sm[..., 1]) - 24) / 26, 0, 1)                      # hoa: đỏ trội hơn lục
    new = f[..., :3] / np.array([247, 231, 205], np.float32) * np.array([150, 194, 222], np.float32)
    k = (m * (1 - pink))[..., None]
    f[..., :3] = f[..., :3] * (1 - k) + new * k


PSEED = [(200, 330), (165, 300), (130, 268), (125, 285), (120, 275), (270, 275), (262, 285), (150, 245)]
HAND = [(46, 286), (42, 293), (41, 300), (41, 304), (46, 313), (51, 319), (56, 319), (58, 312), (59, 309), (62, 310.5), (66, 310.5), (68, 306), (69.5, 300), (70, 293), (70, 286)]
KINK = [(202, 281), (201, 285), (202, 285), (202, 277), (201, 285), (202, 285)]      # khớp cổ tay phải từng khung


def main():
    W = json.load(open("public/art/walk/walk.json"))
    m = W["mother"]; w, h, n = m["w"], m["h"], m["n"]
    sheet = np.array(Image.open("public/art/walk/mother.png").convert("RGBA"))
    yy, xx = np.mgrid[0:h, 0:w]
    nw = 232
    out = np.zeros((h, nw * n, 4), np.uint8)
    pm = Image.new("L", (w * 4, h * 4)); ImageDraw.Draw(pm).polygon([(x * 4 + 2, y * 4 + 2) for x, y in HAND], fill=255)
    pm = pm.resize((w, h), Image.LANCZOS)
    hand = Image.fromarray(sheet[:h, 2 * w:3 * w].copy(), "RGBA"); ha = np.array(hand); ha[..., 3] = np.minimum(ha[..., 3], np.array(pm)); hand = Image.fromarray(ha, "RGBA").transpose(Image.FLIP_LEFT_RIGHT)
    for i in range(n):
        f = sheet[:h, i * w:(i + 1) * w].copy()
        kx, ky = KINK[i]
        cut = 201 if i in (2, 5) else 204
        f[(yy > ky - 26) & (yy < ky) & (xx > kx + 2 - (ky - yy) * 0.5)] = 0
        f[((xx > cut) & (yy > 222) & ((yy < ky - 8) | (yy > 340))) | ((xx > 204) & (yy > 222)) | ((xx > 178) & (yy >= ky) & (yy < 340))] = 0                # bỏ em bé và bàn tay đang dắt
        lb, k = ndimage.label(f[..., 3] > 0); big = np.argmax(np.bincount(lb.ravel())[1:]) + 1; f[lb != big] = 0      # mẩu tóc em bé còn sót
        im = Image.fromarray(f, "RGBA")
        im.alpha_composite(hand.crop((w - 1 - 75, 280, w - 1 - 38, 322)), (kx + 48 - 75, ky - 287 + 280))   # bàn tay buông (lấy từ khung 3, lật gương)
        g = np.array(im).astype(np.float32)
        blue_shirt(g, [(145, 225), (140, 285), (160, 250), (125, 235), (177, 225), (178, 215), (85, 215), (90, 225), (97, 215), (120, 205)], 184, 306)
        darker_hair(g, 208)
        out[:, i * nw + 6:(i + 1) * nw] = np.clip(g, 0, 255).astype(np.uint8)[:, 20:20 + nw - 6]      # người đứng giữa khung
    Image.fromarray(out, "RGBA").quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save("public/art/walk/hanh.png", optimize=True)
    W["hanh"] = {"file": "hanh.png", "n": n, "w": nw, "h": h, "body": m["body"], "stand": m.get("stand", 0)}
    json.dump(W, open("public/art/walk/walk.json", "w"), ensure_ascii=False, separators=(",", ":"))
    g = np.array(Image.open("public/art/chars/portrait_kh_dl3.png").convert("RGBA")).astype(np.float32)
    blue_shirt(g, PSEED, 222, 400)
    darker_hair(g, 247)
    Image.fromarray(np.clip(g, 0, 255).astype(np.uint8), "RGBA").save("public/art/chars/portrait_hanh.png", optimize=True)
    c = "public/art/chars/characters.json"
    raw = open(c, encoding="utf8").read(); d = json.loads(raw)
    if not any(x["id"] == "hanh" for x in d["chars"]):
        k = next(x for x in d["chars"] if x["id"] == "kh_dl3")
        d["chars"].append({**k, "id": "hanh", "name": "Chị Hạnh", "role": "Người phụ quán"})
        json.dump(d, open(c, "w", encoding="utf8"), ensure_ascii=False, indent=1 if "\n" in raw.strip() else None)


if __name__ == "__main__":
    main()
