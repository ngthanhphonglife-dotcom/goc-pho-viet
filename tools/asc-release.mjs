#!/usr/bin/env node
/**
 * Việc tự động với App Store Connect API (không cần thư viện ngoài, Node 20+).
 *   node tools/asc-release.mjs resolve            → in ra số phiên bản nên dùng cho bản build tiếp theo
 *   node tools/asc-release.mjs attach [version] [build]
 *        → chờ build xử lý xong, gắn vào phiên bản đang "Prepare for Submission", điền "What's new",
 *          mô tả / văn bản quảng bá / từ khoá (docs/store/listing.json) và thay ảnh màn hình (docs/store/iphone, docs/store/ipad)
 * KHÔNG BAO GIỜ gửi duyệt: Add for Review luôn do chủ app bấm tay.
 *
 * Biến môi trường: ASC_KEY_ID, ASC_ISSUER_ID, ASC_P8 (nội dung .p8) hoặc ASC_P8_PATH,
 * ASC_BUNDLE_ID (mặc định vn.gocphoviet.game), ASC_API_BASE (chỉ để kiểm thử), ASC_WAIT_MIN (mặc định 45).
 */
import { createPrivateKey, sign } from "node:crypto";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const BASE = process.env.ASC_API_BASE || "https://api.appstoreconnect.apple.com";
const BUNDLE = process.env.ASC_BUNDLE_ID || "vn.gocphoviet.game";
const WAIT_MIN = Number(process.env.ASC_WAIT_MIN || 45);
const EDITABLE_OTHER = ["DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY"];
const OPEN_TRAIN = ["WAITING_FOR_REVIEW", "IN_REVIEW", "PENDING_DEVELOPER_RELEASE", "PENDING_APPLE_RELEASE",
  "PROCESSING_FOR_APP_STORE", "PROCESSING_FOR_DISTRIBUTION", "READY_FOR_REVIEW", "ACCEPTED"];

const b64 = (b) => Buffer.from(b).toString("base64url");
function token() {
  const kid = process.env.ASC_KEY_ID, iss = process.env.ASC_ISSUER_ID;
  let pem = process.env.ASC_P8 || (process.env.ASC_P8_PATH && existsSync(process.env.ASC_P8_PATH) ? readFileSync(process.env.ASC_P8_PATH, "utf8") : "");
  if (!kid || !iss || !pem) throw new Error("Thiếu ASC_KEY_ID / ASC_ISSUER_ID / ASC_P8");
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: "ES256", kid, typ: "JWT" }));
  const body = b64(JSON.stringify({ iss, iat: now, exp: now + 15 * 60, aud: "appstoreconnect-v1" }));
  const sig = sign("sha256", Buffer.from(`${head}.${body}`), { key: createPrivateKey(pem), dsaEncoding: "ieee-p1363" });
  return `${head}.${body}.${b64(sig)}`;
}

async function api(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = {};
  try { json = text ? JSON.parse(text) : {}; } catch { /* không phải JSON */ }
  if (!res.ok) {
    const e = new Error(`${method} ${path} → ${res.status} ${(json.errors || []).map((x) => x.detail || x.title).join("; ") || text.slice(0, 200)}`);
    e.status = res.status;
    throw e;
  }
  return json;
}

const state = (a) => a.appVersionState || a.appStoreState || "";
async function getApp() {
  const r = await api("GET", `/v1/apps?filter[bundleId]=${encodeURIComponent(BUNDLE)}&limit=1`);
  if (!r.data?.length) throw new Error(`Không thấy app ${BUNDLE}`);
  return r.data[0].id;
}
async function getVersions(appId) {
  const r = await api("GET", `/v1/apps/${appId}/appStoreVersions?filter[platform]=IOS&limit=20`);
  return (r.data || []).map((v) => ({ id: v.id, version: v.attributes.versionString, state: state(v.attributes) }));
}
const cmpVer = (a, b) => a.split(".").map(Number).reduce((r, n, i) => r || n - (Number(b.split(".")[i]) || 0), 0);
function bumpMinor(v) { const p = v.split(".").map(Number); return `${p[0]}.${(p[1] || 0) + 1}`; }

