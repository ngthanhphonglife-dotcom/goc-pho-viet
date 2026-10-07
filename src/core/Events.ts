import type { Debt, LoanKind } from "./Debt";
import type { LawKind } from "./Law";
import type { ForceId } from "./Forces";
import type { GameState, GameStateData } from "./GameState";
import type { Relations } from "./Relations";
import { currentLevel } from "./Reputation";
import type { CartChoice, Gender, Motive } from "./Story";
import type { RoleId, Roles } from "./Roles";

/**
 * Bộ máy sự kiện đời sống (Phase 31).
 * Mỗi sáng xét hoàn cảnh của người chơi (tiền, uy tín, nợ, thời tiết, lý do nghỉ việc, hàng xóm thân tới đâu…)
 * rồi cho xảy ra MỘT chuyện phù hợp. Chuyện nào cũng có lựa chọn; lựa chọn có hậu quả ngay (tiền, uy tín, kho, tình thân)
 * và hậu quả kéo dài (khách đông / vắng trong vài ngày, một chuyện khác tìm tới sau đó).
 * Chuyện đời thường, mô phỏng cho vui: không bạo lực, không đút lót, cơ quan chức năng làm đúng việc.
 */
export interface Ctx {
  day: number; /** 1 = Thứ Hai … 7 = Chủ Nhật */ weekday: number;
  money: number; rep: number; level: number;
  /** thời tiết đang hiện: sunny | cloudy | lightRain | heavyRain … */ kind: string;
  debt: number; arrears: number; lateWeeks: number; loan: (k: LoanKind) => boolean; bankLate: boolean;
  motive?: Motive; cart?: CartChoice; gender: Gender;
  /** số liệu hôm qua (0 nếu chưa có) */ cups: number; lost: number; profit: number;
  hearts: (id: string) => number; stock: (id: string) => number; canopy: number;
  flag: (id: string) => boolean; name: string; shop: string;
  /** mức tin cậy 0–5 của một người có vai trò (Phase 34) */ trust: (id: RoleId) => number;
}

export type Effect =
  | { t: "money"; n: number } | { t: "rep"; n: number } | { t: "stock"; id: string; n: number } | { t: "heart"; who: string; n: number }
  /** hậu quả kéo dài: lượng khách × rate trong `days` ngày */
  | { t: "mod"; id: string; rate: number; days: number; note: string; /** tiền tip × */ tip?: number; /** giá nhập nguyên liệu × */ cost?: number }
  /** một vụ vi phạm được lực lượng xử lý ngay trên phố (Phase 32) */
  | { t: "law"; who: string; kind: LawKind }
  /** gọi một lực lượng tới làm việc ngay trên phố (cấp cứu, chữa cháy, sửa điện — Phase 33) */
  | { t: "service"; force: ForceId; label: string; stay?: number; /** người cần giúp ngồi tại chỗ */ patient?: string; /** khói bốc lên tại chỗ */ fx?: "smoke" }
  /** đổi mức tin cậy của một người có vai trò (Phase 34) */
  | { t: "role"; who: RoleId; n: number }
  | { t: "flag"; id: string }
  /** một chuyện khác sẽ tới sau `days` ngày */
  | { t: "later"; event: string; days: number }
  /** mất buổi sáng: đồng hồ nhảy tới `to` phút */
  | { t: "skip"; to: number }
  | { t: "arrears"; n: number } | { t: "extend"; kind: LoanKind; days: number } | { t: "stretch" };

export interface Choice { text: string; /** lý do chưa chọn được (null = chọn được) */ need?: (c: Ctx) => string | null; effects: Effect[]; result: string }
export interface EventDef {
  id: string; title: string;
  /** chân dung người tới: "chars/portrait_x" hoặc "story/p_x"; hoặc tranh "story/room" (tự thêm _m/_f) */
  who?: string; art?: string; name?: string;
  text: (c: Ctx) => string;
  /** điều kiện để chuyện có thể tự xảy ra (chuyện chỉ tới theo hẹn thì để trống) */
  when?: (c: Ctx) => boolean;
  /** "day" = chuyện xảy ra giữa buổi bán (mặc định: buổi sáng) */ slot?: "day";
  weight?: number; once?: boolean; /** số ngày tối thiểu giữa hai lần */ cooldown?: number;
  choices: Choice[];
}
export interface Mod { id: string; rate: number; until: number; note: string; tip?: number; cost?: number }
export interface EventsState { last?: number; seen?: Record<string, number>; flags?: string[]; mods?: Mod[]; queue?: { id: string; day: number }[]; pending?: string; /** giờ hẹn cho chuyện giữa buổi của hôm nay */ dayAt?: { day: number; minute: number }; log?: { day: number; id: string; choice: number }[] }

