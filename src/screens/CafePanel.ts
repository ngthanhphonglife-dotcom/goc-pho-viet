import { CAFE_ITEMS, MUSIC, PARTY, PASTRY, WAITER, type Cafe, type CafeItemId } from "../core/Cafe";
import { formatMoney } from "../core/GameState";
import { SPECIALS, type SpecialGuests } from "../core/SpecialGuests";
import { itemSrc } from "../data/itemIcons";
import { portraitFile } from "../data/portraitIds";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const CHARS = import.meta.env.BASE_URL + "art/chars/";
export type CafeAct = "hire" | "fire" | "music" | "party";

/** 0.101.100: bảng Dịch vụ quán — phục vụ bàn, đêm nhạc, tiệc sinh nhật, tủ bánh, bếp gas mini; và chuyện khách đặc biệt. Mở từ Nâng cấp quầy. */
export class CafePanel extends Modal {
  constructor(host: HTMLElement, private cafe: Cafe, private act: { buy: (id: CafeItemId) => void; act: (a: CafeAct) => void; day: () => number; minute: () => number; money: () => number; back: () => void; specials?: SpecialGuests }) { super(host, "Dịch vụ quán", "Cafe"); }

  private item(list: HTMLElement, id: string, src: string, name: string, on: boolean, badge = ""): HTMLElement {
    const c = el("div", "staff-card" + (on ? " on" : ""), list);
    c.dataset.cafe = id;
    const top = el("div", "staff-top", c);
    img(src, "plan-face", top, name);
    const info = el("div", "up-info", top);
    const h = el("div", "staff-head", info);
    el("strong", "plan-name", h, name);
    if (badge) el("span", "staff-duty", h, badge);
    return c;
  }
  private say(c: HTMLElement, text: string): void { el("span", "staff-stats", c.querySelector<HTMLElement>(".up-info")!, text); }
  private go(c: HTMLElement, text: string, act: string, why: string | null, primary: boolean, on: () => void): void {
    const b = button(primary ? "primary" : "", el("div", "staff-shifts", c), text, on);
    b.dataset.act = act;
    b.disabled = !!why;
    if (why) el("span", "up-why", c, why);
  }

  show(): void {
    this.body.replaceChildren();
    const C = this.cafe, day = this.act.day(), min = this.act.minute();
    el("p", "note", this.body, `Mấy thứ làm góc cà phê vỉa hè xôm hơn. Đang có ${formatMoney(this.act.money())}, khách đứng uống cạnh xe được ${C.seats()} người.`);
    const list = el("div", "staff-list", this.body);
    const p = C.party;
    if (p && p.day === day && p.done !== "none") {
      const live = !p.done && (p.accepted || min < p.minute);
      if (live || p.done) {
        const c = this.item(list, "party", itemSrc("food_banhngot"), `Tiệc sinh nhật ${PARTY.size} người lúc ${Math.floor(p.minute / 60)}:00`, p.accepted, p.done === "ok" ? "Đã xong" : p.accepted && !p.done ? "Đã nhận" : "");
        this.say(c, p.done === "ok" ? "Đã xong, nhóm khách rất vui." : p.done === "fail" ? "Tiệc không trọn vẹn." : p.started ? "Nhóm khách đang đứng cạnh xe: mang món cho cả nhóm." : `Tới giờ nhóm bạn ra đứng cạnh xe rồi gọi món. Phục vụ đủ ${PARTY.size} người thì được thêm ${formatMoney(PARTY.bonus)} và ${PARTY.reputation} uy tín.`);
        if (!p.accepted && !p.done) this.go(c, "Nhận đặt tiệc", "party", null, true, () => this.act.act("party"));
      }
    }
    const w = this.item(list, "waiter", CHARS + portraitFile(WAITER.look), `Phục vụ: ${WAITER.name}`, C.waiter, C.waiter ? "Đang thuê" : "");
    this.say(w, `Chạy quanh xe: mang bánh và ly có sẵn trên khay cho khách đứng uống gọi thêm (không pha). Công ${formatMoney(WAITER.wage)} mỗi ngày có làm.`);
    this.go(w, C.waiter ? "Cho nghỉ" : "Thuê", C.waiter ? "fire" : "hire", C.waiter ? null : C.waiterBlocked, !C.waiter, () => this.act.act(C.waiter ? "fire" : "hire"));
    const booked = C.musicBlocked(day, min) === "Hôm nay đã đặt";
    const m = this.item(list, "music", import.meta.env.BASE_URL + "art/sync/stage.png", "Đêm nhạc acoustic", booked, booked ? "Đã đặt tối nay" : "");
    this.say(m, `Dựng bục hát cạnh xe tối nay 18:00–21:00: khách đông hơn ${Math.round((MUSIC.rateMul - 1) * 100)}%, tip nhiều hơn ${Math.round((MUSIC.tipMul - 1) * 100)}%. Mưa thì tạm nghỉ, mưa cả tối thì trả lại tiền.`);
    if (!booked) this.go(m, `Đặt tối nay ${formatMoney(MUSIC.cost)}`, "music", C.musicBlocked(day, min), true, () => this.act.act("music"));
    for (const it of CAFE_ITEMS) {
      const own = C.has(it.id), c = this.item(list, it.id, itemSrc(it.icon), it.name, own, own ? "Đã có" : "");
      this.say(c, it.desc + (it.id === "pastry" ? ` Mỗi phần ${formatMoney(PASTRY.price)}.` : ""));
      if (!own) { this.go(c, `Mua ${formatMoney(it.cost)}`, "buy", C.blocked(it.id), true, () => this.act.buy(it.id)); c.querySelector<HTMLElement>("[data-act]")!.dataset.buy = it.id; }
    }
    // Phase 70: khách đặc biệt kể chuyện (ghé xe từ 0.101.99)
    const SG = this.act.specials;
    if (SG) {
      el("h3", "cafe-kind", this.body, "Khách đặc biệt");
      const sl = el("div", "staff-list", this.body);
      for (const sp of SPECIALS) {
        const n = SG.ch(sp.id), done = n >= 3;
        const c = this.item(sl, "sp-" + sp.id, CHARS + portraitFile(sp.look), `${sp.name}: ${sp.story}`, done, done ? "Đã kể hết" : `Chương ${n + 1}/3`);
        c.dataset.special = sp.id;
        this.say(c, done ? "Kỷ niệm đã dán vào Sổ ảnh." : SG.next(sp.id)!.hint);
      }
    }
    const row = el("div", "modal-actions", this.body);
    button("", row, "‹ Nâng cấp quầy", () => { this.close(); this.act.back(); }).dataset.panel = "upgrade";
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
