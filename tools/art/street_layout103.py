"""0.101.103: sửa thẳng layers.json (chạy SAU depth_layout.py; chạy lại nhiều lần vẫn như nhau).
- Bỏ bàn ghế quanh xe; xe cà phê dời xuống gần đường CART_DY (khớp src/world/stall.ts).
- Bảng tin khu phố hạ xuống sát đất (trước treo lơ lửng, che biển nhà).
- Mỗi khu có một vạch qua đường để đi xuống vỉa hè bên này; bên này có chậu cây, ghế gỗ chibi thay bụi hoa vẽ bằng mã (front.svg để trống).
Chạy: python3 tools/art/street_layout103.py"""
import json
from PIL import Image

F = "public/art/world/layers.json"
DY, BOARD_DY = 150, 60
GONE = {"stool_a", "stool_b", "table_red", "seats_1", "seats_2", "seats_3", "table_blue", "stool_blue_a", "stool_blue_b", "parasol"}
ZEBRA = [3960, 5150, 6560, 7990]                                  # tâm x các vạch thêm (vạch cũ ở trước quầy giữ nguyên)
S = "public/art/street2d/"


def main():
    d = json.load(open(F, encoding="utf8"))
    if d.get("cartDY") != DY:
        d["cartDY"] = DY
        d["props"] = [p for p in d["props"] if p["id"] not in GONE]
        for p in d["props"]:
            if not p.get("stall"): continue
            k = BOARD_DY if p["id"].startswith("chalkboard") else DY
            p["y"] += k; p["foot"] = round(p["foot"] + k, 2)
            if p.get("boxes"): p["boxes"] = [[a, b + k, c, e + k] for a, b, c, e in p["boxes"]]
        for b in d["stallBrand"]: b["y"] += DY; b["top"] += DY
        for l in d["lights"]:
            if l.get("stall"): l["y"] += DY
        for h in d["hotspots"]:
            k = {"cart": DY, "menu": BOARD_DY}.get(h["id"])
            if k: h["rect"][1] += k; h["rect"][3] += k; h["stand"][1] += k
    d["props"] = [p for p in d["props"] if p["id"] not in GONE]
    for p in d["props"]:
        if p["id"] == "dog": p["x"] = 2214                          # nhường chỗ tủ bánh, bảng phấn
    m = next(l for l in d["layers"] if l["name"] == "main")
    m["sprites"] = [s for s in m["sprites"] if not str(s.get("id") or "").startswith("near_") and s.get("tag") != "z103"]
    for s in m["sprites"]:
        if s.get("id") == "board": s["y"] = 1072
    m["sprites"] = [s for s in m["sprites"] if s["file"] != "decal_hopscotch.png"]   # ô nhảy lò cò bị thùng rác, tủ bánh che mất nửa, nhìn như mảnh vỡ
    # cánh hoa rơi: ép dẹp theo mặt đất và nằm dưới gốc cây (trước để dựng đứng, trông như bay lơ lửng giữa vỉa hè)
    for s, cx in zip([s for s in m["sprites"] if s["file"] == "decal_petals.png"], (940, 6000, 7285)):
        s.update(x=cx - 85, y=1352, w=170, h=52)
    d["hotspots"] = [h for h in d["hotspots"] if h["id"] not in ("nhavanhoa", "nhakhoa", "seat")]
    for h in d["hotspots"]:
        if h["id"] == "board": h["rect"] = [550, 1072, 720, 1312]
        if h["id"] == "home": h["name"] = "Nhà trọ Bà Tám — phòng của bạn"
    d["hotspots"] += [{"id": "nhavanhoa", "name": "Nhà văn hoá khu phố", "rect": [500, 720, 860, 1000], "stand": [760, 1330]},
                      {"id": "nhakhoa", "name": "Nha khoa Nụ Cười", "rect": [940, 860, 1300, 1230], "stand": [1130, 1340]}]
    z = next(s for s in m["sprites"] if s["file"] == "zebra.png")
    k = m["sprites"].index(z)
    m["sprites"][k + 1:k + 1] = [{**z, "x": round(cx - z["w"] / 2), "tag": "z103"} for cx in ZEBRA]
    zs = [(z["x"], z["x"] + z["w"])] + [(cx - z["w"] / 2, cx + z["w"] / 2) for cx in ZEBRA]

    d["solids"] = [s for s in d["solids"] if s[1] < 2300]; d["near"] = []
    def put(f, cx, foot, w, n, solid=0.3):
        im = Image.open(S + f); h = round(w * im.height / im.width)
        d["near"].append({"file": f, "kind": n, "x": cx, "foot": foot, "w": w, "h": h})
        if solid and foot < 2800: d["solids"].append([round(cx - w * solid), foot - 30, round(cx + w * solid), foot + 6])
    trees = [460, 1500, 2540, 3580, 4620, 5660, 6700, 7740]
    clear = lambda x, r: all(x + r < a or x - r > b for a, b in zs) and all(abs(x - t) > r + 60 for t in trees) and not 1800 < x < 2260 and not 820 < x < 1140 and not 2940 < x < 3420
    pl = [("prop_plant_a.png", 124), ("prop_plant_b.png", 142), ("prop_plant_c.png", 130)]
    for i, x in enumerate(range(200, 8700, 340)):
        if clear(x, 80): put(pl[i % 3][0], x, 2458, pl[i % 3][1], "pot")
    for x in (1300, 2360, 4240, 5400, 7000, 8420): put("prop_bench.png", x, 2700, 196, "bench", 0.46)
    for i, x in enumerate(range(90, 8800, 230)): put(pl[(i * 2) % 3][0], x + (i % 2) * 30, 3120 + (i % 3) * 14, pl[(i * 2) % 3][1] + 46, "row", 0)
    json.dump(d, open(F, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    open("public/art/world/front.svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" width="10755" height="2340" viewBox="0 0 10755 2340"></svg>\n')
    print("vạch qua đường:", zs, "vật cản:", len(d["solids"]))


if __name__ == "__main__":
    main()
