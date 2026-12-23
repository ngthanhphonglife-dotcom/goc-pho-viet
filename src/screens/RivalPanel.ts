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

const SYNC = import.meta.env.BASE_URL + "art/sync/";
const KIOSK_IMG: Record<string, [string, number]> = { coming: ["kiosk_coming", 406], open: ["kiosk_open", 397], friends: ["kiosk_friends", 398] };   // [tệp, rộng px] — cao ~436 px
/** 0.101.93: ki-ốt "Phố Mới Coffee" bằng tranh chibi vẽ tay (sắp mở, đang bán, hai quán bắt tay); băng-rôn chương trình do game chèn lên mặt quầy. */
export function kioskSvg(stage: string, promo: string | null): string {
  const [file, iw] = KIOSK_IMG[stage] ?? KIOSK_IMG.open, H = 196, w = iw * H / 436, x = (320 - w) / 2;
  const p: string[] = [`<rect width="320" height="200" fill="#cfe6f2"/>`, `<rect y="186" width="320" height="14" fill="#d8c6a5"/>`, `<image href="${SYNC}${file}.png" x="${x.toFixed(1)}" y="2" width="${w.toFixed(1)}" height="${H}"/>`];
  const banner = stage === "friends" ? "TRÀ SỮA NHÀ LÀM" : promo === "opening" ? "MUA 1 TẶNG 1" : promo === "war" ? "ĐỒNG GIÁ 15K" : "";
  if (banner && stage !== "coming") {
    const bx = x + 0.25 * w, bw = 0.46 * w, by = 2 + 0.74 * H, bh = 0.12 * H, fs = Math.min(6.5, (bw - 6) / (banner.length * 0.62));
    p.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${stage === "friends" ? "#fffaf1" : "#f2c14e"}" stroke="#4b2e2e" stroke-width="1.2"/><text x="${(bx + bw / 2).toFixed(1)}" y="${(by + bh / 2 + fs * 0.35).toFixed(1)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="${fs.toFixed(1)}" fill="${stage === "friends" ? "#2a9d8f" : "#b5473f"}">${banner}</text>`);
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
