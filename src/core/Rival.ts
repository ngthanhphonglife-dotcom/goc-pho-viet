import type { GameState } from "./GameState";
import { currentLevel } from "./Reputation";

/**
 * Phase 56 — Quán đối diện.
 * Quán đông khách thì có người mở theo: anh Khang dựng ki-ốt "Phố Mới Coffee" ở vỉa hè bên kia đường.
 * Khai trương mua 1 tặng 1, rồi đồng giá… kéo bớt khách vãng lai (khách quen thì không). Người chơi giữ khách bằng
 * chất lượng (uy tín), khách quen, thẻ tích điểm, bánh quy tặng kèm. Cạnh tranh lành mạnh: không phá nhau,
 * có ngày hai quán bắt tay, mỗi quán một gu.
 */
export const RIVAL = {
  name: "Phố Mới Coffee",
  owner: "Khang",
  /** quán đông thì mới có người mở theo: từ ngày này, đủ uy tín Lv.3 */
  fromDay: 10, needRep: 3,
  /** thợ dựng ki-ốt bấy nhiêu ngày */
  buildDays: 2,
  /** phần khách vãng lai bị kéo qua bên kia */
  pull: { opening: 0.32, war: 0.28, normal: 0.15, friends: 0.05 },
  openingDays: 3, warDays: 4,
  /** các chuyện sau ngày khai trương (số ngày) */
  priceAt: 4, troubleAt: 8, peaceAt: 12, peaceLate: 20, peaceAgain: 10,
  card: { cost: 150_000, mul: 0.7 },
  cookie: { cost: 80_000, mul: 0.5 },
  /** uy tín càng cao, khách càng ít bỏ qua bên kia (mỗi cấp trên Lv.3) */
  repStep: 0.06,
  /** mỗi khách quen đã quen quán giữ chân thêm người khác */
  regStep: 0.03, regMax: 0.3,
};

export type RivalStage = "none" | "coming" | "open" | "friends";
export type Promo = "opening" | "war" | "normal" | "friends";
export interface RivalState {
  stage: RivalStage;
  /** ngày bắt đầu dựng ki-ốt, ngày khai trương, ngày bắt đầu đồng giá, ngày bắt tay */
  announced?: number; opened?: number; war?: number; friends?: number;
  card?: boolean;
  /** ngày đã tặng bánh quy */
  cookie?: number;
  /** khách vãng lai đã sang bên kia theo ngày (giữ 7 ngày gần nhất) */
  lost?: Record<number, number>;
  /** chuyện đã kể (id → ngày) */
  told?: Record<string, number>;
}

export class Rival {
  enabled = true;
  /** Boot: số khách quen đã quen quán. */
  regulars: () => number = () => 0;
  constructor(private state: GameState) {}

  private get r(): RivalState { return this.state.value.rival ?? { stage: "none" }; }
  private write(fn: (r: RivalState) => void): void { this.state.update((s) => { fn((s.rival ??= { stage: "none" })); }); }

  get stage(): RivalStage { return this.enabled ? this.r.stage : "none"; }
  get openedDay(): number | null { return this.r.opened ?? null; }
  get hasCard(): boolean { return !!this.r.card; }
  cookieToday(day: number): boolean { return this.r.cookie === day; }
  told(id: string): boolean { return this.r.told?.[id] !== undefined; }
  toldDay(id: string): number | null { return this.r.told?.[id] ?? null; }
  markTold(id: string, day: number): void { this.write((r) => { (r.told ??= {})[id] = day; }); }

