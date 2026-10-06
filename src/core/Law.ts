import { FORCES } from "./Forces";
import type { GameState, GameStateData } from "./GameState";

/**
 * Luật chung cho mọi người (Phase 32).
 * Trên phố ai vi phạm cũng bị xử lý theo cùng một cách: chủ doanh nghiệp đi xe hơi, tài xế taxi, tiểu thương,
 * học sinh, cán bộ ngoài giờ, và cả người chơi. Lần đầu trong 14 ngày: nhắc nhở. Tái phạm: phạt. Lần thứ ba trở đi: phạt gấp đôi, lập biên bản.
 * Mô phỏng giản lược cho vui, mức phạt là con số của trò chơi, không phải hướng dẫn pháp luật.
 */
export type LawKind = "park" | "jaywalk" | "sidewalk" | "litter" | "noise" | "redlight" | "price";
export type Force = "csgt" | "tratu" | "congan" | "qltt";
export const FORCE_NAME: Record<Force, string> = { csgt: FORCES.csgt.name, tratu: FORCES.tratu.name, congan: FORCES.congan.name, qltt: FORCES.qltt.name };
export const LAW: Record<LawKind, { name: string; by: Force; fine: number }> = {
  park: { name: "Đậu xe sai chỗ", by: "csgt", fine: 300_000 },
  jaywalk: { name: "Băng qua đường sai chỗ", by: "csgt", fine: 100_000 },
  sidewalk: { name: "Lấn chiếm vỉa hè", by: "tratu", fine: 200_000 },
  litter: { name: "Xả rác nơi công cộng", by: "tratu", fine: 100_000 },
  noise: { name: "Gây ồn sau 21 giờ", by: "congan", fine: 150_000 },
  redlight: { name: "Vượt đèn đỏ", by: "csgt", fine: 400_000 },
  price: { name: "Không niêm yết giá", by: "qltt", fine: 200_000 },
};
/** Người có thể vi phạm trên phố: đủ mọi tầng lớp. look = hình người đứng; veh = xe đậu; agent = hàng xóm có sẵn trên phố. */
export interface Person { id: string; name: string; cls: string; kinds: LawKind[]; look?: string; veh?: string; agent?: string; minor?: boolean }
export const PEOPLE: Person[] = [
  { id: "quan", name: "Anh Quân", cls: "Giám đốc công ty", kinds: ["park", "redlight"], veh: "car_white" },
  { id: "bachu", name: "Bà chủ tiệm vàng", cls: "Người khá giả", kinds: ["park", "redlight"], veh: "car_blue" },
  { id: "taxi", name: "Tài xế taxi", cls: "Người lao động", kinds: ["park", "redlight"], veh: "taxi" },
  { id: "minh", name: "Shipper Minh", cls: "Người lao động", kinds: ["park", "redlight"], veh: "moto_red" },
  { id: "canbo", name: "Một cán bộ phường (ngoài giờ)", cls: "Cán bộ", kinds: ["park", "redlight"], veh: "moto_grey" },
  { id: "sinhvien", name: "Một sinh viên", cls: "Sinh viên", kinds: ["redlight"], veh: "moto_blue" },
  { id: "coba", name: "Cô Ba", cls: "Tiểu thương", kinds: ["sidewalk", "price"], agent: "coba" },
  { id: "dichin", name: "Dì Chín", cls: "Người bán hàng rong", kinds: ["price"], agent: "dichin" },
  { id: "chutu", name: "Chú Tư", cls: "Thợ sửa xe", kinds: ["sidewalk"], agent: "chutu" },
  { id: "dulich", name: "Một khách du lịch", cls: "Khách vãng lai", kinds: ["litter", "jaywalk"], look: "kh_dl1" },
  { id: "vanphong", name: "Một nhân viên văn phòng", cls: "Dân văn phòng", kinds: ["litter", "jaywalk"], look: "kh_vp1" },
  { id: "hocsinh", name: "Một học sinh", cls: "Học sinh", kinds: ["jaywalk", "litter"], look: "kh_hs1", minor: true },
  { id: "hangxom", name: "Chú hàng xóm", cls: "Người về hưu", kinds: ["noise", "litter"], look: "kh_dl2" },
  { id: "player", name: "Bạn", cls: "Chủ quầy cà phê", kinds: ["park", "sidewalk", "litter", "noise", "price"] },
];
export const person = (id: string): Person | undefined => PEOPLE.find((p) => p.id === id);