/** Ngày đầu chưa có chuyện gì (còn học việc); sau đó cách ít nhất một ngày mới có chuyện mới. */
export const EVENT_RULES = { firstDay: 3, gap: 2, chance: 0.6, logMax: 30, rateMin: 0.6, rateMax: 1.4, /** chuyện giữa buổi: khả năng mỗi ngày, khung giờ */ dayChance: 0.45, dayFrom: 9 * 60, dayTo: 17 * 60, tipMin: 0.5, tipMax: 2, costMin: 0.8, costMax: 1.3 };

export interface Outcome { event: EventDef; choice: Choice; index: number; notes: string[] }

export class Events {
  /** Tắt hẳn (cho các bài kiểm tra cũ). */
  enabled = true;
  rng: () => number = Math.random;
  /** Boot cung cấp. */
  kind: () => string = () => "sunny";
  canopy: () => number = () => 0;
  skipTo: (minute: number) => void = () => {};
  itemName: (id: string) => string = (id) => id;
  whoName: (id: string) => string = (id) => id;
  /** Phase 34: những người có vai trò (Boot gắn). */
  roles: Roles | null = null;

  constructor(private state: GameState, private defs: EventDef[], private debt: Debt, private relations: Relations) {}

  private get d(): EventsState { return this.state.value.events ?? {}; }
  private write(fn: (e: EventsState, s: GameStateData) => void): void { this.state.update((s) => { fn((s.events ??= {}), s); }); }
  def(id: string): EventDef | null { return this.defs.find((e) => e.id === id) ?? null; }
  get all(): EventDef[] { return this.defs; }
  get pending(): EventDef | null { return this.d.pending ? this.def(this.d.pending) : null; }
  get log() { return this.d.log ?? []; }
  flag(id: string): boolean { return (this.d.flags ?? []).includes(id); }
  /** Hậu quả đang còn hiệu lực hôm nay. */
  get mods(): Mod[] { const day = this.state.value.day; return (this.d.mods ?? []).filter((m) => m.until >= day); }
  /** Hệ số khách do các chuyện đang diễn ra (có chặn trên / dưới). */
  get rateMul(): number {
    if (!this.enabled) return 1;
    return Math.max(EVENT_RULES.rateMin, Math.min(EVENT_RULES.rateMax, this.mods.reduce((n, m) => n * m.rate, 1)));
  }

  /** Hệ số tiền tip và giá nhập nguyên liệu do các chuyện đang diễn ra. */
  get tipMul(): number { return this.enabled ? Math.max(EVENT_RULES.tipMin, Math.min(EVENT_RULES.tipMax, this.mods.reduce((n, m) => n * (m.tip ?? 1), 1))) : 1; }
  get costMul(): number { return this.enabled ? Math.max(EVENT_RULES.costMin, Math.min(EVENT_RULES.costMax, this.mods.reduce((n, m) => n * (m.cost ?? 1), 1))) : 1; }
  /** Boot cung cấp: dựng cảnh xử lý vi phạm trên phố. */
  onLaw: (who: string, kind: LawKind) => void = () => {};
  /** Boot cung cấp: gọi xe của một lực lượng tới làm việc. */
  onService: (force: ForceId, label: string, stay?: number, extra?: { patient?: string; fx?: "smoke" }) => void = () => {};

