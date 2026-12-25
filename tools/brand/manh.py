"""Cắt các mảnh tranh của game dùng cho bộ nhận diện (Fanpage, trang web). Ghi vào tools/brand/tranh/. Chạy: python3 tools/brand/manh.py"""
import os, cv2, numpy as np
from PIL import Image, ImageFilter
G = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); O = os.path.join(G, "tools/brand/tranh"); os.makedirs(O, exist_ok=True)
A = lambda p: Image.open(os.path.join(G, p))
def sv(im, n, w=None, q=90):
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(O, n), **({"quality": q} if n.endswith("jpg") else {})); print(n, im.size)
def xoa_sao(im, box):   # dấu sao của công cụ vẽ
    a = cv2.cvtColor(np.asarray(im.convert("RGB")), cv2.COLOR_RGB2BGR); m = np.zeros(a.shape[:2], np.uint8); x0, y0, x1, y1 = box; m[y0:y1, x0:x1] = 255
    return Image.fromarray(cv2.cvtColor(cv2.inpaint(a, m, 7, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB))
sv(xoa_sao(A("tools/art/p93_src/menu_l.jpg"), (2454, 980, 2502, 1030)), "pho_ngang.jpg")
p = A("tools/art/p93_src/menu_p.jpg"); sv(xoa_sao(p, (p.width - 175, p.height - 195, p.width - 85, p.height - 95)), "pho_doc.jpg")
sv(A("public/art/ui/logo.png"), "logo.png")
l = A("public/art/ui/logo.png").convert("RGBA"); a = np.array(l); # riêng mái hiên: bỏ chân chống và chữ
m = np.zeros(a.shape[:2], np.uint8); m[:182] = 255
from scipy import ndimage as nd
for x in range(a.shape[1]):   # mép dưới từng cánh mái
    col = a[100:200, x]; d = np.where((col[:, 3] > 60) & (col[:, :3].max(1) < 125))[0]; d = d[d > 45]; m[(100 + d.max() + 1) if len(d) else 0:, x] = 0
b = a.copy(); b[..., 3] = np.minimum(b[..., 3], m); sv(Image.fromarray(b[:186]).crop(Image.fromarray(b[:186]).getbbox()), "mai_hien.png")
# nền đỏ và nền kem: vân màu nước lấy từ nền giấy của game
g = cv2.cvtColor(np.asarray(A("public/art/ui/load_bg.jpg").convert("RGB"))[830:1780], cv2.COLOR_RGB2GRAY).astype(np.float32); g = cv2.resize(np.rot90(g), (1080, 1920), interpolation=cv2.INTER_CUBIC); g = g / cv2.GaussianBlur(g, (0, 0), 700); v = np.clip(1 + (g - g.mean()) * 1.9, .8, 1.14)[..., None]
sv(Image.fromarray(np.clip(np.array([209, 92, 68]) * v, 0, 255).astype(np.uint8)), "nen_do.jpg"); sv(Image.fromarray(np.clip(np.array([248, 236, 212]) * (1 + (v - 1) * .5), 0, 255).astype(np.uint8)), "nen_kem.jpg")
# ảnh đại diện: icon game, lùi vào một chút để không mất góc khi Facebook cắt tròn
i = A("tools/art/p93_src/icon.png").convert("RGB"); n = i.width; i = xoa_sao(i, (round(n * .925), round(n * .925), round(n * .965), round(n * .965))); k = round(n * .028); sv(i.crop((k, k, n - k, n - k)).resize((1080, 1080), Image.LANCZOS), "dai_dien.jpg", 1080, 95)
for s, n in (("public/art/hud/ribbon.png", "bang_do.png"), ("public/art/hud/mb_cream.png", "bang_go.png"), ("public/art/items/drink_sua.png", "ly_sua.png"), ("public/art/hud/mb_red.png", "nut_do.png")): sv(A(s), n)
def mon(sheet, cols, picks):   # cắt món trên bảng nền trắng
    from scipy import ndimage as nd
    im = np.asarray(A(sheet).convert("RGB")).astype(np.float32); mn = im.min(2); sat = im.max(2) - mn; bg = (mn > 238) & (sat < 10); lab, k = nd.label(bg); ed = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); bg = np.isin(lab, ed[ed > 0])
    fg = nd.binary_dilation(~bg, iterations=9); L, k = nd.label(fg); bx = [(s, i + 1) for i, s in enumerate(nd.find_objects(L)) if (s[0].stop - s[0].start) * (s[1].stop - s[1].start) > 12000]
    bx.sort(key=lambda t: t[0][0].start + t[0][0].stop); rows = []
    for b in bx:
        cy = (b[0][0].start + b[0][0].stop) / 2
        if rows and cy - rows[-1][0] < im.shape[0] / 12: rows[-1][1].append(b)
        else: rows.append([cy, [b]])
    for r in rows: r[1].sort(key=lambda t: t[0][1].start)
    print(sheet, [len(r[1]) for r in rows])
    for (r, c), n in picks.items():
        s, i = rows[r][1][c]; f = im[s]; b = bg[s] | (L[s] != i); al = np.where(b, 0, 1.); ring = nd.binary_dilation(b, iterations=2) & ~b; q = np.clip((255 - f.min(2)) / 150, 0, 1); al = np.where(ring, np.minimum(al, q), al)
        F = np.where(ring[..., None], (f - (1 - np.maximum(q, .05))[..., None] * 255) / np.maximum(q, .05)[..., None], f).clip(0, 255); o = Image.fromarray(np.dstack([F, al * 255]).astype(np.uint8)); sv(o.crop(o.getbbox()), n)
mon("tools/art/p96_src/drinks.png", 4, {(0, 0): "phieu.png", (2, 0): "phin.png", (2, 1): "tra_dao.png", (2, 3): "chuong.png", (1, 2): "ca_phe_sua.png"})
mon("tools/art/p97_src/cards.png", 4, {(1, 3): "tim.png"})
sv(A("public/art/chars/portrait_coba_happy.png"), "coba.png"); sv(A("public/art/chars/portrait_chutu_happy.png"), "chutu.png")
w = A("public/art/walk/ban_nu_poses.png"); sv(w.crop((284, 0, 568, w.height)).crop(w.crop((284, 0, 568, w.height)).getbbox()), "chu_quan_nu.png")
w = A("public/art/walk/ban_nam_poses.png"); k = w.crop((906, 0, 1208, w.height)); sv(k.crop(k.getbbox()), "chu_quan_nam.png")
sv(A("public/art/walk/coba.png").crop((226 * 5, 0, 226 * 6, 442)), "coba_dung.png")
