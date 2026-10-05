import type { GameState } from "./GameState";
import { currentLevel, levelInfo } from "./Reputation";

/** Nâng cấp quầy (Phase 12): 4 hạng mục × 3 mức. Cấp quầy Lv.1–4 = 1 + mức thấp nhất trong 4 hạng mục. */
export type UpgradeId = "canopy" | "machine" | "menu" | "seats";
export interface UpgradeDef {
  id: UpgradeId; name: string; icon: string;
  /** Tên từng mức (0 = ban đầu). */
  tiers: [string, string, string, string];
  /** Giá lên mức 1, 2, 3. */
  cost: [number, number, number];
  /** Câu mô tả tác dụng ở mức n (n ≥ 1). */
  effect: (n: number) => string;
}

export const MAX_TIER = 3;
export const UPGRADES: UpgradeDef[] = [
  { id: "canopy", name: "Mái che", icon: "up_canopy", tiers: ["Mái bạt nhỏ", "Mái bạt sọc đỏ", "Mái bạt lớn", "Mái ngói"],
    cost: [150_000, 900_000, 2_800_000], effect: (n) => `Trời mưa đỡ vắng khách ${n * 25}%` },
  { id: "machine", name: "Máy pha", icon: "up_machine", tiers: ["Ấm và phin", "Ấm inox", "Máy pha nhỏ", "Máy pha hai vòi"],
    cost: [250_000, 1_500_000, 4_500_000], effect: (n) => `Vùng pha ngon rộng hơn ${n * 20}%` },
  { id: "menu", name: "Bảng menu", icon: "up_menu", tiers: ["Bảng phấn cũ", "Bảng menu mới", "Bảng menu lớn", "Bảng menu có đèn"],
    cost: [100_000, 700_000, 2_200_000], effect: (n) => `Khách ghé nhiều hơn ${n * 8}%` },
  { id: "seats", name: "Bàn ghế", icon: "up_seats", tiers: ["Vài ghế nhựa", "Thêm một bộ bàn ghế", "Thêm dù che", "Hai bộ bàn ghế"],
    cost: [120_000, 800_000, 2_500_000], effect: (n) => `Khách chịu chờ lâu hơn ${n * 15}%` },
];
export const STALL_NAMES = ["", "Xe cà phê nhỏ", "Xe cà phê khang trang", "Quầy cà phê", "Quán cà phê góc phố"];

export type UpgradeLevels = Record<UpgradeId, number>;
const ZERO: UpgradeLevels = { canopy: 0, machine: 0, menu: 0, seats: 0 };

export class Upgrades {
  constructor(private state: GameState) {}
  /** Điều kiện giấy tờ (Phase 17): trả về lý do nếu chưa đủ giấy tờ để nâng `id` lên mức `next`. */
  needPaper: (id: UpgradeId, next: number) => string | null = () => null;

  get levels(): UpgradeLevels { return { ...ZERO, ...(this.state.value.upgrades ?? {}) }; }
  tier(id: UpgradeId): number { return Math.min(MAX_TIER, Math.max(0, this.levels[id] ?? 0)); }
  def(id: UpgradeId): UpgradeDef { return UPGRADES.find((u) => u.id === id)!; }

  /** Cấp quầy 1–4. */
  get stallLevel(): number { return 1 + Math.min(...UPGRADES.map((u) => this.tier(u.id))); }

  /** Giá mức kế tiếp (null = đã tối đa). */
  nextCost(id: UpgradeId): number | null { const t = this.tier(id); return t >= MAX_TIER ? null : this.def(id).cost[t]; }
  /** Mức n cần uy tín Lv.n (mức 1 mua được ngay). */
  needRep(id: UpgradeId): number { return this.tier(id) + 1; }

  /** Vì sao chưa nâng được: "max" | "rep" | "money" | null (= nâng được). */
  blocked(id: UpgradeId): "max" | "rep" | "paper" | "money" | null {
    const cost = this.nextCost(id);
    if (cost === null) return "max";
    if (this.needPaper(id, this.tier(id) + 1)) return "paper";
    if (currentLevel(this.state.value) < this.needRep(id)) return "rep";
    if (this.state.value.money < cost) return "money";
    return null;
  }
  blockedText(id: UpgradeId): string {
    const b = this.blocked(id);
    return b === "max" ? "Đã tối đa" : b === "paper" ? this.needPaper(id, this.tier(id) + 1)! : b === "rep" ? `Cần uy tín Lv.${this.needRep(id)} — ${levelInfo(this.needRep(id)).name}` : b === "money" ? "Chưa đủ tiền" : "";
  }

  /** Mua mức kế tiếp. Trả về mức mới, hoặc 0 nếu không mua được. */
  buy(id: UpgradeId): number {
    if (this.blocked(id)) return 0;
    const cost = this.nextCost(id)!;
    const next = this.tier(id) + 1;
    this.state.update((s) => { s.money -= cost; s.upgrades = { ...this.levels, [id]: next }; });
    return next;
  }

  // ---- tác dụng ----
  /** 0–0,75: phần "che mưa" — kéo hệ số khách ngày mưa về gần ngày nắng. */
  get shelter(): number { return this.tier("canopy") * 0.25; }
  /** Hệ số nới rộng vùng pha ngon. */
  get brewEase(): number { return 1 + this.tier("machine") * 0.2; }
  /** Hệ số lượng khách. */
  get rateMul(): number { return 1 + this.tier("menu") * 0.08; }
  /** Hệ số kiên nhẫn của khách. */
  get patienceMul(): number { return 1 + this.tier("seats") * 0.15; }
}
