"""0.103.0: dây lồng đèn / dây cờ không có cột (treo trên mặt nhà và trong quán), cành đào và câu đối Tết.
Cắt từ tranh đã có trong tools/art/noel (deco_*.png do noel_pack.py tạo) và public/art/decor/peach_branch.png.
Dùng: python3 tools/art/tet_pack.py"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S, N = 'public/art/sync/', 'tools/art/noel/'
op = lambda p: Image.open(p).convert('RGBA')
def trim(i): return i.crop(i.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
lan, flags, peach = op(N + 'deco_lanterns.png'), op(N + 'deco_flags.png'), op('public/art/decor/peach_branch.png')
row = trim(lan.crop((98, 100, 662, 350)))           # dây + năm lồng đèn, bỏ hai cột
fl = trim(flags.crop((112, 40, 648, 220)))
row.save(S + 'str_lanterns.png'); fl.save(S + 'str_flags.png')
# Tết: thêm hai cành đào ở hai đầu dây
import numpy as np
from scipy import ndimage
br = np.array(peach.crop((458, 146, 662, 332))); br[:100, :24] = 0                                  # bỏ cánh của bông bên cạnh
lab, n = ndimage.label(br[..., 3] > 60); big = lab == 1 + np.argmax(ndimage.sum(br[..., 3] > 60, lab, range(1, n + 1)))
br[..., 3] = np.where(ndimage.binary_dilation(big, iterations=2), br[..., 3], 0)
sprig = Image.fromarray(br); sprig = sprig.resize((round(sprig.width * .78), round(sprig.height * .78)), Image.LANCZOS)
ax, ay = round((500 - 458) * .78), round((275 - 146) * .78)                                          # tâm bông hoa: đặt đúng đầu dây
W = row.width + 260; t = Image.new('RGBA', (W, row.height + 120)); x0, x1, y0 = 130, 130 + row.width, 112
t.alpha_composite(row, (130, 100))
t.alpha_composite(sprig.transpose(Image.FLIP_LEFT_RIGHT), (x0 - sprig.width + ax, y0 - ay)); t.alpha_composite(sprig, (x1 - ax, y0 - ay))
trim(t).save(S + 'str_tet.png')
# câu đối giấy đỏ
def scroll(words, path):
    k = 4; w, h = 74 * k, 212 * k; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); br = (84, 44, 30, 255)
    d.rounded_rectangle((8*k, 9*k, w - 8*k, h - 9*k), 3*k, fill=(196, 52, 44, 255), outline=br, width=int(2.2*k))
    d.rounded_rectangle((13*k, 17*k, w - 13*k, h - 17*k), 2*k, outline=(242, 196, 92, 255), width=int(1.6*k))
    for y in (3*k, h - 13*k): d.rounded_rectangle((2*k, y, w - 2*k, y + 10*k), 5*k, fill=(222, 164, 74, 255), outline=br, width=int(2.2*k))
    f = 'public/fonts/' + FONT; n = len(words); step = (h - 44*k) / n
    for i, x in enumerate(words):
        size = 60
        while ImageFont.truetype(f, size).getlength(x) > w - 32*k: size -= 1
        d.text((w/2, 22*k + step * (i + .5)), x, font=ImageFont.truetype(f, size), fill=(255, 226, 140, 255), anchor='mm', stroke_width=1, stroke_fill=(120, 40, 24, 255))
    im.resize((w // 2, h // 2), Image.LANCZOS).save(path)
import glob, os
FONT = next(os.path.basename(p) for p in sorted(glob.glob('public/fonts/*')) if p.lower().endswith(('.ttf', '.otf', '.woff', '.woff2')) and '700' in p or 'Bold' in p)
scroll(['An', 'khang', 'thịnh', 'vượng'], 'public/art/counter/caudoi_a.png')
scroll(['Vạn', 'sự', 'như', 'ý'], 'public/art/counter/caudoi_b.png')
