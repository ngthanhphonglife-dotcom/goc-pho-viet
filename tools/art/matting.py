"""Tách nền trắng sạch: không để viền trắng quanh hình (halo). Dùng chung cho street2d_pack / vehicles / props / scenery."""
import numpy as np
from scipy import ndimage


def matte(rgb, fg):
    """rgb: HxWx3 uint8 (ảnh trên nền trắng); fg: mảng bool (điểm thuộc vật thể, đã loại nền nối với mép).
    Điểm ở rìa (trong 2 px kể từ nền) được tính lại độ trong suốt theo màu nét viền gần nhất → hết viền trắng."""
    a = rgb.astype(np.float32)
    inner = ndimage.binary_erosion(fg, iterations=2)
    band = fg & ~inner
    big = a.copy()
    big[~fg] = 255
    f = np.stack([ndimage.minimum_filter(big[..., c], size=5) for c in range(3)], -1)   # màu đậm nhất lân cận = màu nét viền
    span = 255 - f
    use = span.mean(-1) > 45
    alpha_edge = np.clip(((255 - a) / np.maximum(span, 1)).mean(-1) * 1.15, 0, 1)
    alpha = np.where(fg, 1.0, 0.0)
    sel = band & use
    alpha[sel] = alpha_edge[sel]
    alpha[sel & (alpha < 0.12)] = 0
    out_rgb = a.copy()
    sel2 = sel & (alpha < 0.98)
    out_rgb[sel2] = f[sel2]
    # điểm rìa không phân biệt được (vùng sáng): giữ nguyên nhưng bỏ điểm gần như trắng
    light = band & ~use & (a.min(-1) > 225)
    alpha[light] = 0
    # làm mượt nhẹ viền
    alpha = ndimage.gaussian_filter(alpha, 0.5)
    alpha[~ndimage.binary_dilation(fg, iterations=1)] = 0
    res = np.dstack([np.clip(out_rgb, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8)
    return res
