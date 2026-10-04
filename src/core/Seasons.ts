import { EVENTS, SEASONS, SEASON_DAYS, YEAR_DAYS, dayInSeason, dayOfYear, eventOf, seasonOf, yearOf, type EventDef, type EventId, type SeasonDef } from "../data/seasons";
import type { GameState } from "./GameState";

/** Phần được lưu của Phase 20: quà sự kiện đã nhận ("tet-1" = Tết năm thứ nhất). */
export interface SeasonsState { claimed: string[] }

export interface Upcoming { kind: "season" | "event"; name: string; inDays: number; note: string }

/** Mùa và sự kiện theo số ngày của game (Phase 20). */
export class Seasons {
  constructor(private state: GameState) {}

  private get day(): number { return this.state.value.day; }
  get season(): SeasonDef { return seasonOf(this.day); }
  get dayInSeason(): number { return dayInSeason(this.day); }
  get daysLeft(): number { return SEASON_DAYS - this.dayInSeason; }
  get year(): number { return yearOf(this.day); }
  get event(): EventDef | null { return eventOf(this.day); }
  eventActive(id: EventId): boolean { return this.event?.id === id; }

  /** Hệ số lượng khách của mùa và sự kiện. */
  rateMul(minute = this.state.value.minuteOfDay): number {
    return this.season.rate * (this.event?.rate(minute) ?? 1);
  }

  private key(e: EventDef): string { return e.id + "-" + this.year; }
  giftClaimed(e: EventDef | null = this.event): boolean { return !!e && (this.state.value.seasons?.claimed ?? []).includes(this.key(e)); }
  /** Nhận quà của sự kiện đang diễn ra (mỗi năm một lần). Trả về sự kiện, hoặc null nếu không nhận được. */
  claimGift(grantDecor: (id: string) => void): EventDef | null {
    const e = this.event;
    if (!e || this.giftClaimed(e)) return null;
    this.state.update((s) => {
      (s.seasons ??= { claimed: [] }).claimed.push(this.key(e));
      s.money += e.gift.money ?? 0;
      s.reputation += e.gift.reputation ?? 0;
    });
    if (e.gift.decor) grantDecor(e.gift.decor);
    return e;
  }

  /** Những gì sắp tới trong 28 ngày: đổi mùa và sự kiện, gần nhất trước. */
  get upcoming(): Upcoming[] {
    const out: Upcoming[] = [];
    for (let i = 1; i <= YEAR_DAYS && out.length < 5; i++) {
      const d = this.day + i;
      if (dayInSeason(d) === 1) { const s = seasonOf(d); out.push({ kind: "season", name: s.name, inDays: i, note: s.blurb }); }
      const e = eventOf(d);
      if (e && dayOfYear(d) === e.from) out.push({ kind: "event", name: e.name, inDays: i, note: e.effect });
    }
    return out;
  }

  /** Thông báo đầu ngày: sang mùa mới / sự kiện bắt đầu. */
  notes(day = this.day): string[] {
    const out: string[] = [];
    if (dayInSeason(day) === 1 && day > 1) out.push(`Sang ${seasonOf(day).name.toLowerCase()}! ${seasonOf(day).blurb}`);
    const e = eventOf(day);
    if (e) out.push(dayOfYear(day) === e.from ? `Hôm nay bắt đầu ${e.name} — chạm vào tờ lịch để nhận quà` : `${e.name} vẫn đang diễn ra`);
    return out;
  }
}
export { EVENTS, SEASONS };
