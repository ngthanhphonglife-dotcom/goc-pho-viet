import { formatMoney } from "../core/GameState";
import { SHIFTS, SHIFT_ORDER, SKILL_MAX, SKILL_NAMES, SKILL_XP, STAFF, STAFF_MAX, STAFF_ORDER_LV, STAFF_STOCK_LV, STAFF_USUAL_LV, type ShiftId, type Staff } from "../core/Staff";
import { button, el, img } from "./dom";
import { Modal } from "./screens";
import { portraitFile } from "../data/portraitIds";

const CHARS = import.meta.env.BASE_URL + "art/chars/";
const hh = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

/** Phase 41: bảng Người phụ quán — tính cách, điểm mạnh, tay nghề, lương, xếp ca. */
export class StaffPanel extends Modal {
  constructor(host: HTMLElement, private staff: Staff, private minute: () => number, private act: { shift: (id: string, sh: ShiftId) => void; mentor?: () => boolean; openMentor?: () => void }) { super(host, "Người phụ quán", "Staff"); }

  show(): void {
    this.body.replaceChildren();
    el("p", "note", this.body, `Người phụ đứng cạnh xe trong ca: tự pha món khách đang chờ và giao ly trên khay cho khách. Chỉ trả công hôm nào họ có làm. Xe nhỏ nên cùng lúc tối đa ${STAFF_MAX} người.`);
    el("p", "note", this.body, `Tay nghề ${STAFF_STOCK_LV} trở lên: rảnh là tự pha sẵn món bán chạy lên khay. Tay nghề ${STAFF_ORDER_LV}: tự nhận đơn giao hàng làm được. Tay nghề ${STAFF_USUAL_LV} trở lên: nhớ món "như mọi khi" của khách quen và chạy qua tạp hoá mua bù hàng sắp hết (chừa lại ít nhất 100.000đ cho chủ). Cứ giao quầy cho họ rồi đi làm nhiệm vụ nhé.`);
    const list = el("div", "staff-list", this.body);
    const duty = new Set(this.staff.onDuty(this.minute()).map((d) => d.id));
    for (const d of STAFF) {
      const sh = this.staff.shiftOf(d.id), lv = this.staff.level(d.id), xp = this.staff.get(d.id).xp, why = this.staff.blocked(d.id);
      const c = el("div", "staff-card" + (sh !== "off" ? " on" : "") + (why ? " locked" : ""), list);
      c.dataset.staff = d.id;
      const top = el("div", "staff-top", c);
      img(CHARS + portraitFile(d.look), "plan-face", top, d.name);
      const info = el("div", "up-info", top);
      const nm = el("div", "staff-head", info);
      el("strong", "plan-name", nm, d.name);
      if (this.staff.cart2Helper() === d.id) el("span", "staff-duty c2", nm, "Trông xe thứ hai");
      else if (duty.has(d.id)) el("span", "staff-duty", nm, "Đang đứng quầy");
      el("span", "up-tier", info, d.trait);
      el("span", "staff-strength", info, "★ " + d.strength);
      // tay nghề
      const sk = el("div", "staff-skill", c);
      sk.dataset.skill = String(lv);
      el("span", "", sk, `Tay nghề ${lv}/${SKILL_MAX}: ${SKILL_NAMES[lv]}`);
      const bar = el("div", "staff-bar", sk);
      const next = SKILL_XP[lv] ?? null, prev = SKILL_XP[lv - 1];
      el("i", "", bar).style.width = next === null ? "100%" : Math.round(((xp - prev) / (next - prev)) * 100) + "%";
      el("span", "staff-stats", c, `Pha một ly khoảng ${Math.round(this.staff.brewTime(d.id))} giây · ${Math.round(Math.min(0.9, d.good + 0.08 * (lv - 1)) * 100)}% ly Tuyệt hảo · Lương ${formatMoney(d.wage)} một ngày, ca nửa ngày ${formatMoney(Math.round(d.wage * 0.6 / 1000) * 1000)}`);
      if (why) el("span", "up-why", c, why);
      // xếp ca
      const row = el("div", "staff-shifts", c);
      for (const id of SHIFT_ORDER) {
        const s = SHIFTS[id];
        const b = button(id === sh ? "primary" : "", row, id === "off" ? s.name : `${s.name} ${hh(s.from)}–${hh(s.to)}`, () => this.act.shift(d.id, id));
        b.dataset.shift = id;
        b.classList.toggle("on", id === sh);
        b.disabled = !!why && id !== "off";
      }
    }
    const row = el("div", "modal-actions", this.body);
    if (this.act.mentor?.()) button("primary", row, "Dạy nghề", () => this.act.openMentor?.()).dataset.panel = "mentor";
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
