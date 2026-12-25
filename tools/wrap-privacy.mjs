// Tạo web-only/privacy.html (cùng menu, phong cách với các trang web giới thiệu) từ public/privacy.html.
// Chạy sau khi sửa public/privacy.html:  node tools/wrap-privacy.mjs   (rồi commit cả hai file).
// Bản trong public/ vẫn là bản gốc: dùng cho kho dự phòng goc-pho-viet-site và bản iOS.
import { readFileSync, writeFileSync } from "node:fs";
const src = readFileSync("public/privacy.html", "utf8");
const sup = readFileSync("web-only/support.html", "utf8");
const nav = sup.match(/<nav class="nav">[\s\S]*?<\/nav>/)[0].replace('class="l on" aria-current="page" href="./support.html"', 'class="l" href="./support.html"').replace('<a class="l" href="./privacy.html">', '<a class="l on" aria-current="page" href="./privacy.html">');
const lang = sup.match(/<script>\n\(function\(\)\{var T=[\s\S]*?<\/script>/)[0].replace(/var T=\{vi:.*?,en:.*?\};/, 'var T={vi:"Chính sách quyền riêng tư - Góc Phố Việt",en:"Privacy Policy - Góc Phố Việt"};');
const foot = sup.match(/<footer>[\s\S]*?<\/footer>/)[0];
const body = src.slice(src.indexOf("<body>") + 6, src.indexOf("</body>"));
const [vi, en] = body.split("<hr>");
const strip = (h) => h.replace(/<h1>[\s\S]*?<\/h1>/, "").trim();
const updated = (h) => (h.match(/<p>(Cập nhật lần cuối[^<]*|Last updated[^<]*)<\/p>/) || [, ""])[1];
const wrap = (h) => strip(h).replace(/<p>(Cập nhật lần cuối[^<]*|Last updated[^<]*)<\/p>/, "").replace(/<h2>/g, "<h3>").replace(/<\/h2>/g, "</h3>");
const out = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Chính sách quyền riêng tư - Góc Phố Việt</title>
<meta name="description" content="Góc Phố Việt không thu thập dữ liệu cá nhân. Chính sách quyền riêng tư / Privacy policy.">
<meta property="og:description" content="Chính sách quyền riêng tư của Góc Phố Việt: game không thu thập dữ liệu cá nhân.">
<meta property="og:image" content="https://ngthanhphonglife-dotcom.github.io/goc-pho-viet-site/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://ngthanhphonglife-dotcom.github.io/goc-pho-viet-site/privacy.html">
<meta name="theme-color" content="#4b2e2e">
<link rel="icon" href="./icons/icon-192.png">
<link rel="preload" href="./fonts/BeVietnamPro-Medium.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="./fonts/BeVietnamPro-Bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="./site.css?v=20261222a">
<script src="./theme.js?v=20261222a" defer></script>
${lang}
</head>
<body>
${nav}
<header class="hero">
  
  <div class="wrap">
    <div class="signboard"><h1><span class="vi">Chính sách quyền riêng tư</span><span class="en">Privacy Policy</span></h1></div>
    <p class="tag"><span class="vi">Game không thu thập dữ liệu cá nhân của bạn.</span><span class="en">The game does not collect your personal data.</span></p>
  </div>
  
</header>
<main class="wrap pp">
<div class="vi">
<p class="when">${updated(vi)}</p>
<div class="panel">
${wrap(vi)}
</div>
</div>
<div class="en">
<p class="when">${updated(en)}</p>
${strip(en).replace(/<p>(Last updated[^<]*)<\/p>/, "").replace('<div class="note">', '<div class="panel">')}
</div>
<p class="cta"><a class="btn alt" href="./index.html"><span class="vi">← Về trang chủ</span><span class="en">← Back to home</span></a></p>
</main>
${foot}
</body>
</html>
`;
writeFileSync("web-only/privacy.html", out);
console.log("Đã tạo web-only/privacy.html");
