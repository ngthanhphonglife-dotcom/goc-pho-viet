import type { Script } from "../data/dialogues";
import type { GameState } from "./GameState";

/**
 * Hướng dẫn ngày đầu tiên (Phase 25): Chú Tư chào → mua hàng → pha ly đầu → bán ly đầu → hết Ngày 1.
 * Chỉ chạy ở ván mới; save cũ không có mục này nên không bị làm phiền. Bỏ qua được bất cứ lúc nào.
 */
export type TutStep = "intro" | "buy" | "brew" | "sell" | "day" | "done";
export type TutEvent = "intro" | "bought" | "brewed" | "sold" | "newDay";
export interface TutorialState { step: TutStep; skipped?: boolean }

export interface TutStepInfo { id: TutStep; title: string; text: string; /** nút trên màn hình cần chỉ vào */ target?: "shop" | "stall" | "sell" }
export const TUT_STEPS: TutStepInfo[] = [
  { id: "buy", title: "Mua nguyên liệu", text: "Chạm Cửa hàng › bấm + một món › Mua hàng.", target: "shop" },
  { id: "brew", title: "Pha ly đầu tiên", text: "Chạm Quầy hàng › chọn món › Pha chế. Trên quầy làm theo ô vàng.", target: "stall" },
  { id: "sell", title: "Bán ly đầu tiên", text: "Có khách rồi! Chạm Bán hàng để giao ly.", target: "sell" },
  { id: "day", title: "Kết thúc ngày", text: "Bán tới tối để xem tổng kết ngày." },
];
/** Mẹo hiện một lần khi mở bảng lần đầu (tên bảng → câu mẹo). Bản 0.67: mỗi mẹo một câu ngắn. */
export const TIPS: Record<string, string> = {
  Counter: "Chạm đồ nghề theo thứ tự ghi trên mâm. Xong ly thì chạm mâm để đưa khách.",
  Brew: "Kéo đồ thả vào ly. Đồ rót thì giữ tay, thả ra khi mực chạm vạch vàng. Cứ làm theo món đang nhún ▼.",
  Debt: "Tối Chủ Nhật trả tiền trọ. Thiếu thì mượn mẹ hoặc vay quỹ, đừng trễ hẹn.",
  Upgrade: "Mỗi hạng mục có 3 mức. Cả bốn cùng lên mức thì quầy lên cấp.",
  Decorate: "Mua đồ rồi bấm Đặt để bày ra vỉa hè; mỗi điểm sức hút thêm 1% khách.",
  Map: "Chạm một khu để đi tới; khu mới mở dần theo uy tín.",
  Offices: "Làm giấy tờ trong giờ hành chính; nâng quầy mức 2 cần Đăng ký hộ kinh doanh.",
  Ingredients: "Ô viền đỏ là sắp hết; ghé Cô Ba trước giờ đông khách.",
  Reputation: "Khách vui thì uy tín tăng, khách bỏ đi thì giảm.",
  Bag: "Túi đồ gom nguyên liệu, giấy tờ, thành tựu và hồ sơ của bạn.",
  Plans: "Quán vững rồi thì thuê người phụ và góp tiền làm công trình cho phố.",
  Season: "Mỗi mùa 7 ngày, có món riêng; ngày lễ chạm vào đây nhận quà.",
  Journal: "Nói chuyện, tặng nước để thêm tim; đủ tim thì hàng xóm kể chuyện riêng.",
  QuestLog: "Việc hằng ngày đổi mỗi sáng; làm xong nhớ bấm nhận thưởng.",
};
const ORDER: TutStep[] = ["intro", "buy", "brew", "sell", "day", "done"];
const NEXT: Record<TutEvent, [TutStep, TutStep]> = { intro: ["intro", "buy"], bought: ["buy", "brew"], brewed: ["brew", "sell"], sold: ["sell", "day"], newDay: ["day", "done"] };

