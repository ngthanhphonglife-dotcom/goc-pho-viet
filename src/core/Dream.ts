import type { GameState } from "./GameState";
import { currentLevel, levelInfo } from "./Reputation";

/**
 * Phase 50 — Giấc mơ có mặt bằng.
 * Mặt bằng "CHO THUÊ" trên phố Hiên Nhà: đủ uy tín, đã đăng ký hộ kinh doanh và dành dụm đủ tiền thì ký hợp đồng thuê,
 * thợ sửa sang 2 ngày, rồi khai trương quán có chỗ ngồi. Khai trương là màn kết của câu chuyện; sau đó vẫn chơi tiếp:
 * quán đông hơn, khách ngồi lâu hơn, mỗi tuần trả tiền thuê mặt bằng.
 */
export const DREAM = {
  /** 0.101.36: hạ xuống Lv.2 (45 điểm uy tín) vì mở mặt bằng quá khó. 0.85.9: giữ Lv.3, hạ tiền xuống 2.000.000đ. Phase 65: mở quán sớm hơn (trước là Lv.4) và rẻ hơn (trước cọc 4.800.000đ + sửa 3.200.000đ, thuê 600.000đ/tuần) */
  needRep: 2,
  /** cọc + sửa sang: tổng 2 triệu (0.85.9 hạ từ 5 triệu) */
  deposit: 1_300_000, renovate: 700_000,
  rent: 400_000,
  buildDays: 2,
  /** khách đông hơn / kiên nhẫn hơn khi đã có quán */
  rate: 1.25, patience: 1.3,
  /** riêng ngày khai trương khách đông hơn nữa */
  openingRate: 1.5,
  paper: "biz" as const,
};
export const DREAM_COST = DREAM.deposit + DREAM.renovate;

export type DreamStage = "dream" | "signed" | "open";
export interface DreamState { stage: DreamStage; signed?: number; opened?: number; ended?: boolean; owed?: number; paidWeek?: number }
export interface Req { id: "rep" | "paper" | "money"; text: string; ok: boolean }

export class Dream {
  enabled = true;
  /** Boot: đã có giấy đăng ký hộ kinh doanh chưa. */
  hasPaper: () => boolean = () => false;
  constructor(private state: GameState) {}

  private get d(): DreamState { return this.state.value.dream ?? { stage: "dream" }; }
  private write(fn: (d: DreamState) => void): void { this.state.update((s) => { fn((s.dream ??= { stage: "dream" })); }); }

  get stage(): DreamStage { return this.d.stage; }
  get open(): boolean { return this.enabled && this.d.stage === "open"; }
  get ended(): boolean { return !!this.d.ended; }
  get signedDay(): number | null { return this.d.signed ?? null; }
  get openedDay(): number | null { return this.d.opened ?? null; }
  get owed(): number { return this.d.owed ?? 0; }

  /** Điều kiện để ký hợp đồng thuê. */
  reqs(): Req[] {
    const s = this.state.value;
    return [
      { id: "rep", text: `Uy tín Lv.${DREAM.needRep} — ${levelInfo(DREAM.needRep).name}`, ok: currentLevel(s) >= DREAM.needRep },
      { id: "paper", text: "Đã đăng ký hộ kinh doanh ở Uỷ ban phường", ok: this.hasPaper() },
      { id: "money", text: `Dành dụm đủ ${(DREAM_COST / 1_000_000).toLocaleString("vi-VN")} triệu (cọc 2 tháng + sửa sang)`, ok: s.money >= DREAM_COST },
    ];
  }
  get signBlocked(): string | null {
    if (!this.enabled) return "Chưa mở.";
    if (this.d.stage !== "dream") return "Đã ký hợp đồng rồi.";
    const miss = this.reqs().find((r) => !r.ok);
    return miss ? "Chưa đủ: " + miss.text : null;
  }
  sign(day: number): void { this.write((d) => { d.stage = "signed"; d.signed = day; }); }

  /** Còn bao nhiêu ngày sửa sang (0 = xong, khai trương được). */
  daysLeft(day: number): number { return this.d.stage === "signed" ? Math.max(0, (this.d.signed ?? day) + DREAM.buildDays - day) : 0; }
  get openBlocked(): string | null {
    if (this.d.stage !== "signed") return this.d.stage === "open" ? "Quán đã khai trương rồi." : "Chưa ký hợp đồng thuê.";
    const left = this.daysLeft(this.state.value.day);
    return left > 0 ? `Thợ còn sửa sang ${left} ngày nữa.` : null;
  }
  openShop(day: number): void { this.write((d) => { d.stage = "open"; d.opened = day; d.paidWeek = day; }); }
  markEnded(): void { this.write((d) => { d.ended = true; }); }

  rateMul(day: number): number { return !this.open ? 1 : this.d.opened === day ? DREAM.openingRate : DREAM.rate; }
  get patienceMul(): number { return this.open ? DREAM.patience : 1; }

  /** Sáng thứ Hai: trả tiền thuê mặt bằng tuần trước. Trả về số tiền trả được và còn nợ. */
  rentDue(day: number, money: number): { paid: number; owed: number } | null {
    if (!this.open || day % 7 !== 1 || (this.d.paidWeek ?? 0) >= day) return null;
    const need = DREAM.rent + this.owed, paid = Math.min(money, need);
    this.write((d) => { d.paidWeek = day; d.owed = need - paid; });
    return { paid, owed: need - paid };
  }
}
