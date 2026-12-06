import type { Recipe } from "../data/items";
import { INGREDIENTS } from "../data/items";
import { STOCK_MAX } from "../data/economy";
import { ensureToday } from "./DayStats";
import type { GameState } from "./GameState";

/**
 * Phase 53: Chợ đầu mối sáng sớm.
 * Tối hôm trước chọn "Dậy 5:00 đi chợ đầu mối" ở bảng Tổng kết ngày: hàng ở chợ rẻ và ngon hơn tạp hoá, đổi lại quán mở cửa muộn hơn.
 * Hàng chợ là một "lô" nằm trong kho: dùng trước, ly pha bằng nguyên liệu ngon thì lên hạng; hàng tươi để quá hạn thì hỏng.
 */

/** Một lô hàng chợ còn trong kho. grade 1 = ngon (ly trung bình thành ly ngon), 2 = rất ngon (ly dở cũng khá lên). exp = ngày cuối còn dùng được, 0 = để lâu. */
export interface Lot { n: number; grade: 1 | 2; exp: number; src?: "roast" }
export interface WholesaleState { lots: Record<string, Lot>; trips: number }

export interface Good {
  id: string;
  /** nguyên liệu trong kho */
  ing: string;
  name: string;
  /** dòng mô tả: vì sao ngon, hạn dùng */
  note: string;
  amount: number;
  label: string;
  price: number;
  grade: 1 | 2;
  /** số ngày dùng được tính cả ngày mua; 0 = để lâu */
  shelf: number;
}

/** Hàng ở chợ đầu mối. Giá tạp hoá để so: hạt 110.000, sữa 36.000, tắc 18.000, cam 42.000, bánh mì 40.000. */
export const GOODS: Good[] = [
  { id: "beans-tn", ing: "beans", name: "Hạt Tây Nguyên rang đậm", note: "Đậm, đắng, thơm khói · để lâu được", amount: 500, label: "Gói 500 g", price: 98_000, grade: 1, shelf: 0 },
  { id: "beans-cd", ing: "beans", name: "Hạt Cầu Đất thơm", note: "Thơm, chua nhẹ, rất ngon · để lâu được", amount: 500, label: "Gói 500 g", price: 130_000, grade: 2, shelf: 0 },
  { id: "milk-fresh", ing: "milk", name: "Sữa tươi mới vắt", note: "Tươi trong ngày · dùng trong 2 ngày", amount: 1000, label: "Hộp 1 lít", price: 26_000, grade: 1, shelf: 2 },
  { id: "kumquat-fresh", ing: "kumquat", name: "Tắc vườn mới hái", note: "Thơm, nhiều nước · dùng trong 2 ngày", amount: 20, label: "Bịch 20 quả", price: 14_000, grade: 1, shelf: 2 },
  { id: "orange-fresh", ing: "orange", name: "Cam sành mới hái", note: "Ngọt, mọng nước · dùng trong 2 ngày", amount: 12, label: "Túi 12 trái", price: 34_000, grade: 1, shelf: 2 },
  { id: "bread-hot", ing: "bread", name: "Bánh mì lò sáng nay", note: "Giòn thơm · chỉ dùng trong ngày", amount: 10, label: "Túi 10 ổ", price: 32_000, grade: 1, shelf: 1 },
];

/** Đi chợ mất bao nhiêu phút đầu ngày (06:00 → 06:45), mỗi lần mặc cả thêm 10 phút, tối đa 2 lần. */
export const TRIP_MIN = 45;
export const HAGGLE_MIN = 10;
export const HAGGLE_MAX = 2;
export const HAGGLE_OFF = 0.1;
/** Xác suất mặc cả được giảm giá (vừa phải: không thành thì giá vẫn như cũ). */
const HAGGLE_CHANCE = 65;

/** Gộp một lô mới vào lô cùng nguyên liệu: hạng cao hơn thắng, hạn gần hơn thắng. */
export function mergeLot(w: WholesaleState, ing: string, n: number, grade: 1 | 2, exp: number, src?: "roast"): void {
  const old = w.lots[ing];
  if (!old || old.n <= 0) { w.lots[ing] = { n, grade, exp, ...(src ? { src } : {}) }; return; }
  const better = grade > old.grade;
  const keep = better ? src : old.src;
  w.lots[ing] = { n: old.n + n, grade: Math.max(old.grade, grade) as 1 | 2, exp: old.exp && exp ? Math.min(old.exp, exp) : old.exp || exp, ...(keep ? { src: keep } : {}) };
}

const flag = (): boolean => { try { return sessionStorage.getItem("gpv.test.nowholesale") !== "1"; } catch { return true; } };

export class Wholesale {
  /** test các phase cũ tắt đi */
  enabled = flag();
  /** Hệ số giá nhập đang lên / xuống do chuyện đời sống (Boot cung cấp). */
  costMul: () => number = () => 1;
  /** Điều kiện mở: đã mở chợ Hiên Nhà (Boot cung cấp). */
  gate: () => boolean = () => true;

