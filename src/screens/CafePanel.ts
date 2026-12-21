import { CAFE_ITEMS, MUSIC, PARTY, PASTRY, WAITER, type Cafe, type CafeItemId } from "../core/Cafe";
import { formatMoney } from "../core/GameState";
import { SPECIALS, type SpecialGuests } from "../core/SpecialGuests";
import { button, el } from "./dom";
import { Modal } from "./screens";
import { insideOn } from "../core/Inside";

const KIND: Record<string, string> = { table: "Bàn ghế", kitchen: "Quầy bánh và bếp", decor: "Trang trí", expand: "Mở rộng quán" };

/** Phase 66: bảng Nâng cấp quán — thêm bàn, tủ bánh, đồ trang trí (chỉ có tác dụng trong quán). */
export class CafePanel extends Modal {
  constructor(host: HTMLElement, private cafe: Cafe, private act: { buy: (id: CafeItemId) => void; enter?: () => void; inside: () => boolean; act: (a: "hire" | "fire" | "music" | "party") => void; day: () => number; minute: () => number; specials?: SpecialGuests }) { super(host, "Nâng cấp quán", "Cafe"); }

  show(): void {
    this.body.replaceChildren();
    el("p", "note", this.body, `Đồ mua ở đây dùng cho quán trong nhà. Hiện có ${this.cafe.tables} bàn (${this.cafe.tables * 2} chỗ ngồi).${this.cafe.pastry ? ` Tủ bánh: khách uống xong hay gọi thêm ${PASTRY.name.toLowerCase()} (${formatMoney(PASTRY.price)}), chạm khách là mang ra ngay.` : ""}`);
    const list = el("div", "staff-list", this.body);
    // Phase 67: đánh giá, phục vụ bàn, đêm nhạc, tiệc sinh nhật
    const r = this.cafe.rating, pct = Math.round((this.cafe.ratingMul - 1) * 100);
    const rate = el("div", "staff-card on", list);
    rate.dataset.cafe = "rating";
    el("strong", "plan-name", rate, `Đánh giá quán: ${r.toFixed(1).replace(".", ",")}★`);
    el("span", "staff-stats", rate, `Khách chấm điểm mỗi tối theo số khách vui, khách bỏ về, bàn bẩn và đồ trang trí. Đánh giá hiện tại làm khách ghé quán ${pct >= 0 ? "đông hơn" : "ít hơn"} ${Math.abs(pct)}%.`);
    el("h3", "cafe-kind", list, "Hoạt động");
    const w = el("div", "staff-card" + (this.cafe.waiter ? " on" : ""), list);
    w.dataset.cafe = "waiter";
    const wt = el("div", "staff-head", w);
    el("strong", "plan-name", wt, `Phục vụ bàn: ${WAITER.name}`);
    if (this.cafe.waiter) el("span", "staff-duty", wt, "Đang thuê");
    el("span", "staff-stats", w, `Chạy bàn trong quán: mang ly có sẵn trên khay và bánh ra bàn, dọn bàn (không pha). Công ${formatMoney(WAITER.wage)} mỗi ngày có vào quán.`);
    button(this.cafe.waiter ? "" : "primary", el("div", "staff-shifts", w), this.cafe.waiter ? "Cho nghỉ" : "Thuê", () => this.act.act(this.cafe.waiter ? "fire" : "hire")).dataset.act = this.cafe.waiter ? "fire" : "hire";
    const m = el("div", "staff-card", list);
    m.dataset.cafe = "music";
    el("strong", "plan-name", m, "Đêm nhạc acoustic");
    el("span", "staff-stats", m, `Mời nhóm nhạc chơi trong quán tối nay 18:00–21:00: khách đông hơn ${Math.round((MUSIC.rateMul - 1) * 100)}%, tip nhiều hơn ${Math.round((MUSIC.tipMul - 1) * 100)}%. Giá ${formatMoney(MUSIC.cost)} một tối.`);
    const why = this.cafe.musicBlocked(this.act.day(), this.act.minute());
    const mb = button("primary", el("div", "staff-shifts", m), `Đặt tối nay ${formatMoney(MUSIC.cost)}`, () => this.act.act("music"));
    mb.dataset.act = "music"; mb.disabled = !!why;
    if (why) el("span", "up-why", m, why);
    const p = this.cafe.party;
    if (p && p.day === this.act.day() && p.done !== "none") {
      const pc = el("div", "staff-card" + (p.accepted ? " on" : ""), list);
      pc.dataset.cafe = "party";
      el("strong", "plan-name", pc, `Tiệc sinh nhật ${PARTY.size} người lúc ${Math.floor(p.minute / 60)}:00`);
      el("span", "staff-stats", pc, p.done === "ok" ? "Đã xong, nhóm khách rất vui." : p.done === "fail" ? "Tiệc không trọn vẹn." : p.started ? "Nhóm khách đang ở trong quán: mang món cho cả nhóm." : `Nhóm bạn đặt trước: tới giờ vào quán, chừa ${PARTY.size} ghế trống; phục vụ đủ cả nhóm thì được thêm ${formatMoney(PARTY.bonus)} và ${PARTY.reputation} uy tín.`);
      if (!p.accepted) button("primary", el("div", "staff-shifts", pc), "Nhận đặt tiệc", () => this.act.act("party")).dataset.act = "party";
    }
    // Phase 70: khách đặc biệt kể chuyện
    const SG = this.act.specials;
    if (SG) {
      el("h3", "cafe-kind", list, "Khách đặc biệt");
      for (const sp of SPECIALS) {
        const n = SG.ch(sp.id), done = n >= 3;
        const c = el("div", "staff-card" + (done ? " on" : ""), list);
        c.dataset.special = sp.id;
        const top = el("div", "staff-head", c);
        el("strong", "plan-name", top, `${sp.name}: ${sp.story}`);
        el("span", "staff-duty", top, done ? "Đã kể hết" : `Chương ${n + 1}/3`);
        el("span", "staff-stats", c, done ? "Kỷ niệm đã dán vào Sổ ảnh." : SG.next(sp.id)!.hint);
      }
    }
    for (const kind of ["table", "kitchen", "decor", "expand"]) {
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
    if (insideOn() && this.act.enter && !this.act.inside()) button("primary", row, "Vào quán", () => { this.close(); this.act.enter!(); }).dataset.panel = "enter";
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