  ctx(): Ctx {
    const s = this.state.value, y = (s.history ?? []).find((h) => h.day === s.day - 1), bank = this.debt.loan("bank");
    return {
      day: s.day, weekday: ((s.day - 1) % 7) + 1, money: s.money, rep: s.reputation, level: currentLevel(s), kind: this.kind(),
      debt: this.debt.total, arrears: this.debt.arrears, lateWeeks: this.debt.lateWeeks, loan: (k) => !!this.debt.loan(k), bankLate: (bank?.late ?? 0) > 0,
      motive: s.story?.motive, cart: s.story?.cart, gender: s.story?.gender === "f" ? "f" : "m",
      cups: y?.cups ?? 0, lost: s.events?.flags?.includes("_lost3") ? 3 : 0, profit: y?.profit ?? 0,
      hearts: (id) => this.relations.hearts(id), stock: (id) => s.stock?.[id] ?? 0, canopy: this.canopy(),
      trust: (id) => this.roles?.trust(id) ?? 2,
      flag: (id) => this.flag(id), name: s.profile?.name ?? "bạn", shop: s.profile?.shop ?? "quán",
    };
  }

  /** Những chuyện có thể tự xảy ra hôm nay. */
  eligible(c = this.ctx(), slot: "morning" | "day" = "morning"): EventDef[] {
    const seen = this.d.seen ?? {};
    return this.defs.filter((e) => e.when && (e.slot ?? "morning") === slot && !(e.once && seen[e.id] !== undefined) && (seen[e.id] === undefined || c.day - seen[e.id] >= (e.cooldown ?? 10)) && e.when(c));
  }

  /** Hẹn một chuyện vào ngày `day` (không hẹn trùng). */
  queue(id: string, day: number): void {
    if (!this.enabled || !this.def(id)) return;
    this.write((e) => { if (!(e.queue ?? []).some((q) => q.id === id)) e.queue = [...(e.queue ?? []), { id, day }]; });
  }

  /** Sáng ngày mới: dọn hậu quả đã hết hạn, rồi chọn chuyện của hôm nay (hoặc không có gì). */
  roll(day: number): EventDef | null {
    if (!this.enabled) return null;
    if (this.pending) return this.pending;
    this.write((e) => { if (e.mods) { e.mods = e.mods.filter((m) => m.until >= day); if (!e.mods.length) delete e.mods; } });
    const due = (this.d.queue ?? []).filter((q) => q.day <= day).sort((a, b) => a.day - b.day)[0];
    let pick: EventDef | null = due ? this.def(due.id) : null;
    if (due) this.write((e) => { e.queue = (e.queue ?? []).filter((q) => q !== due && q.id !== due.id); if (!e.queue.length) delete e.queue; });
    if (!pick && day >= EVENT_RULES.firstDay && day - (this.d.last ?? -99) >= EVENT_RULES.gap && this.rng() < EVENT_RULES.chance) {
      const pool = this.eligible();
      let x = this.rng() * pool.reduce((n, e) => n + (e.weight ?? 1), 0);
      for (const e of pool) { x -= e.weight ?? 1; if (x <= 0) { pick = e; break; } }
      pick ??= pool[pool.length - 1] ?? null;
    }
    if (pick) this.start(pick.id);
    // hẹn giờ cho chuyện giữa buổi (nếu hôm nay có)
    const at = day >= EVENT_RULES.firstDay && this.rng() < EVENT_RULES.dayChance ? Math.round(EVENT_RULES.dayFrom + this.rng() * (EVENT_RULES.dayTo - EVENT_RULES.dayFrom)) : null;
    this.write((e) => { if (at === null) delete e.dayAt; else e.dayAt = { day, minute: at }; });
    return pick;
  }

  /** Giữa buổi bán: tới giờ hẹn thì cho một chuyện hợp hoàn cảnh xảy ra (mỗi ngày tối đa một lần). */
  tick(minute: number): EventDef | null {
    const at = this.d.dayAt, day = this.state.value.day;
    if (!this.enabled || !at || this.pending || at.day !== day || minute < at.minute) return null;
    this.write((e) => { delete e.dayAt; });
    const pool = this.eligible(this.ctx(), "day");
    if (!pool.length) return null;
    let x = this.rng() * pool.reduce((n, e) => n + (e.weight ?? 1), 0), pick = pool[pool.length - 1];
    for (const e of pool) { x -= e.weight ?? 1; if (x <= 0) { pick = e; break; } }
    return this.start(pick.id);
  }

