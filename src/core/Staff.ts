import type { GameState } from "./GameState";
import { currentLevel, levelInfo } from "./Reputation";

/**
 * Phase 41 — Người phụ quán.
 * Mỗi người phụ có tính cách và điểm mạnh riêng, trả lương theo ca (chỉ trả hôm nào có làm việc), xếp ca sáng / chiều tối / cả ngày.
 * Đang trong ca: tự pha giúp món khách đang chờ (theo tay nghề), giao ly trên khay cho khách đầu hàng.
 * Làm càng nhiều càng lên tay nghề (pha nhanh hơn, ly ngon hơn, giao nhanh hơn).
 * Mai phụ bán (bản cũ) giữ nguyên: nhờ Mai = xếp Mai làm cả ngày.
 */
export type ShiftId = "off" | "sang" | "chieu" | "ca";
const H = (h: number) => h * 60;
export const SHIFTS: Record<ShiftId, { name: string; from: number; to: number; pay: number }> = {
  off: { name: "Nghỉ", from: 0, to: 0, pay: 0 },
  sang: { name: "Ca sáng", from: H(6), to: H(14), pay: 0.6 },
  chieu: { name: "Ca chiều tối", from: H(14), to: H(22), pay: 0.6 },
  ca: { name: "Cả ngày", from: H(6), to: H(22), pay: 1 },
};
export const SHIFT_ORDER: ShiftId[] = ["off", "sang", "chieu", "ca"];
/** Cùng lúc tối đa mấy người phụ đứng quầy (xe nhỏ). */
export const STAFF_MAX = 2;

export interface StaffDef {
  id: string; name: string;
  /** Hình nhân vật (sprite + chân dung). */
  look: string;
  /** Tính cách. */
  trait: string;
  /** Điểm mạnh. */
  strength: string;
  /** Lương một ngày làm cả ngày (ca nửa ngày trả 60%). */
  wage: number;
  needRep: number; needStall?: number;
  /** Giây pha một ly ở tay nghề 1. */
  brew: number;
  /** Tỉ lệ ra ly Tuyệt hảo ở tay nghề 1. */
  good: number;
  /** Giây giữa hai lần giao ly ở tay nghề 1. */
  deliver: number;
  /** Khách đang chờ bớt sốt ruột (nhân tốc độ mất kiên nhẫn). */
  calm?: number;
  /** Khách vui, boa thêm. */
  tip?: number;
}

export const STAFF: StaffDef[] = [
  { id: "mai", name: "Mai", look: "mai", trait: "Sinh viên mỹ thuật, dễ thương, nhớ tên khách quen", strength: "Giao món nhanh, khách vui nên boa thêm", wage: 150_000, needRep: 3, needStall: 2, brew: 13, good: 0.3, deliver: 2.5, tip: 1.1 },
  { id: "tu", name: "Tú", look: "sv1", trait: "Cậu sinh viên năm hai lanh lẹ, hay làm vội", strength: "Pha nhanh nhất, nhưng đôi khi ẩu", wage: 120_000, needRep: 2, brew: 8, good: 0.15, deliver: 3.5 },
  { id: "ngan", name: "Ngân", look: "sv2", trait: "Vui tính, nói chuyện có duyên", strength: "Giữ khách: khách chờ lâu cũng không bực", wage: 130_000, needRep: 2, brew: 12, good: 0.25, deliver: 3.5, calm: 0.6 },
  { id: "hanh", name: "Chị Hạnh", look: "kh_vp2", trait: "Từng đứng quầy cà phê mười năm, kỹ tính", strength: "Pha khéo: ly ngon đều tay", wage: 200_000, needRep: 4, brew: 14, good: 0.6, deliver: 4 },
];
export const staffDef = (id: string) => STAFF.find((s) => s.id === id);

/** Kinh nghiệm cần cho từng mức tay nghề (1–5). */
export const SKILL_XP = [0, 10, 25, 50, 90];
export const SKILL_MAX = SKILL_XP.length;
/** Phase 63: tay nghề để người phụ tự pha sẵn món bán chạy lúc rảnh, và để nhớ món "như mọi khi" của khách quen. */
export const STAFF_STOCK_LV = 2;
export const STAFF_USUAL_LV = 4;
/** Phase 64: tay nghề 3 tự nhận đơn giao hàng làm được; tay nghề 4 chạy qua tạp hoá mua bù nguyên liệu sắp hết. */
export const STAFF_ORDER_LV = 3;
export const STAFF_SHOP_LV = 4;
/** Phase 64: người phụ đi chợ giùm chừa lại ít nhất bấy nhiêu tiền cho chủ, và tối đa bấy chuyến một ngày. */
export const STAFF_SHOP_KEEP = 100_000;
export const STAFF_SHOP_TRIPS = 3;
export const SKILL_NAMES = ["", "Mới vào", "Quen tay", "Thạo việc", "Lành nghề", "Cao tay"];

export interface StaffMember { shift: ShiftId; xp: number }
export type StaffState = Record<string, StaffMember>;

export class Staff {
  /** Cấp quầy hiện tại (Boot cung cấp). */
  stallLevel: () => number = () => 1;
  /** Số ngẫu nhiên 0–1 (test thay được). */
  rng: () => number = Math.random;
  constructor(private state: GameState) {}

