import type { GameState, GameStateData } from "./GameState";
import { currentLevel, levelInfo } from "./Reputation";

/**
 * Bắt đầu từ số 0 (Phase 30): tiền trọ hằng tuần, mượn người nhà, vay quỹ tín dụng, mua chịu khi cạn vốn.
 * Mô phỏng giản lược cho vui, không phải hướng dẫn tài chính. Không có vay nặng lãi, không có ai đòi nợ kiểu doạ dẫm:
 * trễ hẹn thì mất uy tín và không vay thêm được — luôn có đường làm lại.
 */
export const RENT = { weekly: 350_000, lateRep: 3 };
/** Mượn mẹ: không lãi, hẹn 14 ngày. */
export const FAMILY = { amounts: [500_000, 1_000_000, 2_000_000], days: 14 };
/** Quỹ tín dụng phường (hư cấu): phí vay cố định 8%, trả đều 4 kỳ vào tối Chủ Nhật. */
export const BANK = { amounts: [2_000_000, 5_000_000, 10_000_000], fee: 0.08, weeks: 4, needRep: 2, lateFee: 0.02, lateRep: 2 };
/** Cô Ba cho mua chịu một gói nguyên liệu khi cạn vốn: đủ pha chừng 10 ly cà phê đen. */
export const HELP = { owe: 150_000, days: 7, every: 7, moneyUnder: 60_000, stock: { beans: 200, sugar: 100, ice: 40, cup: 10 } as Record<string, number> };

/** Khất tiền trọ đủ số tuần này thì mất chỗ gửi xe trong sân: mở quầy lúc `open` thay vì 6:00. */
export const YARD = { weeks: 3, open: 8 * 60 };

export type LoanKind = "family" | "bank" | "coba";
export const LENDER: Record<LoanKind, string> = { family: "Mẹ", bank: "Quỹ tín dụng phường", coba: "Cô Ba (mua chịu)" };
export interface Loan { kind: LoanKind; /** còn phải trả */ left: number; /** số tiền mỗi kỳ (quỹ tín dụng) */ weekly?: number; /** ngày hẹn trả xong */ due: number; /** số kỳ đã trễ */ late?: number }
export interface DebtState { /** tiền trọ còn thiếu của các tuần trước */ arrears?: number; /** số tuần liền thiếu tiền trọ */ lateWeeks?: number; loans?: Loan[]; /** ngày gần nhất được mua chịu */ helpDay?: number; /** đã báo cho ván cũ biết luật mới */ told?: boolean }

/** Ngày tối Chủ Nhật kế tiếp tính từ `day` (ngày 1 là Thứ Hai → ngày 7, 14, 21… là Chủ Nhật). */
export const nextDue = (day: number): number => Math.ceil(day / 7) * 7;
export const isDueDay = (day: number): boolean => day % 7 === 0;
/** `mul`: hệ số phí vay theo mức tin cậy của Quỹ tín dụng (Phase 34). */
export const bankTotal = (amount: number, mul = 1): number => Math.round((amount * (1 + BANK.fee * mul)) / 1000) * 1000;
export const bankWeekly = (amount: number, mul = 1): number => Math.ceil(bankTotal(amount, mul) / BANK.weeks / 1000) * 1000;

export interface Due { key: "rent" | "arrears" | "bank"; label: string; amount: number }
export interface Settle { paid: number; rentShort: number; bankShort: number; lateFee: number; repLost: number; notes: string[] }

export class Debt {
  /** Tắt hẳn (cho các bài kiểm tra cũ). */
  enabled = true;
  /** Phase 34: bà chủ trọ bớt / thêm tiền trọ, Quỹ tín dụng tính phí vay nhẹ / nặng theo mức tin cậy. */
  rentMul: () => number = () => 1;
  feeMul: () => number = () => 1;
  /** Tiền trọ mỗi tuần đang áp dụng. */
  get rent(): number { return Math.round((RENT.weekly * this.rentMul()) / 1000) * 1000; }
  /** Phí vay Quỹ tín dụng đang áp dụng (phần trăm, làm tròn 1 số lẻ). */
  get feePct(): number { return Math.round(BANK.fee * this.feeMul() * 1000) / 10; }
  constructor(private state: GameState) {}

