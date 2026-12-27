import type { Recipe } from "../data/items";
import { TYPES, type CustomerType } from "../world/customerTypes";

/**
 * Phase 98 — Bán trong quán, đứng sau quầy.
 * Tối đa ba khách đứng trước quầy, mỗi khách một mâm. Chạm đồ nghề để bỏ vào mâm đang chọn; phin, máy pha, bình lắc, lò hâm tự chạy
 * nên làm được nhiều ly cùng lúc. Lớp này chỉ giữ luật (không vẽ, không đụng tiền); màn hình ở src/screens/CounterPanel.ts, tiền nong ở Boot.
 */
export type StationId = "cup" | "phin" | "espresso" | "condensed" | "milk" | "sugar" | "tea" | "kumquat" | "shaker" | "ice" | "cake"
  | "peach" | "orange" | "yogurt" | "redbean" | "coconut" | "xoi" | "topping";
export interface CounterStep { st: StationId; /** máy pha làm thay phin được */ alt?: StationId; done?: boolean; /** giây còn lại / tổng (đang tự chạy) */ left?: number; dur?: number; by?: StationId }

export const COUNTER = {
  slots: 3,
  /** giây tự chạy của từng món đồ (nhân với độ dễ của máy pha đã nâng cấp) */
  run: { phin: 6, espresso: 3, shaker: 1.6, cake: 2.5 } as Partial<Record<StationId, number>>,
  /** máy pha hai họng: cùng lúc hai ly */
  heads: 2,
  /** trong nhà, khách ghé đều hơn ngoài xe một chút */
  rateMul: 1.15,
  /** giây khách bước vào / bước ra */
  enter: 0.7, leave: 1.1,
  /** khách trong quán chờ thoải mái hơn (ba người một lúc) */
  patience: 1.35,
  /** khả năng khách gọi bánh ngọt khi có tủ bánh */
  pastry: 0.14,
  /** 0.103.0: chủ quán ngưng tay từng này giây thì người phụ làm giúp cả mâm đang chọn, và đưa giúp ly đã xong */
  idle: 5,
  /** người phụ vừa làm vừa phụ việc khác nên chậm hơn lúc đứng xe: một người không gánh nổi cả quán, chủ vẫn phải làm */
  crewSlow: 1.9,
  /** 0.105.0: phục vụ (Tâm) đi tới chỗ khách / đi về (giây), và nghỉ giữa hai lượt */
  walk: 0.9, rest: 0.5,
};
/** Mã của phục vụ trong tray.by (không phải người phụ, không pha chế). */
export const WAITER_ID = "tam";

/** Các bước ở quầy, rút gọn từ công thức pha ngoài xe: mỗi nguyên liệu một lần chạm, ly luôn lấy trước, lắc luôn sau cùng. */
export function counterSteps(r: Recipe): CounterStep[] {
  if (r.kind === "food" || !r.steps.length) return [{ st: "cake" }];
  const out: CounterStep[] = [{ st: "cup" }], seen = new Set<StationId>(["cup"]);
  const add = (st: StationId, alt?: StationId) => { if (!seen.has(st)) { seen.add(st); out.push(alt ? { st, alt } : { st }); } };
  let shaken = false;
  for (const step of r.steps) for (const a of step.acts) {
    switch (a.tool) {
      case "phin": case "beans": case "kettle": case "grinder": add("phin", "espresso"); break;
      case "ice": case "crusher": case "crushed": add("ice"); break;
      case "shaker": shaken = true; break;
      case "condensed": case "milk": case "sugar": case "tea": case "kumquat": case "peach": case "orange": case "yogurt": case "redbean": case "coconut": case "xoi": case "topping": add(a.tool); break;
    }
  }
  if (shaken) add("shaker");
  return out;
}

