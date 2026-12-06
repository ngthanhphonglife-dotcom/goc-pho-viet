import { EVENTS, SEASONS, dayOfYear, seasonsOn, type EventDef, type EventId, type SeasonDef, type SeasonId } from "../data/seasons";
import { formatMoney, type GameState, type GameStateData } from "./GameState";
import type { Seasons } from "./Seasons";

/**
 * Phase 63 — Nhiệm vụ sự kiện theo mùa và ngày lễ.
 * Mỗi sự kiện (Lễ hội Hiên Nhà, Trung Thu, Tết) và mỗi mùa có một bộ nhiệm vụ riêng, mở khi sự kiện / mùa đang diễn ra,
 * mất khi hết (chưa nhận thưởng thì tiếc). Mục tiêu tăng theo cấp uy tín; thưởng tiền và uy tín (lớn hơn việc hằng ngày).
 * Đếm bằng cùng các khoá với việc hằng ngày: sell-any, happy, revenue, sell:<món>, sell-evening (bán từ 17:00).
 */
export interface EQItem { id: string; title: string; key: string; target: number; current: number; money: number; reputation: number; claimed: boolean }
export type EQState = Record<string, EQItem[]>;

interface EQDef { id: string; title: (n: number) => string; key: string; base: number; per: number; money: number; reputation: number }
const m = (base: number, per: number) => ({ base, per });   // mục tiêu = base + per × (cấp uy tín − 1)


export const EVENT_QUESTS: Record<EventId, EQDef[]> = {
  hoasua: [
    { id: "cups", title: (n) => `Bán ${n} ly nước trong lễ hội`, key: "sell-any", ...m(10, 3), money: 60_000, reputation: 2 },
    { id: "happy", title: (n) => `Làm hài lòng ${n} khách đi chơi hội`, key: "happy", ...m(6, 2), money: 50_000, reputation: 2 },
    { id: "rev", title: (n) => `Thu ${formatMoney(n)} tiền bán hàng`, key: "revenue", ...m(250_000, 100_000), money: 80_000, reputation: 3 },
  ],
  trungthu: [
    { id: "night", title: (n) => `Bán ${n} ly trong đêm rước đèn (từ 17:00)`, key: "sell-evening", ...m(8, 2), money: 90_000, reputation: 3 },
    { id: "happy", title: (n) => `Làm hài lòng ${n} khách`, key: "happy", ...m(5, 1), money: 60_000, reputation: 2 },
    { id: "cups", title: (n) => `Bán ${n} ly nước`, key: "sell-any", ...m(12, 3), money: 70_000, reputation: 2 },
  ],
  tet: [
    { id: "cups", title: (n) => `Bán ${n} ly nước ba ngày Tết`, key: "sell-any", ...m(18, 5), money: 100_000, reputation: 3 },
    { id: "happy", title: (n) => `Làm hài lòng ${n} khách ngày Tết`, key: "happy", ...m(10, 3), money: 80_000, reputation: 3 },
    { id: "rev", title: (n) => `Thu ${formatMoney(n)} tiền bán hàng`, key: "revenue", ...m(400_000, 150_000), money: 150_000, reputation: 5 },
  ],
};

export const SEASON_QUESTS: Record<SeasonId, EQDef[]> = {
  thu: [
    { id: "special", title: (n) => `Bán ${n} ly Cà phê cốm (món mùa thu)`, key: "sell:com", ...m(6, 2), money: 70_000, reputation: 3 },
    { id: "happy", title: (n) => `Làm hài lòng ${n} khách`, key: "happy", ...m(12, 3), money: 50_000, reputation: 2 },
  ],
  dong: [
    { id: "special", title: (n) => `Bán ${n} ly Cacao nóng (món mùa đông)`, key: "sell:cacao", ...m(6, 2), money: 70_000, reputation: 3 },
    { id: "rev", title: (n) => `Thu ${formatMoney(n)} tiền bán hàng`, key: "revenue", ...m(500_000, 150_000), money: 60_000, reputation: 2 },
  ],
  xuan: [
    { id: "special", title: (n) => `Bán ${n} ly Trà mứt tắc (món mùa xuân)`, key: "sell:muttac", ...m(6, 2), money: 70_000, reputation: 3 },
    { id: "cups", title: (n) => `Bán ${n} ly nước`, key: "sell-any", ...m(25, 6), money: 60_000, reputation: 2 },
  ],
  ha: [
    { id: "special", title: (n) => `Bán ${n} ly Trà sữa đá (món mùa hạ)`, key: "sell:trasua", ...m(6, 2), money: 70_000, reputation: 3 },
    { id: "night", title: (n) => `Bán ${n} ly sau 17:00 (chiều mưa rào)`, key: "sell-evening", ...m(10, 3), money: 60_000, reputation: 2 },
  ],
};

