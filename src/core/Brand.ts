import type { GameState } from "./GameState";

/**
 * Phase 37 — Thương hiệu của quán: độ nhận biết, tiếng tăm (tin đồn tốt / xấu), bảng hiệu, ly in tên, khách quen theo thương hiệu.
 * Số liệu là của trò chơi, mô phỏng giản lược.
 */
export interface BrandState {
  /** Độ nhận biết 0–100: bao nhiêu người trong phường biết tới tên quán. */
  aw: number;
  /** Tiếng tăm −50…50: khách vừa ý thì khen, chờ lâu bỏ đi thì chê. */
  buzz: number;
  /** Bảng hiệu: 0 chưa có, 1 sơn lại biển tên trên xe, 2 đèn rọi biển tên. */
  sign: number;
  /** Số ly in tên quán còn trong kho; tổng đã dùng. */
  cups: number; used?: number;
  /** Tin đồn gần nhất. */
  rumor?: { day: number; good: boolean; text: string };
  /** Đếm số tin đồn tốt / xấu đã có. */
  goodRumors?: number; badRumors?: number;
  /** Phase 39: ngày có tin đồn tốt / xấu gần nhất. */
  lastGood?: number; lastBad?: number;
}

export const SIGNS = [
  { tier: 1, name: "Sơn lại biển tên trên xe", price: 300_000, needRep: 1, perDay: 0.5, text: "Chữ to, viền sáng ngay trên thân xe, ai đi ngang cũng đọc được tên quán." },
  { tier: 2, name: "Đèn rọi biển tên", price: 900_000, needRep: 3, perDay: 1.2, text: "Sáng cả buổi tối, đứng đầu phố cũng thấy." },
];
export const CUP_PACK = { n: 100, price: 150_000 };
export const BRAND = {
  /** Mỗi ly bán ra: khách vừa ý / bình thường làm độ nhận biết tăng bấy nhiêu; ly in tên cộng thêm. */
  happy: 0.1, okay: 0.05, printed: 0.22,   // 0.40.1 (Phase 39): 0,16 / 0,08 → người bán đều tay đầy 100 sau ~3 tuần, bảng hiệu và ly in tên gần như vô nghĩa
  /** Mỗi sáng độ nhận biết phai đi bấy nhiêu phần (người ta quên dần nếu không thấy quán). */
  fade: 0.03,
  /** Tiếng tăm: khen / chê mỗi khách; mỗi sáng nguôi đi bấy nhiêu phần. */
  buzzHappy: 0.5, buzzOkay: 0.1, buzzLost: -2.5, buzzCool: 0.12,
  /** Tờ rơi ở công viên cộng độ nhận biết. */
  flyer: 3,
  /** Ngưỡng tiếng tăm để có tin đồn tốt / xấu, và độ nhận biết được / mất. */
  goodAt: 12, badAt: -10, goodAw: 4, badAw: 3,
  /** Phase 39: hai tin đồn cùng loại cách nhau ít nhất bấy nhiêu ngày (trước đây gần như sáng nào cũng có tin đồn tốt). */
  rumorGap: 4,
  /** Khách đông hơn tối đa từ độ nhận biết và tiếng tăm. */
  awMax: 0.15, buzzMax: 0.08,
};

const GOOD = [
  "Có bạn sinh viên đăng ảnh ly cà phê của quán lên nhóm “Ăn gì ở Hiên Nhà”, nhiều người hỏi địa chỉ.",
  "Mấy cô ở chợ rủ nhau: “Cà phê xe đó pha ngon mà dễ thương lắm, ghé thử đi!”",
  "Anh Hoàng giới thiệu quán cho cả phòng làm việc, sáng mai có người hỏi đường tới quán.",
  "Một bác xe ôm khen quán với khách: “Ngồi đây uống ly cà phê chờ cũng được, ngon mà rẻ.”",
];
const BAD = [
  "Nghe đồn ở chợ: “Xe cà phê đó đông mà chờ lâu quá, hôm qua tôi bỏ về.”",
  "Có người kể với hàng xóm là đứng chờ mãi không tới lượt, chắc mai không ghé nữa.",
  "Mấy bạn học sinh rủ nhau đi quán khác vì “chờ lâu, trễ giờ vào lớp”.",
];

export class Brand {
  constructor(private state: GameState) {}

  get data(): BrandState { return this.state.value.brand ?? { aw: 0, buzz: 0, sign: 0, cups: 0 }; }
  private write(fn: (b: BrandState, s: { money: number; reputation: number }) => void): void {
    this.state.update((s) => { fn((s.brand ??= { aw: 0, buzz: 0, sign: 0, cups: 0 }), s); });
  }