export type GuestState = "enter" | "wait" | "leave";
export interface CounterGuest {
  uid: number; slot: number; type: CustomerType; face: string; name: string; recipe: string;
  /** khách quen (id trong REGULARS) */ reg?: string;
  /** 0.104.0: bạn trong nhóm tiệc sinh nhật */ party?: boolean;
  /** 0.105.0: khách đặc biệt có chuyện muốn kể (id trong SPECIALS) */ special?: string;
  /** nhận món rồi nhưng còn nán lại kể chuyện */ stay?: boolean;
  state: GuestState; t: number; patience: number; max: number; mood?: "happy" | "ok" | "meh" | "angry";
}
export interface Tray { guest: number; steps: CounterStep[]; /** số lần làm sai */ slips: number; /** người phụ đang làm mâm này */ by?: string }
/** 0.103.0: người phụ trong ca đứng quầy cùng. */
export interface Crew { id: string; /** giây pha một ly */ brew: number; /** giây chuẩn bị trước khi đưa ly */ serve: number; /** mâm đang làm */ slot: number | null; t: number }
export type Tap = { ok: true; slot: number; step: CounterStep; ready: boolean } | { ok: false; why: "empty" | "wrong" | "cup" | "early" | "busy"; slot: number };
export interface Visit { type: CustomerType; face: string; name: string; recipe: string; reg?: string; party?: boolean; special?: string; patience?: number; max?: number }
/** 0.105.0: phục vụ mang ly đã xong, ly pha sẵn và bánh ra cho khách. Không pha. */
export interface CounterWaiter { phase: "idle" | "go" | "back"; slot: number | null; uid: number; recipe: string; t: number }

const idleWaiter = (): CounterWaiter => ({ phase: "idle", slot: null, uid: 0, recipe: "", t: 0 });

export class Counter {
  guests: (CounterGuest | null)[] = [null, null, null];
  trays: (Tray | null)[] = [null, null, null];
  sel = 0;
  open = false;
  /** Đang dọn quầy: phục vụ nốt rồi ra phố, không nhận khách mới. */
  closing = false;
  private uid = 0;
  private timer = 1.2;
  rng: () => number = Math.random;
  rate: () => number = () => 0;
  /** Khách kế tiếp (Boot chọn mặt, món); null = lần này không có ai. */
  next: () => Visit | null = () => null;
  recipe: (id: string) => Recipe = () => { throw new Error("chưa nối công thức"); };
  patienceMul: () => number = () => 1;
  drainMul: () => number = () => 1;
  /** Máy pha đã nâng cấp thì phin, máy chạy nhanh hơn. */
  ease: () => number = () => 1;
  onLost: (g: CounterGuest) => void = () => {};
  onArrive: (g: CounterGuest) => void = () => {};
  onReady: (slot: number) => void = () => {};
  /** Người phụ đưa ly đã xong cho khách. */
  onCrewServe: (slot: number, id: string) => void = () => {};
  /** 0.104.0: người đang chờ tới lượt vào quầy (nhóm tiệc bốn bạn mà quầy có ba chỗ): vào trước mọi khách khác. */
  waitlist: (() => Visit | null)[] = [];
  private gap = 0;
  /** Nhóm tiệc còn ai chưa có món. */
  get partyLeft(): number { return this.waitlist.length + this.waiting.filter((g) => g.party).length; }
  crew: Crew[] = [];
  waiter: CounterWaiter | null = null;
  /** Có ly pha sẵn đúng món không. */
  hasReady: (recipe: string) => boolean = () => false;
  /** Trả công cho phục vụ lúc nhận việc đầu tiên trong ngày; false = hôm nay cậu ấy nghỉ. */
  hireWaiter: () => boolean = () => true;
  /** Phục vụ tới chỗ khách: đưa ly vừa làm xong hoặc ly pha sẵn. */
  onWaiterServe: (slot: number, how: "done" | "ready") => void = () => {};
  private hands = 0;
  onChange: () => void = () => {};

  start(): void { this.guests = [null, null, null]; this.trays = [null, null, null]; this.sel = 0; this.hands = 0; this.waitlist = []; for (const c of this.crew) c.slot = null; if (this.waiter) this.waiter = idleWaiter(); this.open = true; this.closing = false; this.timer = 1.2; this.onChange(); }
  stop(): void { this.open = false; this.closing = false; this.waitlist = []; this.guests = [null, null, null]; this.trays = [null, null, null]; this.onChange(); }

