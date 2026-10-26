import type { GameState } from "./GameState";

/**
 * Phase 57 — Chương 2 của câu chuyện (sau khi khai trương quán có mặt bằng).
 * Mẹ lên thăm quán mới, chị Vy (đồng nghiệp cũ) ghé tâm sự, anh Quân (sếp cũ) mang tới một lời mời,
 * rồi tới ngã rẽ: mở chuỗi cùng anh Quân, giữ quán nhỏ sống chậm, hay về quê mở quán cho mẹ trông.
 * Mỗi đường một màn kết riêng (ghép theo những gì đã chọn), sau đó vẫn chơi tiếp với tác dụng của con đường đã chọn.
 */
export type Path = "chain" | "slow" | "home";
export const CH2 = {
  /** số ngày sau khai trương thì tới từng chuyện, và giờ trong ngày */
  steps: [
    { id: "c2-mom", after: 3, at: 8 * 60 },
    { id: "c2-vy", after: 6, at: 15 * 60 },
    { id: "c2-quan", after: 10, at: 10 * 60 },
    { id: "c2-crossroad", after: 14, at: 21 * 60 },
  ],
  /** tác dụng của từng con đường */
  chain: { rate: 1.08, weekly: 400_000 },
  /** Phase 62: sống chậm thì khách quý quán, ly ngon được tip thêm (bù cho hai đường kia có tiền gửi về) */
  slow: { patience: 1.15, tip: 1000 },
  home: { weekly: 300_000 },
};
export const PATH_NAME: Record<Path, string> = {
  chain: "Thương hiệu của cả phố",
  slow: "Một góc phố bình yên",
  home: "Quán nhỏ dưới quê",
};

export interface Ch2State { told?: Record<string, number>; path?: Path; pathDay?: number; seen?: boolean; paidWeek?: number }

export class Chapter2 {
  enabled = true;
  /** Boot: ngày khai trương quán có mặt bằng (null = chưa khai trương). */
  opened: () => number | null = () => null;
  constructor(private state: GameState) {}

  private get c(): Ch2State { return this.state.value.ch2 ?? {}; }
  private write(fn: (c: Ch2State) => void): void { this.state.update((s) => { fn((s.ch2 ??= {})); }); }

  told(id: string): boolean { return this.c.told?.[id] !== undefined; }
  markTold(id: string, day: number): void { this.write((c) => { (c.told ??= {})[id] = day; }); }
  get path(): Path | null { return this.enabled ? this.c.path ?? null : null; }
  get pathDay(): number | null { return this.c.pathDay ?? null; }
  get seen(): boolean { return !!this.c.seen; }
  markSeen(): void { this.write((c) => { c.seen = true; }); }
  choose(p: Path, day: number): void { this.write((c) => { c.path = p; c.pathDay = day; c.paidWeek = day; }); }
  /** Chương 2 đã bắt đầu chưa (đã khai trương). */
  get started(): boolean { return this.enabled && this.opened() !== null; }
  /** Đang ở chuyện thứ mấy (0–4) — cho bảng. */
  get progress(): number { return CH2.steps.filter((s) => this.told(s.id)).length; }

  /** Chuyện tiếp theo tới lúc kể (theo thứ tự, mỗi chuyện cách ngày khai trương một quãng). */
  next(day: number, minute: number): string | null {
    const o = this.opened();
    if (!this.enabled || o === null || this.c.path) return null;
    for (const s of CH2.steps) {
      if (this.told(s.id)) continue;
      return day - o >= s.after && minute >= s.at && minute < 22 * 60 ? s.id : null;
    }
    return null;
  }

