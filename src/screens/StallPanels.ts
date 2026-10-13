import { costOf } from "../data/economy";
import type { Business } from "../core/Business";
import { formatMoney } from "../core/GameState";
import { INGREDIENTS, QUALITY, READY_MAX, type BrewAct, type BrewSpot, type BrewTool, type Recipe } from "../data/items";
import { button, el, img } from "./dom";
import { Modal } from "./screens";
import { sfx, brewSound, type SfxName } from "../core/Sfx";

const ITEMS = import.meta.env.BASE_URL + "art/items/";
const ing = (id: string) => INGREDIENTS.find((i) => i.id === id)!;

/** Kho nguyên liệu. */
export class IngredientsPanel extends Modal {
  constructor(host: HTMLElement, private biz: Business, private goShop: () => void) { super(host, "Nguyên liệu", "Ingredients"); }

  show(): void {
    this.body.replaceChildren();
    const grid = el("div", "inv-grid", this.body);
    for (const i of INGREDIENTS) {
      const st = this.biz.status(i.id);
      const c = el("div", "inv-cell " + st, grid);
      c.dataset.item = i.id;
      img(ITEMS + i.icon + ".svg", "inv-icon", c, i.name);
      el("strong", "inv-name", c, i.name);
      el("span", "inv-qty", c, `${this.biz.stock(i.id)} ${i.unit}`);
      if (st !== "ok") el("span", "inv-tag", c, st === "out" ? "Hết" : "Sắp hết");
    }
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Mua ở Tạp hoá Cô Ba", () => { this.close(); this.goShop(); }).dataset.panel = "shop";
    this.open();
  }
}

/** Thực đơn + khay ly pha sẵn. */
export class StallPanel extends Modal {
  constructor(host: HTMLElement, private biz: Business, private brew: (r: Recipe) => void, private endDay: () => void = () => {}) { super(host, "Quầy hàng", "Stall"); }

  show(): void {
    this.body.replaceChildren();
    const list = el("div", "menu-list", this.body);
    for (const r of this.biz.menu) {
      const n = this.biz.canMake(r);
      const c = el("div", "menu-card" + (this.biz.isLocked(r) ? " locked" : ""), list);
      c.dataset.recipe = r.id;
      img(ITEMS + r.icon + ".svg", "menu-icon", c, r.name);
      const t = el("div", "menu-info", c);
      const h = el("div", "menu-head", t);
      el("strong", "", h, r.name);
      el("span", "menu-price", h, formatMoney(r.price));
      el("span", "menu-needs", t, Object.entries(r.needs).map(([id, q]) => `${ing(id).name} ${q}${ing(id).unit === "viên" || ing(id).unit === "miếng" || ing(id).unit === "quả" || ing(id).unit === "cái" ? " " + ing(id).unit : ing(id).unit}`).join(" · "));
      el("span", "menu-cost", t, `Vốn ${formatMoney(costOf(r))} · lãi ${formatMoney(r.price - costOf(r))} mỗi ly`);
      if (this.biz.isLocked(r)) { el("span", "menu-lock", t, "🔒 " + this.biz.lockText(r)); continue; }
      el("span", "menu-can" + (n ? "" : " none"), t, n ? `Còn pha được ${n} ly` : "Thiếu nguyên liệu");
      const b = button("primary", c, "Pha chế", () => { this.close(); this.brew(r); });
      b.dataset.brew = r.id;
      b.disabled = n < 1 || this.biz.readyFull;
    }
    const tray = el("div", "tray", this.body);
    tray.dataset.name = "ReadyTray";
    el("strong", "", tray, `Khay pha sẵn: ${this.biz.ready.length}/${READY_MAX}`);
    const chips = el("div", "tray-chips", tray);
    for (const c of this.biz.ready) {
      const chip = el("span", "tray-chip q" + c.quality, chips);
      img(ITEMS + this.biz.recipe(c.recipe).icon + ".svg", "", chip, this.biz.recipe(c.recipe).name);
      chip.title = QUALITY[c.quality];
    }
    if (this.biz.readyFull) el("p", "note", this.body, "Khay đã đầy. Bán bớt rồi pha tiếp nhé (bán hàng có ở phase sau).");
    else if (!this.biz.ready.length) el("p", "note", this.body, "Pha sẵn vài ly để khách tới là có ngay.");
    const end = el("div", "end-day", this.body);
    button("", end, "Đóng quầy, xem tổng kết ngày", () => { this.close(); this.endDay(); }).dataset.panel = "end-day";
    this.open();
  }
}

