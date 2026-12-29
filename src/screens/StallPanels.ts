import { CUP_H, CUP_W, cupLevel, cupSurfaceY, paintCup } from "./cup";
import { costOf } from "../data/economy";
import { itemSrc } from "../data/itemIcons";
import { SKILL_NEED, type Business } from "../core/Business";
import { formatMoney } from "../core/GameState";
import { INGREDIENTS, QUALITY, READY_MAX, ingShown, unitOf, type BrewAct, type BrewSpot, type BrewTool, type Recipe } from "../data/items";
import { button, el, img, more } from "./dom";
import { Modal } from "./screens";
import { sfx, brewSound, type SfxName } from "../core/Sfx";
import { portraitFile } from "../data/portraitIds";
const SYNC = import.meta.env.BASE_URL + "art/sync/";

const ing = (id: string) => INGREDIENTS.find((i) => i.id === id)!;

/** Kho nguyên liệu. */
export class IngredientsPanel extends Modal {
  constructor(host: HTMLElement, private biz: Business, private goShop: () => void) { super(host, "Nguyên liệu", "Ingredients"); }

  show(): void {
    this.body.replaceChildren();
    const grid = el("div", "inv-grid", this.body);
    for (const i of INGREDIENTS.filter(ingShown)) {
      const st = this.biz.status(i.id);
      const c = el("div", "inv-cell " + st, grid);
      c.dataset.item = i.id;
      img(itemSrc(i.icon), "inv-icon", c, i.name);
      el("strong", "inv-name", c, i.name);
      el("span", "inv-qty", c, `${this.biz.stock(i.id)} ${i.unit}`);
      if (st !== "ok") el("span", "inv-tag", c, st === "out" ? "Hết" : "Sắp hết");
      // Phase 53: phần hàng chợ đầu mối còn trong kho
      const lot = this.biz.wholesale?.lotOf(i.id);
      if (lot) el("span", "inv-tag inv-wh", c, lot.src === "roast" ? `Tự rang ${lot.n}` : lot.exp ? `Hàng chợ ${lot.n} · hạn ngày ${lot.exp}` : `Hàng chợ ${lot.n}`).dataset.lot = i.id;
    }
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Mua ở Tạp hoá Cô Ba", () => { this.close(); this.goShop(); }).dataset.panel = "shop";
    this.open();
  }
}

/** Thực đơn + khay ly pha sẵn. */
export class StallPanel extends Modal {
  constructor(host: HTMLElement, private biz: Business, private brew: (r: Recipe) => void, private endDay: () => void = () => {}) { super(host, "Quầy hàng", "Stall"); }
  /** Phase 46: mở bảng Món của quán. */
  onSpecials: (() => void) | null = null;
  /** 0.113.0: pha nhanh một chạm, đặt lên khay. */
  onQuick: ((r: Recipe) => void) | null = null;
  /** Phase 48: mở bảng Hội chợ cuối tuần. */
  onFair: (() => void) | null = null;

  show(): void {
    this.body.replaceChildren();
    const extra = el("div", "stall-extra", this.body);
    if (this.onSpecials) {
      const sp = button("", extra, "★ Món của quán", () => { this.close(); this.onSpecials!(); });
      sp.classList.add("sp-open");
      sp.dataset.stall = "specials";
    }
    if (this.onFair) {
      const fb = button("", extra, "🎪 Hội chợ", () => { this.close(); this.onFair!(); });
      fb.classList.add("sp-open", "fair-open");
      fb.dataset.stall = "fair";
    }
    const list = el("div", "menu-list", this.body);
    // 0.101.109: món pha được ngay lên trước, món thiếu đồ sau, món chưa mở gom xuống cuối
    const all = this.biz.menu.map((r) => ({ r, n: this.biz.canMake(r), lock: this.biz.isLocked(r) }));
    const open = all.filter((x) => !x.lock).sort((a, b) => Number(b.n > 0) - Number(a.n > 0)), locked = all.filter((x) => x.lock);
    const card = (r: Recipe, n: number, list: HTMLElement): void => {
      const c = el("div", "menu-card" + (this.biz.isLocked(r) ? " locked" : ""), list);
      c.dataset.recipe = r.id;
      img(itemSrc(r.icon), "menu-icon", c, r.name);
      const t = el("div", "menu-info", c);
      const h = el("div", "menu-head", t);
      const nm = el("strong", "", h, r.name);
      if (r.custom) { nm.dataset.notr = "1"; el("span", "sp-tag", h, "★ Của quán"); }   // tên món người chơi tự đặt: giữ nguyên
      el("span", "menu-price", h, formatMoney(r.price));
      const needs = el("span", "menu-needs", t, Object.entries(r.needs).map(([id, q]) => `${ing(id).name} ${q}${["viên", "miếng", "quả", "cái", "ổ"].includes(ing(id).unit) ? " " + ing(id).unit : ing(id).unit}`).join(" · ") + ` · Vốn ${formatMoney(costOf(r))}`);
      if (this.biz.isLocked(r)) { el("span", "menu-lock", t, "🔒 " + this.biz.lockText(r)); return; }
      const lack = Object.entries(r.needs).filter(([id, q]) => this.biz.stock(id) < q).map(([id]) => ing(id).name);
      el("span", "menu-can" + (n ? "" : " none"), t, n ? `Lãi ${formatMoney(r.price - costOf(r))} · còn ${n} ${unitOf(r)}` : `Thiếu: ${lack.join(" · ")}`);
      const sk = this.biz.skill(r.id), fast = this.biz.mastered(r.id) && !!this.onQuick;
      if (sk > 0 && !fast) el("span", "menu-skill", t, `Quen tay ${sk}/${SKILL_NEED}`);
      // chạm vào tên món để xem công thức
      t.classList.add("tapable");
      t.setAttribute("role", "button"); t.tabIndex = 0; t.setAttribute("aria-expanded", "false");
      const flip = (): void => { t.setAttribute("aria-expanded", String(c.classList.toggle("open"))); };
      t.addEventListener("click", flip);
      t.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
      needs.dataset.stall = "needs";
      const acts = fast ? el("div", "menu-acts", c) : c;
      if (fast) {
        const k = button("primary", acts, r.kind === "food" ? "Làm nhanh" : "Pha nhanh", () => { k.disabled = true; k.classList.add("busy"); this.onQuick!(r); });
        k.dataset.quick = r.id;
        k.disabled = n < 1 || this.biz.readyFull;
      }
      const b = button(fast ? "" : "primary", acts, fast ? "Tự pha" : r.kind === "food" ? "Làm món" : "Pha chế", () => { this.close(); this.brew(r); });
      b.dataset.brew = r.id;
      b.disabled = n < 1 || this.biz.readyFull;
    };
    for (const x of open) card(x.r, x.n, list);
    if (locked.length) more("stall-locked", this.body, `Món chưa mở (${locked.length})`, (box) => { box.classList.add("menu-list"); for (const x of locked) card(x.r, x.n, box); });
    const tray = el("div", "tray", this.body);
    tray.dataset.name = "ReadyTray";
    el("strong", "", tray, `Khay pha sẵn: ${this.biz.ready.length}/${READY_MAX}`);
    const chips = el("div", "tray-chips", tray);
    for (const c of this.biz.ready) {
      const chip = el("span", "tray-chip q" + c.quality, chips);
      img(itemSrc(this.biz.recipe(c.recipe).icon), "", chip, this.biz.recipe(c.recipe).name);
      chip.title = QUALITY[c.quality];
    }
    if (this.biz.readyFull) el("p", "note", this.body, "Khay đầy rồi, bán bớt rồi pha tiếp nhé.");
    else if (!this.biz.ready.length) el("p", "note", this.body, "Pha sẵn vài ly để khách tới là có ngay.");
    const end = el("div", "end-day", this.body);
    button("", end, "Đóng quầy, tổng kết ngày", () => { this.close(); this.endDay(); }).dataset.panel = "end-day";
    this.open();
  }
}

/**
 * Quầy pha (0.46): cả màn hình là một quầy cà phê nhìn từ trên xuống, khách đứng phía trước gọi món.
 * Thao tác như thật: kéo ly ra thảm, đặt phin, múc từng muỗng cà phê, kéo ấm tới phin rồi GIỮ TAY để rót,
 * chờ phin nhỏ giọt rồi nhấc, kéo muỗng vào ly và XOAY TRÒN để khuấy, giữ bình lắc KÉO LÊN XUỐNG để lắc,
 * kéo ly đưa tận tay khách. Kéo ly vào thùng để đổ đi làm lại.
 * 0.47: có máy như ngoài đời — máy xay cà phê (giữ nút để xay), máy pha espresso (múc bột vào tay cầm, nén, gắn vào máy,
 * giữ nút Chiết; giữ nút Đánh sữa để hâm sữa), ấm siêu tốc (bấm Đun, chờ sôi), máy xay đá bào, máy dập nắp ly.
 */
/** Phase 45: `say` = câu khách nói ở quầy (khách quen: "Như mọi khi nha!"). */
export interface BrewGuest { look: string; name: string; say?: string }
const CHARS = import.meta.env.BASE_URL + "art/chars/";
/** Đồ nghề và nguyên liệu: hình, tên, chỗ đặt mặc định khi chỉ chạm (thao tác đếm). */
const TOOLS: Record<BrewTool, { icon: string; name: string; tap: BrewSpot[] }> = {
  cup: { icon: "tool_cups", name: "Ly", tap: ["mat", "tray"] },
  phin: { icon: "tool_phin_top", name: "Phin", tap: ["cup", "rack"] },
  beans: { icon: "tool_grounds", name: "Bột vừa xay", tap: ["phin", "pf"] },
  kettle: { icon: "tool_ekettle", name: "Ấm siêu tốc", tap: [] },
  condensed: { icon: "ing_condensed", name: "Sữa đặc", tap: [] },
  milk: { icon: "ing_milk", name: "Sữa tươi", tap: [] },
  sugar: { icon: "ing_sugar", name: "Đường", tap: ["cup", "shaker"] },
  ice: { icon: "tool_ice", name: "Đá", tap: ["cup", "shaker"] },
  tea: { icon: "tool_teapot", name: "Bình trà", tap: [] },
  kumquat: { icon: "ing_kumquat", name: "Tắc", tap: ["shaker", "cup"] },
  peach: { icon: "ing_peach", name: "Đào ngâm", tap: ["cup"] },
  shaker: { icon: "tool_shaker", name: "Bình lắc", tap: [] },
  spoon: { icon: "tool_spoon", name: "Muỗng khuấy", tap: [] },
  grinder: { icon: "tool_grinder", name: "Máy xay cà phê", tap: [] },
  espresso: { icon: "tool_espresso", name: "Máy pha", tap: [] },
  steam: { icon: "tool_espresso", name: "Vòi đánh sữa", tap: [] },
  pf: { icon: "tool_pf", name: "Tay cầm", tap: ["machine", "pfrest"] },
  tamper: { icon: "tool_tamper", name: "Cây nén", tap: ["pf"] },
  crusher: { icon: "tool_crusher", name: "Máy xay đá", tap: [] },
  crushed: { icon: "tool_crushed", name: "Đá bào", tap: ["cup", "shaker"] },
  sealer: { icon: "tool_sealer", name: "Máy dập nắp", tap: [] },
  // Phase 43: bánh mì
  bread: { icon: "tool_basket", name: "Rổ bánh mì", tap: ["oven", "board", "tray"] },
  knife: { icon: "tool_knife", name: "Dao xẻ bánh", tap: ["board"] },
  pate: { icon: "ing_pate", name: "Pa-tê", tap: ["board"] },
  cha: { icon: "ing_cha", name: "Chả lụa", tap: ["board"] },
  dochua: { icon: "ing_dochua", name: "Đồ chua, rau", tap: ["board"] },
  sauce: { icon: "tool_sauce", name: "Tương ớt", tap: [] },
  egg: { icon: "ing_egg", name: "Trứng", tap: ["pan"] },
  pan: { icon: "tool_pan", name: "Chảo", tap: ["board"] },
  paper: { icon: "tool_paper", name: "Giấy gói", tap: ["board"] },
  // Phase 60: thực đơn theo buổi
  xoi: { icon: "ing_xoi", name: "Nồi xôi", tap: ["cup"] },
  topping: { icon: "ing_topping", name: "Đậu xanh, hành phi", tap: ["cup"] },
  orange: { icon: "ing_orange", name: "Cam", tap: ["shaker", "cup"] },
  yogurt: { icon: "ing_yogurt", name: "Sữa chua", tap: ["cup"] },
  redbean: { icon: "ing_redbean", name: "Đậu đỏ", tap: ["cup"] },
  coconut: { icon: "ing_coconut", name: "Nước cốt dừa", tap: [] },
};
/** Phase 60: đồ của thực đơn theo buổi chỉ bày ra khi món đang pha cần tới. */
const SLOT_TOOLS: BrewTool[] = ["xoi", "topping", "orange", "yogurt", "redbean", "coconut"];
/** Máy chạy khi giữ nút: thao tác ghi lại, tốc độ (đơn vị mỗi giây), chữ trên nút. */
const HOLD = {
  grind: { tool: "grinder", to: "grind", rate: 1, label: "Giữ để xay" },
  shot: { tool: "espresso", to: "cup", rate: 0.12, label: "Chiết" },
  steam: { tool: "steam", to: "cup", rate: 0.34, label: "Đánh sữa" },
  crush: { tool: "crusher", to: "crush", rate: 1, label: "Xay đá" },
  seal: { tool: "sealer", to: "seal", rate: 1.4, label: "Dập nắp" },
} as const;
export type HoldKind = keyof typeof HOLD;
const HOLD_OF: Partial<Record<BrewTool, HoldKind>> = { grinder: "grind", espresso: "shot", steam: "steam", crusher: "crush", sealer: "seal" };
/** Màu từng thứ trong ly / bình. */
const COLOR: Record<string, string> = { condensed: "#F3E6C8", milk: "#FBF7EE", tea: "#C98A3A", coffee: "#3B2418", kumquat: "#F2A23A", peach: "#F0865A",
  xoi: "#FBF7EE", topping: "#F2C14E", orange: "#F5A623", yogurt: "#FFFDF7", redbean: "#8E2F2A", coconut: "#F6F1E6" };
