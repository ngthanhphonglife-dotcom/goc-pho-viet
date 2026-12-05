import type { GameState } from "./GameState";
import { currentLevel } from "./Reputation";
import { STAFF, type Staff } from "./Staff";

/**
 * Phase 55: Dạy nghề.
 * 1) Kèm người phụ: mỗi người học tối đa 3 bài (pha phin, máy pha, pha lạnh), mỗi ngày một bài, mỗi bài mất 40 phút của bạn.
 *    Bài học cộng kinh nghiệm và làm người đó pha nhanh hơn, ly ngon hơn.
 * 2) Lớp pha cà phê cho người trong phố: mỗi tuần mở một lần, mất 90 phút và 200 g hạt, đổi lại được uy tín (không thu tiền).
 */
export interface Lesson { id: string; name: string; note: string; /** tay nghề tối thiểu của người học */ need: number }
export const LESSONS: Lesson[] = [
  { id: "phin", name: "Pha phin", note: "Nhấc phin, ủ cà phê, canh giọt đều.", need: 1 },
  { id: "may", name: "Máy pha và đánh sữa", note: "Nén vừa tay, chiết đúng giờ, đánh sữa mịn.", need: 2 },
  { id: "lanh", name: "Pha lạnh", note: "Trà, tắc, đá xay: đo lượng chuẩn, lắc đủ lâu.", need: 3 },
];
export const LESSON_MAX = LESSONS.length;
export const LESSON_MIN = 40;
export const LESSON_XP = 8;
/** Mỗi bài học thêm vào tỉ lệ ly Tuyệt hảo, và bớt thời gian pha. */
export const LESSON_GOOD = 0.06;
export const LESSON_FAST = 0.05;

export const CLASS_MIN = 90;
export const CLASS_BEANS = 200;
export const CLASS_REP = 12;
export const CLASS_EVERY = 7;
/** Sau giờ này (phút) không bắt đầu buổi dạy nào nữa. */
const LAST = 21 * 60;

export interface MentorState {
  /** người phụ → các bài đã học */
  learned: Record<string, string[]>;
  /** người phụ → ngày gần nhất được kèm */
  taught: Record<string, number>;
  /** ngày mở lớp gần nhất (0 = chưa) và tổng số lớp */
  classDay: number;
  classes: number;
}

const flag = (): boolean => { try { return sessionStorage.getItem("gpv.test.nomentor") !== "1"; } catch { return true; } };

export class Mentor {
  /** test các phase cũ tắt đi */
  enabled = flag();
  constructor(private state: GameState, private staff: Staff) {}

  /** Mở từ uy tín Lv.3. */
  available(): boolean { return this.enabled && currentLevel(this.state.value) >= 3; }
  get data(): MentorState { return this.state.value.mentor ?? { learned: {}, taught: {}, classDay: 0, classes: 0 }; }
  learned(id: string): string[] { return this.data.learned[id] ?? []; }
  count(id: string): number { return this.learned(id).length; }
  get classes(): number { return this.data.classes; }

  nextLesson(id: string): Lesson | null { return LESSONS[this.count(id)] ?? null; }
  private late(): boolean { return this.state.value.minuteOfDay + LESSON_MIN > LAST; }

  /** Vì sao chưa kèm được người này (câu giải thích), hoặc null nếu kèm được. */
  whyNot(id: string): string | null {
    const l = this.nextLesson(id);
    if (!l) return "Đã học hết các bài";
    if (this.staff.blocked(id) || this.staff.shiftOf(id) === "off") return "Chưa nhận người này";
    if (this.data.taught[id] === this.state.value.day) return "Hôm nay đã kèm rồi, mai tiếp";
    if (this.staff.level(id) < l.need) return `Cần tay nghề ${l.need} (${["", "Mới vào", "Quen tay", "Thạo việc", "Lành nghề", "Cao tay"][l.need]})`;
    if (this.late()) return "Muộn rồi, mai hãy kèm";
    return null;
  }

  /** Kèm một bài. Trả về bài đã dạy, hoặc null nếu chưa được. */
  teach(id: string): Lesson | null {
    if (this.whyNot(id)) return null;
    const l = this.nextLesson(id)!, day = this.state.value.day;
    this.state.update((s) => {
      const m = (s.mentor ??= { learned: {}, taught: {}, classDay: 0, classes: 0 });
      m.learned[id] = [...(m.learned[id] ?? []), l.id];
      m.taught[id] = day;
    });
    this.staff.addXp(id, LESSON_XP);
    return l;
  }

  /** Vì sao chưa mở lớp được, hoặc null. */
  classWhyNot(): string | null {
    const s = this.state.value, d = this.data;
    if (d.classDay && s.day - d.classDay < CLASS_EVERY) return `Mỗi tuần mở một lớp, lớp sau từ ngày ${d.classDay + CLASS_EVERY}`;
    if ((s.stock?.beans ?? 0) < CLASS_BEANS) return `Kho không đủ hạt: cần ${CLASS_BEANS} g`;
    if (s.minuteOfDay + CLASS_MIN > LAST) return "Muộn rồi, mai hãy mở lớp";
    return null;
  }

  /** Mở lớp: trừ hạt, cộng uy tín. Trả về uy tín nhận được, hoặc 0 nếu chưa được. */
  holdClass(): number {
    if (this.classWhyNot()) return 0;
    const day = this.state.value.day;
    // học trò đông hơn khi người phụ đã có tay nghề (có người đứng lớp phụ)
    const helpers = STAFF.filter((d) => this.staff.level(d.id) >= 3 && this.staff.shiftOf(d.id) !== "off").length;
    const rep = CLASS_REP + 4 * helpers;
    this.state.update((s) => {
      s.stock ??= {};
      s.stock.beans = Math.max(0, (s.stock.beans ?? 0) - CLASS_BEANS);
      s.reputation += rep;
      const m = (s.mentor ??= { learned: {}, taught: {}, classDay: 0, classes: 0 });
      m.classDay = day;
      m.classes++;
    });
    return rep;
  }

  /** Bài đã học làm người phụ pha khéo hơn / nhanh hơn. */
  goodBonus(id: string): number { return LESSON_GOOD * this.count(id); }
  fastMul(id: string): number { return 1 - LESSON_FAST * this.count(id); }
}
