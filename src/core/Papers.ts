import { DONATE, OFFICES, PAPERS, POWER_BILL, QR_BONUS, QUIZ, QUIZ_PASS, SAVING_RATE, TAX_FREE_UNDER, TAX_LATE, TAX_RATE, TRUST_BONUS, office, paper, type OfficeId, type PaperId, type QuizQ } from "../data/papers";
import type { GameState } from "./GameState";

/** Giấy tờ & thuế (Phase 17). */
export interface PaperState {
  /** Ngày được cấp. */
  issued?: number;
  /** Còn hạn tới hết ngày này (không ghi = không hết hạn). */
  until?: number;
  /** Đã nộp hồ sơ, tới ngày này có kết quả. */
  readyDay?: number;
}
export interface TaxState { week: number; amount: number; paid: boolean; late?: boolean }
export interface PapersState {
  docs: Partial<Record<PaperId, PaperState>>; tax?: TaxState; taxPaidTotal?: number;
  /** Phase 18: số lần đã bị nhắc / phạt liên tiếp theo từng loại kiểm tra, tổng tiền phạt, số lần kiểm tra, ngày đạt gần nhất. */
  warn?: Partial<Record<"sidewalk" | "food", number>>; fines?: number; checks?: number; lastOk?: Partial<Record<"sidewalk" | "food", number>>;
  /** Phase 36: tiền gửi tiết kiệm, tổng lãi đã nhận, tuần đã ủng hộ quỹ khuyến học, tổng tiền điện đã trả. */
  savings?: number; interest?: number; donatedWeek?: number; donated?: number; powerPaid?: number;
}
/** Nợ thuế để sang tuần sau: trừ bấy nhiêu uy tín (Phase 18). */
export const TAX_LATE_REPUTATION = 3;
export type PaperStatus = "none" | "pending" | "valid" | "expired";

export const weekOf = (day: number) => Math.floor((day - 1) / 7);
/** Thứ Hai–Thứ Sáu (Ngày 1 là Thứ Hai). */
export const isWeekday = (day: number) => { const d = day % 7; return d >= 1 && d <= 5; };

export class Papers {
  constructor(private state: GameState) {}

  get data(): PapersState { return this.state.value.papers ?? { docs: {} }; }
  private write(fn: (p: PapersState, s: { money: number }) => void): void {
    this.state.update((s) => { fn((s.papers ??= { docs: {} }), s); });
  }
  private get day(): number { return this.state.value.day; }

  status(id: PaperId): PaperStatus {
    const d = this.data.docs[id];
    if (!d) return "none";
    if (d.issued === undefined) return "pending";
    return d.until !== undefined && this.day > d.until ? "expired" : "valid";
  }
  valid(id: PaperId): boolean { return this.status(id) === "valid"; }
  doc(id: PaperId): PaperState | undefined { return this.data.docs[id]; }
  /** Dòng trạng thái để hiện cho người chơi. */
  statusText(id: PaperId): string {
    const d = this.data.docs[id], st = this.status(id);
    if (st === "none") return "Chưa có";
    if (st === "pending") return `Đã nộp hồ sơ — có kết quả từ Ngày ${d!.readyDay}`;
    if (st === "expired") return `Hết hạn từ Ngày ${d!.until! + 1}`;
    return d!.until !== undefined ? `Còn hạn tới hết Ngày ${d!.until}` : "Đã có";
  }

  /** Cơ quan có đang làm việc không. */
  isOpen(id: OfficeId, day = this.day, minute = this.state.value.minuteOfDay): boolean {
    const o = office(id);
    const sat = day % 7 === 6;
    const shifts = sat && o.sat ? o.sat : !o.weekend && !isWeekday(day) ? [] : o.shifts;
    return shifts.some(([a, b]) => minute >= a && minute < b);
  }

  /** Vì sao chưa làm được giấy này (null = làm được). */
  blocked(id: PaperId): string | null {
    const p = paper(id), st = this.status(id);
    if (st === "pending") return "Hồ sơ đang chờ kết quả";
    if (st === "valid" && !p.valid) return "Đã có";
    if (!this.isOpen(p.office)) return "Ngoài giờ làm việc";
    if (id === "food" && !this.valid("health")) return "Cần Giấy khám sức khoẻ còn hạn";
    if (this.state.value.money < p.fee) return "Chưa đủ tiền";
    return null;
  }

  /** Nộp hồ sơ / xin cấp / gia hạn. Trả về false nếu chưa làm được. (Giấy "food" phải qua bài hỏi nhanh — dùng passQuiz.) */
  apply(id: PaperId): boolean {
    if (id === "food" || this.blocked(id)) return false;
    return this.grant(id);
  }

