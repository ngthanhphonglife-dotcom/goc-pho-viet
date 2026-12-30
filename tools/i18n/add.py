"""Thêm câu dịch: mỗi dòng "Tiếng Việt|English|日本語|한국어|Français|Deutsch" (chỗ trống {0}, {1}… giữ nguyên).
Dùng: python3 tools/i18n/add.py tệp.txt   (đã có thì ghi đè)"""
import json, re, sys
LANGS = ("ja", "ko", "fr", "de")
def nbsp(l, t):
    if l == "fr": t = re.sub(r" ([?!:;»])", "\u00a0\\1", t).replace("« ", "«\u00a0")
    return re.sub(r"(\d|\}) %", "\\1\u00a0%", t) if l in ("fr", "de") else t
rows = [r.split("|") for r in open(sys.argv[1], encoding="utf-8").read().splitlines() if r.strip()]
H = lambda s: sorted(set(re.findall(r"\{\d\}", s)))
for r in rows:
    assert len(r) == 6, r
    for t in r[1:]: assert set(H(t)) <= set(H(r[0])), r
en = open("src/i18n/en.ts", encoding="utf-8").read()
extra = open("tools/i18n/en_extra.txt", encoding="utf-8").read().rstrip("\n")
J = lambda s: json.dumps(s, ensure_ascii=False)
for r in rows:
    line = f"  [{J(r[0])}, {J(r[1])}],\n"
    pat = re.compile(r"^  \[" + re.escape(J(r[0])) + r", .*\],\n", re.M)
    if pat.search(en): en = pat.sub(lambda _: line, en, 1)
    else: en = en.replace("\n];", "\n" + line + "];", 1) if en.rstrip().endswith("];") else en; extra += f"\n{r[0]} => {r[1]}"
open("src/i18n/en.ts", "w", encoding="utf-8").write(en)
open("tools/i18n/en_extra.txt", "w", encoding="utf-8").write(extra + "\n")
for n, l in enumerate(LANGS):
    p = f"src/i18n/{l}.json"; d = json.load(open(p, encoding="utf-8"))
    for r in rows: d[r[0]] = nbsp(l, r[2 + n])
    open(p, "w", encoding="utf-8").write("{\n" + ",\n".join(J(k) + ": " + J(v) for k, v in d.items()) + "\n}\n")
print("đã thêm", len(rows))
