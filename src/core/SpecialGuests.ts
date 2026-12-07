import type { CafeItemId } from "./Cafe";
import type { GameState, GameStateData } from "./GameState";

/**
 * Phase 70 — Khách đặc biệt và chuyện trong quán.
 * Ba người quen trên phố (Ông Bảy, Cô Sáu, Anh Phong) thỉnh thoảng vào quán ngồi lâu và kể chuyện. Mỗi người một chuỗi
 * ba chương: hết mỗi chương họ nhờ một việc nhỏ (treo tranh, có bếp, quán được khen, đặt đêm nhạc…); làm xong thì lần sau
 * họ ghé kể tiếp. Hết chương ba là một kỷ niệm dán vào Sổ ảnh. Mỗi người tối đa một chương mỗi ngày, chỉ ghé trong giờ quen.
 * Chỉ lưu trên máy (s.vips).
 */
export type SpecialId = "ongbay" | "cosau" | "anhphong";
export type Need =
  | { kind: "own"; item: CafeItemId }
  | { kind: "sell"; recipe: string; n: number }
  | { kind: "rating"; min: number }
  | { kind: "music" };

export interface Chapter {
  /** Việc cần xong trước khi khách ghé kể chương này (chương 1 không cần gì). */
  need?: Need;
  /** Dòng nhắc trong bảng Nâng cấp quán khi đang chờ chương này. */
  hint: string;
  /** Lời kể (lần lượt từng câu); câu cuối thường là lời nhờ cho chương sau. */
  lines: string[];
  reward: { money: number; reputation: number };
}
export interface Special {
  id: SpecialId; name: string; look: string; story: string;
  /** Món ruột (gọi khi vào quán). */
  recipe: string;
  /** Giờ hay ghé (phút trong ngày): [từ, tới]. */
  hours: [number, number][];
  /** Khoảnh khắc trong Sổ ảnh khi xong cả ba chương. */
  moment: "pho-xua" | "ganh-rau" | "hoang-hon";
  chapters: [Chapter, Chapter, Chapter];
}

const H = (h: number, m = 0) => h * 60 + m;

