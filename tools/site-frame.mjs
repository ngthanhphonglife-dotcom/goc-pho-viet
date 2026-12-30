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
const LANGS = { vi: "Tiếng Việt", en: "English", ja: "日本語", ko: "한국어", fr: "Français", de: "Deutsch" };
const langs = `<div class="langs"><button class="langbtn" type="button" aria-expanded="false" aria-label="Ngôn ngữ / Language"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3.6 9h16.8M3.6 15h16.8M12 3c2.6 2.6 3.8 5.7 3.8 9S14.6 18.4 12 21c-2.6-2.6-3.8-5.7-3.8-9S9.400 5.600 12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><span class="langnow"></span></button><div class="langlist">${Object.entries(LANGS).map(([l, n]) => `<button class="lang" type="button" data-l="${l}" lang="${l}">${n}</button>`).join("")}</div></div>`;
// Chọn ngôn ngữ (chạy ngay ở đầu trang): vi và en có sẵn trong trang; ja, ko, fr, de hiện phần tiếng Anh rồi thay chữ theo dich-<mã>.js
const script = (T) => `<script>
(function(){${T}
var N=${JSON.stringify(LANGS)},H=document.documentElement,V="VER",cur="vi";
function show(l){cur=l;H.setAttribute("data-lang",l==="vi"?"vi":"en");H.lang=l;}
function done(){if(window.gpvDich)window.gpvDich(cur);H.classList.remove("cho");
var t=T[cur]||T.en,D=window.GPV_T;if(cur!=="vi"&&cur!=="en"&&D)t=T.en.split(/( — | - )/).map(function(x){return D[x]||x}).join("");document.title=t;
var f=document.querySelectorAll(".lang");for(var i=0;i<f.length;i++)f[i].setAttribute("aria-pressed",f[i].getAttribute("data-l")===cur?"true":"false");
var n=document.querySelector(".langnow");if(n)n.textContent=N[cur];}
function set(l,save){if(save){try{localStorage.setItem("gpv.lang",l)}catch(e){}}show(l);
if(l==="vi"||l==="en"){done();return}
H.classList.add("cho");setTimeout(function(){H.classList.remove("cho")},1500);
var s=document.createElement("script");s.src="./dich-"+l+".js?v="+V;s.onload=function(){if(cur===l)done()};s.onerror=done;document.head.appendChild(s);}
var l="";try{l=(location.search.match(/[?&]lang=(\\w\\w)/)||[])[1]||localStorage.getItem("gpv.lang")||(navigator.language||"vi").slice(0,2).toLowerCase()}catch(e){}
if(!N[l])l="en";
show(l);if(l!=="vi"&&l!=="en")H.classList.add("cho");
document.addEventListener("DOMContentLoaded",function(){set(l,false)});
function jump(id){var el=document.getElementById(id);if(!el||el.offsetParent===null)el=document.getElementById(id+"-en")||document.getElementById(id.replace(/-en$/,""))||el;if(el&&el.offsetParent!==null)el.scrollIntoView();}
document.addEventListener("DOMContentLoaded",function(){if(location.hash)jump(decodeURIComponent(location.hash.slice(1)))});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".lang");if(b){set(b.getAttribute("data-l"),true);return}
var a=e.target.closest&&e.target.closest("a[href*='#']");if(!a)return;var u;try{u=new URL(a.href,location.href)}catch(x){return}
if(u.hash&&u.origin===location.origin&&u.pathname.replace(/\\/index\\.html$/,"/")===location.pathname.replace(/\\/index\\.html$/,"/")){e.preventDefault();jump(decodeURIComponent(u.hash.slice(1)));try{history.pushState(null,"",u.hash)}catch(x){}}});
})();
</script>`;
const nav = (me) => `<nav class="nav" aria-label="Menu"><div class="wrap">
  <a class="brand" href="./index.html"><img src="./icons/icon-192.png" alt="" width="38" height="38"><span>Góc Phố Việt</span></a>
  <button class="navbtn" type="button" aria-expanded="false" aria-controls="navlinks" aria-label="Menu"><i></i></button>
  <div class="links" id="navlinks">${Object.keys(PAGES).filter((f) => !MORE.includes(f)).map((f) => link(f, f === me)).join("")}<div class="more"><button class="morebtn" type="button" aria-expanded="false">${t("Khác", "More")}</button><div class="morelist">${MORE.map((f) => link(f, f === me)).join("")}</div></div></div>
  ${langs}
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
const ver = createHash("sha1").update(read("site.css") + read("theme.js") + ["ja", "ko", "fr", "de"].map((l) => read(`dich-${l}.js`)).join("")).digest("hex").slice(0, 8);
// bản mới nhất đã phát hành, lấy từ nhật ký (thẻ đầu tiên không có lớp "soon")
const log = read("cap-nhat.html");
const newest = (word) => { const m = log.match(new RegExp(`<div class="ver panel"><span class="v">${word} ([\\d.]+)</span><p class="intro">(.*?)</p>(.*?)</div>`, "s")); return m && { so: m[1], intro: m[2], li: [...m[3].matchAll(/<li>(.*?)<\/li>/gs)].slice(0, 3).map((x) => `<li>${x[1]}</li>`).join("") }; };
const V = newest("Bản"), E = newest("Version");
if (!V || !E) { console.error("cap-nhat.html: không thấy bản đã phát hành"); process.exit(1); }
const moi = `<!--ban-moi--><div><h2>${t(`Mới trong bản ${V.so}`, `New in version ${E.so}`)}</h2><p class="lead">${t(V.intro, E.intro)}</p><p><a class="tlink" href="./cap-nhat.html">${t("Xem nhật ký cập nhật", "See all updates")}</a></p></div><div><ul class="newest vi">${V.li}</ul><ul class="newest en">${E.li}</ul></div><!--/ban-moi-->`;
let n = 0;
for (const f of ["index.html", ...Object.keys(PAGES)]) {
  const s = read(f);
  const T = s.match(/var T=\{[^;]*\};/)[0];
  const o = s.replace(/<script>\n\(function\(\)\{var T=[\s\S]*?<\/script>/, () => script(T).replace("VER", ver)).replace(/<nav class="nav"[\s\S]*?<\/nav>/, () => nav(f)).replace(/<footer>[\s\S]*?<\/footer>/, () => foot).replace(/(site\.css|theme\.js)\?v=[\w]+/g, `$1?v=${ver}`).replace(/<!--ban-moi-->[\s\S]*?<!--\/ban-moi-->/, () => moi);
  if (o !== s) { writeFileSync(new URL(f, D), o); n++; }
}
console.log(`Khung trang: ${n} trang đã đổi (v=${ver}, bản mới nhất ${V.so}).`);
