// Chuyển trang web, README và What's New sang một bản App Store vừa được duyệt.
//   node tools/ra-mat.mjs 1.15 0.101.105        chạy sau khi Apple duyệt và bản đã lên App Store
// Sau đó: npm run check:docs, npm run sync:site, commit cả hai kho, cập nhật claude/app-release-status.md trong Project.
import { readFileSync, writeFileSync } from "node:fs";
const [ban, web] = process.argv.slice(2);
if (!/^\d+\.\d+$/.test(ban ?? "") || !/^\d+\.\d+\.\d+$/.test(web ?? "")) { console.error("Dùng: node tools/ra-mat.mjs <bản App Store> <bản web>"); process.exit(1); }
const sua = (p, ...r) => { let s = readFileSync(p, "utf8"); for (const [a, b] of r) { if (!(a instanceof RegExp ? s.search(a) >= 0 : s.includes(a))) { console.error(`${p}: không thấy ${a}`); process.exit(1); } s = s.replace(a, b); } return () => { writeFileSync(p, s); console.log("Đã sửa", p); }; };
const ngay = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
const viec = [
  sua("README.md", [/đang phát hành: [\d.]+, tương ứng web [\d.]+/, `đang phát hành: ${ban}, tương ứng web ${web}`]),
  sua("web-only/cap-nhat.html",
    [new RegExp(`<div class="ver panel soon"><span class="v">Bản ${ban}</span>`), `<div class="ver panel"><span class="v">Bản ${ban}</span>`],
    [new RegExp(`<div class="ver panel soon"><span class="v">Version ${ban}</span>`), `<div class="ver panel"><span class="v">Version ${ban}</span>`],
    [new RegExp(`(?<=>Bản ${ban}</span><p class="intro">[^<]*</p>)<p class="note">[^<]*</p>`), `<p class="note">Có trên App Store từ ${ngay}. Ai đã mua game thì cập nhật, không phải trả thêm.</p>`],
    [new RegExp(`(?<=>Version ${ban}</span><p class="intro">[^<]*</p>)<p class="note">[^<]*</p>`), `<p class="note">On the App Store since ${ngay}. If you already own the game, the update costs nothing extra.</p>`]),
];
{ const p = "web-only/tinh-nang.html", s = readFileSync(p, "utf8"), t = s.replace(/ \(Bản [\d.]+, đang chờ Apple duyệt\.\)| \(Version [\d.]+, waiting for Apple review\.\)/g, ""); if (t !== s) viec.push(() => { writeFileSync(p, t); console.log("Đã sửa", p); }); }   // có thì bỏ, không có thì thôi
const w = JSON.parse(readFileSync("docs/store/whats-new.json", "utf8")); if (!w[ban]) { console.error(`whats-new.json chưa có khoá ${ban}`); process.exit(1); }
viec.forEach((f) => f());