  rateMul(): number { return this.path === "chain" ? CH2.chain.rate : 1; }
  patienceMul(): number { return this.path === "slow" ? CH2.slow.patience : 1; }
  /** Phase 62: tiền tip thêm cho mỗi ly ngon (sống chậm). */
  tipBonus(): number { return this.path === "slow" ? CH2.slow.tip : 0; }
  /** Sáng thứ Hai: tiền gửi về hằng tuần (chuỗi nhượng quyền hoặc quán dưới quê). */
  weekly(day: number): { amount: number; note: string } | null {
    const p = this.path;
    if (!p || p === "slow" || day % 7 !== 1 || (this.c.paidWeek ?? 0) >= day) return null;
    this.write((c) => { c.paidWeek = day; });
    return p === "chain" ? { amount: CH2.chain.weekly, note: "Tiền thương hiệu từ các quán nhượng quyền" } : { amount: CH2.home.weekly, note: "Quán nhỏ dưới quê mẹ trông gửi lên" };
  }
}

/** Những gì đã chọn trong chương 2 (và trước đó) để ghép màn kết. */
export interface EndingFacts {
  shop: string; days: number; regulars: number; motive?: string;
  mom: "tour" | "stay" | "sorry" | null;
  vy: "quit" | "join" | null;
  khang: "friends" | "open" | null;
}
/** Màn kết chương 2: các đoạn văn theo con đường đã chọn và những người đã gặp. */
export function endingLines(p: Path, f: EndingFacts): string[] {
  const out: string[] = [];
  if (p === "chain") out.push(`Một năm sau, cái tên “${f.shop}” đã có mặt ở năm quận. Quán nào cũng pha đúng công thức của bạn, và bạn vẫn giữ thói quen tự tay pha ly đầu tiên mỗi sáng ở góc phố cũ.`);
  else if (p === "slow") out.push(`Một năm sau, “${f.shop}” vẫn là một quán nhỏ giữa phố Hiên Nhà. Bạn mở cửa lúc 6 giờ, đóng cửa khi phố lên đèn, có thời gian đọc sách, đi chợ, ngồi uống trà với hàng xóm.`);
  else out.push(`Một năm sau, dưới quê có thêm một quán nhỏ mang tên “${f.shop}”. Mẹ trông quán buổi sáng, chiều nào cũng gọi video khoe hôm nay bán được bao nhiêu ly.`);
  if (f.mom === "tour") out.push("Mẹ vẫn hay kể với cả xóm về lần lên phố, được Cô Ba nắm tay, được Chú Tư mời trà.");
  else if (f.mom === "stay") out.push("Mấy hôm mẹ phụ quán năm đó, khách quen giờ vẫn còn hỏi thăm: “Bác gái dạo này khoẻ không?”");
  else if (f.mom === "sorry") out.push("Từ buổi tối ngồi với mẹ, tháng nào bạn cũng về quê ít nhất một lần.");
  if (f.vy === "join") out.push(p === "chain" ? "Chị Vy giờ lo đào tạo người pha cho các quán mới." : "Chị Vy vẫn trông ca chiều, khách văn phòng gọi chị là “chị quản lý”.");
  else if (f.vy === "quit") out.push("Chị Vy nghỉ việc, mở tiệm bánh nhỏ đầu hẻm. Sáng nào chị cũng ghé lấy một ly mang đi.");
  else out.push("Chị Vy vẫn đi làm văn phòng, cuối tuần lại dẫn cả phòng ghé quán.");
  if (f.khang === "friends") out.push("Bên kia đường, Khang vẫn bán trà sữa; hai quán vẫn chỉ khách qua lại cho nhau.");
  else if (f.khang === "open") out.push("Bên kia đường, ki-ốt của Khang vẫn sáng đèn. Cạnh tranh thì cạnh tranh, gặp nhau vẫn gật đầu chào.");
  out.push(f.regulars ? `${f.regulars} vị khách quen vẫn gọi “như mọi khi”, và bạn vẫn nhớ món của từng người.` : "Những vị khách đầu tiên giờ đã thành người quen của quán.");
  out.push(p === "chain" ? "Bạn đã đưa ly cà phê của góc phố này đi thật xa." : p === "slow" ? "Bạn đã tìm được nhịp sống mà ngày nộp đơn nghỉ việc mình hằng mong." : "Bạn đã mang ly cà phê của phố về tới tận nhà.");
  return out;
}