/** Số phiên bản cho bản build tiếp theo. */
async function resolveVersion() {
  const appId = await getApp();
  const vs = await getVersions(appId);
  const prep = vs.filter((v) => v.state === "PREPARE_FOR_SUBMISSION");
  if (prep.length) return { version: prep.sort((a, b) => cmpVer(b.version, a.version))[0].version, why: "phiên bản đang Prepare for Submission" };
  const other = vs.filter((v) => EDITABLE_OTHER.includes(v.state));
  if (other.length) return { version: other.sort((a, b) => cmpVer(b.version, a.version))[0].version, why: "phiên bản đang bị trả lại" };
  if (!vs.length) throw new Error("Chưa có phiên bản nào trên App Store Connect");
  const latest = vs.sort((a, b) => cmpVer(b.version, a.version))[0];
  if (OPEN_TRAIN.includes(latest.state)) return { version: latest.version, why: `bản ${latest.version} đang ${latest.state}` };
  return { version: bumpMinor(latest.version), why: `bản ${latest.version} đã đóng (${latest.state}), dùng số kế tiếp cho TestFlight` };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function findBuild(appId, version, build) {
  let q = `/v1/builds?filter[app]=${appId}&filter[preReleaseVersion.version]=${encodeURIComponent(version)}&sort=-uploadedDate&limit=10`;
  if (build) q += `&filter[version]=${encodeURIComponent(build)}`;
  const r = await api("GET", q);
  return (r.data || []).map((b) => ({ id: b.id, build: b.attributes.version, st: b.attributes.processingState, expired: b.attributes.expired }));
}

function whatsNewFor(version, locale) {
  const file = process.env.WHATS_NEW_FILE || "docs/store/whats-new.json";
  if (!existsSync(file)) return null;
  const all = JSON.parse(readFileSync(file, "utf8"));
  const set = all[version] || all.default;
  if (!set) return null;
  return set[locale] || set[locale.split("-")[0]] || set.en || null;
}

// Mô tả, văn bản quảng bá, từ khoá theo docs/store/listing.json (khoá vi / en; ngôn ngữ khác dùng en).
function listingFor(locale) {
  const file = process.env.LISTING_FILE || "docs/store/listing.json";
  if (!existsSync(file)) return null;
  const all = JSON.parse(readFileSync(file, "utf8"));
  const set = all[locale] || all[locale.split("-")[0]] || all.en;
  if (!set) return null;
  const out = {};
  if (set.description) out.description = set.description.slice(0, 4000);
  if (set.promotionalText) out.promotionalText = set.promotionalText.slice(0, 170);
  if (set.keywords) {   // tối đa 100 byte: bớt từ khoá cuối nếu dài quá
    const ks = set.keywords.split(",");
    const size = (t) => (/^(ja|ko)/.test(locale) ? [...t].length : Buffer.byteLength(t));   // chữ Nhật, Hàn tính theo ký tự
    while (ks.length > 1 && size(ks.join(",")) > 100) ks.pop();
    out.keywords = ks.join(",");
  }
  return out;
}

// Tạo trang ngôn ngữ còn thiếu theo khoá "_locales" trong listing.json (tên + phụ đề ở appInfo, mô tả ở phiên bản).
async function ensureLocales(appId, versionId) {
  const file = process.env.LISTING_FILE || "docs/store/listing.json";
  if (!existsSync(file)) return;
  const all = JSON.parse(readFileSync(file, "utf8")), want = all._locales || {};
  try {
    const have = (await api("GET", `/v1/appStoreVersions/${versionId}/appStoreVersionLocalizations?limit=50`)).data || [];
    const infos = ((await api("GET", `/v1/apps/${appId}/appInfos`)).data || []).filter((i) => ["PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"].includes(i.attributes.appStoreState || i.attributes.state || ""));
    for (const [locale, key] of Object.entries(want)) try {
      const set = all[key];
      for (const info of infos) {
        const ls = (await api("GET", `/v1/appInfos/${info.id}/appInfoLocalizations?limit=50`)).data || [];
        const old = ls.find((l) => l.attributes.locale === locale);
        const attributes = { ...(set.name ? { name: set.name.slice(0, 30) } : {}), ...(set.subtitle ? { subtitle: set.subtitle.slice(0, 30) } : {}) };
        if (!old) await api("POST", "/v1/appInfoLocalizations", { data: { type: "appInfoLocalizations", attributes: { locale, ...attributes }, relationships: { appInfo: { data: { type: "appInfos", id: info.id } } } } });
        else if (Object.entries(attributes).some(([k, v]) => old.attributes[k] !== v)) await api("PATCH", `/v1/appInfoLocalizations/${old.id}`, { data: { type: "appInfoLocalizations", id: old.id, attributes } });
      }
      // Thêm tên app cho một ngôn ngữ thì Apple tự tạo luôn trang phiên bản của ngôn ngữ đó: hỏi lại trước khi tạo (30/12/2026 từng dừng giữa chừng vì vậy)
      const now = have.some((l) => l.attributes.locale === locale) ? have : (await api("GET", `/v1/appStoreVersions/${versionId}/appStoreVersionLocalizations?limit=50`)).data || [];
      if (!now.some((l) => l.attributes.locale === locale)) {
        await api("POST", "/v1/appStoreVersionLocalizations", { data: { type: "appStoreVersionLocalizations", attributes: { locale }, relationships: { appStoreVersion: { data: { type: "appStoreVersions", id: versionId } } } } });
        console.log(`::notice::Đã thêm ngôn ngữ ${locale} vào trang App Store`);
      }
    } catch (e) { console.log(`::warning::Chưa thêm được ngôn ngữ ${locale}: ${e.message}`); }
  } catch (e) { console.log(`::warning::Không thêm được ngôn ngữ mới: ${e.message}`); }
}

// Ảnh màn hình: thay cả bộ khi ảnh trong kho khác ảnh đang có trên App Store Connect (so bằng md5).
const SHOT_SETS = [["docs/store/iphone", "APP_IPHONE_67"], ["docs/store/ipad", "APP_IPAD_PRO_3GEN_129"]];
const md5 = (buf) => createHash("md5").update(buf).digest("hex");
async function uploadShot(setId, file) {
  const buf = readFileSync(file), name = file.split("/").pop();
  const r = await api("POST", "/v1/appScreenshots", { data: { type: "appScreenshots", attributes: { fileName: name, fileSize: buf.length },
    relationships: { appScreenshotSet: { data: { type: "appScreenshotSets", id: setId } } } } });
  const id = r.data.id;
  for (const op of r.data.attributes.uploadOperations || []) {
    const headers = Object.fromEntries((op.requestHeaders || []).map((h) => [h.name, h.value]));
    const res = await fetch(op.url, { method: op.method, headers, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!res.ok) throw new Error(`Tải ${name} lỗi ${res.status}`);
  }
  await api("PATCH", `/v1/appScreenshots/${id}`, { data: { type: "appScreenshots", id, attributes: { uploaded: true, sourceFileChecksum: md5(buf) } } });
}
async function syncShots(loc) {
  const sets = await api("GET", `/v1/appStoreVersionLocalizations/${loc.id}/appScreenshotSets?limit=50`);
  for (const [base, type] of SHOT_SETS) {
    // 30/12/2026: mỗi ngôn ngữ một bộ ảnh ở docs/store/<en|ja|ko|fr|de>/<iphone|ipad>; chưa có thì dùng bộ tiếng Việt
    const own = base.replace("docs/store/", `docs/store/${loc.attributes.locale.split("-")[0]}/`), dir = existsSync(own) ? own : base;
    if (!existsSync(dir)) continue;
    const files = readdirSync(dir).filter((f) => /\.(png|jpg)$/.test(f)).sort().slice(0, 10).map((f) => `${dir}/${f}`);
    if (!files.length) continue;
    const want = files.map((f) => md5(readFileSync(f)));
    let set = (sets.data || []).find((x) => x.attributes.screenshotDisplayType === type);
    if (!set) set = (await api("POST", "/v1/appScreenshotSets", { data: { type: "appScreenshotSets", attributes: { screenshotDisplayType: type },
      relationships: { appStoreVersionLocalization: { data: { type: "appStoreVersionLocalizations", id: loc.id } } } } })).data;
    const have = (await api("GET", `/v1/appScreenshotSets/${set.id}/appScreenshots?limit=50`)).data || [];
    if (have.length === want.length && have.every((h, i) => h.attributes.sourceFileChecksum === want[i])) { console.log(`::notice::Ảnh ${type} (${loc.attributes.locale}) đã đúng bản mới`); continue; }
    for (const h of have) await api("DELETE", `/v1/appScreenshots/${h.id}`);
    for (const f of files) await uploadShot(set.id, f);
    console.log(`::notice::Đã thay ${files.length} ảnh ${type} (${loc.attributes.locale})`);
  }
}

// Đặt Support URL và Privacy Policy URL theo docs/store/urls.json, nhưng chỉ khi địa chỉ mới mở được (HTTP 200).
async function reachable(u) {
  try { const r = await fetch(u, { redirect: "follow" }); return r.status === 200; } catch { return false; }
}
async function syncUrls(appId, versionId, versionLocs) {
  let cfg;
  try { cfg = JSON.parse(readFileSync(new URL("../docs/store/urls.json", import.meta.url), "utf8")); } catch { return; }
  if (cfg.supportUrl && await reachable(cfg.supportUrl)) {
    for (const l of versionLocs) {
      if (l.attributes.supportUrl === cfg.supportUrl) continue;
      try { await api("PATCH", `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: "appStoreVersionLocalizations", id: l.id, attributes: { supportUrl: cfg.supportUrl } } }); console.log(`Đã đặt Support URL (${l.attributes.locale})`); }
      catch (e) { console.log(`::warning::Không đặt được Support URL (${l.attributes.locale}): ${e.message}`); }
    }
  } else console.log(`::warning::Support URL ${cfg.supportUrl} chưa mở được, giữ nguyên địa chỉ cũ.`);
  // 0.78.0: Marketing URL (trang giới thiệu game), điền cho mọi ngôn ngữ của phiên bản
  if (cfg.marketingUrl && await reachable(cfg.marketingUrl)) {
    for (const l of versionLocs) {
      if (l.attributes.marketingUrl === cfg.marketingUrl) continue;
      try { await api("PATCH", `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: "appStoreVersionLocalizations", id: l.id, attributes: { marketingUrl: cfg.marketingUrl } } }); console.log(`Đã đặt Marketing URL (${l.attributes.locale})`); }
      catch (e) { console.log(`::warning::Không đặt được Marketing URL (${l.attributes.locale}): ${e.message}`); }
    }
  } else if (cfg.marketingUrl) console.log(`::warning::Marketing URL ${cfg.marketingUrl} chưa mở được, để trống.`);
  if (cfg.privacyPolicyUrl && await reachable(cfg.privacyPolicyUrl)) {
    try {
      const infos = await api("GET", `/v1/apps/${appId}/appInfos`);
      for (const info of infos.data || []) {
        const st = info.attributes.appStoreState || info.attributes.state || "";
        if (!["PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"].includes(st)) continue;
        const ls = await api("GET", `/v1/appInfos/${info.id}/appInfoLocalizations?limit=50`);
        for (const l of ls.data || []) {
          if (l.attributes.privacyPolicyUrl === cfg.privacyPolicyUrl) continue;
          await api("PATCH", `/v1/appInfoLocalizations/${l.id}`, { data: { type: "appInfoLocalizations", id: l.id, attributes: { privacyPolicyUrl: cfg.privacyPolicyUrl } } });
          console.log(`Đã đặt Privacy Policy URL (${l.attributes.locale})`);
        }
      }
    } catch (e) { console.log(`::warning::Không đặt được Privacy Policy URL: ${e.message}`); }
  } else console.log(`::warning::Privacy Policy URL ${cfg.privacyPolicyUrl} chưa mở được, giữ nguyên địa chỉ cũ.`);
}

