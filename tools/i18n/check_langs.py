"""Kiểm tra bản dịch Nhật, Hàn, Pháp, Đức (src/i18n/<mã>.json). Chạy: python3 tools/i18n/check_langs.py
- bốn tệp phải có cùng bộ câu, chỗ trống {0}, {1}… khớp câu gốc;
- câu tiếng Việt viết thẳng trong mã, đã có tiếng Anh, thì cũng phải có đủ bốn thứ tiếng.
Thêm câu: ghi "Việt|Anh|Nhật|Hàn|Pháp|Đức" mỗi câu một dòng vào một tệp rồi chạy tools/i18n/add.py."""
import glob, json, re, sys
L = ("ja", "ko", "fr", "de")
D = {l: json.load(open(f"src/i18n/{l}.json", encoding="utf-8")) for l in L}
bad = []
for l in L[1:]:
    for k in set(D["ja"]) ^ set(D[l]): bad.append(f"{l}: lệch câu «{k[:60]}»")
H = lambda s: set(re.findall(r"\{\d\}", s))
for l in L:
    for k, v in D[l].items():
        if not v.strip() or not H(v) <= H(k): bad.append(f"{l}: sai chỗ trống «{k[:60]}»")
en = dict((json.loads(a), json.loads(b)) for a, b in re.findall(r'^  \[("(?:[^"\\]|\\.)*"), ("(?:[^"\\]|\\.)*")\],?$', open("src/i18n/en.ts", encoding="utf-8").read(), re.M))
for f in glob.glob("src/**/*.ts", recursive=True):
    if "/i18n/" in f: continue
    for m in re.finditer(r'"((?:[^"\\\n]|\\.)*)"', open(f, encoding="utf-8").read()):
        t = m.group(1).replace('\\"', '"').replace("\\n", "\n")
        if t in en and t not in D["ja"]: bad.append(f"thiếu bốn thứ tiếng «{t[:70]}» ({f})")
bad = sorted(set(bad)); print("\n".join(bad)); print(f"{len(D['ja'])} câu × 4 thứ tiếng;", f"{len(bad)} điểm cần xem" if bad else "OK"); sys.exit(1 if bad else 0)
