/** Mùa và sự kiện (Phase 20). Một năm trong game = 28 ngày: Thu → Đông → Xuân → Hạ, mỗi mùa 7 ngày. */
export type SeasonId = "thu" | "dong" | "xuan" | "ha";
export type EventId = "hoasua" | "trungthu" | "tet";
export type Deco = "flags" | "lanterns" | "tet";

export const SEASON_DAYS = 7;
export const YEAR_DAYS = 28;

export interface SeasonDef {
  id: SeasonId;
  name: string;
  blurb: string;
  /** Thời tiết đặc trưng (hiện trong Lịch mùa). */
  weather: string;
  /** Lệch nhiệt độ so với mùa thu (°C). */
  temp: number;
  /** Hệ số lượng khách của mùa. */
  rate: number;
  /** Món chỉ bán trong mùa. */
  recipe: string;
  /** Lớp màu phủ nhẹ lên phố: [màu, độ đậm]. */
  tint: [number, number];
  /** Cánh hoa / lá bay (màu), null = không có. */
  petals: number | null;
  /** Ngưỡng dự báo: sáng nắng < m; chiều/tối: nắng < a, mây < b, mưa nhẹ < c, còn lại mưa lớn. */
  wx: { m: number; a: number; b: number; c: number };
}

export const SEASONS: SeasonDef[] = [
  { id: "thu", name: "Mùa thu", blurb: "Lá vàng rơi khắp phố, trời mát.", weather: "Nắng nhẹ, thỉnh thoảng mưa chiều", temp: 0, rate: 1, recipe: "com",
    tint: [0xffffff, 0], petals: 0xe0a640, wx: { m: 0.72, a: 0.5, b: 0.75, c: 0.9 } },
  { id: "dong", name: "Mùa đông", blurb: "Trời se lạnh, khách thích đồ nóng.", weather: "Nhiều mây, lạnh, ít mưa to", temp: -8, rate: 0.92, recipe: "cacao",
    tint: [0x9fb4d6, 0.1], petals: null, wx: { m: 0.45, a: 0.3, b: 0.75, c: 0.93 } },
  { id: "xuan", name: "Mùa xuân", blurb: "Hoa đào nở, phố xá rộn ràng.", weather: "Ấm dần, hay có mưa phùn", temp: -3, rate: 1.05, recipe: "muttac",
    tint: [0xffc7d6, 0.05], petals: 0xf7a8bd, wx: { m: 0.6, a: 0.4, b: 0.65, c: 0.95 } },
  { id: "ha", name: "Mùa hạ (mùa mưa)", blurb: "Bằng lăng nở tím phố; sáng nắng gắt, chiều hay mưa rào.", weather: "Nóng; chiều và tối mưa nhiều", temp: 2, rate: 1.08, recipe: "trasua",
    tint: [0xffe7a8, 0.05], petals: 0xb58ad8, wx: { m: 0.7, a: 0.3, b: 0.45, c: 0.72 } },
];

export interface EventDef {
  id: EventId;
  name: string;
  /** Ngày trong năm (1–28), tính cả hai đầu. */
  from: number;
  to: number;
  blurb: string;
  /** Hệ số lượng khách trong sự kiện. */
  rate: (minute: number) => number;
  effect: string;
  /** Quà nhận một lần mỗi năm. */
  gift: { money?: number; reputation?: number; decor?: string; text: string };
  deco: Deco;
  /** Đồ trang trí chỉ bán trong sự kiện. */
  decor: string;
}

const H = (h: number) => h * 60;
export const EVENTS: EventDef[] = [
  { id: "hoasua", name: "Lễ hội Hiên Nhà", from: 5, to: 6, blurb: "Cả phố treo cờ, bà con đi chơi hội.", rate: () => 1.3, effect: "Khách đông hơn 30% cả ngày",
    gift: { reputation: 5, text: "+5 uy tín" }, deco: "flags", decor: "fest_flag" },
  { id: "trungthu", name: "Tết Trung Thu", from: 7, to: 7, blurb: "Đêm rước đèn, trẻ con ra phố.", rate: (m) => (m >= H(17) ? 1.5 : 1.1), effect: "Khách +10% ban ngày, +50% từ 17:00",
    gift: { decor: "star_lantern", text: "1 đèn ông sao" }, deco: "lanterns", decor: "star_lantern" },
  { id: "tet", name: "Tết Nguyên Đán", from: 15, to: 17, blurb: "Ba ngày Tết, phố treo đèn lồng đỏ.", rate: () => 1.4, effect: "Khách đông hơn 40% cả ngày",
    gift: { money: 100_000, text: "lì xì 100.000đ" }, deco: "tet", decor: "peach_branch" },
];

/** Test các phase cũ tắt mùa (qua sessionStorage) → luôn là mùa thu, không có sự kiện. */
let enabled = (() => { try { return sessionStorage.getItem("gpv.test.noseason") !== "1"; } catch { return true; } })();
export const seasonsOn = (): boolean => enabled;
export const setSeasonsOn = (on: boolean): void => { enabled = on; };

/** Ngày trong năm (1–28). */
export const dayOfYear = (day: number): number => ((Math.max(1, day) - 1) % YEAR_DAYS) + 1;
export const yearOf = (day: number): number => Math.floor((Math.max(1, day) - 1) / YEAR_DAYS) + 1;
export function seasonOf(day: number): SeasonDef {
  return enabled ? SEASONS[Math.floor((dayOfYear(day) - 1) / SEASON_DAYS)] : SEASONS[0];
}
/** Ngày thứ mấy của mùa (1–7). */
export const dayInSeason = (day: number): number => ((dayOfYear(day) - 1) % SEASON_DAYS) + 1;
export function eventOf(day: number): EventDef | null {
  if (!enabled) return null;
  const d = dayOfYear(day);
  return EVENTS.find((e) => d >= e.from && d <= e.to) ?? null;
}
export const season = (id: SeasonId): SeasonDef => SEASONS.find((s) => s.id === id)!;
