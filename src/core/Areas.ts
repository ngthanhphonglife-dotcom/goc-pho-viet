import { FLYER_RATE, MARKET_HOURS, PARK_RATE, RIVER_HOURS, RIVER_RATE, SUNSET_HOURS, SUNSET_REP, ZONES, zone, type ZoneDef, type ZoneId } from "../data/zones";
import type { GameState } from "./GameState";
import { currentLevel } from "./Reputation";

/** Phần được lưu của Phase 19. */
export interface AreasState {
  /** Khu đã báo "mở khu mới" cho người chơi. */
  seen: ZoneId[];
  /** Ngày đã dán tờ rơi ở công viên. */
  flyerDay?: number;
  /** Ngày đã ngắm hoàng hôn ở bờ sông. */
  sunsetDay?: number;
  /** Khu đang đặt quầy (không ghi = phố Hiên Nhà). */
  stall?: ZoneId;
}

/** Các khu trên bản đồ: mở theo cấp uy tín, mỗi khu một lợi ích (Phase 19). */
export class Areas {
  constructor(private state: GameState) {}

  /** Save cũ / ván mới: các khu đang mở sẵn coi như đã biết (không báo lại). */
  ensure(): void {
    if (this.state.value.areas) return;
    const seen = ZONES.filter((z) => this.unlocked(z.id)).map((z) => z.id);
    this.state.update((s) => { s.areas = { seen }; });
  }

  private get d(): AreasState { return this.state.value.areas ?? { seen: [] }; }
  get level(): number { return currentLevel(this.state.value); }
  unlocked(id: ZoneId): boolean { return this.level >= zone(id).level; }
  get open(): ZoneDef[] { return ZONES.filter((z) => this.unlocked(z.id)); }
  /** Mép phải của phần phố đi được. */
  get limitX(): number { return Math.max(...this.open.map((z) => z.x1)); }
  /** Khu sắp mở kế tiếp (null = đã mở hết). */
  get next(): ZoneDef | null { return ZONES.find((z) => !this.unlocked(z.id)) ?? null; }

  /** Các khu vừa đủ điều kiện mà chưa báo; gọi xong là đánh dấu đã báo. */
  takeFresh(): ZoneDef[] {
    this.ensure();
    const fresh = this.open.filter((z) => !this.d.seen.includes(z.id));
    if (fresh.length) this.state.update((s) => { s.areas!.seen = [...s.areas!.seen, ...fresh.map((z) => z.id)]; });
    return fresh;
  }

  private within(minute: number, [a, b]: [number, number]): boolean { return minute >= a && minute < b; }

  marketOpen(minute = this.state.value.minuteOfDay): boolean { return this.unlocked("cho") && this.within(minute, MARKET_HOURS); }

  get flyerToday(): boolean { return this.d.flyerDay === this.state.value.day; }
  /** Dán tờ rơi ở công viên (mỗi ngày một lần). */
  flyer(): boolean {
    if (!this.unlocked("congvien") || this.flyerToday) return false;
    this.ensure();
    this.state.update((s) => { s.areas!.flyerDay = s.day; });
    return true;
  }

  get sunsetToday(): boolean { return this.d.sunsetDay === this.state.value.day; }
  sunsetTime(minute = this.state.value.minuteOfDay): boolean { return this.within(minute, SUNSET_HOURS); }
  /** Ngắm hoàng hôn ở bờ sông (mỗi ngày một lần, 17:00–18:30). Trả về uy tín được cộng (0 = không được). */
  sunset(): number {
    if (!this.unlocked("bosong") || this.sunsetToday || !this.sunsetTime()) return 0;
    this.ensure();
    this.state.update((s) => { s.areas!.sunsetDay = s.day; s.reputation += SUNSET_REP; });
    return SUNSET_REP;
  }

  /** Khu đang đặt quầy. */
  get stall(): ZoneDef {
    const z = zone(this.d.stall ?? "hoasua");
    return z.stall && this.unlocked(z.id) ? z : zone("hoasua");
  }
  get stallDX(): number { return this.stall.stall!.dx; }
  /** Dời quầy sang khu id (đã mở, cho phép bán). */
  moveStall(id: ZoneId): boolean {
    const z = zone(id);
    if (!z.stall || !this.unlocked(id) || this.stall.id === id) return false;
    this.ensure();
    this.state.update((s) => { s.areas!.stall = id; });
    return true;
  }
  /** Khách đông / vắng theo nơi đặt quầy và giờ. */
  stallRate(minute = this.state.value.minuteOfDay): number { return this.stall.stall!.rate(minute); }

  /** Hệ số lượng khách nhờ các khu đã mở. */
  rateMul(minute = this.state.value.minuteOfDay): number {
    let m = 1;
    if (this.unlocked("congvien")) m *= PARK_RATE * (this.flyerToday ? FLYER_RATE : 1);
    if (this.unlocked("bosong") && this.within(minute, RIVER_HOURS)) m *= RIVER_RATE;
    return m;
  }
}
