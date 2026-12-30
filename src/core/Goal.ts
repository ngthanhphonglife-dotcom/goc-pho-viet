import { formatMoney, type GameState, type GameStateData } from "./GameState";
import type { Business } from "./Business";
import { SKILL_NEED } from "./Business";
import { UPGRADES, type UpgradeId, type Upgrades } from "./Upgrades";
import { currentLevel, progress } from "./Reputation";
import type { Summary } from "./DayStats";

/**
 * 0.114.0 (Phase 112) — Mục tiêu ngày mai: cuối ngày, bảng Tổng kết gợi ý MỘT việc vừa sức cho hôm sau, dựa vào ngày vừa bán.
 * Đạt thì tự nhận thưởng, không đạt thì thôi (không phạt). Tiến độ đọc thẳng từ ván đang chơi, không phải đếm riêng.
 */
export type GoalKind = "rent" | "stock" | "skill" | "happy" | "upgrade" | "level" | "cups";
export const GOAL_KINDS: readonly GoalKind[] = ["rent", "stock", "skill", "happy", "upgrade", "level", "cups"];
export interface GoalState { day: number; kind: GoalKind; id?: string; target: number; done?: boolean }
export interface GoalView { goal: GoalState; title: string; why: string; money: number; reputation: number }
export interface GoalNow { title: string; current: number; target: number; done: boolean; money: number; reputation: number; asMoney: boolean }

const STOCK_CUPS = 10;

/** Đưa mục tiêu trong ván lưu về dạng hợp lệ (undefined = bỏ). */
export function cleanGoal(g: unknown): GoalState | undefined {
  if (!g || typeof g !== "object") return undefined;
  const o = g as Record<string, unknown>, n = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 1 && v < 1e10;
  if (!n(o.day) || !n(o.target) || !GOAL_KINDS.includes(o.kind as GoalKind)) return undefined;
  if (o.id !== undefined && (typeof o.id !== "string" || o.id.length > 30)) return undefined;
  if (o.kind === "upgrade" && !UPGRADES.some((u) => u.id === o.id)) return undefined;
  if ((o.kind === "skill" || o.kind === "stock") && !o.id) return undefined;
  return { day: Math.floor(o.day as number), kind: o.kind as GoalKind, target: Math.floor(o.target as number), ...(o.id ? { id: o.id as string } : {}), ...(o.done === true ? { done: true } : {}) };
}

export class Goals {
  enabled = true;
  /** Tiền trọ, trả góp phải có vào tối mai (0 = mai không tới hạn) — Boot cung cấp. */
  dueTomorrow: () => number = () => 0;
  constructor(private state: GameState, private biz: Business, private upgrades: Upgrades) {}

  /** Thưởng tăng nhẹ theo cấp uy tín. */
  private reward(): { money: number; reputation: number } {
    const lv = currentLevel(this.state.value);
    return { money: 20_000 + 10_000 * lv, reputation: lv >= 3 ? 2 : 1 };
  }

  title(g: GoalState): string {
    switch (g.kind) {
      case "rent": return `Để dành đủ ${formatMoney(g.target)} trả tối mai`;
      case "stock": return `Nhập đủ nguyên liệu pha ${g.target} ly ${this.biz.recipe(g.id!).name}`;
      case "skill": return `Quen tay món ${this.biz.recipe(g.id!).name}`;
      case "happy": return `Làm hài lòng ${g.target} khách`;
      case "upgrade": return `Nâng ${this.upgrades.def(g.id as UpgradeId).name} lên mức ${g.target}`;
      case "level": return `Đạt ${g.target} điểm uy tín`;
      case "cups": return `Bán ${g.target} ly nước`;
    }
  }
  /** Đang là hôm nay thì "tối mai" đọc thành "tối nay". */
  private titleNow(g: GoalState): string { return g.kind === "rent" ? `Để dành đủ ${formatMoney(g.target)} trả tối nay` : this.title(g); }

  private current(g: GoalState): number {
    const s = this.state.value;
    switch (g.kind) {
      case "rent": return s.money;
      case "stock": return this.biz.canMake(this.biz.recipe(g.id!));
      case "skill": return this.biz.skill(g.id!);
      case "happy": return s.today?.happy ?? 0;
      case "upgrade": return this.upgrades.tier(g.id as UpgradeId);
      case "level": return s.reputation;
      case "cups": return s.today?.cups ?? 0;
    }
  }

