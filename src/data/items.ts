import type { SeasonId } from "./seasons";
/** Nguyên liệu và công thức (Phase 7). Giá bán theo bảng phấn trên quầy; giá vốn cân bằng ở Phase 24 (xem data/economy.ts). */
export interface Ingredient { id: string; name: string; unit: string; icon: string; start: number; low: number }
/**
 * 0.44: mỗi bước pha là một thao tác như ngoài đời:
 * - "count": chạm từng lần (xúc muỗng, vắt tắc, thả đá, khuấy, lắc) rồi bấm Xong — đúng n lần là chuẩn.
 * - "hold": giữ tay để rót / hâm, buông đúng vạch `to` (0–1). period = số giây giữ từ cạn tới đầy.
 * - "wait": chờ (phin nhỏ giọt, ủ trà) — thanh tự chạy, chạm đúng lúc `to`; sớm thì nhạt, để lâu thì đắng. period × 2,2 = số giây chạy hết.
 */
export type BrewKind = "count" | "hold" | "wait";
export interface BrewStep {
  label: string; /** tốc độ của bước (giây) */ period: number;
  kind?: BrewKind;
  /** count: số lần chuẩn và tên đơn vị (muỗng, quả, viên, vòng, lần) */
  n?: number; unit?: string;
  /** chữ trên nút thao tác (Xúc, Vắt, Thả đá, Khuấy, Lắc, Giữ để rót, Nhấc phin…) */
  verb?: string;
  /** hold / wait: vạch chuẩn 0–1 */
  to?: number;
  /** màu chất lỏng khi rót (hiện trong ly) */
  color?: string;
}
export interface Recipe {
  id: string; name: string; price: number; icon: string;
  needs: Record<string, number>;
  steps: BrewStep[];
  /** Cấp uy tín cần để mở món (Phase 11). Không ghi = có từ đầu. */
  level?: number;
  /** Món theo mùa (Phase 20): chỉ bán trong mùa này. */
  season?: SeasonId;
}

export const INGREDIENTS: Ingredient[] = [
  { id: "beans", name: "Cà phê hạt", unit: "g", icon: "ing_beans", start: 500, low: 100 },
  { id: "condensed", name: "Sữa đặc", unit: "ml", icon: "ing_condensed", start: 400, low: 90 },
  { id: "milk", name: "Sữa tươi", unit: "ml", icon: "ing_milk", start: 0, low: 100 },
  { id: "sugar", name: "Đường", unit: "g", icon: "ing_sugar", start: 500, low: 60 },
  { id: "ice", name: "Đá viên", unit: "viên", icon: "ing_ice", start: 80, low: 16 },
  { id: "tea", name: "Trà", unit: "g", icon: "ing_tea", start: 200, low: 40 },
  { id: "kumquat", name: "Tắc", unit: "quả", icon: "ing_kumquat", start: 30, low: 9 },
  { id: "cup", name: "Ly nhựa", unit: "cái", icon: "ing_cup", start: 50, low: 10 },
  { id: "peach", name: "Đào ngâm", unit: "miếng", icon: "ing_peach", start: 12, low: 6 },
];

