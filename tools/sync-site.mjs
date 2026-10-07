// Đồng bộ privacy.html và support.html sang kho Public goc-pho-viet-site (địa chỉ App Store đang khai).
// Chạy:  npm run sync:site [-- /đường/dẫn/goc-pho-viet-site]   (mặc định ../goc-pho-viet-site)
// Chỉ ghi file khi nội dung khác; commit và đẩy do người chạy làm (xem CLAUDE.md).
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const dir = process.argv[2] ?? "../goc-pho-viet-site";
if (!existsSync(join(dir, ".git"))) { console.error(`Không thấy kho site ở ${dir}`); process.exit(1); }
const out = {
  "privacy.html": (s) => s,
  // Kho site không có bản web để chơi nên bỏ liên kết "Chơi bản web".
  "support.html": (s) => s.replace('<a href="./">Chơi bản web</a> · ', ""),
};
let changed = 0;
for (const [f, fn] of Object.entries(out)) {
  const next = fn(readFileSync(join("public", f), "utf8"));
  const p = join(dir, f);
  if (!existsSync(p) || readFileSync(p, "utf8") !== next) { writeFileSync(p, next); console.log("Đã cập nhật", p); changed++; }
}
console.log(changed ? `${changed} file đã đổi: vào ${dir}, git commit và git push.` : "Hai bản đã khớp, không cần làm gì.");
