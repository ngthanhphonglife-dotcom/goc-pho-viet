import type { GameState } from "./GameState";

/**
 * Nhân vật có vai trò (Phase 34).
 * Năm người gắn với việc làm ăn của quán. Mỗi người có một mức TIN CẬY 0–5 (bắt đầu ở 2).
 * Mức tin cậy đổi theo cách người chơi cư xử (trả tiền đúng hẹn, giữ lời, giúp lại họ…) và tác động thật, lâu dài:
 *  - Bà Tám chủ trọ: tiền trọ mỗi tuần rẻ hơn / đắt hơn.
 *  - Anh Khoa (xe cà phê đầu phố): giành khách hoặc giới thiệu khách cho nhau.
 *  - Cô Hai mối hàng: giá nhập nguyên liệu.
 *  - Chị Hạnh (Quỹ tín dụng phường): lãi vay.
 *  - Anh Quân sếp cũ và đồng nghiệp cũ: đơn đặt cho văn phòng → tiền tip.
 * Mô phỏng đời thường: không đút lót, không doạ nạt, không bạo lực; vay mượn có giấy tờ rõ ràng.
 */
export type RoleId = "landlord" | "rival" | "supplier" | "lender" | "office";
export interface RoleDef { id: RoleId; name: string; job: string; who: string; /** hệ số theo mức tin cậy 0..5 */ scale: number[]; /** tác động lên cái gì */ on: "rent" | "rate" | "cost" | "interest" | "tip"; about: string }

export const ROLE_RULES = { start: 2, min: 0, max: 5, logMax: 20 };
export const ROLES: RoleDef[] = [
  { id: "landlord", name: "Bà Tám", job: "Chủ trọ", who: "story/p_batam", on: "rent", scale: [1.15, 1.07, 1, 0.95, 0.9, 0.85], about: "Trả tiền trọ đúng hẹn, giữ phòng sạch thì bà bớt tiền trọ. Khất hoài thì bà tính thêm." },
  { id: "rival", name: "Anh Khoa", job: "Xe cà phê đầu phố", who: "story/p_khoa", on: "rate", scale: [0.9, 0.95, 1, 1.02, 1.05, 1.08], about: "Cạnh tranh sòng phẳng. Căng nhau thì mất khách; hoà khí thì hai xe giới thiệu khách cho nhau." },
  { id: "supplier", name: "Cô Hai", job: "Mối hàng chợ đầu mối", who: "story/p_hai", on: "cost", scale: [1.08, 1.04, 1, 0.97, 0.94, 0.9], about: "Lấy hàng đều, trả tiền sòng phẳng thì cô để giá mối. Thất hẹn thì cô tính giá khách lẻ." },
  { id: "lender", name: "Chị Hạnh", job: "Quỹ tín dụng phường", who: "story/p_hanh", on: "interest", scale: [1.3, 1.15, 1, 0.9, 0.8, 0.7], about: "Trả góp đúng kỳ thì lần vay sau lãi nhẹ hơn. Trễ kỳ thì hồ sơ xấu, lãi cao hơn." },
  { id: "office", name: "Anh Quân", job: "Sếp cũ và đồng nghiệp cũ", who: "story/p_boss", on: "tip", scale: [0.9, 0.95, 1, 1.05, 1.1, 1.15], about: "Chỗ làm cũ vẫn nhớ bạn. Giữ được tình thì văn phòng đặt cà phê đều và boa rộng tay." },
];

export interface RolesState { trust?: Partial<Record<RoleId, number>>; log?: { day: number; id: RoleId; n: number; why: string }[] }

export class Roles {
  /** Tắt hẳn (cho các bài kiểm tra cũ): mọi hệ số bằng 1. */
  enabled = true;
  constructor(private state: GameState) {}

