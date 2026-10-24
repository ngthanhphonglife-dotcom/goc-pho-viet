import type { GameState } from "./GameState";

/**
 * Phase 48 — Hội chợ cuối tuần.
 * Tối Chủ Nhật (16:00–22:00) phố Hiên Nhà thành phố đi bộ: xe cộ tạm tránh, hàng xóm dựng gian hàng dưới đường,
 * có gian trò chơi (ném vòng, đoán món). Quán đăng ký gian riêng thì khách đông hẳn; cuối buổi ban tổ chức trao giải bằng uy tín.
 * Trò chơi miễn phí, thắng bằng khéo tay / hiểu biết; phần thưởng là vé hội chợ và uy tín — không có tiền thật, không may rủi.
 */
export const FAIR = {
  firstDay: 7, from: 16 * 60, to: 22 * 60,
  fee: 50_000,
  /** khách đông hơn khi có hội chợ: có gian riêng / không có */
  rateReg: 1.6, rateOpen: 1.15,
  plays: 3,
  /** giải "Gian hàng được yêu thích" */
  favCups: 12, favHappy: 0.7, favRep: 5, thanksRep: 1,
  /** giải "Khéo tay" theo vé */
  ticketsPrize: 4, ticketsRep: 2,
};

export type FairGame = "vong" | "doan";
export interface FairDay { reg?: boolean; plays?: number; tickets?: number; cups?: number; happy?: number; done?: boolean; best?: Partial<Record<FairGame, number>> }
export interface FairState { days?: Record<string, FairDay>; won?: number; postponed?: number[] }
export interface FairResult { fav: boolean; rep: number; cups: number; happy: number; tickets: number; skill: boolean; reg: boolean }

export class Fair {
  enabled = true;
  /** Boot: hôm đó có bão không (hoãn hội chợ). */
  stormy: (day: number) => boolean = () => false;
  constructor(private state: GameState) {}

  private get s(): FairState { return this.state.value.fair ?? {}; }
  private write(fn: (f: FairState) => void): void { this.state.update((s) => { fn((s.fair ??= {})); }); }
  day(d: number): FairDay { return this.s.days?.[d] ?? {}; }
  private wday(d: number, fn: (x: FairDay) => void): void {
    this.write((f) => { f.days ??= {}; fn((f.days[d] ??= {})); for (const k of Object.keys(f.days)) if (Number(k) < d - 21) delete f.days[k]; });
  }

  /** Chủ Nhật từ ngày 7 có hội chợ (bão thì hoãn). */
  isFairDay(d: number): boolean { return this.enabled && d >= FAIR.firstDay && d % 7 === 0 && !this.stormy(d); }
  postponed(d: number): boolean { return this.enabled && d >= FAIR.firstDay && d % 7 === 0 && this.stormy(d); }
  /** Ngày hội chợ tới gần nhất (kể cả hôm nay). */
  next(d: number): number { let x = Math.max(d, FAIR.firstDay); while (x % 7 !== 0) x++; return x; }
  active(d: number, m: number): boolean { return this.isFairDay(d) && m >= FAIR.from && m < FAIR.to; }
  /** Hội chợ đã tàn (sau 22:00 của ngày hội chợ). */
  over(d: number, m: number): boolean { return this.isFairDay(d) && m >= FAIR.to; }

  registered(d: number): boolean { return !!this.day(d).reg; }
  /** Đăng ký gian hàng cho hội chợ ngày d (trừ tiền ở Boot). */
  registerBlocked(d: number, today: number, minute: number, money: number): string | null {
    if (!this.isFairDay(d)) return this.postponed(d) ? "Hội chợ hoãn vì bão." : "Hôm đó không có hội chợ.";
    if (this.registered(d)) return "Đã đăng ký gian hàng rồi.";
    if (d < today || d - today > 6 || (d === today && minute >= FAIR.to)) return "Chưa tới lúc đăng ký.";
    if (money < FAIR.fee) return "Chưa đủ tiền phí gian hàng.";
    return null;
  }
  register(d: number): void { this.wday(d, (x) => { x.reg = true; }); }

  rateMul(d: number, m: number): number { return this.active(d, m) ? (this.registered(d) ? FAIR.rateReg : FAIR.rateOpen) : 1; }
  /** Bán được một ly trong giờ hội chợ (chỉ tính cho gian đã đăng ký). */
  sale(d: number, happy: boolean): void { if (this.registered(d)) this.wday(d, (x) => { x.cups = (x.cups ?? 0) + 1; if (happy) x.happy = (x.happy ?? 0) + 1; }); }

  playsLeft(d: number): number { return Math.max(0, FAIR.plays - (this.day(d).plays ?? 0)); }
  /** Chơi xong một lượt: điểm 0–3 → vé (bằng điểm). */
  played(d: number, g: FairGame, score: number): number {
    const t = Math.max(0, Math.min(3, Math.round(score)));
    this.wday(d, (x) => { x.plays = (x.plays ?? 0) + 1; x.tickets = (x.tickets ?? 0) + t; x.best ??= {}; x.best[g] = Math.max(x.best[g] ?? 0, t); });
    return t;
  }

  /** Cuối buổi: trao giải (một lần). Trả về kết quả để Boot cộng uy tín và báo. */
  award(d: number): FairResult | null {
    const x = this.day(d);
    if (x.done || !this.isFairDay(d)) return null;
    const cups = x.cups ?? 0, happy = x.happy ?? 0, tickets = x.tickets ?? 0, reg = !!x.reg;
    const fav = reg && cups >= FAIR.favCups && happy / Math.max(1, cups) >= FAIR.favHappy;
    const skill = tickets >= FAIR.ticketsPrize;
    const rep = (fav ? FAIR.favRep : reg ? FAIR.thanksRep : 0) + (skill ? FAIR.ticketsRep : 0);
    this.wday(d, (y) => { y.done = true; });
    if (fav) this.write((f) => { f.won = (f.won ?? 0) + 1; });
    return { fav, rep, cups, happy, tickets, skill, reg };
  }
  get won(): number { return this.s.won ?? 0; }
}

/** Ném vòng: vị trí kim chạy qua lại 0–1; trúng khi nằm trong vùng giữa. */
export const RING = { zone: [0.4, 0.6] as [number, number], speed: 1.25, throws: 3 };
export const ringHit = (pos: number) => pos >= RING.zone[0] && pos <= RING.zone[1];
