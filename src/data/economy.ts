import { PACKS, RECIPES, slotsOn, type Recipe } from "./items";

/**
 * Kinh tế & cân bằng (Phase 24): các con số chung của cả game nằm ở đây.
 * Bảng giá vốn / giá bán tính thẳng từ công thức và giá gói ở tạp hoá, nên không bao giờ lệch nhau.
 */

/** Tiền không bao giờ âm, không lẻ, không vượt mức này. */
export const MONEY_MAX = 999_999_999;
export const REPUTATION_MAX = 9_999;
/** Kho mỗi nguyên liệu tối đa. */
export const STOCK_MAX = 99_999;
/** Mỗi lần mua tối đa bấy nhiêu gói một loại. */
export const CART_MAX = 99;

/** Số khách tối đa mỗi phút thật (dù cộng bao nhiêu ưu đãi) — một người pha không thể nhanh hơn. */
export const RATE_MAX = 6;
/** Tổng các ưu đãi "khách đông hơn" (menu, trang trí, giấy tờ, khu phố, chỗ bán, mùa, lễ hội) nhân lại tối đa bấy nhiêu lần. */
export const BONUS_MAX = 2.2;
/** Uy tín kiếm được từ bán hàng mỗi ngày tối đa (thưởng nhiệm vụ, câu chuyện, hoàng hôn… không tính vào đây). */
export const REP_SALES_DAILY = 12;

/** Gộp các hệ số khách: nhân lại rồi chặn trần. */
export function bonusOf(parts: number[], max = BONUS_MAX): number {
  let m = 1;
  for (const p of parts) if (Number.isFinite(p) && p > 0) m *= p;
  return Math.min(max, m);
}
/** Số khách mỗi phút sau khi tính ưu đãi và chặn trần. */
export function finalRate(base: number, parts: number[], max = RATE_MAX, bonusMax = BONUS_MAX): number {
  if (!(base > 0)) return 0;
  return Math.min(max, base * bonusOf(parts, bonusMax));
}

/** Giá vốn một đơn vị nguyên liệu theo giá gốc ở tạp hoá. */
export function unitCost(id: string): number {
  const p = PACKS.find((x) => x.id === id);
  return p ? p.price / p.amount : 0;
}
/** Giá vốn một ly (làm tròn 100đ). */
export function costOf(r: Recipe): number {
  return Math.round(Object.entries(r.needs).reduce((s, [id, n]) => s + unitCost(id) * n, 0) / 100) * 100;
}
export interface PriceRow { id: string; name: string; price: number; cost: number; profit: number; margin: number }
/** Bảng giá vốn / giá bán / lãi của mọi món. */
export function priceTable(): PriceRow[] {
  return RECIPES.filter((r) => !r.slot || slotsOn()).map((r) => { const cost = costOf(r); return { id: r.id, name: r.name, price: r.price, cost, profit: r.price - cost, margin: Math.round(((r.price - cost) / r.price) * 100) }; });
}

/** Làm sạch số tiền: số nguyên, 0 … MONEY_MAX. Số hỏng (NaN, vô cực) → giữ số cũ. */
export function cleanMoney(v: unknown, fallback = 0): number {
  if (typeof v !== "number" || !Number.isFinite(v)) return Math.min(MONEY_MAX, Math.max(0, Math.round(fallback) || 0));
  return Math.min(MONEY_MAX, Math.max(0, Math.round(v)));
}
export function cleanReputation(v: unknown, fallback = 0): number {
  if (typeof v !== "number" || !Number.isFinite(v)) return Math.min(REPUTATION_MAX, Math.max(0, Math.round(fallback) || 0));
  return Math.min(REPUTATION_MAX, Math.max(0, Math.round(v)));
}

/** Chi phí cố định mỗi ngày có mở bán (điện, nước, vệ sinh, gửi xe) theo cấp quầy 1–4. Ngày không bán ly nào thì không tính. */
export const UPKEEP = [0, 25_000, 50_000, 90_000, 140_000];
export function upkeepOf(stallLevel: number, cups: number): number {
  return cups > 0 ? UPKEEP[Math.min(4, Math.max(1, Math.round(stallLevel)))] : 0;
}
