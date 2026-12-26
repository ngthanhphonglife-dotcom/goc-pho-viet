import { PAIRS } from "./en";

/**
 * Đa ngôn ngữ (Phase 23). Game viết bằng tiếng Việt; bản tiếng Anh dịch ở tầng hiển thị:
 * mọi chữ đưa lên màn hình (thẻ HTML, thông báo, hội thoại) đi qua tr(), tra theo câu tiếng Việt gốc.
 * Câu có chỗ chèn (số, tên) khớp theo mẫu "{0}", "{1}"; câu ghép từ nhiều mảnh thì dịch từng mảnh.
 * Không tìm thấy bản dịch → giữ nguyên tiếng Việt (không bao giờ làm hỏng chữ).
 */
export type Lang = "vi" | "en";

let lang: Lang = "vi";
export const getLang = (): Lang => lang;

/** Câu tiếng Anh đã sinh ra (có thể còn tên riêng có dấu) — không tính là "chưa dịch". */
const produced = new Set<string>();
const exact = new Map<string, string>();
const patterns: { re: RegExp; en: string; weight: number }[] = [];
const cache = new Map<string, string>();
/** Có chữ cái ngoài bảng ASCII (dấu tiếng Việt) → mới cần tra. */
const HAS_VI = /[À-ỹ]/;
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
  return s.trim().replace(SYMBOL, "").replace(/^[—·]\s*/, "").replace(/^\.\s+/, "").replace(/\s*:$/, "");
}

function build(): void {
  if (exact.size) return;
  for (const [vi, en] of PAIRS) {
    const k = clean(vi), v = clean(en);
    if (!HOLE.test(k)) { HOLE.lastIndex = 0; if (!exact.has(k)) exact.set(k, v); continue; }
    HOLE.lastIndex = 0;
    const literal = k.replace(HOLE, "");
    const letters = (literal.match(/\p{L}/gu) ?? []).length;
    // mẫu gần như toàn chỗ trống sẽ khớp bừa → để phần tách mảnh lo; riêng "{0} ổ" (số + một đơn vị một chữ) thì cho, chỗ trống chỉ nhận số
    if (letters < 2) { if (!/^\{0\} \p{L}+$/u.test(k)) continue; patterns.push({ re: new RegExp("^(\\d[\\d.,]*) " + k.slice(4) + "$", "u"), en: v, weight: 1 }); continue; }
    const src = k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{(\d)\\?\}/g, HOLE_RE);
    patterns.push({ re: new RegExp("^" + src + "$", "su"), en: v, weight: literal.length });
  }
  patterns.sort((a, b) => b.weight - a.weight);        // mẫu cụ thể hơn thử trước
}

function lookup(core: string, depth: number): string | null {
  const k = clean(core);
  const hit = exact.get(k);
  if (hit !== undefined) return hit;
  if (!HAS_VI.test(k)) return null;
  for (const p of patterns) {
    const m = p.re.exec(k);
    if (!m) continue;
    // thứ tự chỗ trống trong câu gốc là {0}, {1}… theo thứ tự xuất hiện
    return p.en.replace(HOLE, (_, i) => piece(m[Number(i) + 1] ?? "", depth + 1));
  }
  return null;
}

/** Dịch một mảnh (giá trị chèn vào chỗ trống hoặc một đoạn của câu ghép). */
function piece(s: string, depth: number): string {
  if (!s || !HAS_VI.test(s) || depth > 6) return s;
  const direct = lookup(s, depth);
  if (direct !== null) return keepEdges(s, direct);
  for (const sep of TIERS) {
    const parts = typeof sep === "function" ? sep(s) : s.split(sep);
    if (parts.length > 1) return parts.map((p, i) => (i % 2 ? p : piece(p, depth + 1))).join("");
  }
  return s;
}

/** Giữ khoảng trắng và dấu ở hai đầu của câu gốc (clean() đã bỏ khi tra). */
function keepEdges(src: string, en: string): string {
  const lead = /^\s*(?:[🔒✓♥🏆🎁]\s*)?(?:[—·]\s*|\.\s+)?/u.exec(src)![0], trail = /\s*:?\s*$/.exec(src)![0];
  return lead + en + trail;
}

/** Dịch một câu tiếng Việt sang ngôn ngữ đang chọn. */
export function tr(s: string): string {
  if (lang === "vi" || !s || !HAS_VI.test(s)) return s;
  const c = cache.get(s);
  if (c !== undefined) return c;
  build();
  const out = piece(s, 0);
  if (out !== s) produced.add(out);
  if (cache.size > 4000) cache.clear();
  cache.set(s, out);
  return out;
}

/** Các câu đã gặp mà không dịch được (cho test và để bổ sung bản dịch). */
export const untranslated = new Set<string>();

/** Chỉ gồm số tiền ("1.000.000đ"), tên riêng giữ nguyên tiếng Việt, ký hiệu → không tính là chưa dịch. */
const NAME_ONLY = /^(?:[\d.,:+\-−–★♥✓▲▼%/()\s·]|đ|Góc Phố Việt|Hiên Nhà|Chú Tư|Cô Ba|Bạc xỉu|Tết|Bánh mì|Tư|Sáu|Năm|Bảy|Hoàng|Đà Nẵng|ĂnNgay)+$/u;
const ATTRS = ["aria-label", "alt", "placeholder", "title"];
function translateNode(n: Node): void {
  if (n.nodeType === Node.TEXT_NODE) {
    const v = n.nodeValue ?? "";
    if (!HAS_VI.test(v)) return;
    const p = n.parentElement;
    if (!p || p.closest("[data-notr], script, style, textarea")) return;
    const t = tr(v);
    if (t !== v) { produced.add(t); n.nodeValue = t; }
    // chữ đang hiện dần từng ký tự (hội thoại) là một đoạn đầu của câu đã dịch → không tính là chưa dịch
    else if (v.trim().length > 1 && !produced.has(v) && !NAME_ONLY.test(v.trim()) && ![...produced].some((p) => p.startsWith(v.trim()))) untranslated.add(v.trim());
    return;
  }
  if (n.nodeType !== Node.ELEMENT_NODE) return;
  const e = n as Element;
  if (e.closest("[data-notr]")) return;
  for (const a of ATTRS) { const v = e.getAttribute(a); if (v && HAS_VI.test(v)) { const t = tr(v); if (t !== v) e.setAttribute(a, t); } }
  for (const c of Array.from(e.childNodes)) translateNode(c);
}

/** Đọc ngôn ngữ đã chọn (Cài đặt) và, nếu là tiếng Anh, theo dõi mọi chữ đưa lên trang để dịch. Gọi một lần lúc mở game. */
export function initI18n(onTranslated: () => void = () => {}): Lang {
  try {
    const s = JSON.parse(localStorage.getItem("gpv.settings") ?? "{}");
    lang = s?.lang === "en" ? "en" : "vi";
  } catch { lang = "vi"; }
  document.documentElement.lang = lang;
  if (lang === "vi") return lang;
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
  return lang;
}