/** Lời mở đầu của Chú Tư (có tên người chơi và tên quán). */
export function introScript(name: string, shop: string, hello = ""): Script {
  return {
    start: "a",
    nodes: {
      a: { who: "npc", text: `Ủa, ${name} đó hả? Chú là Tư, sửa xe sát bên. Bỏ văn phòng ra bán cà phê hả? Gan dữ!`, goto: hello ? "a2" : "b" },
      ...(hello ? { a2: { who: "npc" as const, text: hello, goto: "b" } } : {}),
      b: { who: "me", text: `Dạ chào chú! Con mới mua xe, đặt tên “${shop}”. Mà chưa biết làm sao…`, goto: "c" },
      c: { who: "npc", text: "Dễ ợt: mua đồ ở Cô Ba, pha, rồi bán. Làm thử một ly nghen!", choices: [{ text: "Dạ, con làm thử liền!" }, { text: "Con tự làm được. (Bỏ qua hướng dẫn)", effects: [{ type: "action", id: "tutorial-skip" }] }] },
    },
  };
}
/** Lời khen sau ly đầu tiên. */
export function firstSaleScript(): Script {
  return {
    start: "a",
    nodes: {
      a: { who: "npc", text: "Mở hàng rồi đó! Khách vui thì có uy tín, uy tín cao mở được món mới.", goto: "b" },
      b: { who: "npc", text: "Cứ bán tới tối, hết đồ thì qua Cô Ba nghen!", choices: [{ text: "Dạ, con cảm ơn chú Tư!" }] },
    },
  };
}

export class Tutorial {
  /** Tắt hẳn (test các phase cũ). */
  enabled = (() => { try { return sessionStorage.getItem("gpv.test.notut") !== "1"; } catch { return true; } })();
  onChange: () => void = () => {};

  constructor(private state: GameState) {}

  get step(): TutStep { return this.state.value.tutorial?.step ?? "done"; }
  /** Đang trong hướng dẫn. */
  get active(): boolean { return this.enabled && this.step !== "done"; }
  get skipped(): boolean { return !!this.state.value.tutorial?.skipped; }
  /** Bước đang hiện trên bảng hướng dẫn (null = chưa tới / đã xong). */
  get info(): TutStepInfo | null { return this.active ? TUT_STEPS.find((s) => s.id === this.step) ?? null : null; }
  /** "2/4". */
  get progress(): string { const i = TUT_STEPS.findIndex((s) => s.id === this.step); return i < 0 ? "" : `${i + 1}/${TUT_STEPS.length}`; }
  /** Khách tự đến chỉ bắt đầu sau khi bán xong ly đầu (để người mới không bị mất khách khi đang học). */
  get holdCustomers(): boolean { return this.active && ORDER.indexOf(this.step) < ORDER.indexOf("day"); }

  /** Bắt đầu ở ván mới. */
  start(): boolean {
    if (!this.enabled) return false;
    this.state.update((s) => { s.tutorial = { step: "intro" }; });
    this.onChange();
    return true;
  }

  /** Báo một việc vừa xảy ra; đúng bước đang chờ thì sang bước sau. Trả về true nếu vừa chuyển bước. */
  event(e: TutEvent): boolean {
    const [from, to] = NEXT[e];
    if (!this.active || this.step !== from) return false;
    this.state.update((s) => { s.tutorial = { ...s.tutorial, step: to }; });
    this.onChange();
    return true;
  }

  /** Chơi lại từ đầu (Cài đặt › Xem lại hướng dẫn). */
  restart(): void {
    this.state.update((s) => { s.tutorial = { step: "intro" }; s.tips = []; });
    this.onChange();
  }

  /** Mẹo lần đầu của bảng `name`: trả về câu mẹo và đánh dấu đã xem; null nếu không có / đã xem. */
  tip(name: string): string | null {
    const text = TIPS[name];
    if (!this.enabled || !text || (this.state.value.tips ?? []).includes(name)) return null;
    this.state.update((s) => { s.tips = [...(s.tips ?? []), name]; });
    return text;
  }

  skip(): void {
    if (this.step === "done") return;
    this.state.update((s) => { s.tutorial = { step: "done", skipped: true }; });
    this.onChange();
  }
}
