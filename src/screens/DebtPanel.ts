import { BANK, FAMILY, HELP, LENDER, RENT, YARD, bankTotal, bankWeekly, type Debt, type LoanKind } from "../core/Debt";
import { formatMoney, weekdayOf } from "../core/GameState";
import { button, el, img } from "./dom";
import { Modal } from "./screens";
import {  } from "../data/portraitIds";

const CHARS = import.meta.env.BASE_URL + "art/chars/";
const STORY = "../story/";
export interface DebtActions { borrow: (kind: "family" | "bank", amount: number) => void; repay: (kind: LoanKind | "rent", all: boolean) => void; help: () => void; shop: () => void; /** Phase 34: mở bảng Người làm ăn với quán */ roles?: () => void }
/** Mỗi lần "Trả bớt". */
export const PART = 200_000;

/** Sổ thu chi (Phase 30): tiền trọ, các khoản đang nợ, vay thêm, mua chịu khi cạn vốn. */
/** Số tiền gọn trên nút: 500.000đ, 2 triệu. */
const short = (n: number): string => (n >= 1_000_000 && n % 1_000_000 === 0 ? `${n / 1_000_000} triệu` : formatMoney(n));

export class DebtPanel extends Modal {
  constructor(host: HTMLElement, private debt: Debt, private money: () => number, private canBrew: () => boolean, private act: DebtActions) { super(host, "Sổ thu chi", "Debt"); }

  /** Các chuyện đời sống đang ảnh hưởng tới quán (Phase 31). */
  mods: () => string[] = () => [];

