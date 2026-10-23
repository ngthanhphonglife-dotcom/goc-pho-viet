import { CART2, type Cart2 } from "../core/Cart2";
import { formatMoney, type GameStateData } from "../core/GameState";
import { SHIFTS, STAFF, type Staff } from "../core/Staff";
import { ZONES, type ZoneId } from "../data/zones";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const CHARS = import.meta.env.BASE_URL + "art/chars/";
const THUMBS = import.meta.env.BASE_URL + "art/world/zones/";

/** Phase 42: bảng Xe cà phê thứ hai — mua xe, chọn khu đặt xe, giao người trông, sổ bán hàng riêng của xe hai. */
export class Cart2Panel extends Modal {
  constructor(host: HTMLElement, private cart2: Cart2, private staff: Staff, private st: () => Readonly<GameStateData>,
    private act: { buy: (z: ZoneId) => void; zone: (z: ZoneId) => void; helper: (id: string | null) => void; staff: () => void }) { super(host, "Xe thứ hai", "Cart2"); }

  show(): void {
    this.body.replaceChildren();
    const s = this.st(), c = this.cart2;
    if (!c.owned) {
      el("p", "note", this.body, `Mua thêm một xe cà phê nhỏ, đặt ở khu khác và giao cho người phụ trông. Trong ca của người trông, xe tự bán theo lượng khách của khu, dùng chung nguyên liệu trong kho. Mỗi ngày có bán tốn ${formatMoney(CART2.upkeep)} giữ xe, điện nước.`);
      const why = c.buyBlocked;
      if (why) el("p", "up-why center", this.body, why).dataset.cart2 = "why";
      el("h3", "q-section", this.body, `Chọn chỗ đặt xe (${formatMoney(CART2.price)})`);
      this.zones(why ? null : (z) => this.act.buy(z), "Mua xe, đặt ở đây");
    } else {
      const z = c.zone!, hid = c.helper, sh = hid ? this.staff.shiftOf(hid) : "off";
      const head = el("div", "c2-head", this.body);
      img(THUMBS + z.id + ".png", "c2-thumb", head, z.name);
      const hi = el("div", "up-info", head);
      el("strong", "plan-name", hi, `Xe thứ hai · ${z.name}`);
      const on = hid && this.staff.working(hid, s.minuteOfDay);
      el("span", "up-tier", hi, !hid ? "Chưa ai trông: xe đang nghỉ." : on ? `Đang bán, ${STAFF.find((d) => d.id === hid)!.name} trông (${SHIFTS[sh].name.toLowerCase()}).` : `${STAFF.find((d) => d.id === hid)!.name} trông, ngoài giờ ca (${SHIFTS[sh].name.toLowerCase()}).`).dataset.cart2 = "status";
      el("span", "map-sell", hi, z.stall!.note);
      // sổ bán hàng hôm nay của xe hai
      const t = s.today?.cart2;
      const book = el("div", "sum-money", this.body);
      book.dataset.cart2 = "today";
      const line = (label: string, value: string, cls = "") => { const r = el("div", "sum-line " + cls, book); el("span", "", r, label); el("strong", "", r, value); };
      line("Hôm nay đã bán", `${t?.cups ?? 0} ly`);
      line("Doanh thu", formatMoney(t?.revenue ?? 0));
      line("Tiền tip", formatMoney(t?.tips ?? 0));
      if (t?.cups) line("Giữ xe, điện nước (trừ cuối ngày)", "−" + formatMoney(CART2.upkeep), "cost");
      if (t?.out) line("Khách về vì hết nguyên liệu", String(t.out), "cost");
      const past = (s.history ?? []).filter((h) => h.cart2).slice(-3);
      if (past.length) el("span", "staff-stats", this.body, "Mấy ngày trước: " + past.map((h) => `Ngày ${h.day}: ${h.cart2!.cups} ly, ${formatMoney(h.cart2!.revenue + h.cart2!.tips)}`).join(" · "));
      // người trông
      el("h3", "q-section", this.body, "Người trông xe");
      const list = el("div", "c2-staff", this.body);
      for (const d of STAFF) {
        const why = this.staff.blocked(d.id);
        const b = button(d.id === hid ? "primary" : "", list, "", () => this.act.helper(d.id === hid ? null : d.id));
        b.dataset.helper = d.id;
        img(CHARS + "portrait_" + d.look + ".svg", "c2-face", b, d.name);
        el("span", "", b, d.id === hid ? `${d.name} ✓` : d.name);
        b.disabled = !!why;
        if (why) b.title = why;
      }
      button("small", this.body, "Xếp ca người phụ", () => this.act.staff()).dataset.cart2 = "staff";
      el("h3", "q-section", this.body, "Dời xe hai");
      this.zones((zid) => this.act.zone(zid), "Dời tới đây", z.id);
    }
    const row = el("div", "modal-actions", this.body);
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }

  /** Danh sách khu đặt xe được. */
  private zones(pick: ((z: ZoneId) => void) | null, label: string, here?: ZoneId): void {
    const list = el("div", "plan-list", this.body);
    for (const z of ZONES) {
      if (!z.stall) continue;
      const why = z.id === here ? "Xe hai đang ở đây" : this.cart2.zoneBlocked(z.id);
      const card = el("div", "plan-card" + (z.id === here ? " on" : why ? " later" : ""), list);
      card.dataset.c2zone = z.id;
      const info = el("div", "up-info", card);
      el("strong", "plan-name", info, z.name);
      el("span", "up-tier", info, z.stall.note);
      if (why) el("span", "up-why", info, why);
      else if (pick) button("primary", card, label, () => pick(z.id)).dataset.c2go = z.id;
    }
  }
}
