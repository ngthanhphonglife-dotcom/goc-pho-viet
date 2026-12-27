import type { GameState } from "./GameState";

/**
 * Phase 49 — Phòng trọ và sức khoẻ.
 * Người bán có sức khoẻ 0–100: hao dần theo giờ, mỗi ly pha tốn thêm chút sức, nắng gắt thì mau mệt.
 * Mệt (dưới 40) thì tay chậm, rót / xay chậm hơn và khó canh vạch; kiệt sức (0) thì phải ngồi nghỉ.
 * Chợp mắt ở phòng trọ, ăn một bữa tử tế thì khoẻ lại. Cuối ngày về phòng ngủ; phòng càng tiện nghi sáng mai càng khoẻ.
 */
export const HEALTH = {
  /** hao mỗi phút game (06:00–24:00 hao khoảng 54) */
  drain: 0.05,   // Phase 52: 0,06 → 0,05
  /** mỗi ly / ổ tự tay làm */
  brew: 0.5,   // Phase 52: 0,8 → 0,5 (người chơi bán 50 ly mỗi ngày vẫn trụ được tới chiều)
  tired: 40, exhausted: 15,
  nap: { gain: 25, minutes: 45, perDay: 2 },
  meal: { gain: 15, cost: 35_000, windows: [[11 * 60, 14 * 60], [17 * 60 + 30, 20 * 60 + 30]] as [number, number][] },
  /** sức khoẻ sáng ra = nền + độ tiện nghi của phòng (tối đa 100); hôm qua kiệt sức thì trừ thêm */
  morning: 80, overworked: 10,   // Phase 52: 75 → 80
  /** Phase 105: khám răng định kỳ (sáng dậy khoẻ hơn trong `days` ngày), lấy cao răng (cộng sức khoẻ ngay). */
  dental: { cost: 100_000, days: 28, morning: 5 }, clean: { cost: 150_000, every: 14, gain: 15 },
  /** kiệt sức thì ngồi nghỉ bấy nhiêu phút */
  faint: 45,
};

export interface RoomItem { id: string; name: string; price: number; comfort: number; note: string }
export const ROOM_ITEMS: RoomItem[] = [
  { id: "nem", name: "Nệm mới", price: 300_000, comfort: 7, note: "Thay tấm chiếu cũ, ngủ êm lưng." },
  { id: "quat", name: "Quạt máy", price: 150_000, comfort: 5, note: "Đêm nóng vẫn ngủ ngon." },
  { id: "rem", name: "Rèm cửa", price: 120_000, comfort: 3, note: "Che ánh đèn đường, sáng không bị chói." },
  { id: "den", name: "Đèn ngủ", price: 80_000, comfort: 3, note: "Ánh vàng dịu, dễ vào giấc." },
  { id: "tranh", name: "Tranh treo tường", price: 90_000, comfort: 3, note: "Phòng có hơi ấm của nhà." },
  { id: "cay", name: "Chậu cây xanh", price: 60_000, comfort: 2, note: "Góc phòng xanh mát." },
  { id: "ke", name: "Kệ sách nhỏ", price: 100_000, comfort: 2, note: "Đọc vài trang trước khi ngủ." },
];

export type Tier = "fit" | "tired" | "exhausted";
export interface HealthState { energy: number; naps?: { day: number; n: number }; meals?: { day: number; slots: number[] }; items?: string[]; low?: number; fainted?: number; /** ngày khám răng, ngày lấy cao răng gần nhất */ dental?: number; clean?: number }

export class Health {
  enabled = true;
  constructor(private state: GameState) {}

  private get h(): HealthState { return this.state.value.health ?? { energy: 100 }; }
  private write(fn: (h: HealthState) => void): void { this.state.update((s) => { fn((s.health ??= { energy: 100 })); }); }

  get energy(): number { return Math.round(this.h.energy * 10) / 10; }
  set(n: number): void { this.write((h) => { h.energy = Math.max(0, Math.min(100, n)); }); }
  add(n: number, day: number): void { this.write((h) => { h.energy = Math.max(0, Math.min(100, h.energy + n)); if (h.energy <= 0.01) h.low = day; }); }

  get tier(): Tier { const e = this.h.energy; return e < HEALTH.exhausted ? "exhausted" : e < HEALTH.tired ? "tired" : "fit"; }
  /** Tay nhanh / chậm khi pha: mệt 0,8; kiệt sức 0,65. */
  get speed(): number { return !this.enabled ? 1 : ({ fit: 1, tired: 0.8, exhausted: 0.65 } as Record<Tier, number>)[this.tier]; }
  /** Canh vạch: mệt thì khó canh hơn. */
  get easeMul(): number { return !this.enabled ? 1 : ({ fit: 1, tired: 0.85, exhausted: 0.7 } as Record<Tier, number>)[this.tier]; }

