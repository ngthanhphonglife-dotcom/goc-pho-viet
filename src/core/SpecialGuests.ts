import type { GameState, GameStateData } from "./GameState";

/**
 * Phase 70 — Khách đặc biệt và chuyện ở xe cà phê (0.101.99: chuyển từ trong quán ra phố).
 * Ba người quen trên phố (Ông Bảy, Cô Sáu, Anh Phong) trong giờ quen sẽ ghé xe cà phê, gọi món ruột rồi kể chuyện. Mỗi người một chuỗi
 * ba chương: hết mỗi chương họ nhờ một việc nhỏ (bán đủ số ly trong ngày, đạt mốc uy tín); làm xong thì lần sau
 * họ ghé kể tiếp. Hết chương ba là một kỷ niệm dán vào Sổ ảnh. Mỗi người tối đa một chương mỗi ngày, chỉ ghé trong giờ quen.
 * Chỉ lưu trên máy (s.vips).
 */
export type SpecialId = "ongbay" | "cosau" | "anhphong";
export type Need =
  | { kind: "sell"; recipe: string; n: number }
  | { kind: "rep"; min: number };

export interface Chapter {
  /** Việc cần xong trước khi khách ghé kể chương này (chương 1 không cần gì). */
  need?: Need;
  /** Dòng nhắc khi đang chờ chương này. */
  hint: string;
  /** Lời kể (lần lượt từng câu); câu cuối thường là lời nhờ cho chương sau. */
  lines: string[];
  /** 0.105.0: câu nói khác đi khi kể ở trong quán (số thứ tự câu trong lines) */
  indoor?: Record<number, string>;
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
      { hint: "Ghé sáng sớm hoặc chiều mát, gọi cà phê đen.", reward: { money: 50_000, reputation: 2 },
        indoor: { 0: "Quán của con nằm đúng chỗ ông hay ngồi hóng gió. Hồi ông còn trẻ, chỗ này là con đường đất đỏ, mưa xuống là lội tới mắt cá." },
        lines: [
          "Xe cà phê của con đứng đúng chỗ ông hay ngồi hóng gió. Hồi ông còn trẻ, chỗ này là con đường đất đỏ, mưa xuống là lội tới mắt cá.",
          "Hàng bằng lăng ngoài kia là ông với mấy ông bạn trồng đó. Giờ cây lớn hơn ông rồi.",
          "Ông mê ly cà phê đen, đắng mà thơm. Con bán được ba ly đen trong một ngày, ông ghé kể tiếp chuyện quán cóc của bà nhà ông.",
        ] },
      { need: { kind: "sell", recipe: "den", n: 3 }, hint: "Bán 3 ly cà phê đen trong một ngày, ông sẽ ghé kể tiếp.", reward: { money: 80_000, reputation: 3 },
        lines: [
          "Nghe nói hôm nay con bán cà phê đen chạy lắm. Giống quán cóc của bà nhà ông hồi đó ghê: ly cà phê vợt, ghế đẩu thấp lè tè.",
          "Sáng nào cũng có mấy ông xe ôm, mấy cô bán rau ghé ngồi. Không ai giàu mà ai cũng vui.",
          "Bà nhà ông nói: quán đông là nhờ ly cà phê đen ngon. Con bán được năm ly đen trong một ngày, ông kể tiếp chuyện tấm ảnh cho nghe.",
        ] },
      { need: { kind: "sell", recipe: "den", n: 5 }, hint: "Bán 5 ly cà phê đen trong một ngày, ông sẽ ghé kể tiếp.", reward: { money: 150_000, reputation: 4 },
        indoor: { 0: "Nghe nói hôm nay quán bán cà phê đen chạy lắm. Giống quán bà nhà ông hồi đó ghê." },
        lines: [
          "Nghe nói hôm nay xe bán cà phê đen chạy lắm. Giống quán bà nhà ông hồi đó ghê.",
          "Đây, tấm ảnh phố mình chụp năm ông ba mươi tuổi. Bà nhà ông đứng cười ở góc trái đó con.",
          "Ông để lại cho con. Phố đổi nhiều rồi, mà còn chỗ ngồi uống cà phê, kể chuyện, là còn phố Hiên Nhà.",
        ] },
    ],
  },
  {
    id: "cosau", name: "Cô Sáu", look: "cosau", story: "Gánh rau của má", recipe: "tratac", moment: "ganh-rau",
    hours: [[H(10, 30), H(13, 30)]],
    chapters: [
      { hint: "Ghé lúc trưa, gọi trà tắc.", reward: { money: 50_000, reputation: 2 },
        indoor: { 0: "Dọn sạp xong ghé quán con ngồi cho mát. Bán rau từ năm giờ sáng, giờ mới được nghỉ chân.", 2: "Chừng nào quán con có tiếng, lên tới uy tín Lv.3, cô bỏ mối rau thơm với dưa leo cho con, rau sáng nay hái đó." },
        lines: [
          "Dọn sạp xong ghé xe con đứng cho mát. Bán rau từ năm giờ sáng, giờ mới được nghỉ chân.",
          "Hồi nhỏ cô theo má gánh rau từ dưới quê lên, đi bộ cả chục cây số. Má nói rau phải hái lúc còn sương mới ngọt.",
          "Chừng nào xe con có tiếng, lên tới uy tín Lv.3, cô bỏ mối rau thơm với dưa leo cho con, rau sáng nay hái đó.",
        ] },
      { need: { kind: "rep", min: 90 }, hint: "Quán đạt uy tín Lv.3 (90 điểm), cô sẽ kể tiếp.", reward: { money: 80_000, reputation: 3 },
        lines: [
          "Cả chợ nhắc xe cà phê của con đó! Vậy là cô yên tâm bỏ mối rau thơm, dưa leo cho con rồi.",
          "Con gái cô đang học trên thành phố, năm nay ra trường. Nó hay nói muốn về phố mình mở tiệm nhỏ như con.",
          "Chừng nào quán lên uy tín Lv.4, cô dắt nó tới đứng coi người ta làm ăn ra sao.",
        ] },
      { need: { kind: "rep", min: 180 }, hint: "Quán đạt uy tín Lv.4 (180 điểm), cô sẽ kể tiếp.", reward: { money: 150_000, reputation: 4 },
        indoor: { 0: "Con gái cô đây nè, nó về thăm má mấy bữa. Nghe khách khen quán con quá trời nên đòi ghé." },
        lines: [
          "Con gái cô đây nè, nó về thăm má mấy bữa. Nghe khách khen xe con quá trời nên đòi ghé.",
          "Nó nói chừng ra trường sẽ về phụ má bán rau, rồi dành dụm mở tiệm. Cô mừng muốn khóc.",
          "Cảm ơn con. Gánh rau của má cô giờ có người nối rồi. Bữa nào cô gửi con bó rau ngon nhất.",
        ] },
    ],
  },
  {
    id: "anhphong", name: "Anh Phong", look: "anhphong", story: "Tấm ảnh lúc phố lên đèn", recipe: "sua", moment: "hoang-hon",
    hours: [[H(17, 30), H(20, 30)]],
    chapters: [
      { hint: "Ghé lúc chiều tối, gọi cà phê sữa.", reward: { money: 50_000, reputation: 2 },
        indoor: { 0: "Tôi đi chụp hoàng hôn ngoài bờ sông về. Ghé quán của bạn vì ánh đèn vàng trong cửa sổ đẹp quá.", 2: "Khi nào quán bán được bốn ly cà phê sữa trong một ngày, nhắn tôi nha. Tôi muốn chụp lúc quầy đông khách." },
        lines: [
          "Tôi đi chụp hoàng hôn ngoài bờ sông về. Ghé xe cà phê của bạn vì ánh đèn vàng đầu phố đẹp quá.",
          "Tôi đang gom ảnh cho một cuộc triển lãm nhỏ, chủ đề là những quán quen trên phố.",
          "Khi nào xe bán được bốn ly cà phê sữa trong một ngày, nhắn tôi nha. Tôi muốn chụp lúc quầy đông khách.",
        ] },
      { need: { kind: "sell", recipe: "sua", n: 4 }, hint: "Bán 4 ly cà phê sữa trong một ngày, anh sẽ ghé kể tiếp.", reward: { money: 80_000, reputation: 3 },
        lines: [
          "Đúng cái không khí tôi tìm! Tiếng ly chạm nhau, khách xếp hàng, ai cũng thả lỏng.",
          "Tấm này chắc chọn làm ảnh chính. Mà tôi còn muốn chụp cả lúc phố lên đèn, quầy đông hơn nữa.",
          "Bạn bán đủ sáu ly cà phê sữa trong một ngày đi, lần sau tôi chụp lại, tặng bạn một tấm in thật lớn.",
        ] },
      { need: { kind: "sell", recipe: "sua", n: 6 }, hint: "Bán 6 ly cà phê sữa trong một ngày, anh sẽ ghé kể tiếp.", reward: { money: 150_000, reputation: 4 },
        lines: [
          "Đèn vàng đầu phố, khách xếp hàng, ngoài kia phố lên đèn. Đẹp hơn tôi tưởng nhiều.",
          "Triển lãm tuần sau mở rồi. Ảnh xe cà phê của bạn treo ngay cửa vào, ghi tên quán to đùng.",
          "Tấm này tôi in riêng tặng bạn. Cảm ơn đã giữ một góc ấm áp như vầy cho cả phố.",
        ] },
    ],
  },
];
export const SPECIAL_BY_ID: Record<SpecialId, Special> = Object.fromEntries(SPECIALS.map((s) => [s.id, s])) as Record<SpecialId, Special>;
export const isSpecialId = (x: unknown): x is SpecialId => typeof x === "string" && x in SPECIAL_BY_ID;

export interface SpecialState { ch: number; day?: number }
export interface NeedCtx { day: number; minute: number; sold(recipe: string): number; rep: number }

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
      case "sell": return x.sold(need.recipe) >= need.n;
      case "rep": return x.rep >= need.min;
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