export type LawResult = "warn" | "fine" | "double" | "school";
export interface Case { day: number; minute: number; who: string; kind: LawKind; result: LawResult; fine: number }
export interface LawState { log?: Case[]; cases?: number; fines?: number }
export const LAW_RULES = { window: 14, logMax: 40, playerRep: 1, /** phút game giữa hai vụ tự phát */ gap: [150, 330] as [number, number], from: 7 * 60, to: 21 * 60 + 30 };

/** Lời kết ngắn của một vụ — dùng trên phố, trong sổ và trong thông báo. */
export function resultText(c: Pick<Case, "result" | "fine">): string {
  return c.result === "warn" ? "Nhắc nhở" : c.result === "school" ? "Nhắc nhở, báo về nhà trường" : c.result === "double" ? `Phạt ${fmt(c.fine)}, lập biên bản` : `Phạt ${fmt(c.fine)}`;
}
const fmt = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";

export class Law {
  /** Tắt hẳn (cho các bài kiểm tra cũ). */
  enabled = true;
  constructor(private state: GameState) {}
  private get d(): LawState { return this.state.value.law ?? {}; }
  private write(fn: (l: LawState, s: GameStateData) => void): void { this.state.update((s) => { fn((s.law ??= {}), s); }); }
  get log(): Case[] { return this.d.log ?? []; }
  get cases(): number { return this.d.cases ?? 0; }
  get fines(): number { return this.d.fines ?? 0; }
  /** Số lần đã bị xử lý trong 14 ngày gần đây (mọi loại lỗi). */
  prior(who: string, day = this.state.value.day): number { return this.log.filter((c) => c.who === who && day - c.day < LAW_RULES.window).length; }

  /** Cùng một cách tính cho mọi người. Không ghi sổ. */
  judge(who: string, kind: LawKind): Pick<Case, "result" | "fine"> {
    const n = this.prior(who), base = LAW[kind].fine;
    if (person(who)?.minor) return { result: "school", fine: 0 };
    return n === 0 ? { result: "warn", fine: 0 } : n === 1 ? { result: "fine", fine: base } : { result: "double", fine: base * 2 };
  }

  /** Xử lý một vụ: ghi sổ; nếu là người chơi thì trừ tiền phạt (không âm) và uy tín. */
  handle(who: string, kind: LawKind): Case | null {
    if (!this.enabled || !person(who) || !LAW[kind]) return null;
    const s = this.state.value, j = this.judge(who, kind);
    const c: Case = { day: s.day, minute: s.minuteOfDay, who, kind, ...j };
    this.write((l, st) => {
      if (who === "player" && c.fine) { c.fine = Math.min(c.fine, Math.max(0, st.money)); st.money -= c.fine; st.reputation = Math.max(0, st.reputation - LAW_RULES.playerRep); }
      l.log = [...(l.log ?? []), c].slice(-LAW_RULES.logMax);
      l.cases = (l.cases ?? 0) + 1;
      l.fines = (l.fines ?? 0) + c.fine;
    });
    return c;
  }

  /** Ghi vào sổ một vụ đã được xử lý ở nơi khác (đợt kiểm tra vỉa hè của người chơi) — không trừ tiền lần nữa. */
  note(who: string, kind: LawKind, result: LawResult, fine: number): void {
    if (!this.enabled || !person(who)) return;
    const s = this.state.value;
    this.write((l) => { l.log = [...(l.log ?? []), { day: s.day, minute: s.minuteOfDay, who, kind, result, fine }].slice(-LAW_RULES.logMax); l.cases = (l.cases ?? 0) + 1; l.fines = (l.fines ?? 0) + fine; });
  }
}

/** Làm sạch dữ liệu lưu. */


export function cleanLaw(raw: unknown): LawState | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as LawState, num = (v: unknown, max: number) => (typeof v === "number" && isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0);
  const out: LawState = {};
  const log = (Array.isArray(r.log) ? r.log : []).filter((c) => c && person(c.who) && LAW[c.kind] && ["warn", "fine", "double", "school"].includes(c.result))
    .map((c) => ({ day: Math.max(1, num(c.day, 1e6)), minute: num(c.minute, 1439), who: c.who, kind: c.kind, result: c.result, fine: num(c.fine, 9_999_999) })).slice(-LAW_RULES.logMax);
  if (log.length) out.log = log;
  if (num(r.cases, 1e9)) out.cases = Math.max(num(r.cases, 1e9), log.length);
  if (num(r.fines, 1e12)) out.fines = num(r.fines, 1e12);
  return out;
}
