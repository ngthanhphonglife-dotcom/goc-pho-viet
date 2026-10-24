import type { GameState } from "./GameState";
import { currentLevel, levelInfo } from "./Reputation";

/**
 * Phase 44 — Đơn giao hàng qua ứng dụng giao đồ ăn (tên hư cấu: "ĂnNgay").
 * Đăng ký bán trên ứng dụng (uy tín Lv.2). Từ 07:00 đến 21:00 có đơn mới: vài món, giờ shipper tới lấy.
 * Nhận đơn thì pha sẵn lên khay; tới giờ shipper đứng chờ ở quầy, tự lấy món trên khay. Thiếu món quá lâu thì shipper huỷ đơn.
 * Tiền về ví sau khi trừ phí ứng dụng. Số sao (theo độ ngon, đúng giờ) quyết định có nhiều đơn hay ít.
 */
export const APP = {
  name: "ĂnNgay",
  /** Phí ứng dụng (phần trăm tiền món). */
  fee: 0.2,
  needRep: 2,
  /** Tối đa bấy nhiêu đơn đang mở (chờ nhận + đã nhận + shipper đang chờ). */
  maxActive: 2,
  hours: [7 * 60, 21 * 60] as [number, number],
  /** Số đơn trung bình mỗi giờ game khi đánh giá 4 sao. */
  perHour: 0.7,
  /** Đơn chưa nhận tự huỷ sau bấy nhiêu phút. */
  offer: 12,
  /** Shipper tới sớm nhất / muộn nhất sau khi có đơn (phút). */
  lead: [40, 70] as [number, number],
  /** Shipper chờ tối đa bấy nhiêu phút rồi huỷ đơn. */
  wait: 15,
  /** Shipper tới mà phải chờ quá bấy nhiêu phút thì trừ một sao. */
  late: 5,
};

export type DState = "offer" | "accepted" | "waiting" | "done" | "failed" | "declined" | "expired";
export interface DOrder { id: number; items: string[]; offerAt: number; pickup: number; state: DState; stars?: number; paid?: number }
export interface DeliveryState { on: boolean; next: number; orders: DOrder[]; ratings: number[] }
/** Số liệu đơn giao trong ngày. */
export interface DeliveryDay { orders: number; paid: number; fee: number; failed: number }

export class Delivery {
  rng: () => number = Math.random;
  constructor(private state: GameState) {}

  private get d(): DeliveryState { return this.state.value.delivery ?? { on: false, next: 1, orders: [], ratings: [] }; }
  private write(fn: (d: DeliveryState) => void): void { this.state.update((s) => { const d = (s.delivery ??= { on: false, next: 1, orders: [], ratings: [] }); fn(d); }); }

  get on(): boolean { return this.d.on; }
  get orders(): DOrder[] { return this.d.orders; }
  get open(): DOrder[] { return this.d.orders.filter((o) => o.state === "offer" || o.state === "accepted" || o.state === "waiting"); }
  get(id: number): DOrder | undefined { return this.d.orders.find((o) => o.id === id); }
  /** Điểm trung bình 20 đánh giá gần nhất (null = chưa có). */
  get rating(): number | null { const r = this.d.ratings.slice(-20); return r.length ? Math.round((r.reduce((a, b) => a + b, 0) / r.length) * 10) / 10 : null; }
  get ratingCount(): number { return this.d.ratings.length; }
  /** Đánh giá cao thì ứng dụng đưa quán lên trên, nhiều đơn hơn. */
  get demandMul(): number { const r = this.rating ?? 4.5; return r >= 4.7 ? 1.3 : r >= 4 ? 1 : r >= 3 ? 0.6 : 0.3; }

  get joinBlocked(): string | null {
    if (this.on) return "Đã mở bán trên " + APP.name;
    if (currentLevel(this.state.value) < APP.needRep) return `Cần uy tín Lv.${APP.needRep} — ${levelInfo(APP.needRep).name}`;
    return null;
  }
  join(): string | null { const why = this.joinBlocked; if (why) return why; this.write((d) => { d.on = true; }); return null; }
  pause(on: boolean): void { this.write((d) => { d.on = on; }); }

  /** Có đơn mới (vài món, giờ lấy). */
  offer(items: string[], now: number): DOrder {
    const [a, b] = APP.lead;
    const o: DOrder = { id: this.d.next, items, offerAt: now, pickup: now + Math.round(a + this.rng() * (b - a)), state: "offer" };
    this.write((d) => { d.next++; d.orders = [...d.orders.filter((x) => x.state === "offer" || x.state === "accepted" || x.state === "waiting" || x.offerAt > now - 1440), o].slice(-30); });
    return o;
  }
  set(id: number, st: DState, extra: Partial<DOrder> = {}): void {
    this.write((d) => { const o = d.orders.find((x) => x.id === id); if (o) Object.assign(o, { state: st, ...extra }); });
  }
  accept(id: number): boolean { const o = this.get(id); if (!o || o.state !== "offer") return false; this.set(id, "accepted"); return true; }
  decline(id: number): boolean { const o = this.get(id); if (!o || o.state !== "offer") return false; this.set(id, "declined"); return true; }
  rate(stars: number): void { this.write((d) => { d.ratings = [...d.ratings, stars].slice(-50); }); }
  /** Sang ngày mới: đơn còn dở thì ứng dụng tự huỷ (không trừ sao). */
  clearOpen(): void { this.write((d) => { for (const o of d.orders) if (o.state === "offer" || o.state === "accepted" || o.state === "waiting") o.state = "expired"; }); }

  /** Số sao cho một đơn: theo chất lượng trung bình các món và việc shipper phải chờ. */
  static stars(qualities: number[], waited: number): number {
    const avg = qualities.reduce((a, b) => a + b, 0) / Math.max(1, qualities.length);
    let s = avg >= 2.7 ? 5 : avg >= 2 ? 4 : 3;
    if (waited > APP.late) s -= 1;
    return Math.max(1, s);
  }
}