  private get d(): DebtState { return this.state.value.debt ?? {}; }
  private write(fn: (d: DebtState, s: GameStateData) => void): void { this.state.update((s) => { fn((s.debt ??= {}), s); }); }
  get loans(): Loan[] { return this.d.loans ?? []; }
  loan(kind: LoanKind): Loan | null { return this.loans.find((l) => l.kind === kind) ?? null; }
  get arrears(): number { return this.d.arrears ?? 0; }
  get lateWeeks(): number { return this.d.lateWeeks ?? 0; }
  /** Tổng đang nợ (các khoản vay + tiền trọ còn thiếu). */
  get total(): number { return this.arrears + this.loans.reduce((n, l) => n + l.left, 0); }
  get day(): number { return this.state.value.day; }
  get rentDue(): number { return nextDue(this.day); }
  /** Có khoản nào đã quá hẹn chưa (quá hẹn thì chưa vay thêm được). */
  get overdue(): boolean { return this.arrears > 0 || this.loans.some((l) => (l.late ?? 0) > 0 || this.day > l.due); }

  /** Những khoản phải trả vào tối Chủ Nhật tới. */
  dues(): Due[] {
    if (!this.enabled) return [];
    const out: Due[] = [{ key: "rent", label: "Tiền trọ tuần này", amount: this.rent }];
    if (this.arrears) out.push({ key: "arrears", label: "Tiền trọ còn thiếu", amount: this.arrears });
    const b = this.loan("bank");
    if (b) out.push({ key: "bank", label: "Trả góp Quỹ tín dụng", amount: Math.min(b.weekly ?? b.left, b.left) });
    return out;
  }
  get duesTotal(): number { return this.dues().reduce((n, d) => n + d.amount, 0); }

  // ---------------------------------------------------------------- vay
  /** Vì sao chưa vay được: câu giải thích, hoặc null. */
  blocked(kind: "family" | "bank"): string | null {
    if (this.loan(kind)) return kind === "family" ? "Trả xong khoản đang mượn mẹ đã." : "Trả xong khoản đang vay đã.";
    if (this.overdue) return "Đang có khoản quá hẹn. Trả xong rồi mới vay thêm được.";
    if (kind === "bank" && currentLevel(this.state.value) < BANK.needRep) return `Cần uy tín Lv.${BANK.needRep} — ${levelInfo(BANK.needRep).name}`;
    return null;
  }
  borrow(kind: "family" | "bank", amount: number): Loan | null {
    if (!this.enabled || this.blocked(kind) || !(kind === "family" ? FAMILY : BANK).amounts.includes(amount)) return null;
    const day = this.day;
    const loan: Loan = kind === "family" ? { kind, left: amount, due: day + FAMILY.days } : { kind, left: bankTotal(amount, this.feeMul()), weekly: bankWeekly(amount, this.feeMul()), due: nextDue(day) + (BANK.weeks - 1) * 7 };
    this.write((d, s) => { d.loans = [...(d.loans ?? []), loan]; s.money += amount; });
    return loan;
  }

  /** Trả bớt / trả hết một khoản. Trả về số tiền đã trả. */
  repay(kind: LoanKind, amount: number): number {
    const l = this.loan(kind);
    if (!l) return 0;
    const pay = Math.max(0, Math.min(Math.floor(amount), l.left, this.state.value.money));
    if (!pay) return 0;
    this.write((d, s) => {
      s.money -= pay;
      d.loans = (d.loans ?? []).map((x) => (x.kind === kind ? { ...x, left: x.left - pay } : x)).filter((x) => x.left > 0);
    });
    return pay;
  }
  /** Trả tiền trọ còn thiếu. */
  repayRent(amount: number): number {
    const pay = Math.max(0, Math.min(Math.floor(amount), this.arrears, this.state.value.money));
    if (!pay) return 0;
    this.write((d, s) => { s.money -= pay; d.arrears = (d.arrears ?? 0) - pay; if (!d.arrears) { delete d.arrears; delete d.lateWeeks; } });
    return pay;
  }

