import { HEART_MAX } from "../data/stories";
import type { GameState, GameStateData } from "./GameState";
import { heartsOf } from "./Relations";
import { currentLevel } from "./Reputation";

/** Số liệu cả đời chơi (Phase 16) — cộng dồn qua các ngày. */
export interface Lifetime { cups: number; revenue: number; tips: number; happy: number; lost: number; perfect: number; gifts: number; dailies: number }
export const emptyLifetime = (): Lifetime => ({ cups: 0, revenue: 0, tips: 0, happy: 0, lost: 0, perfect: 0, gifts: 0, dailies: 0 });
export interface Profile { name: string; shop: string }
export const DEFAULT_PROFILE: Profile = { name: "Chủ quán", shop: "Cà Phê Góc Phố" };
export const NAME_MAX = 16;

/** Các con số dùng cho Hồ sơ và Thành tựu, tính từ save. */
export function metrics(s: Readonly<GameStateData>) {
  const life = { ...emptyLifetime(), ...(s.lifetime ?? {}) };
  const up = s.upgrades ?? {};
  const rel = Object.values(s.relations ?? {});
  return {
    ...life,
    days: s.day,
    repLevel: currentLevel(s),
    stallLevel: 1 + Math.min(up.canopy ?? 0, up.machine ?? 0, up.menu ?? 0),
    decor: s.decor?.placed.length ?? 0,
    hearts: rel.reduce((n, r) => n + heartsOf(r.pts), 0),
    bestFriends: rel.filter((r) => heartsOf(r.pts) >= HEART_MAX).length,
    stories: rel.reduce((n, r) => n + r.seen.length, 0),
    quests: (s.completed ?? []).length,
    chain: Object.keys(s.chain?.sites ?? {}).length,
  };
}
export type Metrics = ReturnType<typeof metrics>;

export interface AchievementDef { id: string; title: string; desc: string; key: keyof Metrics; target: number; reward: number }
const A = (id: string, title: string, desc: string, key: keyof Metrics, target: number, reward: number): AchievementDef => ({ id, title, desc, key, target, reward });
export const ACHIEVEMENTS: AchievementDef[] = [
  A("cups-1", "Ly đầu tiên", "Bán ly nước đầu tiên", "cups", 1, 10_000),
  A("cups-50", "Tay pha quen", "Bán 50 ly", "cups", 50, 30_000),
  A("cups-200", "Quán đông khách", "Bán 200 ly", "cups", 200, 80_000),
  A("rev-1m", "Triệu đầu tiên", "Tổng doanh thu 1.000.000đ", "revenue", 1_000_000, 30_000),
  A("rev-5m", "Buôn may bán đắt", "Tổng doanh thu 5.000.000đ", "revenue", 5_000_000, 100_000),
  A("happy-25", "Khách nào cũng cười", "Làm hài lòng 25 khách", "happy", 25, 20_000),
  A("happy-100", "Trăm nụ cười", "Làm hài lòng 100 khách", "happy", 100, 60_000),
  A("perfect-20", "Bàn tay vàng", "Bán 20 ly Tuyệt hảo", "perfect", 20, 40_000),
  A("rep-2", "Được biết đến", "Đạt uy tín Lv.2", "repLevel", 2, 20_000),
  A("rep-3", "Quán quen của phố", "Đạt uy tín Lv.3", "repLevel", 3, 40_000),
  A("rep-5", "Nổi tiếng khu phố", "Đạt uy tín Lv.5", "repLevel", 5, 150_000),
  A("rep-8", "Có tiếng khắp quận", "Đạt uy tín Lv.8", "repLevel", 8, 500_000),
  A("rep-10", "Huyền thoại cà phê vỉa hè", "Đạt uy tín Lv.10", "repLevel", 10, 2_000_000),
  A("stall-2", "Xe cà phê khang trang", "Nâng quầy lên Lv.2", "stallLevel", 2, 30_000),
  A("stall-4", "Quán cà phê góc phố", "Nâng quầy lên Lv.4", "stallLevel", 4, 150_000),
  A("chain-1", "Quán thứ hai", "Mở một quán trong chuỗi", "chain", 1, 200_000),
  A("chain-4", "Ông chủ chuỗi quán", "Có đủ 4 quán trong chuỗi", "chain", 4, 1_000_000),
  A("decor-5", "Góc phố xinh", "Đặt 5 món trang trí", "decor", 5, 30_000),
  A("hearts-5", "Hàng xóm thân tình", "Tổng cộng 5 tim thân thiết", "hearts", 5, 30_000),
  A("hearts-15", "Người của phố", "Tổng cộng 15 tim thân thiết", "hearts", 15, 80_000),
  A("friend-1", "Bạn thân đầu tiên", "Có một người bạn 5 tim", "bestFriends", 1, 50_000),
  A("stories-6", "Người biết lắng nghe", "Nghe 6 câu chuyện", "stories", 6, 30_000),
  A("stories-24", "Thuộc lòng phố Hiên Nhà", "Nghe hết 24 câu chuyện", "stories", 24, 150_000),
  A("gifts-10", "Quà của quán", "Tặng nước 10 lần", "gifts", 10, 20_000),
  A("dailies-10", "Chăm chỉ mỗi ngày", "Nhận thưởng 10 việc hằng ngày", "dailies", 10, 40_000),
  A("days-7", "Một tuần mở quán", "Tới Ngày 7", "days", 7, 30_000),
  A("days-30", "Một tháng mở quán", "Tới Ngày 30", "days", 30, 100_000),
  A("quests-5", "Việc gì cũng xong", "Hoàn thành 5 nhiệm vụ", "quests", 5, 40_000),
];

export class Achievements {
  constructor(private state: GameState) {}

  get unlocked(): string[] { return this.state.value.achievements ?? []; }
  has(id: string): boolean { return this.unlocked.includes(id); }
  get metrics(): Metrics { return metrics(this.state.value); }
  /** Tiến độ hiện tại của một thành tựu (không vượt quá mục tiêu). */
  progress(a: AchievementDef): number { return Math.min(a.target, this.metrics[a.key]); }

  /** Cộng số liệu cả đời. */
  bump(patch: Partial<Lifetime>): void {
    this.state.update((s) => {
      const l = (s.lifetime = { ...emptyLifetime(), ...(s.lifetime ?? {}) });
      for (const [k, v] of Object.entries(patch) as [keyof Lifetime, number][]) l[k] += v;
    });
  }

  /** Mở các thành tựu vừa đủ điều kiện, trao thưởng (mỗi cái một lần). Trả về danh sách vừa mở. */
  check(): AchievementDef[] {
    const m = this.metrics;
    const fresh = ACHIEVEMENTS.filter((a) => !this.has(a.id) && m[a.key] >= a.target);
    if (fresh.length) this.state.update((s) => {
      const list = (s.achievements ??= []);
      for (const a of fresh) { list.push(a.id); s.money += a.reward; }
    });
    return fresh;
  }

  // ---- hồ sơ ----
  get profile(): Profile { return { ...DEFAULT_PROFILE, ...(this.state.value.profile ?? {}) }; }
  /** Đổi tên (cắt khoảng trắng, tối đa NAME_MAX ký tự; rỗng thì giữ tên cũ). */
  rename(patch: Partial<Profile>): Profile {
    const clean = (v: string | undefined, old: string) => { const t = (v ?? "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX); return t || old; };
    const p = this.profile;
    const next = { name: clean(patch.name ?? p.name, p.name), shop: clean(patch.shop ?? p.shop, p.shop) };
    this.state.update({ profile: next });
    return next;
  }
}
