import type { GameState } from "./GameState";

/**
 * Cốt truyện (Phase 29): nhân vật chính là dân văn phòng nghỉ việc ra bán cà phê, tự mua xe cũ, tự tìm chỗ, bắt đầu từ số 0.
 * Người chơi chọn nam / nữ, đặt tên mình và tên thương hiệu xe cà phê.
 */
export type Gender = "m" | "f";
export type Motive = "freedom" | "dream" | "family";
export type CartChoice = "old" | "good";
export interface StoryState { gender: Gender; motive?: Motive; cart?: CartChoice; prologue?: boolean }

/** Tiền tiết kiệm sau mấy năm đi làm và các khoản phải chi để bắt đầu. */
export const SAVINGS = 6_000_000;
export const CARTS: Record<CartChoice, { name: string; price: number; note: string; left: number; stockMul: number }> = {
  old: { name: "Xe cũ của chú Bảy", price: 4_200_000, note: "Sơn tróc, bánh hơi rơ nhưng khung còn chắc. Còn dư tiền xoay vòng.", left: 1_000_000, stockMul: 1 },
  good: { name: "Xe còn mới ở tiệm", price: 4_500_000, note: "Chạy êm, được tặng kèm một mớ nguyên liệu. Tiền mặt còn lại ít hơn.", left: 700_000, stockMul: 2 },
};
/** Lý do nghỉ việc: mỗi lý do cho một món khởi đầu nhỏ và đổi lời hàng xóm chào mình. */
export const MOTIVES: Record<Motive, { name: string; gift: string; money?: number; beans?: number; friends?: number; hello: string }> = {
  freedom: { name: "Muốn tự làm chủ", gift: "Bán lại bộ đồ công sở: thêm 150.000đ tiền mặt.", money: 150_000,
    hello: "Nghe nói con muốn tự làm chủ hả? Làm chủ là cực hơn làm công đó nghen, mà sướng cái là mình tự quyết." },
  dream: { name: "Mê cà phê", gift: "Mang theo gói hạt rang để dành bấy lâu: thêm 300g cà phê hạt.", beans: 300,
    hello: "Nghe nói con mê cà phê từ nhỏ hả? Mê thì pha mới ngon. Bữa nào cho chú xin một ly uống thử." },
  family: { name: "Vì gia đình", gift: "Bà con trong xóm thương: Chú Tư và Cô Ba quý bạn sớm hơn.", friends: 12,
    hello: "Nghe nói con ra đây bán cho gần nhà, tiện lo cho gia đình hả? Vậy là quý. Xóm này ai cũng thương người có hiếu." },
};

/** Đồ nghề + nguyên liệu ban đầu (đã tính trong số tiền còn lại). */
export const TOOLS_COST = 800_000;

export interface Scene {
  id: string; art: string; lines: string[];
  /** Lựa chọn (nếu có): key ghi vào kết quả. */
  choices?: { key: string; value: string; text: string; reply?: string; ok?: boolean }[];
  input?: "brand";
}

/** Kịch bản mở đầu. {name} = tên người chơi. */
export function prologue(name: string): Scene[] {
  return [
    { id: "office", art: "office", lines: [
      `21 giờ. Cả tầng chỉ còn mình ${name} với cái bảng tính làm hoài không hết.`,
      "Năm năm đi làm: sáng kẹt xe, trưa cơm hộp, tối tăng ca. Lương tháng nào hết tháng đó.",
      "Ly cà phê nguội ngắt trên bàn là thứ duy nhất trong ngày làm mình thấy dễ chịu.",
    ] },
    { id: "resign", art: "resign", lines: [
      "Sáng hôm sau, lá đơn xin nghỉ việc nằm trên bàn sếp.",
      "Ai cũng hỏi: nghỉ rồi làm gì? Mình trả lời…",
    ], choices: [
      { key: "motive", value: "freedom", text: "Muốn tự làm chủ thời gian của mình." },
      { key: "motive", value: "dream", text: "Mê cà phê từ nhỏ, muốn thử một lần cho biết." },
      { key: "motive", value: "family", text: "Muốn có việc gần nhà để lo cho gia đình." },
    ] },
    { id: "cart", art: "cart", lines: [
      `Sổ tiết kiệm còn đúng ${money(SAVINGS)}. Không đủ thuê mặt bằng, nhưng đủ cho một chiếc xe cà phê.`,
      "Có hai chiếc đang rao bán. Chọn chiếc nào?",
    ], choices: [
      { key: "cart", value: "old", text: `${CARTS.old.name} — ${money(CARTS.old.price)}`, reply: CARTS.old.note },
      { key: "cart", value: "good", text: `${CARTS.good.name} — ${money(CARTS.good.price)}`, reply: CARTS.good.note },
    ] },
    { id: "spot", art: "spot", lines: [
      "Có xe rồi, giờ tìm chỗ bán. Mình đi một vòng thành phố.",
      "Đặt xe ở đâu?",
    ], choices: [
      { key: "spot", value: "office", text: "Trước cổng toà nhà văn phòng cũ", reply: "Bảo vệ ra nhắc ngay: không được bán hàng trước cơ quan. Đành đi chỗ khác." },
      { key: "spot", value: "rent", text: "Thuê một mặt bằng nhỏ ngoài mặt đường lớn", reply: "Chủ nhà đòi 8 triệu một tháng, cọc ba tháng. Tiền đâu ra…" },
      { key: "spot", value: "hoasua", text: "Góc vỉa hè có kẻ vạch ở phố Hiên Nhà", reply: "Vỉa hè rộng, có ô kẻ vạch cho xe đẩy nhỏ, sát tiệm sửa xe và tạp hoá. Chốt chỗ này!", ok: true },
    ] },
    { id: "dayone", art: "dayone", lines: [
      "Một tuần sơn sửa, mua phin, mua ly. Chiếc xe đã ra dáng một quán cà phê nhỏ.",
      "Còn thiếu một thứ: cái tên cho thương hiệu của mình.",
    ], input: "brand" },
  ];
}

const money = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";

/** Tên hiện trên thân xe: đúng tên thương hiệu người chơi đặt, viết hoa (0.33.1: không còn dòng "CÀ PHÊ" cố định). */
export function brandLabel(shop: string): string {
  const t = shop.replace(/\s+/g, " ").trim();
  return (t || "CÀ PHÊ GÓC PHỐ").toLocaleUpperCase("vi").slice(0, 24);
}
/** Chia tên thành tối đa hai dòng cho vừa thân xe: tên ngắn một dòng, tên dài ngắt ở khoảng trắng gần giữa nhất. */
export function brandLines(label: string): string[] {
  if (label.length <= 10 || !label.includes(" ")) return [label];
  let best = -1;
  for (let i = 0; i < label.length; i++) if (label[i] === " " && (best < 0 || Math.abs(i - label.length / 2) < Math.abs(best - label.length / 2))) best = i;
  return [label.slice(0, best), label.slice(best + 1)];
}

export class Story {
  constructor(private state: GameState) {}
  get data(): StoryState { return this.state.value.story ?? { gender: "m" }; }
  get gender(): Gender { return this.data.gender === "f" ? "f" : "m"; }
  /** Bộ hình của chủ quầy theo giới tính. */
  get motive(): Motive | undefined { return this.data.motive; }
  get look(): string { return this.gender === "f" ? "player_f" : "player"; }
  set(patch: Partial<StoryState>): void { this.state.update((s) => { s.story = { ...(s.story ?? { gender: "m" }), ...patch }; }); }
}