  // ---------------------------------------------------------------- thương lượng (các chuyện đời sống — Phase 31)
  /** Khất tiền trọ từ 3 tuần liền: mất chỗ gửi xe trong sân trọ → sáng mở quầy trễ cho tới khi trả hết phần thiếu. */
  get yardLost(): boolean { return this.enabled && this.arrears > 0 && this.lateWeeks >= YARD.weeks; }
  /** Bà chủ trọ trừ bớt tiền trọ còn thiếu (đổi công quét dọn, hoặc đã đưa tiền tận tay). */
  forgive(n: number): number {
    const cut = Math.max(0, Math.min(Math.floor(n), this.arrears));
    if (cut) this.write((d) => { d.arrears = (d.arrears ?? 0) - cut; if (!d.arrears) { delete d.arrears; delete d.lateWeeks; } });
    return cut;
  }
  /** Người cho mượn hẹn thêm ngày. */
  extend(kind: LoanKind, days: number): boolean {
    if (!this.loan(kind) || days <= 0) return false;
    this.write((d) => { d.loans = (d.loans ?? []).map((l) => (l.kind === kind ? { ...l, due: Math.max(l.due, this.day) + days } : l)); });
    return true;
  }
  /** Quỹ tín dụng giãn lịch: thêm 2% phí trên phần còn nợ, mỗi kỳ trả còn 60%, xoá ghi nhận trễ hẹn. */
  stretchBank(): boolean {
    const b = this.loan("bank");
    if (!b) return false;
    const left = b.left + Math.round((b.left * BANK.lateFee) / 1000) * 1000, weekly = Math.max(100_000, Math.ceil(((b.weekly ?? left) * 0.6) / 1000) * 1000);
    this.write((d) => { d.loans = (d.loans ?? []).map((l) => (l.kind === "bank" ? { kind: l.kind, left, weekly, due: nextDue(this.day) + (Math.ceil(left / weekly) - 1) * 7 } : l)); });
    return true;
  }

  // ---------------------------------------------------------------- tối Chủ Nhật
  /** Thu tiền trọ và kỳ trả góp. Thiếu thì ghi nợ, mất uy tín — tiền không bao giờ âm. */
  settleWeek(): Settle {
    const r: Settle = { paid: 0, rentShort: 0, bankShort: 0, lateFee: 0, repLost: 0, notes: [] };
    if (!this.enabled) return r;
    this.write((d, s) => {
      const need = this.rent + (d.arrears ?? 0);
      const pay = Math.min(need, s.money);
      s.money -= pay;
      r.paid += pay;
      r.rentShort = need - pay;
      if (r.rentShort > 0) {
        d.arrears = r.rentShort;
        d.lateWeeks = (d.lateWeeks ?? 0) + 1;
        r.repLost += RENT.lateRep;
        r.notes.push("Thiếu tiền trọ: bà chủ trọ cho khất sang tuần sau.");
      } else { delete d.arrears; delete d.lateWeeks; r.notes.push("Đã trả tiền trọ tuần này."); }
      const b = (d.loans ?? []).find((l) => l.kind === "bank");
      if (b) {
        const inst = Math.min(b.weekly ?? b.left, b.left), p = Math.min(inst, s.money);
        s.money -= p;
        r.paid += p;
        b.left -= p;
        r.bankShort = inst - p;
        if (r.bankShort > 0) {
          r.lateFee = Math.round((r.bankShort * BANK.lateFee) / 1000) * 1000;
          b.left += r.lateFee;
          b.late = (b.late ?? 0) + 1;
          r.repLost += BANK.lateRep;
          r.notes.push("Trễ kỳ trả góp: Quỹ tín dụng tính thêm phí trễ hẹn.");
        } else { delete b.late; r.notes.push(b.left > 0 ? "Đã trả một kỳ góp." : "Đã trả xong khoản vay Quỹ tín dụng!"); }
        d.loans = (d.loans ?? []).filter((l) => l.left > 0);
      }
      if (r.repLost) { r.repLost = Math.min(r.repLost, s.reputation); s.reputation -= r.repLost; }
    });
    return r;
  }

