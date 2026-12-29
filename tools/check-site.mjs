// Dò chữ bị hình hay khung khác che trên 8 trang giới thiệu, 16 cỡ màn hình, sáu ngôn ngữ (LANGS=ja-JP,ko-KR để thử vài thứ tiếng). Chạy sau khi sửa site.css:
//   npm run sync:site && node tools/check-site.mjs      (xem bản trong ../goc-pho-viet-site; phải ra "0 chỗ chồng")
import { spawn } from "node:child_process";
import { chromium } from "playwright";
const sv = spawn("python3", ["-m", "http.server", "8098", "-d", process.argv[2] ?? "../goc-pho-viet-site"], { stdio: "ignore" }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}); let bad = 0, n = 0;
for (const loc of (process.env.LANGS ?? "vi-VN,en-US,ja-JP,ko-KR,fr-FR,de-DE").split(",")) for (const [w, h] of [[320, 568], [360, 740], [375, 667], [390, 844], [440, 956], [600, 900], [768, 1024], [844, 390], [898, 700], [900, 700], [1024, 768], [1180, 820], [1366, 768], [1440, 900], [1920, 960], [2560, 1300]])
  { const c = await b.newContext({ viewport: { width: w, height: h }, locale: loc }), p = await c.newPage();
  for (const f of ["index", "tinh-nang", "hinh-anh", "huong-dan", "cap-nhat", "support", "ung-ho", "privacy"]) { await p.goto("http://127.0.0.1:8098/" + f + ".html"); await p.waitForFunction(() => !document.documentElement.classList.contains("cho")); n++;
    // chữ có bị hình, khung, nút khác nằm chồng lên không (so khung chữ thật với mọi hình và với chữ khác)
    const r = await p.evaluate(() => { const T = [], w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const x = w.currentNode, e = x.parentElement; if (!x.textContent.trim() || !e.offsetParent || e.closest(".nav,.fx,.totop,.lb,.sr,script,main.guide > section:first-child")) continue; const g = document.createRange(); g.selectNodeContents(x); for (const q of g.getClientRects()) if (q.width > 2) T.push([x.textContent.trim().slice(0, 40), q, e]); }
      const M = [...document.querySelectorAll(".phone,.scene,.shot,main img:not(.ci):not(.hi),.hero img")].filter((e) => e.offsetParent).map((e) => [e.className || e.tagName, e.getBoundingClientRect(), e]), o = [];
      const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
      for (const [t, q, e] of T) for (const [m, k, y] of M) if (!y.contains(e) && hit(q, k)) o.push(t + " <> " + m);
      // đầu trang: tên, chọn ngôn ngữ, nút tải, nút menu không được đè nhau hay tràn ra ngoài
      const N = [".brand", ".links", ".langbtn", ".get", ".navbtn"].map((q) => document.querySelector(".nav " + q)).filter((e) => e && e.offsetParent && getComputedStyle(e).position !== "absolute").map((e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), k = e.getBoundingClientRect(); return [e.className, Math.min(r.left, k.left), Math.max(r.right, k.right)]; }).sort((a, b) => a[1] - b[1]);
      N.forEach((x, i) => { if (N[i + 1] && x[2] > N[i + 1][1] + 2) o.push("đầu trang: " + x[0] + " <> " + N[i + 1][0]); if (x[2] > innerWidth + 1) o.push("đầu trang tràn: " + x[0]); });
      return [...new Set(o)].slice(0, 4); });
    if (r.length) { bad++; console.log(loc, w, f, JSON.stringify(r)); } }
  await c.close(); }
console.log(n, "lượt trang,", bad, "chỗ chồng"); await b.close(); sv.kill(); process.exit(bad ? 1 : 0);