  /** Ai đang trong ca (gọi mỗi khung hình; hết ca thì bỏ mâm đang làm dở lại cho chủ). */
  setCrew(list: { id: string; brew: number; serve: number }[]): void {
    const same = list.length === this.crew.length && list.every((c, i) => this.crew[i].id === c.id);
    if (same) { list.forEach((c, i) => { this.crew[i].brew = c.brew; this.crew[i].serve = c.serve; }); return; }
    const old = this.crew;
    this.crew = list.map((c) => ({ ...(old.find((o) => o.id === c.id) ?? { slot: null, t: 0 }), ...c }));
    for (const t of this.trays) if (t?.by && t.by !== WAITER_ID && !this.crew.some((c) => c.id === t.by)) delete t.by;
    this.onChange();
  }
  /** Người phụ chọn mâm: khách sốt ruột nhất trước, chừa mâm chủ quán đang làm (trừ khi chủ ngưng tay). */
  private crewPick(): number | null {
    const free = this.hands >= COUNTER.idle;
    const o = this.guests.filter((g): g is CounterGuest => !!g && g.state === "wait" && !!this.trays[g.slot] && !this.trays[g.slot]!.by && this.waiter?.slot !== g.slot && (free || (g.slot !== this.sel && !this.done(g.slot))))
      .sort((a, b) => a.patience / a.max - b.patience / b.max)[0];
    return o ? o.slot : null;
  }
  private crewWork(dt: number): boolean {
    let changed = false;
    for (const c of this.crew) {
      let tray = c.slot === null ? null : this.trays[c.slot];
      if (!tray || tray.by !== c.id) {
        const s = this.crewPick();
        if (s === null) { if (c.slot !== null) changed = true; c.slot = null; continue; }
        c.slot = s; c.t = 0; tray = this.trays[s]!; tray.by = c.id; changed = true;
        // chủ quán đang rảnh mắt ở mâm khác thì để con trỏ ở mâm chưa ai làm
        if (this.sel === s) { const other = this.waiting.find((g) => g.slot !== s && this.trays[g.slot] && !this.trays[g.slot]!.by); if (other) this.sel = other.slot; }
      }
      c.t += dt;
      if (this.done(c.slot!)) { if (c.t >= c.serve) { c.t = 0; this.onCrewServe(c.slot!, c.id); } continue; }
      if (c.t < (c.brew * COUNTER.crewSlow) / tray.steps.length) continue;
      const step = this.nextStep(c.slot!);
      if (!step || (step.st === "shaker" && tray.steps.some((x) => x !== step && !x.done))) continue;   // chờ phin nhỏ xong
      c.t = 0; changed = true;
      step.by = step.st;
      const dur = COUNTER.run[step.st];
      if (dur) step.dur = step.left = dur / Math.max(0.5, step.st === "phin" ? this.ease() : 1); else step.done = true;
      if (this.done(c.slot!)) this.onReady(c.slot!);
    }
    return changed;
  }

  /** 0.105.0: có phục vụ trong ca hay không (gọi mỗi khung hình). */
  setWaiter(on: boolean): void {
    if (on === !!this.waiter) return;
    this.waiter = on ? idleWaiter() : null;
    if (!on) for (const t of this.trays) if (t?.by === WAITER_ID) delete t.by;
    this.onChange();
  }
  private untouched(t: Tray): boolean { return !t.steps.some((s) => s.done || s.left !== undefined); }
  /** Khách nào phục vụ lo được lúc này: ly chủ vừa pha xong, bánh trong tủ, hoặc ly pha sẵn trên khay. */
  private waiterPick(): CounterGuest | null {
    return this.guests.filter((g): g is CounterGuest => {
      const t = g && g.state === "wait" ? this.trays[g.slot] : null;
      return !!t && !t.by && (this.done(g!.slot) || (this.untouched(t) && (t.steps[0].st === "cake" || this.hasReady(g!.recipe))));
    }).sort((a, b) => a.patience / a.max - b.patience / b.max)[0] ?? null;
  }
  private waiterWork(dt: number): boolean {
    const w = this.waiter;
    if (!w) return false;
    w.t += dt;
    if (w.phase === "idle") {
      if (w.t < COUNTER.rest) return false;
      const g = this.waiterPick();
      if (!g || !this.hireWaiter() || !this.waiter) return false;
      const tray = this.trays[g.slot]!;
      Object.assign(w, { phase: "go", slot: g.slot, uid: g.uid, recipe: g.recipe, t: 0 });
      if (tray.steps[0].st === "cake" && this.untouched(tray)) { tray.by = WAITER_ID; const s = tray.steps[0], dur = COUNTER.run.cake!; s.by = "cake"; s.dur = s.left = dur; }
      return true;
    }
    if (w.phase === "back") { if (w.t < COUNTER.walk) return false; Object.assign(w, { phase: "idle", slot: null, t: 0 }); return true; }
    const slot = w.slot!, g = this.guests[slot], tray = this.trays[slot], here = !!g && g.uid === w.uid && g.state === "wait" && !!tray;
    if (here && (w.t < COUNTER.walk || (tray.by === WAITER_ID && !this.done(slot)))) return false;   // đang đi, hoặc chờ bánh hâm xong
    Object.assign(w, { phase: "back", t: 0 });
    if (here) { if (this.done(slot)) this.onWaiterServe(slot, "done"); else if (this.untouched(tray) && this.hasReady(g.recipe)) this.onWaiterServe(slot, "ready"); }
    return true;
  }

