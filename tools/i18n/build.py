#!/usr/bin/env python3
"""Ghép danh sách chuỗi (strings.json) với bản dịch (en.json, en_extra.txt) thành src/i18n/en.ts.
Chạy: python3 tools/i18n/extract.py && python3 tools/i18n/build.py — báo các chuỗi chưa có bản dịch."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
rows = json.load(open(os.path.join(HERE, "strings.json"), encoding="utf-8"))
# en.json: {câu tiếng Việt: bản dịch} — khoá theo chính câu gốc nên thêm / bớt chuỗi trong mã không làm lệch bản dịch
en = json.load(open(os.path.join(HERE, "en.json"), encoding="utf-8"))
# chuỗi không cần dịch: thử font, hậu tố tiền, tên riêng ghép, ghi chú giọng nói đang tắt
SKIP = {"Góc Phố Việt ỹữự", "Không tải được font ", "đ", " Hiên Nhà"}
pairs, missing = [], []
for r in rows:
    if r["vi"] in SKIP:
        continue
    if r["vi"] not in en:
        missing.append(r)
        continue
    pairs.append((r["vi"], en[r["vi"]]))
for line in open(os.path.join(HERE, "en_extra.txt"), encoding="utf-8"):
    line = line.rstrip("\n")
    if line.startswith("#") or "=>" not in line:
        continue
    vi, e = line.split(" => ", 1)
    pairs.append((vi, e))
bad = [(v, e) for v, e in pairs if sorted(set(re.findall(r"\{\d\}", e))) > sorted(set(re.findall(r"\{\d\}", v)))]
out = ["/** TỰ SINH bởi tools/i18n/build.py — đừng sửa tay. Sửa tools/i18n/en.json / en_extra.txt rồi chạy lại. */",
       "export const PAIRS: [vi: string, en: string][] = ["]
seen = set()
for v, e in pairs:
    if v in seen:
        continue
    seen.add(v)
    out.append("  [%s, %s]," % (json.dumps(v, ensure_ascii=False), json.dumps(e, ensure_ascii=False)))
out.append("];")
os.makedirs(os.path.join(HERE, "..", "..", "src", "i18n"), exist_ok=True)
open(os.path.join(HERE, "..", "..", "src", "i18n", "en.ts"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print(len(seen), "cặp;", len(missing), "chuỗi chưa dịch;", len(bad), "bản dịch dùng chỗ trống không có trong bản gốc")
for r in missing:
    print("  THIẾU: %s  (%s)" % (r["vi"][:90], r["at"]))
for v, e in bad:
    print("  SAI CHỖ TRỐNG:", v, "=>", e)
sys.exit(1 if bad else 0)
