"""0.101.104: cắt tấm 6 hình (dây Noel, dây cờ, dây lồng đèn, xe hoa, cacao nóng, trà mứt tắc) trên nền hồng #FF00FF.
Phần đặc giữ nguyên; mép, quầng sáng đèn và khói thì tách màu nền ra khỏi điểm ảnh (color-to-alpha) nên không còn viền hồng.
Dùng: python3 tools/art/noel_pack.py <ảnh gốc>"""
import sys, os
import numpy as np, cv2
SRC = sys.argv[1]; K = 2
im = cv2.cvtColor(cv2.imread(SRC), cv2.COLOR_BGR2RGB)
M = np.median(im[:20].reshape(-1, 3), 0).astype(np.float32)
big = cv2.resize(im, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)

def cut(x0, y0, x1, y1, solid, close=0, wipe=(), glow=()):
    """glow: các ô có quầng đèn (toạ độ ảnh gốc): chỉ bóng đèn, lồng đèn, dây là đặc, quầng sáng để trong. wipe: ô có dấu mờ của máy vẽ, bỏ phần trong."""
    c = big[y0*K:y1*K, x0*K:x1*K].astype(np.float32)
    lo, hi = (M - c) / np.maximum(M, 1), (c - M) / np.maximum(255 - M, 1)
    lo[..., 1] = 0; hi[..., 0] = hi[..., 2] = 0
    a = np.clip(np.where(c < M, lo, hi).max(2), 0, 1)
    a[a < 0.05] = 0
    core = (a > solid).astype(np.uint8)
    for gx0, gy0, gx1, gy1 in glow:
        sl = np.s_[(gy0-y0)*K:(gy1-y0)*K, (gx0-x0)*K:(gx1-x0)*K]
        g = (a[sl] > 0.66).astype(np.uint8); g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        cs, _ = cv2.findContours(g, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); f = np.zeros_like(g); cv2.drawContours(f, [q for q in cs if cv2.contourArea(q) > 40], -1, 1, -1)
        core[sl] = g | f
    n, lab, st, _ = cv2.connectedComponentsWithStats(core); keep = np.zeros(n, bool); keep[1:] = st[1:, 4] > 60; core = keep[lab].astype(np.uint8)
    if close: core = cv2.morphologyEx(core, cv2.MORPH_CLOSE, np.ones((close, close), np.uint8))
    inner = cv2.erode(core, np.ones((3, 3), np.uint8)) > 0
    ring = cv2.erode(core, np.ones((9, 9), np.uint8)) == 0
    thin = cv2.dilate(core - cv2.morphologyEx(core, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), np.ones((5, 5), np.uint8)) > 0
    al = np.where(inner, 1, np.where(core > 0, np.minimum(1, a / 0.82), a))
    spill = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0, None)[..., None] * np.array([1, 0, 1], np.float32)
    clean = np.where(ring[..., None], c - spill, c)                                  # viền: bỏ sắc hồng của nền dính vào nét
    free = (c - (1 - np.maximum(a, 0.02))[..., None] * M) / np.maximum(a, 0.02)[..., None]
    F = np.where(((core > 0) | thin)[..., None], clean, free).clip(0, 255)
    for wx0, wy0, wx1, wy1 in wipe:
        sl = np.s_[(wy0-y0)*K:(wy1-y0)*K, (wx0-x0)*K:(wx1-x0)*K]; al[sl] = np.where(a[sl] > 0.62, al[sl], 0)
    return np.dstack([F, al * 255]).astype(np.uint8)
def save(a, p): cv2.imwrite(p, cv2.cvtColor(a, cv2.COLOR_RGBA2BGRA))
def trim(a, t=6):
    ys, xs = np.where(a[..., 3] > t); return a[ys.min():ys.max()+1, xs.min():xs.max()+1]
S, I = 'public/art/sync/', 'public/art/items/'
BOX = (26, 60, 406, 345)
xmas = cut(26, 60, 406, 345, 0.3, glow=[(99, 60, 333, 180)]); flags = cut(26+432, 60, 406+432, 345, 0.3); tet = cut(26, 44+384, 406, 345+384, 0.3, glow=[(78, 508, 354, 640), (150, 480, 288, 509)])
def rope(a):
    """Dây treo lồng đèn: tô lại một nét nâu liền (dây mảnh lẫn màu nền nên loang lổ)."""
    xs = np.arange(100, 661, 4); pts = np.stack([xs, 178 - 68 * ((xs - 380) / 278.) ** 2], 1)
    q = np.round(pts * 16).astype(np.int32).reshape(-1, 1, 2)
    for col, w in (((66, 38, 28), 5), ((150, 104, 66), 2)):
        m = np.zeros(a.shape[:2], np.uint8); cv2.polylines(m, [q], False, 255, w, cv2.LINE_AA, 4); t = (m / 255.)[..., None]
        a[..., :3] = a[..., :3] * (1 - t) + np.array(col) * t; a[..., 3] = np.maximum(a[..., 3], m)
    return a
def no_blossom(a):
    """Trung thu: cùng dây lồng đèn nhưng không có hoa đào; đầu cột lấy của dây cờ."""
    a = a.copy(); H, W = a.shape[:2]; yy, xx = np.mgrid[:H, :W]; line = 178 - 68 * ((xx - 380) / 278.) ** 2
    a[(yy < line - 2) & (xx > 104) & (xx < 656)] = 0
    for x0, x1 in ((0, 110), (648, 760)): a[:220, x0:x1] = 0; a[32:220, x0:x1] = flags[0:188, x0:x1]
    a[:172, 104:124] = 0; a[:172, 636:656] = 0
    return a
lan = rope(no_blossom(tet)); tet = rope(tet)
if __name__ == '__main__':
    for n, a in (('deco_xmas', xmas), ('deco_flags', flags), ('deco_tet', tet), ('deco_lanterns', lan)): save(a, 'tools/art/noel/' + n + '.png')   # 0.103.0: bản có cột chỉ còn là nguồn cho tet_pack.py
    save(trim(cut(465, 420, 812, 752, 0.3)), S + 'flower_cart.png')
    for n, a in (('drink_cacao', cut(100, 760, 335, 1118, 0.42, glow=[(100, 760, 335, 850)])), ('drink_muttac', cut(520, 760, 800, 1118, 0.36, glow=[(520, 760, 800, 853)], wipe=[(728, 1010, 775, 1062)]))):
        a = trim(a, 8); h, w = a.shape[:2]; k = 244 / max(h, w)
        pm = a.astype(np.float32); pm[..., :3] *= pm[..., 3:] / 255
        pm = cv2.resize(pm, (round(w*k), round(h*k)), interpolation=cv2.INTER_AREA); pm[..., :3] /= np.maximum(pm[..., 3:], 1) / 255
        o = np.zeros((256, 256, 4), np.uint8); hh, ww = pm.shape[:2]; o[250-hh:250, (256-ww)//2:(256-ww)//2+ww] = pm.clip(0, 255); save(o, I + n + '.png')
