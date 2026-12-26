import { formatMoney } from "../core/GameState";
import { HELPER, PROJECTS, PROJECT_RATE, PROJECT_REP, type Plans } from "../core/Plans";
import { button, el, img } from "./dom";
import { Modal } from "./screens";
import {  } from "../data/portraitIds";

const CHARS = import.meta.env.BASE_URL + "art/chars/";

/** Bảng Kế hoạch lớn: nhờ Mai phụ bán + góp sức cho phố. */
export class PlansPanel extends Modal {
  constructor(host: HTMLElement, private plans: Plans, private money: () => number, private act: { helper: (on: boolean) => void; fund: (id: string) => void; staff: () => void; cart2: () => void; dream?: () => void; dreamOn?: () => boolean }) { super(host, "Kế hoạch lớn", "Plans"); }

  show(): void {
    this.body.replaceChildren();
    const head = el("div", "up-head", this.body);
    el("strong", "up-stall", head, "Việc lớn cho quán và cho phố");
    el("span", "up-money", head, "Đang có: " + formatMoney(this.money())).dataset.plan = "money";

    el("h3", "q-section", this.body, "Người phụ quán");
    const st = el("div", "plan-card", this.body);
    st.dataset.plan = "staff";
    const si = el("div", "up-info", st);
    el("strong", "plan-name", si, "Tuyển và xếp ca người phụ");
    el("span", "up-tier", si, "Mai, Tú, Ngân, chị Hạnh: mỗi người một tính cách, một điểm mạnh. Trong ca họ pha phụ và giao ly cho khách.");
    button("primary", st, "Xem người phụ", () => this.act.staff()).dataset.plan = "staff-open";
    const c2 = el("div", "plan-card", this.body);
    c2.dataset.plan = "cart2";
    const ci = el("div", "up-info", c2);
    el("strong", "plan-name", ci, "Xe cà phê thứ hai");
    el("span", "up-tier", ci, "Mua thêm một xe nhỏ đặt ở khu khác, giao người phụ trông; sổ bán hàng tách riêng từng xe.");
    button("primary", c2, "Xem xe thứ hai", () => this.act.cart2()).dataset.plan = "cart2-open";
    if (this.act.dream && (this.act.dreamOn?.() ?? true)) {
      // Phase 50: giấc mơ có mặt bằng
      const dr = el("div", "plan-card", this.body);
      dr.dataset.plan = "dream";
      const di = el("div", "up-info", dr);
      el("strong", "plan-name", di, "Giấc mơ: quán có chỗ ngồi");
      el("span", "up-tier", di, "Thuê mặt bằng cho thuê giữa phố, sửa sang rồi khai trương: khách đông hơn, chờ lâu hơn.");
      button("primary", dr, "Xem mặt bằng", () => this.act.dream!()).dataset.plan = "dream-open";
    }
    const h = el("div", "plan-card" + (this.plans.helper ? " on" : ""), this.body);
    h.dataset.plan = "helper";
    img(CHARS + "portrait_mai.png", "plan-face", h, "Mai");
    const hi = el("div", "up-info", h);
    el("strong", "plan-name", hi, "Nhờ Mai phụ bán");
    el("span", "up-tier", hi, `Mai tự giao ly pha sẵn trên khay cho khách đang chờ. Trả công ${formatMoney(HELPER.wage)} cho mỗi ngày Mai có giao ly.`);
    const why = this.plans.helperBlocked;
    if (why) el("span", "up-why", hi, why);
    const hb = button(this.plans.helper ? "" : "primary", h, this.plans.helper ? "Cho Mai nghỉ" : "Nhờ Mai", () => this.act.helper(!this.plans.helper));
    hb.dataset.plan = "helper-toggle";
    hb.disabled = !!why;

    el("h3", "q-section", this.body, `Góp sức cho phố (${this.plans.done.length}/${PROJECTS.length})`);
    el("p", "note", this.body, `Làm lần lượt từng công trình. Mỗi công trình: +${PROJECT_REP} uy tín và khách ghé đông hơn ${Math.round(PROJECT_RATE * 100)}%.`);
    const list = el("div", "plan-list", this.body);
    for (const p of PROJECTS) {
      const b = this.plans.blocked(p.id);
      const c = el("div", "plan-card" + (b === "done" ? " done" : b === "order" ? " later" : ""), list);
      c.dataset.project = p.id;
      const info = el("div", "up-info", c);
      el("strong", "plan-name", info, p.name);
      el("span", "up-tier", info, p.desc);
      if (b === "rep" || b === "money") el("span", "up-why", info, this.plans.blockedText(p.id));
      if (b === "done") el("span", "up-done", c, "✓ Xong");
      else {
        const btn = button("primary", c, formatMoney(p.cost), () => this.act.fund(p.id));
        btn.dataset.fund = p.id;
        btn.disabled = b !== null;
      }
    }
    const row = el("div", "modal-actions", this.body);
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