export const RECIPES: Recipe[] = [
  { id: "den", name: "Cà phê đen", price: 25_000, icon: "drink_den", needs: { beans: 20, sugar: 10, ice: 4, cup: 1 },
    steps: [{ label: "Cho cà phê vào phin", period: 1.9, kind: "count", n: 2, unit: "muỗng", verb: "Xúc một muỗng" },
      { label: "Rót nước sôi", period: 2.2, kind: "hold", to: 0.7, verb: "Giữ để rót", color: "#C9A27A" },
      { label: "Chờ cà phê nhỏ giọt", period: 2.4, kind: "wait", to: 0.8, verb: "Nhấc phin", color: "#3B2418" },
      { label: "Thêm đường và đá", period: 1.4, kind: "count", n: 4, unit: "viên đá", verb: "Thả một viên" }] },
  { id: "sua", name: "Cà phê sữa", price: 25_000, icon: "drink_sua", needs: { beans: 20, condensed: 30, ice: 4, cup: 1 },
    steps: [{ label: "Cho sữa đặc vào ly", period: 2.4, kind: "hold", to: 0.35, verb: "Giữ để rót", color: "#F3E6C8" },
      { label: "Cho cà phê vào phin", period: 1.7, kind: "count", n: 2, unit: "muỗng", verb: "Xúc một muỗng" },
      { label: "Rót nước sôi, chờ nhỏ giọt", period: 2.4, kind: "wait", to: 0.8, verb: "Nhấc phin", color: "#6B4A33" },
      { label: "Khuấy đều, thêm đá", period: 1.4, kind: "count", n: 5, unit: "vòng", verb: "Khuấy một vòng" }] },
  { id: "tratac", name: "Trà tắc", price: 20_000, icon: "drink_tratac", needs: { tea: 8, kumquat: 3, sugar: 15, ice: 5, cup: 1 },
    steps: [{ label: "Pha trà", period: 2.2, kind: "hold", to: 0.6, verb: "Giữ để rót trà", color: "#C98A3A" },
      { label: "Vắt tắc", period: 1.7, kind: "count", n: 3, unit: "quả", verb: "Vắt một quả" },
      { label: "Thêm đường", period: 1.5, kind: "count", n: 2, unit: "muỗng", verb: "Thêm một muỗng" },
      { label: "Lắc với đá", period: 1.4, kind: "count", n: 6, unit: "lần", verb: "Lắc" }] },
  { id: "bacxiu", name: "Bạc xỉu", price: 28_000, icon: "drink_bacxiu", needs: { beans: 10, condensed: 30, milk: 60, ice: 4, cup: 1 }, level: 2,
    steps: [{ label: "Cho sữa đặc vào ly", period: 2.4, kind: "hold", to: 0.3, verb: "Giữ để rót", color: "#F3E6C8" },
      { label: "Rót sữa tươi", period: 2.0, kind: "hold", to: 0.75, verb: "Giữ để rót", color: "#FBF7EE" },
      { label: "Thêm chút cà phê", period: 2.6, kind: "hold", to: 0.25, verb: "Giữ để rót", color: "#6B4A33" },
      { label: "Khuấy nhẹ, thêm đá", period: 1.3, kind: "count", n: 4, unit: "vòng", verb: "Khuấy một vòng" }] },
  { id: "tradao", name: "Trà đào", price: 25_000, icon: "drink_tradao", needs: { tea: 8, peach: 2, sugar: 10, ice: 5, cup: 1 }, level: 3,
    steps: [{ label: "Pha trà", period: 2.2, kind: "hold", to: 0.6, verb: "Giữ để rót trà", color: "#D9973F" },
      { label: "Thêm đào ngâm", period: 1.6, kind: "count", n: 2, unit: "miếng", verb: "Thêm một miếng" },
      { label: "Lắc với đá", period: 1.4, kind: "count", n: 6, unit: "lần", verb: "Lắc" },
      { label: "Rót ra ly", period: 2.0, kind: "hold", to: 0.85, verb: "Giữ để rót", color: "#E8A25A" }] },
];