/** Một nhóm nhiệm vụ đang mở (một sự kiện hoặc một mùa). */
export interface EQGroup { setKey: string; kind: "event" | "season"; name: string; blurb: string; daysLeft: number; items: EQItem[] }

export class EventQuests {
  constructor(private state: GameState, private seasons: Seasons, private level: () => number) {}

  private build(setKey: string, defs: EQDef[]): EQItem[] {
    const lv = this.level();
    return defs.map((d) => { const target = d.base + d.per * (lv - 1); return { id: setKey + ":" + d.id, title: d.title(target), key: d.key, target, current: 0, money: d.money, reputation: d.reputation, claimed: false }; });
  }

  /** Các nhóm đang mở; tạo nhóm mới khi sự kiện / mùa bắt đầu, bỏ nhóm đã hết. */
  get groups(): EQGroup[] {
    if (!seasonsOn()) return [];
    const wanted: { setKey: string; kind: "event" | "season"; name: string; blurb: string; daysLeft: number; defs: EQDef[] }[] = [];
    const e: EventDef | null = this.seasons.event;
    if (e) wanted.push({ setKey: `e-${e.id}-${this.seasons.year}`, kind: "event", name: e.name, blurb: e.blurb, daysLeft: e.to - dayOfYear(this.state.value.day) + 1, defs: EVENT_QUESTS[e.id] });
    const s: SeasonDef = this.seasons.season;
    wanted.push({ setKey: `s-${s.id}-${this.seasons.year}`, kind: "season", name: s.name, blurb: s.blurb, daysLeft: this.seasons.daysLeft + 1, defs: SEASON_QUESTS[s.id] });
    const cur = this.state.value.eventq ?? {};
    const keys = wanted.map((w) => w.setKey);
    const stale = Object.keys(cur).some((k) => !keys.includes(k)), missing = keys.some((k) => !cur[k]);
    if (stale || missing) {
      const next: EQState = {};
      for (const w of wanted) next[w.setKey] = cur[w.setKey] ?? this.build(w.setKey, w.defs);
      this.state.patchQuiet({ eventq: next });
    }
    const now = this.state.value.eventq!;
    return wanted.map((w) => ({ setKey: w.setKey, kind: w.kind, name: w.name, blurb: w.blurb, daysLeft: w.daysLeft, items: now[w.setKey] }));
  }

  get items(): EQItem[] { return this.groups.flatMap((g) => g.items); }
  get claimable(): number { return this.items.filter((q) => q.current >= q.target && !q.claimed).length; }

  /** Cộng tiến độ. Trả về các nhiệm vụ vừa đủ. */
  count(key: string, n = 1): EQItem[] {
    const done: EQItem[] = [];
    const items = this.items;
    if (!items.some((q) => q.key === key && q.current < q.target)) return done;
    this.state.update(() => {
      for (const q of items) {
        if (q.key !== key || q.current >= q.target) continue;
        q.current = Math.min(q.target, q.current + n);
        if (q.current >= q.target) done.push(q);
      }
    });
    return done;
  }

  claim(id: string): EQItem | null {
    const q = this.items.find((x) => x.id === id);
    if (!q || q.claimed || q.current < q.target) return null;
    this.state.update((s: GameStateData) => { q.claimed = true; s.money += q.money; s.reputation += q.reputation; });
    return q;
  }
}
export { EVENTS, SEASONS };
