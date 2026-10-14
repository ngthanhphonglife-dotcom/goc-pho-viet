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

/**
 * Quầy pha (0.46): cả màn hình là một quầy cà phê nhìn từ trên xuống, khách đứng phía trước gọi món.
 * Thao tác như thật: kéo ly ra thảm, đặt phin, múc từng muỗng cà phê, kéo ấm tới phin rồi GIỮ TAY để rót,
 * chờ phin nhỏ giọt rồi nhấc, kéo muỗng vào ly và XOAY TRÒN để khuấy, giữ bình lắc KÉO LÊN XUỐNG để lắc,
 * kéo ly đưa tận tay khách. Kéo ly vào thùng để đổ đi làm lại.
 */
export interface BrewGuest { look: string; name: string }
const CHARS = import.meta.env.BASE_URL + "art/chars/";
/** Đồ nghề và nguyên liệu: hình, tên, chỗ đặt mặc định khi chỉ chạm (thao tác đếm). */
const TOOLS: Record<BrewTool, { icon: string; name: string; tap: BrewSpot[] }> = {
  cup: { icon: "tool_cups", name: "Ly", tap: ["mat", "tray"] },
  phin: { icon: "tool_phin", name: "Phin", tap: ["cup", "rack"] },
  beans: { icon: "tool_coffee", name: "Cà phê bột", tap: ["phin"] },
  kettle: { icon: "tool_kettle", name: "Ấm nước sôi", tap: [] },
  condensed: { icon: "ing_condensed", name: "Sữa đặc", tap: [] },
  milk: { icon: "ing_milk", name: "Sữa tươi", tap: [] },
  sugar: { icon: "ing_sugar", name: "Đường", tap: ["cup", "shaker"] },
  ice: { icon: "tool_ice", name: "Đá", tap: ["cup", "shaker"] },
  tea: { icon: "tool_teapot", name: "Bình trà", tap: [] },
  kumquat: { icon: "ing_kumquat", name: "Tắc", tap: ["shaker", "cup"] },
  peach: { icon: "ing_peach", name: "Đào ngâm", tap: ["cup"] },
  shaker: { icon: "tool_shaker", name: "Bình lắc", tap: [] },
  spoon: { icon: "tool_spoon", name: "Muỗng khuấy", tap: [] },
};
/** Màu từng thứ trong ly / bình. */
const COLOR: Record<string, string> = { condensed: "#F3E6C8", milk: "#FBF7EE", tea: "#C98A3A", coffee: "#3B2418", kumquat: "#F2A23A", peach: "#F0865A" };
/** Tiếng của từng thao tác. */
const SOUND: Partial<Record<BrewTool, SfxName>> = { beans: "scoop", kettle: "pour", condensed: "pour", milk: "pour", tea: "pour", sugar: "scoop", ice: "ice", spoon: "stir", kumquat: "squeeze", peach: "drip", shaker: "pour", phin: "tap", cup: "tap" };
/** Đồ rót (giữ tay để rót): tốc độ rót, phần ly mỗi giây. */
const POUR: Partial<Record<BrewTool, number>> = { kettle: 0.5, condensed: 0.1, milk: 0.25, tea: 0.3, shaker: 0.6 };
/** Lượng mỗi lần cho vào (phần ly) của thứ đếm được. */
const BIT: Record<string, number> = { kumquat: 0.03, peach: 0.05 };
/** Thời gian phin nhỏ giọt hết (giây, máy pha tốt thì nhanh hơn). Một phin đầy ra 0,3 ly cà phê. */
const DRIP = 6, PHIN_OUT = 0.3;
const key = (a: { tool: string; to: string }) => a.tool + ">" + a.to;
/** Trộn màu theo lượng (sau khi khuấy / lắc). */
function mixColor(vol: Record<string, number>): string {
  let r = 0, g = 0, b = 0, w = 0;
  for (const [k, v] of Object.entries(vol)) {
    const c = COLOR[k] ?? (k.startsWith("#") ? k : null);
    if (!c || v <= 0) continue;
    const n = parseInt(c.slice(1), 16), f = k === "coffee" ? v * 2.2 : k === "tea" ? v * 1.4 : v;
    r += ((n >> 16) & 255) * f; g += ((n >> 8) & 255) * f; b += (n & 255) * f; w += f;
  }
  if (!w) return "#C98A3A";
  const h = (x: number) => Math.round(x / w).toString(16).padStart(2, "0");
  return "#" + h(r) + h(g) + h(b);
}

