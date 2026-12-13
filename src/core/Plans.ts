import type { GameState } from "./GameState";
import { currentLevel, levelInfo } from "./Reputation";

/**
 * Kế hoạch lớn (sau Phase 27): chỗ tiêu tiền cho người chơi lâu.
 * - Mai phụ bán: tự giao ly pha sẵn cho khách; trả công theo ngày có giao ly.
 * - Góp sức cho phố: 6 công trình làm lần lượt, mỗi cái thêm uy tín và thêm chút khách.
 */
export const HELPER = { wage: 150_000, needRep: 3, needStall: 2, /** giây giữa hai lần giao ly */ every: 3.5 };
export interface ProjectDef { id: string; name: string; desc: string; cost: number; needRep: number }
export const PROJECTS: ProjectDef[] = [
  { id: "lamp", name: "Sửa đèn đường đầu hẻm", desc: "Tối về bà con đi lại đỡ vấp, quán cũng sáng sủa hơn.", cost: 2_000_000, needRep: 3 },
  { id: "trees", name: "Trồng thêm cây bằng lăng", desc: "Thêm bóng mát dọc vỉa hè cho người đi bộ.", cost: 4_000_000, needRep: 3 },
  { id: "board", name: "Làm mới bảng tin khu phố", desc: "Bảng tin có mái che, ai cần gì cũng ra đây coi.", cost: 6_000_000, needRep: 4 },
  { id: "bench", name: "Ghế đá cho công viên", desc: "Mấy cụ đi bộ buổi sáng có chỗ ngồi nghỉ.", cost: 10_000_000, needRep: 4 },
  { id: "playground", name: "Sân chơi cho trẻ em", desc: "Cầu trượt, xích đu ở góc công viên cho tụi nhỏ.", cost: 16_000_000, needRep: 5 },
  { id: "festival", name: "Tài trợ Lễ hội Hiên Nhà", desc: "Cả phố treo đèn kết hoa, năm nào cũng nhắc tên quán.", cost: 24_000_000, needRep: 5 },
];
/** Mỗi công trình: +5 uy tín (một lần) và +2% khách (mãi mãi). */
export const PROJECT_REP = 5;
export const PROJECT_RATE = 0.02;
export const PROJECTS_TOTAL = PROJECTS.reduce((s, p) => s + p.cost, 0);

export interface PlansState { helper?: boolean; done?: string[] }

export class Plans {
  constructor(private state: GameState) {}
  /** Cấp quầy hiện tại (Boot cung cấp). */
  stallLevel: () => number = () => 1;

  private get d(): PlansState { return this.state.value.plans ?? {}; }
  get done(): string[] { return this.d.done ?? []; }
  has(id: string): boolean { return this.done.includes(id); }
  /** Công trình kế tiếp (làm lần lượt); null = đã xong hết. */
  get next(): ProjectDef | null { return PROJECTS.find((p) => !this.has(p.id)) ?? null; }
  get rateMul(): number { return 1 + PROJECT_RATE * this.done.length; }

  /** Vì sao chưa góp được công trình id: "done" | "order" | "rep" | "money" | null (= góp được). */
  blocked(id: string): "done" | "order" | "rep" | "money" | null {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p || this.has(id)) return "done";
    if (this.next?.id !== id) return "order";
    if (currentLevel(this.state.value) < p.needRep) return "rep";
    if (this.state.value.money < p.cost) return "money";
    return null;
  }
  blockedText(id: string): string {
    const b = this.blocked(id), p = PROJECTS.find((x) => x.id === id);
    return b === "done" ? "Đã hoàn thành" : b === "order" ? "Làm xong công trình trước đã" : b === "rep" ? `Cần uy tín Lv.${p!.needRep} — ${levelInfo(p!.needRep).name}` : b === "money" ? "Chưa đủ tiền" : "";
  }
  /** Góp tiền làm công trình (mỗi cái một lần). */
  fund(id: string): ProjectDef | null {
    if (this.blocked(id)) return null;
    const p = PROJECTS.find((x) => x.id === id)!;
    this.state.update((s) => { s.money -= p.cost; s.reputation += PROJECT_REP; s.plans = { ...(s.plans ?? {}), done: [...(s.plans?.done ?? []), id] }; });
    return p;
  }

  // ---- Mai phụ bán ----
  get helper(): boolean { const sh = this.state.value.staff?.mai?.shift; return (sh ? sh !== "off" : !!this.d.helper) && !this.helperBlocked; }
  /** Vì sao chưa nhờ được: câu giải thích, hoặc null. */
  get helperBlocked(): string | null {
    if (currentLevel(this.state.value) < HELPER.needRep) return `Cần uy tín Lv.${HELPER.needRep} — ${levelInfo(HELPER.needRep).name}`;
    if (this.stallLevel() < HELPER.needStall) return `Cần quầy Lv.${HELPER.needStall}`;
    return null;
  }
  setHelper(on: boolean): boolean {
    if (on && this.helperBlocked) return false;
    this.state.update((s) => { s.plans = { ...(s.plans ?? {}), helper: on }; if (s.staff || on) s.staff = { ...(s.staff ?? {}), mai: { shift: on ? "ca" : "off", xp: s.staff?.mai?.xp ?? 0 } }; });
    return true;
  }
}
