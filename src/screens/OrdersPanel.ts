import type { Business } from "../core/Business";
import { itemSrc } from "../data/itemIcons";
import { formatMoney } from "../core/GameState";
import { TYPES, type Customers, type Seat } from "../world/Customers";
import { button, el, img } from "./dom";
import { Modal } from "./screens";
import { APP, type Delivery } from "../core/Delivery";
import { portraitFile } from "../data/portraitIds";
import { PARTY, PASTRY, type CafeParty } from "../core/Cafe";

const CHARS = import.meta.env.BASE_URL + "art/chars/";

export interface OrderActions { ready(uid: number): void; brew(uid: number): void; quick(uid: number): void; dismiss(uid: number): void }
/** Phase 44: phần đơn giao hàng (ứng dụng ĂnNgay) ở đầu bảng Đơn hàng. */
export interface DeliveryHooks { delivery: Delivery; now: () => number; text: (items: string[]) => string; join(): void; accept(id: number): void; decline(id: number): void }

/** Phase 51: bàn ghế — khách ngồi lại, gọi thêm, mang ra bàn, dọn bàn. */
export interface TableHooks { seats(): Seat[]; serve(uid: number): void; brew(uid: number): void; quick(uid: number): void }

/** Phase 45: khách quen — tên, mốc thân, chọn món "như mọi khi", mở Sổ tay khách quen. */
export interface RegularHooks { name(id: string): string; tier(id: string): string; guess(uid: number, recipe: string): void; notebook(): void }

/** Bảng Đơn hàng (Phase 8): khách đang chờ; 0.109.0: khách nào đang đứng chờ cũng có nút giao ly / pha ngay, không cần tới lượt. */
export class OrdersPanel extends Modal {
  private timer = 0;
  private sig = "";

  delivery: DeliveryHooks | null = null;
  regulars: RegularHooks | null = null;
  tables: TableHooks | null = null;
  /** 0.101.100: lời đặt tiệc sinh nhật đang chờ trả lời. */
  party: { offer(): CafeParty | null; accept(): void } | null = null;
  constructor(host: HTMLElement, private customers: Customers, private biz: Business, private actions: OrderActions) {
    super(host, "Đơn hàng", "Orders");
  }

