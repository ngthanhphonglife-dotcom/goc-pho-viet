"""0.101.11: cắt 5 bảng chibi của quầy → icon bàn pha / kho / thực đơn (public/art/items/<id>.png), 4 xe cà phê (public/art/street2d/stall_cart_N.png),
bảng phấn, mặt bàn pha. Ghi src/data/itemIcons.ts (danh sách icon đã có PNG) và public/art/street2d/stall.json. Chạy: python3 tools/art/stall_pack.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage
from matting import matte

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "street2d_src", "stall")
ROOT = os.path.join(HERE, "..", "..")
ITEMS = os.path.join(ROOT, "public", "art", "items")
S2D = os.path.join(ROOT, "public", "art", "street2d")

# thứ tự trong từng bảng (hàng trước, cột sau); None = không dùng
TOOLS = ["tool_grinder", "tool_crusher", "tool_kettle", "tool_ekettle", "tool_espresso",
         "tool_pf", "tool_tamper", "tool_phin", "tool_teapot", "tool_shaker",
         "tool_sealer", "tool_cups", "tool_paper", "tool_tray", "tool_basket",
         "tool_board", "tool_knife", "tool_spoon", "tool_loaf", "tool_oven",
         "tool_fried", "tool_sauce", "tool_grounds", "tool_ice", "tool_crushed"]
ING = ["ing_beans", "ing_condensed", "ing_milk", "ing_sugar", "ing_ice",
       "ing_tea", "ing_kumquat", "ing_cup", "ing_peach", "ing_bread",
       "ing_pate", "ing_cha", "ing_dochua", "ing_egg", "ing_xoi",
       "ing_topping", "ing_orange", "ing_yogurt", "ing_redbean", "ing_coconut"]
DRINKS = ["drink_den", "drink_sua", "drink_tratac", "drink_bacxiu", "drink_tradao",
          "drink_trasua", "drink_cacao", "drink_com", "x_salted", "x_swirl",
          "drink_che", "drink_rieng_cf", "drink_rieng_sua", "drink_rieng_tra", "food_banhmi",
          "food_banhmichao", "food_banhmithapcam", "food_banhmitrung", "food_xoi", "x_comtam"]
# icon dùng chung ảnh (món chưa có ảnh riêng)
ALIAS = {"tool_pan": "tool_fried", "drink_suachua": "drink_rieng_sua", "drink_muttac": "drink_rieng_tra"}


def components(im, n, merge=28, thr=236):
    a = np.array(im.convert("RGB")).astype(int)
    near = a.min(axis=2) >= thr
    lab, k = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    fg = ndimage.binary_opening(fg, iterations=1) | fg
    l2, n2 = ndimage.label(ndimage.binary_dilation(fg, iterations=merge))
    boxes = []
    for i, sl in enumerate(ndimage.find_objects(l2)):
        m = (l2[sl] == i + 1) & fg[sl]
        if m.sum() < 800:
            continue
        boxes.append((sl, m, m.sum()))
    boxes.sort(key=lambda b: -b[2])
    boxes = boxes[:n]
    return a, fg, boxes


def sort_grid(boxes, cols):
    boxes = sorted(boxes, key=lambda b: (b[0][0].start + b[0][0].stop) / 2)
    rows = [sorted(boxes[i:i + cols], key=lambda b: (b[0][1].start + b[0][1].stop) / 2) for i in range(0, len(boxes), cols)]
    return [b for r in rows for b in r]


def rgba(im, sl, m):
    a = np.array(im.convert("RGB"))
    ys, xs = sl
    sub = a[ys, xs]
    # chỉ giữ điểm thuộc vật thể (kể cả lỗ kín bên trong)
    fg = ndimage.binary_dilation(m, iterations=2)
    return Image.fromarray(matte(sub, fg & (sub.min(axis=2) < 250) | m))


def save_icon(img, name, size=256, fill=0.86):
    bb = img.getbbox()
    img = img.crop(bb)
    s = size * fill / max(img.size)
    img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.alpha_composite(img, ((size - img.width) // 2, (size - img.height) // 2))
    out.save(os.path.join(ITEMS, name + ".png"), optimize=True)


def grid(file, names, cols):
    im = Image.open(os.path.join(SRC, file)).convert("RGB")
    a, fg, boxes = components(im, len(names))
    assert len(boxes) == len(names), (file, len(boxes), len(names))
    boxes = sort_grid(boxes, cols)
    for nm, (sl, m, _) in zip(names, boxes):
        if nm.startswith("x_"):
            continue
        save_icon(rgba(im, sl, m), nm)
        done.add(nm)


done = set()
grid("tools.png", TOOLS, 5)
grid("ing.png", ING, 5)
grid("drinks.png", DRINKS, 5)
for al, src in ALIAS.items():
    Image.open(os.path.join(ITEMS, src + ".png")).save(os.path.join(ITEMS, al + ".png"))
    done.add(al)

# --- bảng E: 4 biểu tượng nâng cấp + mặt bàn pha ---
im = Image.open(os.path.join(SRC, "up.png")).convert("RGB")
a, fg, boxes = components(im, 5)
assert len(boxes) == 5, len(boxes)
boxes.sort(key=lambda b: b[0][0].start)
table = max(boxes, key=lambda b: b[0][1].stop - b[0][1].start)
top = sorted([b for b in boxes if b is not table], key=lambda b: b[0][1].start)
for nm, (sl, m, _) in zip(["up_canopy", "up_machine", "up_menu", "up_seats"], top):
    save_icon(rgba(im, sl, m), nm)
    done.add(nm)
    if nm == "up_menu":
        r = rgba(im, sl, m); r = r.crop(r.getbbox())
        r = r.resize((round(r.width * 280 / r.height), 280), Image.LANCZOS)   # cao 280 như bảng phấn cũ
        r.save(os.path.join(S2D, "stall_board.png"))
        board = {"file": "stall_board.png", "w": r.width, "h": r.height}
t = rgba(im, table[0], table[1]); t = t.crop(t.getbbox()); t.save(os.path.join(S2D, "stall_table.png"))
tableinfo = {"file": "stall_table.png", "w": t.width, "h": t.height}

Image.new("RGBA", (2, 2), (0, 0, 0, 0)).save(os.path.join(S2D, "stall_blank.png"))
# --- bảng xe: 4 xe cạnh nhau, cùng tỉ lệ, đáy trùng ---
im = Image.open(os.path.join(SRC, "cart.png")).convert("RGB")
a, fg, boxes = components(im, 4, merge=45)
assert len(boxes) == 4, len(boxes)
boxes.sort(key=lambda b: b[0][1].start)
carts = []
SC0 = 1.05   # đơn vị phố / điểm ảnh gốc
# biển tên quán trên từng xe (toạ độ ở cỡ 0.9 của ảnh đã cắt: x0, y0, x1, y1); chữ vẽ sẵn bị xoá, game viết tên quán của người chơi đè lên
PLAQUE = [(232, 262, 352, 342), (248, 274, 378, 352), (254, 288, 384, 366), (85, 3, 352, 66)]
for i, (sl, m, _) in enumerate(boxes):
    r = rgba(im, sl, m)
    # khoảng trắng kín trong khung xe (chỗ người bán đứng) → trong suốt
    ra = np.array(r)
    white = (ra[..., :3].min(axis=2) >= 243) & (ra[..., 3] > 0)
    wl, wn = ndimage.label(white)
    for k in range(1, wn + 1):
        if (wl == k).sum() > 140:
            ra[ndimage.binary_dilation(wl == k, iterations=1), 3] = 0
    r = Image.fromarray(ra)
    bb = r.getbbox(); r = r.crop(bb)
    # xoá chữ vẽ sẵn trên biển: điểm tối trong lòng biển → màu nền biển
    x0, y0, x1, y1 = [round(v / 0.9) for v in PLAQUE[i]]
    ra = np.array(r)
    mg = 12 if i < 3 else 9
    inner = ra[y0 + mg:y1 - mg, x0 + mg:x1 - mg]
    lum = inner[..., :3].mean(axis=2)
    light = inner[(lum > 190) & (inner[..., 3] > 0)][:, :3]
    base = np.median(light, axis=0).astype(np.uint8) if len(light) else np.array([238, 226, 196], np.uint8)
    dark = ndimage.binary_dilation(lum < 150, iterations=3)
    inner[dark, :3] = base
    ra[y0 + mg:y1 - mg, x0 + mg:x1 - mg] = inner
    r = Image.fromarray(ra)
    SC = SC0 * (0.9 if i == 3 else 1.0)    # xe tải cấp 3 cao hơn nên thu thêm để không che biển Chú Tư
    br = {"cx": round((x0 + x1) / 2 * SC), "cy": round((y0 + y1) / 2 * SC), "w": round((x1 - x0) * SC), "h": round((y1 - y0) * SC)}
    r = r.resize((round(r.width * SC), round(r.height * SC)), Image.LANCZOS)
    r.save(os.path.join(S2D, "stall_cart_%d.png" % i), optimize=True)
    carts.append({"file": "stall_cart_%d.png" % i, "w": r.width, "h": r.height, "brand": br})
    print("cart", i, r.size)
json.dump({"carts": carts, "board": board, "table": tableinfo}, open(os.path.join(S2D, "stall.json"), "w"), indent=1)

# --- danh sách icon đã có PNG ---
with open(os.path.join(ROOT, "src", "data", "itemIcons.ts"), "w") as f:
    f.write("// Sinh bởi tools/art/stall_pack.py — icon món / nguyên liệu / dụng cụ đã có ảnh chibi PNG (còn lại dùng .svg cũ).\n")
    done |= {"drink_camep", "tool_coffee"}      # từ furniture_pack.py (bảng bàn ghế)
    f.write("const PNG = new Set<string>(%s);\n" % json.dumps(sorted(done)))
    f.write('export const ITEMS_DIR = import.meta.env.BASE_URL + "art/items/";\n')
    f.write('export function itemSrc(icon: string): string { return ITEMS_DIR + icon + (PNG.has(icon) ? ".png" : ".svg"); }\n')
    f.write('/** Chuyển đường dẫn icon .svg cũ sang .png nếu có ảnh mới. */\n')
    f.write('export function upgradeIconSrc(src: string): string {\n  const m = /\\/art\\/items\\/([a-z0-9_]+)\\.svg$/.exec(src);\n  return m && PNG.has(m[1]) ? src.replace(/\\.svg$/, ".png") : src;\n}\n')
print("icons", len(done))
