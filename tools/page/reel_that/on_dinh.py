"""Khử rung máy quay: đo độ lệch từng khung của một cảnh có máy quay di chuyển, ghi fix.js. Dùng: python3 on_dinh.py <thư mục khung>"""
import cv2, glob, json, sys, numpy as np
fs = sorted(glob.glob(sys.argv[1] + "/*.jpg")); w = cv2.createHanningWindow((1080, 420), cv2.CV_32F); p = None; s = [(0, 0)]
for f in fs:
    a = cv2.imread(f, 0)[430:850].astype(np.float32)
    if p is not None: s.append(cv2.phaseCorrelate(p, a, w)[0])
    p = a
s = np.array(s); n = len(s)
med = np.array([np.median(s[max(0, i - 5):i + 6], 0) for i in range(n)]); bad = np.abs(s - med) > 3; s[bad] = med[bad]
c = np.cumsum(s, 0); k = np.exp(-.5 * (np.arange(-15, 16) / 4.5) ** 2); k /= k.sum()
d = np.stack([np.convolve(np.pad(c[:, j], 15, mode="reflect", reflect_type="odd"), k, "valid") for j in (0, 1)], 1) - c
open("fix.js", "w").write("window.FIX=" + json.dumps(np.round(np.clip(d, -4, 4), 2).tolist()))