  /** Cho một chuyện xảy ra ngay (bộ máy hoặc bài kiểm tra gọi). */
  start(id: string): EventDef | null {
    const e = this.def(id);
    if (!this.enabled || !e) return null;
    const day = this.state.value.day;
    this.write((d) => { d.pending = id; d.last = day; d.seen = { ...(d.seen ?? {}), [id]: day }; });
    return e;
  }

  /** Vì sao chưa chọn được lựa chọn i (null = chọn được). */
  blocked(i: number): string | null {
    const c = this.pending?.choices[i];
    return c ? (c.need?.(this.ctx()) ?? null) : "Không có lựa chọn này.";
  }

  /** Người chơi chọn: áp hậu quả, ghi sổ, trả về lời kết và các dòng tóm tắt hậu quả. */
  choose(i: number): Outcome | null {
    const event = this.pending;
    if (!event || this.blocked(i)) return null;
    const choice = event.choices[i], day = this.state.value.day, notes: string[] = [];
    let skip: number | null = null;
    const laws: { who: string; kind: LawKind }[] = [];
    const calls: { force: ForceId; label: string; stay?: number; patient?: string; fx?: "smoke" }[] = [];
    for (const f of choice.effects) {
      if (f.t === "heart") { this.relations.boost(f.who, f.n); notes.push(`${this.whoName(f.who)} quý bạn hơn`); }
      else if (f.t === "arrears") { const before = this.debt.arrears; this.debt.forgive(-f.n); if (before !== this.debt.arrears) notes.push(`Tiền trọ còn thiếu ${fmt(this.debt.arrears - before)}`); }
      else if (f.t === "extend") { if (this.debt.extend(f.kind, f.days)) notes.push(`Được hẹn thêm ${f.days} ngày`); }
      else if (f.t === "stretch") { if (this.debt.stretchBank()) notes.push("Quỹ tín dụng lập lại lịch trả, mỗi kỳ nhẹ hơn"); }
      else if (f.t === "role") { const n = this.roles?.change(f.who, f.n, event.title) ?? 0; if (n) { const nm = this.roles!.def(f.who).name, ef = this.roles!.effect(f.who); notes.push(n > 0 ? `${nm} tin bạn hơn (${ef})` : `${nm} kém tin bạn (${ef})`); } }
      else if (f.t === "law") laws.push({ who: f.who, kind: f.kind });
      else if (f.t === "service") calls.push({ force: f.force, label: f.label, stay: f.stay, patient: f.patient, fx: f.fx });
      else if (f.t === "skip") { skip = f.to; notes.push(`Mất buổi sáng, ${hm(f.to)} mới mở quầy`); }
    }
    this.write((d, s) => {
      for (const f of choice.effects) {
        if (f.t === "money") { const n = Math.max(-s.money, f.n); s.money += n; if (n) notes.push(`Tiền ${fmt(n)}`); }
        else if (f.t === "rep") { const n = Math.max(-s.reputation, f.n); s.reputation += n; if (n) notes.push(`Uy tín ${n > 0 ? "+" : "−"}${Math.abs(n)}`); }
        else if (f.t === "stock") { const st = (s.stock ??= {}); const n = Math.max(-(st[f.id] ?? 0), f.n); st[f.id] = (st[f.id] ?? 0) + n; if (n) notes.push(`${this.itemName(f.id)} ${n > 0 ? "+" : "−"}${Math.abs(n)}`); }
        else if (f.t === "mod") { d.mods = [...(d.mods ?? []).filter((m) => m.id !== f.id), { id: f.id, rate: f.rate, until: day + f.days - 1, note: f.note, ...(f.tip ? { tip: f.tip } : {}), ...(f.cost ? { cost: f.cost } : {}) }];
          notes.push(f.tip ? `${f.note}: ${pct(f.tip)} tiền tip trong ${f.days} ngày` : f.cost ? `${f.note}: giá nhập ${pct(f.cost)} trong ${f.days} ngày` : `${f.note}: ${pct(f.rate)} khách trong ${f.days} ngày`); }
        else if (f.t === "flag") { if (!(d.flags ?? []).includes(f.id)) d.flags = [...(d.flags ?? []), f.id]; }
        else if (f.t === "later") { if (!(d.queue ?? []).some((q) => q.id === f.event)) d.queue = [...(d.queue ?? []), { id: f.event, day: day + f.days }]; }
      }
      delete d.pending;
      d.log = [...(d.log ?? []), { day, id: event.id, choice: i }].slice(-EVENT_RULES.logMax);
    });
    if (skip !== null) this.skipTo(skip);
    for (const l of laws) this.onLaw(l.who, l.kind);
    for (const c of calls) this.onService(c.force, c.label, c.stay, { patient: c.patient, fx: c.fx });
    return { event, choice, index: i, notes };
  }

