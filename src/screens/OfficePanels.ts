import type { Papers } from "../core/Papers";
import { formatClock, formatMoney, weekdayOf } from "../core/GameState";
import { OFFICES, PAPERS, QUIZ_PASS, RULES, type PaperId } from "../data/papers";
import { button, el } from "./dom";
import { Modal } from "./screens";

const CHIP: Record<string, string> = { none: "Chưa có", pending: "Đang chờ", valid: "Còn hạn", expired: "Hết hạn" };

/** Thẻ "Giấy tờ" trong Túi đồ: tình trạng giấy tờ, thuế, nội quy bán hàng, nút đi khu hành chính. */
export function renderPapers(page: HTMLElement, papers: Papers, go: () => void): void {
  el("p", "intro", page, "Giấy tờ của quán. Phỏng theo đời thật và đã đơn giản hoá cho trò chơi.");
  const list = el("div", "pp-list", page);
  for (const p of PAPERS) {
    const st = papers.status(p.id);
    const c = el("div", "pp-card " + st, list);
    c.dataset.paper = p.id;
    const h = el("div", "pp-head", c);
    el("strong", "", h, p.name);
    el("span", "pp-chip " + st, h, CHIP[st]);
    el("span", "pp-status", c, papers.statusText(p.id));
    el("span", "pp-why", c, p.why);
  }
  const t = papers.tax;
  const tax = el("div", "pp-card " + (papers.taxOwed ? "expired" : "valid"), list);
  tax.dataset.paper = "tax";
  const h = el("div", "pp-head", tax);
  el("strong", "", h, "Thuế hằng tuần");
  el("span", "pp-chip " + (papers.taxOwed ? "expired" : "valid"), h, papers.taxOwed ? "Chưa nộp" : "Không nợ");
  el("span", "pp-status", tax, !papers.valid("biz") ? "Chưa đăng ký hộ kinh doanh — chưa phải nộp thuế" : papers.taxOwed ? `Phải nộp ${formatMoney(papers.taxOwed)}${t?.late ? " (có khoản trễ hạn)" : ""}` : "Đã nộp đủ");
  el("span", "pp-why", tax, "Đầu mỗi tuần tính 3% doanh thu tuần trước; tuần dưới 1.000.000đ được miễn; để sang tuần sau cộng 10%.");
  const d = papers.data, w = (d.warn?.sidewalk ?? 0) + (d.warn?.food ?? 0);
  const chk = el("div", "pp-card " + (w ? "expired" : "valid"), list);
  chk.dataset.paper = "checks";
  const hh = el("div", "pp-head", chk);
  el("strong", "", hh, "Kiểm tra & nhắc nhở");
  el("span", "pp-chip " + (w ? "expired" : "valid"), hh, w ? "Đang bị nhắc" : "Chấp hành tốt");
  el("span", "pp-status", chk, `Đã được kiểm tra ${d.checks ?? 0} lần · tổng tiền phạt ${formatMoney(d.fines ?? 0)}`);
  el("span", "pp-why", chk, "Trật tự đô thị ghé 10:00 và 15:30 xem việc dùng vỉa hè; y tế phường kiểm tra an toàn thực phẩm 5 ngày một lần lúc 14:00. Lần đầu thiếu giấy chỉ nhắc nhở, lần sau còn thiếu mới phạt; đủ giấy thì được cộng uy tín.");
  el("h3", "q-section", page, "Nội quy bán hàng ở phố Hiên Nhà");
  const ol = el("ol", "pp-rules", page);
  for (const r of RULES) el("li", "", ol, r);
  const row = el("div", "pp-go", page);
  button("primary", row, "Đi tới khu hành chính (bên phải phố Hiên Nhà)", go).dataset.panel = "offices";
}

/** Khu hành chính phường: 4 cơ quan, giờ làm việc, việc làm được ở từng nơi. */
export class OfficesPanel extends Modal {
  constructor(host: HTMLElement, private papers: Papers, private clock: () => { day: number; minute: number; money: number },
    private act: { apply: (id: PaperId) => void; quiz: () => void; tax: () => void; law?: () => void }) { super(host, "Khu hành chính phường", "Offices"); }

