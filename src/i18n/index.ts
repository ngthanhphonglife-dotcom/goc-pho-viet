import { PAIRS } from "./en";
import { detectLang, isLang, type Lang } from "./lang";
export { LANGS, LANG_NAME, type Lang } from "./lang";

/**
 * Đa ngôn ngữ (Phase 23). Game viết bằng tiếng Việt; bản tiếng Anh dịch ở tầng hiển thị:
 * mọi chữ đưa lên màn hình (thẻ HTML, thông báo, hội thoại) đi qua tr(), tra theo câu tiếng Việt gốc.
 * Câu có chỗ chèn (số, tên) khớp theo mẫu "{0}", "{1}"; câu ghép từ nhiều mảnh thì dịch từng mảnh.
 * Không tìm thấy bản dịch → giữ nguyên tiếng Việt (không bao giờ làm hỏng chữ).
 * Phase 109: thêm Nhật, Hàn, Pháp, Đức. Mỗi thứ tiếng một tệp `<mã>.json` (câu tiếng Việt gốc → bản dịch), chỉ tải khi dùng;
 * câu nào thiếu thì dùng tạm bản tiếng Anh. `python3 tools/i18n/check_langs.py` liệt kê câu còn thiếu.
 */

let lang: Lang = "vi";
export const getLang = (): Lang => lang;

