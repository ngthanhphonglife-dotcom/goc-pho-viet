"""Nhân vật phố mới từ bảng động tác (3 hàng x 4 khung: đứng thở, nói chuyện, làm việc) của Gemini.
Nguồn:  tools/art/street2d_src/act/<id>.png
Ra:     public/art/walk/<id>.png (dải 6 khung đứng thở) + <id>_poses.png (nói, vẫy, làm việc) + mục trong walk.json
        public/art/chars/portrait_<id>.png (400x400)
Không xoá gì sẵn có (khác walk_pack.py chạy lại tất cả). Chạy: python3 tools/art/npc_pack.py"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import walk_pack as W
import portrait_pack as P

ACT = os.path.join(HERE, "street2d_src", "act")
ROOT = os.path.join(HERE, "..", "..")
OUT = os.path.join(ROOT, "public", "art", "walk")
# id → (hàng 1: các khung đứng dùng cho "đi bộ", chọn: [talk, wave, serve] = (hàng, khung))
NPCS = {
    "chutam": dict(talk=(1, 0), wave=(1, 1), serve=(2, 0)),    # rót nước từ ấm
    "comuoi": dict(talk=(1, 0), wave=(1, 2), serve=(2, 3)),    # đưa túi trái cây ra
    "conam": dict(talk=(1, 0), wave=(2, 2), serve=(2, 0)),     # vẫy chào / quạt
}
IDLE = [0, 1, 3, 1, 0, 3]   # khung 2 là chớp mắt: bỏ khỏi dải để dáng đứng không bị nhắm mắt
GAP = 140


def rows_of(rgb):
    near = rgb.astype(int).min(axis=2) >= 236
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    fg = ndimage.binary_opening(fg, iterations=1)
    ys = np.where(fg.sum(1) > 0)[0]
    bands, s, p = [], ys[0], ys[0]
    for y in ys[1:]:
        if y - p > 20:
            bands.append((s, p)); s = y
        p = y
    bands.append((s, p))
    assert len(bands) == 3, bands
    return bands


def cells(im):
    """→ 3 hàng, mỗi hàng 4 ảnh RGB (đã cắt vừa khung, nền trắng quanh)."""
    rgb = np.array(im)
    out = []
    for y0, y1 in rows_of(rgb):
        row = im.crop((0, max(0, y0 - 15), im.width, min(im.height, y1 + 15)))
        fg, groups, comps = W.frames_of(np.array(row), 4)
        assert len(groups) == 4, groups
        out.append([row.crop((max(0, int(a) - 30), 0, min(row.width, int(b) + 30), row.height)) for a, b in groups])
    return out


def compose(frames):
    w = sum(f.width for f in frames) + GAP * (len(frames) + 1)
    h = max(f.height for f in frames)
    cv = Image.new("RGB", (w, h), "white")
    x = GAP
    for f in frames:
        cv.paste(f, (x, h - f.height)); x += f.width + GAP
    return cv


def main():
    meta = json.load(open(os.path.join(OUT, "walk.json"), encoding="utf-8"))
    for pid, sel in NPCS.items():
        im = Image.open(os.path.join(ACT, pid + ".png")).convert("RGB")
        rows = cells(im)
        # 1) dải 6 khung đứng thở (dùng như bảng đi bộ của người đứng yên)
        strip_src = compose([rows[0][i] for i in IDLE])
        strip_src.save(os.path.join(W.SRC, pid + ".png"), optimize=True)
        m = W.pack(pid, np.array(strip_src))
        m["stand"] = 0
        # 2) dáng nói / vẫy / làm việc (khung đứng đầu cao bằng thân của dải)
        order = ["talk", "wave", "serve"]
        pose_src = compose([rows[sel[k][0]][sel[k][1]] for k in order])
        os.makedirs(W.POSE_SRC, exist_ok=True)
        pose_src.save(os.path.join(W.POSE_SRC, pid + ".png"), optimize=True)
        m["poses"] = W.pack_poses(pid, np.array(pose_src), m, order)
        m.pop("_f", None)
        meta[pid] = m
        # 3) chân dung từ khung đứng đầu
        rgb = np.array(strip_src)
        fg, groups, comps = W.frames_of(rgb)
        x0, x1 = groups[0]
        mk = np.zeros_like(fg); mk[:, x0:x1 + 1] = fg[:, x0:x1 + 1] if comps is None else comps[0][:, x0:x1 + 1]
        if comps is not None:
            mk = comps[0].copy()
        ys, xs = np.where(mk)
        rgba = P.matte(rgb, mk)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        q = P.portrait(rgba).quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        q.save(os.path.join(ROOT, "public", "art", "chars", "portrait_%s.png" % pid), optimize=True)
        print(pid, {k: v for k, v in m.items() if k != "poses"}, m["poses"])
    json.dump(meta, open(os.path.join(OUT, "walk.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