  /** Sáng nay có người tới dựng ki-ốt không. */
  shouldAnnounce(day: number): boolean {
    return this.enabled && this.r.stage === "none" && day >= RIVAL.fromDay && currentLevel(this.state.value) >= RIVAL.needRep;
  }
  announce(day: number): void { this.write((r) => { r.stage = "coming"; r.announced = day; }); }
  /** Còn mấy ngày nữa khai trương. */
  daysLeft(day: number): number { return this.r.stage === "coming" ? Math.max(0, (this.r.announced ?? day) + RIVAL.buildDays - day) : 0; }
  /** Sang ngày mới: tới ngày thì khai trương. Trả về true nếu hôm nay khai trương. */
  maybeOpen(day: number): boolean {
    if (!this.enabled || this.r.stage !== "coming" || this.daysLeft(day) > 0) return false;
    this.write((r) => { r.stage = "open"; r.opened = day; });
    return true;
  }
  startWar(day: number): void { this.write((r) => { r.war = day; }); }
  makeFriends(day: number): void { this.write((r) => { r.stage = "friends"; r.friends = day; }); }

  /** Bên kia đang chạy chương trình gì. */
  promo(day: number): Promo | null {
    const r = this.r;
    if (!this.enabled || (r.stage !== "open" && r.stage !== "friends")) return null;
    if (r.stage === "friends") return "friends";
    if (day - (r.opened ?? day) < RIVAL.openingDays) return "opening";
    if (r.war !== undefined && day >= r.war && day - r.war < RIVAL.warDays) return "war";
    return "normal";
  }

  /** Các yếu tố giữ khách của quán mình (để hiện trong bảng). */
  defenses(day: number): { rep: number; regs: number; card: number; cookie: number } {
    const lv = currentLevel(this.state.value);
    return {
      rep: Math.max(0.4, 1 - RIVAL.repStep * Math.max(0, lv - RIVAL.needRep)),
      regs: 1 - Math.min(RIVAL.regMax, RIVAL.regStep * this.regulars()),
      card: this.r.card ? RIVAL.card.mul : 1,
      cookie: this.r.cookie === day ? RIVAL.cookie.mul : 1,
    };
  }
  /** Phần khách vãng lai sang bên kia lúc này (0–1). */
  pull(day: number): number {
    const p = this.promo(day);
    if (!p) return 0;
    const d = this.defenses(day);
    return RIVAL.pull[p] * d.rep * d.regs * d.card * d.cookie;
  }

  /** Một khách vừa sang bên kia. */
  lose(day: number): void {
    this.write((r) => { const l = (r.lost ??= {}); l[day] = (l[day] ?? 0) + 1; for (const k of Object.keys(l)) if (Number(k) < day - 6) delete l[Number(k)]; });
  }
  lostOn(day: number): number { return this.r.lost?.[day] ?? 0; }
  lostWeek(day: number): number { let n = 0; for (let d = day - 6; d <= day; d++) n += this.lostOn(d); return n; }

  buyCard(): void { this.write((r) => { r.card = true; }); }
  giveCookie(day: number): void { this.write((r) => { r.cookie = day; }); }

  /** Chuyện nào của quán đối diện tới lúc kể (theo thứ tự). */
  nextStory(day: number, helped: boolean, talked: boolean, solo: number | null): string | null {
    const r = this.r;
    if (!this.enabled) return null;
    if (r.stage === "coming" && !this.told("rival-coming")) return "rival-coming";
    if (r.stage !== "open") return null;
    const since = day - (r.opened ?? day);
    if (!this.told("rival-open")) return "rival-open";
    if (since >= RIVAL.priceAt && !this.told("rival-price")) return "rival-price";
    if (since >= RIVAL.troubleAt && !this.told("rival-trouble")) return "rival-trouble";
    if (this.told("rival-trouble")) {
      const at = helped || talked ? RIVAL.peaceAt : RIVAL.peaceLate;
      if (!this.told("rival-peace") && since >= at) return "rival-peace";
      if (this.told("rival-peace") && solo !== null && day - solo >= RIVAL.peaceAgain && !this.told("rival-peace2")) return "rival-peace2";
    }
    return null;
  }
}

/** Tên chương trình của quán đối diện. */
export const PROMO_TEXT: Record<Promo, string> = {
  opening: "Khai trương: mua 1 tặng 1",
  war: "Đồng giá 15K cả tuần",
  normal: "Bán bình thường",
  friends: "Bạn hàng: bên đó bán trà sữa, mình bán cà phê phin",
};
