#!/usr/bin/env python3
"""0.101.62: vẽ lại vỉa hè gạch, gạch phần phố bên này đường và mặt đường cho sạch sẽ (không cỏ, không cống, không vết bẩn).
Chạy: python3 tools/gen_pavement.py   → ghi public/art/street2d/{sidewalk,brick,road}.jpg
Các ô được lật gương nối nhau (sidewalk, road lật ngang; brick lật dọc) nên mép phải khớp nhau."""
import math
import random
import cairocffi as cairo
import numpy as np
import cv2

OUT = "public/art/street2d/"


def rgb(c, k=1.0):
    return tuple(max(0.0, min(1.0, v * k / 255.0)) for v in c)


def rr(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()


BRICK = [(226, 148, 114), (232, 156, 122), (220, 140, 106), (228, 152, 112), (214, 136, 104)]
LINE = (122, 66, 54)
MORTAR = (168, 104, 86)


def bricks(ctx, W, y_first, course_h, n_courses, cols, seed, clip_h):
    """Gạch xếp so le: hàng chẵn thẳng mép, hàng lẻ lệch nửa viên. Màu theo (hàng, số thứ tự mod cols) → ô lật gương khớp màu."""
    bw = W / cols
    for i in range(n_courses):
        y = y_first + i * course_h
        if y > clip_h or y + course_h < 0:
            continue
        off = 0.0 if i % 2 == 0 else -bw / 2
        rnd = random.Random(seed * 1000 + i)
        tone = [rnd.random() for _ in range(cols)]
        for j in range(-1, cols + 1):
            x = off + j * bw
            t = tone[j % cols]
            base = BRICK[int(t * 997) % len(BRICK)]
            k = 0.95 + 0.10 * ((t * 7.0) % 1.0)
            gx0, gy0, gw, gh = x + 2.2, y + 2.2, bw - 4.4, course_h - 4.4
            # vữa
            ctx.set_source_rgb(*rgb(MORTAR))
            ctx.rectangle(x, y, bw, course_h)
            ctx.fill()
            # viên gạch: nền chuyển màu nhẹ từ trên xuống
            rr(ctx, gx0, gy0, gw, gh, 7)
            g = cairo.LinearGradient(0, gy0, 0, gy0 + gh)
            g.add_color_stop_rgb(0, *rgb(base, k * 1.07))
            g.add_color_stop_rgb(0.55, *rgb(base, k))
            g.add_color_stop_rgb(1, *rgb(base, k * 0.93))
            ctx.set_source(g)
            ctx.fill_preserve()
            ctx.set_source_rgb(*rgb(LINE))
            ctx.set_line_width(2.4)
            ctx.stroke()
            # vệt sáng cạnh trên và bóng cạnh dưới (nét vẽ tay nhẹ)
            ctx.set_source_rgba(1, 0.93, 0.82, 0.32)
            ctx.set_line_width(2.0)
            ctx.move_to(gx0 + 9, gy0 + 4.2)
            ctx.line_to(gx0 + gw * 0.62, gy0 + 4.2)
            ctx.stroke()
            ctx.set_source_rgba(0.45, 0.2, 0.15, 0.18)
            ctx.set_line_width(2.4)
            ctx.move_to(gx0 + 9, gy0 + gh - 4.0)
            ctx.line_to(gx0 + gw - 9, gy0 + gh - 4.0)
            ctx.stroke()


def curb(ctx, W, y0, h, blocks):
    bw = W / blocks
    for j in range(-1, blocks + 1):
        x = j * bw
        ctx.set_source_rgb(*rgb(LINE))
        ctx.rectangle(x, y0, bw, h)
        ctx.fill()
        top_h = h * 0.42
        rr(ctx, x + 2.2, y0 + 2.2, bw - 4.4, top_h, 4)
        ctx.set_source_rgb(*rgb((218, 194, 172)))
        ctx.fill()
        rr(ctx, x + 2.2, y0 + top_h + 1, bw - 4.4, h - top_h - 3.4, 4)
        g = cairo.LinearGradient(0, y0 + top_h, 0, y0 + h)
        g.add_color_stop_rgb(0, *rgb((184, 148, 128)))
        g.add_color_stop_rgb(1, *rgb((156, 120, 104)))
        ctx.set_source(g)
        ctx.fill()


def to_np(surf):
    buf = np.frombuffer(surf.get_data(), np.uint8).reshape(surf.get_height(), surf.get_width(), 4)
    return buf[:, :, :3].copy()  # BGR (cairo ARGB little-endian)


def save(path, bgr):
    cv2.imwrite(path, bgr, [cv2.IMWRITE_JPEG_QUALITY, 95])


def sidewalk():
    W, H, CURB = 1200, 530, 26
    S = 2  # vẽ gấp đôi rồi thu nhỏ cho mịn cạnh
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W * S, H * S)
    ctx = cairo.Context(surf)
    ctx.scale(S, S)
    ctx.set_source_rgb(*rgb(MORTAR))
    ctx.paint()
    n = 11
    bricks(ctx, W, 0, (H - CURB) / n, n, 16, 7, H - CURB)
    curb(ctx, W, H - CURB, CURB, 16)
    img = cv2.resize(to_np(surf), (W, H), interpolation=cv2.INTER_AREA)
    # bóng nhẹ dưới chân nhà (mép trên) cho liền với tường
    sh = np.linspace(0.90, 1.0, 40, dtype=np.float32)[:, None, None]
    img[:40] = np.clip(img[:40].astype(np.float32) * sh, 0, 255).astype(np.uint8)
    save(OUT + "sidewalk.jpg", img)


