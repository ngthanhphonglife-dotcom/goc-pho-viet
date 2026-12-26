// 0.102.1: tính sẵn màu đùi / cẳng chân / giày của khung đứng mỗi bảng đi bộ → mục "legs" trong public/art/walk/walk.json
// (trước đây game tính lúc mở máy: phải giải mã cả 42 bảng, tốn khoảng 100 MB). Chạy lại sau walk_pack / npc_pack / pets_pack / hanh_pack:
//   node tools/art/legs.mjs
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
const DIR = new URL("../../public/art/walk/", import.meta.url), F = new URL("walk.json", DIR);
const meta = JSON.parse(readFileSync(F, "utf8"));
const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || "/opt/pw-browsers/chromium" });
const p = await b.newPage();
for (const [id, m] of Object.entries(meta)) {
  const src = "data:image/png;base64," + readFileSync(new URL(m.file, DIR)).toString("base64");
  m.legs = await p.evaluate(async ([src, m]) => {
    const im = new Image(); im.src = src; await im.decode();
    const cv = document.createElement("canvas"); cv.width = m.w; cv.height = m.h;
    const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(im, (m.stand ?? 0) * m.w, 0, m.w, m.h, 0, 0, m.w, m.h);
    const avg = (y0, y1, fb) => {
      const d = cx.getImageData(0, Math.round(m.h * y0), m.w, Math.max(1, Math.round(m.h * (y1 - y0)))).data;
      let r = 0, g = 0, bl = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { const lum = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; if (d[i + 3] > 220 && lum > 55 && lum < 245) { r += d[i]; g += d[i + 1]; bl += d[i + 2]; n++; } }
      return n > 40 ? (Math.round(r / n) << 16) | (Math.round(g / n) << 8) | Math.round(bl / n) : fb;
    };
    return [avg(0.64, 0.74, 0x3a4a6a), avg(0.80, 0.90, 0x3a4a6a), avg(0.945, 0.99, 0x5a3a2a)];
  }, [src, m]);
}
await b.close();
writeFileSync(F, JSON.stringify(meta));
console.log(Object.keys(meta).length, "bảng đã có màu chân");