  private get d(): StaffState {
    const s = this.state.value;
    // bản cũ: "nhờ Mai phụ bán" = Mai làm cả ngày
    if (!s.staff && s.plans?.helper) return { mai: { shift: "ca", xp: 0 } };
    return s.staff ?? {};
  }
  get(id: string): StaffMember { return this.d[id] ?? { shift: "off", xp: 0 }; }
  shiftOf(id: string): ShiftId { return this.blocked(id) ? "off" : this.get(id).shift; }
  level(id: string): number { const xp = this.get(id).xp; let lv = 1; for (let i = 1; i < SKILL_XP.length; i++) if (xp >= SKILL_XP[i]) lv = i + 1; return lv; }

  /** Vì sao chưa nhận người này được (câu giải thích), hoặc null. */
  blocked(id: string): string | null {
    const def = staffDef(id);
    if (!def) return "Không có người này";
    if (currentLevel(this.state.value) < def.needRep) return `Cần uy tín Lv.${def.needRep} — ${levelInfo(def.needRep).name}`;
    if (def.needStall && this.stallLevel() < def.needStall) return `Cần quầy Lv.${def.needStall}`;
    return null;
  }

  /** Phase 55: số bài đã học → thưởng khéo tay / nhanh tay (Boot cung cấp). */
  lessonGood: (id: string) => number = () => 0;
  lessonFast: (id: string) => number = () => 1;

  /** Phase 42: người đang trông xe thứ hai (không đứng quầy chính). */
  cart2Helper: () => string | null = () => null;
  /** Người phụ trong ca lúc `minute` ở quầy chính (không tính người trông xe hai). */
  onDuty(minute: number): StaffDef[] {
    return STAFF.filter((def) => def.id !== this.cart2Helper() && this.working(def.id, minute));
  }
  /** Phase 63: có người đang trong ca ở quầy chính nhớ được món quen của khách quen. */
  knowsUsual(minute: number): boolean { return this.onDuty(minute).some((d) => this.level(d.id) >= STAFF_USUAL_LV); }
  /** Phase 63: số ly người phụ tự pha sẵn lúc rảnh (0 = chưa biết làm). */
  stockTarget(id: string): number { const lv = this.level(id); return lv >= STAFF_STOCK_LV ? Math.min(4, lv) : 0; }
  /** Người `id` đang trong ca lúc `minute` (ở bất kỳ xe nào). */
  working(id: string, minute: number): boolean { const sh = SHIFTS[this.shiftOf(id)]; return minute >= sh.from && minute < sh.to; }
  /** Có người đang làm (bất kỳ ca nào hôm nay). */
  get anyHired(): boolean { return STAFF.some((d) => this.shiftOf(d.id) !== "off"); }

  /** Xếp ca. Trả về câu lỗi nếu không được (quá số người cùng lúc / chưa đủ uy tín), null nếu xong. */
  setShift(id: string, shift: ShiftId): string | null {
    if (shift !== "off") {
      const why = this.blocked(id);
      if (why) return why;
      const sh = SHIFTS[shift];
      for (let m = sh.from; m < sh.to; m += 60) {
        if (id === this.cart2Helper()) break;   // trông xe hai: không tính vào chỗ đứng ở quầy chính
        const n = STAFF.filter((d) => d.id !== id && d.id !== this.cart2Helper() && this.working(d.id, m)).length;
        if (n >= STAFF_MAX) return `Xe nhỏ, cùng lúc chỉ đứng được ${STAFF_MAX} người phụ. Đổi ca người khác trước nhé.`;
      }
    }
    const xp = this.get(id).xp;
    this.state.update((s) => {
      s.staff = { ...this.d, [id]: { shift, xp } };
      if (id === "mai") s.plans = { ...(s.plans ?? {}), helper: shift !== "off" };
    });
    return null;
  }

  /** Thêm kinh nghiệm; trả về mức tay nghề mới nếu vừa lên. */
  addXp(id: string, n: number): number | null {
    const before = this.level(id), m = this.get(id);
    this.state.update((s) => { s.staff = { ...this.d, [id]: { shift: m.shift, xp: Math.round((m.xp + n) * 10) / 10 } }; });
    const after = this.level(id);
    return after > before ? after : null;
  }

  lookOf(id: string): string { return staffDef(id)?.look ?? "mai"; }
  /** Thời gian pha một ly (giây), theo tay nghề và máy pha. */
  brewTime(id: string, ease = 1): number { const d = staffDef(id)!; return (d.brew * (1 - 0.08 * (this.level(id) - 1)) * this.lessonFast(id)) / ease; }
  deliverEvery(id: string): number { const d = staffDef(id)!; return d.deliver * (1 - 0.06 * (this.level(id) - 1)); }
  /** Chất lượng ly người phụ pha: 3 Tuyệt hảo / 2 Ngon / 1 Tạm được. */
  roll(id: string): number {
    const d = staffDef(id)!, lv = this.level(id), r = this.rng();
    const p3 = Math.min(0.9, d.good + 0.08 * (lv - 1) + this.lessonGood(id)), p1 = Math.max(0, 0.25 - d.good * 0.4 - 0.05 * (lv - 1));
    return r < p3 ? 3 : r < 1 - p1 ? 2 : 1;
  }
  /** Tiền công một ngày theo ca. */
  pay(id: string): number { return Math.round((staffDef(id)!.wage * SHIFTS[this.shiftOf(id)].pay) / 1000) * 1000; }

  /** Khách đang chờ mất kiên nhẫn chậm hơn khi có người giữ khách trong ca. */
  calmMul(minute: number): number { return Math.min(1, ...this.onDuty(minute).map((d) => d.calm ?? 1)); }
  tipMul(minute: number): number { return Math.max(1, ...this.onDuty(minute).map((d) => d.tip ?? 1)); }
}