  /** Lời nhắc buổi sáng (Thứ Bảy nhắc trước, Chủ Nhật nhắc lại; khoản mượn sắp tới hẹn). */
  reminders(day: number): string[] {
    if (!this.enabled) return [];
    const out: string[] = [];
    if (day % 7 === 6) out.push(`Tối mai tới hẹn trả tiền trọ và các khoản góp: ${fmt(this.duesTotal)}`);
    if (day % 7 === 0) out.push(`Tối nay trả tiền trọ và các khoản góp: ${fmt(this.duesTotal)}`);
    for (const l of this.loans) if (l.kind !== "bank") {
      if (l.due - day === 2) out.push(l.kind === "family" ? `Còn 2 ngày tới hẹn trả mẹ ${fmt(l.left)}` : `Còn 2 ngày tới hẹn trả Cô Ba ${fmt(l.left)}`);
      else if (day === l.due + 1) out.push(l.kind === "family" ? `Đã quá hẹn trả mẹ ${fmt(l.left)}` : `Đã quá hẹn trả Cô Ba ${fmt(l.left)}`);
    }
    return out;
  }

  // ---------------------------------------------------------------- làm lại
  /** Cô Ba có cho mua chịu không: null = được, còn lại là lý do. `canBrew` = còn pha được ly nào không. */
  helpBlocked(canBrew: boolean): string | null {
    if (this.loan("coba")) return "Trả xong gói mua chịu lần trước đã.";
    if (this.d.helpDay !== undefined && this.day - this.d.helpDay < HELP.every) return `Cô Ba mới cho mua chịu rồi. ${HELP.every - (this.day - this.d.helpDay)} ngày nữa hãy hỏi lại.`;
    if (this.state.value.money >= HELP.moneyUnder || canBrew) return "Chỉ khi cạn vốn và hết nguyên liệu, Cô Ba mới cho mua chịu.";
    return null;
  }
  help(canBrew: boolean): boolean {
    if (!this.enabled || this.helpBlocked(canBrew)) return false;
    const day = this.day;
    this.write((d, s) => {
      const st = (s.stock ??= {});
      for (const [k, n] of Object.entries(HELP.stock)) st[k] = (st[k] ?? 0) + n;
      d.loans = [...(d.loans ?? []), { kind: "coba", left: HELP.owe, due: day + HELP.days }];
      d.helpDay = day;
    });
    return true;
  }

  /** Ván cũ lần đầu gặp luật mới → báo một lần. */
  firstNotice(): boolean {
    if (!this.enabled || this.d.told) return false;
    const old = this.day > 1;
    this.write((d) => { d.told = true; });
    return old;
  }
}

const fmt = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";

/** Làm sạch dữ liệu lưu. */
export function cleanDebt(raw: unknown): DebtState | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as DebtState, num = (v: unknown, max: number) => (typeof v === "number" && isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0);
  const out: DebtState = {};
  if (num(r.arrears, 99_999_999)) out.arrears = num(r.arrears, 99_999_999);
  if (num(r.lateWeeks, 9999)) out.lateWeeks = num(r.lateWeeks, 9999);
  if (typeof r.helpDay === "number" && isFinite(r.helpDay)) out.helpDay = Math.round(r.helpDay);
  if (r.told) out.told = true;
  const seen = new Set<string>();
  const loans = (Array.isArray(r.loans) ? r.loans : []).filter((l) => l && (l.kind === "family" || l.kind === "bank" || l.kind === "coba") && !seen.has(l.kind) && num(l.left, 99_999_999) > 0 && (seen.add(l.kind), true))
    .map((l) => ({ kind: l.kind, left: num(l.left, 99_999_999), due: num(l.due, 9_999_999), ...(num(l.weekly, 99_999_999) ? { weekly: num(l.weekly, 99_999_999) } : {}), ...(num(l.late, 9999) ? { late: num(l.late, 9999) } : {}) }));
  if (loans.length) out.loans = loans;
  return out;
}