/** Quầy pha (0.45): kéo thả đồ nghề, nguyên liệu như ngoài đời. */
/** 0.45: đồ nghề và nguyên liệu trên quầy pha: hình, tên, chỗ đặt mặc định khi chỉ chạm (không kéo). */
const TOOLS: Record<BrewTool, { icon: string; name: string; tap: BrewSpot[] }> = {
  cup: { icon: "tool_cups", name: "Ly", tap: ["mat", "tray"] },
  phin: { icon: "tool_phin", name: "Phin", tap: ["cup", "rack"] },
  beans: { icon: "tool_coffee", name: "Cà phê bột", tap: ["phin"] },
  kettle: { icon: "tool_kettle", name: "Ấm nước sôi", tap: ["phin"] },
  condensed: { icon: "ing_condensed", name: "Sữa đặc", tap: ["cup", "shaker"] },
  milk: { icon: "ing_milk", name: "Sữa tươi", tap: ["cup", "shaker"] },
  sugar: { icon: "ing_sugar", name: "Đường", tap: ["cup", "shaker"] },
  ice: { icon: "tool_ice", name: "Đá", tap: ["cup", "shaker"] },
  tea: { icon: "tool_teapot", name: "Bình trà", tap: ["shaker", "cup"] },
  kumquat: { icon: "ing_kumquat", name: "Tắc", tap: ["shaker", "cup"] },
  peach: { icon: "ing_peach", name: "Đào ngâm", tap: ["cup"] },
  shaker: { icon: "tool_shaker", name: "Bình lắc", tap: ["shake", "cup"] },
  spoon: { icon: "tool_spoon", name: "Muỗng khuấy", tap: ["cup"] },
};
/** Màu từng thứ khi vào ly / bình. */
const COLOR: Partial<Record<BrewTool | "coffee", string>> = { condensed: "#F3E6C8", milk: "#FBF7EE", tea: "#C98A3A", coffee: "#3B2418", sugar: "#FFFFFF", kumquat: "#F2A23A", peach: "#F0865A" };
/** Tiếng của từng thao tác. */
const SOUND: Partial<Record<BrewTool, SfxName>> = { beans: "scoop", kettle: "pour", condensed: "pour", milk: "pour", tea: "pour", sugar: "scoop", ice: "ice", spoon: "stir", kumquat: "squeeze", peach: "drip", shaker: "pour", phin: "tap", cup: "tap" };
/** Thời gian phin nhỏ giọt hết (giây, máy pha tốt thì nhanh hơn). */
const DRIP = 6;

export class BrewPanel extends Modal {
  private recipe!: Recipe;
  private step = 0;
  private score = 0;
  private raf = 0;
  private stepsEl!: HTMLElement;
  private fill!: HTMLElement;
  private verdict!: HTMLElement;
  private hintEl!: HTMLElement;
  private desk!: HTMLElement;
  private cupEl!: HTMLElement;
  private shakerEl!: HTMLElement;
  private phinEl!: HTMLElement;
  private resolve: ((q: number | null) => void) | null = null;
  /** Các thao tác đã làm (theo thứ tự, gộp cùng loại liền nhau). */
  done: { tool: BrewTool; to: BrewSpot; n: number }[] = [];
  /** Trạng thái quầy: ly trên thảm, phin (ở đâu, mấy muỗng, đã rót nước, nhỏ giọt tới đâu), bình lắc chứa gì. */
  desk$ = { cup: false, phin: "rack" as "rack" | "cup", beans: 0, water: false, drip: 0, lifted: -1, cupIn: [] as string[], shakerIn: [] as string[], shakes: 0 };
  /** Test cũ: cố định kim — hit() làm trọn một giai đoạn và chấm theo khoảng cách tới 0,5. */
  debugPos: number | null = null;
  pos = 0;
  /** Hệ số dễ (máy pha nâng cấp — Phase 12): phin nhỏ giọt nhanh hơn. */
  ease: () => number = () => 1;
  private get zones() { const e = this.ease(); return { perfect: Math.min(0.2, 0.09 * e), good: Math.min(0.4, 0.24 * e) }; }
  private get acts(): BrewAct[] { return this.recipe.steps.flatMap((st) => st.acts); }