export const SPECIALS: Special[] = [
  {
    id: "ongbay", name: "Ông Bảy", look: "ongbay", story: "Phố Hiên Nhà ngày xưa", recipe: "den", moment: "pho-xua",
    hours: [[H(7), H(10)], [H(15), H(17, 30)]],
    chapters: [
      { hint: "Ông Bảy hay ghé buổi sáng sớm hoặc chiều mát, gọi ly cà phê đen.", reward: { money: 50_000, reputation: 2 },
        lines: [
          "Quán con ngồi mát ghê. Hồi ông còn trẻ, chỗ này là con đường đất đỏ, mưa xuống là lội tới mắt cá.",
          "Hàng bằng lăng ngoài kia là ông với mấy ông bạn trồng đó. Giờ cây lớn hơn ông rồi.",
          "Phải chi trên tường có tấm tranh phố cũ, ông ngồi nhìn cho đỡ nhớ. Con treo một tấm nghen.",
        ] },
      { need: { kind: "own", item: "tranh" }, hint: "Ông Bảy muốn trên tường có Tranh phố cũ (mua ở Nâng cấp quán).", reward: { money: 80_000, reputation: 3 },
        lines: [
          "Ờ, đúng cái góc này rồi! Ngày xưa bà nhà ông bán quán cóc ngay đầu ngõ, ly cà phê vợt, ghế đẩu thấp lè tè.",
          "Sáng nào cũng có mấy ông xe ôm, mấy cô bán rau ghé ngồi. Không ai giàu mà ai cũng vui.",
          "Bà nhà ông nói: quán đông là nhờ ly cà phê đen ngon. Con bán được năm ly đen trong một ngày, ông kể tiếp chuyện tấm ảnh cho nghe.",
        ] },
      { need: { kind: "sell", recipe: "den", n: 5 }, hint: "Ông Bảy chờ quán bán được 5 ly cà phê đen trong một ngày (ông ghé buổi chiều).", reward: { money: 150_000, reputation: 4 },
        lines: [
          "Nghe nói hôm nay quán bán cà phê đen chạy lắm. Giống quán bà nhà ông hồi đó ghê.",
          "Đây, tấm ảnh phố mình chụp năm ông ba mươi tuổi. Bà nhà ông đứng cười ở góc trái đó con.",
          "Ông để lại cho quán. Phố đổi nhiều rồi, mà còn chỗ ngồi uống cà phê, kể chuyện, là còn phố Hiên Nhà.",
        ] },
    ],
  },
  {
    id: "cosau", name: "Cô Sáu", look: "cosau", story: "Gánh rau của má", recipe: "tratac", moment: "ganh-rau",
    hours: [[H(10, 30), H(13, 30)]],
    chapters: [
      { hint: "Cô Sáu hay ghé lúc trưa, sau buổi chợ, gọi ly trà tắc.", reward: { money: 50_000, reputation: 2 },
        lines: [
          "Dọn sạp xong ghé quán con ngồi cho mát. Bán rau từ năm giờ sáng, giờ mới được ngồi.",
          "Hồi nhỏ cô theo má gánh rau từ dưới quê lên, đi bộ cả chục cây số. Má nói rau phải hái lúc còn sương mới ngọt.",
          "Quán con mà có cái bếp nhỏ, làm bánh mì nóng, cô bỏ mối rau thơm với dưa leo cho, rau sáng nay hái đó.",
        ] },
      { need: { kind: "own", item: "kitchen" }, hint: "Cô Sáu chờ quán có Bếp nhỏ để bỏ mối rau (mua ở Nâng cấp quán).", reward: { money: 80_000, reputation: 3 },
        lines: [
          "Bếp đỏ lửa rồi kìa! Mùi bánh mì chảo thơm tới ngoài chợ luôn đó con.",
          "Con gái cô đang học trên thành phố, năm nay ra trường. Nó hay nói muốn về phố mình mở tiệm nhỏ như con.",
          "Chừng nào quán được khách khen nhiều, cỡ bốn sao, cô dắt nó tới ngồi coi người ta làm ăn ra sao.",
        ] },
      { need: { kind: "rating", min: 4 }, hint: "Cô Sáu chờ quán được đánh giá từ 4 sao trở lên.", reward: { money: 150_000, reputation: 4 },
        lines: [
          "Con gái cô đây nè, nó về thăm má mấy bữa. Nghe khách khen quán con quá trời nên đòi ghé.",
          "Nó nói chừng ra trường sẽ về phụ má bán rau, rồi dành dụm mở tiệm. Cô mừng muốn khóc.",
          "Cảm ơn con. Gánh rau của má cô giờ có người nối rồi. Bữa nào cô gửi quán bó rau ngon nhất.",
        ] },
    ],
  },
  {
    id: "anhphong", name: "Anh Phong", look: "anhphong", story: "Tấm ảnh lúc phố lên đèn", recipe: "sua", moment: "hoang-hon",
    hours: [[H(17, 30), H(20, 30)]],
    chapters: [
      { hint: "Anh Phong hay ghé lúc chiều tối, gọi ly cà phê sữa.", reward: { money: 50_000, reputation: 2 },
        lines: [
          "Tôi đi chụp hoàng hôn ngoài bờ sông về. Ghé quán mình vì ánh đèn vàng trong này đẹp quá.",
          "Tôi đang gom ảnh cho một cuộc triển lãm nhỏ, chủ đề là những quán quen trên phố.",
          "Bữa nào quán có đêm nhạc, nhắn tôi nha. Tôi muốn chụp lúc cả quán cùng nghe đàn.",
        ] },
      { need: { kind: "music" }, hint: "Anh Phong chờ một tối quán có đêm nhạc (đặt ở Nâng cấp quán trước 18:00).", reward: { money: 80_000, reputation: 3 },
        lines: [
          "Đúng cái không khí tôi tìm! Tiếng đàn, tiếng ly chạm nhau, ai cũng thả lỏng.",
          "Tấm này chắc chọn làm ảnh chính. Mà thiếu chút ánh đèn ấm ngoài cửa sổ.",
          "Quán treo thêm dây đèn lồng đi. Lần sau tôi chụp lại, tặng quán một tấm in thật lớn.",
        ] },
      { need: { kind: "own", item: "denlong" }, hint: "Anh Phong chờ quán treo Dây đèn lồng (mua ở Nâng cấp quán).", reward: { money: 150_000, reputation: 4 },
        lines: [
          "Đèn lồng đỏ, đèn vàng trong quán, ngoài kia phố lên đèn. Đẹp hơn tôi tưởng nhiều.",
          "Triển lãm tuần sau mở rồi. Ảnh quán mình treo ngay cửa vào, ghi tên quán to đùng.",
          "Tấm này tôi in riêng tặng quán. Cảm ơn đã giữ một góc ấm áp như vầy cho cả phố.",
        ] },
    ],
  },
];
export const SPECIAL_BY_ID: Record<SpecialId, Special> = Object.fromEntries(SPECIALS.map((s) => [s.id, s])) as Record<SpecialId, Special>;
export const isSpecialId = (x: unknown): x is SpecialId => typeof x === "string" && x in SPECIAL_BY_ID;