  stepsFor(r: Recipe): CounterStep[] { return counterSteps(r); }
  get waiting(): CounterGuest[] { return this.guests.filter((g): g is CounterGuest => !!g && g.state !== "leave"); }
  /** Món đang pha dở (để trừ phần nguyên liệu đã hứa cho khách trước). */
  get pending(): string[] { return this.waiting.map((g) => g.recipe); }

  spawn(v: Visit): CounterGuest | null {
    // chỗ giữa trước, rồi hai bên
    const slot = [1, 0, 2].find((i) => !this.guests[i]);
    if (!this.open || slot === undefined) return null;
    const max = v.max ?? TYPES[v.type].patience * this.patienceMul() * COUNTER.patience;
    const g: CounterGuest = { uid: ++this.uid, slot, type: v.type, face: v.face, name: v.name, recipe: v.recipe, ...(v.reg ? { reg: v.reg } : {}), ...(v.party ? { party: true } : {}), ...(v.special ? { special: v.special } : {}), state: "enter", t: 0, patience: v.patience ?? max, max };
    this.guests[slot] = g;
    this.trays[slot] = { guest: g.uid, steps: counterSteps(this.recipe(v.recipe)), slips: 0 };
    if (!this.trays[this.sel] || this.done(this.sel)) this.sel = slot;
    this.onArrive(g);
    this.onChange();
    return g;
  }

  /** Bước kế tiếp còn chưa làm (bước đang tự chạy coi như đã giao cho máy). */
  nextStep(slot: number): CounterStep | null { return this.trays[slot]?.steps.find((s) => !s.done && s.left === undefined) ?? null; }
  done(slot: number): boolean { const t = this.trays[slot]; return !!t && t.steps.every((s) => s.done); }
  running(st: StationId): number { return this.trays.reduce((n, t) => n + (t?.steps.filter((s) => s.left !== undefined && s.by === st).length ?? 0), 0); }

  private want(slot: number, st: StationId): CounterStep | null { return this.trays[slot]?.steps.find((s) => !s.done && s.left === undefined && (s.st === st || s.alt === st)) ?? null; }

  /** Chạm một món đồ: bỏ vào mâm đang chọn; mâm đó không cần mà mâm khác cần thì tự chuyển sang mâm đó. */
  tap(st: StationId): Tap {
    this.hands = 0;
    if (!this.trays.some(Boolean)) return { ok: false, why: "empty", slot: this.sel };
    let slot = this.sel, step = this.want(slot, st);
    if (!step) {
      const other = [0, 1, 2].filter((i) => i !== slot && this.want(i, st)).sort((a, b) => Number(!!this.trays[a]?.by) - Number(!!this.trays[b]?.by) || (this.guests[a]?.patience ?? 0) - (this.guests[b]?.patience ?? 0))[0];
      if (other === undefined) { const t = this.trays[slot]; if (t && !this.done(slot)) t.slips++; this.onChange(); return { ok: false, why: "wrong", slot }; }
      slot = other; step = this.want(slot, st)!;
    }
    const tray = this.trays[slot]!;
    if (step.st !== "cup" && step.st !== "cake" && !tray.steps[0].done) { this.sel = slot; this.onChange(); return { ok: false, why: "cup", slot }; }   // chưa có ly
    if (step.st === "shaker" && tray.steps.some((s) => s !== step && !s.done)) { this.sel = slot; this.onChange(); return { ok: false, why: "early", slot }; }   // còn thiếu đồ, chưa lắc được
    if (st === "espresso" && this.running("espresso") >= COUNTER.heads) return { ok: false, why: "busy", slot };
    if (tray.steps.find((s) => !s.done && s.left === undefined) !== step) tray.slips += 0.5;   // làm lộn thứ tự: ly vẫn uống được, chỉ kém ngon chút
    this.sel = slot;
    const dur = COUNTER.run[st];
    step.by = st;
    if (dur) { step.dur = step.left = dur / Math.max(0.5, st === "phin" || st === "espresso" ? this.ease() : 1); }
    else step.done = true;
    const ready = this.done(slot);
    if (ready) this.onReady(slot);
    this.onChange();
    return { ok: true, slot, step, ready };
  }

