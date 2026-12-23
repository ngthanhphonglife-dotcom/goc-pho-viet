"""0.101.97: bảng scaff.png (2 giàn giáo + 7 đồ phòng trọ).
  → public/art/sync/scaff_a (mặt bằng cho thuê), scaff_b (tạp hoá Cô Ba)
  → public/art/room/{nem,quat,rem,den,tranh,cay,ke}.png (hình nhỏ ở bảng Phòng trọ)
Chạy: python3 tools/art/chibi_sync_pack3.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from chibi_sync_pack import parts, save  # noqa: E402
from chibi_sync_pack2 import clear_holes  # noqa: E402

ROOM = os.path.join(HERE, "..", "..", "public", "art", "room")

def main():
    ps = parts("scaff.png", dil=10, minpix=800)
    ps = sorted(ps, key=lambda p: (0 if p[0][1] + p[1].size[1] / 2 < 330 else 1, p[0][0]))
    print([(p[0], p[1].size) for p in ps])
    assert len(ps) == 9, len(ps)
    save(clear_holes(ps[0][1], minsize=60), "scaff_a")
    save(clear_holes(ps[1][1], minsize=60), "scaff_b")
    for n, (_, im) in zip(["nem", "quat", "rem", "den", "tranh", "cay", "ke"], ps[2:]):
        im.save(os.path.join(ROOM, n + ".png"))

if __name__ == "__main__":
    main()