  get awareness(): number { return Math.round(this.data.aw); }
  /** Số khách quen biết tới quán qua tên (để hiện cho người chơi). */
  get regulars(): number { return Math.floor(this.data.aw / 4); }
  get buzzLabel(): "good" | "normal" | "bad" { const b = this.data.buzz; return b >= BRAND.goodAt / 2 ? "good" : b <= BRAND.badAt / 2 ? "bad" : "normal"; }
  /** Khách đông hơn nhờ thương hiệu (nhân vào lượng khách). */
  get rateMul(): number {
    const d = this.data;
    const aw = (Math.min(100, Math.max(0, d.aw)) / 100) * BRAND.awMax;
    const buzz = (Math.max(-50, Math.min(50, d.buzz)) / 50) * BRAND.buzzMax;
    return Math.round((1 + aw + buzz) * 1000) / 1000;
  }

  /** Một ly bán ra: dùng ly in tên nếu còn; độ nhận biết và tiếng tăm tăng theo độ hài lòng. Trả về true nếu đã dùng ly in tên. */
  onSale(mood: "happy" | "okay" | string): boolean {
    let printed = false;
    this.write((b) => {
      const happy = mood === "happy";
      let add = happy ? BRAND.happy : BRAND.okay;
      if (b.cups > 0) { b.cups--; b.used = (b.used ?? 0) + 1; add += BRAND.printed; printed = true; }
      b.aw = Math.min(100, b.aw + add);
      b.buzz = Math.min(50, b.buzz + (happy ? BRAND.buzzHappy : BRAND.buzzOkay));
    });
    return printed;
  }
  /** Khách chờ lâu bỏ đi → người ta chê. */
  onLost(): void { this.write((b) => { b.buzz = Math.max(-50, b.buzz + BRAND.buzzLost); }); }
  /** Phase 38: cộng độ nhận biết (kết của tuyến truyện). */
  addAw(n: number): void { if (n > 0) this.write((b) => { b.aw = Math.min(100, b.aw + n); }); }
  /** Dán tờ rơi. */
  onFlyer(): void { this.write((b) => { b.aw = Math.min(100, b.aw + BRAND.flyer); }); }

  // ---- bảng hiệu, ly in tên ----
  nextSign() { return SIGNS.find((s) => s.tier === this.data.sign + 1) ?? null; }
  signBlocked(level: number): string | null {
    const n = this.nextSign();
    if (!n) return "Đã có đèn rọi";
    if (level < n.needRep) return `Cần uy tín Lv.${n.needRep}`;
    if (this.state.value.money < n.price) return "Chưa đủ tiền";
    return null;
  }
  buySign(level: number): boolean {
    const n = this.nextSign();
    if (!n || this.signBlocked(level)) return false;
    this.write((b, s) => { s.money -= n.price; b.sign = n.tier; b.aw = Math.min(100, b.aw + 5); });
    return true;
  }
  cupsBlocked(): string | null { return this.state.value.money < CUP_PACK.price ? "Chưa đủ tiền" : null; }
  buyCups(): boolean {
    if (this.cupsBlocked()) return false;
    this.write((b, s) => { s.money -= CUP_PACK.price; b.cups += CUP_PACK.n; });
    return true;
  }

  /**
   * Sang ngày mới: bảng hiệu làm người qua đường nhớ tên, độ nhận biết phai dần, tiếng tăm nguôi dần;
   * tiếng tăm đủ tốt / đủ xấu thì có tin đồn. Trả về các thông báo.
   */
  onNewDay(day: number, rng = Math.random): string[] {
    const notes: string[] = [];
    this.write((b) => {
      const sign = SIGNS.find((s) => s.tier === b.sign);
      b.aw = Math.max(0, Math.min(100, b.aw * (1 - BRAND.fade) + (sign?.perDay ?? 0)));
      if (b.buzz >= BRAND.goodAt && day - (b.lastGood ?? -99) >= BRAND.rumorGap && rng() < 0.6) {
        const text = GOOD[Math.floor(rng() * GOOD.length)];
        b.aw = Math.min(100, b.aw + BRAND.goodAw); b.rumor = { day, good: true, text }; b.goodRumors = (b.goodRumors ?? 0) + 1; b.lastGood = day; b.buzz *= 0.6;
        notes.push(`Tin đồn tốt về quán: ${text}`);
      } else if (b.buzz <= BRAND.badAt && day - (b.lastBad ?? -99) >= BRAND.rumorGap && rng() < 0.6) {
        const text = BAD[Math.floor(rng() * BAD.length)];
        b.aw = Math.max(0, b.aw - BRAND.badAw); b.rumor = { day, good: false, text }; b.badRumors = (b.badRumors ?? 0) + 1; b.lastBad = day; b.buzz *= 0.6;
        notes.push(`Tin đồn không hay về quán: ${text}`);
      }
      b.buzz *= 1 - BRAND.buzzCool;
    });
    return notes;
  }
}
