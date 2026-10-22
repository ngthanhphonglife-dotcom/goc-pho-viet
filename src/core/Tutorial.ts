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
  { id: "buy", title: "Mua nguyên liệu", text: "Chạm nút Cửa hàng để qua tạp hoá Cô Ba. Bấm + chọn một món (ví dụ một bịch đá) rồi bấm Mua hàng.", target: "shop" },
  { id: "brew", title: "Pha ly đầu tiên", text: "Chạm Quầy hàng, chọn một món rồi bấm Pha chế. Trên quầy pha, làm theo gợi ý: kéo ly ra thảm, giữ nút máy xay để xay cà phê, múc vào phin (hoặc tay cầm máy pha), bấm Đun ấm rồi giữ tay rót tới vạch…", target: "stall" },
  { id: "sell", title: "Bán ly đầu tiên", text: "Có khách tới rồi! Chạm nút Bán hàng ở giữa, rồi giao ly cho khách.", target: "sell" },
  { id: "day", title: "Kết thúc ngày", text: "Cứ bán tiếp tới tối. Muốn nghỉ sớm: Quầy hàng › Đóng quầy, xem tổng kết ngày." },
];
/** Mẹo hiện một lần khi mở bảng lần đầu (tên bảng → câu mẹo). */
export const TIPS: Record<string, string> = {
  Debt: "Mỗi tối Chủ Nhật trả tiền trọ. Thiếu vốn thì mượn mẹ hoặc vay quỹ tín dụng; trễ hẹn sẽ mất uy tín và chưa vay thêm được.",
  Upgrade: "Mỗi hạng mục có 3 mức. Mức 1 mua được ngay; mức cao hơn cần uy tín và giấy tờ. Cả bốn hạng mục cùng lên mức thì quầy lên cấp.",
  Decorate: "Mua đồ rồi bấm Đặt để bày ra vỉa hè. Mỗi điểm sức hút thêm 1% khách. Bày đồ trên vỉa hè cần Giấy phép vỉa hè còn hạn.",
  Map: "Chạm một khu để đi tới đó. Khu mới mở dần theo cấp uy tín; có khu cho dời quầy tới bán, mỗi nơi đông khách vào giờ khác nhau.",
  Offices: "Làm giấy tờ ở đây trong giờ làm việc. Nâng quầy lên mức 2 cần Đăng ký hộ kinh doanh; có đăng ký thì mỗi tuần nộp thuế một lần.",
  Ingredients: "Ô viền đỏ là sắp hết. Hết nguyên liệu thì không pha được — ghé tạp hoá Cô Ba trước giờ đông khách.",
  Reputation: "Khách hài lòng thì uy tín tăng, khách bỏ đi thì giảm. Uy tín từ bán hàng tối đa +12 mỗi ngày; nhiệm vụ và câu chuyện hàng xóm cho thêm.",
  Bag: "Túi đồ gom mọi thứ của bạn: nguyên liệu, giấy tờ, thành tựu và hồ sơ (đổi tên ở đây).",
  Plans: "Đây là chỗ tiêu tiền khi quán đã vững: thuê người phụ quán (xếp ca, trả công theo ngày) và góp tiền làm sáu công trình cho phố Hiên Nhà.",
  Season: "Một năm trong game dài 28 ngày, mỗi mùa 7 ngày. Mỗi mùa có một món riêng và lượng khách khác nhau; ngày lễ hội nhớ chạm vào đây nhận quà.",
  Journal: "Nói chuyện và tặng nước để thêm tim với hàng xóm. Đủ tim thì họ kể chuyện riêng — nghe chuyện được thêm uy tín.",
  QuestLog: "Việc hằng ngày đổi mỗi sáng. Làm xong nhớ bấm nhận thưởng trước khi sang ngày mới.",
};
const ORDER: TutStep[] = ["intro", "buy", "brew", "sell", "day", "done"];
const NEXT: Record<TutEvent, [TutStep, TutStep]> = { intro: ["intro", "buy"], bought: ["buy", "brew"], brewed: ["brew", "sell"], sold: ["sell", "day"], newDay: ["day", "done"] };

/** Lời mở đầu của Chú Tư (có tên người chơi và tên quán). */
export function introScript(name: string, shop: string, hello = ""): Script {
  return {
    start: "a",
    nodes: {
      a: { who: "npc", text: `Ủa, ${name} đó hả? Chú là Tư, sửa xe sát bên. Nghe nói con bỏ việc văn phòng ra đây bán cà phê hả? Gan dữ! Chú ưng mấy đứa dám làm lắm.`, goto: hello ? "a2" : "b" },
      ...(hello ? { a2: { who: "npc" as const, text: hello, goto: "b" } } : {}),
      b: { who: "me", text: `Dạ con chào chú Tư! Con mới mua lại chiếc xe cũ, đặt tên là “${shop}”. Mà con chưa biết bắt đầu từ đâu…`, goto: "c" },
      c: { who: "npc", text: "Dễ ợt hà! Sáng mua nguyên liệu ở tạp hoá Cô Ba, về quầy pha, rồi bán cho bà con. Tối coi sổ lời lỗ là xong một ngày.", goto: "d" },
      d: { who: "npc", text: "Giờ con làm thử một lượt nghen: mua một món, pha một ly, bán một ly. Chú đứng đây coi cho.", choices: [{ text: "Dạ, con làm thử liền!" }, { text: "Dạ con biết rồi, để con tự làm ạ. (Bỏ qua hướng dẫn)", effects: [{ type: "action", id: "tutorial-skip" }] }] },
    },
  };
}
/** Lời khen sau ly đầu tiên. */
export function firstSaleScript(): Script {
  return {
    start: "a",
    nodes: {
      a: { who: "npc", text: "Đó, mở hàng rồi đó! Khách vui thì quán có thêm uy tín, uy tín cao thì mở được món mới với nâng cấp quầy.", goto: "b" },
      b: { who: "npc", text: "Giờ cứ bán tới tối. Hết nguyên liệu thì qua Cô Ba. Lát rảnh ghé tiệm chú chơi nghen!", choices: [{ text: "Dạ, con cảm ơn chú Tư!" }] },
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
