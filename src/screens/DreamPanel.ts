import { DREAM, DREAM_COST, type Dream } from "../core/Dream";
import { formatMoney } from "../core/GameState";
import { button, el } from "./dom";
import { Modal } from "./screens";
import { insideOn } from "../core/Inside";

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
  enter?(): void;
  /** Phase 66: mở bảng Nâng cấp quán. */
  cafe?(): void;
}

/** Mặt tiền mặt bằng vẽ bằng mã: cửa cuốn "CHO THUÊ", giàn giáo đang sửa, hoặc quán đã mở có bảng hiệu. */
export function shopSvg(stage: "dream" | "signed" | "open", brand: string): string {
  const O = "#4b2e2e";
  const p: string[] = [`<rect width="320" height="220" fill="#cfe6f2"/>`, `<rect x="30" y="20" width="260" height="190" fill="#efd9b0" stroke="${O}" stroke-width="4"/>`, `<rect y="196" width="320" height="24" fill="#d8c19a"/>`];
  if (stage === "open") {
    p.push(`<rect x="52" y="96" width="216" height="100" fill="#f6e3c2" stroke="${O}" stroke-width="3"/>`);
    p.push(`<rect x="62" y="110" width="80" height="60" fill="#bfe3f2" stroke="${O}" stroke-width="3"/><rect x="178" y="110" width="80" height="60" fill="#bfe3f2" stroke="${O}" stroke-width="3"/><rect x="146" y="112" width="28" height="84" fill="#8a5a33" stroke="${O}" stroke-width="3"/>`);
    for (const x of [92, 228]) p.push(`<circle cx="${x}" cy="124" r="7" fill="#ffd98a"/><line x1="${x}" y1="110" x2="${x}" y2="117" stroke="${O}" stroke-width="2"/>`);
    for (let i = 0; i < 9; i++) p.push(`<rect x="${40 + i * 27}" y="74" width="27" height="20" fill="${i % 2 ? "#fffaf1" : "#d9463b"}"/>`);
    p.push(`<rect x="40" y="74" width="243" height="20" fill="none" stroke="${O}" stroke-width="3"/>`);
    p.push(`<rect x="56" y="30" width="208" height="38" rx="6" fill="#2f4a3a" stroke="${O}" stroke-width="3"/>`);
    p.push(`<text x="160" y="56" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="17" fill="#fff3e0" data-notr="1">${brand.toUpperCase().replace(/[<>&"]/g, "")}</text>`);
    for (const x of [70, 250]) p.push(`<rect x="${x - 18}" y="182" width="36" height="6" rx="3" fill="#a87545" stroke="${O}" stroke-width="2"/><rect x="${x - 2}" y="186" width="4" height="12" fill="${O}"/><circle cx="${x - 26}" cy="194" r="5" fill="#d9463b" stroke="${O}" stroke-width="2"/><circle cx="${x + 26}" cy="194" r="5" fill="#d9463b" stroke="${O}" stroke-width="2"/>`);
  } else {
    p.push(`<rect x="52" y="60" width="216" height="136" fill="#b9b2a8" stroke="${O}" stroke-width="3"/>`);
    for (let i = 0; i < 12; i++) p.push(`<line x1="52" y1="${70 + i * 11}" x2="268" y2="${70 + i * 11}" stroke="#9a938a" stroke-width="2"/>`);
    p.push(`<rect x="96" y="92" width="128" height="52" rx="6" fill="#fffaf1" stroke="${O}" stroke-width="3"/><text x="160" y="113" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="12" fill="${O}">MẶT BẰNG</text><text x="160" y="134" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="16" fill="#d9463b">CHO THUÊ</text>`);
    if (stage === "signed") {
      for (const x of [44, 104, 164, 224, 276]) p.push(`<rect x="${x}" y="24" width="6" height="176" fill="#c8a46a" stroke="${O}" stroke-width="1.5"/>`);
      for (const y of [60, 110, 160]) p.push(`<rect x="40" y="${y}" width="244" height="6" fill="#c8a46a" stroke="${O}" stroke-width="1.5"/>`);
      p.push(`<rect x="80" y="26" width="160" height="28" rx="4" fill="#e0a21b" stroke="${O}" stroke-width="3"/><text x="160" y="45" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="13" fill="${O}">ĐANG SỬA SANG</text>`);
    }
  }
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
      el("p", "intro", this.body, "Mặt bằng nhỏ ngay giữa phố Hiên Nhà đang cho thuê. Có chỗ kê vài bộ bàn ghế, khách ngồi lại thong thả. Đó là giấc mơ từ ngày đẩy chiếc xe cà phê đầu tiên.");
      const list = el("ul", "dr-reqs", this.body);
      for (const r of D.reqs()) { const li = el("li", r.ok ? "ok" : "", list, (r.ok ? "✓ " : "○ ") + r.text); li.dataset.req = r.id; li.dataset.ok = String(r.ok); }
      const bar = el("div", "dr-save", this.body);
      bar.dataset.dream = "save";
      const m = this.h.money();
      el("span", "", bar, `Đã dành dụm ${formatMoney(Math.min(m, DREAM_COST))} / ${formatMoney(DREAM_COST)}`);
      const tr = el("div", "rm-track", bar);
      el("i", "", tr).style.width = Math.min(100, Math.round((m / DREAM_COST) * 100)) + "%";
      el("p", "note", this.body, `Ký hợp đồng: cọc 2 tháng ${formatMoney(DREAM.deposit)} và sửa sang ${formatMoney(DREAM.renovate)}. Sau khi mở quán, mỗi sáng thứ Hai trả tiền thuê ${formatMoney(DREAM.rent)} cho tuần trước.`);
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
    el("p", "intro", this.body, `Quán ${this.h.brand()} đã khai trương ngày ${D.openedDay}. Có chỗ ngồi nên khách đông hơn ${Math.round((DREAM.rate - 1) * 100)}%, chờ được lâu hơn ${Math.round((DREAM.patience - 1) * 100)}%.`).dataset.dream = "opened";
    el("p", "note", this.body, `Tiền thuê mặt bằng ${formatMoney(DREAM.rent)} mỗi tuần, trả sáng thứ Hai.` + (D.owed ? ` Đang còn nợ ${formatMoney(D.owed)}.` : "")).dataset.dream = "rent";
    const c2 = this.h.ch2();
    if (c2) el("p", "note", this.body, c2.path ? `Chương 2 đã khép lại: ${c2.path}.` : `Chương 2 đang diễn ra: đã qua ${c2.progress}/4 chuyện. Mẹ, chị Vy, anh Quân sẽ lần lượt ghé quán.`).dataset.dream = "ch2";
    if (insideOn()) el("p", "note", this.body, "Bấm \"Vào quán\" (ở đây hoặc nút đỏ dưới menu bên phải) để bán trong nhà: khách ngồi bàn gọi món, trời mưa vẫn đông.").dataset.dream = "inside";
    const row = el("div", "modal-actions", this.body);
    if (insideOn() && this.h.enter) button("primary", row, "Vào quán", () => { this.close(); this.h.enter!(); }).dataset.dream = "enter";
    if (this.h.cafe) button("", row, "Nâng cấp quán", () => { this.close(); this.h.cafe!(); }).dataset.dream = "cafe";
    button("", row, "Xem lại màn kết", () => this.ending(false)).dataset.dream = "ending";
    if (c2?.path) button("", row, "Màn kết chương 2", () => this.h.ch2End()).dataset.dream = "ch2-end";
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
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