async function attach(version, build) {
  const appId = await getApp();
  if (!version) version = (await resolveVersion()).version;
  const vs = await getVersions(appId);
  let target = vs.find((v) => v.version === version);
  if (!target && !vs.some((v) => v.state === "PREPARE_FOR_SUBMISSION" || OPEN_TRAIN.includes(v.state) || EDITABLE_OTHER.includes(v.state))) {
    // 0.37.1: tự tạo phiên bản mới (chỉ tạo trang phiên bản, KHÔNG gửi duyệt)
    try {
      const r = await api("POST", "/v1/appStoreVersions", { data: { type: "appStoreVersions", attributes: { platform: "IOS", versionString: version },
        relationships: { app: { data: { type: "apps", id: appId } } } } });
      target = { id: r.data.id, version, state: "PREPARE_FOR_SUBMISSION" };
      console.log(`Đã tạo phiên bản ${version} trên App Store Connect`);
    } catch (e) { console.log(`::warning::Không tự tạo được phiên bản ${version}: ${e.message}`); }
  }
  if (!target) { console.log(`::notice::Chưa có phiên bản ${version} trên App Store Connect. Bấm dấu + cạnh iOS App để tạo, rồi chạy lại (store_only).`); return; }
  // chủ app đã rút đơn (hoặc bị từ chối) thì phiên bản sửa lại được: gắn build mới như thường
  if (!["PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"].includes(target.state)) {
    console.log(`::notice::Phiên bản ${version} đang ở trạng thái ${target.state}, không tự gắn build hay sửa "What's new". Bản build vẫn có trong TestFlight.`);
    return;
  }
  // 1. Chờ build xử lý xong
  const deadline = Date.now() + WAIT_MIN * 60_000;
  let b = null;
  for (;;) {
    const list = await findBuild(appId, version, build);
    b = list.find((x) => !x.expired) || null;
    if (b) {
      console.log(`Build ${b.build}: ${b.st}`);
      if (b.st === "VALID") break;
      if (b.st === "FAILED" || b.st === "INVALID") throw new Error(`Apple xử lý build ${b.build} thất bại (${b.st})`);
    } else console.log("Chưa thấy build trên App Store Connect, đợi tiếp...");
    if (Date.now() > deadline) throw new Error(`Quá ${WAIT_MIN} phút mà build chưa xử lý xong`);
    await sleep(Number(process.env.ASC_POLL_SEC || 60) * 1000);
  }
  // 2. Gắn build vào phiên bản
  await api("PATCH", `/v1/appStoreVersions/${target.id}/relationships/build`, { data: { type: "builds", id: b.id } });
  console.log(`Đã gắn build ${b.build} vào phiên bản ${version}`);
  // 2b. Phase 109: thêm trang cho ngôn ngữ mới (ja, ko, fr-FR, de-DE) nếu chưa có
  await ensureLocales(appId, target.id);
  // 3. Điền "What's new" cho từng ngôn ngữ đã có
  const locs = await api("GET", `/v1/appStoreVersions/${target.id}/appStoreVersionLocalizations?limit=50`);
  for (const l of locs.data || []) {
    const loc = l.attributes.locale;
    const text = whatsNewFor(version, loc);
    if (!text) { console.log(`::warning::Không có nội dung What's new cho ${loc} (docs/store/whats-new.json)`); continue; }
    try {
      await api("PATCH", `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: "appStoreVersionLocalizations", id: l.id, attributes: { whatsNew: text } } });
      console.log(`Đã điền What's new (${loc})`);
    } catch (e) { console.log(`::warning::Không điền được What's new (${loc}): ${e.message}`); }
  }
  // 4. Mô tả, quảng bá, từ khoá
  for (const l of locs.data || []) {
    const want = listingFor(l.attributes.locale);
    if (!want) continue;
    const diff = Object.fromEntries(Object.entries(want).filter(([k, v]) => l.attributes[k] !== v));
    if (!Object.keys(diff).length) continue;
    try {
      await api("PATCH", `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: "appStoreVersionLocalizations", id: l.id, attributes: diff } });
      console.log(`::notice::Đã điền ${Object.keys(diff).join(", ")} (${l.attributes.locale})`);
    } catch (e) { console.log(`::warning::Không điền được mô tả (${l.attributes.locale}): ${e.message}`); }
  }
  // 5. Ảnh màn hình
  for (const l of locs.data || []) {
    try { await syncShots(l); } catch (e) { console.log(`::warning::Không thay được ảnh màn hình (${l.attributes.locale}): ${e.message}`); }
  }
  await syncUrls(appId, target.id, locs.data || []);
  console.log(`::notice::Phiên bản ${version} đã sẵn sàng. Việc còn lại của bạn: kiểm tra rồi bấm Add for Review.`);
  await submitOnce(appId, target, b.build);
}

/**
 * MỘT LẦN, theo lời nhờ của chủ app trong chat 31/12/2026 05:22: gửi duyệt đúng phiên bản + build ghi trong docs/store/submit-once.json.
 * Sai số bản, sai build hay sai trạng thái thì dừng. Tệp và đoạn này được gỡ ngay sau khi gửi.
 */
async function submitOnce(appId, target, build) {
  const f = "docs/store/submit-once.json";
  if (!existsSync(f)) return;
  const want = JSON.parse(readFileSync(f, "utf8"));
  if (want.version !== target.version || String(want.build) !== String(build)) throw new Error(`Không gửi duyệt: đang là ${target.version} (${build}), cần ${want.version} (${want.build})`);
  const live = await api("GET", `/v1/appStoreVersions/${target.id}/build`);
  if (String(live.data?.attributes?.version) !== String(want.build)) throw new Error(`Không gửi duyệt: App Store Connect đang gắn build ${live.data?.attributes?.version}`);
  const open = await api("GET", `/v1/reviewSubmissions?filter[app]=${appId}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW,WAITING_FOR_REVIEW,IN_REVIEW,UNRESOLVED_ISSUES,CANCELING`);
  for (const r of open.data || []) console.log(`Đơn đang có: ${r.id} ${r.attributes.state}`);
  if ((open.data || []).some((r) => r.attributes.state !== "READY_FOR_REVIEW")) throw new Error("Không gửi duyệt: còn một đơn khác chưa xong");
  let sub = open.data?.[0];
  if (sub) {
    const items = await api("GET", `/v1/reviewSubmissions/${sub.id}/items?include=appStoreVersion`);
    const ids = (items.data || []).map((i) => i.relationships?.appStoreVersion?.data?.id);
    if (ids.some((i) => i !== target.id)) throw new Error("Không gửi duyệt: đơn nháp có mục khác ngoài phiên bản này");
    if (!ids.length) await api("POST", "/v1/reviewSubmissionItems", { data: { type: "reviewSubmissionItems", relationships: { reviewSubmission: { data: { type: "reviewSubmissions", id: sub.id } }, appStoreVersion: { data: { type: "appStoreVersions", id: target.id } } } } });
  } else {
    sub = (await api("POST", "/v1/reviewSubmissions", { data: { type: "reviewSubmissions", attributes: { platform: "IOS" }, relationships: { app: { data: { type: "apps", id: appId } } } } })).data;
    await api("POST", "/v1/reviewSubmissionItems", { data: { type: "reviewSubmissionItems", relationships: { reviewSubmission: { data: { type: "reviewSubmissions", id: sub.id } }, appStoreVersion: { data: { type: "appStoreVersions", id: target.id } } } } });
  }
  const done = await api("PATCH", `/v1/reviewSubmissions/${sub.id}`, { data: { type: "reviewSubmissions", id: sub.id, attributes: { submitted: true } } });
  console.log(`::notice::ĐÃ GỬI DUYỆT ${target.version} (${build}): ${done.data?.attributes?.state}`);
}

const [cmd, a1, a2] = process.argv.slice(2);
try {
  if (cmd === "resolve") { const r = await resolveVersion(); console.error(`Phiên bản: ${r.version} (${r.why})`); console.log(r.version); }
  else if (cmd === "attach") await attach(a1 || process.env.APP_VERSION_OVERRIDE || "", a2 || "");
  else { console.error("Dùng: resolve | attach [version] [build]"); process.exit(2); }
} catch (e) { console.error(`::error::${e.message}`); process.exit(1); }