type Desk = {
  cup: boolean; phin: "rack" | "cup"; beans: number; water: number; drip: number; lifted: number;
  /** Thứ tự các lớp trong ly và lượng từng thứ. mix = đã khuấy (một màu). */
  cupIn: string[]; vol: Record<string, number>; mixed: boolean;
  shakerIn: string[]; shakerVol: Record<string, number>; shakes: number; ice: number; shakerIce: number;
  stirs: number; spill: string[];
};
const freshDesk = (): Desk => ({ cup: false, phin: "rack", beans: 0, water: 0, drip: 0, lifted: -1, cupIn: [], vol: {}, mixed: false, shakerIn: [], shakerVol: {}, shakes: 0, ice: 0, shakerIce: 0, stirs: 0, spill: [] });
const total = (v: Record<string, number>) => Object.values(v).reduce((a, b) => a + b, 0);

export class BrewPanel extends Modal {
  private recipe!: Recipe;
  private guest: BrewGuest | null = null;
  private step = 0;
  private score = 0;
  private raf = 0;
  private stepsEl!: HTMLElement;
  private fill!: HTMLElement;
  private verdict!: HTMLElement;
  private hintEl!: HTMLElement;
  private bubble!: HTMLElement;
  private desk!: HTMLElement;
  private cupEl!: HTMLElement;
  private shakerEl!: HTMLElement;
  private phinEl!: HTMLElement;
  private gauge!: HTMLElement;
  private resolve: ((q: number | null) => void) | null = null;
  /** Các thao tác đã làm (theo thứ tự, gộp cùng loại liền nhau); amt = lượng đã rót. */
  done: { tool: BrewTool; to: BrewSpot; n: number; amt: number }[] = [];
  desk$: Desk = freshDesk();
  /** Đang rót: đồ rót, chỗ rót, hiệu ứng dòng chảy. */
  private pouring: { t: BrewTool; sp: BrewSpot; ghost: HTMLElement } | null = null;
  /** Test cũ: cố định kim — hit() làm trọn một giai đoạn và chấm theo khoảng cách tới 0,5. */
  debugPos: number | null = null;
  pos = 0;
  /** Hệ số dễ (máy pha nâng cấp — Phase 12): phin nhỏ giọt nhanh hơn, vạch rót rộng hơn. */
  ease: () => number = () => 1;
  private get zones() { const e = this.ease(); return { perfect: Math.min(0.2, 0.09 * e), good: Math.min(0.4, 0.24 * e) }; }
  private get acts(): BrewAct[] { return this.recipe.steps.flatMap((st) => st.acts); }

  constructor(host: HTMLElement) {
    super(host, "Pha chế", "Brew");
    this.card.classList.add("brew-card");
    this.el.classList.add("brew-full");
  }

  get state() { return { open: this.isOpen && !!this.resolve, step: this.step, steps: this.recipe?.steps.length ?? 0, score: this.score, pos: this.pos, next: this.next()?.say ?? null, desk: { ...this.desk$ } }; }

