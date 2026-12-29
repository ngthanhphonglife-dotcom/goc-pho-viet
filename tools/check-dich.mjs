// Kiểm tra bản dịch trang web: mở 8 trang bằng Nhật, Hàn, Pháp, Đức, liệt kê câu tiếng Anh chưa có trong web-only/dich-<mã>.js
// (các bản cập nhật cũ trong nhật ký được để tiếng Anh).   node tools/check-dich.mjs [thư mục, mặc định web-only]
import { spawn } from "node:child_process";
import { chromium } from "playwright";
const sv = spawn("python3", ["-m", "http.server", "8097", "-d", process.argv[2] ?? "web-only"], { stdio: "ignore" }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}); const miss = new Map();
for (const l of ["ja", "ko", "fr", "de"]) for (const f of ["index", "tinh-nang", "hinh-anh", "huong-dan", "cap-nhat", "support", "ung-ho", "privacy"]) {
  const p = await b.newPage(); p.on("pageerror", (e) => miss.set("LỖI MÃ: " + e.message, [l + ":" + f])); await p.addInitScript(() => { window.GPV_MISS = []; });
  await p.goto(`http://127.0.0.1:8097/${f}.html?lang=${l}`); await p.waitForFunction(() => window.GPV_T && window.gpvDich && !document.documentElement.classList.contains("cho"));
  const old = await p.evaluate(() => [...document.querySelectorAll(".older .ver")].map((e) => e.innerHTML.replace(/<[^>]+>/g, "")).join(" ").replace(/\s+/g, " "));
  for (const k of await p.evaluate(() => window.GPV_MISS)) if (!old.includes(k.replace(/\{\d+\}/g, "").trim())) miss.set(k, [...(miss.get(k) ?? []), l + ":" + f]);
  await p.close();
}
for (const [k, w] of miss) console.log("-", k, "|", w.join(" ")); console.log(miss.size ? `${miss.size} câu chưa dịch` : "Trang web: đủ bản dịch Nhật, Hàn, Pháp, Đức."); await b.close(); sv.kill(); process.exit(miss.size ? 1 : 0);