  show(): void {
    const d = this.debt, day = d.day, money = this.money();
    this.body.replaceChildren();
    const head = el("div", "up-head", this.body);
    el("strong", "up-stall", head, d.total ? `Đang nợ: ${formatMoney(d.total)}` : "Không nợ ai đồng nào");
    el("span", "up-money", head, "Đang có: " + formatMoney(money)).dataset.debt = "money";
    head.dataset.debt = "head";
    if (this.act.roles) { const b = button("", this.body, "Mối làm ăn", () => this.act.roles!()); b.classList.add("debt-roles"); b.dataset.debt = "roles"; }

    // ---- tối Chủ Nhật phải trả
    const left = d.rentDue - day;
    el("h3", "q-section", this.body, left === 0 ? "Tối nay phải trả" : `Tối Chủ Nhật phải trả (còn ${left} ngày)`);
    const dues = el("div", "sum-money", this.body);
    dues.dataset.debt = "dues";
    for (const x of d.dues()) { const r = el("div", "sum-line cost", dues); r.dataset.due = x.key; el("span", "", r, x.label); el("strong", "", r, formatMoney(x.amount)); }
    const tot = el("div", "sum-line profit " + (money >= d.duesTotal ? "pos" : "neg"), dues);
    tot.dataset.due = "total";
    el("span", "", tot, "Tổng cộng");
    el("strong", "", tot, formatMoney(d.duesTotal));
    el("p", "note", this.body, money >= d.duesTotal ? "Tiền đang có đủ trả." : `Còn thiếu ${formatMoney(d.duesTotal - money)}. Khất sang tuần sau thì mất ${RENT.lateRep} uy tín.`);

    // ---- các khoản đang nợ
    if (d.arrears || d.loans.length) {
      el("h3", "q-section", this.body, "Các khoản đang nợ");
      const list = el("div", "plan-list", this.body);
      const card = (key: LoanKind | "rent", name: string, amount: number, note: string, late: boolean) => {
        const c = el("div", "plan-card debt-card" + (late ? " late" : ""), list);
        c.dataset.loan = key;
        const info = el("div", "up-info", c);
        el("strong", "plan-name", info, `${name}: ${formatMoney(amount)}`);
        el("span", late ? "up-why" : "up-tier", info, note);
        const btns = el("div", "debt-btns", c);
        if (amount > PART) { const p = button("", btns, `Trả ${formatMoney(PART)}`, () => this.act.repay(key, false)); p.dataset.repay = key + "-part"; p.disabled = money < PART; }
        const a = button("primary", btns, "Trả hết", () => this.act.repay(key, true));
        a.dataset.repay = key + "-all";
        a.disabled = money < amount;
      };
      if (d.arrears) card("rent", "Tiền trọ còn thiếu", d.arrears, `Đã khất ${d.lateWeeks} tuần. Trả sớm để khỏi mất uy tín thêm.`, true);
      for (const l of d.loans) {
        const over = day > l.due || (l.late ?? 0) > 0;
        const when = over ? "Đã quá hẹn. Trả xong mới vay thêm được." : l.due === day ? "Hẹn trả xong trong hôm nay." : `Hẹn trả xong: ngày ${l.due} (${weekdayOf(l.due)}), còn ${l.due - day} ngày.`;
        card(l.kind, LENDER[l.kind], l.left, l.kind === "bank" && !over ? `Mỗi tối Chủ Nhật tự trả ${formatMoney(Math.min(l.weekly ?? l.left, l.left))}. ${when}` : when, over);
      }
    }

    if (d.yardLost) { const y = el("p", "note debt-yard", this.body, `Đã khất tiền trọ ${d.lateWeeks} tuần: mất chỗ gửi xe trong sân trọ, sáng ${YARD.open / 60} giờ mới mở quầy được. Trả hết tiền trọ còn thiếu là được gửi lại.`); y.dataset.debt = "yard"; }
    const mods = this.mods();
    if (mods.length) {
      el("h3", "q-section", this.body, "Chuyện đang ảnh hưởng tới quán");
      const ul = el("ul", "debt-mods", this.body);
      ul.dataset.debt = "mods";
      for (const m of mods) el("li", "", ul, m);
    }

    // ---- vay thêm
    el("h3", "q-section", this.body, "Cần thêm vốn");
    const loans = el("div", "plan-list", this.body);
    const offer = (kind: "family" | "bank", face: string, title: string, desc: string, amounts: number[], label: (n: number) => string) => {
      const c = el("div", "plan-card debt-offer", loans);
      c.dataset.offer = kind;
      img(CHARS + face, "plan-face", c, title);
      const info = el("div", "up-info", c);
      el("strong", "plan-name", info, title);
      el("span", "up-tier", info, desc);
      const why = this.debt.blocked(kind);
      if (why) el("span", "up-why", info, why);
      const row = el("div", "debt-amounts", info);
      for (const n of amounts) { const b = button("", row, label(n), () => this.act.borrow(kind, n)); b.dataset.borrow = kind + "-" + n; b.disabled = !!why; }
    };
    offer("family", STORY + "p_me.png", "Mượn mẹ", `Không lãi. Trả trong ${FAMILY.days} ngày.`, FAMILY.amounts, short);
    offer("bank", STORY + "p_hanh.png", "Vay Quỹ tín dụng phường", `Phí vay ${String(d.feePct).replace(".", ",")}%, trả ${BANK.weeks} tối Chủ Nhật. Vay ${formatMoney(BANK.amounts[0])}: mỗi kỳ ${formatMoney(bankWeekly(BANK.amounts[0], d.feeMul()))}, tổng ${formatMoney(bankTotal(BANK.amounts[0], d.feeMul()))}.`, BANK.amounts, short);

    // ---- làm lại
    el("h3", "q-section", this.body, "Cạn vốn thì làm lại");
    const h = el("div", "plan-card debt-offer", this.body);
    h.dataset.offer = "help";
    img(CHARS + "portrait_coba.png", "plan-face", h, "Cô Ba");
    const hi = el("div", "up-info", h);
    el("strong", "plan-name", hi, "Cô Ba cho mua chịu");
    el("span", "up-tier", hi, `Nguyên liệu cho khoảng 10 ly cà phê đen. Ghi sổ ${formatMoney(HELP.owe)}, không lãi, trả trong ${HELP.days} ngày.`);
    const hw = d.helpBlocked(this.canBrew());
    if (hw) el("span", "up-tier debt-why", hi, hw);
    const hb = button("primary", h, "Xin mua chịu", () => this.act.help());
    hb.dataset.debt = "help";
    hb.disabled = !!hw;

    el("p", "note", this.body, "Chỉ là trò chơi, không phải lời khuyên tài chính. Ngoài đời, đừng vay nơi không rõ ràng.");
    const row = el("div", "modal-actions", this.body);
    button("", row, "Tới tạp hoá", () => { this.close(); this.act.shop(); }).dataset.debt = "shop";
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
