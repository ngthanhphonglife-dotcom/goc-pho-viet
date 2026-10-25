import { PROMO_TEXT, RIVAL, type Rival } from "../core/Rival";
import { formatMoney } from "../core/GameState";
import { button, el } from "./dom";
import { Modal } from "./screens";

export interface RivalHooks {
  day(): number;
  money(): number;
  repLevel(): number;
  regulars(): number;
  buyCard(): void;
  cookie(): void;
}

/** Ki-ốt "Phố Mới Coffee" vẽ bằng mã (cho bảng). */
export function kioskSvg(stage: string, promo: string | null): string {
  const O = "#4b2e2e", T = "#2a9d8f";
  const p: string[] = [`<rect width="320" height="200" fill="#cfe6f2"/>`, `<rect y="168" width="320" height="32" fill="#d8c6a5"/>`];
  if (stage === "coming") {
    p.push(`<rect x="90" y="70" width="140" height="100" fill="#9fb7b3" stroke="${O}" stroke-width="3"/>`);
    for (const x of [84, 230]) p.push(`<rect x="${x}" y="54" width="6" height="116" fill="#c8a46a" stroke="${O}" stroke-width="1.5"/>`);
    p.push(`<rect x="100" y="98" width="120" height="30" rx="4" fill="#fffaf1" stroke="${O}" stroke-width="2"/><text x="160" y="118" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="12" fill="${T}">SẮP KHAI TRƯƠNG</text>`);
  } else {
    p.push(`<rect x="90" y="70" width="140" height="100" fill="${T}" stroke="${O}" stroke-width="3"/><rect x="102" y="90" width="116" height="48" fill="#3a2c28" stroke="${O}" stroke-width="2"/>`);
    for (let i = 0; i < 8; i++) p.push(`<rect x="${85 + i * 18.75}" y="62" width="18.75" height="14" fill="${i % 2 ? "#fffaf1" : stage === "friends" ? "#e57b8a" : T}"/>`);
    p.push(`<rect x="70" y="20" width="180" height="36" rx="6" fill="#203a44" stroke="${O}" stroke-width="3"/><text x="160" y="44" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="15" fill="#bff7ef">PHỐ MỚI COFFEE</text>`);
    p.push(`<rect x="94" y="138" width="132" height="32" fill="#1f7a6f" stroke="${O}" stroke-width="3"/>`);
    const banner = stage === "friends" ? "TRÀ SỮA NHÀ LÀM" : promo === "opening" ? "MUA 1 TẶNG 1" : promo === "war" ? "ĐỒNG GIÁ 15K" : "";
    if (banner) p.push(`<rect x="102" y="143" width="116" height="22" rx="3" fill="${stage === "friends" ? "#fffaf1" : "#f2c14e"}" stroke="${O}" stroke-width="2"/><text x="160" y="159" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11" fill="${stage === "friends" ? T : "#b5473f"}">${banner}</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" role="img" aria-label="Quán đối diện">${p.join("")}</svg>`;
}

/** Phase 56: bảng Quán đối diện — bên kia đang chạy chương trình gì, mất bao nhiêu khách, quán mình giữ khách bằng gì. */
export class RivalPanel extends Modal {
  constructor(host: HTMLElement, private rival: Rival, private h: RivalHooks) { super(host, "Quán đối diện", "Rival"); }

  show(): void { this.render(); this.open(); }

  render(): void {
    this.body.replaceChildren();
    const R = this.rival, day = this.h.day(), st = R.stage, promo = R.promo(day);
    const pic = el("div", "dr-pic", this.body);
    pic.innerHTML = kioskSvg(st, promo);
    pic.dataset.rival = "pic";
    pic.dataset.stage = st;
    if (st === "coming") {
      const left = R.daysLeft(day);
      el("p", "intro", this.body, `Anh ${RIVAL.owner} đang dựng ki-ốt “${RIVAL.name}” ở vỉa hè bên kia đường.`);
      el("p", "intro", this.body, left > 0 ? `Còn ${left} ngày nữa khai trương.` : "Sáng mai khai trương.").dataset.rival = "status";
      el("p", "note", this.body, "Quán đông thì có người mở theo. Lo cho ly cà phê của mình thật ngon, khách quen sẽ ở lại.");
      this.closeRow();
      return;
    }
    el("p", "intro", this.body, st === "friends"
      ? `Hai quán đã bắt tay: bên ${RIVAL.name} bán trà sữa, đồ máy; quán mình giữ gu cà phê phin. Khách hỏi gì thì chỉ qua bên kia.`
      : `Ki-ốt “${RIVAL.name}” của anh ${RIVAL.owner} ở vỉa hè bên kia đường. Khách vãng lai thấy rẻ, thấy lạ thì băng qua bên đó; khách quen vẫn ghé quán mình.`);
    const stats = el("ul", "dr-reqs", this.body);
    const pr = el("li", "", stats, `Chương trình bên đó: ${promo ? PROMO_TEXT[promo] : "chưa có"}`);
    pr.dataset.rival = "promo";
    const lost = el("li", "", stats, `Khách vãng lai sang bên đó: hôm nay ${R.lostOn(day)} · 7 ngày qua ${R.lostWeek(day)}`);
    lost.dataset.rival = "lost";
    const pull = el("li", "", stats, `Lúc này cứ 100 khách vãng lai thì khoảng ${Math.round(R.pull(day) * 100)} người sang bên đó.`);
    pull.dataset.rival = "pull";
    el("h3", "", this.body, "Quán mình giữ khách nhờ");
    const list = el("ul", "dr-reqs", this.body);
    const d = R.defenses(day);
    const item = (id: string, ok: boolean, text: string) => { const li = el("li", ok ? "ok" : "", list, (ok ? "✓ " : "○ ") + text); li.dataset.keep = id; li.dataset.ok = String(ok); };
    const lv = this.h.repLevel(), regs = this.h.regulars();
    item("rep", d.rep < 1, d.rep < 1 ? `Uy tín Lv.${lv}: bớt ${Math.round((1 - d.rep) * 100)}% khách bỏ qua bên kia` : `Uy tín Lv.${lv}: lên Lv.4 trở lên thì khách tin quán hơn`);
    item("regs", d.regs < 1, d.regs < 1 ? `Khách quen: ${regs} người, giữ chân thêm ${Math.round((1 - d.regs) * 100)}% khách vãng lai` : `Khách quen: ${regs} người. Khách quen không bao giờ bỏ quán`);
    item("card", R.hasCard, R.hasCard ? `Thẻ tích điểm: khách đóng dấu mỗi lần ghé, nhớ quán hơn (bớt ${Math.round((1 - RIVAL.card.mul) * 100)}% khách bỏ qua bên kia)` : "Chưa có thẻ tích điểm");
    item("cookie", R.cookieToday(day), R.cookieToday(day) ? `Hôm nay tặng bánh quy kèm mỗi ly (bớt ${Math.round((1 - RIVAL.cookie.mul) * 100)}% khách bỏ qua bên kia)` :"Hôm nay chưa tặng bánh quy kèm ly");
    if (st === "open") {
      const row = el("div", "modal-actions", this.body);
      const card = button("primary", row, R.hasCard ? "Đã có thẻ tích điểm" : `In thẻ tích điểm (${formatMoney(RIVAL.card.cost)})`, () => this.h.buyCard());
      card.dataset.rival = "card";
      card.disabled = R.hasCard || this.h.money() < RIVAL.card.cost;
      const ck = button("", row, R.cookieToday(day) ? "Hôm nay đã tặng bánh quy" : `Tặng bánh quy kèm ly hôm nay (${formatMoney(RIVAL.cookie.cost)})`, () => this.h.cookie());
      ck.dataset.rival = "cookie";
      ck.disabled = R.cookieToday(day) || this.h.money() < RIVAL.cookie.cost;
    }
    el("p", "note", this.body, "Cạnh tranh lành mạnh: không nói xấu, không phá quán người ta. Giữ khách bằng ly ngon, giá phải chăng và sự quen thân.");
    this.closeRow();
  }

  private closeRow(): void {
    const row = el("div", "modal-actions", this.body);
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
  }
}
