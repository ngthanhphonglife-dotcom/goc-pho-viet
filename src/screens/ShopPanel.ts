import type { Business } from "../core/Business";
import { itemSrc } from "../data/itemIcons";
import { formatMoney, type GameState } from "../core/GameState";
import { INGREDIENTS, PACKS, ingShown, packPrice } from "../data/items";
import { MARKET_MUL } from "../data/zones";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const MAX_QTY = 20;
/** Xe trái cây Dì Chín (Phase 33): chỉ bán tắc và đào, rẻ hơn tạp hoá 10%. */
export const FRUIT_MUL = 0.9;
export const FRUIT_PACKS = ["kumquat", "peach"];

/** Bảng mua nguyên liệu ở Tạp hoá Cô Ba (Phase 9). */
export class ShopPanel extends Modal {
  private cart: Record<string, number> = {};
  private totalEl!: HTMLElement;
  private buyBtn!: HTMLButtonElement;
  private moneyEl!: HTMLElement;

  constructor(host: HTMLElement, private state: GameState, private biz: Business, private onBought: (total: number) => void) {
    super(host, "Tạp hoá Cô Ba", "Shop");
  }

  private market = false;
  private fruit = false;
  /** market = mua ở sạp sỉ chợ Hiên Nhà (giá rẻ hơn); "fruit" = xe trái cây Dì Chín (chỉ có tắc và đào, rẻ hơn tạp hoá). */
  show(market: boolean | "fruit" = false): void {
    this.fruit = market === "fruit";
    this.market = market === true;
    this.biz.priceMul = this.fruit ? FRUIT_MUL : this.market ? MARKET_MUL : 1;
    this.el.dataset.place = this.fruit ? "fruit" : this.market ? "market" : "coba";
    this.card.querySelector(".head span")!.textContent = this.fruit ? "Xe trái cây Dì Chín" : this.market ? "Sạp sỉ chợ Hiên Nhà" : "Tạp hoá Cô Ba";
    this.cart = {};
    this.render();
    this.open();
  }

  private render(): void {
    const s = this.state.value;
    this.body.replaceChildren();
    this.moneyEl = el("p", "shop-money", this.body);
    const list = el("div", "shop-list", this.body);
    // 0.101.109: món hết, sắp hết lên đầu; thêm một chạm cho cả nhóm đó
    const rank = { out: 0, low: 1, ok: 2 } as Record<string, number>, used = this.used();
    const packs = (this.fruit ? PACKS.filter((x) => FRUIT_PACKS.includes(x.id)) : PACKS.filter((x) => ingShown(INGREDIENTS.find((i) => i.id === x.id) ?? {})))
      .map((p, i) => ({ p, i, k: used.has(p.id) ? rank[this.biz.status(p.id)] ?? 2 : 3 })).sort((a, b) => a.k - b.k || a.i - b.i);
    const low = packs.filter((x) => x.k < 2).map((x) => x.p.id);
    if (low.length && !this.fruit) button("shop-low", el("div", "shop-lowrow", this.body), `+ Thêm ${low.length} món sắp hết`, () => { for (const id of low) if (!this.cart[id]) this.cart[id] = 1; this.refresh(); }).dataset.panel = "low";
    this.body.append(list);
    for (const { p } of packs) {   // Phase 60: hàng của thực đơn theo buổi chỉ bày khi đang bật
      const ing = INGREDIENTS.find((i) => i.id === p.id)!;
      const base = packPrice(p, s.day);
      const price = this.biz.price(p.id);
      const row = el("div", "shop-row", list);
      row.dataset.pack = p.id;
      img(itemSrc(ing.icon), "shop-icon", row, ing.name);
      const info = el("div", "shop-info", row);
      el("strong", "", info, ing.name);
      const st = this.biz.status(p.id);
      el("span", "shop-have" + (st === "ok" ? "" : " low"), info, st === "out" ? `${p.label} · hết` : `${p.label} · còn ${this.biz.stock(p.id)} ${ing.unit}`);
      const pr = el("span", "shop-price" + (price > p.price ? " up" : price < p.price ? " down" : ""), info);
      pr.textContent = formatMoney(price) + (price > p.price ? " ▲" : price < p.price ? " ▼" : "");
      pr.dataset.price = String(price);
      if ((this.market || this.fruit) && price < base) el("s", "shop-old", info, formatMoney(base));
      const qty = el("div", "shop-qty", row);
      const minus = button("", qty, "−", () => this.change(p.id, -1));
      minus.dataset.qty = "minus";
      minus.setAttribute("aria-label", "Bớt " + ing.name);
      el("output", "", qty, "0").dataset.qty = "value";
      const plus = button("", qty, "+", () => this.change(p.id, 1));
      plus.dataset.qty = "plus";
      plus.setAttribute("aria-label", "Thêm " + ing.name);
    }
    const foot = el("div", "shop-foot", this.body);
    this.totalEl = el("strong", "shop-total", foot);
    this.buyBtn = button("primary", foot, "Mua hàng", () => this.buy());
    this.buyBtn.dataset.panel = "buy";
    el("p", "note", this.body, this.fruit ? "Rẻ hơn tạp hoá 10%. Bán 6:00–18:30." : this.market ? "Rẻ hơn tạp hoá 15%. Bán 6:00–11:00." : "Giá đổi mỗi ngày: ▲ tăng, ▼ giảm.");
    this.refresh();
  }

  /** Nguyên liệu mà món đang mở có dùng tới (món chưa mở thì không nhắc mua). */
  private used(): Set<string> { return new Set(this.biz.menu.filter((r) => !this.biz.isLocked(r)).flatMap((r) => Object.keys(r.needs))); }

  private change(id: string, d: number): void {
    this.cart[id] = Math.max(0, Math.min(MAX_QTY, (this.cart[id] ?? 0) + d));
    this.refresh();
  }

  private refresh(): void {
    const money = this.state.value.money;
    const total = this.biz.cartTotal(this.cart);
    for (const p of PACKS) {
      const out = this.body.querySelector<HTMLElement>(`[data-pack="${p.id}"] [data-qty="value"]`);
      if (out) out.textContent = String(this.cart[p.id] ?? 0);
    }
    this.moneyEl.textContent = "Tiền của bạn: " + formatMoney(money);
    this.totalEl.textContent = "Tổng: " + formatMoney(total);
    this.totalEl.classList.toggle("over", total > money);
    this.buyBtn.disabled = total <= 0 || total > money;
    this.buyBtn.querySelector(".t")!.textContent = total > money ? "Không đủ tiền" : "Mua hàng";
  }

  /** Giỏ hiện tại — cho test. */
  get state_() { return { cart: { ...this.cart }, total: this.biz.cartTotal(this.cart) }; }

  private buy(): void {
    const total = this.biz.buy(this.cart);
    if (!total) return;
    this.cart = {};
    this.onBought(total);
    this.render();
  }
}