/** Tiếng của từng thao tác. */
const SOUND: Partial<Record<BrewTool, SfxName>> = { beans: "scoop", kettle: "pour", condensed: "pour", milk: "pour", tea: "pour", sugar: "scoop", ice: "ice", spoon: "stir", kumquat: "squeeze", peach: "drip", shaker: "pour", phin: "tap", cup: "clink",
  grinder: "grind", espresso: "shot", steam: "froth", pf: "latch", tamper: "tamp", crusher: "crush", crushed: "ice", sealer: "seal",
  bread: "tap", knife: "scoop", pate: "scoop", cha: "tap", dochua: "scoop", sauce: "pour", egg: "drip", pan: "pour", paper: "tap",
  xoi: "scoop", topping: "scoop", orange: "squeeze", yogurt: "drip", redbean: "scoop", coconut: "pour" };
/** Đồ rót (giữ tay để rót): tốc độ rót, phần ly mỗi giây. */
const POUR: Partial<Record<BrewTool, number>> = { kettle: 0.5, condensed: 0.1, milk: 0.25, tea: 0.3, shaker: 0.6, sauce: 0.2, coconut: 0.12 };
/** Phase 43: bánh nướng vàng giòn sau 6 giây, trứng chín sau 5 giây (máy pha tốt thì nhanh hơn). Lấy ra trong khoảng vàng là chuẩn. */
const TOAST = 6, COOK = 5, TOAST_OK: [number, number] = [0.75, 1.25], COOK_OK: [number, number] = [0.7, 1.3];
/** Lượng mỗi lần cho vào (phần ly) của thứ đếm được. */
const BIT: Record<string, number> = { kumquat: 0.03, peach: 0.05, xoi: 0.3, topping: 0.08, orange: 0.2, yogurt: 0.4, redbean: 0.12 };
/** Thời gian phin nhỏ giọt hết (giây, máy pha tốt thì nhanh hơn). Một phin đầy ra 0,3 ly cà phê. Ấm siêu tốc đun sôi trong 4 giây. */
const DRIP = 6, PHIN_OUT = 0.3, BOIL = 4, HOT = 0.85;
const key = (a: { tool: string; to: string }) => a.tool + ">" + a.to;
/** 0.101.103: màu từng lớp trong ly và màu khi đã khuấy / lắc đúng công thức, lấy theo tranh thành phẩm (từ đáy lên, phần của ly). */
export const CUP_COLOR: Record<string, string> = { ...COLOR, condensed: "#F8E4B2", milk: "#FFF8EA", tea: "#E39A34", coffee: "#3B1B0E", yogurt: "#FFFBEF", coconut: "#FFF9EC", orange: "#F79A22" };
export const MIXED: Record<string, [string, number][]> = {
  sua: [["#F3DCA6", 0.16], ["#BE7B3E", 0.5], ["#A4622D", 0.34]], bacxiu: [["#F8EAD2", 0.55], ["#E3C19A", 0.25], ["#C99A68", 0.2]], den: [["#33170C", 1]],
  tratac: [["#EE9422", 0.35], ["#EBA93C", 0.65]], tradao: [["#DC5B26", 0.3], ["#EC8138", 0.7]], muttac: [["#E8932C", 0.35], ["#EBB04A", 0.65]], trasua: [["#CFA282", 0.4], ["#DDB696", 0.6]],
  cacao: [["#6B3A2A", 0.5], ["#7F4A37", 0.5]], camep: [["#F58A18", 0.4], ["#FBA634", 0.6]], suachua: [["#FBF4E2", 0.5], ["#FFFBF0", 0.5]], com: [["#FFF8EC", 0.45], ["#C98E54", 0.2], ["#8A4A20", 0.35]],
};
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
  /** 0.47 — máy: bột đã xay (muỗng), tay cầm (ở đâu, mấy muỗng, đã nén), độ nóng sữa, đá bào, máy dập nắp. */
  grounds: number; pf: "rest" | "machine"; pfBeans: number; tamped: boolean; heat: number;
  crushed: number; crushedIn: number; inSealer: boolean; sealT: number; sealed: boolean;
  /** Phase 43 — bánh mì: ổ bánh ở đâu, độ giòn (lúc lấy ra), đã xẻ, nhân, tương ớt, trứng (ở đâu, độ chín lúc lấy ra), đã gói. */
  bread: "none" | "oven" | "board"; toast: number; toastAt: number; sliced: boolean; pate: number; cha: number; dochua: number; sauce: number;
  egg: "none" | "pan" | "bread"; cook: number; cookAt: number; wrapped: boolean;
};
const freshDesk = (): Desk => ({ cup: false, phin: "rack", beans: 0, water: 0, drip: 0, lifted: -1, cupIn: [], vol: {}, mixed: false, shakerIn: [], shakerVol: {}, shakes: 0, ice: 0, shakerIce: 0, stirs: 0, spill: [],
  grounds: 0, pf: "rest", pfBeans: 0, tamped: false, heat: 0, crushed: 0, crushedIn: 0, inSealer: false, sealT: 0, sealed: false,
  bread: "none", toast: 0, toastAt: -1, sliced: false, pate: 0, cha: 0, dochua: 0, sauce: 0, egg: "none", cook: 0, cookAt: -1, wrapped: false });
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
  private matEl!: HTMLElement;
  private shakerEl!: HTMLElement;
  private phinEl!: HTMLElement;
  private pfEl!: HTMLElement;
  private gauge!: HTMLElement;
  private resolve: ((q: number | null) => void) | null = null;
  /** Các thao tác đã làm (theo thứ tự, gộp cùng loại liền nhau); amt = lượng đã rót. */
  done: { tool: BrewTool; to: BrewSpot; n: number; amt: number }[] = [];
  desk$: Desk = freshDesk();
  /** Ấm siêu tốc: độ nóng 0–1 (≥ 0,85 là sôi), đang đun không; giữ nóng giữa các ly, nguội dần theo thời gian thật. */
  kettle = { t: 0.35, boiling: false, at: 0 };
  /** Đang rót: đồ rót, chỗ rót, hiệu ứng dòng chảy. */
  private pouring: { t: BrewTool; sp: BrewSpot; ghost: HTMLElement } | null = null;
  /** 0.101.53: dòng nước nối từ miệng ấm / hộp xuống mặt nước trong ly (hoặc phin, bình lắc), kèm gợn sóng chỗ rơi. */
  private stream: HTMLElement | null = null;
  /** Đang giữ nút máy nào. */
  holding: HoldKind | null = null;
  /** Test cũ: cố định kim — hit() làm trọn một giai đoạn và chấm theo khoảng cách tới 0,5. */
  debugPos: number | null = null;
  pos = 0;
  /** Hệ số dễ (máy pha nâng cấp — Phase 12): phin nhỏ giọt nhanh hơn, ấm sôi nhanh hơn, vạch rót rộng hơn. */
  ease: () => number = () => 1;
  /** Phase 49: tay nhanh / chậm theo sức khoẻ (mệt thì rót, xay chậm hơn). */
  speed: () => number = () => 1;
  /** Bản 0.67: người mới (bán chưa đủ 10 ly) — vạch rót rộng hơn, không bị trừ vì sai thứ tự. */
  beginner: () => boolean = () => false;
  /** Độ lệch cho phép khi rót / xay (tỉ lệ so với lượng cần). */
  private tolerance(): number { return 0.2 * Math.min(1.5, this.ease()) * (this.beginner() ? 1.5 : 1); }
  private get zones() { const e = this.ease(); return { perfect: Math.min(0.2, 0.09 * e), good: Math.min(0.4, 0.24 * e) }; }
  /** Pha bằng máy pha (tay cầm, nén, chiết) thay cho phin? Tính theo thao tác người chơi đã làm. */
  get byMachine(): boolean { return this.done.some((x) => x.tool === "pf" || x.tool === "tamper" || x.tool === "espresso" || x.to === "pf"); }
  /** Phase 43: đang làm món ăn (bánh mì) — quầy bày lò nướng, chảo, thớt. */
  get food(): boolean { return this.recipe?.kind === "food"; }
  private breadEl!: HTMLElement;
  /** Đồ món này có dùng (đồ không dùng thì làm mờ cho đỡ rối mắt). */
  private uses: Set<BrewTool> | null = null;
  /** Đang đọc lời nhận xét sau khi giao ly chưa đạt. */
  private reviewTimer = 0;
  private panEl!: HTMLElement;
  private boardEl!: HTMLElement;
  private stepActs(st: { acts: BrewAct[]; alt?: BrewAct[] }): BrewAct[] { return this.byMachine && st.alt ? st.alt : st.acts; }
  private get acts(): BrewAct[] { return this.recipe.steps.flatMap((st) => this.stepActs(st)); }

  constructor(host: HTMLElement) {
    super(host, "Pha chế", "Brew");
    this.card.classList.add("brew-card");
    this.el.classList.add("brew-full");
  }

  /** Bản 0.102: cảnh nền màn pha chế (ngoài phố: ngày / chiều / đêm / mưa). Trong quán chưa có tranh nên để null. */
  scene: () => { time: "day" | "eve" | "night"; rain: boolean } | null = () => null;

  /** Đặt nền tranh sau màn pha chế (card là lớp nền; ảnh chọn bằng CSS theo chiều màn hình). */
  private setScene(): void {
    this.card.querySelectorAll(".brew-bg").forEach((n) => n.remove());
    const sc = this.scene();
    if (!sc) { delete this.el.dataset.scene; return; }
    const key = sc.rain ? "rain" : sc.time;
    this.el.dataset.scene = key;
    this.el.dataset.place = "street";
    const base = `${import.meta.env.BASE_URL}art/brew/street_${key}`;
    for (const o of ["p", "l"]) {   // p = màn dọc, l = màn ngang (CSS bật/tắt theo chiều)
      const bg = document.createElement("div");
      bg.className = `brew-bg brew-bg-${o}`;
      bg.style.backgroundImage = `url("${base}_${o}.jpg")`;
      this.card.insertBefore(bg, this.card.firstChild);
    }
  }

  /** 0.101.23: bàn tay nhìn từ phía người bán hiện lên mỗi khi làm một thao tác (phin, rót nước, khuấy, xúc đá, dập nắp, đưa ly, bấm chuông, giơ ngón cái). */
  private lastCue = { name: "", at: 0 };
  readonly cues: string[] = [];
  private handCue(name: "phin" | "kettle" | "stir" | "ice" | "cup" | "lid" | "bell" | "thumb", force = false): void {
    const now = performance.now();
    if (!force && this.lastCue.name === name && now - this.lastCue.at < 1500) return;
    this.lastCue = { name, at: now };
    this.cues.push(name);   // 0.101.60: bỏ bàn tay giả; chỉ ghi lại thao tác (đồ vật tự bay tới chỗ làm, có hiệu ứng riêng)
  }

  get state() { return { open: this.isOpen && !!this.resolve, step: this.step, steps: this.recipe?.steps.length ?? 0, score: this.score, pos: this.pos, next: this.next()?.say ?? null, desk: { ...this.desk$ } }; }

  /** Trả về chất lượng 1–3, hoặc null nếu huỷ. `guest` = khách đang đứng trước quầy (không có = pha sẵn lên khay). */
  show(r: Recipe, guest: BrewGuest | null = null): Promise<number | null> {
    this.recipe = r;
    this.guest = guest;
    this.step = 0; this.score = 0; this.done = []; this.holding = null; this.espMode = false;
    this.uses = null; this.cues.length = 0; this.lastCue = { name: "", at: 0 };
    this.card.querySelectorAll(".brew-hand").forEach((n) => n.remove());
    document.querySelectorAll(".bd-stream").forEach((n) => n.remove()); this.stream = null;
    window.clearTimeout(this.reviewTimer);
    this.desk$ = freshDesk();
    const k = this.kettle, now = performance.now();
    if (k.at) k.t = Math.max(0.35, k.t - ((now - k.at) / 1000) * 0.004);
    k.at = now; k.boiling = false;
    this.body.replaceChildren();
    this.setScene();
    const stage = el("div", "brew-stage", this.body);
    this.buildGuest(stage);
    if (this.food) this.buildFoodDesk(stage); else this.buildDesk(stage);
    this.render();
    if (this.guest) window.setTimeout(() => { if (this.resolve && this.step === 0 && !this.done.length) this.handCue("bell"); }, 350);   // khách tới quầy: bấm chuông
    return new Promise((resolve) => {
      this.resolve = resolve;
      this.onClose = () => this.finish(null);
      let last = performance.now(), tick = 0;
      const loop = (now: number) => {
        if (!this.resolve) return;
        const dt = Math.min(0.1, (now - last) / 1000); last = now;
        const d = this.desk$;
        if (this.pouring) { this.pourTick(this.pouring.t, this.pouring.sp, dt); this.alignPour(); tick += dt; if (tick > 0.45) { tick = 0; sfx.play(SOUND[this.pouring.t] ?? "pour"); } }
        if (this.holding) { this.holdTick(this.holding, dt); tick += dt; if (this.holding && tick > 0.45) { tick = 0; sfx.play(SOUND[HOLD[this.holding].tool] ?? "pour"); this.splash(this.holding === "crush" ? "đá" : this.holding === "grind" || this.holding === "seal" ? "giọt" : "nóng", 0); } }
        if (d.water > 0 && d.beans > 0 && d.phin === "cup" && d.drip < 1) {
          d.drip = Math.min(1, d.drip + dt * this.ease() / DRIP);
          this.flowCoffee();
          this.drawCup();
        }
        if (!this.pouring && this.stream) this.endStream();
        this.kettleTick(dt);
        if (this.food) this.foodTick(dt);
        this.liveHint();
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
      img(CHARS + portraitFile(this.guest.look), "bs-face", g, this.guest.name);
      el("span", "bs-who", g, this.guest.name);
    } else img(itemSrc("tool_tray"), "bs-face bs-traypic", g, "Khay pha sẵn");
    this.bubble = el("div", "bs-bubble", top);
    img(itemSrc(this.recipe.icon), "", this.bubble);
    const unit = unitOf(this.recipe);   // Phase 43: bánh mì tính theo ổ; Phase 60: xôi tính theo hộp
    el("span", "", this.bubble, this.guest ? this.guest.say ?? `Cho mình một ${unit} ${this.recipe.name.toLowerCase()} nha!` : `${this.food || this.recipe.unit ? "Làm" : "Pha"} sẵn một ${unit} ${this.recipe.name.toLowerCase()} để lên khay`);
    const card = el("div", "bs-card", top);
    const pic = el("div", "brew-cup", card);
    img(itemSrc(this.recipe.icon), "", pic);
    this.fill = el("div", "brew-fill", pic);
    el("strong", "q-title", card, this.recipe.name);
    this.stepsEl = el("ol", "brew-steps", card);
    this.recipe.steps.forEach((st) => el("li", "", this.stepsEl, st.label));
    const x = button("", top, "Huỷ", () => this.close());
    x.classList.add("bs-cancel");
    x.dataset.panel = "cancel";
    // Bản 0.67: quên cách pha thì chạm "?" xem lại ba thao tác
    const help = button("", top, "?", () => this.toggleHowto(stage));
    help.classList.add("bs-help");
    help.dataset.panel = "howto";
    help.setAttribute("aria-label", "Cách pha");
    const auto = button("", top, "Làm bước này", () => this.hit());
    auto.dataset.panel = "hit";
    auto.hidden = true;   // chỉ cho test / trợ năng gọi qua mã
  }

  /**
   * Mặt quầy: hàng hũ và hộp phía trong; hàng máy (máy xay cà phê, ấm siêu tốc, máy xay đá, máy dập nắp);
   * giữa là chồng ly, giá phin, tay cầm + cây nén, máy pha đặt ngay trên thảm pha (ly, vạch đo), bình lắc;
   * phía ngoài là đá, muỗng, thùng đổ.
   */
  private buildDesk(stage: HTMLElement): void {
    this.desk = el("div", "brew-desk", stage);
    this.desk.style.setProperty("--wood", `url("${import.meta.env.BASE_URL}art/street2d/stall_wood.jpg")`);
    const back = el("div", "bs-row bs-back", this.desk);
    const uses = new Set(this.recipe.steps.flatMap((st) => [...st.acts, ...(st.alt ?? [])]).map((a) => a.tool));
    const slotTools = SLOT_TOOLS.filter((t) => uses.has(t));
    // Phase 60: món theo buổi thì bày đồ của món đó thay cho mấy hũ ít dùng
    this.uses = uses;
    const shelf: BrewTool[] = slotTools.length ? [...(["sugar", "condensed"] as BrewTool[]), ...slotTools] : ["sugar", "condensed", "milk", "tea", "kumquat", "peach"];
    for (const t of shelf) this.tool(back, t);
    // hàng máy
    const mach = el("div", "bs-row bs-mach", this.desk);
    const grinder = this.station(mach, "grinder", "Máy xay cà phê");
    this.holdBtn(grinder, "grind");
    const out = el("div", "bs-out", grinder);
    this.tool(out, "beans");
    el("span", "bs-count", out).dataset.count = "grounds";
    const kettle = el("div", "bs-station bs-kettle", mach);
    kettle.dataset.mach = "kettle";
    this.tool(kettle, "kettle");
    const temp = el("div", "bs-temp", kettle);
    el("i", "", temp);
    const boil = button("", kettle, "Đun", () => this.boil());
    boil.classList.add("bs-boil");
    boil.dataset.boil = "1";
    const crusher = this.station(mach, "crusher", "Máy xay đá");
    this.holdBtn(crusher, "crush");
    const out2 = el("div", "bs-out", crusher);
    this.tool(out2, "crushed");
    el("span", "bs-count", out2).dataset.count = "crushed";
    const sealer = this.station(mach, "sealer", "Máy dập nắp");
    const slot = el("div", "bd-spot bs-sealslot", sealer);
    slot.dataset.spot = "seal";
    this.holdBtn(sealer, "seal");
    // giữa: đồ nghề trái, máy pha + thảm pha, bình lắc phải
    const mid = el("div", "bs-row bs-mid", this.desk);
    const left = el("div", "bs-col", mid);
    this.tool(left, "cup");
    const rack = el("div", "bd-spot bd-rack", left);
    rack.dataset.spot = "rack";
    el("span", "bd-label", rack, "Giá phin");
    this.phinEl = this.tool(rack, "phin");
    const pfRest = el("div", "bd-spot bs-pfrest", left);
    pfRest.dataset.spot = "pfrest";
    this.pfEl = this.tool(pfRest, "pf");
    this.pfEl.dataset.spot = "pf";
    this.tool(left, "tamper");
    const center = el("div", "bs-center", mid);
    const esp = el("div", "bs-station bs-espresso", center);
    esp.dataset.mach = "espresso";
    img(itemSrc("tool_espresso"), "bs-machimg", esp, "Máy pha");
    el("span", "bd-name", esp, "Máy pha");
    const head = el("div", "bd-spot bs-head", esp);
    head.dataset.spot = "machine";
    const btns = el("div", "bs-btns", esp);
    this.holdBtn(btns, "shot");
    this.holdBtn(btns, "steam");
    el("i", "bs-shotstream", center);
    this.matEl = el("div", "bd-spot bd-mat", center);
    this.matEl.dataset.spot = "mat";
    this.cupEl = el("div", "bd-glass", this.matEl);
    this.cupEl.dataset.spot = "cup";
    this.cupEl.addEventListener("pointerdown", (e) => { if (this.desk$.cup && !this.desk$.inSealer && !(e.target as HTMLElement).closest(".bd-tool")) this.drag(e, "cup", this.cupEl); });
    this.gauge = el("div", "bs-gauge", this.matEl);
    const right = el("div", "bs-col", mid);
    this.shakerEl = this.tool(right, "shaker");
    this.shakerEl.dataset.spot = "shaker";
    el("div", "bs-mini", this.shakerEl);
    const front = el("div", "bs-row bs-front", this.desk);
    this.tool(front, "ice");
    this.tool(front, "spoon");
    const bin = el("div", "bd-spot bs-bin", front);
    bin.dataset.spot = "bin";
    el("span", "bd-label", bin, "Đổ đi làm lại");
    this.hintEl = el("p", "brew-hint", stage);
    this.verdict = el("p", "brew-verdict", stage, "");
    // Bản 0.67: đồ món này không dùng thì làm mờ (vẫn kéo được)
    const need = this.uses;
    if (need) for (const t of this.desk.querySelectorAll<HTMLElement>(".bd-tool[data-tool]")) {
      const id = t.dataset.tool as BrewTool;
      const used = need.has(id) || (id === "beans" && (need.has("grinder") || need.has("beans"))) || (id === "crushed" && need.has("crusher"));
      t.classList.toggle("bd-unused", !used);
    }
    // 0.101.61: món cà phê có hai cách (phin / máy pha) → mặc định chỉ bày phin, nút nhỏ để đổi sang máy pha
    this.espMode = !!need && !need.has("phin") && need.has("pf");
    if (need && need.has("phin") && need.has("pf")) {
      const m = el("button", "bd-mode", this.desk);
      m.type = "button";
      m.addEventListener("click", () => {
        if (this.modeLocked()) { sfx.play("error"); return; }
        this.espMode = !this.espMode; sfx.play("tap"); this.tidy(); this.render();
      });
    }
    this.tidy();
    this.drawCup();
    this.drawMachines();
  }

  private espMode = false;
  /** Đã làm dở bằng phin hoặc máy pha thì không đổi cách được nữa. */
  private modeLocked(): boolean {
    return this.done.some((x) => x.tool === "phin" || x.tool === "kettle" || x.tool === "pf" || x.tool === "tamper" || x.tool === "espresso" || x.to === "phin" || x.to === "pf");
  }
  /** Ẩn máy / chỗ để không dùng trong món này, bày đúng cách pha đang chọn (phin hoặc máy pha). */
  private tidy(): void {
    const need = this.uses;
    if (!need || !this.desk) return;
    const esp = this.espMode || this.byMachine;
    const u = (...t: BrewTool[]) => t.some((x) => need.has(x));
    const gone = (sel: string, used: boolean) => this.desk.querySelectorAll(sel).forEach((n) => n.classList.toggle("bd-gone", !used));
    gone('.bs-station[data-mach="grinder"]', u("grinder", "beans"));
    gone('.bs-station[data-mach="crusher"]', u("crusher", "crushed"));
    gone('.bs-station[data-mach="sealer"]', u("sealer"));
    gone('.bs-station[data-mach="espresso"]', u("steam") || (esp && u("espresso", "pf", "tamper")));
    gone(".bd-rack", u("phin") && !esp);
    gone(".bs-pfrest", esp && u("pf", "tamper", "espresso"));
    for (const t of ["pf", "tamper", "espresso"] as BrewTool[]) gone(`.bd-tool[data-tool="${t}"]`, esp && need.has(t));
    gone('.bs-station[data-mach="kettle"]', u("kettle") && !esp);
    const m = this.desk.querySelector<HTMLElement>(".bd-mode");
    if (m) {
      m.textContent = esp ? "Đổi sang phin" : "Đổi sang máy pha";
      m.classList.toggle("bd-lock", this.modeLocked());
    }
  }

  // ---------------------------------------------------------------- Phase 43: bánh mì

  /**
   * Quầy làm bánh mì: hũ pa-tê, chả lụa, đồ chua, trứng, tương ớt phía trong; lò nướng và bếp chảo ở hàng máy;
   * rổ bánh, dao bên trái, thớt ở giữa (bánh đang làm và vạch đo), giấy gói bên phải; thùng bỏ phía ngoài.
   */
  private buildFoodDesk(stage: HTMLElement): void {
    this.desk = el("div", "brew-desk bm-desk", stage);
    this.desk.style.setProperty("--wood", `url("${import.meta.env.BASE_URL}art/street2d/stall_wood.jpg")`);
    const back = el("div", "bs-row bs-back", this.desk);
    for (const t of ["pate", "cha", "dochua", "egg", "sauce"] as BrewTool[]) this.tool(back, t);
    const mach = el("div", "bs-row bs-mach", this.desk);
    const oven = el("div", "bs-station bm-oven", mach);
    oven.dataset.mach = "oven";
    img(itemSrc("tool_oven"), "bs-machimg", oven, "Lò nướng");
    el("span", "bd-name", oven, "Lò nướng");
    const slot = el("div", "bd-spot bm-ovenslot", oven);
    slot.dataset.spot = "oven";
    const tb = el("div", "bs-temp bm-bar", oven); tb.dataset.bar = "toast"; el("i", "", tb);
    const stove = el("div", "bs-station bm-stove", mach);
    stove.dataset.mach = "stove";
    this.panEl = this.tool(stove, "pan");
    this.panEl.dataset.spot = "pan";
    el("span", "bm-pegg", this.panEl);
    const cb = el("div", "bs-temp bm-bar", stove); cb.dataset.bar = "cook"; el("i", "", cb);
    const mid = el("div", "bs-row bs-mid", this.desk);
    const left = el("div", "bs-col", mid);
    this.tool(left, "bread");
    this.tool(left, "knife");
    const center = el("div", "bs-center", mid);
    this.boardEl = el("div", "bd-spot bm-board", center);
    this.boardEl.dataset.spot = "board";
    el("span", "bd-label", this.boardEl, "Thớt");
    // ổ bánh đang làm: kéo được (từ lò ra thớt, từ thớt đưa khách / bỏ thùng)
    this.breadEl = el("div", "bd-tool bm-loaf", this.boardEl);
    this.breadEl.dataset.tool = "bread";
    img(SYNC + "bm_loaf0.png", "bm-loafimg", this.breadEl, "Ổ bánh");   // 0.101.95: ổ bánh chibi (nguyên → xẻ)
    this.breadEl.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (this.desk$.bread !== "none") this.drag(e, "bread", this.breadEl); });
    this.gauge = el("div", "bs-gauge", this.boardEl);
    this.matEl = this.boardEl;
    this.cupEl = this.breadEl;
    const right = el("div", "bs-col", mid);
    this.tool(right, "paper");
    const front = el("div", "bs-row bs-front", this.desk);
    const bin = el("div", "bd-spot bs-bin", front);
    bin.dataset.spot = "bin";
    el("span", "bd-label", bin, "Bỏ đi làm lại");
    this.hintEl = el("p", "brew-hint", stage);
    this.verdict = el("p", "brew-verdict", stage, "");
    this.drawFood();
  }

  private foodCan(t: BrewTool, sp: BrewSpot): string | null {
    const d = this.desk$;
    if (sp === "bin") return d.bread === "none" && d.egg === "none" ? "Chưa có gì để bỏ." : null;
    if (sp === "tray") return t !== "bread" ? (this.guest ? "Khách chỉ nhận bánh đã làm xong." : "Khay chỉ để bánh đã làm xong.") : d.bread !== "board" ? "Bánh chưa ra thớt." : !d.sliced ? "Bánh chưa xẻ, chưa có nhân." : null;
    if (sp === "oven") return t !== "bread" ? "Lò chỉ để nướng bánh." : d.bread !== "none" ? "Đang làm một ổ rồi, làm xong ổ này đã." : null;
    if (sp === "pan") return t !== "egg" ? "Chảo để chiên trứng." : d.egg !== "none" ? "Chảo đang có trứng rồi." : null;
    if (sp === "board") {
      if (t === "bread") return d.bread === "oven" ? null : d.bread === "board" ? "Bánh đang ở trên thớt rồi." : "Nướng bánh trong lò trước đã.";
      if (t === "egg") return "Đập trứng vào chảo nhé.";
      if (d.bread !== "board") return "Chưa có bánh trên thớt.";
      if (d.wrapped) return "Bánh đã gói rồi.";
      if (t === "knife") return d.sliced ? "Bánh đã xẻ rồi." : null;
      if (!d.sliced) return "Xẻ bánh trước đã.";
      if (t === "pan") return d.egg !== "pan" ? "Chảo chưa có trứng." : null;
      if (t === "pate" || t === "cha" || t === "dochua" || t === "sauce" || t === "paper") return null;
    }
    return "Không làm được.";
  }

  private foodApply(t: BrewTool, sp: BrewSpot): void {
    const d = this.desk$;
    if (t === "bread" && sp === "oven") { d.bread = "oven"; d.toast = 0; }
    else if (t === "bread" && sp === "board") { d.bread = "board"; d.toastAt = d.toast; }
    else if (t === "knife") d.sliced = true;
    else if (t === "pate") d.pate++;
    else if (t === "cha") d.cha++;
    else if (t === "dochua") d.dochua++;
    else if (t === "egg") { d.egg = "pan"; d.cook = 0; }
    else if (t === "pan") { d.egg = "bread"; d.cookAt = d.cook; }
    else if (t === "paper") d.wrapped = true;
  }

  /** Bánh trong lò giòn dần, trứng trong chảo chín dần. */
  private foodTick(dt: number): void {
    const d = this.desk$;
    let dirty = false;
    if (d.bread === "oven") { d.toast += (dt * this.ease()) / TOAST; dirty = true; }
    if (d.egg === "pan") { d.cook += (dt * this.ease()) / COOK; dirty = true; }
    if (dirty) { this.drawFood(); this.renderGauge(); }
  }

  /** Vẽ ổ bánh (trong lò hoặc trên thớt): độ vàng, đường xẻ, nhân, trứng, tương ớt, giấy gói; trứng trong chảo; thanh nhiệt. */
  private drawFood(): void {
    const d = this.desk$, b = this.breadEl;
    if (!b) return;
    const home = d.bread === "oven" ? this.desk.querySelector<HTMLElement>('[data-spot="oven"]') : this.boardEl;
    if (home && b.parentElement !== home) home.insertBefore(b, home.firstChild);
    b.hidden = d.bread === "none";
    b.classList.toggle("in-oven", d.bread === "oven");
    const tl = d.bread === "oven" ? d.toast : d.toastAt < 0 ? 0 : d.toastAt;
    b.style.setProperty("--toast", Math.min(1.6, tl).toFixed(2));
    b.classList.toggle("burnt", tl > TOAST_OK[1]);
    const li = b.querySelector<HTMLImageElement>(".bm-loafimg");
    if (li) { const filled = d.bread === "board" && d.sliced && (d.pate > 0 || d.cha > 0 || d.dochua > 0 || d.sauce > 0.02);
      const want = SYNC + (filled ? "bm_loaf2.png" : d.sliced && d.bread === "board" ? "bm_loaf1.png" : "bm_loaf0.png"); if (!li.src.endsWith(want.slice(want.lastIndexOf("/")))) li.src = want; }
    b.classList.toggle("is-split", !!d.sliced && d.bread === "board");
    b.classList.toggle("is-filled", d.bread === "board" && !!d.sliced && (d.pate > 0 || d.cha > 0 || d.dochua > 0 || d.sauce > 0.02));
    b.querySelectorAll(".bm-fill").forEach((n) => n.remove());
    const fill = (cls: string, src?: string) => { const f = el("span", "bm-fill " + cls, b); if (src) img(itemSrc(src), "", f); return f; };
    if (d.sliced) fill("bm-slit");
    if (d.pate) fill("bm-pate").style.opacity = String(Math.min(1, 0.45 + d.pate * 0.3));
    for (let i = 0; i < Math.min(5, d.cha); i++) fill("bm-cha").style.left = 22 + i * 13 + "%";
    if (d.egg === "bread") fill("bm-egg", "tool_fried");
    for (let i = 0; i < Math.min(3, d.dochua); i++) fill("bm-dochua").style.left = 24 + i * 20 + "%";
    if (d.sauce > 0.02) fill("bm-sauce").style.opacity = String(Math.min(1, d.sauce * 3));
    if (d.wrapped) fill("bm-wrap", "tool_paper");
    // trứng trong chảo, thanh nhiệt
    const pe = this.panEl?.querySelector<HTMLElement>(".bm-pegg");
    if (pe) { pe.hidden = d.egg !== "pan"; pe.style.setProperty("--cook", Math.min(1.6, d.cook).toFixed(2)); pe.classList.toggle("burnt", d.cook > COOK_OK[1]); }
    const bar = (k: string, v: number, on: boolean) => { const n = this.desk.querySelector<HTMLElement>(`[data-bar="${k}"]`); if (!n) return; n.classList.toggle("on", on); n.querySelector<HTMLElement>("i")!.style.width = Math.min(100, (v / 1.5) * 100) + "%"; };
    bar("toast", d.bread === "oven" ? d.toast : 0, d.bread === "oven");
    bar("cook", d.egg === "pan" ? d.cook : 0, d.egg === "pan");
    this.desk.querySelector('[data-mach="oven"]')?.classList.toggle("run-oven", d.bread === "oven");
    this.desk.querySelector('[data-mach="stove"]')?.classList.toggle("run-pan", d.egg === "pan");
  }

  /** Một máy trên hàng máy: hình máy và tên. */
  private station(parent: HTMLElement, t: BrewTool, name: string): HTMLElement {
    const s = el("div", "bs-station", parent);
    s.dataset.mach = t;
    img(itemSrc(TOOLS[t].icon), "bs-machimg", s, name);
    el("span", "bd-name", s, name);
    return s;
  }

  /** Nút máy: giữ tay thì máy chạy, buông ra thì dừng. */
  private holdBtn(parent: HTMLElement, kind: HoldKind): HTMLElement {
    const b = el("button", "bs-hold", parent, HOLD[kind].label) as HTMLButtonElement;
    b.type = "button";
    b.dataset.hold = kind;
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!this.resolve || this.pouring) return;
      const why = this.holdCan(kind);
      if (why) { sfx.play("error"); this.say(why); return; }
      this.holding = kind;
      b.classList.add("on");
      this.verdict.textContent = "";
      const up = () => { window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); b.classList.remove("on"); this.stopHold(); };
      window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
    return b;
  }

  private tool(parent: HTMLElement, t: BrewTool): HTMLElement {
    const def = TOOLS[t], b = el("div", "bd-tool", parent);
    b.dataset.tool = t;
    img(itemSrc(def.icon), "", b, def.name);
    el("span", "bd-name", b, def.name);
    b.addEventListener("pointerdown", (e) => this.drag(e, t, b));
    return b;
  }

  /**
   * Kéo một món. Đồ rót: dừng trên chỗ rót thì nghiêng và rót, rời ra hoặc buông tay thì ngừng.
   * Muỗng trên ly: xoay tròn để khuấy. Bình lắc: kéo lên xuống để lắc, đưa tới ly để rót ra. Thứ khác: thả vào chỗ.
   */
  private drag(e: PointerEvent, t: BrewTool, src: HTMLElement): void {
    if (!this.resolve || this.pouring || this.holding) return;
    e.preventDefault();
    const x0 = e.clientX, y0 = e.clientY, t0 = performance.now();
    const ghost = el("div", "bd-ghost");
    ghost.appendChild(this.picOf(src)!);
    document.body.appendChild(ghost);
    let moved = false;
    const place = (x: number, y: number) => { ghost.style.left = x + "px"; ghost.style.top = y + "px"; };
    place(x0, y0);
    ghost.hidden = true;
    const spotAt = (x: number, y: number) => document.elementsFromPoint(x, y).map((n) => (n as HTMLElement).closest<HTMLElement>("[data-spot]")).find((n) => n && n !== src && !src.contains(n))?.dataset.spot as BrewSpot | undefined;
    // khuấy: góc quanh tâm ly; lắc: đổi chiều lên xuống
    let ang: number | null = null, turn = 0, lastY = y0, dir = 0, run = 0, flips = 0;
    let sx0 = Infinity, sx1 = -Infinity, swiped = false, lastX = x0, hdir = 0, hrun = 0, hflips = 0, spread = 0;
    let poured = false, warned: BrewSpot | undefined, hoverSp: BrewSpot | undefined, hoverAt = 0;
    const stop = () => { if (this.pouring) { this.pouring.ghost.classList.remove("pouring"); this.pouring = null; this.endStream(); this.render(); } };
    // 0.101.60: giữ tay yên tại món đang sáng thì đồ tự tới chỗ làm: ấm / sữa / trà tự nghiêng rót tới khi buông, muỗng tự khuấy, bình lắc tự lắc
    let auto = false, autoTimer = 0;
    const autoT = window.setTimeout(() => {
      if (moved || auto || !this.resolve || this.pouring || this.holding) return;
      const nx = this.next();
      if (!nx || nx.tool !== t) return;
      const sp: BrewSpot = nx.to === ("mat" as BrewSpot) ? "cup" : nx.to;
      const to = this.spotEl(sp);
      if (!to && sp !== ("shake" as BrewSpot)) return;
      if (POUR[t] && !(t === "shaker" && sp !== "cup")) {
        const why = this.can(t, sp);
        if (why) { sfx.play("error"); this.say(why); return; }
        auto = true; moved = true; ghost.hidden = false; src.classList.add("lifted");
        this.beginPour(t, sp, ghost);
      } else if (t === "spoon" && sp === "cup" && this.can(t, sp) === null) {
        auto = true; moved = true; ghost.hidden = false; src.classList.add("lifted");
        const r = to!.getBoundingClientRect(); place(r.left + r.width / 2 + 10, r.top + r.height * 0.45);
        let k = 0;
        autoTimer = window.setInterval(() => { k++; ghost.style.setProperty("--rot", ((k * 90) % 360) + "deg"); if (this.can("spoon", "cup") === null) this.use("spoon", "cup"); }, 420);
      } else if (t === "shaker" && sp === ("shake" as BrewSpot) && this.can(t, sp) === null) {
        auto = true; moved = true; ghost.hidden = false; src.classList.add("lifted"); ghost.classList.add("shaking");
        const r = this.shakerEl.getBoundingClientRect(); place(r.left + r.width / 2, r.top + r.height / 2);
        autoTimer = window.setInterval(() => { if (this.can("shaker", "shake") === null) this.use("shaker", "shake"); }, 380);
      }
    }, 240);
    const move = (ev: PointerEvent) => {
      if (auto) return;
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
        if (ok && !this.pouring) { poured = true; this.beginPour(t, sp!, ghost); }
        else if (!ok && this.pouring) stop();
        if (this.pouring && sp && this.pouring.sp !== sp) stop();
        if (this.pouring) this.alignPour();
        return;
      }
      // khuấy
      if (t === "spoon" && sp === "cup" && this.desk$.cup && total(this.desk$.vol) > 0 && !this.desk$.sealed) {
        const r = this.cupEl.getBoundingClientRect(), a = Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2));
        if (ang !== null) { let da = a - ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; turn += da; }
        ang = a;
        ghost.style.setProperty("--rot", (a * 57.3).toFixed(0) + "deg");
        if (Math.abs(turn) >= 2 * Math.PI) { turn = 0; this.use("spoon", "cup"); }
        return;
      }
      if (t === "spoon") { ang = null; turn = 0; }
      // Phase 43: kéo dao dọc ổ bánh để xẻ; kéo hũ pa-tê qua lại trên bánh để quệt
      if ((t === "knife" || t === "pate") && sp === "board" && this.food) {
        if (t === "knife") {
          sx0 = Math.min(sx0, ev.clientX); sx1 = Math.max(sx1, ev.clientX);
          const w = this.boardEl.getBoundingClientRect().width;
          if (!swiped && sx1 - sx0 > w * 0.45 && this.can("knife", "board") === null) { swiped = true; this.use("knife", "board"); }
        } else {
          const dx = ev.clientX - lastX; lastX = ev.clientX;
          const dd = Math.sign(dx);
          if (dd && dd !== hdir) { if (hrun > 24) hflips++; hdir = dd; hrun = 0; }
          hrun += Math.abs(dx);
          if (hflips >= 2 && this.can("pate", "board") === null) { hflips = 0; spread++; this.use("pate", "board"); }
        }
      }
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
      window.clearTimeout(autoT); window.clearInterval(autoTimer);
      stop();
      ghost.remove(); src.classList.remove("lifted");
      this.desk.querySelectorAll(".bd-over").forEach((n) => n.classList.remove("bd-over"));
      if (auto) return;
      if (!moved && (performance.now() - t0 < 600 || (src !== this.cupEl && this.next()?.tool === t) || (src === this.cupEl && this.next()?.tool === "sealer"))) { this.tapTool(t); return; }   // chạm lâu một chút trên món đang sáng cũng tính là chạm
      if (POUR[t] && !poured) { let sp = spotAt(ev.clientX, ev.clientY); if (sp === "mat") sp = "cup"; const why = sp && sp !== "tray" ? this.can(t, sp) : null; if (why && !(t === "shaker" && this.desk$.shakes)) { sfx.play("error"); this.say(why); } }
      if (POUR[t] || t === "spoon" || (t === "shaker")) return;   // rót / khuấy / lắc đã làm trong lúc kéo
      let sp = spotAt(ev.clientX, ev.clientY);
      if (t === "cup" && (sp === "cup" || sp === "mat") && src !== this.cupEl) sp = "mat";
      if (t === "cup" && src === this.cupEl && (sp === "cup" || sp === "mat")) return;   // thả lại chỗ cũ
      if (t === "pf" && sp === "pf") return;
      if (swiped || spread) return;   // đã xẻ / quệt trong lúc kéo
      if (t === "bread" && src === this.breadEl && (sp === this.desk$.bread || (sp === "board" && this.desk$.bread === "board"))) return;   // thả lại chỗ cũ
      if (t === "pan" && sp === "pan") return;
      if (sp === "mat" && t !== "cup") sp = "cup";
      if (sp) this.use(t, sp); else this.say("Thả vào đúng chỗ nhé: ly, phin, tay cầm, máy, khách hoặc thùng đổ.");
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  }

  /** Bắt đầu rót: đồ rót nghiêng tới chỗ nhận, dòng nước chảy (dùng cho kéo thả và cho giữ tay tại chỗ sáng). */
  private beginPour(t: BrewTool, sp: BrewSpot, ghost: HTMLElement): void {
    this.pouring = { t, sp, ghost };
    ghost.classList.add("pouring");
    ghost.style.setProperty("--pc", t === "shaker" ? mixColor(this.desk$.shakerVol) : COLOR[t === "kettle" ? "tea" : t] ?? "#fff");
    if (t === "kettle") ghost.style.setProperty("--pc", "#d8ecf5");
    this.bump(t, sp, 0, 0);
    this.startStream(ghost);
  }

  /** Chỗ nhận (phần tử trên bàn) của một chỗ. */
  private spotEl(sp: BrewSpot): HTMLElement | null {
    return this.pourTarget(sp === ("mat" as BrewSpot) ? "cup" : sp);
  }

  /** 0.101.60: đồ vật bay từ chỗ để tới chỗ làm (chỉ là hình ảnh; thao tác đã được tính ngay). */
  private fly(src: HTMLElement | null, sp: BrewSpot): void {
    if (!this.fxOn() || !src) return;
    const im = this.picOf(src), to = this.spotEl(sp);
    if (!im || !to || typeof im.animate !== "function") return;
    const a = src.getBoundingClientRect(), b = to.getBoundingClientRect();
    const g = el("div", "bd-fly");
    g.appendChild(im);
    g.style.left = a.left + a.width / 2 + "px"; g.style.top = a.top + a.height / 2 + "px";
    document.body.appendChild(g);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * 0.3 - (a.top + a.height / 2);
    const an = g.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 50}px)) scale(1.18)`, opacity: 1, offset: 0.5 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.7)`, opacity: 0.2 }], { duration: 380, easing: "cubic-bezier(.3,.7,.4,1)" });
    an.onfinish = () => { g.remove(); this.burst(to, sp === "cup" || sp === "phin" || sp === "shaker" ? "✨" : "•"); };
    window.setTimeout(() => g.remove(), 900);
  }

  /** Vài hạt sáng bắn ra quanh một chỗ khi đồ tới nơi. */
  private burst(to: HTMLElement, mark: string): void {
    if (!this.fxOn()) return;
    const r = to.getBoundingClientRect();
    for (let i = 0; i < 5; i++) {
      const e = el("i", "bd-burst", document.body, mark);
      e.style.left = r.left + r.width / 2 + "px"; e.style.top = r.top + r.height * 0.35 + "px";
      const ang = (i / 5) * Math.PI * 2 - 1.3;
      e.style.setProperty("--bx", Math.cos(ang) * 46 + "px"); e.style.setProperty("--by", Math.sin(ang) * 40 - 12 + "px");
      e.addEventListener("animationend", () => e.remove());
      window.setTimeout(() => e.remove(), 1000);
    }
  }

  /** Chạm (không kéo): món đếm được thì cho vào chỗ hợp lý; đồ rót, muỗng, bình lắc thì chỉ cách làm. */
  tapTool(t: BrewTool): void {
    if (POUR[t]) { this.say(t === "shaker" ? "Giữ bình lắc kéo lên xuống để lắc; kéo tới ly rồi giữ tay để rót ra." : `Kéo ${TOOLS[t].name.toLowerCase()} tới ${t === "kettle" ? "phin" : "ly hoặc bình lắc"} rồi giữ tay để rót.`); return; }
    if (t === "spoon") { this.say("Kéo muỗng vào ly rồi xoay tròn để khuấy."); return; }
    if (t === "knife" && this.food) { this.say("Kéo dao dọc theo ổ bánh trên thớt để xẻ."); return; }
    const nx = this.next();
    // món đang sáng là máy dập nắp mà ly chưa trong máy → chạm ly để đưa vào máy
    if (t === "cup" && nx?.tool === "sealer" && !this.desk$.inSealer && this.can("cup", "seal" as BrewSpot) === null) { const ok = this.use("cup", "seal" as BrewSpot); if (ok) this.fly(this.cupEl.querySelector("canvas") ? this.cupEl : null, "seal" as BrewSpot); return; }
    const spot = nx && nx.tool === t ? nx.to : TOOLS[t].tap.find((sp) => this.can(t, sp) === null);
    if (spot) { const src = this.desk.querySelector<HTMLElement>(`.bd-tool[data-tool="${t}"]`); const ok = this.use(t, spot); if (ok) this.fly(src, spot); }
    else this.say(this.can(t, TOOLS[t].tap[0] ?? "cup") ?? "Chưa dùng được cái này.");
  }

  /** Làm được không? Trả về lý do nếu không. */
  private can(t: BrewTool, sp: BrewSpot): string | null {
    if (this.food) return this.foodCan(t, sp);
    const d = this.desk$;
    if (d.inSealer && (sp === "cup" || sp === "phin" || sp === "tray" || sp === "bin")) return "Ly đang trong máy dập nắp.";
    if (t === "beans" && (sp === "phin" || sp === "pf") && d.grounds < 0.9) return "Chưa có bột, giữ nút máy xay để xay cà phê đã.";
    if (t === "crushed" && d.crushed < 0.9) return "Chưa có đá bào, giữ nút máy xay đá đã.";
    if (sp === "mat") return t !== "cup" ? "Thảm pha chỉ để ly." : d.cup ? "Trên thảm đã có ly rồi." : null;
    if (sp === "rack") return t !== "phin" ? "Giá chỉ để phin." : d.phin !== "cup" ? "Phin đang ở trên giá." : null;
    if (sp === "shake") return t !== "shaker" ? "Giữ bình lắc để lắc." : d.shakerIn.length ? null : "Bình lắc còn trống.";
    if (sp === "bin") return t !== "cup" || !d.cup ? "Kéo ly vào đây để đổ đi làm lại." : null;
    if (sp === "tray") return t !== "cup" ? (this.guest ? "Khách chỉ nhận ly đã pha xong." : "Khay chỉ để ly đã pha xong.") : !d.cup ? "Chưa có ly trên thảm." : d.phin === "cup" ? "Nhấc phin ra trước đã." : !total(d.vol) ? "Ly còn trống." : null;
    if (sp === "seal") return t !== "cup" ? "Chỉ đưa ly vào máy dập nắp." : !d.cup ? "Chưa có ly trên thảm." : d.phin === "cup" ? "Nhấc phin ra trước đã." : !total(d.vol) ? "Ly còn trống." : d.sealed ? "Ly đã dập nắp rồi." : null;
    if (sp === "pf") {
      if (t !== "beans" && t !== "tamper") return "Cái này không cho vào tay cầm.";
      if (d.pf !== "rest") return "Tháo tay cầm ra khỏi máy trước đã.";
      if (d.tamped) return "Bột đã nén rồi.";
      return t === "tamper" && !d.pfBeans ? "Tay cầm chưa có bột." : null;
    }
    if (sp === "machine") return t !== "pf" ? "Chỉ gắn tay cầm vào máy." : d.pf === "machine" ? "Tay cầm đã gắn rồi." : !d.pfBeans ? "Tay cầm chưa có bột." : null;
    if (sp === "pfrest") return t !== "pf" ? "Chỗ này để tay cầm." : d.pf === "rest" ? "Tay cầm đang ở đây rồi." : null;
    if (sp === "phin") return d.phin !== "cup" || !d.cup ? "Đặt phin lên ly trước đã." : t === "beans" ? (d.water ? "Phin đã rót nước rồi." : null) : t === "kettle" ? (d.beans ? null : "Phin chưa có cà phê.") : "Cái này không cho vào phin.";
    if (sp === "cup") {
      if (!d.cup) return "Lấy ly đặt lên thảm trước đã.";
      if (t === "phin") return d.phin === "cup" ? "Phin đang ở trên ly rồi." : d.vol.coffee ? "Ly đã có cà phê rồi." : d.sealed ? "Ly đã dập nắp rồi." : null;
      if (t === "cup" || t === "beans" || t === "kettle") return t === "cup" ? "Đã có ly trên thảm." : "Cái này phải cho vào phin hoặc tay cầm.";
      if (t === "pf" || t === "tamper") return "Cái này không cho vào ly.";
      if (d.sealed) return "Ly đã dập nắp rồi.";
      if (d.phin === "cup") return "Phin đang trên ly, nhấc phin ra trước.";
      if (t === "shaker") return d.shakerIn.length ? null : "Bình lắc còn trống.";
      return null;
    }
    if (sp === "shaker") return ["cup", "phin", "beans", "kettle", "shaker", "spoon", "peach", "pf", "tamper", "xoi", "topping", "yogurt", "redbean"].includes(t) ? "Cái này không cho vào bình lắc." : null;
    return "Không làm được.";
  }

  /** Máy chạy được không (giữ nút)? */
  private holdCan(kind: HoldKind): string | null {
    const d = this.desk$;
    if (kind === "grind" || kind === "crush") return null;
    if (kind === "seal") return d.inSealer ? null : "Kéo ly vào máy dập nắp trước đã.";
    if (!d.cup || d.inSealer) return "Đặt ly lên thảm dưới máy pha trước đã.";
    if (d.sealed) return "Ly đã dập nắp rồi.";
    if (d.phin === "cup") return "Phin đang trên ly, nhấc phin ra trước.";
    if (kind === "shot") return d.pf !== "machine" ? "Gắn tay cầm có bột vào máy trước đã." : null;
    return (d.vol.milk ?? 0) > 0 ? null : "Ly chưa có sữa để đánh nóng.";
  }

  /** Ghi một thao tác vào danh sách đã làm (gộp với thao tác liền trước nếu cùng loại). */
  private bump(t: BrewTool, sp: BrewSpot, n: number, amt: number): void {
    const hand = t === "phin" || (t === "beans" && sp === "phin") ? "phin" : t === "kettle" ? "kettle" : t === "spoon" ? "stir" : t === "ice" || t === "crushed" ? "ice" : t === "sealer" || (t === "cup" && sp === "seal") ? "lid" : null;
    if (hand) this.handCue(hand);
    const last = this.done[this.done.length - 1];
    if (last && last.tool === t && last.to === sp) { last.n += n; last.amt += amt; }
    else this.done.push({ tool: t, to: sp, n: Math.max(n, POUR[t] && sp !== "shake" ? 1 : n), amt });
  }

  /** Rót trong dt giây (giữ tay). Cũng dùng cho test: pourFor(t, sp, giây). */
  /** Chỗ nhận nước: ly, phin (đang trên ly), bình lắc, thớt. */
  private pourTarget(sp: BrewSpot): HTMLElement | null {
    if (sp === "cup") return this.cupEl;
    if (sp === "phin") return this.phinEl;
    if (sp === "shaker") return this.shakerEl;
    return this.desk.querySelector<HTMLElement>(`[data-spot="${sp}"]`) ?? (sp === ("board" as BrewSpot) ? this.boardEl : null);
  }

  /** Vị trí rót: miệng ấm ngay trên tâm miệng ly, dòng nước thẳng xuống mặt nước (mực lên dần theo lượng đã rót). */
  private pourPose(): { u: number; mx: number; sy: number; surf: number; cx: number; cy: number } | null {
    const po = this.pouring;
    if (!po) return null;
    const tEl = this.pourTarget(po.sp);
    if (!tEl) return null;
    const u = po.ghost.getBoundingClientRect().width / 190 || 1;
    const r = tEl.getBoundingClientRect(), d = this.desk$;
    const mx = r.left + r.width / 2;
    let rim = r.top + r.height * 0.18, surf = rim + r.height * 0.12;
    if (po.sp === "cup") { surf = r.top + (cupSurfaceY(cupLevel(total(d.vol) * this.cupK(), d.ice, d.crushedIn)) / 256) * r.height; }   // chạm đúng mặt nước trong ly
    else if (po.sp === "phin") { rim = r.top + r.height * 0.04; surf = r.top + r.height * 0.22; }
    else if (po.sp === "shaker") { rim = r.top + r.height * 0.1; surf = r.top + r.height * 0.45; }
    const sy = Math.max(24, rim - 130 * u);
    return { u, mx, sy, surf, cx: mx + 65 * u, cy: sy + 38 * u };
  }

  private startStream(ghost: HTMLElement): void {
    this.endStream();
    const st = el("div", "bd-stream");
    el("i", "bd-sflow", st);
    el("b", "bd-splash", st);
    st.style.setProperty("--pc", ghost.style.getPropertyValue("--pc") || "#fff");
    document.body.appendChild(st);
    this.stream = st;
    if (this.pouring?.sp === "cup") this.cupEl.classList.add("filling");
    this.alignPour();
  }
  private endStream(): void {
    this.stream?.remove(); this.stream = null;
    this.cupEl?.classList.remove("filling");
  }
  /** Đưa đồ rót tới đúng chỗ và kéo dòng nước từ miệng ấm xuống mặt nước. */
  private alignPour(): void {
    const po = this.pouring, pose = this.pourPose();
    if (!po || !pose) return;
    po.ghost.style.left = pose.cx + "px"; po.ghost.style.top = pose.cy + "px";
    const st = this.stream;
    if (!st) return;
    const w = (po.t === "kettle" ? 14 : po.t === "shaker" ? 20 : 18) * pose.u;
    st.style.left = pose.mx - w / 2 + "px"; st.style.top = pose.sy + "px";
    st.style.width = w + "px"; st.style.height = Math.max(0, pose.surf - pose.sy) + "px";
  }

  private pourTick(t: BrewTool, sp: BrewSpot, dt: number): void {
    const d = this.desk$;
    let a = (POUR[t] ?? 0.3) * dt * this.speed();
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
      if (this.kettle.t < HOT && !d.spill.includes("nước chưa sôi")) { d.spill.push("nước chưa sôi"); this.say("Nước chưa sôi, cà phê sẽ nhạt!"); }
    } else if (sp === "board") {
      d.sauce += a;   // Phase 43: rưới tương ớt lên bánh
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

  /** Máy chạy trong dt giây (đang giữ nút). */
  private holdTick(kind: HoldKind, dt: number): void {
    const why = this.holdCan(kind);
    if (why) { this.say(why); this.stopHold(); return; }
    const d = this.desk$, h = HOLD[kind], a = h.rate * dt * this.speed();
    if (kind === "grind") d.grounds += a;
    else if (kind === "crush") d.crushed += a;
    else if (kind === "shot") {
      d.vol.coffee = (d.vol.coffee ?? 0) + a;
      if (!d.cupIn.includes("coffee")) d.cupIn.push("coffee");
      d.mixed = false;
      if (!d.tamped && !d.spill.includes("bột chưa nén")) { d.spill.push("bột chưa nén"); this.say("Bột chưa nén, cà phê chảy loãng!"); }
      if (total(d.vol) > 1.0 && !d.spill.includes("tràn ly")) { d.spill.push("tràn ly"); this.say("Tràn ly rồi!"); }
    } else if (kind === "steam") {
      d.heat += a;
      if (d.heat > 1.5 && !d.spill.includes("sữa nóng quá")) { d.spill.push("sữa nóng quá"); this.say("Sữa nóng quá, bị khê rồi!"); }
    } else if (kind === "seal") {
      d.sealT += a;
      if (d.sealT >= 1) {
        d.sealed = true; d.inSealer = false;
        this.bump("sealer", "seal", 1, 0);
        sfx.play("seal");
        this.splash("giọt", 2);   // dập xong: sao bắn quanh ly
        this.stopHold();
        this.drawCup();
        return;
      }
    }
    if (kind !== "seal") this.bump(h.tool, h.to, 0, a);
    this.drawCup();
    this.drawMachines();
    this.renderGauge();
  }

  private stopHold(): void {
    if (!this.holding) return;
    this.holding = null;
    this.desk?.querySelectorAll(".bs-hold.on").forEach((n) => n.classList.remove("on"));
    this.drawMachines();
    this.render();
  }

  /** Test / trợ năng: giữ nút máy `kind` trong `sec` giây. */
  holdFor(kind: HoldKind, sec: number): boolean {
    if (!this.resolve) return false;
    const why = this.holdCan(kind);
    if (why) { this.say(why); return false; }
    this.holding = kind;
    for (let s = sec; s > 0 && this.holding; s -= 0.05) this.holdTick(kind, Math.min(0.05, s));
    this.stopHold();
    return true;
  }

  /** Bấm nút Đun của ấm siêu tốc. */
  boil(): void {
    if (!this.resolve) return;
    const k = this.kettle;
    if (k.t >= 0.99) { this.say("Nước đã sôi rồi."); return; }
    k.boiling = !k.boiling;
    sfx.play("tap");
    this.drawMachines();
    this.render();
  }
  private kettleTick(dt: number): void {
    const k = this.kettle, was = k.t >= HOT;
    if (k.boiling) { k.t = Math.min(1, k.t + (dt * this.ease()) / BOIL); if (k.t >= 1) { k.boiling = false; sfx.play("done"); } }
    else k.t = Math.max(0.35, k.t - dt * 0.004);
    k.at = performance.now();
    if (k.boiling || was !== k.t >= HOT) { this.drawMachines(); if (was !== k.t >= HOT) this.render(); }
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
  pourExact(t: BrewTool, sp: BrewSpot, amt: number): boolean { const rate = (POUR[t] ?? 1) * this.speed(); return this.pourFor(t, sp, (t === "kettle" ? amt * 0.5 : amt) / rate); }
  /** Test / trợ năng: giữ nút máy tới đúng lượng. */
  holdExact(kind: HoldKind, amt: number): boolean { return this.holdFor(kind, amt / (HOLD[kind].rate * this.speed())); }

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
    if (sp === "bin") { this.desk$ = freshDesk(); this.done = []; sfx.play("pour"); this.say(this.food ? "Đã bỏ ổ bánh. Làm lại từ đầu nhé." : "Đã đổ ly. Làm lại từ đầu nhé."); this.drawCup(); this.drawMachines(); this.render(); return true; }
    if (this.food) this.foodApply(t, sp);
    else if (sp === "seal") { d.inSealer = true; d.sealT = 0; sfx.play("tap"); this.verdict.textContent = ""; this.drawCup(); this.render(); return true; }   // chưa tính là dập: còn phải giữ cần
    if (t === "cup" && sp === "mat") d.cup = true;
    else if (t === "phin" && sp === "cup") { d.phin = "cup"; d.beans = 0; d.water = 0; d.drip = 0; }
    else if (t === "beans" && sp === "phin") { d.beans++; d.grounds = Math.max(0, d.grounds - 1); }
    else if (t === "beans" && sp === "pf") { d.pfBeans++; d.grounds = Math.max(0, d.grounds - 1); }
    else if (t === "tamper") d.tamped = true;
    else if (t === "pf" && sp === "machine") d.pf = "machine";
    else if (t === "pf" && sp === "pfrest") { d.pf = "rest"; if (d.vol.coffee) { d.pfBeans = 0; d.tamped = false; } }
    else if (t === "phin" && sp === "rack") { d.phin = "rack"; if (d.water) { d.lifted = d.drip; this.flowCoffee(); } }
    else if (sp === "shake") d.shakes++;
    else if (t === "spoon") { d.stirs++; if (d.stirs >= 2) d.mixed = true; }
    else if (t === "crushed") { d.crushed = Math.max(0, d.crushed - 1); if (sp === "cup") d.crushedIn++; else d.shakerIce += 3; }
    else if (sp === "cup") { if (t === "ice") d.ice += 4; else if (BIT[t]) { d.vol[t] = (d.vol[t] ?? 0) + BIT[t]; if (!d.cupIn.includes(t)) d.cupIn.push(t); } }
    else if (sp === "shaker") { if (t === "ice") d.shakerIce += 4; else if (BIT[t]) d.shakerVol[t] = (d.shakerVol[t] ?? 0) + BIT[t]; if (!d.shakerIn.includes(t)) d.shakerIn.push(t); }
    this.bump(t, sp, 1, 0);
    const snd = sp === "shake" ? "ice" : SOUND[t];
    if (snd) sfx.play(snd);
    if (sp !== "tray") this.splash(t === "ice" || t === "crushed" ? "đá" : t === "kettle" || t === "tea" ? "nóng" : "giọt", 0);
    this.verdict.textContent = "";
    this.drawCup();
    this.drawMachines();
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
    const prog = this.progress(), mach = this.byMachine;
    let k = 0, i = 0;
    for (const st of this.recipe.steps) { const n = this.stepActs(st).length; if (prog.slice(i, i + n).some((p) => !p.ok)) break; i += n; k++; }
    if (this.debugPos === null) {
      const prev = this.step;
      this.step = Math.min(k, this.recipe.steps.length);
      if (this.step > prev && this.step < this.recipe.steps.length) { sfx.play("good"); const cur = this.stepsEl.children[this.step - 1] as HTMLElement | undefined; cur?.classList.remove("ding"); void cur?.offsetWidth; cur?.classList.add("ding"); }   // 0.101.60: xong một bước thì "ting" và dòng bước nảy lên
    }
    [...this.stepsEl.children].forEach((li, j) => {
      const st = this.recipe.steps[j];
      li.textContent = mach && st.altLabel ? st.altLabel : st.label;
      li.className = j < this.step ? "ok" : j === this.step ? "now" : "";
    });
    this.fill.style.clipPath = `inset(${100 - (this.step / this.recipe.steps.length) * 100}% 0 0 0)`;
    if (this.cupDone !== this.doneShown) this.drawCup();
    const cur = prog.find((p) => !p.ok);
    const nx = cur?.act, d = this.desk$;
    const coldKettle = nx?.tool === "kettle" && this.kettle.t < HOT;
    // Phase 43: đang chờ bánh giòn / trứng chín thì nhắc chờ
    const waitBread = this.food && nx?.tool === "bread" && nx.to === "board" && d.bread === "oven" && d.toast < TOAST_OK[0];
    const waitEgg = this.food && nx?.tool === "pan" && d.egg === "pan" && d.cook < COOK_OK[0];
    const say = !nx ? "" : coldKettle ? (this.kettle.boiling ? "Chờ ấm sôi rồi rót nước sôi đầy phin" : "Bấm nút Đun cho ấm sôi đã")
      : waitBread ? "Chờ bánh nướng vàng giòn (xem vạch Độ giòn) rồi kéo ra thớt" : waitEgg ? "Chờ trứng chín (xem vạch Độ chín) rồi kéo chảo đổ trứng vào bánh"
      : (nx.tool === "cup" || nx.tool === "bread") && nx.to === "tray" && !this.guest ? (this.food ? "Kéo bánh lên khay pha sẵn" : "Kéo ly lên khay pha sẵn") : nx.say;
    if (this.hintEl) this.hintEl.textContent = !nx ? "" : nx.n && nx.n > 1 ? `Tiếp theo: ${say} (đã ${cur!.have}/${nx.n})` : `Tiếp theo: ${say}`;
    this.desk?.querySelectorAll(".bd-next, .bd-next-to").forEach((n) => n.classList.remove("bd-next", "bd-next-to"));
    if (this.hintEl) this.hintEl.dataset.n = nx ? String(Math.min(this.step + 1, this.recipe.steps.length)) : "";
    if (nx && !this.food) this.spotEl(nx.to)?.classList.add("bd-next-to");
    if (nx) {
      const hk = HOLD_OF[nx.tool];
      const target = coldKettle ? this.desk.querySelector(".bs-boil")
        : nx.tool === "sealer" ? (d.inSealer ? this.desk.querySelector('[data-hold="seal"]') : this.cupEl)
        : hk ? this.desk.querySelector(`[data-hold="${hk}"]`)
        : nx.tool === "cup" && nx.to !== "mat" ? this.cupEl
        : nx.tool === "bread" && this.food && d.bread !== "none" ? this.breadEl
        : this.desk.querySelector(`.bd-tool[data-tool="${nx.tool}"]`);
      target?.classList.add("bd-next");
    }
    this.renderGauge();
  }

  /** Vạch đo cạnh ly: mức hiện tại và vạch cần tới (rót vào ly / bình lắc / phin, bột xay, đá bào, độ nóng sữa). */
  private renderGauge(): void {
    const d = this.desk$, nx = this.next(), g = this.gauge;
    if (!g) return;
    g.replaceChildren();
    const to = nx?.amt ? nx.to : "cup", tool = nx?.tool;
    let name = "Ly", lvl = total(d.vol), scale = 100, base = 0, color = mixColor(d.vol);
    let band: [number, number] | null = null;
    if (this.food) {
      // Phase 43: tương ớt rưới tới vạch; chờ bánh giòn / trứng chín thì vạch là khoảng vừa
      if (tool === "sauce") { name = "Tương ớt"; lvl = d.sauce; scale = 150; color = "#D93A30"; }
      else if (d.egg === "pan" && (tool === "pan" || d.bread !== "oven")) { name = "Độ chín"; lvl = d.cook; scale = 66; color = "#F7B733"; band = COOK_OK; }
      else { name = "Độ giòn"; lvl = d.bread === "oven" ? d.toast : Math.max(0, d.toastAt); scale = 66; color = "#C9833F"; band = d.bread === "oven" ? TOAST_OK : null; }
    } else if (tool === "grinder") { name = "Bột xay"; lvl = d.grounds; scale = 25; color = "#6B3F22"; }
    else if (tool === "crusher") { name = "Đá bào"; lvl = d.crushed; scale = 50; color = "#CFE9F7"; }
    else if (tool === "steam") { name = "Độ nóng"; lvl = d.heat; scale = 66; color = "#E7745A"; }
    else if (to === "phin") { name = "Phin"; lvl = Math.min(1.2, d.water); scale = 80; color = "#9fd3ea"; }
    else if (to === "shaker") { name = "Bình lắc"; lvl = total(d.shakerVol); color = mixColor(d.shakerVol); base = lvl - (d.shakerVol[tool!] ?? 0); }
    else if (nx?.amt) base = lvl - (d.vol[tool === "espresso" ? "coffee" : tool!] ?? 0);
    g.dataset.what = name;
    el("span", "bs-gname", g, name);
    const bar = el("div", "bs-gbar", g);
    const lv = el("i", "bs-glvl", bar);
    lv.style.height = Math.min(100, lvl * scale) + "%";
    lv.style.background = color;
    if (band) {
      const m = el("i", "bs-gmark", bar);
      m.style.bottom = band[0] * scale + "%";
      m.style.height = (band[1] - band[0]) * scale + "%";
    } else if (nx?.amt) {
      const tgt = base + nx.amt, tol = this.tolerance() * nx.amt;
      const m = el("i", "bs-gmark", bar);
      m.style.bottom = Math.max(0, (tgt - tol) * scale) + "%";
      m.style.height = Math.max(2, 2 * tol * scale) + "%";
    }
    this.shakerEl?.classList.toggle("full", d.shakerIn.length > 0);
    const mini = this.shakerEl?.querySelector<HTMLElement>(".bs-mini");
    if (mini) { mini.style.height = Math.min(100, total(d.shakerVol) * 120) + "%"; mini.style.background = mixColor(d.shakerVol); }
  }

  /** Trạng thái máy: số bột đã xay, đá bào, ấm đang đun / đã sôi, tay cầm trong máy, máy đang chạy. */
  private drawMachines(): void {
    const d = this.desk$, k = this.kettle, root = this.desk;
    if (!root || this.food) return;
    const cnt = (what: string, v: number, unit: string) => { const n = root.querySelector<HTMLElement>(`[data-count="${what}"]`); if (n) n.textContent = v >= 0.05 ? `${(Math.floor(v * 10) / 10).toLocaleString("vi-VN")} ${unit}` : ""; };
    cnt("grounds", d.grounds, "muỗng");
    cnt("crushed", d.crushed, "chén");
    root.querySelector('[data-tool="beans"]')?.classList.toggle("empty", d.grounds < 0.9);
    root.querySelector('[data-tool="crushed"]')?.classList.toggle("empty", d.crushed < 0.9);
    const kt = root.querySelector<HTMLElement>(".bs-kettle");
    if (kt) {
      kt.classList.toggle("boiling", k.boiling);
      kt.classList.toggle("hot", k.t >= HOT);
      const bar = kt.querySelector<HTMLElement>(".bs-temp i");
      if (bar) bar.style.width = Math.round(k.t * 100) + "%";
      const b = kt.querySelector<HTMLElement>(".bs-boil");
      if (b) b.textContent = k.t >= HOT ? "Đã sôi" : k.boiling ? "Đang đun…" : "Đun";
    }
    for (const kind of Object.keys(HOLD) as HoldKind[]) root.querySelector(`[data-mach="${HOLD[kind].tool === "steam" || HOLD[kind].tool === "espresso" ? "espresso" : HOLD[kind].tool}"]`)?.classList.toggle("run-" + kind, this.holding === kind);
    // tay cầm: ở chỗ để hay gắn trong máy; có bột / đã nén
    const head = root.querySelector('[data-spot="machine"]'), rest = root.querySelector('[data-spot="pfrest"]');
    const where = d.pf === "machine" ? head : rest;
    if (this.pfEl && where && this.pfEl.parentElement !== where) where.appendChild(this.pfEl);
    this.pfEl?.classList.toggle("loaded", d.pfBeans > 0);
    this.pfEl?.classList.toggle("tamped", d.tamped);
    root.querySelector(".bs-shotstream")?.classList.toggle("on", this.holding === "shot");
    this.matEl?.classList.toggle("steaming", this.holding === "steam");
  }

  private doneShown = false;
  /** Lượng nước của một ly đúng công thức (để ly đúng công thức trông đầy vừa đẹp, không lưng lửng). */
  private cupFull(): number {
    let n = 0;
    for (const st of this.recipe.steps) for (const a of st.alt ?? st.acts) {
      if (a.to !== "cup" && a.to !== "shaker") continue;
      if (a.tool === "espresso" || COLOR[a.tool]) n += a.amt ?? (BIT[a.tool] ?? 0) * (a.n ?? 1);
    }
    return Math.max(0.3, Math.min(1, n));
  }
  /** Mức nước nhìn thấy: đúng công thức là ~78% lòng ly (đá đẩy lên tới gần miệng), rót lố thì dâng tiếp tới tràn. */
  private cupK(): number {
    const sum = total(this.desk$.vol), E = this.cupFull(), T = 0.78;
    if (sum <= 0) return 1;
    return (sum <= E ? (sum / E) * T : T + (Math.min(1, sum) - E) / Math.max(0.05, 1 - E) * (1 - T)) / sum;
  }
  private cupPic: HTMLImageElement | null = null;
  private cupArt(): HTMLImageElement {
    if (!this.cupPic) { this.cupPic = new Image(); this.cupPic.onload = () => { if (this.resolve && this.cupEl) this.drawCup(); }; this.cupPic.src = itemSrc("tool_cups"); }
    return this.cupPic;
  }
  /** Mọi bước đã xong, chỉ còn đưa ly cho khách. */
  private get cupDone(): boolean { const nx = this.next(); return !this.food && this.desk$.cup && total(this.desk$.vol) > 0 && !!nx && nx.tool === "cup" && nx.to === "tray"; }
  /** Hình của một món để kéo / bay theo tay (ly thì chụp lại đúng ly đang pha). */
  private picOf(src: HTMLElement): HTMLImageElement | null {
    const fin = src.querySelector<HTMLImageElement>("img.bd-done"), cv = src === this.cupEl ? src.querySelector("canvas") : null;
    if (fin || !cv) { const im = (fin ?? src.querySelector("img")) as HTMLImageElement | null, c = im ? (im.cloneNode() as HTMLImageElement) : null; if (c) c.className = ""; return c; }
    const im = new Image(); im.src = cv.toDataURL(); im.className = "bd-cupshot"; return im;
  }

  /** Vẽ ly trên thảm: các lớp theo thứ đã cho vào (khuấy / lắc rồi thì một màu), đá, phin trên ly; ly trong máy dập nắp; nắp; đá bào; hơi nóng. */
  private drawCup(): void {
    if (this.food) { this.drawFood(); return; }
    const d = this.desk$, g = this.cupEl;
    if (!g) return;
    const home = d.inSealer ? this.desk.querySelector<HTMLElement>('[data-spot="seal"]') : this.matEl;
    if (home && g.parentElement !== home) home.insertBefore(g, home.firstChild);
    g.replaceChildren();
    g.classList.toggle("on", d.cup);
    g.classList.toggle("sealed", d.sealed);
    g.classList.toggle("hot", d.heat > 0.6);
    if (!d.cup) { el("span", "bd-empty", g, "Kéo ly vào đây"); this.placePhin(); return; }
    // 0.101.103: ly vẽ trên canvas (nước, sữa, đá nằm gọn trong lòng ly); pha xong mọi bước thì hiện đúng tranh thành phẩm của món
    const cv = el("canvas", "bd-cv", g) as HTMLCanvasElement;
    cv.width = CUP_W * 2; cv.height = CUP_H * 2;
    const kv = this.cupK(), choco = this.recipe.id === "cacao" && d.stirs > 0;   // bột cacao khuấy vào sữa thì ra màu sô-cô-la
    const solid = (x: string) => x === "peach" || x === "kumquat", sum = total(d.vol);
    const wet = d.cupIn.filter((x) => !solid(x) && (d.vol[x] ?? 0) > 0), wetSum = wet.reduce((n, x) => n + d.vol[x], 0) || 1;
    const need = new Set(this.recipe.steps.flatMap((st) => st.alt ?? st.acts).filter((a) => (a.to === "cup" || a.to === "shaker") && (a.tool === "espresso" || COLOR[a.tool])).map((a) => (a.tool === "espresso" ? "coffee" : a.tool)));
    const right = d.mixed && [...need].every((x) => solid(x) || (d.vol[x] ?? 0) > 0) ? MIXED[this.recipe.id] : undefined;   // đủ nguyên liệu mới ra màu của món
    const layers: { color: string; v: number; kind?: string }[] = sum <= 0 ? []
      : right ? right.map(([color, p]) => ({ color, v: p * sum * kv }))
      : d.mixed || !wet.length ? [{ color: choco ? "#7B4A36" : mixColor(d.vol), v: sum * kv }]
      : wet.map((x) => ({ color: choco && x === "milk" ? "#7B4A36" : CUP_COLOR[x] ?? (x.startsWith("#") ? x : "#C98A3A"), v: (d.vol[x] / wetSum) * sum * kv, kind: x }));
    const bits = (["kumquat", "peach", "redbean", "topping", "xoi"] as const).filter((x) => (d.vol[x] ?? 0) > 0.01).map((x) => ({ kind: x as string, n: Math.round((d.vol[x] ?? 0) / BIT[x]) }));
    const done = this.cupDone;
    paintCup(cv, this.cupArt(), { layers, ice: d.ice, crushed: d.crushedIn, sealed: d.sealed, bits });
    if (d.crushedIn) el("span", "bd-snow", g);          // dấu cho trợ năng / bài kiểm tra; hình nằm trong canvas
    if (d.sealed) el("span", "bd-lid", g);
    if (done) {
      const fin = img(itemSrc(this.recipe.icon), "", g);
      fin.className = "bd-done" + (this.doneShown ? "" : " new");
      if (!this.doneShown) { this.doneShown = true; this.splash("sao", 2); }
    } else this.doneShown = false;
    g.classList.toggle("done", done);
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

  /**
   * Bản 0.67: đang giữ tay rót / giữ nút máy thì dòng gợi ý báo ngay: còn thiếu, đã tới vạch (thả tay!), hay đã quá vạch.
   * Trước đây rót được 85% là dòng gợi ý đã nhảy sang bước sau, người mới tưởng phải rót tiếp nên hay rót quá tay.
   */
  private liveHint(): void {
    if (!this.hintEl) return;
    const hk = this.holding, po = this.pouring;
    const tool: BrewTool | null = po ? po.t : hk && hk !== "seal" ? (HOLD[hk].tool as BrewTool) : null;
    const sp: BrewSpot | null = po ? po.sp : hk && hk !== "seal" ? (HOLD[hk].to as BrewSpot) : null;
    if (!tool || !sp || tool === "shaker") { if (this.hintEl.dataset.mode) { delete this.hintEl.dataset.mode; this.gauge?.classList.remove("at-mark", "over-mark"); this.render(); } return; }
    const k = `${tool}>${sp}`;
    const need = this.acts.filter((a) => a.amt && key(a) === k).reduce((n, a) => n + a.amt!, 0);
    if (!need) return;
    const have = this.done.filter((x) => key(x) === k).reduce((n, x) => n + x.amt, 0);
    const tol = this.tolerance(), r = have / need;
    const mode = r > 1 + tol ? "over" : r >= 1 - tol ? "stop" : "pour";
    const text = mode === "over" ? "Quá vạch rồi! Thả tay ra ngay" : mode === "stop" ? "Tới vạch rồi, thả tay ra!" : `Giữ tay… (${Math.min(99, Math.round(r * 100))}%) — thả khi chạm vạch vàng`;
    if (this.hintEl.textContent !== text) this.hintEl.textContent = text;
    this.hintEl.dataset.mode = mode;
    this.gauge?.classList.toggle("at-mark", mode === "stop");
    this.gauge?.classList.toggle("over-mark", mode === "over");
  }

  /** Bản 0.67: khung "Cách pha" (ba thao tác), chạm lần nữa hoặc chạm khung để ẩn. */
  private toggleHowto(stage: HTMLElement): void {
    const old = stage.querySelector(".brew-howto");
    if (old) { old.remove(); return; }
    const box = el("div", "brew-howto", stage);
    box.dataset.howto = "1";
    el("strong", "", box, this.food ? "Cách làm" : "Cách pha");
    const ul = el("ol", "", box);
    for (const t of [
      "Kéo đồ thả vào ly (hoặc vào máy, phin, bình lắc).",
      "Đồ rót và nút máy: giữ tay, thả ra khi mực chạm vạch vàng.",
      "Món đang nhún ▼ là việc cần làm tiếp; đồ mờ là món này không cần.",
      "Xong thì kéo ly đưa cho khách.",
    ]) el("li", "", ul, t);
    box.addEventListener("pointerdown", () => box.remove());
    // màn dọc: khung nằm dưới thẻ công thức để không che nút "?" và "Huỷ" (0.75.1)
    const top = stage.querySelector<HTMLElement>(".bs-top");
    if (top && window.matchMedia("(orientation: portrait)").matches) box.style.top = `${top.offsetTop + top.offsetHeight + 34}px`;
  }

  /** Bản 0.67: lỗi khi pha → lời khuyên cụ thể cho lần sau. */
  private static tipFor(e: string): string {
    if (e.includes("rót hơi nhiều")) return "Rót quá vạch: thả tay khi mực vừa chạm vạch vàng.";
    if (e.includes("rót hơi ít")) return "Rót chưa tới vạch: giữ tay lâu thêm chút.";
    if (e.startsWith("xay")) return "Xay chưa đúng: nhìn số muỗng hiện dưới máy xay.";
    if (e.startsWith("sữa")) return "Đánh sữa: thả nút khi vạch Độ nóng tới vạch vàng.";
    if (e === "thiếu bước") return "Thiếu bước: làm lần lượt theo món đang nhún ▼.";
    if (e === "sai thứ tự") return "Sai thứ tự: làm theo dòng \"Tiếp theo\" bên dưới.";
    if (e === "hơi ít" || e === "hơi nhiều") return "Sai số lần: nhìn số (đã x/y) ở dòng \"Tiếp theo\".";
    if (e.startsWith("nhấc phin")) return "Chờ cà phê nhỏ giọt hết rồi mới nhấc phin.";
    if (e === "chưa dập nắp") return "Nhớ dập nắp trước khi đưa khách.";
    if (e === "chưa gói giấy") return "Nhớ gói giấy trước khi đưa khách.";
    if (e.startsWith("cho thứ")) return "Lỡ cho thêm thứ khác: chỉ dùng đồ đang sáng, đồ mờ là món này không cần.";
    if (e === "nước chưa sôi") return "Bấm Đun, chờ ấm sôi rồi mới rót.";
    if (e.includes("tràn")) return "Bị tràn: thả tay sớm hơn.";
    if (e.includes("bánh") || e.includes("trứng")) return "Canh vạch Độ giòn / Độ chín, tới khoảng vàng thì lấy ra.";
    return "Làm chậm lại, theo dòng \"Tiếp theo\" bên dưới.";
  }

  /** Giao ly: chấm theo công thức — thiếu / thừa / sai lượng / sai thứ tự / nhấc phin sớm / tràn. Khách nhận ly và nói cảm nhận. */
  private serve(): void {
    const errs: string[] = [];
    let err = 0;
    const prog = this.progress(), d = this.desk$;
    for (const p of prog) {
      const a = p.act;
      if ((a.tool === "cup" || a.tool === "bread") && a.to === "tray") continue;
      if (p.have <= 0) { if (a.tool === "sealer") { err += 1; errs.push("chưa dập nắp"); } else if (a.tool === "paper") { err += 1; errs.push("chưa gói giấy"); } else { err += 3; errs.push("thiếu bước"); } continue; }
      if (a.amt) { const rel = Math.abs(p.have - p.need) / p.need, tol = this.tolerance(); if (rel > tol) { err += rel > tol * 2.5 ? 3 : 1; /* lệch quá nửa thì hỏng ly như thiếu bước */ errs.push(a.tool === "grinder" ? (p.have < p.need ? "xay hơi ít" : "xay hơi nhiều") : a.tool === "steam" ? (p.have < p.need ? "sữa chưa đủ nóng" : "sữa nóng quá") : p.have < p.need ? "rót hơi ít" : "rót hơi nhiều"); } }
    }
    // số lượng (muỗng, quả, vòng khuấy, lần lắc): so tổng
    const want = new Map<string, number>(), got = new Map<string, number>();
    for (const a of this.acts) if (!a.amt) want.set(key(a), (want.get(key(a)) ?? 0) + (a.n ?? 1));
    for (const x of this.done) got.set(key(x), (got.get(key(x)) ?? 0) + x.n);
    for (const [k, n] of want) { const h = got.get(k) ?? 0; if (h && h !== n && !k.startsWith("shaker>cup")) { err += Math.abs(h - n) > 1 ? 2 : 1; errs.push(h < n ? "hơi ít" : "hơi nhiều"); } }
    const allKeys = new Set(this.acts.map(key));
    // gắn / tháo tay cầm và để phin về giá không tính là "cho thêm thứ lạ"
    for (const k of got.keys()) if (!allKeys.has(k) && k !== "pf>pfrest" && k !== "phin>rack") { err += 1; errs.push("cho thứ không có trong công thức"); }
    const firstAt = (k: string) => this.done.findIndex((x) => key(x) === k);
    // mỗi loại thao tác chỉ xét lần đầu (khuấy hai lượt trong công thức cacao không bị tính là sai thứ tự)
    const order = [...new Set(this.acts.map(key))].map(firstAt).filter((i) => i >= 0);
    let inv = 0;
    for (let i = 1; i < order.length; i++) if (order[i] < order[i - 1]) inv++;
    if (inv && !this.food && !this.beginner()) { err += Math.min(2, inv); errs.push("sai thứ tự"); }   // bánh mì: nướng bánh, chiên trứng song song được
    if (this.food) {
      if (d.toastAt >= 0 && d.toastAt < TOAST_OK[0]) { err += 1; errs.push("bánh chưa giòn"); }
      if (d.toastAt > TOAST_OK[1]) { err += d.toastAt > 1.5 ? 2 : 1; errs.push("bánh cháy"); }
      if (d.cookAt >= 0 && d.cookAt < COOK_OK[0]) { err += 1; errs.push("trứng còn sống"); }
      if (d.cookAt > COOK_OK[1]) { err += 1; errs.push("trứng cháy"); }
    }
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
    this.handCue(q === 3 ? "thumb" : "cup", true);
    if (q === 3) this.splash("giọt", 2);
    const quick = (() => { try { return sessionStorage.getItem("gpv.test.noreview") === "1"; } catch { return false; } })();   // test cũ
    if (q === 3 || quick) { window.setTimeout(() => this.finish(q), 1100); return; }
    // Bản 0.67: chưa đạt thì để người chơi đọc vì sao và cách sửa (trước đây chỉ hiện 1 giây rồi đóng)
    const tips = [...new Set(errs.map((e) => BrewPanel.tipFor(e)))].slice(0, 2);
    if (this.hintEl) this.hintEl.textContent = "";
    const box = el("div", "brew-review", this.body.querySelector(".brew-stage") ?? this.body);
    el("strong", "", box, q === 2 ? "Ly này tạm được. Lần sau:" : "Ly này chưa ngon. Lần sau:");
    const ul = el("ul", "", box);
    for (const t of tips) el("li", "", ul, t);
    const ok = button("", box, "Đã hiểu", () => { window.clearTimeout(this.reviewTimer); this.finish(q); });
    ok.dataset.review = "ok";
    this.onClose = () => { window.clearTimeout(this.reviewTimer); this.finish(q); };   // đóng bảng lúc đang đọc vẫn tính ly đã giao
    this.reviewTimer = window.setTimeout(() => this.finish(q), 6000);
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
