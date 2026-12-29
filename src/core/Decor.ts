import type { EventId } from "../data/seasons";
import { CHARM_MAX, DECOR, DECOR_AREA, DECOR_SPAWN, OWN_MAX, PLACED2_MAX, PLACED_MAX, STYLES, type DecorDef } from "../data/decor";
import type { GameState } from "./GameState";

/** Trang trí & tuỳ biến (Phase 13): mua đồ, đặt lên vỉa hè, dời / lật / cất; chọn kiểu quầy. */
export interface Placed { uid: number; id: string; x: number; y: number; flip: boolean; /** 0.109.0: đồ của xe thứ hai */ two?: boolean }
export interface DecorState { owned: Record<string, number>; placed: Placed[]; style: number; styles: number[]; nextUid: number }

const EMPTY = (): DecorState => ({ owned: {}, placed: [], style: 0, styles: [0], nextUid: 1 });

export class Decor {
  constructor(private state: GameState) {}

  get data(): DecorState { return this.state.value.decor ?? EMPTY(); }
  private write(fn: (d: DecorState, s: { money: number }) => void): void {
    this.state.update((s) => { const d = (s.decor ??= EMPTY()); fn(d, s); });
  }

  def(id: string): DecorDef { return DECOR.find((d) => d.id === id)!; }
  owned(id: string): number { return this.data.owned[id] ?? 0; }
  placedCount(id: string): number { return this.data.placed.filter((p) => p.id === id).length; }
  /** Số cái đang cất trong kho (đã mua nhưng chưa đặt). */
  inStock(id: string): number { return this.owned(id) - this.placedCount(id); }
  get placed(): Placed[] { return this.data.placed; }
  /** 0.109.0: đồ đặt quanh xe chính (false) hoặc xe thứ hai (true). */
  placedAt(two: boolean): Placed[] { return this.placed.filter((p) => !!p.two === two); }
  static max(two: boolean): number { return two ? PLACED2_MAX : PLACED_MAX; }
  /** Mỗi món mua tối đa mấy cái (Boot: có xe thứ hai thì gấp đôi). */
  ownMax: () => number = () => OWN_MAX;
  private charmOf(two: boolean): number { return Math.min(CHARM_MAX, this.placedAt(two).reduce((sum, p) => sum + (this.def(p.id)?.charm ?? 0), 0)); }

  /** Tổng sức hút của đồ đang đặt (tối đa CHARM_MAX). */
  get charm(): number { return this.charmOf(false); }
  /** Sức hút của đồ quanh xe thứ hai. */
  get charm2(): number { return this.charmOf(true); }
  /** Hệ số lượng khách: mỗi điểm sức hút +1%. */
  get rateMul(): number { return 1 + this.charm / 100; }

  /** Mua một món (vào kho). Trả về false nếu thiếu tiền hoặc đã đủ số lượng. */
  buy(id: string): boolean {
    const d = this.def(id);
    if (!d || this.owned(id) >= this.ownMax() || this.state.value.money < d.price || !this.onSale(id)) return false;
    this.write((dc, s) => { s.money -= d.price; dc.owned[id] = (dc.owned[id] ?? 0) + 1; });
    return true;
  }

  /** Sự kiện nào đang diễn ra (Boot cung cấp) — đồ giới hạn chỉ bán trong sự kiện của nó. */
  eventActive: (id: EventId) => boolean = () => false;
  onSale(id: string): boolean { const d = this.def(id); return !!d && !d.story && (!d.event || this.eventActive(d.event)); }
  /** Danh sách hiện trong bảng Trang trí: đồ thường + đồ giới hạn đang bán hoặc đã có. */
  get catalog(): DecorDef[] { return DECOR.filter((d) => d.story ? this.owned(d.id) > 0 : !d.event || this.onSale(d.id) || this.owned(d.id) > 0); }
  /** Tặng một món (quà sự kiện). */
  grant(id: string): boolean {
    if (!this.def(id) || this.owned(id) >= this.ownMax()) return false;
    this.write((dc) => { dc.owned[id] = (dc.owned[id] ?? 0) + 1; });
    return true;
  }

  static clamp(x: number, y: number): { x: number; y: number } {
    return { x: Math.round(Math.min(DECOR_AREA.x1, Math.max(DECOR_AREA.x0, x))), y: Math.round(Math.min(DECOR_AREA.y1, Math.max(DECOR_AREA.y0, y))) };
  }

  /** Lấy một món trong kho đặt ra phố. Trả về món vừa đặt, hoặc null (hết trong kho / phố đã đủ PLACED_MAX món). */
  place(id: string, at?: { x: number; y: number }, two = false): Placed | null {
    const n = this.placedAt(two).length;
    if (this.inStock(id) < 1 || n >= Decor.max(two)) return null;
    const pos = Decor.clamp(at?.x ?? DECOR_SPAWN.x + (n % 4) * 70, at?.y ?? DECOR_SPAWN.y + Math.floor(n / 4) * 50);
    let item!: Placed;
    this.write((dc) => { item = { uid: dc.nextUid++, id, x: pos.x, y: pos.y, flip: false, ...(two ? { two } : {}) }; dc.placed.push(item); });
    return item;
  }

  move(uid: number, x: number, y: number): void {
    const pos = Decor.clamp(x, y);
    this.write((dc) => { const p = dc.placed.find((q) => q.uid === uid); if (p) { p.x = pos.x; p.y = pos.y; } });
  }

  /** "Xoay" món đồ = lật ngang. */
  flip(uid: number): void {
    this.write((dc) => { const p = dc.placed.find((q) => q.uid === uid); if (p) p.flip = !p.flip; });
  }

  /** Cất món đồ về kho (không mất tiền). */
  store(uid: number): boolean {
    if (!this.placed.some((p) => p.uid === uid)) return false;
    this.write((dc) => { dc.placed = dc.placed.filter((p) => p.uid !== uid); });
    return true;
  }

  // ---- kiểu quầy ----
  get style(): number { return this.data.style; }
  hasStyle(id: number): boolean { return this.data.styles.includes(id); }
  /** Chọn kiểu quầy; chưa có thì mua. Trả về false nếu thiếu tiền. */
  pickStyle(id: number): boolean {
    if (!this.buyStyle(id)) return false;
    this.write((dc) => { dc.style = id; });
    return true;
  }
  /** Mua một kiểu sơn (đã có thì thôi). Mua một lần, dùng cho cả hai xe. */
  buyStyle(id: number): boolean {
    const st = STYLES.find((s) => s.id === id);
    if (!st) return false;
    if (!this.hasStyle(id)) {
      if (this.state.value.money < st.price) return false;
      this.write((dc, s) => { s.money -= st.price; dc.styles.push(id); });
    }
    return true;
  }
}