  /** Trả về chất lượng 1–3, hoặc null nếu huỷ. `guest` = khách đang đứng trước quầy (không có = pha sẵn lên khay). */
  show(r: Recipe, guest: BrewGuest | null = null): Promise<number | null> {
    this.recipe = r;
    this.guest = guest;
    this.step = 0; this.score = 0; this.done = [];
    this.desk$ = freshDesk();
    this.body.replaceChildren();
    const stage = el("div", "brew-stage", this.body);
    this.buildGuest(stage);
    this.buildDesk(stage);
    this.render();
    return new Promise((resolve) => {
      this.resolve = resolve;
      this.onClose = () => this.finish(null);
      let last = performance.now(), tick = 0;
      const loop = (now: number) => {
        if (!this.resolve) return;
        const dt = Math.min(0.1, (now - last) / 1000); last = now;
        const d = this.desk$;
        if (this.pouring) { this.pourTick(this.pouring.t, this.pouring.sp, dt); tick += dt; if (tick > 0.45) { tick = 0; sfx.play(SOUND[this.pouring.t] ?? "pour"); } }
        if (d.water > 0 && d.beans > 0 && d.phin === "cup" && d.drip < 1) {
          d.drip = Math.min(1, d.drip + dt * this.ease() / DRIP);
          this.flowCoffee();
          this.drawCup();
        }
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
      this.open();
    });
  }

  /** Phía trước quầy: khách (chân dung, lời gọi món) hoặc khay pha sẵn; thẻ công thức; nút huỷ. */
  private buildGuest(stage: HTMLElement): void {
    const top = el("div", "bs-top", stage);
    const g = el("div", "bs-guest", top);
    g.dataset.spot = "tray";
    if (this.guest) {
      img(CHARS + "portrait_" + this.guest.look + ".svg", "bs-face", g, this.guest.name);
      el("span", "bs-who", g, this.guest.name);
    } else img(ITEMS + "tool_tray.svg", "bs-face bs-traypic", g, "Khay pha sẵn");
    this.bubble = el("div", "bs-bubble", top);
    img(ITEMS + this.recipe.icon + ".svg", "", this.bubble);
    el("span", "", this.bubble, this.guest ? `Cho mình một ly ${this.recipe.name.toLowerCase()} nha!` : `Pha sẵn một ly ${this.recipe.name.toLowerCase()} để lên khay`);
    const card = el("div", "bs-card", top);
    const pic = el("div", "brew-cup", card);
    img(ITEMS + this.recipe.icon + ".svg", "", pic);
    this.fill = el("div", "brew-fill", pic);
    el("strong", "q-title", card, this.recipe.name);
    this.stepsEl = el("ol", "brew-steps", card);
    this.recipe.steps.forEach((st) => el("li", "", this.stepsEl, st.label));
    const x = button("", top, "Huỷ", () => this.close());
    x.classList.add("bs-cancel");
    x.dataset.panel = "cancel";
    const auto = button("", top, "Làm bước này", () => this.hit());
    auto.dataset.panel = "hit";
    auto.hidden = true;   // chỉ cho test / trợ năng gọi qua mã
  }

  /** Mặt quầy: hàng hũ và hộp phía trong; giữa là chồng ly, giá phin, thảm pha (ly và vạch đo), bình lắc, ấm trên bếp; phía ngoài là đá, muỗng, thùng đổ. */
  private buildDesk(stage: HTMLElement): void {
    this.desk = el("div", "brew-desk", stage);
    const back = el("div", "bs-row bs-back", this.desk);
    for (const t of ["beans", "sugar", "condensed", "milk", "tea", "kumquat", "peach"] as BrewTool[]) this.tool(back, t);
    const mid = el("div", "bs-row bs-mid", this.desk);
    const left = el("div", "bs-col", mid);
    this.tool(left, "cup");
    const rack = el("div", "bd-spot bd-rack", left);
    rack.dataset.spot = "rack";
    el("span", "bd-label", rack, "Giá phin");
    this.phinEl = this.tool(rack, "phin");
    const mat = el("div", "bd-spot bd-mat", mid);
    mat.dataset.spot = "mat";
    this.cupEl = el("div", "bd-glass", mat);
    this.cupEl.dataset.spot = "cup";
    this.cupEl.addEventListener("pointerdown", (e) => { if (this.desk$.cup && !(e.target as HTMLElement).closest(".bd-tool")) this.drag(e, "cup", this.cupEl); });
    this.gauge = el("div", "bs-gauge", mat);
    const right = el("div", "bs-col", mid);
    this.shakerEl = this.tool(right, "shaker");
    this.shakerEl.dataset.spot = "shaker";
    el("div", "bs-mini", this.shakerEl);
    const stove = el("div", "bs-stove", right);
    this.tool(stove, "kettle");
    const front = el("div", "bs-row bs-front", this.desk);
    this.tool(front, "ice");
    this.tool(front, "spoon");
    const bin = el("div", "bd-spot bs-bin", front);
    bin.dataset.spot = "bin";
    el("span", "bd-label", bin, "Đổ đi làm lại");
    this.hintEl = el("p", "brew-hint", stage);
    this.verdict = el("p", "brew-verdict", stage, "");
    this.drawCup();
  }

  private tool(parent: HTMLElement, t: BrewTool): HTMLElement {
    const def = TOOLS[t], b = el("div", "bd-tool", parent);
    b.dataset.tool = t;
    img(ITEMS + def.icon + ".svg", "", b, def.name);
    el("span", "bd-name", b, def.name);
    b.addEventListener("pointerdown", (e) => this.drag(e, t, b));
    return b;
  }

  /**
   * Kéo một món. Đồ rót: dừng trên chỗ rót thì nghiêng và rót, rời ra hoặc buông tay thì ngừng.
   * Muỗng trên ly: xoay tròn để khuấy. Bình lắc: kéo lên xuống để lắc, đưa tới ly để rót ra. Thứ khác: thả vào chỗ.
   */
  private drag(e: PointerEvent, t: BrewTool, src: HTMLElement): void {
    if (!this.resolve || this.pouring) return;
    e.preventDefault();
    const x0 = e.clientX, y0 = e.clientY, t0 = performance.now();
    const ghost = el("div", "bd-ghost");
    ghost.appendChild((src.querySelector("img") as HTMLImageElement).cloneNode());
    document.body.appendChild(ghost);
    let moved = false;
    const place = (x: number, y: number) => { ghost.style.left = x + "px"; ghost.style.top = y + "px"; };
    place(x0, y0);
    ghost.hidden = true;
    const spotAt = (x: number, y: number) => document.elementsFromPoint(x, y).map((n) => (n as HTMLElement).closest<HTMLElement>("[data-spot]")).find((n) => n && n !== src && !src.contains(n))?.dataset.spot as BrewSpot | undefined;
    // khuấy: góc quanh tâm ly; lắc: đổi chiều lên xuống
    let ang: number | null = null, turn = 0, lastY = y0, dir = 0, run = 0, flips = 0;
    let poured = false, warned: BrewSpot | undefined, hoverSp: BrewSpot | undefined, hoverAt = 0;
    const stop = () => { if (this.pouring) { this.pouring.ghost.classList.remove("pouring"); this.pouring = null; this.render(); } };
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { moved = true; ghost.hidden = false; src.classList.add("lifted"); }
      if (!moved) return;
      place(ev.clientX, ev.clientY);
      this.desk.querySelectorAll(".bd-over").forEach((n) => n.classList.remove("bd-over"));
      let sp = spotAt(ev.clientX, ev.clientY);
      if (sp === "mat") sp = "cup";
      if (sp && sp !== "tray") this.desk.querySelector(`[data-spot="${sp}"]`)?.classList.add("bd-over");
      // rót
      if (POUR[t] && !(t === "shaker" && sp !== "cup")) {
        const ok = sp && this.can(t, sp) === null && (t !== "shaker" || sp === "cup");
        // dừng lại trên chỗ không rót được một lúc thì mới nhắc (đi ngang qua thì thôi)
        if (sp !== hoverSp) { hoverSp = sp; hoverAt = performance.now(); }
        else if (sp && !ok && sp !== "tray" && sp !== warned && performance.now() - hoverAt > 350) { warned = sp; const why = this.can(t, sp); if (why) { sfx.play("error"); this.say(why); } }
        if (ok && !this.pouring) { poured = true; this.pouring = { t, sp: sp!, ghost }; ghost.classList.add("pouring"); ghost.style.setProperty("--pc", t === "shaker" ? mixColor(this.desk$.shakerVol) : COLOR[t === "kettle" ? "tea" : t] ?? "#fff"); if (t === "kettle") ghost.style.setProperty("--pc", "#d8ecf5"); this.bump(t, sp!, 0, 0); }
        else if (!ok && this.pouring) stop();
        if (this.pouring && sp && this.pouring.sp !== sp) stop();
        return;
      }
      // khuấy
      if (t === "spoon" && sp === "cup" && this.desk$.cup && total(this.desk$.vol) > 0) {
        const r = this.cupEl.getBoundingClientRect(), a = Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2));
        if (ang !== null) { let da = a - ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; turn += da; }
        ang = a;
        ghost.style.setProperty("--rot", (a * 57.3).toFixed(0) + "deg");
        if (Math.abs(turn) >= 2 * Math.PI) { turn = 0; this.use("spoon", "cup"); }
        return;
      }
      if (t === "spoon") { ang = null; turn = 0; }
      // lắc
      if (t === "shaker" && this.desk$.shakerIn.length) {
        const dy = ev.clientY - lastY; lastY = ev.clientY;
        const d = Math.sign(dy);
        if (d && d !== dir) { if (run > 24) flips++; dir = d; run = 0; }
        run += Math.abs(dy);
        ghost.classList.add("shaking");
        if (flips >= 2) { flips = 0; this.use("shaker", "shake"); }
      }
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      stop();
      ghost.remove(); src.classList.remove("lifted");
      this.desk.querySelectorAll(".bd-over").forEach((n) => n.classList.remove("bd-over"));
      if (!moved && performance.now() - t0 < 600) { this.tapTool(t); return; }
      if (POUR[t] && !poured) { let sp = spotAt(ev.clientX, ev.clientY); if (sp === "mat") sp = "cup"; const why = sp && sp !== "tray" ? this.can(t, sp) : null; if (why && !(t === "shaker" && this.desk$.shakes)) { sfx.play("error"); this.say(why); } }
      if (POUR[t] || t === "spoon" || (t === "shaker")) return;   // rót / khuấy / lắc đã làm trong lúc kéo
      let sp = spotAt(ev.clientX, ev.clientY);
      if (t === "cup" && (sp === "cup" || sp === "mat") && src !== this.cupEl) sp = "mat";
      if (t === "cup" && src === this.cupEl && (sp === "cup" || sp === "mat")) return;   // thả lại chỗ cũ
      if (sp === "mat" && t !== "cup") sp = "cup";
      if (sp) this.use(t, sp); else this.say("Thả vào đúng chỗ nhé: ly, phin, bình lắc, khách hoặc thùng đổ.");
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  }

  /** Chạm (không kéo): món đếm được thì cho vào chỗ hợp lý; đồ rót, muỗng, bình lắc thì chỉ cách làm. */
  tapTool(t: BrewTool): void {
    if (POUR[t]) { this.say(t === "shaker" ? "Giữ bình lắc kéo lên xuống để lắc; kéo tới ly rồi giữ tay để rót ra." : `Kéo ${TOOLS[t].name.toLowerCase()} tới ${t === "kettle" ? "phin" : "ly hoặc bình lắc"} rồi giữ tay để rót.`); return; }
    if (t === "spoon") { this.say("Kéo muỗng vào ly rồi xoay tròn để khuấy."); return; }
    const nx = this.next();
    const spot = nx && nx.tool === t ? nx.to : TOOLS[t].tap.find((sp) => this.can(t, sp) === null);
    if (spot) this.use(t, spot); else this.say(this.can(t, TOOLS[t].tap[0] ?? "cup") ?? "Chưa dùng được cái này.");
  }

  /** Làm được không? Trả về lý do nếu không. */
  private can(t: BrewTool, sp: BrewSpot): string | null {
    const d = this.desk$;
    if (sp === "mat") return t !== "cup" ? "Thảm pha chỉ để ly." : d.cup ? "Trên thảm đã có ly rồi." : null;
    if (sp === "rack") return t !== "phin" ? "Giá chỉ để phin." : d.phin !== "cup" ? "Phin đang ở trên giá." : null;
    if (sp === "shake") return t !== "shaker" ? "Giữ bình lắc để lắc." : d.shakerIn.length ? null : "Bình lắc còn trống.";
    if (sp === "bin") return t !== "cup" || !d.cup ? "Kéo ly vào đây để đổ đi làm lại." : null;
    if (sp === "tray") return t !== "cup" ? (this.guest ? "Khách chỉ nhận ly đã pha xong." : "Khay chỉ để ly đã pha xong.") : !d.cup ? "Chưa có ly trên thảm." : d.phin === "cup" ? "Nhấc phin ra trước đã." : !total(d.vol) ? "Ly còn trống." : null;
    if (sp === "phin") return d.phin !== "cup" || !d.cup ? "Đặt phin lên ly trước đã." : t === "beans" ? (d.water ? "Phin đã rót nước rồi." : null) : t === "kettle" ? (d.beans ? null : "Phin chưa có cà phê.") : "Cái này không cho vào phin.";
    if (sp === "cup") {
      if (!d.cup) return "Lấy ly đặt lên thảm trước đã.";
      if (t === "phin") return d.phin === "cup" ? "Phin đang ở trên ly rồi." : d.vol.coffee ? "Ly đã có cà phê rồi." : null;
      if (t === "cup" || t === "beans" || t === "kettle") return t === "cup" ? "Đã có ly trên thảm." : "Cái này phải cho vào phin.";
      if (d.phin === "cup") return "Phin đang trên ly, nhấc phin ra trước.";
      if (t === "shaker") return d.shakerIn.length ? null : "Bình lắc còn trống.";
      return null;
    }
    if (sp === "shaker") return ["cup", "phin", "beans", "kettle", "shaker", "spoon", "peach"].includes(t) ? "Cái này không cho vào bình lắc." : null;
    return "Không làm được.";
  }

  /** Ghi một thao tác vào danh sách đã làm (gộp với thao tác liền trước nếu cùng loại). */
  private bump(t: BrewTool, sp: BrewSpot, n: number, amt: number): void {
    const last = this.done[this.done.length - 1];
    if (last && last.tool === t && last.to === sp) { last.n += n; last.amt += amt; }
    else this.done.push({ tool: t, to: sp, n: Math.max(n, POUR[t] && sp !== "shake" ? 1 : n), amt });
  }

  /** Rót trong dt giây (giữ tay). Cũng dùng cho test: pourFor(t, sp, giây). */
  private pourTick(t: BrewTool, sp: BrewSpot, dt: number): void {
    const d = this.desk$;
    let a = (POUR[t] ?? 0.3) * dt;
    if (t === "shaker") {
      const left = total(d.shakerVol);
      a = Math.min(a, left);
      if (a <= 0) { if (d.shakerIce) { d.ice += d.shakerIce; d.shakerIce = 0; } d.shakerIn = []; this.drawCup(); this.render(); return; }
      for (const [k, v] of Object.entries(d.shakerVol)) {
        const part = (v / left) * a;
        d.shakerVol[k] = v - part;
        d.vol[k] = (d.vol[k] ?? 0) + part;
        if (!d.cupIn.includes(k)) d.cupIn.push(k);
      }
      if (d.shakes > 0) d.mixed = true;
      if (total(d.shakerVol) < 0.005) { d.shakerVol = {}; d.shakerIn = []; d.ice += d.shakerIce; d.shakerIce = 0; }
    } else if (sp === "phin") {
      d.water += a / 0.5;   // một phin chứa nửa ly nước
      if (d.water > 1.15 && !d.spill.includes("tràn phin")) { d.spill.push("tràn phin"); this.say("Tràn phin rồi!"); }
    } else if (sp === "cup") {
      d.vol[t] = (d.vol[t] ?? 0) + a;
      if (!d.cupIn.includes(t)) d.cupIn.push(t);
      if (d.mixed) d.mixed = false;
    } else if (sp === "shaker") {
      d.shakerVol[t] = (d.shakerVol[t] ?? 0) + a;
      if (!d.shakerIn.includes(t)) d.shakerIn.push(t);
    }
    this.bump(t, sp, 0, t === "kettle" ? a / 0.5 : a);
    if (total(d.vol) > 1.0 && !d.spill.includes("tràn ly")) { d.spill.push("tràn ly"); this.say("Tràn ly rồi!"); }
    this.drawCup();
    this.renderGauge();
  }

  /** Test / trợ năng: rót đồ t vào sp trong `sec` giây (như giữ tay). */
  pourFor(t: BrewTool, sp: BrewSpot, sec: number): boolean {
    if (!this.resolve || !POUR[t]) return false;
    const why = this.can(t, sp);
    if (why) { this.say(why); return false; }
    this.bump(t, sp, 0, 0);
    for (let s = sec; s > 0; s -= 0.05) this.pourTick(t, sp, Math.min(0.05, s));
    this.render();
    return true;
  }
  /** Test / trợ năng: rót tới đúng lượng công thức cần. */
  pourExact(t: BrewTool, sp: BrewSpot, amt: number): boolean { const rate = POUR[t] ?? 1; return this.pourFor(t, sp, (t === "kettle" ? amt * 0.5 : amt) / rate); }

  /** Cà phê từ phin chảy dần xuống ly. */
  private flowCoffee(): void {
    const d = this.desk$;
    d.vol.coffee = PHIN_OUT * Math.min(1, d.water) * d.drip;
    if (!d.cupIn.includes("coffee")) d.cupIn.push("coffee");
    d.mixed = false;
  }

  /** Thao tác rời (đếm được, đặt / nhấc, khuấy một vòng, lắc một lần, giao ly). */
  use(t: BrewTool, sp: BrewSpot): boolean {
    if (!this.resolve) return false;
    const why = this.can(t, sp);
    if (why) { sfx.play("error"); this.say(why); return false; }
    const d = this.desk$;
    if (sp === "bin") { this.desk$ = freshDesk(); this.done = []; sfx.play("pour"); this.say("Đã đổ ly. Làm lại từ đầu nhé."); this.drawCup(); this.render(); return true; }
    if (t === "cup" && sp === "mat") d.cup = true;
    else if (t === "phin" && sp === "cup") { d.phin = "cup"; d.beans = 0; d.water = 0; d.drip = 0; }
    else if (t === "beans") d.beans++;
    else if (t === "phin" && sp === "rack") { d.phin = "rack"; if (d.water) { d.lifted = d.drip; this.flowCoffee(); } }
    else if (sp === "shake") d.shakes++;
    else if (t === "spoon") { d.stirs++; if (d.stirs >= 2) d.mixed = true; }
    else if (sp === "cup") { if (t === "ice") d.ice += 4; else if (BIT[t]) { d.vol[t] = (d.vol[t] ?? 0) + BIT[t]; if (!d.cupIn.includes(t)) d.cupIn.push(t); } }
    else if (sp === "shaker") { if (t === "ice") d.shakerIce += 4; else if (BIT[t]) d.shakerVol[t] = (d.shakerVol[t] ?? 0) + BIT[t]; if (!d.shakerIn.includes(t)) d.shakerIn.push(t); }
    this.bump(t, sp, 1, 0);
    const snd = sp === "shake" ? "ice" : SOUND[t];
    if (snd) sfx.play(snd);
    if (sp !== "tray") this.splash(t === "ice" ? "đá" : t === "kettle" || t === "tea" ? "nóng" : "giọt", 0);
    this.verdict.textContent = "";
    this.drawCup();
    this.render();
    if (sp === "tray") this.serve();
    return true;
  }

  /** Tiến độ từng thao tác của công thức (thao tác trùng loại lấy dần từ tổng đã làm). */
  private progress(): { act: BrewAct; have: number; need: number; ok: boolean }[] {
    const pool = new Map<string, { n: number; amt: number }>();
    for (const x of this.done) { const p = pool.get(key(x)) ?? { n: 0, amt: 0 }; p.n += x.n; p.amt += x.amt; pool.set(key(x), p); }
    return this.acts.map((a) => {
      const p = pool.get(key(a)) ?? { n: 0, amt: 0 };
      if (a.amt) { const ok = p.amt >= a.amt * 0.85; const have = p.amt; if (ok) p.amt = 0; return { act: a, have, need: a.amt, ok }; }
      if (a.tool === "shaker" && a.to === "cup") { const ok = p.n > 0 && total(this.desk$.shakerVol) < 0.01 && !this.pouring; return { act: a, have: p.n ? 1 : 0, need: 1, ok }; }
      const need = a.n ?? 1, take = Math.min(p.n, need);
      p.n -= take;
      return { act: a, have: take, need, ok: take >= need };
    });
  }

  /** Thao tác kế tiếp theo công thức (chưa làm đủ). */
  next(): BrewAct | null { return this.recipe ? this.progress().find((p) => !p.ok)?.act ?? null : null; }

  private say(t: string): void { if (this.verdict) { this.verdict.textContent = t; this.verdict.dataset.pts = "0"; } }

  private render(): void {
    const prog = this.progress();
    let k = 0, i = 0;
    for (const st of this.recipe.steps) { if (prog.slice(i, i + st.acts.length).some((p) => !p.ok)) break; i += st.acts.length; k++; }
    if (this.debugPos === null) this.step = Math.min(k, this.recipe.steps.length);
    [...this.stepsEl.children].forEach((li, j) => { li.className = j < this.step ? "ok" : j === this.step ? "now" : ""; });
    this.fill.style.clipPath = `inset(${100 - (this.step / this.recipe.steps.length) * 100}% 0 0 0)`;
    const cur = prog.find((p) => !p.ok);
    const nx = cur?.act;
    const say = !nx ? "" : nx.tool === "cup" && nx.to === "tray" && !this.guest ? "Kéo ly lên khay pha sẵn" : nx.say;
    if (this.hintEl) this.hintEl.textContent = !nx ? "" : nx.n && nx.n > 1 ? `Tiếp theo: ${say} (đã ${cur!.have}/${nx.n})` : `Tiếp theo: ${say}`;
    this.desk?.querySelectorAll(".bd-next").forEach((n) => n.classList.remove("bd-next"));
    if (nx) (nx.tool === "cup" && nx.to !== "mat" ? this.cupEl : this.desk?.querySelector(`.bd-tool[data-tool="${nx.tool}"]`))?.classList.add("bd-next");
    this.renderGauge();
  }

  /** Vạch đo cạnh ly (và trên bình lắc / phin): mức hiện tại, vạch cần rót tới khi đang tới bước rót. */
  private renderGauge(): void {
    const d = this.desk$, nx = this.next(), g = this.gauge;
    if (!g) return;
    g.replaceChildren();
    const inShaker = nx?.amt && nx.to === "shaker", inPhin = nx?.amt && nx.to === "phin";
    const lvl = inPhin ? Math.min(1.2, d.water) : inShaker ? total(d.shakerVol) : total(d.vol);
    g.dataset.what = inPhin ? "phin" : inShaker ? "shaker" : "cup";
    el("span", "bs-gname", g, inPhin ? "Phin" : inShaker ? "Bình lắc" : "Ly");
    const bar = el("div", "bs-gbar", g);
    const lv = el("i", "bs-glvl", bar);
    lv.style.height = Math.min(100, lvl * (inPhin ? 80 : 100)) + "%";
    lv.style.background = inPhin ? "#9fd3ea" : mixColor(inShaker ? d.shakerVol : d.vol);
    if (nx?.amt) {
      const base = inPhin ? 0 : inShaker ? total(d.shakerVol) - (d.shakerVol[nx.tool] ?? 0) : total(d.vol) - (d.vol[nx.tool] ?? 0);
      const tgt = base + nx.amt, tol = 0.2 * nx.amt * Math.min(1.5, this.ease());
      const m = el("i", "bs-gmark", bar);
      m.style.bottom = Math.max(0, (tgt - tol) * (inPhin ? 80 : 100)) + "%";
      m.style.height = Math.max(2, 2 * tol * (inPhin ? 80 : 100)) + "%";
    }
    this.shakerEl?.classList.toggle("full", d.shakerIn.length > 0);
    const mini = this.shakerEl?.querySelector<HTMLElement>(".bs-mini");
    if (mini) { mini.style.height = Math.min(100, total(d.shakerVol) * 120) + "%"; mini.style.background = mixColor(d.shakerVol); }
  }

  /** Vẽ ly trên thảm: các lớp theo thứ đã cho vào (khuấy / lắc rồi thì một màu), đá, phin trên ly. */
  private drawCup(): void {
    const d = this.desk$, g = this.cupEl;
    if (!g) return;
    g.replaceChildren();
    g.classList.toggle("on", d.cup);
    if (!d.cup) { el("span", "bd-empty", g, "Kéo ly vào đây"); this.placePhin(); return; }
    img(ITEMS + "ing_cup.svg", "", g);
    const body = el("div", "bd-liquid", g);
    const sum = total(d.vol);
    if (d.mixed && sum > 0) el("i", "", body).style.cssText = `background:${mixColor(d.vol)};flex:1 0 0`;
    else for (const x of d.cupIn) { const v = d.vol[x] ?? 0; if (v <= 0) continue; const l = el("i", "", body); l.style.background = COLOR[x] ?? "#C98A3A"; l.style.flex = `${v} 0 0`; }
    body.style.height = Math.min(78, sum * 78) + "%";
    const top = 13 + Math.min(78, sum * 78) * 0.87;
    for (let i = 0; i < Math.min(8, d.ice); i++) { const c = el("span", "bd-cube", g); c.style.left = 33 + (i % 3) * 11 + "%"; c.style.bottom = Math.max(16, top - 14) + Math.floor(i / 3) * 7 + "%"; }
    this.placePhin();
  }
  private placePhin(): void {
    const d = this.desk$;
    if (!this.phinEl) return;
    const home = this.desk.querySelector('[data-spot="rack"]')!;
    const target = d.phin === "cup" && d.cup ? this.cupEl : home;
    if (this.phinEl.parentElement !== target) target.appendChild(this.phinEl);
    this.phinEl.classList.toggle("on-cup", d.phin === "cup");
    this.phinEl.classList.toggle("dripping", d.phin === "cup" && d.water > 0 && d.beans > 0 && d.drip < 1);
    this.phinEl.style.setProperty("--water", Math.min(1, Math.max(0, d.water * (1 - d.drip))).toFixed(2));
    if (d.phin === "cup") this.phinEl.dataset.spot = "phin"; else delete this.phinEl.dataset.spot;
  }

  /** Giao ly: chấm theo công thức — thiếu / thừa / sai lượng / sai thứ tự / nhấc phin sớm / tràn. Khách nhận ly và nói cảm nhận. */
  private serve(): void {
    const errs: string[] = [];
    let err = 0;
    const prog = this.progress(), d = this.desk$;
    for (const p of prog) {
      const a = p.act;
      if (a.tool === "cup" && a.to === "tray") continue;
      if (p.have <= 0) { err += 3; errs.push("thiếu bước"); continue; }
      if (a.amt) { const rel = Math.abs(p.have - p.need) / p.need, tol = 0.2 * Math.min(1.5, this.ease()); if (rel > tol) { err += rel > tol * 2.5 ? 3 : 1; /* lệch quá nửa thì hỏng ly như thiếu bước */ errs.push(p.have < p.need ? "rót hơi ít" : "rót hơi nhiều"); } }
    }
    // số lượng (muỗng, quả, vòng khuấy, lần lắc): so tổng
    const want = new Map<string, number>(), got = new Map<string, number>();
    for (const a of this.acts) if (!a.amt) want.set(key(a), (want.get(key(a)) ?? 0) + (a.n ?? 1));
    for (const x of this.done) got.set(key(x), (got.get(key(x)) ?? 0) + x.n);
    for (const [k, n] of want) { const h = got.get(k) ?? 0; if (h && h !== n && !k.startsWith("shaker>cup")) { err += Math.abs(h - n) > 1 ? 2 : 1; errs.push(h < n ? "hơi ít" : "hơi nhiều"); } }
    const allKeys = new Set(this.acts.map(key));
    for (const k of got.keys()) if (!allKeys.has(k)) { err += 1; errs.push("cho thứ không có trong công thức"); }
    const firstAt = (k: string) => this.done.findIndex((x) => key(x) === k);
    const order = this.acts.map((a) => firstAt(key(a))).filter((i) => i >= 0);
    let inv = 0;
    for (let i = 1; i < order.length; i++) if (order[i] < order[i - 1]) inv++;
    if (inv) { err += Math.min(2, inv); errs.push("sai thứ tự"); }
    if (d.lifted >= 0 && d.lifted < 0.85) { err += 1; errs.push("nhấc phin sớm, hơi nhạt"); }
    if (total(d.shakerVol) > 0.03) { err += 1; errs.push("chưa rót hết bình lắc"); }
    err += d.spill.length; errs.push(...d.spill);
    const q = err === 0 ? 3 : err <= 2 ? 2 : 1;
    this.score = q === 3 ? this.recipe.steps.length * 2 : q === 2 ? this.recipe.steps.length : 0;
    this.step = this.recipe.steps.length;
    this.render();
    this.verdict.dataset.pts = String(q - 1);
    this.verdict.textContent = `${this.recipe.name}: ${QUALITY[q]}!` + (errs.length ? ` (${[...new Set(errs)].join(", ")})` : "");
    const said = this.bubble.querySelector("span");
    if (said) said.textContent = this.guest ? (q === 3 ? "Ngon quá! Cảm ơn nha!" : q === 2 ? "Cũng được, cảm ơn nhé." : "Hơi lạ miệng ta…") : `Đã đặt lên khay: ${QUALITY[q]}`;
    this.bubble.dataset.q = String(q);
    this.cupEl.classList.add("served");
    sfx.play(q === 3 ? "perfect" : q === 2 ? "good" : "miss");
    sfx.play("done");
    if (q === 3) this.splash("giọt", 2);
    window.setTimeout(() => this.finish(q), 1100);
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
