// 0.113.0: lúc dựng game, đổi mọi tranh PNG trong dist/art sang WebP cho app nhẹ và mở nhanh. Tranh gốc trong public/art vẫn là PNG, mã nguồn vẫn viết ".png".
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { join } from "node:path";

const OPT = { quality: 90, alphaQuality: 100, smartSubsample: true, effort: 4 };
const CACHE = "node_modules/.cache/gpv-webp";
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

/** Tranh ít màu (đã nén bảng màu) thì WebP không mất nét thường nhẹ hơn: lấy bản nhẹ hơn. */
async function best(sharp, buf) {
  const lossy = await sharp(buf).webp(OPT).toBuffer();
  if (lossy.length < buf.length * 0.6) return lossy;
  const exact = await sharp(buf).webp({ lossless: true, effort: 5 }).toBuffer();
  return exact.length < lossy.length * 1.25 ? exact : lossy;
}

export function webpArt() {
  let out = "dist", on = false;
  return {
    name: "gpv-webp-art", apply: "build",
    configResolved(c) { out = c.build.outDir; on = !c.build.ssr && process.env.NO_WEBP !== "1"; },
    async closeBundle() {
      const art = join(out, "art");
      if (!on || !existsSync(art)) return;
      const sharp = (await import("sharp")).default;
      mkdirSync(CACHE, { recursive: true });
      const list = walk(art).filter((f) => f.endsWith(".png"));
      let before = 0, after = 0, i = 0;
      const job = async () => {
        while (i < list.length) {
          const f = list[i++], buf = readFileSync(f), to = f.slice(0, -4) + ".webp";
          if (existsSync(to)) throw new Error(`Trùng tên khi đổi sang WebP: ${to}`);
          const hit = join(CACHE, createHash("md5").update(buf).update(JSON.stringify(OPT) + "v2").digest("hex") + ".webp");
          if (!existsSync(hit)) writeFileSync(hit, await best(sharp, buf));
          copyFileSync(hit, to); rmSync(f);
          before += buf.length; after += statSync(to).size;
        }
      };
      await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, job));
      // Tên tranh trong mã, CSS và các bảng JSON của art; biểu tượng app (icons/) vẫn là PNG
      for (const f of [...walk(join(out, "assets")), ...walk(art)]) {
        if (!/\.(js|css|json)$/.test(f)) continue;
        const s = readFileSync(f, "utf8"), t = s.replace(/(icons\/[\w-]*)?\.png\b/g, (m, icon) => (icon ? m : ".webp"));
        if (t !== s) writeFileSync(f, t);
      }
      console.log(`Tranh sang WebP: ${list.length} tệp, ${(before / 1e6).toFixed(1)} MB còn ${(after / 1e6).toFixed(1)} MB`);
    },
  };
}
