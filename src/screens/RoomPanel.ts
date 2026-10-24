import { formatMoney } from "../core/GameState";
import { HEALTH, ROOM_ITEMS, type Health } from "../core/Health";
import { button, el } from "./dom";
import { Modal } from "./screens";

export interface RoomHooks {
  today(): { day: number; minute: number; money: number };
  nap(): void;
  meal(): void;
  buy(id: string): void;
}

/** Vẽ căn phòng trọ bằng SVG (vẽ bằng mã): tường, sàn gỗ, cửa sổ, chỗ ngủ và các món đã sắm. */
export function roomSvg(has: (id: string) => boolean, night: boolean): string {
  const O = "#4b2e2e";
  const p: string[] = [];
  p.push(`<rect width="360" height="240" fill="${night ? "#d9c7a6" : "#f3e2c7"}"/>`);
  p.push(`<rect y="168" width="360" height="72" fill="#c8945e"/>`);
  for (let i = 0; i < 6; i++) p.push(`<line x1="0" y1="${178 + i * 12}" x2="360" y2="${178 + i * 12}" stroke="#a87545" stroke-width="2"/>`);
  p.push(`<rect y="164" width="360" height="6" fill="#8a5a33"/>`);
  // cửa sổ
  p.push(`<rect x="218" y="34" width="100" height="78" rx="4" fill="${night ? "#2a3560" : "#bfe3f2"}" stroke="${O}" stroke-width="4"/>`);
  p.push(`<line x1="268" y1="34" x2="268" y2="112" stroke="${O}" stroke-width="3"/><line x1="218" y1="73" x2="318" y2="73" stroke="${O}" stroke-width="3"/>`);
  if (night) p.push(`<circle cx="298" cy="54" r="9" fill="#fff3c4"/>`);
  if (has("rem")) p.push(`<path d="M210 28 h24 q-6 40 2 92 h-26 z" fill="#d9463b" stroke="${O}" stroke-width="3"/><path d="M326 28 h-24 q6 40 -2 92 h26 z" fill="#d9463b" stroke="${O}" stroke-width="3"/><rect x="206" y="24" width="124" height="7" rx="3" fill="${O}"/>`);
  // chỗ ngủ: chiếu cũ hoặc nệm mới
  if (has("nem")) p.push(`<rect x="22" y="146" width="150" height="34" rx="10" fill="#f6eadf" stroke="${O}" stroke-width="4"/><rect x="22" y="140" width="150" height="14" rx="7" fill="#7fb2d9" stroke="${O}" stroke-width="3"/><rect x="30" y="128" width="40" height="18" rx="8" fill="#fff" stroke="${O}" stroke-width="3"/>`);
  else p.push(`<rect x="22" y="170" width="150" height="14" rx="3" fill="#e6c98a" stroke="${O}" stroke-width="3"/><line x1="40" y1="172" x2="40" y2="182" stroke="#b9934f" stroke-width="2"/><line x1="80" y1="172" x2="80" y2="182" stroke="#b9934f" stroke-width="2"/><line x1="120" y1="172" x2="120" y2="182" stroke="#b9934f" stroke-width="2"/><rect x="30" y="160" width="36" height="12" rx="5" fill="#fff" stroke="${O}" stroke-width="3"/>`);
  // tranh
  if (has("tranh")) p.push(`<rect x="60" y="40" width="70" height="52" fill="#fffaf1" stroke="${O}" stroke-width="4"/><path d="M66 84 l18 -22 l14 14 l10 -10 l16 18 z" fill="#3d9a5b"/><circle cx="112" cy="54" r="7" fill="#f2b544"/>`);
  // kệ sách
  if (has("ke")) p.push(`<rect x="150" y="70" width="52" height="8" fill="#8a5a33" stroke="${O}" stroke-width="2"/>` + [0, 1, 2, 3, 4].map((i) => `<rect x="${154 + i * 9}" y="${52 + (i % 2) * 4}" width="7" height="${18 - (i % 2) * 4}" fill="${["#d9463b", "#3d7fb3", "#f2b544", "#3d9a5b", "#9b59b6"][i]}" stroke="${O}" stroke-width="1.5"/>`).join(""));
  // bàn nhỏ + đèn ngủ
  p.push(`<rect x="196" y="140" width="70" height="8" fill="#a87545" stroke="${O}" stroke-width="3"/><rect x="202" y="148" width="6" height="22" fill="#8a5a33"/><rect x="254" y="148" width="6" height="22" fill="#8a5a33"/>`);
  if (has("den")) p.push(`${night ? `<circle cx="230" cy="118" r="34" fill="#ffd98a" opacity="0.45"/>` : ""}<path d="M218 112 h24 l-6 -18 h-12 z" fill="#ffe08a" stroke="${O}" stroke-width="3"/><rect x="228" y="112" width="4" height="22" fill="${O}"/><rect x="220" y="132" width="20" height="6" rx="2" fill="${O}"/>`);
  else p.push(`<rect x="214" y="126" width="18" height="14" rx="3" fill="#fff" stroke="${O}" stroke-width="2"/>`);
  // quạt máy
  if (has("quat")) p.push(`<rect x="300" y="150" width="6" height="26" fill="${O}"/><ellipse cx="303" cy="178" rx="16" ry="5" fill="#9aa1a9" stroke="${O}" stroke-width="2"/><circle cx="303" cy="138" r="18" fill="#cfe2ee" stroke="${O}" stroke-width="3"/><path d="M303 138 l0 -14 M303 138 l12 8 M303 138 l-12 8" stroke="#3d7fb3" stroke-width="5" stroke-linecap="round"/>`);
  // chậu cây
  if (has("cay")) p.push(`<path d="M330 176 h22 l-4 -22 h-14 z" fill="#c26a3d" stroke="${O}" stroke-width="3"/><path d="M341 154 q-14 -22 -4 -40 q6 18 4 40 M341 154 q14 -24 6 -42 q-10 20 -6 42" fill="#5aa84f" stroke="${O}" stroke-width="2"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240" role="img" aria-label="Phòng trọ">${p.join("")}</svg>`;
}

/** Phase 49: bảng Phòng trọ — sức khoẻ, chợp mắt, ăn bữa tử tế, sắm đồ cho phòng. */
export class RoomPanel extends Modal {
  constructor(host: HTMLElement, private health: Health, private h: RoomHooks) { super(host, "Phòng trọ", "Room"); }

  show(): void { this.render(); this.open(); }

  render(): void {
    this.body.replaceChildren();
    const H = this.health, { day, minute, money } = this.h.today();
    const pic = el("div", "rm-pic", this.body);
    pic.innerHTML = roomSvg((id) => H.has(id), minute >= 18 * 60 + 30 || minute < 5 * 60 + 30);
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