  private grant(id: PaperId): boolean {
    const p = paper(id), day = this.day;
    this.write((ps, s) => {
      s.money -= p.fee;
      if (p.wait > 0) ps.docs[id] = { readyDay: day + p.wait };
      else {
        // gia hạn khi còn hạn thì cộng nối tiếp vào hạn cũ
        const old = ps.docs[id];
        const from = old?.until !== undefined && old.until >= day ? old.until : day - 1;
        ps.docs[id] = { issued: day, ...(p.valid ? { until: from + p.valid } : {}) };
      }
    });
    return true;
  }

  /** 3 câu hỏi của hôm nay (cố định theo ngày). */
  quiz(): QuizQ[] {
    const start = (this.day * 5) % QUIZ.length;
    return [0, 2, 4].map((k) => QUIZ[(start + k) % QUIZ.length]);
  }
  /** Nộp bài: answers[i] = lựa chọn của câu i. Đúng từ QUIZ_PASS câu thì được cấp. Trả về số câu đúng, hoặc -1 nếu chưa đủ điều kiện làm. */
  passQuiz(answers: number[]): number {
    if (this.blocked("food")) return -1;
    const right = this.quiz().filter((q, i) => answers[i] === q.answer).length;
    if (right >= QUIZ_PASS) this.grant("food");
    return right;
  }

  /** Khách yên tâm khi quầy đủ giấy khám sức khoẻ + cam kết ATTP. */
  get trustMul(): number { return (this.valid("health") && this.valid("food") ? 1 + TRUST_BONUS : 1) * (this.valid("account") ? 1 + QR_BONUS : 1); }

  /** Điều kiện giấy tờ khi nâng cấp quầy (null = không vướng). */
  upgradeNeeds(id: string, nextTier: number): string | null {
    if (id === "seats" && !this.valid("sidewalk")) return "Cần Giấy phép sử dụng tạm thời vỉa hè";
    if (nextTier >= 2 && !this.valid("biz")) return "Cần Đăng ký hộ kinh doanh";
    if (id === "machine" && nextTier >= 2 && !this.valid("fire")) return "Cần bình chữa cháy & biên bản phòng cháy";
    if (id === "machine" && nextTier >= 2 && !this.valid("power")) return "Cần Hợp đồng mua điện cho quầy (Điện lực)";
    return null;
  }
  /** Điều kiện để đặt đồ trang trí lên vỉa hè. */
  decorNeeds(): string | null { return this.valid("sidewalk") ? null : "Cần Giấy phép sử dụng tạm thời vỉa hè"; }

  // ---- thuế ----
  get tax(): TaxState | undefined { return this.data.tax; }
  get taxOwed(): number { const t = this.tax; return t && !t.paid ? t.amount : 0; }

  /**
   * Gọi khi sang ngày mới: trả kết quả hồ sơ tới hẹn; đầu tuần thì tính thuế tuần trước (nếu đã đăng ký hộ kinh doanh).
   * Trả về các thông báo cho người chơi.
   */
  onNewDay(day: number): string[] {
    const notes: string[] = [];
    this.write((ps) => {
      for (const p of PAPERS) {
        const d = ps.docs[p.id];
        if (d && d.issued === undefined && d.readyDay !== undefined && day >= d.readyDay) {
          ps.docs[p.id] = { issued: day, ...(p.valid ? { until: day - 1 + p.valid } : {}) };
          notes.push(`Đã có ${p.name}`);
        } else if (d?.until !== undefined && day === d.until + 1) notes.push(`${p.name} đã hết hạn — cần gia hạn`);
        else if (d?.until !== undefined && day === d.until) notes.push(`${p.name} hết hạn sau hôm nay`);
      }
    });
    // Phase 36: đầu tuần — tiền điện theo mức máy pha, lãi tiết kiệm
    if (day % 7 === 1 && day > 1) {
      const tier = this.machineTier();
      const bill = this.valid("power") ? POWER_BILL[Math.min(POWER_BILL.length - 1, tier)] ?? 0 : 0;
      if (bill) {
        const paid = Math.min(bill, this.state.value.money);
        this.write((ps, s) => { s.money -= paid; ps.powerPaid = (ps.powerPaid ?? 0) + paid; });
        notes.push(`Tiền điện tuần trước: ${paid.toLocaleString("vi-VN")}đ (đã trừ tự động)`);
      }
      const sv = this.data.savings ?? 0;
      const gain = sv > 0 ? Math.round((sv * SAVING_RATE) / 100) * 100 : 0;
      if (gain) {
        this.write((ps) => { ps.savings = (ps.savings ?? 0) + gain; ps.interest = (ps.interest ?? 0) + gain; });
        notes.push(`Tiền lãi tiết kiệm tuần này: +${gain.toLocaleString("vi-VN")}đ`);
      }
    }
    if (day % 7 === 1 && day > 1 && this.valid("biz")) {
      const week = weekOf(day) - 1;
      const revenue = (this.state.value.history ?? []).filter((h) => weekOf(h.day) === week).reduce((n, h) => n + h.revenue, 0);
      const base = revenue >= TAX_FREE_UNDER ? Math.round((revenue * TAX_RATE) / 1000) * 1000 : 0;
      const old = this.taxOwed;
      const carry = old ? Math.round((old * (1 + TAX_LATE)) / 1000) * 1000 : 0;
      const amount = base + carry;
      this.write((ps) => { ps.tax = { week, amount, paid: amount === 0, late: carry > 0 }; });
      if (carry > 0) {
        this.state.update((s) => { s.reputation = Math.max(0, s.reputation - TAX_LATE_REPUTATION); });
        notes.push(`Nợ thuế quá hạn: uy tín −${TAX_LATE_REPUTATION}`);
      }
      notes.push(amount ? `Thuế tuần trước: ${amount.toLocaleString("vi-VN")}đ${carry ? " (gồm khoản nộp trễ +10%)" : ""} — nộp ở Đội thuế phường` : "Tuần trước doanh thu dưới 1.000.000đ — được miễn thuế");
    }
    return notes;
  }

