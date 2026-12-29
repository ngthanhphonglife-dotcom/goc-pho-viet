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
  price: 10_000_000,
  needRep: 3,
  /** Chi phí giữ xe, điện nước mỗi ngày xe hai có bán. */
  upkeep: 40_000,
  /** Xe nhỏ, chưa có thương hiệu bằng xe chính: khách ghé ít hơn. */
  rate: 0.7,
  /** 0.109.0: số người trông tối đa (chia ca sáng / chiều tối). */
  helpers: 2,
};

/**
 * Phase 74 — Chi nhánh: nâng xe thứ hai thành quán nhỏ ở công viên hoặc bờ sông (cần đã mở quán có mặt bằng).
 * Khách ghé nhiều hơn xe, người trông pha được gấp đôi, đổi lại tiền thuê chỗ mỗi ngày có bán cao hơn. Sổ chuỗi: quán chính + chi nhánh.
 */
export const BRANCH = {
  price: 12_000_000,
  needRep: 4,
  upkeep: 160_000,
  rate: 1.3,
  /** người trông pha được gấp mấy lần khi có quầy phụ, bàn ghế */
  cap: 2,
  zones: ["congvien", "bosong"] as ZoneId[],
};

export interface Cart2State { zone: ZoneId; /** bản cũ: một người trông */ helper?: string | null; /** 0.109.0: những người trông */ helpers?: string[]; branch?: boolean; /** 0.109.0: kiểu sơn của xe hai */ style?: number }
/** Số liệu xe hai trong ngày. */
export interface Cart2Day { cups: number; revenue: number; tips: number; out?: number }

export class Cart2 {
  /** Khu quầy chính đang đứng, khu đã mở (Boot cung cấp). */
  mainZone: () => ZoneId = () => "hoasua";
  unlocked: (id: ZoneId) => boolean = () => true;
  /** Quán có mặt bằng đã khai trương (Boot cung cấp). */
  cafeOpen: () => boolean = () => false;
  constructor(private state: GameState) {}

  get d(): Cart2State | null { return this.state.value.cart2 ?? null; }
  get owned(): boolean { return !!this.d; }
  get zone(): ZoneDef | null { return this.d ? zone(this.d.zone) : null; }
  get helpers(): string[] { return this.d?.helpers ?? (this.d?.helper ? [this.d.helper] : []); }
  get helper(): string | null { return this.helpers[0] ?? null; }
  get style(): number { return this.d?.style ?? 0; }
  setStyle(style: number): void { if (this.d) this.state.update((s) => { s.cart2 = { ...s.cart2!, style }; }); }
  get branch(): boolean { return !!this.d?.branch; }
  /** Chi phí giữ chỗ mỗi ngày có bán. */
  get upkeep(): number { return this.branch ? BRANCH.upkeep : CART2.upkeep; }
  /** Vì sao chưa nâng lên chi nhánh được, hoặc null. */
  get branchBlocked(): string | null {
    if (!this.d) return "Cần có xe thứ hai trước";
    if (this.d.branch) return "Đã là chi nhánh";
    if (!this.cafeOpen()) return "Cần khai trương quán có mặt bằng trước";
    if (currentLevel(this.state.value) < BRANCH.needRep) return `Cần uy tín Lv.${BRANCH.needRep} — ${levelInfo(BRANCH.needRep).name}`;
    if (!BRANCH.zones.includes(this.d.zone)) return "Chi nhánh chỉ mở ở Công viên hoặc Bờ sông: dời xe sang đó trước";
    if (this.state.value.money < BRANCH.price) return "Chưa đủ tiền";
    return null;
  }
  upgradeBranch(): string | null {
    const why = this.branchBlocked;
    if (why) return why;
    this.state.update((s) => { s.money -= BRANCH.price; s.cart2 = { ...s.cart2!, branch: true }; });
    return null;
  }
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
    if (this.d?.branch && !BRANCH.zones.includes(z)) return "Chi nhánh chỉ đặt ở Công viên hoặc Bờ sông";
    return null;
  }
  setZone(z: ZoneId): string | null {
    if (!this.d) return "Chưa có xe thứ hai";
    const why = this.zoneBlocked(z);
    if (why) return why;
    this.state.update((s) => { s.cart2 = { ...s.cart2!, zone: z }; });
    return null;
  }
  /** Giao xe cho những người phụ này (rỗng = chưa ai trông). */
  setHelpers(ids: string[]): void {
    if (!this.d) return;
    this.state.update((s) => { s.cart2 = { ...s.cart2!, helper: ids[0] ?? null, helpers: ids.slice(0, CART2.helpers) }; });
  }
  /** Tỉ lệ khách của khu xe hai vào phút `m`. */
  zoneRate(m: number): number { return (this.zone?.stall?.rate(m) ?? 1) * (this.branch ? BRANCH.rate : CART2.rate); }
}
