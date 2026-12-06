import { STOCK_MAX } from "../data/economy";
import { ensureToday } from "./DayStats";
import type { GameState } from "./GameState";
import { mergeLot } from "./Wholesale";

/**
 * Phase 54: Rang xay tại quán.
 * Tối hôm trước chọn "Dậy sớm rang cà phê" ở bảng Tổng kết ngày: mua hạt xanh (rẻ hơn hạt rang sẵn), cho vào máy rang nhỏ,
 * canh nhiệt độ và màu hạt rồi "ra lò" đúng lúc. Rang vừa hay rang đậm đều có vùng đẹp riêng; ra sớm thì hạt sống, ra muộn thì cháy.
 * Hạt rang đẹp thành một lô trong kho (cùng cách với hàng chợ đầu mối): ly pha bằng hạt này lên hạng.
 */
export type Level = "light" | "dark";
export type Result = "perfect" | "good" | "raw" | "burnt";

/** Một mẻ: hạt xanh 600 g ra 500 g hạt rang. Giá hạt xanh rẻ hơn gói hạt rang sẵn 110.000đ. */
export const GREEN_PRICE = 62_000;
export const BATCH_G = 500;
export const BATCH_MAX = 3;
/** Mỗi mẻ mất bao nhiêu phút đầu ngày. */
export const BATCH_MIN = 25;
/** Rang một mẻ từ 0 tới 100% mất bao nhiêu giây (người chơi canh để ra lò). */
export const ROAST_SEC = 7;

/** Vùng đẹp trên thang 0–1: perfect ⊂ good. Quá `burn` thì cháy. */
export const ZONES: Record<Level, { name: string; taste: string; perfect: [number, number]; good: [number, number]; burn: number }> = {
  light: { name: "Rang vừa", taste: "Thơm, chua nhẹ", perfect: [0.46, 0.58], good: [0.38, 0.68], burn: 0.9 },
  dark: { name: "Rang đậm", taste: "Đậm, đắng, thơm khói", perfect: [0.72, 0.82], good: [0.64, 0.88], burn: 0.92 },
};

const flag = (): boolean => { try { return sessionStorage.getItem("gpv.test.noroast") !== "1"; } catch { return true; } };

export class Roast {
  /** test các phase cũ tắt đi */
  enabled = flag();
  /** Hệ số giá nhập (Boot cung cấp). */
  costMul: () => number = () => 1;
  /** Điều kiện mở: uy tín Lv.3 (Boot cung cấp). */
  gate: () => boolean = () => true;

  constructor(private state: GameState) {}

  available(): boolean { return this.enabled && this.gate(); }
  get batches(): number { return this.state.value.roast?.batches ?? 0; }

  /** Giá một mẻ hạt xanh hôm nay (làm tròn 500đ). */
  price(): number { return Math.round((GREEN_PRICE * this.costMul()) / 500) * 500; }

  /** Ra lò ở vị trí pos (0–1) với kiểu rang level: kết quả. */
  judge(level: Level, pos: number): Result {
    const z = ZONES[level];
    if (pos > z.burn) return "burnt";
    if (pos >= z.perfect[0] && pos <= z.perfect[1]) return "perfect";
    if (pos >= z.good[0] && pos <= z.good[1]) return "good";
    return pos < z.good[0] ? "raw" : "burnt";
  }

  /** Trả tiền hạt xanh, rang xong thì nhập mẻ vào kho. Trả về false nếu không đủ tiền. */
  roast(level: Level, result: Result): boolean {
    const cost = this.price();
    if (this.state.value.money < cost) return false;
    this.state.update((s) => {
      s.money -= cost;
      s.stock ??= {};
      const before = s.stock.beans ?? 0;
      const after = Math.min(STOCK_MAX, before + BATCH_G);
      s.stock.beans = after;
      const add = after - before;
      // hạt đẹp thành lô lên hạng (perfect = rất ngon, good = ngon); hạt sống / cháy chỉ là hạt thường
      if (result === "perfect" || result === "good") {
        const w = (s.wholesale ??= { lots: {}, trips: 0 });
        mergeLot(w, "beans", add, result === "perfect" ? 2 : 1, 0, "roast");
      }
      const r = (s.roast ??= { batches: 0, perfect: 0, level: "light" });
      r.batches++;
      r.level = level;
      if (result === "perfect") r.perfect++;
      const t = ensureToday(s);
      t.cost = (t.cost ?? 0) + cost;
    });
    return true;
  }
}