  get items(): string[] { return this.h.items ?? []; }
  has(id: string): boolean { return this.items.includes(id); }
  get comfort(): number { return ROOM_ITEMS.filter((i) => this.has(i.id)).reduce((n, i) => n + i.comfort, 0); }
  /** Sáng mai thức dậy được bấy nhiêu sức khoẻ. */
  morningEnergy(overworked: boolean): number { return Math.min(100, HEALTH.morning + this.comfort + (this.dentalLeft > 0 ? HEALTH.dental.morning : 0) - (overworked ? HEALTH.overworked : 0)); }

  /** Thời gian trôi `min` phút (×mul khi nắng gắt). Trả về true nếu vừa kiệt sức. */
  tick(min: number, mul: number, day: number): boolean {
    if (!this.enabled || min <= 0) return false;
    const before = this.h.energy;
    this.add(-HEALTH.drain * min * mul, day);
    return before > 0 && this.h.energy <= 0;
  }
  brewed(day: number): boolean {
    if (!this.enabled) return false;
    const before = this.h.energy;
    this.add(-HEALTH.brew, day);
    return before > 0 && this.h.energy <= 0;
  }

  napsLeft(day: number): number { const n = this.h.naps; return HEALTH.nap.perDay - (n && n.day === day ? n.n : 0); }
  /** Chợp mắt: trả về số phút đã ngủ (0 nếu không được). */
  napBlocked(day: number, minute: number): string | null {
    if (this.napsLeft(day) <= 0) return `Hôm nay đã chợp mắt ${HEALTH.nap.perDay} lần rồi.`;
    if (minute + HEALTH.nap.minutes >= 24 * 60) return "Khuya rồi, để tối ngủ luôn.";
    if (this.h.energy >= 95) return "Đang khoẻ, chưa cần nghỉ.";
    return null;
  }
  nap(day: number): void { this.write((h) => { const n = h.naps && h.naps.day === day ? h.naps.n : 0; h.naps = { day, n: n + 1 }; h.energy = Math.min(100, h.energy + HEALTH.nap.gain + Math.round(this.comfort / 5)); }); }

  /** Bữa đang mở (0 trưa, 1 tối) hoặc -1. */
  mealSlot(minute: number): number { return HEALTH.meal.windows.findIndex(([a, b]) => minute >= a && minute < b); }
  mealBlocked(day: number, minute: number, money: number): string | null {
    const k = this.mealSlot(minute);
    if (k < 0) return "Chưa tới giờ cơm (trưa 11:00–14:00, tối 17:30–20:30).";
    const m = this.h.meals;
    if (m && m.day === day && m.slots.includes(k)) return k === 0 ? "Đã ăn trưa rồi." : "Đã ăn tối rồi.";
    if (money < HEALTH.meal.cost) return "Chưa đủ tiền ăn cơm.";
    return null;
  }
  meal(day: number, minute: number): void {
    const k = this.mealSlot(minute);
    this.write((h) => { const slots = h.meals && h.meals.day === day ? h.meals.slots : []; h.meals = { day, slots: [...slots, k] }; h.energy = Math.min(100, h.energy + HEALTH.meal.gain); });
  }

  /** Còn bấy nhiêu ngày mới tới lượt khám răng lại (0 = tới lượt). */
  get dentalLeft(): number { const d = this.h.dental; return d === undefined ? 0 : Math.max(0, d + HEALTH.dental.days - this.state.value.day); }
  get cleanLeft(): number { const d = this.h.clean; return d === undefined ? 0 : Math.max(0, d + HEALTH.clean.every - this.state.value.day); }
  dentist(kind: "dental" | "clean"): boolean {
    const o = HEALTH[kind], day = this.state.value.day;
    if ((kind === "dental" ? this.dentalLeft : this.cleanLeft) > 0 || this.state.value.money < o.cost) return false;
    this.state.update((s) => { s.money -= o.cost; const h = (s.health ??= { energy: 100 }); h[kind] = day; if (kind === "clean") h.energy = Math.min(100, h.energy + HEALTH.clean.gain); });
    return true;
  }

  buyBlocked(id: string, money: number): string | null {
    const it = ROOM_ITEMS.find((x) => x.id === id);
    if (!it) return "Không có món này.";
    if (this.has(id)) return "Đã có rồi.";
    if (money < it.price) return "Chưa đủ tiền.";
    return null;
  }
  buy(id: string): void { this.write((h) => { h.items = [...(h.items ?? []), id]; }); }

  /** Sang ngày mới: ngủ dậy. Trả về sức khoẻ buổi sáng. */
  wake(day: number): number {
    const over = this.h.low === day - 1;
    const e = this.morningEnergy(over);
    this.write((h) => { h.energy = e; });
    return e;
  }
  markFainted(day: number): void { this.write((h) => { h.fainted = day; }); }
  faintedToday(day: number): boolean { return this.h.fainted === day; }
}