  constructor(host: HTMLElement) { super(host, "Pha chế", "Brew"); this.card.classList.add("brew-card"); }

  get state() { return { open: this.isOpen && !!this.resolve, step: this.step, steps: this.recipe?.steps.length ?? 0, score: this.score, pos: this.pos, next: this.next()?.say ?? null, desk: { ...this.desk$ } }; }

  /** Trả về chất lượng 1–3, hoặc null nếu huỷ. */
  show(r: Recipe): Promise<number | null> {
    this.recipe = r;
    this.step = 0; this.score = 0; this.done = [];
    this.desk$ = { cup: false, phin: "rack", beans: 0, water: false, drip: 0, lifted: -1, cupIn: [], shakerIn: [], shakes: 0 };
    this.body.replaceChildren();
    const head = el("div", "brew-head", this.body);
    const pic = el("div", "brew-cup", head);
    img(ITEMS + r.icon + ".svg", "", pic);
    this.fill = el("div", "brew-fill", pic);
    const ht = el("div", "brew-headtxt", head);
    el("strong", "q-title", ht, r.name);
    this.stepsEl = el("ol", "brew-steps", ht);
    r.steps.forEach((st) => el("li", "", this.stepsEl, st.label));
    this.buildDesk();
    this.hintEl = el("p", "brew-hint", this.body);
    this.verdict = el("p", "brew-verdict", this.body, "");
    const row = el("div", "modal-actions", this.body);
    button("", row, "Huỷ", () => this.close()).dataset.panel = "cancel";
    const auto = button("", row, "Làm bước này", () => this.hit());
    auto.dataset.panel = "hit";
    auto.hidden = true;   // chỉ cho test / trợ năng gọi qua mã
    this.render();
    return new Promise((resolve) => {
      this.resolve = resolve;
      this.onClose = () => this.finish(null);
      let last = performance.now();
      const loop = (now: number) => {
        if (!this.resolve) return;
        const dt = Math.min(0.1, (now - last) / 1000); last = now;
        const d = this.desk$;
        if (d.water && d.phin === "cup" && d.drip < 1) { d.drip = Math.min(1, d.drip + dt * this.ease() / DRIP); this.drawCup(); }
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
      this.open();
    });
  }

  /** Dựng quầy: kệ nguyên liệu phía sau, thảm pha ở giữa (ly, phin, bình lắc, ấm), đá / muỗng / khay phía trước. */
  private buildDesk(): void {
    this.desk = el("div", "brew-desk", this.body);
    const shelf = el("div", "bd-row bd-shelf", this.desk);
    for (const t of ["beans", "condensed", "milk", "sugar", "tea", "kumquat", "peach"] as BrewTool[]) this.tool(shelf, t);
    const mid = el("div", "bd-row bd-mid", this.desk);
    this.tool(mid, "cup");
    const rack = el("div", "bd-spot bd-rack", mid);
    rack.dataset.spot = "rack";
    el("span", "bd-label", rack, "Giá phin");
    this.phinEl = this.tool(rack, "phin");
    const mat = el("div", "bd-spot bd-mat", mid);
    mat.dataset.spot = "mat";
    el("span", "bd-label", mat, "Thảm pha");
    this.cupEl = el("div", "bd-glass", mat);
    this.cupEl.dataset.spot = "cup";
    // ly trên thảm cũng kéo được (đem ra khay giao)
    this.cupEl.addEventListener("pointerdown", (e) => { if (this.desk$.cup && !(e.target as HTMLElement).closest(".bd-tool")) this.drag(e, "cup", this.cupEl); });
    this.shakerEl = this.tool(mid, "shaker");
    this.shakerEl.dataset.spot = "shaker";
    this.tool(mid, "kettle");
    const front = el("div", "bd-row bd-front", this.desk);
    this.tool(front, "ice");
    this.tool(front, "spoon");
    const tray = el("div", "bd-spot bd-tray", front);
    tray.dataset.spot = "tray";
    img(ITEMS + "tool_tray.svg", "", tray, "Khay giao");
    this.drawCup();
  }

  /** Một món trên quầy: chạm để làm thao tác hợp lý nhất, hoặc kéo thả tới đúng chỗ. */
  private tool(parent: HTMLElement, t: BrewTool): HTMLElement {
    const def = TOOLS[t], b = el("div", "bd-tool", parent);
    b.dataset.tool = t;
    img(ITEMS + def.icon + ".svg", "", b, def.name);
    el("span", "bd-name", b, def.name);
    b.addEventListener("pointerdown", (e) => this.drag(e, t, b));
    return b;
  }

  private drag(e: PointerEvent, t: BrewTool, src: HTMLElement): void {
    if (!this.resolve) return;
    e.preventDefault();
    const x0 = e.clientX, y0 = e.clientY, t0 = performance.now();
    const ghost = (src.querySelector("img") as HTMLImageElement).cloneNode() as HTMLImageElement;
    ghost.className = "bd-ghost";
    document.body.appendChild(ghost);
    let moved = false;
    const place = (x: number, y: number) => { ghost.style.left = x + "px"; ghost.style.top = y + "px"; };
    place(x0, y0);
    ghost.hidden = true;
    const spotAt = (x: number, y: number) => document.elementsFromPoint(x, y).map((n) => (n as HTMLElement).closest<HTMLElement>("[data-spot]")).find((n) => n && n !== src)?.dataset.spot as BrewSpot | undefined;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { moved = true; ghost.hidden = false; src.classList.add("lifted"); }
      if (moved) { place(ev.clientX, ev.clientY); this.desk.querySelectorAll(".bd-over").forEach((n) => n.classList.remove("bd-over")); const sp = spotAt(ev.clientX, ev.clientY); if (sp) this.desk.querySelector(`[data-spot="${sp}"]`)?.classList.add("bd-over"); }
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      ghost.remove(); src.classList.remove("lifted");
      this.desk.querySelectorAll(".bd-over").forEach((n) => n.classList.remove("bd-over"));
      if (!moved && performance.now() - t0 < 600) { this.tapTool(t); return; }
      let sp = spotAt(ev.clientX, ev.clientY);
      if (sp === "cup" && t === "cup") sp = "mat";   // thả ly vào chỗ trống trên thảm
      if (sp) this.use(t, sp); else this.say("Thả vào đúng chỗ nhé: ly, phin, bình lắc hoặc khay.");
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  }

  /** Chạm (không kéo): đưa tới chỗ hợp lý — ưu tiên đúng bước đang cần, không thì chỗ đầu tiên làm được. */
  tapTool(t: BrewTool): void {
    const nx = this.next();
    const spot = nx && nx.tool === t ? nx.to : TOOLS[t].tap.find((sp) => this.can(t, sp) === null);
    if (spot) this.use(t, spot); else this.say(this.can(t, TOOLS[t].tap[0]) ?? "Chưa dùng được cái này.");
  }

  /** Làm được không? Trả về lý do nếu không. */
  private can(t: BrewTool, sp: BrewSpot): string | null {
    const d = this.desk$;
    if (sp === "mat") return t !== "cup" ? "Thảm pha chỉ để ly." : d.cup ? "Trên thảm đã có ly rồi." : null;
    if (sp === "rack") return t !== "phin" ? "Giá chỉ để phin." : d.phin !== "cup" ? "Phin đang ở trên giá." : null;
    if (sp === "shake") return t !== "shaker" ? "Chạm vào bình lắc để lắc." : d.shakerIn.length ? null : "Bình lắc còn trống.";
    if (sp === "tray") return t !== "cup" ? "Khay chỉ để ly đã pha xong." : !d.cup ? "Chưa có ly trên thảm." : d.phin === "cup" ? "Nhấc phin ra trước đã." : !d.cupIn.length ? "Ly còn trống." : null;
    if (sp === "phin") return d.phin !== "cup" ? "Đặt phin lên ly trước đã." : t === "beans" ? (d.water ? "Phin đã rót nước rồi." : null) : t === "kettle" ? (d.beans ? (d.water ? "Phin đã có nước rồi." : null) : "Phin chưa có cà phê.") : "Cái này không cho vào phin.";
    if (sp === "cup") {
      if (!d.cup) return "Lấy ly đặt lên thảm trước đã.";
      if (t === "phin") return d.phin === "cup" ? "Phin đang ở trên ly rồi." : d.cupIn.includes("coffee") ? "Ly đã có cà phê rồi." : null;
      if (t === "cup" || t === "beans" || t === "kettle") return t === "cup" ? "Đã có ly trên thảm." : "Cái này phải cho vào phin.";
      if (d.phin === "cup" && t !== "condensed") return "Phin đang trên ly — nhấc phin ra trước.";
      if (t === "shaker") return d.shakerIn.length ? null : "Bình lắc còn trống.";
      return null;
    }
    if (sp === "shaker") return ["cup", "phin", "beans", "kettle", "shaker", "spoon", "peach"].includes(t) ? "Cái này không cho vào bình lắc." : null;
    return "Không làm được.";
  }

  /** Đưa đồ nghề / nguyên liệu t tới chỗ sp. */
  use(t: BrewTool, sp: BrewSpot): boolean {
    if (!this.resolve) return false;
    const why = this.can(t, sp);
    if (why) { sfx.play("error"); this.say(why); return false; }
    const d = this.desk$;
    if (t === "cup" && sp === "mat") d.cup = true;
    else if (t === "phin" && sp === "cup") { d.phin = "cup"; d.beans = 0; d.water = false; d.drip = 0; }
    else if (t === "beans") d.beans++;
    else if (t === "kettle") { d.water = true; d.drip = 0; }
    else if (t === "phin" && sp === "rack") { d.phin = "rack"; if (d.water) { d.lifted = d.drip; d.cupIn.push("coffee"); } }
    else if (sp === "cup" && t === "shaker") { d.cupIn.push(...d.shakerIn); d.shakerIn = []; }
    else if (sp === "cup") d.cupIn.push(t);
    else if (sp === "shaker") d.shakerIn.push(t);
    else if (sp === "shake") d.shakes++;
    const last = this.done[this.done.length - 1];
    if (last && last.tool === t && last.to === sp) last.n++; else this.done.push({ tool: t, to: sp, n: 1 });
    const snd = sp === "shake" ? "ice" : SOUND[t];
    if (snd) sfx.play(snd);
    this.splash(t === "ice" ? "đá" : t === "kettle" || t === "tea" ? "nóng" : "giọt", 0);
    this.verdict.textContent = "";
    this.drawCup();
    this.render();
    if (sp === "tray") this.serve();
    return true;
  }

  /** Thao tác kế tiếp theo công thức (chưa làm đủ). */
  next(): BrewAct | null {
    if (!this.recipe) return null;
    const got = this.tally();
    for (const a of this.acts) if ((got.get(a.tool + ">" + a.to) ?? 0) < (a.n ?? 1)) return a;
    return null;
  }
  private tally(): Map<string, number> {
    const m = new Map<string, number>();
    for (const x of this.done) m.set(x.tool + ">" + x.to, (m.get(x.tool + ">" + x.to) ?? 0) + x.n);
    return m;
  }

  private say(t: string): void { this.verdict.textContent = t; this.verdict.dataset.pts = "0"; }

  private render(): void {
    const all = this.acts, got = this.tally();
    // giai đoạn hiện tại = giai đoạn chứa thao tác kế tiếp
    let k = 0, idx = 0;
    for (const st of this.recipe.steps) { if (st.acts.some((a) => (got.get(a.tool + ">" + a.to) ?? 0) < (a.n ?? 1))) break; k++; idx += st.acts.length; }
    if (this.debugPos === null) this.step = Math.min(k, this.recipe.steps.length);
    [...this.stepsEl.children].forEach((li, i) => { li.className = i < this.step ? "ok" : i === this.step ? "now" : ""; });
    this.fill.style.clipPath = `inset(${100 - (this.step / this.recipe.steps.length) * 100}% 0 0 0)`;
    void all; void idx;
    const nx = this.next();
    const have = nx ? Math.min(nx.n ?? 1, got.get(nx.tool + ">" + nx.to) ?? 0) : 0;
    if (this.hintEl) this.hintEl.textContent = !nx ? "" : nx.n && nx.n > 1 ? `Tiếp theo: ${nx.say} (đã ${have}/${nx.n})` : `Tiếp theo: ${nx.say}`;
    this.desk?.querySelectorAll(".bd-next").forEach((n) => n.classList.remove("bd-next"));
    if (nx) (nx.tool === "cup" && nx.to === "tray" ? this.cupEl : this.desk?.querySelector(`.bd-tool[data-tool="${nx.tool}"]`))?.classList.add("bd-next");
  }

  /** Vẽ ly trên thảm: các lớp theo thứ đã cho vào, cà phê nhỏ giọt dâng dần, đá; phin đặt trên ly. */
  private drawCup(): void {
    const d = this.desk$, g = this.cupEl;
    if (!g) return;
    g.replaceChildren();
    g.classList.toggle("on", d.cup);
    if (!d.cup) { el("span", "bd-empty", g, "Đặt ly vào đây"); this.placePhin(); return; }
    img(ITEMS + "ing_cup.svg", "", g);
    const body = el("div", "bd-liquid", g);
    // mỗi thứ chiếm một phần chiều cao ly; cà phê đang nhỏ giọt dâng dần theo thời gian
    const SIZE: Record<string, number> = { coffee: 0.4, condensed: 0.14, milk: 0.3, tea: 0.45, kumquat: 0.04, peach: 0.06 };
    const parts: [string, number][] = d.cupIn.filter((x) => x !== "ice" && x !== "sugar").map((x) => [x, SIZE[x] ?? 0.2]);
    if (d.phin === "cup" && d.water) parts.push(["coffee", SIZE.coffee * d.drip]);
    const total = parts.reduce((a, [, h]) => a + h, 0);
    for (const [x, h] of parts) { const l = el("i", "", body); l.style.background = COLOR[x as BrewTool | "coffee"] ?? "#C98A3A"; l.style.flex = `${h} 0 0`; }
    body.style.height = Math.min(74, total * 80) + "%";
    if (d.cupIn.includes("ice")) el("span", "bd-ice", g, "");
    this.placePhin();
  }
  private placePhin(): void {
    const d = this.desk$;
    if (!this.phinEl) return;
    const home = this.desk.querySelector('[data-spot="rack"]')!;
    const target = d.phin === "cup" && d.cup ? this.cupEl : home;
    if (this.phinEl.parentElement !== target) target.appendChild(this.phinEl);
    this.phinEl.classList.toggle("on-cup", d.phin === "cup");
    this.phinEl.classList.toggle("dripping", d.phin === "cup" && d.water && d.drip < 1);
    this.phinEl.dataset.spot = d.phin === "cup" ? "phin" : "";
    if (!this.phinEl.dataset.spot) delete this.phinEl.dataset.spot;
    this.shakerEl?.classList.toggle("full", d.shakerIn.length > 0);
  }

  /** Giao ly: chấm theo công thức — thiếu / thừa / sai số lượng / sai thứ tự / nhấc phin sớm. */
  private serve(): void {
    const errs: string[] = [];
    const got = this.tally();
    const want = new Map<string, number>();
    for (const a of this.acts) want.set(a.tool + ">" + a.to, (want.get(a.tool + ">" + a.to) ?? 0) + (a.n ?? 1));
    let err = 0;
    for (const [k, n] of want) { const h = got.get(k) ?? 0; if (h === 0) { err += 3; errs.push("thiếu bước"); } else if (h !== n) { err += Math.abs(h - n) > 1 ? 2 : 1; errs.push(h < n ? "hơi ít" : "hơi nhiều"); } }
    for (const k of got.keys()) if (!want.has(k)) { err += 1; errs.push("cho thứ không có trong công thức"); }
    // thứ tự: lần đầu làm mỗi thao tác phải theo đúng thứ tự công thức
    const firstAt = (k: string) => this.done.findIndex((x) => x.tool + ">" + x.to === k);
    const order = this.acts.map((a) => firstAt(a.tool + ">" + a.to)).filter((i) => i >= 0);
    let inv = 0;
    for (let i = 1; i < order.length; i++) if (order[i] < order[i - 1]) inv++;
    if (inv) { err += Math.min(2, inv); errs.push("sai thứ tự"); }
    const d = this.desk$;
    if (d.lifted >= 0 && d.lifted < 0.85) { err += 1; errs.push("nhấc phin sớm, hơi nhạt"); }
    const q = err === 0 ? 3 : err <= 2 ? 2 : 1;
    this.score = q === 3 ? this.recipe.steps.length * 2 : q === 2 ? this.recipe.steps.length : 0;
    this.step = this.recipe.steps.length;
    this.render();
    this.verdict.dataset.pts = String(q - 1);
    this.verdict.textContent = `${this.recipe.name}: ${QUALITY[q]}!` + (errs.length ? ` (${[...new Set(errs)].join(", ")})` : "");
    sfx.play(q === 3 ? "perfect" : q === 2 ? "good" : "miss");
    sfx.play("done");
    if (q === 3) this.splash("giọt", 2);
    window.setTimeout(() => this.finish(q), 900);
  }

  /** Test cũ / trợ năng: làm trọn giai đoạn hiện tại; khi đặt debugPos thì chấm theo khoảng cách tới 0,5 như trước. */
  hit(): void {
    if (!this.resolve || this.step >= this.recipe.steps.length) return;
    const st = this.recipe.steps[this.step];
    if (this.debugPos !== null) this.pos = this.debugPos;
    const d = Math.abs(this.pos - 0.5), z = this.zones;
    const pts = this.debugPos === null ? 2 : d <= z.perfect ? 2 : d <= z.good ? 1 : 0;
    sfx.play(brewSound(st.label));
    sfx.play(pts === 2 ? "perfect" : pts === 1 ? "good" : "miss");
    this.splash(st.label, pts);
    this.score += pts;
    this.step++;
    [...this.stepsEl.children].forEach((li, i) => { li.className = i < this.step ? "ok" : i === this.step ? "now" : ""; });
    this.fill.style.clipPath = `inset(${100 - (this.step / this.recipe.steps.length) * 100}% 0 0 0)`;
    this.verdict.textContent = pts === 2 ? "Chuẩn luôn!" : pts === 1 ? "Được đó." : "Hơi lệch tay…";
    this.verdict.dataset.pts = String(pts);
    if (this.step >= this.recipe.steps.length) {
      const ratio = this.score / (this.recipe.steps.length * 2);
      const q = ratio >= 0.75 ? 3 : ratio >= 0.4 ? 2 : 1;
      this.verdict.textContent = `${this.recipe.name}: ${QUALITY[q]}!`;
      sfx.play("done");
      window.setTimeout(() => this.finish(q), this.debugPos !== null ? 0 : 650);
    }
  }

  /** Số hiệu ứng đã chạy theo loại (cho test). */
  readonly fxCount: Record<string, number> = { ice: 0, steam: 0, drop: 0, star: 0 };
  /** Tắt hiệu ứng (test cũ / Giảm chuyển động). */
  fxOn: () => boolean = () => true;

  /** Phase 26: hiệu ứng trên ly theo thao tác — đá rơi, khói bốc, giọt rơi; chạm chuẩn thì có sao. */
  private splash(label: string, pts: number): void {
    const cup = this.fill?.parentElement;
    if (!cup || !this.fxOn()) return;
    const l = label.toLowerCase();
    const kind = l.includes("đá") ? "ice" : /sôi|nhỏ giọt|pha |hâm|nóng/.test(l + " ") ? "steam" : "drop";
    const n = kind === "ice" ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const e = el("i", "brew-fx " + kind, cup);
      e.style.left = 30 + i * (40 / (n - 1)) + (Math.random() - 0.5) * 6 + "%";
      e.style.animationDelay = i * 70 + "ms";
      e.addEventListener("animationend", () => e.remove());
      window.setTimeout(() => e.remove(), 1600);
      this.fxCount[kind]++;
    }
    if (pts === 2) {
      for (let i = 0; i < 5; i++) {
        const s = el("i", "brew-fx star", cup, "★");
        s.style.setProperty("--dx", Math.cos((i / 5) * Math.PI * 2 - 1.57) * 130 + "%");
        s.style.setProperty("--dy", Math.sin((i / 5) * Math.PI * 2 - 1.57) * 130 + "%");
        s.addEventListener("animationend", () => s.remove());
        window.setTimeout(() => s.remove(), 1200);
        this.fxCount.star++;
      }
      cup.classList.remove("pop"); void cup.offsetWidth; cup.classList.add("pop");
    }
  }

  private finish(q: number | null): void {
    const r = this.resolve;
    if (!r) return;
    this.resolve = null;
    cancelAnimationFrame(this.raf);
    this.onClose = null;
    this.close();
    r(q);
  }
}