  def(id: RoleId): RoleDef { return ROLES.find((r) => r.id === id)!; }
  trust(id: RoleId): number { return Math.max(ROLE_RULES.min, Math.min(ROLE_RULES.max, this.state.value.roles?.trust?.[id] ?? ROLE_RULES.start)); }
  /** Hệ số đang áp dụng của một người. */
  mul(id: RoleId): number { return this.enabled ? this.def(id).scale[this.trust(id)] : 1; }
  get rentMul(): number { return this.mul("landlord"); }
  get rateMul(): number { return this.mul("rival"); }
  get costMul(): number { return this.mul("supplier"); }
  get interestMul(): number { return this.mul("lender"); }
  get tipMul(): number { return this.mul("office"); }
  get log() { return this.state.value.roles?.log ?? []; }

  /** Đổi mức tin cậy. Trả về mức thay đổi thật (0 nếu đã kịch trần / sàn). */
  change(id: RoleId, n: number, why = ""): number {
    if (!this.enabled || !n) return 0;
    const before = this.trust(id), after = Math.max(ROLE_RULES.min, Math.min(ROLE_RULES.max, before + Math.round(n)));
    if (after === before) return 0;
    const day = this.state.value.day;
    this.state.update((s) => {
      const r = (s.roles ??= {});
      r.trust = { ...(r.trust ?? {}), [id]: after };
      r.log = [...(r.log ?? []), { day, id, n: after - before, why: why.slice(0, 80) }].slice(-ROLE_RULES.logMax);
    });
    return after - before;
  }

  /** Câu mô tả tác động hiện tại, vd. "Tiền trọ −10%". */
  effect(id: RoleId): string {
    const m = this.mul(id), on = this.def(id).on, p = Math.round(Math.abs(m - 1) * 100), up = m > 1;
    if (on === "rent") return m === 1 ? "Tiền trọ: bình thường" : up ? `Tiền trọ +${p}%` : `Tiền trọ −${p}%`;
    if (on === "rate") return m === 1 ? "Lượng khách: bình thường" : up ? `Lượng khách +${p}%` : `Lượng khách −${p}%`;
    if (on === "cost") return m === 1 ? "Giá nhập: bình thường" : up ? `Giá nhập +${p}%` : `Giá nhập −${p}%`;
    if (on === "interest") return m === 1 ? "Phí vay: bình thường" : up ? `Phí vay +${p}%` : `Phí vay −${p}%`;
    return m === 1 ? "Tiền tip: bình thường" : up ? `Tiền tip +${p}%` : `Tiền tip −${p}%`;
  }
  /** Tác động này có lợi cho người chơi không (để tô màu). */
  good(id: RoleId): boolean | null {
    const m = this.mul(id), on = this.def(id).on;
    if (m === 1) return null;
    return on === "rate" || on === "tip" ? m > 1 : m < 1;
  }
  mood(id: RoleId): string { return ["Cạch mặt", "Dè chừng", "Bình thường", "Có cảm tình", "Tin tưởng", "Như người nhà"][this.trust(id)]; }
}

export function cleanRoles(raw: unknown): RolesState | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as RolesState, out: RolesState = {}, ids = ROLES.map((x) => x.id) as string[];
  if (r.trust && typeof r.trust === "object") {
    const t: Partial<Record<RoleId, number>> = {};
    for (const [k, v] of Object.entries(r.trust)) if (ids.includes(k) && typeof v === "number" && isFinite(v)) t[k as RoleId] = Math.max(ROLE_RULES.min, Math.min(ROLE_RULES.max, Math.round(v)));
    if (Object.keys(t).length) out.trust = t;
  }
  if (Array.isArray(r.log)) {
    const l = r.log.filter((x) => x && ids.includes(x.id) && typeof x.day === "number" && typeof x.n === "number").map((x) => ({ day: Math.round(x.day), id: x.id, n: Math.round(x.n), why: String(x.why ?? "").slice(0, 80) })).slice(-ROLE_RULES.logMax);
    if (l.length) out.log = l;
  }
  return out;
}
