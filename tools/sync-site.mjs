// Đồng bộ toàn bộ trang web giới thiệu sang kho Public goc-pho-viet-site (GitHub Pages:
// https://ngthanhphonglife-dotcom.github.io/goc-pho-viet-site/). Từ 07/12/2026 đây là nơi trang web chạy chính
// (Netlify hết credit miễn phí, chỉ còn là bản dự phòng).
// Chạy:  npm run sync:site [-- /đường/dẫn/goc-pho-viet-site]   (mặc định ../goc-pho-viet-site)
// Chép web-only/* + public/icons + public/fonts; xoá tệp cũ không còn trong web-only. Commit và đẩy do người chạy làm (xem CLAUDE.md).
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
const dir = process.argv[2] ?? "../goc-pho-viet-site";
if (!existsSync(join(dir, ".git"))) { console.error(`Không thấy kho site ở ${dir}`); process.exit(1); }
const want = new Map();
for (const f of readdirSync("web-only")) want.set(f, join("web-only", f));
for (const sub of ["icons", "fonts"]) for (const f of readdirSync(join("public", sub))) want.set(`${sub}/${f}`, join("public", sub, f));
want.set(".nojekyll", null);
let changed = 0;
for (const [rel, src] of want) {
  const p = join(dir, rel), next = src ? readFileSync(src) : Buffer.alloc(0);
  mkdirSync(join(p, ".."), { recursive: true });
  if (!existsSync(p) || !readFileSync(p).equals(next)) { writeFileSync(p, next); changed++; }
}
// gỡ tệp không còn dùng (giữ .git, README)
const walk = (d, pre = "") => readdirSync(d).flatMap((f) => { const full = join(d, f), rel = pre + f; if (f === ".git" || f === "README.md") return []; return statSync(full).isDirectory() ? walk(full, rel + "/") : [rel]; });
for (const rel of walk(dir)) if (!want.has(rel)) { rmSync(join(dir, rel)); console.log("Đã xoá", rel); changed++; }
console.log(changed ? `${changed} tệp đã đổi: vào ${dir}, git commit và git push.` : "Đã khớp, không cần làm gì.");
