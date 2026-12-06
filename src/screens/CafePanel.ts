import { CAFE_ITEMS, PASTRY, type Cafe, type CafeItemId } from "../core/Cafe";
import { formatMoney } from "../core/GameState";
import { button, el } from "./dom";
import { Modal } from "./screens";

const KIND: Record<string, string> = { table: "Bàn ghế", kitchen: "Quầy bánh", decor: "Trang trí" };

/** Phase 66: bảng Nâng cấp quán — thêm bàn, tủ bánh, đồ trang trí (chỉ có tác dụng trong quán). */
export class CafePanel extends Modal {
  constructor(host: HTMLElement, private cafe: Cafe, private act: { buy: (id: CafeItemId) => void; enter?: () => void; inside: () => boolean }) { super(host, "Nâng cấp quán", "Cafe"); }

  show(): void {
    this.body.replaceChildren();
    el("p", "note", this.body, `Đồ mua ở đây dùng cho quán trong nhà. Hiện có ${this.cafe.tables} bàn (${this.cafe.tables * 2} chỗ ngồi).${this.cafe.pastry ? ` Tủ bánh: khách uống xong hay gọi thêm ${PASTRY.name.toLowerCase()} (${formatMoney(PASTRY.price)}), chạm khách là mang ra ngay.` : ""}`);
    const list = el("div", "staff-list", this.body);
    for (const kind of ["table", "kitchen", "decor"]) {
      el("h3", "cafe-kind", list, KIND[kind]);
      for (const it of CAFE_ITEMS.filter((i) => i.kind === kind)) {
        const why = this.cafe.blocked(it.id), owned = this.cafe.has(it.id);
        const c = el("div", "staff-card" + (owned ? " on" : "") + (why && !owned ? " locked" : ""), list);
        c.dataset.cafe = it.id;
        const top = el("div", "staff-head", c);
        el("strong", "plan-name", top, it.name);
        if (owned) el("span", "staff-duty", top, "Đã có");
        el("span", "staff-stats", c, it.desc);
        if (!owned) {
          const row = el("div", "staff-shifts", c);
          const b = button("primary", row, `Mua ${formatMoney(it.cost)}`, () => this.act.buy(it.id));
          b.dataset.buy = it.id;
          b.disabled = !!why;
          if (why) el("span", "up-why", c, why);
        }
      }
    }
    const row = el("div", "modal-actions", this.body);
    if (this.act.enter && !this.act.inside()) button("primary", row, "Vào quán", () => { this.close(); this.act.enter!(); }).dataset.panel = "enter";
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