  taxBlocked(): string | null {
    if (!this.taxOwed) return "Không có khoản thuế nào phải nộp";
    if (!this.isOpen("thue")) return "Ngoài giờ làm việc";
    if (this.state.value.money < this.taxOwed) return "Chưa đủ tiền";
    return null;
  }
  /** Nộp thuế. Trả về số tiền đã nộp (0 nếu chưa nộp được). */
  payTax(): number {
    if (this.taxBlocked()) return 0;
    const amount = this.taxOwed;
    this.write((ps, s) => { s.money -= amount; ps.tax!.paid = true; ps.taxPaidTotal = (ps.taxPaidTotal ?? 0) + amount; });
    return amount;
  }

  // ---- Phase 36: ngân hàng, quỹ khuyến học ----
  /** Mức máy pha hiện tại (để tính tiền điện). */
  machineTier: () => number = () => (this.state.value as unknown as { upgrades?: Record<string, number> }).upgrades?.machine ?? 0;
  get savings(): number { return this.data.savings ?? 0; }
  /** Vì sao chưa gửi / rút được (null = làm được). */
  bankBlocked(kind: "in" | "out", amount: number): string | null {
    if (!this.valid("account")) return "Cần mở tài khoản trước";
    if (!this.isOpen("nganhang")) return "Ngoài giờ làm việc";
    if (amount <= 0) return kind === "in" ? "Số tiền không hợp lệ" : "Chưa có tiền gửi";
    if (kind === "in" && this.state.value.money < amount) return "Chưa đủ tiền";
    if (kind === "out" && this.savings < amount) return "Tiền gửi không đủ";
    return null;
  }
  deposit(amount: number): boolean {
    if (this.bankBlocked("in", amount)) return false;
    this.write((ps, s) => { s.money -= amount; ps.savings = (ps.savings ?? 0) + amount; });
    return true;
  }
  withdraw(amount = this.savings): boolean {
    if (this.bankBlocked("out", amount)) return false;
    this.write((ps, s) => { s.money += amount; ps.savings = (ps.savings ?? 0) - amount; });
    return true;
  }
  donateBlocked(): string | null {
    if (!this.isOpen("truong")) return "Ngoài giờ làm việc";
    if (this.data.donatedWeek === weekOf(this.day)) return "Tuần này đã ủng hộ rồi";
    if (this.state.value.money < DONATE.amount) return "Chưa đủ tiền";
    return null;
  }
  /** Ủng hộ quỹ khuyến học: trừ tiền, cộng uy tín (mỗi tuần một lần). */
  donate(): boolean {
    if (this.donateBlocked()) return false;
    const week = weekOf(this.day);
    this.write((ps, s) => { s.money -= DONATE.amount; ps.donatedWeek = week; ps.donated = (ps.donated ?? 0) + DONATE.amount; });
    this.state.update((s) => { s.reputation += DONATE.rep; });
    return true;
  }

  /** Cấp sẵn mọi giấy tờ còn hạn dài (dùng cho test các phase khác). */
  grantAll(): void {
    const day = this.day;
    this.write((ps) => { for (const p of PAPERS) ps.docs[p.id] = { issued: day, ...(p.valid ? { until: day + 9999 } : {}) }; });
  }

  get offices() { return OFFICES; }
}
