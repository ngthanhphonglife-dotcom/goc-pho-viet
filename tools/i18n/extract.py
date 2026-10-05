#!/usr/bin/env python3
"""Gom mọi chuỗi tiếng Việt trong src/ (Phase 23) thành danh sách đánh số để dịch.
Chỗ chèn biến ${...} đổi thành {0}, {1}… Kết quả: tools/i18n/strings.json = [{id, vi, at}]."""
import glob, json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "..", "src")
VI = re.compile(r"[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ]")
LIT = re.compile(r'"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`')
SKIP_LINE = re.compile(r"console\.(warn|log|error)|^\s*(//|\*|/\*)")


def holes(t):
    out, i, n = "", 0, 0
    while i < len(t):
        if t.startswith("${", i):
            depth, j = 1, i + 2
            while j < len(t) and depth:
                depth += t[j] == "{"
                depth -= t[j] == "}"
                j += 1
            out += "{%d}" % n
            n += 1
            i = j
        else:
            out += t[i]
            i += 1
    return out


def main():
    seen, rows = {}, []
    files = sorted(glob.glob(os.path.join(SRC, "**", "*.ts"), recursive=True))
    for f in files:
        rel = os.path.relpath(f, SRC)
        if rel.startswith("i18n"):
            continue
        for ln, line in enumerate(open(f, encoding="utf-8"), 1):
            if SKIP_LINE.search(line):
                continue
            code = re.sub(r"\s//[^\"`]*$", "", line)           # bỏ chú thích cuối dòng
            for m in LIT.finditer(code):
                raw = m.group(1) if m.group(1) is not None else m.group(2)
                if not VI.search(raw):
                    continue
                t = raw.replace('\\"', '"').replace("\\n", "\n")
                t = holes(t) if m.group(2) is not None else t
                if t not in seen:
                    seen[t] = len(rows)
                    rows.append({"id": len(rows), "vi": t, "at": "%s:%d" % (rel, ln)})
    json.dump(rows, open(os.path.join(HERE, "strings.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(len(rows), "chuỗi")


if __name__ == "__main__":
    main()