/** Món theo mùa: dùng nguyên liệu sẵn có, giá cao hơn món thường. */
RECIPES.push(
  { id: "com", name: "Cà phê cốm", price: 32_000, icon: "drink_com", needs: { beans: 15, condensed: 20, milk: 40, ice: 4, cup: 1 }, season: "thu",
    steps: [{ label: "Cho sữa đặc vào ly", period: 2.4, kind: "hold", to: 0.3, verb: "Giữ để rót", color: "#F3E6C8" },
      { label: "Pha cà phê phin", period: 2.4, kind: "wait", to: 0.8, verb: "Nhấc phin", color: "#6B4A33" },
      { label: "Đánh kem sữa cốm", period: 1.4, kind: "count", n: 8, unit: "lần", verb: "Đánh kem" },
      { label: "Rót kem lên, thêm đá", period: 2.0, kind: "hold", to: 0.9, verb: "Giữ để rót kem", color: "#D7E3B0" }] },
  { id: "cacao", name: "Cacao nóng", price: 30_000, icon: "drink_cacao", needs: { milk: 120, condensed: 20, sugar: 10, cup: 1 }, season: "dong",
    steps: [{ label: "Hâm nóng sữa", period: 2.6, kind: "hold", to: 0.7, verb: "Giữ để hâm", color: "#FBF7EE" },
      { label: "Khuấy bột cacao", period: 1.6, kind: "count", n: 6, unit: "vòng", verb: "Khuấy một vòng" },
      { label: "Thêm sữa đặc", period: 2.4, kind: "hold", to: 0.3, verb: "Giữ để rót", color: "#F3E6C8" },
      { label: "Rót ra ly", period: 2.0, kind: "hold", to: 0.85, verb: "Giữ để rót", color: "#7A4B2E" }] },
  { id: "muttac", name: "Trà mứt tắc", price: 28_000, icon: "drink_muttac", needs: { tea: 8, kumquat: 4, sugar: 20, cup: 1 }, season: "xuan",
    steps: [{ label: "Pha trà nóng", period: 2.4, kind: "wait", to: 0.75, verb: "Lọc trà", color: "#C98A3A" },
      { label: "Cho mứt tắc", period: 1.6, kind: "count", n: 3, unit: "quả", verb: "Cho một quả" },
      { label: "Thêm đường", period: 1.4, kind: "count", n: 2, unit: "muỗng", verb: "Thêm một muỗng" },
      { label: "Khuấy đều", period: 1.3, kind: "count", n: 5, unit: "vòng", verb: "Khuấy một vòng" }] },
  { id: "trasua", name: "Trà sữa đá", price: 30_000, icon: "drink_trasua", needs: { tea: 10, milk: 80, condensed: 20, ice: 6, cup: 1 }, season: "ha",
    steps: [{ label: "Pha trà đậm", period: 2.4, kind: "wait", to: 0.85, verb: "Lọc trà", color: "#8A5A2B" },
      { label: "Rót sữa tươi", period: 2.0, kind: "hold", to: 0.6, verb: "Giữ để rót", color: "#FBF7EE" },
      { label: "Thêm sữa đặc", period: 2.4, kind: "hold", to: 0.3, verb: "Giữ để rót", color: "#F3E6C8" },
      { label: "Lắc với đá", period: 1.3, kind: "count", n: 6, unit: "lần", verb: "Lắc" }] },
);

export const QUALITY = ["", "Tạm được", "Ngon", "Tuyệt hảo"] as const;
export const READY_MAX = 6;

/** Gói bán ở Tạp hoá Cô Ba (Phase 9): mỗi gói thêm `amount` đơn vị vào kho với giá gốc `price`. */
export interface Pack { id: string; label: string; amount: number; price: number }
export const PACKS: Pack[] = [
  { id: "beans", label: "Gói 500 g", amount: 500, price: 110_000 },
  { id: "condensed", label: "Hộp 380 ml", amount: 380, price: 30_000 },
  { id: "milk", label: "Hộp 1 lít", amount: 1000, price: 36_000 },
  { id: "sugar", label: "Gói 1 kg", amount: 1000, price: 25_000 },
  { id: "ice", label: "Bịch 40 viên", amount: 40, price: 12_000 },
  { id: "tea", label: "Gói 100 g", amount: 100, price: 40_000 },
  { id: "kumquat", label: "Bịch 20 quả", amount: 20, price: 18_000 },
  { id: "cup", label: "Lốc 50 cái", amount: 50, price: 40_000 },
  { id: "peach", label: "Hộp 12 miếng", amount: 12, price: 36_000 },
];
export const SHOP_OPEN = 6 * 60;
export const SHOP_CLOSE = 21 * 60;

/** Giá một gói trong ngày: lệch tối đa ±15% giá gốc, cố định theo số ngày, làm tròn 500đ. Ngày 1 = giá gốc. */
export function packPrice(p: Pack, day: number): number {
  if (day <= 1) return p.price;
  let t = (day * 2654435761 + p.id.charCodeAt(0) * 97 + p.id.length * 7919) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296; // 0–1
  return Math.max(500, Math.round((p.price * (0.85 + r * 0.3)) / 500) * 500);
}
