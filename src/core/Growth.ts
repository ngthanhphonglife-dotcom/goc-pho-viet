import type { GameState } from "./GameState";

/**
 * Phase 59 — Phố đổi thay theo năm tháng.
 * Khu phố lớn lên cùng quán: tổ dân phố trồng cây (năm sau cây lớn, năm sau nữa thành bóng mát), Cô Ba có cháu nội rồi sửa
 * tạp hoá, anh Tài đổi việc, có thêm xe hoa, bé Vy chuyển nhà, Chú Tư sơn lại tiệm, rồi có thêm tiệm bánh.
 * Mỗi đổi thay tới theo ngày (một năm trong game là 28 ngày), kể bằng chuyện đời sống hoặc tờ báo buổi sáng, và vẽ ngay trên phố.
 */
export type ChangeId = "trees" | "baby" | "coba-fix" | "coba-done" | "tai-job" | "flowers" | "vy-move" | "chutu-paint" | "bakery";
export interface ChangeDef {
  id: ChangeId; day: number;
  /** chuyện đời sống kể vào lúc này (không có = chỉ ghi trên báo buổi sáng) */
  event?: string; at?: number;
  /** dòng trên báo buổi sáng / sổ đổi thay */
  note: string;
}
export const CHANGES: ChangeDef[] = [
  { id: "trees", day: 8, event: "g-trees", at: 7 * 60, note: "Tổ dân phố trồng hàng cây non dọc vỉa hè bên kia đường" },
  { id: "baby", day: 32, event: "g-baby", at: 8 * 60, note: "Cô Ba lên chức bà nội, chiếc xe nôi đậu trước tạp hoá" },
  { id: "coba-fix", day: 36, note: "Cô Ba bắt đầu sửa sang tạp hoá, giàn giáo dựng trước cửa" },
  { id: "coba-done", day: 38, note: "Tạp hoá Cô Ba sửa xong: mái hiên mới, chậu hoa trước cửa" },
  { id: "tai-job", day: 43, event: "g-tai", at: 15 * 60, note: "Anh Tài thôi chạy giao hàng, giờ lái xe buýt tuyến 08" },
  { id: "flowers", day: 50, note: "Có thêm xe hoa của chị Hồng ở vỉa hè bên kia đường" },
  { id: "vy-move", day: 58, event: "g-vy", at: 16 * 60, note: "Bé Vy theo ba mẹ chuyển nhà vào Đà Lạt" },
  { id: "chutu-paint", day: 64, note: "Chú Tư sơn lại tiệm, bảng hiệu mới có thêm dịch vụ rửa xe" },
  { id: "bakery", day: 71, note: "Có thêm tiệm bánh ở vỉa hè bên kia đường" },
];
/** Cây trồng ngày 8: một năm sau (ngày 36) thành cây lớn, năm sau nữa (ngày 64) thành tán rợp. */
export const TREE_STAGE_DAYS = [8, 36, 64];
/** Khách quen chuyển đi (không còn ghé quán) theo đổi thay. */
const MOVED: Partial<Record<ChangeId, string>> = { "vy-move": "vy" };

export interface GrowthState { seen?: Partial<Record<ChangeId, number>> }

export class Growth {
  enabled = true;
  constructor(private state: GameState) {}

  private get g(): GrowthState { return this.state.value.growth ?? {}; }
  /** Đổi thay đã tới (đã ghi lại) chưa. */
  has(id: ChangeId): boolean { return this.enabled && this.g.seen?.[id] !== undefined; }
  dayOf(id: ChangeId): number | null { return this.g.seen?.[id] ?? null; }
  mark(id: ChangeId, day: number): void { this.state.update((s) => { (((s.growth ??= {}).seen ??= {}))[id] = day; }); }

  /** Những đổi thay tới ngày mà chưa ghi lại (theo thứ tự). */
  due(day: number): ChangeDef[] { return this.enabled ? CHANGES.filter((c) => day >= c.day && !this.has(c.id)) : []; }

  /** Cây dọc vỉa hè: 0 = chưa trồng, 1 = cây non, 2 = cây lớn, 3 = tán rợp. */
  treeStage(day: number): number {
    if (!this.has("trees")) return 0;
    const planted = this.dayOf("trees") ?? day;
    return 1 + TREE_STAGE_DAYS.slice(1).filter((d) => day >= Math.max(d, planted)).length;
  }
  /** Tạp hoá Cô Ba: none / đang sửa / đã sửa. */
  get cobaShop(): "old" | "fixing" | "new" { return this.has("coba-done") ? "new" : this.has("coba-fix") ? "fixing" : "old"; }
  get moved(): string[] { return CHANGES.filter((c) => this.has(c.id) && MOVED[c.id]).map((c) => MOVED[c.id]!); }
  /** Danh sách đổi thay đã qua (cho sổ), mới nhất trước. */
  get log(): { id: ChangeId; day: number; note: string }[] {
    return CHANGES.filter((c) => this.has(c.id)).map((c) => ({ id: c.id, day: this.dayOf(c.id)!, note: c.note })).sort((a, b) => b.day - a.day);
  }
  /** Tin của khách quen (cho Sổ tay khách quen). */
  regularNews(id: string): string | null {
    if (id === "tai" && this.has("tai-job")) return "Giờ lái xe buýt tuyến 08, cuối tuần vẫn ghé quán.";
    if (id === "vy" && this.has("vy-move")) return "Đã theo ba mẹ chuyển nhà vào Đà Lạt. Hè mới về chơi.";
    return null;
  }
}