  show(): void {
    this.body.replaceChildren();
    const k = this.clock();
    el("p", "intro", this.body, `${weekdayOf(k.day)}, Ngày ${k.day} · ${formatClock(k.minute)} · đang có ${formatMoney(k.money)}`).dataset.office = "clock";
    if (this.act.law) { const b = button("", this.body, "Xem Sổ trật tự khu phố", () => this.act.law!()); b.classList.add("of-law"); b.dataset.office = "law"; }
    const list = el("div", "of-list", this.body);
    for (const o of OFFICES) {
      const open = this.papers.isOpen(o.id);
      const c = el("div", "of-card" + (open ? " open" : " closed"), list);
      c.dataset.office = o.id;
      const h = el("div", "pp-head", c);
      el("strong", "", h, o.name);
      el("span", "pp-chip " + (open ? "valid" : "expired"), h, open ? "Đang làm việc" : "Đã đóng cửa");
      el("span", "of-hours", c, `${o.desk} · ${o.hours}`);
      for (const p of PAPERS.filter((x) => x.office === o.id)) {
        const st = this.papers.status(p.id), why = this.papers.blocked(p.id);
        const row = el("div", "of-row", c);
        row.dataset.paper = p.id;
        const t = el("div", "of-info", row);
        el("strong", "", t, p.name);
        el("span", "", t, this.papers.statusText(p.id) + (why && why !== "Đã có" ? " · " + why : ""));
        if (st === "valid" && !p.valid) el("span", "daily-done", row, "✓ Đã có");
        else {
          const label = p.id === "food" ? "Làm bài" : st === "valid" || st === "expired" ? `Gia hạn ${formatMoney(p.fee)}` : p.fee ? formatMoney(p.fee) : "Xin cấp";
          const b = button("primary", row, label, () => (p.id === "food" ? this.act.quiz() : this.act.apply(p.id)));
          b.dataset.apply = p.id;
          b.disabled = why !== null;
        }
      }
      if (o.id === "thue") {
        const owed = this.papers.taxOwed, why = this.papers.taxBlocked();
        const row = el("div", "of-row", c);
        row.dataset.paper = "tax";
        const t = el("div", "of-info", row);
        el("strong", "", t, "Thuế hằng tuần");
        el("span", "", t, !this.papers.valid("biz") ? "Chưa đăng ký hộ kinh doanh — chưa phải nộp" : owed ? `Phải nộp ${formatMoney(owed)}` + (why && why !== "Không có khoản thuế nào phải nộp" ? " · " + why : "") : "Không nợ thuế");
        if (owed) {
          const b = button("primary", row, "Nộp " + formatMoney(owed), this.act.tax);
          b.dataset.apply = "tax";
          b.disabled = why !== null;
        }
      }
    }
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Về lại quán", () => this.close()).dataset.panel = "close";
    this.open();
  }
}

/** Bài hỏi nhanh an toàn thực phẩm: 3 câu, mỗi câu 3 lựa chọn. */
export class QuizPanel extends Modal {
  constructor(host: HTMLElement, private papers: Papers) { super(host, "Kiến thức an toàn thực phẩm", "Quiz"); }

  /** Trả về số câu đúng (đã tự cấp giấy nếu đạt), hoặc null nếu bỏ ngang. */
  show(): Promise<number | null> {
    this.body.replaceChildren();
    const qs = this.papers.quiz();
    const picked: number[] = qs.map(() => -1);
    el("p", "intro", this.body, `Trả lời đúng từ ${QUIZ_PASS}/${qs.length} câu là đạt.`);
    const list = el("div", "qz-list", this.body);
    let submit!: HTMLButtonElement;
    qs.forEach((q, i) => {
      const c = el("div", "qz-q", list);
      c.dataset.q = String(i);
      el("strong", "", c, `${i + 1}. ${q.q}`);
      const opts = q.options.map((text, k) => {
        const b = el("button", "btn qz-opt", c, text);
        b.type = "button";
        b.dataset.opt = String(k);
        b.addEventListener("click", () => { picked[i] = k; opts.forEach((o, j) => o.classList.toggle("on", j === k)); submit.disabled = picked.includes(-1); });
        return b;
      });
    });
    return new Promise((resolve) => {
      let answered = false;
      const done = (v: number | null) => { if (answered) return; answered = true; this.onClose = null; this.close(); resolve(v); };
      const row = el("div", "modal-actions", this.body);
      button("", row, "Để sau", () => done(null)).dataset.panel = "later";
      submit = button("primary", row, "Nộp bài", () => done(this.papers.passQuiz(picked)));
      submit.dataset.panel = "submit";
      submit.disabled = true;
      this.onClose = () => done(null);
      this.open();
    });
  }
}
