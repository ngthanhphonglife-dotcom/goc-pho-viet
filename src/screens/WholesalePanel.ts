import { formatMoney, type GameState } from "../core/GameState";
import { GOODS, HAGGLE_MAX, HAGGLE_MIN, TRIP_MIN, type Good, type Wholesale } from "../core/Wholesale";
import { INGREDIENTS } from "../data/items";
import { DAY_START } from "../core/TimeSystem";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const ITEMS = import.meta.env.BASE_URL + "art/items/";
const MAX_QTY = 20;

const clock = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Phase 53: bảng Chợ đầu mối (5:00 sáng). Mua nhiều lần được; "Về quán" trả về số phút đã mất đầu ngày. */
export class WholesalePanel extends Modal {
  private cart: Record<string, number> = {};
  private off: Record<string, boolean> = {};
  /** số lần đã mặc cả (thắng hay thua đều mất thời gian) */
  private haggles = 0;
  private tried: Record<string, boolean> = {};
  private msg = "";
  private resolve: ((minutes: number) => void) | null = null;

  constructor(host: HTMLElement, private state: GameState, private ws: Wholesale, private onBought: (total: number) => void) {
    super(host, "Chợ đầu mối", "Wholesale");
  }

  /** Phút đã mất đầu ngày (đi chợ + mặc cả). */
  get minutes(): number { return TRIP_MIN + this.haggles * HAGGLE_MIN; }

  show(): Promise<number> {
    this.cart = {}; this.off = {}; this.tried = {}; this.haggles = 0; this.msg = "";
    this.onClose = () => this.done();
    this.render();
    this.open();
    return new Promise((r) => { this.resolve = r; });
  }

  private done(): void {
    if (!this.resolve) return;
    const r = this.resolve;
    this.resolve = null;
    this.onClose = null;
    this.ws.finishTrip();
    this.close();
    r(this.minutes);
  }

  private render(): void {
    const s = this.state.value;
    this.body.replaceChildren();
    el("p", "wh-time", this.body, "Sáng sớm 5:00. Chợ đầu mối đông người, hàng mới về còn tươi.").dataset.wh = "intro";
    el("p", "shop-money", this.body, "Tiền của bạn: " + formatMoney(s.money)).dataset.wh = "money";
    const list = el("div", "shop-list", this.body);
    for (const g of GOODS) this.row(list, g);
    const foot = el("div", "shop-foot", this.body);
    const total = this.total();
    const t = el("strong", "shop-total" + (total > s.money ? " over" : ""), foot, "Tổng: " + formatMoney(total));
    t.dataset.wh = "total";
    const buy = button("primary", foot, total > s.money ? "Không đủ tiền" : "Mua hàng", () => this.buy());
    buy.dataset.panel = "buy";
    (buy as HTMLButtonElement).disabled = total <= 0 || total > s.money;
    if (this.msg) el("p", "wh-msg", this.body, this.msg).dataset.wh = "msg";
    el("p", "note", this.body, `Mặc cả được ${HAGGLE_MAX} lần mỗi chuyến, mỗi lần mất ${HAGGLE_MIN} phút, không thành thì giá vẫn vậy. Hàng tươi để quá hạn là hỏng. Chỉ dùng tiền trong game.`);
    const row = el("div", "modal-actions", this.body);
    const home = button("primary", row, `Về quán (tới ${clock(DAY_START + this.minutes)})`, () => this.done());
    home.dataset.panel = "home";
  }

  private row(list: HTMLElement, g: Good): void {
    const ing = INGREDIENTS.find((i) => i.id === g.ing)!;
    const price = this.ws.price(g, !!this.off[g.id]);
    const full = this.ws.price(g, false);
    const row = el("div", "shop-row", list);
    row.dataset.good = g.id;
    img(ITEMS + ing.icon + ".svg", "shop-icon", row, ing.name);
    const info = el("div", "shop-info", row);
    el("strong", "", info, g.name);
    el("span", "shop-have", info, `${g.label} · còn ${this.state.value.stock?.[g.ing] ?? 0} ${ing.unit}`);
    el("span", "wh-note", info, g.note);
    const pr = el("span", "shop-price" + (this.off[g.id] ? " down" : ""), info, formatMoney(price) + (this.off[g.id] ? " ▼" : ""));
    pr.dataset.price = String(price);
    if (this.off[g.id]) el("s", "shop-old", info, formatMoney(full));
    const hg = button("wh-haggle", info, "Mặc cả", () => this.haggle(g));
    hg.dataset.wh = "haggle";
    (hg as HTMLButtonElement).disabled = !!this.tried[g.id] || this.haggles >= HAGGLE_MAX;
    const qty = el("div", "shop-qty", row);
    const minus = button("", qty, "−", () => this.change(g.id, -1));
    minus.dataset.qty = "minus";
    minus.setAttribute("aria-label", "Bớt " + g.name);
    el("output", "", qty, String(this.cart[g.id] ?? 0)).dataset.qty = "value";
    const plus = button("", qty, "+", () => this.change(g.id, 1));
    plus.dataset.qty = "plus";
    plus.setAttribute("aria-label", "Thêm " + g.name);
  }

  private total(): number { return GOODS.reduce((t, g) => t + (this.cart[g.id] ?? 0) * this.ws.price(g, !!this.off[g.id]), 0); }

  private change(id: string, d: number): void {
    this.cart[id] = Math.max(0, Math.min(MAX_QTY, (this.cart[id] ?? 0) + d));
    this.render();
  }

  private haggle(g: Good): void {
    if (this.tried[g.id] || this.haggles >= HAGGLE_MAX) return;
    const win = this.ws.haggleWins(g, this.haggles);
    this.tried[g.id] = true;
    this.haggles++;
    if (win) this.off[g.id] = true;
    this.msg = win ? `Mặc cả được: ${g.name} bớt 10%.` : "Bà bán hàng lắc đầu: giá chợ là giá chợ.";
    this.render();
  }

  private buy(): void {
    const total = this.ws.buy(this.cart, this.off);
    if (!total) return;
    this.cart = {};
    this.msg = "";
    this.onBought(total);
    this.render();
  }
}