def brick_near():
    W, H = 1200, 135
    S = 2
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W * S, H * S)
    ctx = cairo.Context(surf)
    ctx.scale(S, S)
    ctx.set_source_rgb(*rgb(MORTAR))
    ctx.paint()
    # ô lật dọc nối nhau: mép trên và mép dưới cắt ngang giữa hàng gạch nên hai nửa gương ghép thành viên liền
    bricks(ctx, W, -22.5, 45, 4, 16, 11, H)
    save(OUT + "brick.jpg", cv2.resize(to_np(surf), (W, H), interpolation=cv2.INTER_AREA))


def road():
    W, H = 1453, 540
    rng = np.random.default_rng(5)
    base = np.array([156, 151, 146], np.float32)  # RGB
    img = np.empty((H, W, 3), np.float32)
    img[:] = base
    # hai làn hơi khác sắc rất nhẹ, giữa đường sáng hơn một chút
    yy = np.linspace(-1, 1, H, dtype=np.float32)[:, None]
    img *= (1.02 - 0.05 * yy**2)[..., None]
    # hạt nhựa đường mịn
    grain = rng.normal(0, 2.4, (H, W)).astype(np.float32)
    grain = cv2.GaussianBlur(grain, (0, 0), 0.8)
    img += grain[..., None]
    # mảng sáng tối rất mềm (đối xứng hai mép để lật gương không lộ đường nối)
    low = rng.normal(0, 1, (H // 24, W // 24 + 1)).astype(np.float32)
    low = cv2.resize(low, (W, H), interpolation=cv2.INTER_CUBIC)
    low = cv2.GaussianBlur(low, (0, 0), 30)
    low = (low + low[:, ::-1]) / 2
    img += 3.2 * low[..., None] / max(low.std(), 1e-3) * 0.6
    rgbimg = np.clip(img, 0, 255).astype(np.uint8)
    # vạch kẻ giữa đường: tám vạch cách đều, đối xứng hai mép
    S = 2
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W * S, H * S)
    ctx = cairo.Context(surf)
    ctx.scale(S, S)
    period = W / 8
    for k in range(8):
        cx = (k + 0.5) * period
        w, h = 101, 24
        x, y = cx - w / 2, 267.5 - h / 2 + 0.5
        ctx.set_source_rgba(0, 0, 0, 0.16)
        rr(ctx, x + 2, y + 4, w, h, 6)
        ctx.fill()
        rr(ctx, x, y, w, h, 6)
        g = cairo.LinearGradient(0, y, 0, y + h)
        g.add_color_stop_rgb(0, *rgb((255, 250, 232)))
        g.add_color_stop_rgb(1, *rgb((238, 228, 202)))
        ctx.set_source(g)
        ctx.fill_preserve()
        ctx.set_source_rgb(*rgb((104, 90, 80)))
        ctx.set_line_width(2.6)
        ctx.stroke()
    ov = np.frombuffer(surf.get_data(), np.uint8).reshape(H * S, W * S, 4)
    ov = cv2.resize(ov, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
    a = ov[:, :, 3:4] / 255.0
    # cairo ARGB32 là tiền nhân (premultiplied) và thứ tự BGRA
    col = ov[:, :, 2::-1]  # → RGB
    out = rgbimg.astype(np.float32) * (1 - a) + col
    out = np.clip(out, 0, 255).astype(np.uint8)
    save(OUT + "road.jpg", cv2.cvtColor(out, cv2.COLOR_RGB2BGR))


if __name__ == "__main__":
    sidewalk()
    brick_near()
    road()
    print("ok")