  show(): void {
    this.sig = "";
    this.render();
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => { if (this.isOpen) this.render(); else window.clearInterval(this.timer); }, 300);
    this.open();
  }

  /** Vẽ lại nếu danh sách đổi; nếu không chỉ cập nhật thanh kiên nhẫn. */
  render(): void {
    const q = this.customers.queue;
    const front = this.customers.front;
    const D = this.delivery;
    const T = this.tables, seats = T && this.customers.seated.length ? T.seats() : [];   // 0.101.103: không ai đứng lại thì khỏi hiện mục này
    const tsig = seats.length ? seats.map((_, i) => { const c = this.customers.takenBy(i); return this.customers.dirty.has(i) ? "d" : c ? c.state + (c.more ?? "") : "-"; }).join("") : "";
    const offer = this.party?.offer() ?? null;
    const sig = (offer ? "p" : "") + tsig + "#" + q.map((c) => c.uid + c.state + (c.guessed ? "g" : "")).join(",") + "|" + (front?.uid ?? 0) + "|" + this.biz.ready.map((c) => c.recipe).join(",") + "|" + q.map((c) => (this.biz.canMake(this.biz.recipe(c.recipe)) > 0 ? 1 : 0) + (this.biz.mastered(c.recipe) ? "m" : "")).join("") + (front ? this.biz.canMake(this.biz.recipe(front.recipe)) : 0)
      + "|" + (D ? `${D.delivery.on}${D.delivery.joinBlocked ?? ""}${D.delivery.open.map((o) => o.id + o.state).join(",")}${D.now()}` : "");
    if (sig === this.sig) {
      for (const c of [...q, ...this.customers.seated]) {
        const bar = this.body.querySelector<HTMLElement>(`[data-order="${c.uid}"] .ord-bar i, [data-tablecu="${c.uid}"] .ord-bar i`);
        if (bar) bar.style.width = Math.max(0, (c.patience / c.max) * 100).toFixed(0) + "%";
      }
      return;
    }
    this.sig = sig;
    this.body.replaceChildren();
    if (offer) {
      const box = el("div", "dl-box", this.body);
      box.dataset.party = "offer";
      el("strong", "dl-app", el("div", "dl-head", box), `Tiệc sinh nhật ${PARTY.size} người lúc ${Math.floor(offer.minute / 60)}:00`);
      el("p", "dl-note", box, `Phục vụ đủ ${PARTY.size} người: +${formatMoney(PARTY.bonus)}, +${PARTY.reputation} uy tín.`);
      button("primary", box, "Nhận đặt tiệc", () => this.party!.accept()).dataset.party = "accept";
    }
    if (D) this.renderDelivery(D);
    el("p", "ord-count", this.body, q.length ? `${q.length} khách đang ghé quán` : "Chưa có khách, pha sẵn vài ly nhé!");
    const list = el("div", "ord-list", this.body);
    q.forEach((c, i) => {
      const r = this.biz.recipe(c.recipe);
      const isFront = front === c, here = c.state === "waiting";
      const R = c.reg ? this.regulars : null;
      const hidden = !!c.usual && !c.guessed;
      const row = el("div", "ord-row" + (isFront ? " front" : "") + (c.state === "arriving" ? " coming" : ""), list);
      row.dataset.order = String(c.uid);
      img(CHARS + portraitFile(c.look), "ord-face", row);
      const info = el("div", "ord-info", row);
      const head = el("div", "ord-head", info);
      el("strong", "", head, `${i + 1}. ${R ? R.name(c.reg!) : TYPES[c.type].name}`);
      if (R) el("span", "ord-reg", head, R.tier(c.reg!)).dataset.reg = c.reg!;
      if (!hidden) el("span", "ord-price", head, formatMoney(r.price));
      const drink = el("div", "ord-drink" + (hidden ? " usual" : ""), info);
      if (hidden) el("span", "", drink, "“Như mọi khi nha!”" + (c.state === "arriving" ? " · đang tới…" : ""));
      else {
        img(itemSrc(r.icon), "", drink);
        const dn = el("span", "", drink, r.name + (c.state === "arriving" ? " · đang tới…" : ""));
        if (r.custom) dn.dataset.notr = "1";   // tên món người chơi tự đặt
      }
      const bar = el("div", "ord-bar", info);
      el("i", "", bar).style.width = Math.max(0, (c.patience / c.max) * 100).toFixed(0) + "%";
      if (here && hidden && R) {
        // Phase 45: nhớ xem khách quen hay uống gì
        const box = el("div", "ord-usual", row);
        el("span", "ord-ask", box, "Món gì nhỉ?");
        const opts = el("div", "ord-guess", box);
        for (const o of this.biz.openRecipes) {
          const b = button("", opts, "", () => R.guess(c.uid, o.id));
          b.dataset.guess = o.id;
          img(itemSrc(o.icon), "", b);
          el("span", "", b, o.name);
        }
        const acts = el("div", "ord-actions", box);
        button("small", acts, "Giở sổ tay", () => R.notebook()).dataset.serve = "notebook";
        button("", acts, "Hết món", () => this.actions.dismiss(c.uid)).dataset.serve = "dismiss";
      } else if (here) {
        const acts = el("div", "ord-actions", row);
        const has = this.biz.ready.some((x) => x.recipe === c.recipe);
        row.classList.toggle("has", has);
        const can = this.biz.canMake(r) > 0;
        // 0.113.0: món đã quen tay thì pha một chạm; vẫn có nút tự pha để làm ly Tuyệt hảo
        if (can && !has && this.biz.mastered(c.recipe)) {
          const k = button("primary", acts, "Pha nhanh", () => { k.disabled = true; k.classList.add("busy"); this.actions.quick(c.uid); });
          k.dataset.serve = "quick";
          button("", acts, "Tự pha", () => this.actions.brew(c.uid)).dataset.serve = "brew";
          if (isFront) button("", acts, "Hết món", () => this.actions.dismiss(c.uid)).dataset.serve = "dismiss";
          return;
        }
        if (!isFront) {   // khách đứng sau: một nút đúng việc cho gọn
          const b = button("primary", acts, has ? "Giao ly pha sẵn" : can ? "Pha ngay" : "Thiếu nguyên liệu", () => (has ? this.actions.ready(c.uid) : this.actions.brew(c.uid)));
          b.dataset.serve = has ? "ready" : "brew";
          b.disabled = !has && !can;
          return;
        }
        const b1 = button("primary", acts, "Giao ly pha sẵn", () => this.actions.ready(c.uid));
        b1.dataset.serve = "ready";
        b1.disabled = !has;
        const b2 = button("primary", acts, can ? "Pha ngay" : "Thiếu nguyên liệu", () => this.actions.brew(c.uid));
        b2.dataset.serve = "brew";
        b2.disabled = !can;
        button("", acts, "Hết món", () => this.actions.dismiss(c.uid)).dataset.serve = "dismiss";
      }
    });
    if (T && seats.length) this.renderTables(T, seats);
    const row = el("div", "modal-actions", this.body);
    if (this.regulars) button("", row, "Sổ tay khách quen", () => this.regulars!.notebook()).dataset.orders = "notebook";
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
  }

  /** Phase 51: bàn ghế — mỗi chỗ ngồi: trống, có khách, khách gọi thêm, hoặc còn ly bẩn. */
  private renderTables(T: TableHooks, seats: Seat[]): void {
    el("h3", "q-section", this.body, "Khách đứng uống cạnh xe");
    const list = el("div", "tb-list", this.body);
    seats.forEach((_, i) => {
      const cu = this.customers.takenBy(i);
      if (!cu) return;
      const row = el("div", "tb-row" + (cu.more ? " ask" : " busy"), list);
      row.dataset.seat = String(i);
      el("strong", "tb-no", row, `Khách ${i + 1}`);
      if (cu.more) {
        const r = this.biz.recipe(cu.more);
        const info = el("div", "tb-txt", row);
        info.dataset.tablecu = String(cu.uid);
        const d = el("span", "ord-drink", info);
        img(itemSrc(r.icon), "", d);
        el("span", "", d, cu.party ? `Tiệc sinh nhật: ${r.name}` : `Gọi thêm: ${r.name}`);
        const bar = el("div", "ord-bar", info);
        el("i", "", bar).style.width = Math.max(0, (cu.patience / cu.max) * 100).toFixed(0) + "%";
        const acts = el("div", "tb-acts", row), cake = cu.more === PASTRY.id;
        const b1 = button("primary", acts, cake ? "Đưa bánh" : "Đưa ly", () => T.serve(cu.uid));
        b1.dataset.table = "serve";
        b1.disabled = !cake && !this.biz.ready.some((x) => x.recipe === cu.more);
        if (cake) return;   // bánh có sẵn trong tủ, không phải pha
        const fast = this.biz.mastered(cu.more) && this.biz.canMake(r) > 0;
        const b2 = button("", acts, fast ? "Pha nhanh" : "Pha", () => (fast ? T.quick(cu.uid) : T.brew(cu.uid)));
        b2.dataset.table = "brew";
        b2.disabled = this.biz.canMake(r) < 1;
      } else el("span", "tb-txt", row, cu.state === "toSeat" ? "Khách đang bước sang một bên" : "Khách đang đứng uống");
    });
  }

  /** Phase 44: đơn giao hàng — đăng ký bán trên ứng dụng; đơn mới (nhận / từ chối); đơn đã nhận (còn bao lâu shipper tới, khay đã có mấy món); shipper đang chờ. */
  private renderDelivery(D: DeliveryHooks): void {
    const box = el("div", "dl-box", this.body);
    box.dataset.delivery = "box";
    const head = el("div", "dl-head", box);
    el("strong", "dl-app", head, APP.name);
    const del = D.delivery;
    if (!del.on) {
      el("span", "dl-sub", head, "Ứng dụng giao đồ ăn");
      el("p", "dl-note", box, `Khách đặt qua ${APP.name}, shipper tới lấy. Phí ${Math.round(APP.fee * 100)}% tiền món.`);
      const why = del.joinBlocked;
      if (why) el("span", "up-why", box, why);
      const b = button("primary", box, "Đăng ký bán (miễn phí)", () => D.join());
      b.dataset.delivery = "join";
      b.disabled = !!why;
      return;
    }
    const rt = del.rating;
    el("span", "dl-sub", head, rt === null ? "Chưa có đánh giá" : `★ ${rt.toLocaleString("vi-VN")} · ${del.ratingCount} đánh giá`).dataset.delivery = "rating";
    const list = del.open;
    if (!list.length) { el("p", "dl-note", box, "Chưa có đơn. Có đơn mới sẽ báo \"Ting!\"."); return; }
    const now = D.now(), tray = new Map<string, number>();
    for (const c of this.biz.ready) tray.set(c.recipe, (tray.get(c.recipe) ?? 0) + 1);
    const hh = (abs: number) => { const m = ((abs % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
    for (const o of list) {
      const row = el("div", "dl-order " + o.state, box);
      row.dataset.dorder = String(o.id);
      const icons = el("div", "dl-items", row);
      for (const id of o.items) img(itemSrc(this.biz.recipe(id).icon), "", icons, this.biz.recipe(id).name);
      const info = el("div", "dl-info", row);
      el("strong", "", info, `Đơn #${o.id}: ${D.text(o.items)}`);
      const left = new Map(tray);
      const ready = o.items.filter((r) => { const n = left.get(r) ?? 0; if (n > 0) { left.set(r, n - 1); return true; } return false; }).length;
      if (o.state === "offer") {
        el("span", "dl-when", info, `Shipper tới lấy lúc ${hh(o.pickup)} · hết hạn nhận sau ${Math.max(0, APP.offer - (now - o.offerAt))} phút`);
        const acts = el("div", "ord-actions", row);
        button("primary", acts, "Nhận đơn", () => D.accept(o.id)).dataset.delivery = "accept";
        button("", acts, "Từ chối", () => D.decline(o.id)).dataset.delivery = "decline";
      } else if (o.state === "accepted") {
        el("span", "dl-when", info, `Shipper tới lúc ${hh(o.pickup)} (còn ${Math.max(0, o.pickup - now)} phút) · khay đã có ${ready}/${o.items.length} món`);
      } else {
        el("span", "dl-when wait", info, `Shipper đang chờ ở quầy (${Math.max(0, now - o.pickup)}/${APP.wait} phút) · khay có ${ready}/${o.items.length} món`);
      }
    }
  }
}