  /** Chất lượng ly: làm đúng là Tuyệt hảo, lộn thứ tự hoặc nhầm một lần là Ngon, nhầm nhiều là Tạm được. */
  quality(slot: number): number { const s = this.trays[slot]?.slips ?? 0; return s <= 0 ? 3 : s <= 1 ? 2 : 1; }

  /** Đổ ly trong mâm, làm lại từ đầu. */
  discard(slot = this.sel): boolean {
    const g = this.guests[slot], t = this.trays[slot];
    if (!g || !t || !t.steps.some((s) => s.done || s.left !== undefined)) return false;
    this.trays[slot] = { guest: g.uid, steps: counterSteps(this.recipe(g.recipe)), slips: 0 };
    this.onChange();
    return true;
  }

  /** Đưa ly (đã đủ bước, hoặc lấy ly pha sẵn trên khay): khách nhận rồi đi. */
  serve(slot: number, mood: CounterGuest["mood"]): CounterGuest | null {
    const g = this.guests[slot];
    if (!g || g.state === "leave") return null;
    g.state = "leave"; g.t = 0; g.mood = mood;
    this.trays[slot] = null;
    this.reselect();
    this.onChange();
    return g;
  }
  /** Khách đặc biệt nán lại kể chuyện; kể xong mới ra về. */
  stay(uid: number, on: boolean): void { const g = this.guests.find((x) => x?.uid === uid); if (!g || !!g.stay === on) return; if (on) g.stay = true; else delete g.stay; g.t = 0; this.onChange(); }
  select(slot: number): void { this.hands = 0; if (this.trays[slot] && this.sel !== slot) { this.sel = slot; this.onChange(); } }
  private reselect(): void {
    if (this.trays[this.sel]) return;
    const o = this.waiting.sort((a, b) => a.patience / a.max - b.patience / b.max)[0];
    if (o) this.sel = o.slot;
  }

  update(dt: number): void {
    if (!this.open) return;
    let changed = false;
    this.hands += dt;
    this.gap -= dt;
    if (this.waitlist.length) {
      if (this.gap <= 0 && this.guests.some((g) => !g)) { this.gap = 0.8; const v = this.waitlist[0](); if (v) { this.waitlist.shift(); this.spawn(v); } }
    } else if (!this.closing) {
      const r = this.rate();
      if (r > 0) {
        this.timer -= dt;
        if (this.timer <= 0) {
          this.timer = (60 / (r * COUNTER.rateMul)) * (0.6 + this.rng() * 0.8);
          if (this.guests.some((g) => !g)) { const v = this.next(); if (v) this.spawn(v); }
        }
      }
    }
    for (const [i, t] of this.trays.entries()) {
      if (!t) continue;
      for (const s of t.steps) if (s.left !== undefined) {
        s.left -= dt;
        if (s.left <= 0) { delete s.left; s.done = true; changed = true; if (this.done(i)) this.onReady(i); }
      }
    }
    for (const [i, g] of this.guests.entries()) {
      if (!g) continue;
      g.t += dt;
      if (g.state === "enter" && g.t >= COUNTER.enter) { g.state = "wait"; g.t = 0; changed = true; }
      else if (g.state === "wait") {
        g.patience -= dt * this.drainMul();
        if (g.patience <= 0) { g.patience = 0; this.serve(i, "angry"); this.onLost(g); }
      } else if (g.state === "leave" && !g.stay && g.t >= COUNTER.leave) { this.guests[i] = null; changed = true; }
    }
    if (this.waiterWork(dt)) changed = true;
    if (this.crewWork(dt)) changed = true;
    if (changed) this.onChange();
  }
}