  constructor(private state: GameState) {}

  /** Tối nay có chọn được đi chợ không. */
  available(): boolean { return this.enabled && this.gate(); }

  get data(): WholesaleState { return this.state.value.wholesale ?? { lots: {}, trips: 0 }; }
  lotOf(ing: string): Lot | null { const l = this.data.lots[ing]; return l && l.n > 0 ? l : null; }
  get trips(): number { return this.data.trips; }

  /** Giá một gói hôm nay (làm tròn 500đ), có thể đã mặc cả. */
  price(g: Good, haggled = false): number {
    const p = g.price * this.costMul() * (haggled ? 1 - HAGGLE_OFF : 1);
    return Math.round(p / 500) * 500;
  }

  /** Mặc cả lần thứ k (0, 1) cho món g ở ngày day: có được giảm không. Cố định theo ngày để không "dò" bằng cách thử lại. */
  haggleWins(g: Good, k: number, day = this.state.value.day): boolean {
    let h = day * 31 + k * 17;
    for (const c of g.id) h = (h * 33 + c.charCodeAt(0)) % 9973;
    return h % 100 < HAGGLE_CHANCE;
  }

  /** Mua: cart = { mã hàng: số gói }, off = các mã đã mặc cả được. Trả về tổng tiền, hoặc 0 nếu giỏ trống / không đủ tiền. */
  buy(cart: Record<string, number>, off: Record<string, boolean> = {}): number {
    const items = GOODS.flatMap((g) => {
      const n = cart[g.id];
      return typeof n === "number" && Number.isFinite(n) && n > 0 ? [{ g, n: Math.min(20, Math.floor(n)) }] : [];
    });
    const total = items.reduce((t, x) => t + x.n * this.price(x.g, !!off[x.g.id]), 0);
    if (total <= 0 || total > this.state.value.money) return 0;
    const day = this.state.value.day;
    this.state.update((s) => {
      s.money -= total;
      s.stock ??= {};
      const w = (s.wholesale ??= { lots: {}, trips: 0 });
      for (const { g, n } of items) {
        const before = s.stock[g.ing] ?? 0;
        const after = Math.min(STOCK_MAX, before + n * g.amount);
        s.stock[g.ing] = after;
        const add = after - before;
        const exp = g.shelf > 0 ? day + g.shelf - 1 : 0;
        mergeLot(w, g.ing, add, g.grade, exp);
      }
      const t = ensureToday(s);
      t.cost = (t.cost ?? 0) + total;
    });
    return total;
  }

  /** Về quán: ghi một chuyến đi chợ. */
  finishTrip(): void { this.state.update((s) => { const w = (s.wholesale ??= { lots: {}, trips: 0 }); w.trips++; }); }

  /** Ly này pha bằng nguyên liệu chợ thì lên hạng. Cần lô đủ cho một ly. Trả về chất lượng mới (1–3). */
  lift(r: Recipe, q: number): number {
    let g = 0;
    // hạt tự rang (Phase 54) lên hạng kể cả khi tắt chợ đầu mối
    for (const [id, n] of Object.entries(r.needs)) { const l = this.lotOf(id); if (l && l.n >= n && (this.enabled || l.src === "roast")) g = Math.max(g, l.grade); }
    if (g >= 2 && q >= 1) return Math.min(3, q + 1);
    if (g === 1 && q === 2) return 3;
    return q;
  }

  /** Pha một ly: trừ phần nguyên liệu chợ trước (dùng hàng tươi trước hàng để lâu). */
  take(r: Recipe): void {
    const w = this.state.value.wholesale;
    if (!w) return;
    this.state.update((s) => {
      for (const [id, n] of Object.entries(r.needs)) {
        const l = s.wholesale?.lots[id];
        if (l) { l.n = Math.max(0, l.n - n); if (l.n <= 0) delete s.wholesale!.lots[id]; }
      }
    });
  }

  /** Sang ngày mới: lô tươi quá hạn thì hỏng (bỏ khỏi kho). Trả về những thứ đã hỏng. */
  spoil(day: number): { ing: string; name: string; unit: string; n: number }[] {
    const w = this.state.value.wholesale;
    if (!w) return [];
    const bad = Object.entries(w.lots).filter(([, l]) => l.exp > 0 && l.exp < day);
    if (!bad.length) return [];
    const out: { ing: string; name: string; unit: string; n: number }[] = [];
    this.state.update((s) => {
      for (const [id, l] of bad) {
        const have = s.stock?.[id] ?? 0, lost = Math.min(have, l.n);
        if (s.stock) s.stock[id] = have - lost;
        delete s.wholesale!.lots[id];
        const i = INGREDIENTS.find((x) => x.id === id);
        if (lost > 0 && i) out.push({ ing: id, name: i.name, unit: i.unit, n: lost });
      }
    });
    return out;
  }
}
