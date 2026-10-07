// Kiểm tra cuối phase: README và chính sách quyền riêng tư còn khớp với mã nguồn không.
// Chạy:  npm run check:docs      (không sửa file nào; thoát mã 1 nếu có điểm cần xử lý)
// Quy trình đầy đủ: xem CLAUDE.md, mục "Khi hoàn thành một phase".
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const read = (p) => readFileSync(p, "utf8");
const problems = [];
const warns = [];

// --- 1. README khớp số phiên bản web và phase mới nhất ---
const version = /VERSION\s*=\s*"([^"]+)"/.exec(read("src/version.ts"))?.[1];
const readme = read("README.md");
const readmeVersion = /Phiên bản web hiện tại: (\d+\.\d+\.\d+)/.exec(readme)?.[1];
if (!version) problems.push("Không đọc được VERSION trong src/version.ts");
else if (readmeVersion !== version) problems.push(`README ghi phiên bản web ${readmeVersion ?? "(không thấy)"}, mã nguồn là ${version}. Sửa dòng "Phiên bản web hiện tại" và tiêu đề "Game có gì (đến bản web ...)".`);
if (version && !readme.includes(`đến bản web ${version}`)) problems.push(`Tiêu đề mục "Game có gì" trong README chưa ghi "đến bản web ${version}".`);

const phases = existsSync("docs/phases")
  ? readdirSync("docs/phases").map((f) => /^PHASE_(\d+)_REPORT\.md$/.exec(f)?.[1]).filter(Boolean).map(Number)
  : [];
const latestPhase = phases.length ? Math.max(...phases) : null;
if (latestPhase !== null) {
  const mentioned = [...readme.matchAll(/phase (\d+)/gi)].map((m) => Number(m[1]));
  if (!mentioned.some((n) => n >= latestPhase)) problems.push(`README chưa nhắc tới phase ${latestPhase} (mục Lộ trình).`);
}
if (!/đang phát hành: \d+\.\d+/.test(readme)) warns.push('README nên có "(đang phát hành: X.Y)" cho bản App Store; cập nhật theo App Store Connect.');

// --- 2. Quét thay đổi có thể ảnh hưởng quyền riêng tư ---
const SRC_DIRS = ["src", "public"];
const files = [];
const walk = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) { if (!["art", "fonts", "icons", "voice"].includes(e.name)) walk(p); }
    else if (/\.(ts|js|mjs|html)$/.test(e.name) && !p.endsWith("privacy.html") && !p.endsWith("thu-am.html")) files.push(p);
  }
};
SRC_DIRS.forEach((d) => existsSync(d) && walk(d));

const RULES = [
  [/\b(gtag|ga\(|analytics|firebase|sentry|mixpanel|amplitude|adsbygoogle|admob|appsflyer|facebook-sdk|segment)\b/i, "công cụ phân tích / quảng cáo / theo dõi"],
  [/\b(getUserMedia|geolocation|Notification\.requestPermission|navigator\.(contacts|bluetooth)|ContactsManager|mediaDevices)\b/, "quyền truy cập thiết bị (mic, camera, vị trí, thông báo, danh bạ)"],
  [/\b(StoreKit|PaymentRequest|purchase\(|inAppPurchase|Stripe)\b/i, "thanh toán / mua trong ứng dụng"],
  [/\b(sendBeacon|XMLHttpRequest|WebSocket|EventSource)\b/, "gửi dữ liệu ra mạng"],
  [/\bfetch\(\s*["'`]https?:\/\//, "gọi mạng tới địa chỉ ngoài"],
  [/\bdocument\.cookie\b/, "cookie"],
  [/\b(signIn|signUp|login|OAuth|createAccount)\b/i, "tài khoản / đăng nhập"],
];
const ALLOW_URL = /(ngthanhphonglife-dotcom\.github\.io|apps\.apple\.com|www\.w3\.org|github\.com\/ngthanhphonglife-dotcom|fonts\.|schemas\.|svg)/;
for (const f of files) {
  const lines = read(f).split("\n");
  lines.forEach((line, i) => {
    if (line.trim().startsWith("//") || line.trim().startsWith("*")) return;
    for (const [re, label] of RULES) if (re.test(line)) problems.push(`${f}:${i + 1} có dấu hiệu "${label}": ${line.trim().slice(0, 110)}`);
    const urls = line.match(/https?:\/\/[^\s"'`)]+/g) || [];
    for (const u of urls) if (!ALLOW_URL.test(u) && /\bfetch|src\s*=|href\s*=|import\(/.test(line)) problems.push(`${f}:${i + 1} trỏ tới địa chỉ ngoài ${u}`);
  });
}

// --- 3. Thư viện chạy trong game chỉ gồm những gì đã khai báo ---
const pkg = JSON.parse(read("package.json"));
const deps = Object.keys(pkg.dependencies ?? {});
const KNOWN_DEPS = ["pixi.js"];
for (const d of deps) if (!KNOWN_DEPS.includes(d)) problems.push(`package.json có thư viện mới trong "dependencies": ${d}. Kiểm tra giấy phép, dữ liệu nó thu thập, rồi ghi vào README (Giấy phép và ghi công) và thêm vào KNOWN_DEPS trong tools/check-docs.mjs.`);

// --- 4. Chính sách quyền riêng tư còn đủ hai ngôn ngữ và có ngày cập nhật ---
const privacy = read("public/privacy.html");
const vi = /Cập nhật lần cuối: (\d{2}\/\d{2}\/\d{4})/.exec(privacy)?.[1];
const en = /Last updated: ([A-Za-z]+ \d{1,2}, \d{4})/.exec(privacy)?.[1];
if (!vi || !en) problems.push('public/privacy.html thiếu dòng "Cập nhật lần cuối" (tiếng Việt) hoặc "Last updated" (tiếng Anh).');
if (!/ngthanhphong\.life@gmail\.com/.test(privacy)) problems.push("public/privacy.html thiếu email liên hệ.");
if (vi) warns.push(`Chính sách riêng tư cập nhật lần cuối ${vi}. Nếu phase này đổi cách xử lý dữ liệu thì sửa nội dung và đổi ngày (cả hai ngôn ngữ).`);

if (vi) warns.push('Kho goc-pho-viet-site (địa chỉ App Store đang dùng) có bản privacy.html và support.html riêng: sau khi sửa chạy `npm run sync:site` rồi đẩy kho đó.');
console.log(`Phiên bản web ${version}; phase mới nhất có báo cáo: ${latestPhase ?? "?"}; ${files.length} file mã đã quét.`);
for (const w of warns) console.log("  Lưu ý:", w);
if (problems.length) {
  console.log(`\n${problems.length} điểm cần xử lý:`);
  for (const p of problems) console.log("  -", p);
  console.log("\nCách xử lý: xem CLAUDE.md, mục \"Khi hoàn thành một phase\".");
  process.exit(1);
}
console.log("OK: README khớp phiên bản; không thấy thay đổi nào cần cập nhật chính sách quyền riêng tư.");
