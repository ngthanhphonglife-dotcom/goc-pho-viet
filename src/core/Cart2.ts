import type { GameState } from "./GameState";
import { currentLevel, levelInfo } from "./Reputation";
import { zone, ZONES, type ZoneDef, type ZoneId } from "../data/zones";

/**
 * Phase 42 — Xe cà phê thứ hai.
 * Mua thêm một xe nhỏ, đặt ở khu khác (chợ, công viên, bờ sông…), giao cho một người phụ trông.
 * Trong ca người trông, xe tự bán theo lượng khách của khu và tay nghề người trông, dùng chung kho nguyên liệu.
 * Sổ bán hàng cuối ngày tách riêng phần của xe hai; xe hai có chi phí giữ xe mỗi ngày có bán.
 */
export const CART2 = {
  price: 5_000_000,
  needRep: 3,
  /** Chi phí giữ xe, điện nước mỗi ngày xe hai có bán. */
  upkeep: 40_000,
  /** Xe nhỏ, chưa có thương hiệu bằng xe chính: khách ghé ít hơn. */
  rate: 0.7,
};

export interface Cart2State { zone: ZoneId; helper?: string | null }
/** Số liệu xe hai trong ngày. */
export interface Cart2Day { cups: number; revenue: number; tips: number; out?: number }

export class Cart2 {
  /** Khu quầy chính đang đứng, khu đã mở (Boot cung cấp). */
  mainZone: () => ZoneId = () => "hoasua";
  unlocked: (id: ZoneId) => boolean = () => true;
  constructor(private state: GameState) {}

  get d(): Cart2State | null { return this.state.value.cart2 ?? null; }
  get owned(): boolean { return !!this.d; }
  get zone(): ZoneDef | null { return this.d ? zone(this.d.zone) : null; }
  get helper(): string | null { return this.d?.helper ?? null; }
  /** Các khu đặt xe hai được (có chỗ bán, đã mở, khác chỗ quầy chính). */
  get spots(): ZoneDef[] { return ZONES.filter((z) => z.stall && this.unlocked(z.id) && z.id !== this.mainZone()); }

  /** Vì sao chưa mua được, hoặc null. */
  get buyBlocked(): string | null {
    if (this.owned) return "Đã có xe thứ hai";
    if (currentLevel(this.state.value) < CART2.needRep) return `Cần uy tín Lv.${CART2.needRep} — ${levelInfo(CART2.needRep).name}`;
    if (!this.spots.length) return "Chưa mở khu nào khác để đặt xe";
    if (this.state.value.money < CART2.price) return "Chưa đủ tiền";
    return null;
  }
  buy(z: ZoneId): string | null {
    const why = this.buyBlocked ?? this.zoneBlocked(z);
    if (why) return why;
    this.state.update((s) => { s.money -= CART2.price; s.cart2 = { zone: z, helper: null }; });
    return null;
  }
  zoneBlocked(z: ZoneId): string | null {
    const def = zone(z);
    if (!def.stall) return "Không được bán hàng ở khu này";
    if (!this.unlocked(z)) return `Cần uy tín Lv.${def.level} để mở khu này`;
    if (z === this.mainZone()) return "Quầy chính đang ở khu này";
    return null;
  }
  setZone(z: ZoneId): string | null {
    if (!this.d) return "Chưa có xe thứ hai";
    const why = this.zoneBlocked(z);
    if (why) return why;
    this.state.update((s) => { s.cart2 = { ...s.cart2!, zone: z }; });
    return null;
  }
  /** Giao xe cho người phụ `id` (null = chưa ai trông). */
  setHelper(id: string | null): void {
    if (!this.d) return;
    this.state.update((s) => { s.cart2 = { ...s.cart2!, helper: id }; });
  }
  /** Tỉ lệ khách của khu xe hai vào phút `m`. */
  zoneRate(m: number): number { return (this.zone?.stall?.rate(m) ?? 1) * CART2.rate; }
}
