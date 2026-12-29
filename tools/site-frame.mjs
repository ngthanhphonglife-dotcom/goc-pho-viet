// Khung chung của trang web giới thiệu: menu, chân trang, chuỗi ?v= và mục "bản mới nhất" ở trang chủ.
// Sửa menu hay chân trang thì sửa ở ĐÂY rồi chạy:  node tools/site-frame.mjs
// `npm run sync:site` tự chạy tệp này trước khi chép (sau tools/wrap-privacy.mjs nếu chính sách đổi).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const D = new URL("../web-only/", import.meta.url), read = (f) => readFileSync(new URL(f, D), "utf8");
const STORE = "https://apps.apple.com/us/app/g%C3%B3c-ph%E1%BB%91-vi%E1%BB%87t/id6819031562", MAIL = "ngthanhphong.life@gmail.com";
const t = (vi, en) => `<span class="vi">${vi}</span><span class="en">${en}</span>`;
const PAGES = { "tinh-nang.html": ["Tính năng", "Features"], "hinh-anh.html": ["Hình ảnh", "Screenshots"], "huong-dan.html": ["Hướng dẫn chơi", "How to play"], "cap-nhat.html": ["Cập nhật", "Updates"], "support.html": ["Góp ý &amp; hỗ trợ", "Feedback"], "ung-ho.html": ["Ủng hộ tác giả", "Donate"], "privacy.html": ["Quyền riêng tư", "Privacy"] };
const MORE = ["ung-ho.html", "privacy.html"];
const link = (f, on) => `<a class="${on ? 'l on" aria-current="page' : "l"}" href="./${f}">${t(...PAGES[f])}</a>`;
const nav = (me) => `<nav class="nav" aria-label="Menu"><div class="wrap">
  <a class="brand" href="./index.html"><img src="./icons/icon-192.png" alt="" width="38" height="38"><span>Góc Phố Việt</span></a>
  <button class="navbtn" type="button" aria-expanded="false" aria-controls="navlinks" aria-label="Menu"><i></i></button>
  <div class="links" id="navlinks">${Object.keys(PAGES).filter((f) => !MORE.includes(f)).map((f) => link(f, f === me)).join("")}<div class="more"><button class="morebtn" type="button" aria-expanded="false">${t("Khác", "More")}</button><div class="morelist">${MORE.map((f) => link(f, f === me)).join("")}</div></div></div>
  <span class="langs"><button class="flag flag-vi" type="button" data-l="vi" aria-label="Tiếng Việt" title="Tiếng Việt"></button><button class="flag flag-en" type="button" data-l="en" aria-label="English" title="English"></button></span>
  <a class="get" href="${STORE}">${t("Tải game", "Get the game")}</a>
</div></nav>`;
const li = (f) => `<li><a href="./${f}">${t(...PAGES[f])}</a></li>`;
const foot = `<footer><div class="wrap">
  <div class="fbrand"><b>Góc Phố Việt</b><p>${t("Trò chơi trả phí, mua một lần trên App Store. Không quảng cáo, chơi ngoại tuyến.", "A paid game, bought once on the App Store. No ads, plays offline.")}</p></div>
  <div><h2>${t("Trò chơi", "The game")}</h2><ul>${["tinh-nang.html", "hinh-anh.html", "huong-dan.html", "cap-nhat.html"].map(li).join("")}</ul></div>
  <div><h2>${t("Hỗ trợ", "Help")}</h2><ul>${["support.html", "ung-ho.html", "privacy.html"].map(li).join("")}</ul></div>
  <div><h2>${t("Liên hệ", "Contact")}</h2><ul><li><a href="mailto:${MAIL}">Email</a></li><li><a href="${STORE}">App Store</a></li></ul></div>
  <p class="small vi">Góc Phố Việt là trò chơi hư cấu. Nhân vật, địa danh, cơ quan, ứng dụng và mức phạt trong game đều là tên tưởng tượng, đã giản lược. © 2026 Nguyễn Thanh Phong.</p>
  <p class="small en">Góc Phố Việt is a work of fiction. Characters, places, agencies, apps and fines in the game are imaginary and simplified. © 2026 Nguyen Thanh Phong.</p>
</div></footer>`;
const ver = createHash("sha1").update(read("site.css") + read("theme.js")).digest("hex").slice(0, 8);
// bản mới nhất đã phát hành, lấy từ nhật ký (thẻ đầu tiên không có lớp "soon")
const log = read("cap-nhat.html");
const newest = (word) => { const m = log.match(new RegExp(`<div class="ver panel"><span class="v">${word} ([\\d.]+)</span><p class="intro">(.*?)</p>(.*?)</div>`, "s")); return m && { so: m[1], intro: m[2], li: [...m[3].matchAll(/<li>(.*?)<\/li>/gs)].slice(0, 3).map((x) => `<li>${x[1]}</li>`).join("") }; };
const V = newest("Bản"), E = newest("Version");
if (!V || !E) { console.error("cap-nhat.html: không thấy bản đã phát hành"); process.exit(1); }
const moi = `<!--ban-moi--><div><h2>${t(`Mới trong bản ${V.so}`, `New in version ${E.so}`)}</h2><p class="lead">${t(V.intro, E.intro)}</p><p><a class="tlink" href="./cap-nhat.html">${t("Xem nhật ký cập nhật", "See all updates")}</a></p></div><div><ul class="newest vi">${V.li}</ul><ul class="newest en">${E.li}</ul></div><!--/ban-moi-->`;
let n = 0;
for (const f of ["index.html", ...Object.keys(PAGES)]) {
  const s = read(f);
  const o = s.replace(/<nav class="nav"[\s\S]*?<\/nav>/, () => nav(f)).replace(/<footer>[\s\S]*?<\/footer>/, () => foot).replace(/(site\.css|theme\.js)\?v=[\w]+/g, `$1?v=${ver}`).replace(/<!--ban-moi-->[\s\S]*?<!--\/ban-moi-->/, () => moi);
  if (o !== s) { writeFileSync(new URL(f, D), o); n++; }
}
console.log(`Khung trang: ${n} trang đã đổi (v=${ver}, bản mới nhất ${V.so}).`);
