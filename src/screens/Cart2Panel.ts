import { BRANCH, CART2, type Cart2 } from "../core/Cart2";
import { formatMoney, type GameStateData } from "../core/GameState";
import { SHIFTS, STAFF, staffDef, type ShiftId, type Staff } from "../core/Staff";
import { ZONES, type ZoneId } from "../data/zones";
import { button, el, img } from "./dom";
import { Modal } from "./screens";
import { portraitFile } from "../data/portraitIds";

const CHARS = import.meta.env.BASE_URL + "art/chars/";
const THUMBS = import.meta.env.BASE_URL + "art/world/zones/";

/** Phase 42: bảng Xe cà phê thứ hai — mua xe, chọn khu đặt xe, giao người trông, sổ bán hàng riêng của xe hai. */
export class Cart2Panel extends Modal {
  constructor(host: HTMLElement, private cart2: Cart2, private staff: Staff, private st: () => Readonly<GameStateData>,
    private act: { buy: (z: ZoneId) => void; zone: (z: ZoneId) => void; helper: (id: string | null) => void; branch: () => void; staff: () => void; shift: (id: string, sh: ShiftId) => void; decorate: () => void }) { super(host, "Xe thứ hai", "Cart2"); }

  /** Sức hút của đồ quanh xe hai (Boot). */
  charm: () => number = () => 0;

  show(): void {
    this.body.replaceChildren();
    const s = this.st(), c = this.cart2;
    if (!c.owned) {
      el("p", "note", this.body, `Đặt ở khu khác, giao người phụ trông. Xe tự bán trong ca, dùng chung kho. Ngày có bán tốn ${formatMoney(CART2.upkeep)}.`);
      const why = c.buyBlocked;
      if (why) el("p", "up-why center", this.body, why).dataset.cart2 = "why";
      el("h3", "q-section", this.body, `Chọn chỗ đặt xe (${formatMoney(CART2.price)})`);
      this.zones(why ? null : (z) => this.act.buy(z), "Mua xe, đặt ở đây");
    } else {
      const z = c.zone!, ids = c.helpers, now = ids.filter((id) => this.staff.working(id, s.minuteOfDay)), hid = now[0] ?? ids[0] ?? null, sh = hid ? this.staff.shiftOf(hid) : "off";
      const head = el("div", "c2-head", this.body);
      img(THUMBS + z.id + ".png", "c2-thumb", head, z.name);
      const hi = el("div", "up-info", head);
      el("strong", "plan-name", hi, `${c.branch ? "Chi nhánh" : "Xe thứ hai"} · ${z.name}`);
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
      if (t?.cups) line(c.branch ? "Thuê chỗ, điện nước (trừ cuối ngày)" : "Giữ xe, điện nước (trừ cuối ngày)", "−" + formatMoney(c.upkeep), "cost");
      if (t?.out) line("Khách về vì hết nguyên liệu", String(t.out), "cost");
      const past = (s.history ?? []).filter((h) => h.cart2).slice(-3);
      if (past.length) el("span", "staff-stats", this.body, "Mấy ngày trước: " + past.map((h) => `Ngày ${h.day}: ${h.cart2!.cups} ly, ${formatMoney(h.cart2!.revenue + h.cart2!.tips)}`).join(" · "));
      // sổ chuỗi: quán chính + chi nhánh, hôm nay và vài ngày gần nhất
      el("h3", "q-section", this.body, "Cộng cả hai nơi");
      const chain = el("div", "sum-money", this.body);
      chain.dataset.cart2 = "chain";
      const cl = (label: string, value: string, cls = "") => { const r = el("div", "sum-line " + cls, chain); el("span", "", r, label); el("strong", "", r, value); };
      const mainToday = (s.today?.revenue ?? 0) + (s.today?.tips ?? 0), brToday = (t?.revenue ?? 0) + (t?.tips ?? 0);
      cl("Quán chính hôm nay", formatMoney(mainToday));
      cl(c.branch ? "Chi nhánh hôm nay" : "Xe thứ hai hôm nay", formatMoney(brToday));
      cl("Cộng lại hôm nay", formatMoney(mainToday + brToday), "total");
      const week = (s.history ?? []).slice(-7);
      if (week.length) {
        const m = week.reduce((a, h) => a + h.revenue + h.tips, 0), b = week.reduce((a, h) => a + (h.cart2 ? h.cart2.revenue + h.cart2.tips - h.cart2.upkeep : 0), 0);
        el("span", "staff-stats", this.body, `${week.length} ngày gần nhất: quán chính ${formatMoney(m)} · ${c.branch ? "chi nhánh" : "xe hai"} lãi ${formatMoney(b)}`).dataset.cart2 = "week";
      }
      // nâng lên chi nhánh
      if (!c.branch) {
        const card = el("div", "plan-card", this.body);
        card.dataset.cart2 = "branch";
        const bi = el("div", "up-info", card);
        el("strong", "plan-name", bi, `Nâng thành chi nhánh (${formatMoney(BRANCH.price)})`);
        el("span", "up-tier", bi, `Khách đông hơn, người trông pha gấp đôi. Thuê chỗ ${formatMoney(BRANCH.upkeep)} mỗi ngày có bán.`);
        const bw = c.branchBlocked;
        if (bw) el("span", "up-why", bi, bw);
        else button("primary", card, "Mở chi nhánh", () => this.act.branch()).dataset.cart2 = "branch-go";
      }
      // người trông
      el("h3", "q-section", this.body, c.branch ? "Người trông chi nhánh" : "Người trông xe");
      const list = el("div", "c2-staff", this.body);
      for (const d of STAFF) {
        const why = this.staff.blocked(d.id), on = ids.includes(d.id);
        const b = button(on ? "primary" : "", list, "", () => this.act.helper(d.id));
        b.dataset.helper = d.id;
        img(CHARS + portraitFile(d.look), "c2-face", b, d.name);
        el("span", "", b, on ? `${d.name} ✓` : d.name);
        b.disabled = !!why;
        if (why) b.title = why;
      }
      // 0.109.0: hai người chia ca ngay tại đây
      if (ids.length < CART2.helpers) el("p", "note", this.body, ids.length ? "Chọn thêm một người để chia ca sáng, chiều tối." : `Chọn tối đa ${CART2.helpers} người, chia ca sáng, chiều tối.`);
      for (const id of ids) {
        const d = staffDef(id)!, row = el("div", "c2-shift", this.body);
        row.dataset.c2shift = id;
        el("strong", "", row, d.name);
        const seg = el("div", "seg", row);
        for (const k of ["sang", "chieu", "ca"] as ShiftId[]) {
          const b = el("button", "seg-btn" + (this.staff.shiftOf(id) === k ? " on" : ""), seg, SHIFTS[k].name);
          b.type = "button"; b.dataset.shift = k;
          b.addEventListener("click", () => this.act.shift(id, k));
        }
      }
      button("small", this.body, "Bảng người phụ quán", () => this.act.staff()).dataset.cart2 = "staff";
      // 0.109.0: trang trí riêng cho xe hai
      const dc = el("div", "plan-card", this.body);
      const di = el("div", "up-info", dc);
      el("strong", "plan-name", di, "Trang trí xe thứ hai");
      el("span", "up-tier", di, this.charm() ? `Đổi màu xe, đặt đồ quanh xe. Sức hút ${this.charm()}: khách ghé nhiều hơn ${this.charm()}%.` : "Đổi màu xe, đặt đồ quanh xe để khách ghé nhiều hơn.");
      button("primary", dc, "Trang trí", () => this.act.decorate()).dataset.cart2 = "decorate";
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