/** Câu tiếng Anh đã sinh ra (có thể còn tên riêng có dấu) — không tính là "chưa dịch". */
const produced = new Set<string>();
const exact = new Map<string, string>();
const patterns: { re: RegExp; en: string; weight: number; key: string }[] = [];
const cache = new Map<string, string>();
/** Có chữ cái ngoài bảng ASCII (dấu tiếng Việt) → mới cần tra. */
const HAS_VI = /[À-ỹ]/;
/** Câu tiếng Việt không có dấu nào ("Xem", "Xong", "Mua {0}") → phải khớp đúng cả câu mới dịch. */
const plain = new Set<string>();
const plainPatterns: RegExp[] = [];
/** Bản dịch của thứ tiếng đang chọn (trừ vi, en). */
let dict: Record<string, string> = {};
/** Nhật, Hàn, Pháp, Đức: câu đang phải dùng tạm bản tiếng Anh (khoá đã làm gọn) và các câu như vậy đã hiện ra (cho test). */
const borrowed = new Set<string>();
export const fallbacks = new Set<string>();
const HOLE = /\{(\d)\}/g;
/** Ký hiệu đứng đầu câu (khoá, dấu tích, tim, cúp, quà) — bỏ khi tra, giữ lại khi trả kết quả. */
const SYMBOL = /^[🔒✓♥🏆🎁★○•]\s*/u;
/** Chỗ trống khớp một đoạn KHÔNG vắt qua ranh giới câu (dấu chấm câu + khoảng trắng + chữ hoa) → mẫu ngắn không nuốt cả đoạn nhiều câu. */
const HOLE_RE = '((?:(?![.!?…] [\\p{Lu}"“(🏆♥✓🔒]).)+?)';
/** Dấu ngăn các mảnh của câu ghép, từ mạnh tới yếu: thử tách ở dấu mạnh trước để mẫu có dấu yếu bên trong ("…: {1} tim") vẫn khớp trọn. */
/** 0.101.64: không dùng lookbehind `(?<=…)` — Safari chỉ hiểu từ iOS 16.4, máy iOS 15 gặp là cả mã game không chạy (màn trắng). Cắt tay ở chỗ "dấu câu + khoảng trắng + chữ hoa" hoặc xuống dòng, trả về cùng dạng như String.split có nhóm bắt: [mảnh, dấu ngăn, mảnh, …]. */
const SENT_END = /\n|[.!?…] (?=[\p{Lu}"“(🏆♥✓🔒])/gu;
function splitSentences(s: string): string[] {
  const out: string[] = [];
  let last = 0;
  for (const m of s.matchAll(SENT_END)) {
    const i = m.index ?? 0;
    if (m[0] === "\n") { out.push(s.slice(last, i), "\n"); last = i + 1; }
    else { out.push(s.slice(last, i + 1), " "); last = i + 2; }
  }
  out.push(s.slice(last));
  return out;
}
const TIERS: (RegExp | ((s: string) => string[]))[] = [splitSentences, /( — | – )/u, /( · )/u, /( (?=\())/u, /(: )/u];

/** Bỏ khoảng trắng, dấu nối ở đầu và dấu hai chấm ở cuối: mảnh ghép " — xin ở…" và "Kiểu quầy: " tra được như câu đứng riêng. */
function clean(s: string): string {
  return s.trim().replace(SYMBOL, "").replace(/^[—·]\s*/, "").replace(/^\.\s+/, "").replace(/\s*[:：]$/, "");
}

function build(): void {
  if (exact.size) return;
  for (const [vi, en] of PAIRS) {
    const k = clean(vi), v = clean(dict[vi] ?? en), bare = !HAS_VI.test(vi);
    if (lang !== "en" && !(vi in dict)) borrowed.add(k);
    if (!HOLE.test(k)) { HOLE.lastIndex = 0; if (!exact.has(k)) exact.set(k, v); if (bare) plain.add(k); continue; }
    HOLE.lastIndex = 0;
    const literal = k.replace(HOLE, "");
    const letters = (literal.match(/\p{L}/gu) ?? []).length;
    // mẫu gần như toàn chỗ trống sẽ khớp bừa → để phần tách mảnh lo; riêng "{0} ổ" (số + một đơn vị một chữ) thì cho, chỗ trống chỉ nhận số
    if (letters < 2) { if (!/^\{0\} \p{L}+$/u.test(k)) continue; patterns.push({ re: new RegExp("^(\\d[\\d.,]*) " + k.slice(4) + "$", "u"), en: v, weight: 1, key: k }); continue; }
    const src = k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{(\d)\\?\}/g, HOLE_RE);
    const re = new RegExp("^" + src + "$", "su");
    if (bare) plainPatterns.push(re);
    patterns.push({ re, en: v, weight: literal.length, key: k });
  }
  patterns.sort((a, b) => b.weight - a.weight);        // mẫu cụ thể hơn thử trước
}

/** Chuỗi này có thể là tiếng Việt cần dịch không. */
function needs(s: string): boolean {
  if (HAS_VI.test(s)) return true;
  if (!/[a-z]/i.test(s)) return false;
  const k = clean(s);
  return plain.has(k) || plainPatterns.some((re) => re.test(k));
}

function lookup(core: string, depth: number): string | null {
  const k = clean(core);
  const hit = exact.get(k);
  if (hit !== undefined) { if (borrowed.has(k)) fallbacks.add(k); return hit; }
  // tên món viết thường giữa câu ("cho mình một ly cà phê đen") → tra theo dạng viết hoa đầu câu
  const cap = k[0]?.toLocaleUpperCase("vi") + k.slice(1), up = cap !== k ? exact.get(cap) : undefined;
  if (up !== undefined) {
    if (borrowed.has(cap)) fallbacks.add(cap);
    return (lang === "en" || lang === "fr") && !/^(Bánh|Bạc|Hiên|Phin|Xôi|Chè)/.test(up) ? up[0].toLocaleLowerCase() + up.slice(1) : up;
  }
  if (!needs(k)) return null;
  for (const p of patterns) {
    const m = p.re.exec(k);
    if (!m) continue;
    if (borrowed.has(p.key)) fallbacks.add(p.key);
    // thứ tự chỗ trống trong câu gốc là {0}, {1}… theo thứ tự xuất hiện
    return p.en.replace(HOLE, (_, i) => piece(m[Number(i) + 1] ?? "", depth + 1));
  }
  return null;
}

/** Dịch một mảnh (giá trị chèn vào chỗ trống hoặc một đoạn của câu ghép). */
function piece(s: string, depth: number): string {
  if (!s || depth > 6 || !needs(s)) return s;
  const direct = lookup(s, depth);
  if (direct !== null) return keepEdges(s, direct);
  for (const sep of TIERS) {
    const parts = typeof sep === "function" ? sep(s) : s.split(sep);
    if (parts.length > 1) return parts.map((p, i) => (i % 2 ? gap(p) : piece(p, depth + 1))).join("");
  }
  return s;
}

/** Dấu ngăn giữa hai mảnh: tiếng Nhật dùng dấu hai chấm rộng, tiếng Pháp có khoảng trắng trước dấu hai chấm. */
const gap = (p: string): string => (lang === "ja" ? p.replace(/:\s?/, "：") : lang === "fr" ? p.replace(/^:/, "\u00a0:") : p);

/** Giữ khoảng trắng và dấu ở hai đầu của câu gốc (clean() đã bỏ khi tra). */
function keepEdges(src: string, en: string): string {
  const lead = /^\s*(?:[🔒✓♥🏆🎁]\s*)?(?:[—·]\s*|\.\s+)?/u.exec(src)![0], trail = /\s*:?\s*$/.exec(src)![0];
  return lead + en + gap(trail);
}

/** Tiếng Hàn: trợ từ đi theo chữ cuối đứng trước có phụ âm cuối hay không ("을(를)", "(으)로"…). */
function josa(s: string): string {
  return s.replace(/(을\(를\)|이\(가\)|은\(는\)|와\(과\)|\(으\)로|\(이\)(?=냐|라고))/g, (p, _g, at: number) => {
    const c = /([\p{L}\d])[^\p{L}\d]*$/u.exec(s.slice(0, at))?.[1] ?? "";
    const code = c.charCodeAt(0) - 0xac00;
    let end = 0;                                        // 0 không có phụ âm cuối · 1 có · 2 là "ㄹ"
    if (code >= 0 && code < 11172) { const j = code % 28; end = j === 8 ? 2 : j ? 1 : 0; }
    else if (/\d/.test(c)) end = "178".includes(c) ? 2 : "036".includes(c) ? 1 : 0;
    else if (c) { const l = c.normalize("NFD")[0].toLowerCase(); end = /[lr]/.test(l) ? 2 : /[aeiouy]/.test(l) ? 0 : 1; }
    if (p === "을(를)") return end ? "을" : "를";
    if (p === "이(가)") return end ? "이" : "가";
    if (p === "은(는)") return end ? "은" : "는";
    if (p === "와(과)") return end ? "과" : "와";
    if (p === "(으)로") return end === 1 ? "으로" : "로";
    return end ? "이" : "";
  });
}
function polish(s: string): string {
  if (lang === "ko") return josa(s);
  if (lang === "ja") return s.replace(/([。！？」：]) +(?=\S)/g, "$1");
  return s;
}

/** Dịch một câu tiếng Việt sang ngôn ngữ đang chọn. */
export function tr(s: string): string {
  if (lang === "vi" || !s || produced.has(s)) return s;
  const c = cache.get(s);
  if (c !== undefined) return c;
  build();
  if (!needs(s)) return s;
  const raw = piece(s, 0), out = raw === s ? s : polish(raw);
  if (out !== s) produced.add(out);
  if (cache.size > 4000) cache.clear();
  cache.set(s, out);
  return out;
}

/** Các câu đã gặp mà không dịch được (cho test và để bổ sung bản dịch). */
export const untranslated = new Set<string>();

/** Chỉ gồm số tiền ("1.000.000đ"), tên riêng giữ nguyên tiếng Việt, ký hiệu → không tính là chưa dịch. */
const NAME_ONLY = /^(?:[\d.,:+\-−–★♥✓▲▼%/()\s·“”]|đ|Cà Phê Góc Phố|Góc Phố Việt|Hiên Nhà|Chú Tư|Cô Ba|Bạc xỉu|Tết|Bánh mì|Tư|Sáu|Năm|Bảy|Hoàng|Đà Nẵng|ĂnNgay|Phin)+$/u;
const ATTRS = ["aria-label", "alt", "placeholder", "title"];
function translateNode(n: Node): void {
  if (n.nodeType === Node.TEXT_NODE) {
    const v = n.nodeValue ?? "";
    if (!v.trim() || produced.has(v) || !needs(v)) return;
    const p = n.parentElement;
    if (!p || p.closest("[data-notr], script, style, textarea")) return;
    const t = tr(v);
    if (t !== v) { produced.add(t); n.nodeValue = t; }
    // chữ đang hiện dần từng ký tự (hội thoại) là một đoạn đầu của câu đã dịch → không tính là chưa dịch
    else if (v.trim().length > 1 && !exact.has(clean(v)) && !produced.has(v) && !NAME_ONLY.test(v.trim()) && ![...produced].some((p) => p.startsWith(v.trim()))) untranslated.add(v.trim());
    return;
  }
  if (n.nodeType !== Node.ELEMENT_NODE) return;
  const e = n as Element;
  if (e.closest("[data-notr]")) return;
  for (const a of ATTRS) { const v = e.getAttribute(a); if (v) { const t = tr(v); if (t !== v) e.setAttribute(a, t); } }
  for (const c of Array.from(e.childNodes)) translateNode(c);
}

/** Tệp dịch của từng thứ tiếng (chỉ tải khi chọn). */
const DICTS: Partial<Record<Lang, () => Promise<{ default: Record<string, string> }>>> = {
  ja: () => import("./ja.json"), ko: () => import("./ko.json"), fr: () => import("./fr.json"), de: () => import("./de.json"),
};

/** Đọc ngôn ngữ đã chọn (Cài đặt; chưa chọn thì theo máy) rồi theo dõi mọi chữ đưa lên trang để dịch. Gọi một lần lúc mở game.
 *  Trả về lời hứa khi phải chờ tải bản dịch, còn lại trả về null (dựng game ngay). */
export function initI18n(onTranslated: () => void = () => {}): Promise<void> | null {
  try {
    const s = JSON.parse(localStorage.getItem("gpv.settings") ?? "{}");
    lang = isLang(s?.lang) ? s.lang : detectLang();
  } catch { lang = "vi"; }
  document.documentElement.lang = lang;
  if (lang === "vi") return null;
  const load = DICTS[lang];
  if (!load) { watch(onTranslated); return null; }
  return load().then((m) => { dict = m.default; }).catch((e) => console.warn("i18n:", e)).then(() => watch(onTranslated));
}

function watch(onTranslated: () => void): void {
  build();
  let pending = false;
  const obs = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "characterData") translateNode(m.target);
      else if (m.type === "attributes") translateNode(m.target);
      else m.addedNodes.forEach(translateNode);
    }
    if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; onTranslated(); }); }
  });
  obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  translateNode(document.body);
}
