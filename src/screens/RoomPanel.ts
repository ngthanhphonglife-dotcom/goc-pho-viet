import { formatMoney } from "../core/GameState";
import { HEALTH, ROOM_ITEMS, type Health } from "../core/Health";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

export interface RoomHooks {
  today(): { day: number; minute: number; money: number };
  nap(): void;
  meal(): void;
  buy(id: string): void;
}

const ROOM_ART = import.meta.env.BASE_URL + "art/room/";
/** Phase 92: vị trí từng món trong tranh phòng (toạ độ trên ảnh 1400x933: giữa, chân, rộng). */
const ROOM_SPOT: Record<string, [number, number, number]> = {
  nem: [420, 770, 340], ke: [690, 655, 190], tranh: [350, 430, 170], den: [925, 628, 62],
  rem: [985, 575, 270], quat: [760, 905, 120], cay: [1110, 900, 150],
};
/** Tranh phòng trọ vẽ tay: căn phòng trống + các món đã sắm xếp chồng lên (ban đêm tối đi, đèn ngủ toả sáng). */
export function roomPic(host: HTMLElement, has: (id: string) => boolean, night: boolean): void {
  host.classList.toggle("night", night);
  const base = img(ROOM_ART + "room.jpg", "rm-base", host, "Phòng trọ");
  base.draggable = false;
  const spots = Object.entries(ROOM_SPOT).filter(([id]) => has(id)).sort((x, y) => x[1][1] - y[1][1]);
  for (const [id, [cx, by, w]] of spots) {
    const m = img(ROOM_ART + id + ".png", "rm-it", host, "");
    m.dataset.roomItem = id; m.draggable = false;
    m.style.left = (cx / 14) + "%"; m.style.top = (by / 9.33) + "%"; m.style.width = (w / 14) + "%";
  }
  if (night && has("den")) {
    const g = el("i", "rm-glow", host);
    g.style.left = (925 / 14) + "%"; g.style.top = (590 / 9.33) + "%";
  }
}

/** Phase 49: bảng Phòng trọ — sức khoẻ, chợp mắt, ăn bữa tử tế, sắm đồ cho phòng. */
export class RoomPanel extends Modal {
  constructor(host: HTMLElement, private health: Health, private h: RoomHooks) { super(host, "Phòng trọ", "Room"); }

  show(): void { this.render(); this.open(); }

  render(): void {
    this.body.replaceChildren();
    const H = this.health, { day, minute, money } = this.h.today();
    const pic = el("div", "rm-pic", this.body);
    roomPic(pic, (id) => H.has(id), minute >= 18 * 60 + 30 || minute < 5 * 60 + 30);
    pic.dataset.room = "pic";
    const bar = el("div", "rm-energy", this.body);
    bar.dataset.room = "energy";
    bar.dataset.tier = H.tier;
    el("strong", "", bar, `Sức khoẻ ${Math.round(H.energy)}/100`);
    const track = el("div", "rm-track", bar);
    el("i", "", track).style.width = Math.round(H.energy) + "%";
    el("span", "", bar, H.tier === "exhausted" ? "Kiệt sức: tay run, pha rất chậm. Nghỉ ngay đi!" : H.tier === "tired" ? "Hơi mệt: pha chậm hơn, khó canh vạch." : "Khoẻ re, pha nhanh tay.");
    // nghỉ ngơi
    const acts = el("div", "rm-acts", this.body);
    const napWhy = H.napBlocked(day, minute);
    const nb = button("primary", acts, `Chợp mắt ${HEALTH.nap.minutes} phút (+${HEALTH.nap.gain + Math.round(H.comfort / 5)}) · còn ${H.napsLeft(day)} lần`, () => this.h.nap());
    nb.dataset.room = "nap"; nb.disabled = !!napWhy; if (napWhy) nb.title = napWhy;
    const mealWhy = H.mealBlocked(day, minute, money);
    const mb = button("primary", acts, `Ăn cơm bình dân ${formatMoney(HEALTH.meal.cost)} (+${HEALTH.meal.gain})`, () => this.h.meal());
    mb.dataset.room = "meal"; mb.disabled = !!mealWhy; if (mealWhy) mb.title = mealWhy;
    if (napWhy) el("span", "rm-why", acts, napWhy);
    if (mealWhy) el("span", "rm-why", acts, mealWhy);
    // sắm đồ cho phòng
    el("h3", "q-section", this.body, `Sắm sửa phòng · tiện nghi ${H.comfort}/${ROOM_ITEMS.reduce((n, i) => n + i.comfort, 0)}`);
    el("p", "note", this.body, `Sáng mai thức dậy: sức khoẻ ${H.morningEnergy(false)}. Phòng tiện nghi thì ngủ ngon, chợp mắt cũng khoẻ hơn.`).dataset.room = "morning";
    const list = el("div", "rm-items", this.body);
    for (const it of ROOM_ITEMS) {
      const own = H.has(it.id);
      const row = el("div", "rm-item" + (own ? " own" : ""), list);
      row.dataset.item = it.id;
      img(ROOM_ART + it.id + ".png", "rm-thumb", row, it.name);
      const t = el("div", "rm-txt", row);
      el("strong", "", t, `${it.name} · +${it.comfort} tiện nghi`);
      el("span", "", t, it.note);
      const b = button(own ? "" : "primary", row, own ? "✓ Đã có" : formatMoney(it.price), () => this.h.buy(it.id));
      b.disabled = own || money < it.price;
    }
    const row = el("div", "modal-actions", this.body);
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
  }
}
