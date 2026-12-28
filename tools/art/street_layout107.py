"""0.108.0: sắp lại đồ trên vỉa hè theo ba dải như vỉa hè thật (sửa thẳng layers.json, chạy SAU street_layout103.py; chạy lại nhiều lần vẫn như nhau).
- Sát tường (chân đồ y <= 1400): chậu cây ở khe giữa hai nhà, ghế dưới bóng cây / cạnh trạm buýt, xe của khách trọ. Không món nào đứng trước cửa ra vào.
- Giữa (1410..1755): để trống cho người đi, chỉ có xe cà phê và chỗ khách đứng.
- Sát mép đường (chân đồ 1776..1786): biển tên đường, dãy xe đậu, thùng rác, biển trạm buýt, biển chỉ đường. Người đi đi phía sau, không vướng.
- Vỉa hè bên này: hai chậu cây đánh dấu hai bên mỗi vạch qua đường; trước vạch để trống; cây bằng lăng (World.TREES), ghế, xe hàng cùng một hàng.
Chạy: python3 tools/art/street_layout107.py"""
import json
from PIL import Image

F, S = "public/art/world/layers.json", "public/art/street2d/"
# id: (tâm x, chân y) — vật cản: chỉ đồ sát tường mới chắn lối
WALL = {"pot_alley": (406, 1330), "bike_red": (118, 1372), "bench_l": (985, 1400), "pot_c1": (2272, 1336), "bench_r": (2812, 1396), "zbench_1": (7990, 1420)}
KERB = {"street_sign": (300, 1776), "bike_blue": (712, 1784), "bicycle": (884, 1784), "bin": (2690, 1782), "bus_stop": (2830, 1776), "river_sign": (3130, 1776)}
GONE = {"pot_c2"}                                                   # đứng chắn cửa ngân hàng; ngân hàng đã có sẵn hai chậu vẽ trong tranh
BENCH = [660, 3240, 4720, 5855, 7275, 8700]                         # ghế bên này, xen giữa cây (World.TREES) và xe hàng
SOLID = {"pot_alley": 0.3, "pot_c1": 0.26, "bike_red": 0.33, "bench_l": 0.38, "bench_r": 0.4, "zbench_1": 0.4}
# điểm chạm: khung và chỗ đứng theo cửa thật / đồ đã dời
SPOT = {"home": (None, [288, 1340]), "nhavanhoa": (None, [528, 1340]), "nhakhoa": (None, [1175, 1340]), "nganhang": (None, [2618, 1340]),
        "bin": ([2620, 1580, 2760, 1790], [2690, 1752]), "bus": ([2760, 1400, 2900, 1786], [2830, 1752]), "river": ([3030, 1340, 3230, 1786], [3130, 1752]),
        "sunset": ([7890, 1240, 8090, 1430], [7990, 1452])}


def long_pole(p):
    """Biển chỉ đường: nối cột cao bằng biển tên đường để tấm biển nằm trên đầu người đi."""
    f = "public/art/world/" + p["file"]; im = Image.open(f).convert("RGBA")
    if im.height >= 440: p["h"] = im.height; return
    add, cut = 118, im.height - 90
    out = Image.new("RGBA", (im.width, im.height + add))
    out.paste(im.crop((0, 0, im.width, cut)), (0, 0))
    seg = im.crop((0, cut - 59, im.width, cut))
    for i in range(2): out.paste(seg if i else seg.transpose(Image.FLIP_TOP_BOTTOM), (0, cut + i * 59))
    out.paste(im.crop((0, cut, im.width, im.height)), (0, cut + add)); out.save(f); p["h"] = out.height


def main():
    d = json.load(open(F, encoding="utf8"))
    d["props"] = [p for p in d["props"] if p["id"] not in GONE]
    P = {p["id"]: p for p in d["props"]}
    long_pole(P["river_sign"])
    for q, (cx, foot) in {**WALL, **KERB}.items():
        p = P[q]; p["x"] = round(cx - p["w"] / 2); p["foot"] = foot; p["y"] = foot + 10 - p["h"]
        k = SOLID.get(q); p["solid"] = [round(cx - p["w"] * k), round(cx + p["w"] * k)] if k else None
    b, c = P["bench_l"], P["cat"]                                   # mèo nằm trên ghế dưới bóng cây
    c["x"], c["y"], c["foot"] = b["x"] + 49, b["y"] - 39, b["foot"] + 1
    for h in d["hotspots"]:
        if h["id"] in SPOT:
            r, s = SPOT[h["id"]]; h["stand"] = s
            if r: h["rect"] = r
    m = next(l for l in d["layers"] if l["name"] == "main")
    zs = sorted((z["x"], z["x"] + z["w"]) for z in m["sprites"] if z["file"] == "zebra.png")
    d["solids"] = [s for s in d["solids"] if s[1] < 2300]; d["near"] = []
    def put(f, cx, foot, w, n, solid=0.3):
        im = Image.open(S + f); d["near"].append({"file": f, "kind": n, "x": cx, "foot": foot, "w": w, "h": round(w * im.height / im.width)})
        if solid: d["solids"].append([round(cx - w * solid), foot - 30, round(cx + w * solid), foot + 6])
    for a, e in zs:
        for x in (a - 70, e + 70): put("prop_plant_a.png", x, 2458, 124, "pot")
    for x in BENCH: put("prop_bench.png", x, 2656, 196, "bench", 0.46)
    pl = [("prop_plant_a.png", 170), ("prop_plant_b.png", 188), ("prop_plant_c.png", 176), ("prop_plant_b.png", 188)]
    for i, x in enumerate(range(110, 8800, 230)): put(pl[i % 4][0], x, 3134, pl[i % 4][1], "row", 0)
    json.dump(d, open(F, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print("vạch:", zs, "đồ bên này:", len(d["near"]))


if __name__ == "__main__":
    main()
