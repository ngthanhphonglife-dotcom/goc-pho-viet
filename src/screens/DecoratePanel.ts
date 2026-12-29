import { Decor } from "../core/Decor";
import { formatMoney } from "../core/GameState";
import { CHARM_MAX, STYLES } from "../data/decor";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const ART = import.meta.env.BASE_URL + "art/decor/";
const SYNC = import.meta.env.BASE_URL + "art/sync/";

export interface DecorateActions { buy: (id: string) => void; place: (id: string) => void; style: (id: number) => void; arrange: () => void; permit: () => void }

/** Bảng Trang trí (Phase 13): kiểu quầy + mua / đặt đồ trang trí + vào chế độ sắp xếp. */
export class DecoratePanel extends Modal {
  constructor(host: HTMLElement, private decor: Decor, private money: () => number, private act: DecorateActions, private needPermit: () => string | null = () => null) { super(host, "Trang trí", "Decorate"); }

  /** 0.109.0: đang trang trí xe thứ hai. */
  two = false;
  has2: () => boolean = () => false;
  /** Kiểu sơn của xe thứ hai (Boot). */
  style2: () => number = () => 0;

  show(): void {
    this.body.replaceChildren();
    if (!this.has2()) this.two = false;
    else {
      const seg = el("div", "seg dc-which", this.body);
      for (const [t, name] of [[false, "Xe chính"], [true, "Xe thứ hai"]] as const) {
        const b = el("button", "seg-btn" + (this.two === t ? " on" : ""), seg, name);
        b.type = "button"; b.dataset.which = t ? "2" : "1";
        b.addEventListener("click", () => { this.two = t; this.show(); });
      }
    }
    const placed = this.decor.placedAt(this.two), max = Decor.max(this.two), own = this.decor.ownMax();
    const head = el("div", "up-head", this.body);
    const charm = this.two ? this.decor.charm2 : this.decor.charm;
    el("strong", "up-stall", head, `Sức hút: ${charm}/${CHARM_MAX}`).dataset.decor = "charm";
    el("span", "up-hint", head, charm ? `Khách ghé nhiều hơn ${charm}% · đang đặt ${placed.length}/${max} món` : "Mỗi điểm thêm 1% khách");
    el("span", "up-money", head, "Đang có: " + formatMoney(this.money()));

    // 0.101.106: nói trước khi mua là phải có giấy phép, kèm lối đi xin (người chơi từng mua xong mới biết không đặt được)
    const need = this.needPermit();
    if (need) {
      const p = el("div", "dc-permit", this.body);
      p.dataset.decor = "permit";
      const t = el("div", "", p);
      el("strong", "", t, need);
      el("span", "", t, "50.000đ, dùng 7 ngày. Uỷ ban mở T2–T6, 07:30–11:30 và 13:30–17:00.");
      button("primary", p, "Đi xin giấy", () => this.act.permit()).dataset.panel = "permit";
    }

    el("h3", "q-section", this.body, "Kiểu quầy");
    const styles = el("div", "dc-styles", this.body);
    for (const st of STYLES) {
      const has = this.decor.hasStyle(st.id), on = (this.two ? this.style2() : this.decor.style) === st.id;
      const b = el("button", "btn dc-style" + (on ? " on" : ""), styles);
      b.type = "button";
      b.dataset.style = String(st.id);
      img(SYNC + "cart" + st.id + ".png", "dc-swatch", b, st.name);   // 0.101.95: tranh xe chibi theo kiểu sơn
      el("span", "t", b, st.name);
      el("span", "sub", b, on ? "Đang dùng" : has ? "Đã có" : formatMoney(st.price));
      b.disabled = on || (!has && this.money() < st.price);
      b.addEventListener("click", () => { if (!b.disabled) this.act.style(st.id); });
    }

    el("h3", "q-section", this.body, "Đồ trang trí");
    const list = el("div", "dc-list", this.body);
    const full = placed.length >= max;
    for (const d of this.decor.catalog) {
      const owned = this.decor.owned(d.id), stock = this.decor.inStock(d.id);
      const c = el("div", "dc-card", list);
      c.dataset.item = d.id;
      const pic = el("div", "dc-pic", c);
      img(ART + d.id + ".png", "", pic, d.name);
      el("strong", "", c, d.name);
      el("span", "dc-meta", c, `Sức hút +${d.charm}`);
      if (d.story) { c.classList.add("limited"); el("span", "dc-limited", c, "Quà từ tuyến truyện"); }
      if (d.event) { c.classList.add("limited"); el("span", "dc-limited", c, this.decor.onSale(d.id) ? "Chỉ bán dịp này" : "Đồ giới hạn — hết dịp bán"); }
      if (owned) el("span", "dc-own", c, `Có ${owned}/${own} · trong kho ${stock}`);
      const row = el("div", "dc-row", c);
      const buy = button("", row, d.story ? "Quà tặng" : formatMoney(d.price), () => this.act.buy(d.id));
      buy.dataset.buy = d.id;
      buy.disabled = owned >= own || this.money() < d.price || !this.decor.onSale(d.id);
      const put = button("primary", row, "Đặt", () => this.act.place(d.id));
      put.dataset.place = d.id;
      put.disabled = stock < 1 || full;
    }
    const row = el("div", "modal-actions", this.body);
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    const arr = button("primary", row, "Sắp xếp", () => this.act.arrange());
    arr.dataset.panel = "arrange";
    arr.disabled = !placed.length;
    this.open();
  }
}

/** Thanh công cụ của chế độ sắp xếp (nằm trên thanh dưới của Master UI, không đổi bố cục HUD). */
export class EditBar {
  readonly el: HTMLElement;
  private label: HTMLElement;
  private flipBtn: HTMLButtonElement;
  private storeBtn: HTMLButtonElement;

  constructor(host: HTMLElement, act: { flip: () => void; store: () => void; done: () => void }) {
    this.el = el("div", "editbar", host);
    this.el.dataset.name = "EditBar";
    this.el.hidden = true;
    this.label = el("p", "editbar-label", this.el);
    const row = el("div", "editbar-row", this.el);
    this.flipBtn = button("", row, "Xoay", act.flip);
    this.flipBtn.dataset.edit = "flip";
    this.storeBtn = button("", row, "Cất đi", act.store);
    this.storeBtn.dataset.edit = "store";
    button("primary", row, "Xong", act.done).dataset.edit = "done";
  }

  get isOpen(): boolean { return !this.el.hidden; }
  show(): void { this.el.hidden = false; this.select(null); }
  hide(): void { this.el.hidden = true; }
  /** Tên món đang chọn (null = chưa chọn). */
  select(name: string | null): void {
    this.label.textContent = name ? `${name}: kéo để dời, hoặc chạm vỉa hè để đặt tới đó` : "Chạm một món đồ trên phố để chọn";
    this.flipBtn.disabled = this.storeBtn.disabled = !name;
  }
}