  /** Ghi nhớ một tình trạng để chuyện sau xét tới (vd. hôm qua nhiều khách bỏ đi). */
  mark(id: string, on: boolean): void {
    if (!this.enabled || this.flag(id) === on) return;
    this.write((d) => { d.flags = on ? [...(d.flags ?? []), id] : (d.flags ?? []).filter((f) => f !== id); });
  }

  /** Lời nhắc buổi sáng về những chuyện còn đang ảnh hưởng. */
  notes(day: number): string[] {
    if (!this.enabled) return [];
    return this.mods.map((m) => `${m.note} (${modText(m)}, còn ${m.until - day + 1} ngày)`);
  }
}

const fmt = (n: number) => (n > 0 ? "+" : "−") + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
/** Tác động của một hậu quả, viết ngắn. */
export const modText = (m: Pick<Mod, "rate" | "tip" | "cost">): string => (m.tip ? `${pct(m.tip)} tiền tip` : m.cost ? `giá nhập ${pct(m.cost)}` : `${pct(m.rate)} khách`);
const pct = (r: number) => (r >= 1 ? "+" : "−") + Math.round(Math.abs(r - 1) * 100) + "%";
const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

/** Làm sạch dữ liệu lưu. */
export function cleanEvents(raw: unknown, known: (id: string) => boolean): EventsState | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as EventsState, out: EventsState = {};
  const num = (v: unknown) => typeof v === "number" && isFinite(v);
  if (num(r.last)) out.last = Math.round(r.last!);
  if (r.seen && typeof r.seen === "object") { const seen: Record<string, number> = {}; for (const [k, v] of Object.entries(r.seen)) if (known(k) && num(v)) seen[k] = Math.round(v); if (Object.keys(seen).length) out.seen = seen; }
  if (Array.isArray(r.flags)) { const f = [...new Set(r.flags.filter((x) => typeof x === "string" && x.length < 40))].slice(0, 80); if (f.length) out.flags = f; }
  if (Array.isArray(r.mods)) { const m = r.mods.filter((x) => x && typeof x.id === "string" && num(x.rate) && num(x.until) && typeof x.note === "string").map((x) => ({ id: x.id, rate: Math.max(0.5, Math.min(1.5, x.rate)), until: Math.round(x.until), note: x.note.slice(0, 80), ...(num(x.tip) ? { tip: Math.max(0.5, Math.min(2, x.tip!)) } : {}), ...(num(x.cost) ? { cost: Math.max(0.8, Math.min(1.3, x.cost!)) } : {}) })).slice(0, 12); if (m.length) out.mods = m; }
  if (Array.isArray(r.queue)) { const q = r.queue.filter((x) => x && known(x.id) && num(x.day)).map((x) => ({ id: x.id, day: Math.round(x.day) })).slice(0, 12); if (q.length) out.queue = q; }
  if (typeof r.pending === "string" && known(r.pending)) out.pending = r.pending;
  if (r.dayAt && num(r.dayAt.day) && num(r.dayAt.minute)) out.dayAt = { day: Math.round(r.dayAt.day), minute: Math.max(0, Math.min(1439, Math.round(r.dayAt.minute))) };
  if (Array.isArray(r.log)) { const l = r.log.filter((x) => x && known(x.id) && num(x.day) && num(x.choice)).map((x) => ({ day: Math.round(x.day), id: x.id, choice: Math.round(x.choice) })).slice(-EVENT_RULES.logMax); if (l.length) out.log = l; }
  return out;
}
