"""0.101.105: icon và màn chờ của app iPhone / iPad.
Icon: cắt sát hình (tách cà phê to hơn trên màn hình chính, bỏ dấu mờ của máy vẽ ở góc), xuất các cỡ web và tệp 1024 cho iOS.
Màn chờ: nền giấy kem như màn tải của game, logo ở giữa, đủ gọn cho cả dọc lẫn ngang (thay logo mặc định của Capacitor).
Dùng: python3 tools/art/app_icon.py <tranh icon gốc 1024> <thư mục nhánh app-capacitor>"""
import sys, cv2, numpy as np
src, app = sys.argv[1], sys.argv[2]
W = lambda p, a: cv2.imwrite(p, a)
im = cv2.imread(src)
crop = cv2.resize(im[84:940, 84:940], (1024, 1024), interpolation=cv2.INTER_CUBIC)
I = "public/icons/"
W(I + "icon-1024.png", crop)
for n, s in (("icon-512", 512), ("icon-192", 192), ("favicon-64", 64), ("apple-touch-icon", 180)): W(I + n + ".png", cv2.resize(crop, (s, s), interpolation=cv2.INTER_AREA))
m = np.zeros(im.shape[:2], np.uint8); m[930:1000, 930:1000] = 255   # bản maskable giữ lề rộng nên chỉ xoá dấu mờ
clean = im.copy(); patch = im[930:1000, 830:900]; cv2.seamlessClone(patch, clean, np.full(patch.shape[:2], 255, np.uint8), (965, 965), cv2.NORMAL_CLONE, clean)
W(I + "icon-maskable-512.png", cv2.resize(clean, (512, 512), interpolation=cv2.INTER_AREA))
X = app + "/ios/App/App/Assets.xcassets/"
W(X + "AppIcon.appiconset/AppIcon-512@2x.png", crop); W(app + "/assets/icon-only.png", crop)
S = 2732
bg = cv2.imread("public/art/ui/load_bg.jpg")[860:1820, 60:1020]                       # phần giấy trơn
bg = cv2.GaussianBlur(cv2.resize(bg, (S, S), interpolation=cv2.INTER_CUBIC), (0, 0), 24)
logo = cv2.imread("public/art/ui/logo.png", cv2.IMREAD_UNCHANGED); w = 980; h = round(w * logo.shape[0] / logo.shape[1])
logo = cv2.resize(logo, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32); a = logo[..., 3:] / 255
x, y = (S - w) // 2, (S - h) // 2; r = bg[y:y+h, x:x+w].astype(np.float32); bg[y:y+h, x:x+w] = (r * (1 - a) + logo[..., :3] * a).astype(np.uint8)
for n in ("splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"): W(X + "Splash.imageset/" + n, bg)
