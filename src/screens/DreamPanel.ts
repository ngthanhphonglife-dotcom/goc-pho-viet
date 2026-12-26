import { DREAM, DREAM_COST, type Dream } from "../core/Dream";
import { formatMoney } from "../core/GameState";
import { button, el } from "./dom";
import { Modal } from "./screens";

export interface DreamStats { days: number; cups: number; revenue: number; happy: number; friends: number; regulars: number; specials: number }
export interface DreamHooks {
  day(): number;
  money(): number;
  brand(): string;
  /** lý do nghỉ việc ở màn mở đầu (freedom | dream | family) */
  motive(): string | undefined;
  stats(): DreamStats;
  /** lời chúc ngày khai trương: [người, câu] */
  wishes(): [string, string][];
  sign(): void;
  open(): void;
  continued(): void;
  /** Phase 57: chương 2 (null = chưa bắt đầu): đã qua mấy chuyện, con đường đã chọn */
  ch2(): { progress: number; path: string | null } | null;
  ch2End(): void;
  /** Phase 65: vào trong quán bán (chỉ khi đã khai trương). */
  /** Phase 66: mở bảng Nâng cấp quán. */
}

const SYNC = import.meta.env.BASE_URL + "art/sync/";
const SHOP_IMG = { dream: ["shop_rent", 376], signed: ["shop_work", 409], open: ["shop_open", 396] } as const;   // [tệp, rộng px] — cao 588 px
/** 0.101.93: mặt tiền mặt bằng bằng tranh chibi vẽ tay (cho thuê, đang sửa sang, đã khai trương); chữ trên băng-rôn và bảng hiệu do game chèn (ảnh gốc viết sai chính tả). */
export function shopSvg(stage: "dream" | "signed" | "open", brand: string): string {
  const [file, iw] = SHOP_IMG[stage], H = 214, w = iw * H / 588, x = (320 - w) / 2, y = 3;
  const p: string[] = [`<rect width="320" height="220" fill="#cfe6f2"/>`, `<rect y="204" width="320" height="16" fill="#d8c19a"/>`, `<image href="${SYNC}${file}.png" x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${H}"/>`];
  const txt = (t: string, cx: number, cy: number, bw: number, color: string) => {
    const fs = Math.max(4.5, Math.min(8, bw / (t.length * 0.62)));
    p.push(`<text x="${(x + cx * w).toFixed(1)}" y="${(y + cy * H + fs * 0.35).toFixed(1)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="${fs.toFixed(1)}" fill="${color}" data-notr="1">${t}</text>`);
  };
  if (stage === "signed") txt("SẮP KHAI TRƯƠNG", 0.513, 0.638, 0.38 * w, "#a63a35");
  if (stage === "open") txt(brand.toUpperCase().replace(/[<>&"]/g, ""), 0.487, 0.51, 0.4 * w, "#fff3e0");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" role="img" aria-label="Mặt bằng">${p.join("")}</svg>`;
}

/** Phase 50: bảng Giấc mơ có mặt bằng — điều kiện, ký hợp đồng thuê, sửa sang, khai trương, màn kết, chơi tiếp. */
export class DreamPanel extends Modal {
  constructor(host: HTMLElement, private dream: Dream, private h: DreamHooks) { super(host, "Giấc mơ có mặt bằng", "Dream"); }

  show(): void { this.render(); this.open(); }

  render(): void {
    this.body.replaceChildren();
    const D = this.dream, day = this.h.day();
    const pic = el("div", "dr-pic", this.body);
    pic.innerHTML = shopSvg(D.stage, this.h.brand());
    pic.dataset.dream = "pic";
    pic.dataset.stage = D.stage;
    if (D.stage === "dream") {
      el("p", "intro", this.body, "Mặt bằng nhỏ ngay giữa phố Hiên Nhà đang cho thuê. Có mái hiên, có bảng hiệu mang tên mình. Đó là giấc mơ từ ngày đẩy chiếc xe cà phê đầu tiên.");
      const list = el("ul", "dr-reqs", this.body);
      for (const r of D.reqs()) { const li = el("li", r.ok ? "ok" : "", list, (r.ok ? "✓ " : "○ ") + r.text); li.dataset.req = r.id; li.dataset.ok = String(r.ok); }
      const bar = el("div", "dr-save", this.body);
      bar.dataset.dream = "save";
      const m = this.h.money();
      el("span", "", bar, `Đã dành dụm ${formatMoney(Math.min(m, DREAM_COST))} / ${formatMoney(DREAM_COST)}`);
      const tr = el("div", "rm-track", bar);
      el("i", "", tr).style.width = Math.min(100, Math.round((m / DREAM_COST) * 100)) + "%";
      el("p", "note", this.body, `Ký hợp đồng: cọc 2 tháng ${formatMoney(DREAM.deposit)} và sửa sang ${formatMoney(DREAM.renovate)}. Sau khi mở quán, mỗi sáng thứ Hai trả tiền thuê ${formatMoney(DREAM.rent)} cho tuần trước.`);
      this.gains(true);
      const why = D.signBlocked;
      const row = el("div", "modal-actions", this.body);
      const b = button("primary", row, `Ký hợp đồng thuê (${formatMoney(DREAM_COST)})`, () => this.h.sign());
      b.dataset.dream = "sign";
      b.disabled = !!why;
      if (why) b.title = why;
      button("", row, "Đóng", () => this.close()).dataset.panel = "close";
      return;
    }
    if (D.stage === "signed") {
      const left = D.daysLeft(day);
      el("p", "intro", this.body, left ? `Thợ đang sửa sang mặt bằng: sơn tường, lát gạch, kéo điện, đóng quầy. Còn ${left} ngày nữa là xong.` : "Thợ đã sửa sang xong! Mặt bằng sáng sủa, thơm mùi sơn mới. Chọn ngày đẹp rồi khai trương thôi.").dataset.dream = "build";
      const row = el("div", "modal-actions", this.body);
      const b = button("primary", row, "Khai trương!", () => this.h.open());
      b.dataset.dream = "open";
      b.disabled = left > 0;
      button("", row, "Đóng", () => this.close()).dataset.panel = "close";
      return;
    }
    el("p", "intro", this.body, `Quán ${this.h.brand()} đã khai trương ngày ${D.openedDay}. Căn nhà giữa phố giờ là quán của bạn.`).dataset.dream = "opened";
    this.gains(false);
    el("p", "note", this.body, `Tiền thuê mặt bằng ${formatMoney(DREAM.rent)} mỗi tuần, trả sáng thứ Hai.` + (D.owed ? ` Đang còn nợ ${formatMoney(D.owed)}.` : "")).dataset.dream = "rent";
    const c2 = this.h.ch2();
    if (c2) el("p", "note", this.body, c2.path ? `Chương 2 đã khép lại: ${c2.path}.` : `Chương 2 đang diễn ra: đã qua ${c2.progress}/4 chuyện. Mẹ, chị Vy, anh Quân sẽ lần lượt ghé quán.`).dataset.dream = "ch2";
    const row = el("div", "modal-actions", this.body);
    button("", row, "Xem lại màn kết", () => this.ending(false)).dataset.dream = "ending";
    if (c2?.path) button("", row, "Màn kết chương 2", () => this.h.ch2End()).dataset.dream = "ch2-end";
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
  }

  /** 0.101.108: ghi rõ mở quán được gì (người chơi hỏi "mở xong vẫn như cũ"). */
  private gains(before: boolean): void {
    el("strong", "", this.body, before ? "Mở quán rồi thì được gì?" : "Quán đang giúp bạn:");
    const ul = el("ul", "dr-reqs", this.body);
    ul.dataset.dream = "gains";
    const out = [
      `Khách tới xe cà phê đông hơn tới ${Math.round((DREAM.rate - 1) * 100)}%`,
      `Khách chờ được lâu hơn ${Math.round((DREAM.patience - 1) * 100)}%`,
      ...(before ? ["Căn nhà trên phố đổi thành quán, treo tên quán của bạn"] : []),
      "Câu chuyện sang chương 2, và nâng được xe thứ hai thành chi nhánh",
    ];
    for (const t of out) el("li", before ? "" : "ok", ul, (before ? "• " : "✓ ") + t);
    el("p", "note", this.body, "Bạn vẫn đứng bán ở xe cà phê như thường.");
  }

  /** Ngày khai trương: lẵng hoa, pháo giấy, bạn bè tới chúc mừng; rồi tới màn kết. */
  opening(): void {
    this.body.replaceChildren();
    const box = el("div", "dr-open", this.body);
    box.dataset.dream = "ceremony";
    el("strong", "dr-banner", box, "🎉 KHAI TRƯƠNG 🎉");
    el("p", "intro", box, `Sáng nay quán ${this.h.brand()} mở cửa. Lẵng hoa xếp hai bên, pháo giấy bay đầy vỉa hè, cả phố ghé chung vui.`);
    const ul = el("ul", "dr-wishes", box);
    for (const [who, say] of this.h.wishes()) { const li = el("li", "", ul); el("strong", "", li, who + ": "); el("span", "", li, say); }
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Tiếp", () => this.ending(true)).dataset.dream = "next";
    this.open();
  }

  /** Màn kết: nhìn lại chặng đường, rồi chơi tiếp. */
  ending(first: boolean): void {
    this.body.replaceChildren();
    const st = this.h.stats(), m = this.h.motive();
    const box = el("div", "dr-end", this.body);
    box.dataset.dream = "end";
    el("strong", "dr-title", box, "Màn kết: Góc phố của mình");
    const why = m === "freedom" ? "Ngày nộp đơn nghỉ việc, bạn chỉ mong được tự làm chủ thời gian của mình." : m === "family" ? "Ngày nộp đơn nghỉ việc, bạn chỉ mong có một việc gần nhà để lo cho gia đình." : "Ngày nộp đơn nghỉ việc, bạn chỉ mong một lần được sống với niềm mê cà phê từ nhỏ.";
    el("p", "", box, why);
    el("p", "", box, `${st.days} ngày sau, chiếc xe cà phê nhỏ đã thành một quán có bảng hiệu, có bàn ghế, có những vị khách gọi "như mọi khi".`);
    el("p", "", box, st.friends ? `${st.friends} người hàng xóm coi bạn như người nhà.` : "Hàng xóm quen dần với ly cà phê của bạn.");
    const tiles = el("div", "dr-stats", box);
    const tile = (k: string, v: string, l: string) => { const t = el("div", "", tiles); t.dataset.stat = k; el("strong", "", t, v); el("span", "", t, l); };
    tile("days", String(st.days), "ngày trên phố");
    tile("cups", String(st.cups), "ly đã bán");
    tile("happy", String(st.happy), "khách vui");
    tile("revenue", formatMoney(st.revenue), "doanh thu");
    tile("regulars", String(st.regulars), "khách quen");
    tile("specials", String(st.specials), "món của quán");
    el("p", "", box, "Câu chuyện khép lại ở đây, nhưng góc phố thì vẫn thức dậy mỗi sáng. Cảm ơn bạn đã chơi Góc Phố Việt!");
    const row = el("div", "modal-actions", this.body);
    button("primary", row, first ? "Chơi tiếp" : "Đóng", () => { this.close(); if (first) this.h.continued(); }).dataset.dream = "continue";
    this.open();
  }
}
