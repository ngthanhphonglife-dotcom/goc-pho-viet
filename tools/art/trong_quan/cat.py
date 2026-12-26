"""Phase 98: cắt tranh màn đứng sau quầy (Gemini vẽ, nguồn ở tools/art/trong_quan/src) -> public/art/counter/.
Mọi ảnh nguồn đều 2688x1512 (load() vẫn tự phóng nếu gặp bản nhỏ). Chạy lại:
  python3 tools/art/trong_quan/cat.py"""
import cv2, numpy as np, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); SRC = H + "/src/"; OUT = H + "/../../../public/art/counter/"
os.makedirs(OUT, exist_ok=True)

def load(n):
    im = cv2.imread(SRC + n)
    if im.shape[1] < 2600:
        im = cv2.resize(im, (2688, 1512), interpolation=cv2.INTER_LANCZOS4)
        im = cv2.addWeighted(im, 1.55, cv2.GaussianBlur(im, (0, 0), 2.2), -0.55, 0)
    return im

def cut(im, bottom=True, thr=236):
    """Xoá phần trắng nối với mép (bottom=False: mép dưới không tính, để áo trắng khỏi bị ăn mất), khử viền trắng."""
    mn = im.min(-1).astype(np.int16); sat = im.max(-1).astype(np.int16) - mn
    m = ((mn >= thr) & (sat <= 14)).astype(np.uint8)
    n, lab = cv2.connectedComponents(m, connectivity=4)
    e = set(lab[0]) | set(lab[:, 0]) | set(lab[:, -1]) | (set(lab[-1]) if bottom else set()); e.discard(0)
    fg = 1 - np.isin(lab, list(e)).astype(np.uint8)
    n, l2, st, _ = cv2.connectedComponentsWithStats(fg)
    keep = np.array([i > 0 and st[i][4] > 900 for i in range(n)]); fg = keep[l2].astype(np.uint8)
    fg = cv2.erode(fg, np.ones((3, 3), np.uint8)); a = cv2.GaussianBlur((fg * 255).astype(np.uint8), (0, 0), .9)
    core = cv2.erode(fg, np.ones((5, 5), np.uint8)); inv = (core == 0).astype(np.uint8)
    d, idx = cv2.distanceTransformWithLabels(inv, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(core == 1); lut = np.zeros((idx.max() + 1, 3), np.uint8); lut[idx[ys, xs]] = im[ys, xs]
    band = (d > 0) & (d <= 6) & (im.min(-1) > 120); o = im.copy(); o[band] = lut[idx][band]
    return np.dstack([o, a])

def trim(r):
    ys, xs = np.where(r[..., 3] > 12); return r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def holes(r, thr, area):
    """Vá mảng nền trắng kẹt trong hình (trong quai ấm, giữa tóc và tai...)."""
    b = r[..., :3].astype(np.int16); m = ((b.min(-1) >= thr) & (b.max(-1) - b.min(-1) <= 8) & (r[..., 3] > 120)).astype(np.uint8)
    k, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4); kill = np.isin(lab, [i for i in range(1, k) if st[i][4] >= area]).astype(np.uint8)
    near = cv2.dilate(kill, np.ones((5, 5), np.uint8)) & (b.min(-1) >= thr - 22).astype(np.uint8)
    r[..., 3][(kill | near) > 0] = 0; return r

def save(r, name, h=None, w=None, q=88):
    im = Image.fromarray(cv2.cvtColor(r, cv2.COLOR_BGRA2RGBA) if r.shape[2] == 4 else cv2.cvtColor(r, cv2.COLOR_BGR2RGB))
    k = h / im.height if h else w / im.width if w else 1
    if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(OUT + name + ".webp", quality=q, method=6)

# khách nhìn thẳng: tên tệp = dáng (look) trong game nếu là người quen, còn lại k<n> là khách ghé quán
NAMES = {"k1.png": [None, "k2", "kh_hs1", "kh_hs2", None, None, "k7", "k8"],
         "k2.png": ["k9", "k10", "cn2", "k12", "k13", "k14", "k15", "k16"],
         "k3.png": ["kh_vp1", "kh_ship1", "kh_ship2", "kh_dl2", "cosau", "anhphong", "cn1", "xeom"]}
for f, names in NAMES.items():
    im = cv2.imread(SRC + f)
    rows = ((0, 703), (765, 1408)) if f != "k3.png" else ((0, 690), (765, 1392))
    for i, n in enumerate(names):
        if not n: continue
        (y0, y1), c = rows[i // 4], i % 4
        r = holes(trim(cut(im[y0:y1, c * 672:c * 672 + 672], False)), 251, 30); save(r, "g_" + n, h=560)

im = load("do.png"); r = cut(im)
n, lab, st, _ = cv2.connectedComponentsWithStats((cv2.dilate(r[..., 3], np.ones((15, 15))) > 12).astype(np.uint8))
B = sorted([st[i] for i in range(1, n) if st[i][4] > 12000], key=lambda b: (b[1] > 760, b[0])); assert len(B) == 10, len(B)
for name, (x, y, w, h, _) in zip(["espresso", "giaphin", "kely", "thungda", "tubanh", "bepam", "mamrong", "mam", "siro", "thungrac"], B):
    if name in ("giaphin", "bepam", "mamrong", "siro"): continue   # chưa dùng
    p = trim(r[y:y + h, x:x + w])
    if name == "espresso": p = holes(p, 246, 90)
    save(p, name, h=380)

nen = load("nen.png"); save(nen[:1240], "nen", w=2400, q=80)      # bỏ phần sàn (khuất sau quầy)
q = cv2.imread(SRC + "quay.png")
save(q[60:700, 218:2374 - 0], "da", w=1500, q=80)                 # mặt đá
save(q[752:1512, 218:2372], "gach", w=1600, q=84)                 # mép gỗ + gạch bông + ván, ghép ngang liền mạch

# hàng xóm và hai khách du lịch: chân dung nhìn thẳng sẵn có, cắt sát mép để đứng đúng sau quầy
for n in ("mai", "hoang", "lan", "minh", "nam", "ongbay", "chutu", "coba", "kh_dl1", "kh_dl3"):
    r = trim(cv2.imread(H + f"/../../../public/art/chars/portrait_{n}.png", cv2.IMREAD_UNCHANGED)); save(r[:min(int(r.shape[0] * .985), int(r.shape[1] * 1.5))], "g_" + n, h=560)
