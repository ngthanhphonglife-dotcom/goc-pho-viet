/** Danh sách ngôn ngữ của game và cách tự chọn khi người chơi chưa chọn (Phase 109). */
export const LANGS = ["vi", "en", "ja", "ko", "fr", "de"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAME: Record<Lang, string> = { vi: "Tiếng Việt", en: "English", ja: "日本語", ko: "한국어", fr: "Français", de: "Deutsch" };

export const isLang = (v: unknown): v is Lang => (LANGS as readonly unknown[]).includes(v);

/** Theo ngôn ngữ của máy. Máy để tiếng Anh (hoặc tiếng khác) mà ở Việt Nam thì vẫn là tiếng Việt. */
export function detectLang(): Lang {
  try {
    const list = (navigator.languages?.length ? navigator.languages : [navigator.language ?? ""]).map((l) => l.toLowerCase().split(/[-_]/)[0]);
    const first = list[0];
    if (isLang(first) && first !== "en") return first;
    if (list.includes("vi")) return "vi";
    if (/^Asia\/(Ho_Chi_Minh|Saigon|Hanoi)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) return "vi";
    return first ? "en" : "vi";
  } catch { return "vi"; }
}