/** Lần đầu ghé không sớm hơn ngày này (sau khai trương). Mỗi lượt dò khách: xác suất có khách đặc biệt ghé. */
export const SPECIAL_RULES = { every: 15, chance: 0.5, patienceMul: 2, eatMul: 1.8 };

export interface SpecialState { ch: number; day?: number }
export interface NeedCtx { day: number; minute: number; owns(id: CafeItemId): boolean; sold(recipe: string): number; rating: number; musicOn: boolean }

export class SpecialGuests {
  /** Tắt được trong test các phase cũ (khách đặc biệt mở hội thoại bất ngờ). */
  enabled = true;
  constructor(private state: GameState) {}

  private get raw(): Record<string, SpecialState> { return this.state.value.vips ?? {}; }
  /** Số chương đã kể (0–3). */
  ch(id: SpecialId): number { const c = this.raw[id]?.ch; return typeof c === "number" ? Math.max(0, Math.min(3, Math.floor(c))) : 0; }
  done(id: SpecialId): boolean { return this.ch(id) >= 3; }
  /** Chương kế tiếp (chưa xong), hoặc null nếu đã xong cả ba. */
  next(id: SpecialId): Chapter | null { const c = this.ch(id); return c < 3 ? SPECIAL_BY_ID[id].chapters[c] : null; }

  met(need: Need | undefined, x: NeedCtx): boolean {
    if (!need) return true;
    switch (need.kind) {
      case "own": return x.owns(need.item);
      case "sell": return x.sold(need.recipe) >= need.n;
      case "rating": return x.rating >= need.min;
      case "music": return x.musicOn;
    }
  }
  inHours(id: SpecialId, minute: number): boolean { return SPECIAL_BY_ID[id].hours.some(([a, b]) => minute >= a && minute < b); }

  /** Những người có thể ghé lúc này: chưa xong truyện, hôm nay chưa kể, đúng giờ quen, đã xong việc nhờ. */
  due(x: NeedCtx): Special[] {
    if (!this.enabled) return [];
    return SPECIALS.filter((s) => {
      const c = this.ch(s.id);
      if (c >= 3 || this.raw[s.id]?.day === x.day || !this.inHours(s.id, x.minute)) return false;
      return this.met(s.chapters[c].need, x);
    });
  }

  /** Kể xong một chương: ghi lại, trả về chương vừa kể (kèm phần thưởng) và có phải chương cuối không. */
  advance(id: SpecialId, day: number): { chapter: Chapter; index: number; last: boolean } | null {
    const c = this.ch(id);
    if (c >= 3) return null;
    const chapter = SPECIAL_BY_ID[id].chapters[c];
    this.state.update((s: GameStateData) => {
      const m = (s.vips ??= {});
      m[id] = { ch: c + 1, day };
      s.money += chapter.reward.money;
      s.reputation += chapter.reward.reputation;
    });
    return { chapter, index: c, last: c + 1 >= 3 };
  }
}