  /** Các việc hợp với ngày mai, việc nên làm nhất đứng đầu. Luôn có ít nhất một việc. */
  offers(d: Summary): GoalView[] {
    const s = this.state.value, day = s.day + 1, out: GoalView[] = [], r = this.reward();
    const add = (kind: GoalKind, target: number, why: string, id?: string) => { const goal: GoalState = { day, kind, target, ...(id ? { id } : {}) }; out.push({ goal, title: this.title(goal), why, ...r }); };
    const due = this.dueTomorrow();
    if (due > s.money) add("rent", due, `Đang có ${formatMoney(s.money)}, còn thiếu ${formatMoney(due - s.money)}.`);
    const open = this.biz.openRecipes;
    const best = open.find((x) => x.id === d.best);
    if (best && this.biz.canMake(best) < STOCK_CUPS / 2) add("stock", STOCK_CUPS, `Món bán chạy nhất mà chỉ còn pha được ${this.biz.canMake(best)} ly.`, best.id);
    const learn = open.map((x) => ({ id: x.id, n: this.biz.skill(x.id) })).filter((x) => x.n >= 3 && x.n < SKILL_NEED).sort((a, b) => b.n - a.n)[0];
    if (learn) add("skill", SKILL_NEED, `Tự pha thêm ${SKILL_NEED - learn.n} ly Ngon là có nút Pha nhanh.`, learn.id);
    if (d.lost >= 2) add("happy", Math.min(40, Math.max(4, d.happy + 1)), `Hôm nay ${d.lost} khách bỏ đi. Pha sẵn vài ly lên khay cho khách đỡ chờ.`);
    const up = UPGRADES.map((u) => ({ id: u.id, cost: this.upgrades.nextCost(u.id) ?? Infinity, why: this.upgrades.blocked(u.id) }))
      .filter((u) => u.why === null || (u.why === "money" && u.cost - s.money <= Math.max(0, d.profit))).sort((a, b) => a.cost - b.cost)[0];
    if (up) add("upgrade", this.upgrades.tier(up.id) + 1, up.why === null ? "Tiền đang đủ rồi." : `Còn thiếu ${formatMoney(up.cost - s.money)}, bán như hôm nay là đủ.`, up.id);
    const p = progress(s);
    if (p.next && p.missing && p.missing <= 15) add("level", p.next.need, `Còn ${p.missing} điểm nữa là lên Lv.${p.next.level}.`);
    add("cups", Math.min(60, Math.max(5, d.cups + 1)), d.cups ? `Hôm nay bán được ${d.cups} ly.` : "Bắt đầu từ vài ly cho quen.");
    // hôm nay vừa làm việc gì thì mai gợi ý việc khác trước (trừ việc gấp)
    const last = s.goal?.day === s.day ? s.goal.kind : null, hot = (v: GoalView) => v.goal.kind === "rent" || v.goal.kind === "stock";
    return [...out.filter((v) => hot(v) || v.goal.kind !== last), ...out.filter((v) => !hot(v) && v.goal.kind === last)];
  }

  /** Mục tiêu của hôm nay (null = không có). */
  get now(): GoalNow | null {
    const s = this.state.value, g = s.goal;
    if (!this.enabled || !g || g.day !== s.day) return null;
    const cur = g.done ? g.target : Math.min(g.target, this.current(g));
    return { title: this.titleNow(g), current: cur, target: g.target, done: !!g.done, asMoney: g.kind === "rent", ...this.reward() };
  }

  choose(g: GoalState | null): void { this.state.patchQuiet({ goal: g ?? undefined }); }

  /** Đạt rồi thì ghi nhận và trả thưởng ngay; trả về mục tiêu vừa đạt. */
  check(): GoalNow | null {
    const n = this.now;
    if (!n || n.done || n.current < n.target) return null;
    this.state.update((s: GameStateData) => { s.goal = { ...s.goal!, done: true }; s.money += n.money; s.reputation += n.reputation; });
    return { ...n, done: true };
  }
}
