import type { SeasonId } from "./seasons";
/** Nguyên liệu và công thức (Phase 7). Giá bán theo bảng phấn trên quầy; giá vốn cân bằng ở Phase 24 (xem data/economy.ts). */
export interface Ingredient { id: string; name: string; unit: string; icon: string; start: number; low: number; /** Phase 60: nguyên liệu của thực đơn theo buổi */ slot?: true }
/**
 * 0.45: pha chế trên quầy bằng kéo thả, như ngoài đời. Mỗi bước (giai đoạn) gồm vài thao tác "đưa đồ nghề / nguyên liệu tới chỗ":
 * lấy ly ra thảm, đặt phin lên ly, xúc cà phê vào phin, rót nước sôi lên phin, chờ nhỏ giọt rồi nhấc phin, rót sữa đặc vào ly, thả đá,
 * khuấy, cho vào bình lắc, lắc, rót ra ly, đặt lên khay giao.
 */
export type BrewTool = "cup" | "phin" | "beans" | "kettle" | "condensed" | "milk" | "sugar" | "ice" | "tea" | "kumquat" | "peach" | "shaker" | "spoon"
  /** 0.47: máy trên quầy — máy xay cà phê, máy pha (chiết, đánh sữa), tay cầm, cây nén, máy xay đá, đá bào, máy dập nắp. */
  | "grinder" | "espresso" | "steam" | "pf" | "tamper" | "crusher" | "crushed" | "sealer"
  /** Phase 43: bánh mì — ổ bánh, dao, pa-tê, chả lụa, đồ chua, tương ớt, trứng, chảo, giấy gói. */
  | "bread" | "knife" | "pate" | "cha" | "dochua" | "sauce" | "egg" | "pan" | "paper"
  /** Phase 60: nồi xôi, đậu xanh hành phi, cam, sữa chua, đậu đỏ, nước cốt dừa. */
  | "xoi" | "topping" | "orange" | "yogurt" | "redbean" | "coconut";
/** mat = thảm pha, rack = giá để phin, shake = lắc bình, tray = đưa cho khách (hoặc khay pha sẵn), bin = đổ ly làm lại. */
export type BrewSpot = "mat" | "cup" | "phin" | "shaker" | "rack" | "shake" | "tray" | "bin"
  /** 0.47: grind = nút máy xay, pf = tay cầm, pfrest = chỗ để tay cầm, machine = đầu chiết của máy pha, crush = nút máy xay đá, seal = máy dập nắp. */
  | "grind" | "pf" | "pfrest" | "machine" | "crush" | "seal"
  /** Phase 43: lò nướng, thớt, chảo. */
  | "oven" | "board" | "pan";
/**
 * 0.46: thao tác rót có `amt` = lượng cần rót (phần của ly; với nước sôi vào phin là phần của phin). Giữ tay để rót, buông khi tới vạch.
 * Thao tác đếm (`n`): mỗi lần kéo thả là một muỗng / một quả / một vòng khuấy / một lần lắc.
 */
export interface BrewAct { tool: BrewTool; to: BrewSpot; n?: number; amt?: number; say: string }
/** alt = cách pha bằng máy pha espresso thay cho phin (người chơi chọn cách nào cũng được). */
export interface BrewStep { label: string; acts: BrewAct[]; alt?: BrewAct[]; altLabel?: string }
/** Thao tác hay dùng. */
const A = {
  cup: { tool: "cup", to: "mat", say: "Lấy một ly đặt lên thảm pha" },
  phinOn: { tool: "phin", to: "cup", say: "Đặt phin lên ly" },
  grind: (n: number) => ({ tool: "grinder", to: "grind", amt: n, say: `Giữ nút máy xay, xay đủ ${n} muỗng cà phê` }),
  beans: (n: number) => ({ tool: "beans", to: "phin", n, say: `Múc ${n} muỗng bột vừa xay vào phin` }),
  pfBeans: (n: number) => ({ tool: "beans", to: "pf", n, say: `Múc ${n} muỗng bột vào tay cầm máy pha` }),
  tamp: { tool: "tamper", to: "pf", say: "Kéo cây nén ép chặt bột trong tay cầm" },
  pfIn: { tool: "pf", to: "machine", say: "Kéo tay cầm gắn vào máy pha" },
  shot: (amt: number) => ({ tool: "espresso", to: "cup", amt, say: "Giữ nút Chiết, cà phê chảy xuống ly tới vạch" }),
  steam: { tool: "steam", to: "cup", amt: 1, say: "Giữ nút Đánh sữa cho sữa nóng tới vạch" },
  crush: { tool: "crusher", to: "crush", amt: 1, say: "Giữ nút máy xay đá cho ra một chén đá bào" },
  crushedCup: { tool: "crushed", to: "cup", say: "Cho đá bào vào ly" },
  seal: { tool: "sealer", to: "seal", say: "Kéo ly vào máy dập nắp rồi giữ cần dập" },
  // Phase 43: bánh mì
  breadIn: { tool: "bread", to: "oven", say: "Kéo ổ bánh mì vào lò nướng" },
  breadOut: { tool: "bread", to: "board", say: "Bánh vàng giòn thì kéo ra thớt" },
  slice: { tool: "knife", to: "board", say: "Kéo dao dọc ổ bánh để xẻ" },
  pate: (n: number) => ({ tool: "pate", to: "board", n, say: `Quệt pa-tê vào bánh (kéo qua lại ${n} lần)` }),
  cha: (n: number) => ({ tool: "cha", to: "board", n, say: `Kẹp ${n} lát chả lụa` }),
  dochua: (n: number) => ({ tool: "dochua", to: "board", n, say: `Thêm ${n} nắm đồ chua, rau thơm` }),
  sauce: { tool: "sauce", to: "board", amt: 0.3, say: "Giữ tay rưới tương ớt tới vạch" },
  eggIn: { tool: "egg", to: "pan", say: "Đập trứng vào chảo" },
  eggOut: { tool: "pan", to: "board", say: "Trứng chín thì kéo chảo, cho trứng vào bánh" },
  wrap: { tool: "paper", to: "board", say: "Kéo giấy gói bánh" },
  serveFood: { tool: "bread", to: "tray", say: "Kéo bánh đưa cho khách" },
  water: { tool: "kettle", to: "phin", amt: 1, say: "Giữ tay rót nước sôi đầy phin" },
  lift: { tool: "phin", to: "rack", say: "Chờ cà phê nhỏ giọt hết rồi nhấc phin ra" },
  condensed: { tool: "condensed", to: "cup", amt: 0.15, say: "Giữ tay rót sữa đặc vào ly tới vạch" },
  milkCup: (amt: number) => ({ tool: "milk", to: "cup", amt, say: "Giữ tay rót sữa tươi vào ly tới vạch" }),
  sugarCup: (n: number) => ({ tool: "sugar", to: "cup", n, say: `Thêm ${n} muỗng đường vào ly` }),
  iceCup: { tool: "ice", to: "cup", say: "Thả đá vào ly" },
  stir: (n: number) => ({ tool: "spoon", to: "cup", n, say: `Kéo muỗng vào ly, xoay tròn khuấy ${n} vòng` }),
  teaShaker: (amt: number) => ({ tool: "tea", to: "shaker", amt, say: "Giữ tay rót trà vào bình lắc tới vạch" }),
  teaCup: { tool: "tea", to: "cup", amt: 0.55, say: "Giữ tay rót trà nóng vào ly tới vạch" },
  kumquat: (to: "shaker" | "cup", n: number) => ({ tool: "kumquat", to, n, say: `Vắt ${n} quả tắc vào ${to === "cup" ? "ly" : "bình lắc"}` }),
  sugarShaker: (n: number) => ({ tool: "sugar", to: "shaker", n, say: `Thêm ${n} muỗng đường vào bình lắc` }),
  iceShaker: { tool: "ice", to: "shaker", say: "Thả đá vào bình lắc" },
  milkShaker: (amt: number) => ({ tool: "milk", to: "shaker", amt, say: "Giữ tay rót sữa tươi vào bình lắc tới vạch" }),
  condShaker: { tool: "condensed", to: "shaker", amt: 0.1, say: "Giữ tay rót sữa đặc vào bình lắc tới vạch" },
  shake: (n: number) => ({ tool: "shaker", to: "shake", n, say: `Giữ bình lắc, kéo lên xuống ${n} lần` }),
  pour: { tool: "shaker", to: "cup", say: "Kéo bình lắc tới ly, giữ tay để rót ra" },
  peach: (n: number) => ({ tool: "peach", to: "cup", n, say: `Thêm ${n} miếng đào vào ly` }),
  serve: { tool: "cup", to: "tray", say: "Kéo ly đưa cho khách" },
  // Phase 60: thực đơn theo buổi
  box: { tool: "cup", to: "mat", say: "Lấy một hộp đặt lên thảm" },
  xoi: (n: number) => ({ tool: "xoi", to: "cup", n, say: `Xới ${n} vá xôi vào hộp` }),
  topping: (n: number) => ({ tool: "topping", to: "cup", n, say: `Rắc ${n} muỗng đậu xanh, hành phi` }),
  serveBox: { tool: "cup", to: "tray", say: "Kéo hộp xôi đưa cho khách" },
  orange: (n: number) => ({ tool: "orange", to: "shaker", n, say: `Vắt ${n} trái cam vào bình lắc` }),
  yogurt: { tool: "yogurt", to: "cup", n: 1, say: "Cho một hũ sữa chua vào ly" },
  redbean: (n: number) => ({ tool: "redbean", to: "cup", n, say: `Múc ${n} muỗng đậu đỏ vào ly` }),
  coconut: { tool: "coconut", to: "cup", amt: 0.15, say: "Giữ tay rót nước cốt dừa tới vạch" },
} satisfies Record<string, BrewAct | ((...a: never[]) => BrewAct)>;
/** Phase 46: món của riêng quán ghép công thức từ các thao tác này. */
export const BREW = A;

export interface Recipe {
  id: string; name: string; price: number; icon: string;
  needs: Record<string, number>;
  steps: BrewStep[];
  /** Cấp uy tín cần để mở món (Phase 11). Không ghi = có từ đầu. */
  level?: number;
  /** Món theo mùa (Phase 20): chỉ bán trong mùa này. */
  season?: SeasonId;
  /** Phase 43: món ăn (bánh mì) — làm trên thớt, lò nướng, chảo; làm song song được nên không chấm thứ tự. */
  kind?: "food";
  /** Phase 46: món của riêng quán (người chơi tự phối). */
  custom?: true;
  /** Phase 69: món của bếp trong quán — chỉ khách ngồi trong quán gọi, cần mua Bếp nhỏ. */
  cafe?: true;
  /** Phase 60: món theo buổi — khách chỉ gọi trong buổi này, bảng phấn ghi theo buổi. */
  slot?: Slot;
  /** Phase 60: đơn vị khi gọi (mặc định: ly; bánh mì: ổ). */
  unit?: string;
}

/** Phase 60: thực đơn theo buổi. */
export type Slot = "sang" | "trua" | "toi";
export const SLOTS: Record<Slot, { name: string; from: number; to: number }> = {
  sang: { name: "Buổi sáng", from: 5 * 60, to: 11 * 60 },
  trua: { name: "Buổi trưa", from: 11 * 60, to: 16 * 60 },
  toi: { name: "Buổi tối", from: 16 * 60, to: 24 * 60 },
};
export const slotAt = (minute: number): Slot => (minute < SLOTS.sang.to ? "sang" : minute < SLOTS.trua.to ? "trua" : "toi");
let slotsEnabled = (() => { try { return sessionStorage.getItem("gpv.test.noslots") !== "1"; } catch { return true; } })();
/** Thực đơn theo buổi đang bật (test các phase cũ tắt đi). */
export const slotsOn = (): boolean => slotsEnabled;
export const setSlotsOn = (on: boolean): void => { slotsEnabled = on; };
/** Nguyên liệu có hiện trong cửa hàng / túi đồ không. */
export const ingShown = (i: { slot?: true }): boolean => !i.slot || slotsEnabled;

export const INGREDIENTS: Ingredient[] = [
  { id: "beans", name: "Cà phê hạt", unit: "g", icon: "ing_beans", start: 500, low: 100 },
  { id: "condensed", name: "Sữa đặc", unit: "ml", icon: "ing_condensed", start: 400, low: 90 },
  { id: "milk", name: "Sữa tươi", unit: "ml", icon: "ing_milk", start: 0, low: 100 },
  { id: "sugar", name: "Đường", unit: "g", icon: "ing_sugar", start: 500, low: 60 },
  { id: "ice", name: "Đá viên", unit: "viên", icon: "ing_ice", start: 80, low: 16 },
  { id: "tea", name: "Trà", unit: "g", icon: "ing_tea", start: 200, low: 40 },
  { id: "kumquat", name: "Tắc", unit: "quả", icon: "ing_kumquat", start: 30, low: 9 },
  { id: "cup", name: "Ly nhựa", unit: "cái", icon: "ing_cup", start: 50, low: 10 },
  { id: "peach", name: "Đào ngâm", unit: "miếng", icon: "ing_peach", start: 12, low: 6 },
  // Phase 43: bánh mì
  { id: "bread", name: "Bánh mì ổ", unit: "ổ", icon: "ing_bread", start: 10, low: 3 },
  { id: "pate", name: "Pa-tê", unit: "g", icon: "ing_pate", start: 200, low: 40 },
  { id: "cha", name: "Chả lụa", unit: "g", icon: "ing_cha", start: 300, low: 80 },
  { id: "dochua", name: "Đồ chua, rau", unit: "g", icon: "ing_dochua", start: 300, low: 50 },
  { id: "egg", name: "Trứng gà", unit: "quả", icon: "ing_egg", start: 10, low: 3 },
  // Phase 60: thực đơn theo buổi
  { id: "xoi", name: "Xôi nấu sẵn", unit: "vá", icon: "ing_xoi", start: 0, low: 4, slot: true },
  { id: "topping", name: "Đậu xanh, hành phi", unit: "g", icon: "ing_topping", start: 0, low: 40, slot: true },
  { id: "orange", name: "Cam sành", unit: "trái", icon: "ing_orange", start: 0, low: 6, slot: true },
  { id: "yogurt", name: "Sữa chua hũ", unit: "hũ", icon: "ing_yogurt", start: 0, low: 3, slot: true },
  { id: "redbean", name: "Đậu đỏ nấu", unit: "g", icon: "ing_redbean", start: 0, low: 80, slot: true },
  { id: "coconut", name: "Nước cốt dừa", unit: "ml", icon: "ing_coconut", start: 0, low: 60, slot: true },
];

export const RECIPES: Recipe[] = [
  { id: "den", name: "Cà phê đen", price: 25_000, icon: "drink_den", needs: { beans: 20, sugar: 10, ice: 4, cup: 1 },
    steps: [{ label: "Chuẩn bị ly và phin", acts: [A.cup, A.phinOn], alt: [A.cup], altLabel: "Chuẩn bị ly" },
      { label: "Xay cà phê, cho vào phin", acts: [A.grind(2), A.beans(2)], alt: [A.grind(2), A.pfBeans(2), A.tamp], altLabel: "Xay cà phê, nén vào tay cầm" },
      { label: "Rót nước sôi, chờ nhỏ giọt", acts: [A.water, A.lift], alt: [A.pfIn, A.shot(0.3)], altLabel: "Chiết cà phê bằng máy" },
      { label: "Thêm đường, đá, dập nắp", acts: [A.sugarCup(1), A.iceCup, A.seal, A.serve] }] },
  { id: "sua", name: "Cà phê sữa", price: 25_000, icon: "drink_sua", needs: { beans: 20, condensed: 30, ice: 4, cup: 1 },
    steps: [{ label: "Cho sữa đặc vào ly", acts: [A.cup, A.condensed] },
      { label: "Xay cà phê, cho vào phin", acts: [A.phinOn, A.grind(2), A.beans(2)], alt: [A.grind(2), A.pfBeans(2), A.tamp], altLabel: "Xay cà phê, nén vào tay cầm" },
      { label: "Rót nước sôi, chờ nhỏ giọt", acts: [A.water, A.lift], alt: [A.pfIn, A.shot(0.3)], altLabel: "Chiết cà phê bằng máy" },
      { label: "Khuấy đều, thêm đá, dập nắp", acts: [A.stir(3), A.iceCup, A.seal, A.serve] }] },
  { id: "tratac", name: "Trà tắc", price: 20_000, icon: "drink_tratac", needs: { tea: 8, kumquat: 3, sugar: 15, ice: 5, cup: 1 },
    steps: [{ label: "Pha trà", acts: [A.teaShaker(0.5)] }, { label: "Vắt tắc", acts: [A.kumquat("shaker", 3)] },
      { label: "Thêm đường", acts: [A.sugarShaker(2)] }, { label: "Lắc với đá, rót ra, dập nắp", acts: [A.iceShaker, A.shake(5), A.cup, A.pour, A.seal, A.serve] }] },
  { id: "bacxiu", name: "Bạc xỉu", price: 28_000, icon: "drink_bacxiu", needs: { beans: 10, condensed: 30, milk: 60, ice: 4, cup: 1 }, level: 2,
    steps: [{ label: "Cho sữa đặc vào ly", acts: [A.cup, A.condensed] }, { label: "Rót sữa tươi", acts: [A.milkCup(0.35)] },
      { label: "Thêm chút cà phê", acts: [A.phinOn, A.grind(1), A.beans(1), A.water, A.lift], alt: [A.grind(1), A.pfBeans(1), A.tamp, A.pfIn, A.shot(0.15)], altLabel: "Chiết chút cà phê bằng máy" },
      { label: "Khuấy nhẹ, thêm đá, dập nắp", acts: [A.stir(2), A.iceCup, A.seal, A.serve] }] },
  { id: "tradao", name: "Trà đào", price: 25_000, icon: "drink_tradao", needs: { tea: 8, peach: 2, sugar: 10, ice: 5, cup: 1 }, level: 3,
    steps: [{ label: "Pha trà", acts: [A.teaShaker(0.5)] }, { label: "Thêm đường", acts: [A.sugarShaker(1)] },
      { label: "Lắc với đá", acts: [A.iceShaker, A.shake(5)] }, { label: "Rót ra ly, thêm đào, đá bào, dập nắp", acts: [A.cup, A.pour, A.peach(2), A.crush, A.crushedCup, A.seal, A.serve] }] },
];

/** Phase 43: bánh mì — bảng phấn ghi "Bánh mì 30K" từ đầu. */
RECIPES.push(
  { id: "banhmi", name: "Bánh mì chả", price: 30_000, icon: "food_banhmi", kind: "food", needs: { bread: 1, pate: 15, cha: 40, dochua: 25 },
    steps: [{ label: "Nướng bánh", acts: [A.breadIn, A.breadOut] }, { label: "Xẻ bánh, quệt pa-tê", acts: [A.slice, A.pate(2)] },
      { label: "Kẹp chả, đồ chua, tương ớt", acts: [A.cha(3), A.dochua(1), A.sauce] }, { label: "Gói giấy, đưa khách", acts: [A.wrap, A.serveFood] }] },
  { id: "banhmitrung", name: "Bánh mì ốp la", price: 25_000, icon: "food_banhmitrung", kind: "food", needs: { bread: 1, egg: 1, pate: 10, dochua: 25 }, level: 2,
    steps: [{ label: "Nướng bánh, ốp la trứng", acts: [A.breadIn, A.eggIn, A.breadOut] }, { label: "Xẻ bánh, quệt pa-tê", acts: [A.slice, A.pate(1)] },
      { label: "Cho trứng vào bánh", acts: [A.eggOut] }, { label: "Đồ chua, tương ớt, gói giấy", acts: [A.dochua(1), A.sauce, A.wrap, A.serveFood] }] },
);

/** Phase 69: bếp trong quán — món ăn ngồi tại bàn (chỉ khách trong quán gọi, cần mua Bếp nhỏ). Dùng chung đồ nghề bánh mì. */
RECIPES.push(
  { id: "banhmichao", name: "Bánh mì chảo", price: 38_000, icon: "food_banhmichao", kind: "food", cafe: true, needs: { bread: 1, egg: 2, pate: 20, cha: 40, dochua: 20 },
    steps: [{ label: "Nướng bánh, ốp la trứng", acts: [A.breadIn, A.eggIn, A.breadOut] }, { label: "Xẻ bánh, quệt pa-tê", acts: [A.slice, A.pate(2)] },
      { label: "Cho trứng, chả ra chảo", acts: [A.eggOut, A.cha(2)] }, { label: "Rau, tương ớt, đưa khách", acts: [A.dochua(1), A.sauce, A.serveFood] }] },
  { id: "banhmithapcam", name: "Bánh mì thập cẩm", price: 35_000, icon: "food_banhmithapcam", kind: "food", cafe: true, needs: { bread: 1, egg: 1, pate: 15, cha: 40, dochua: 25 },
    steps: [{ label: "Nướng bánh, ốp la trứng", acts: [A.breadIn, A.eggIn, A.breadOut] }, { label: "Xẻ bánh, quệt pa-tê", acts: [A.slice, A.pate(2)] },
      { label: "Kẹp chả, cho trứng", acts: [A.cha(3), A.eggOut] }, { label: "Đồ chua, tương ớt, gói giấy", acts: [A.dochua(1), A.sauce, A.wrap, A.serveFood] }] },
);

/** Món theo mùa: dùng nguyên liệu sẵn có, giá cao hơn món thường. */
RECIPES.push(
  { id: "com", name: "Cà phê cốm", price: 32_000, icon: "drink_com", needs: { beans: 15, condensed: 20, milk: 40, ice: 4, cup: 1 }, season: "thu",
    steps: [{ label: "Cho sữa đặc vào ly", acts: [A.cup, A.condensed] },
      { label: "Pha cà phê phin", acts: [A.phinOn, A.grind(2), A.beans(2), A.water, A.lift], alt: [A.grind(2), A.pfBeans(2), A.tamp, A.pfIn, A.shot(0.3)], altLabel: "Chiết cà phê bằng máy" },
      { label: "Đánh kem sữa cốm", acts: [A.milkShaker(0.3), A.shake(6)] }, { label: "Thêm đá bào, rót kem lên, dập nắp", acts: [A.crush, A.crushedCup, A.pour, A.seal, A.serve] }] },
  { id: "cacao", name: "Cacao nóng", price: 30_000, icon: "drink_cacao", needs: { milk: 120, condensed: 20, sugar: 10, cup: 1 }, season: "dong",
    steps: [{ label: "Hâm nóng sữa", acts: [A.cup, A.milkCup(0.45), A.steam] }, { label: "Khuấy bột cacao", acts: [A.sugarCup(2), A.stir(3)] },
      { label: "Thêm sữa đặc", acts: [A.condensed] }, { label: "Rót ra ly", acts: [A.stir(1), A.serve] }] },
  { id: "muttac", name: "Trà mứt tắc", price: 28_000, icon: "drink_muttac", needs: { tea: 8, kumquat: 4, sugar: 20, cup: 1 }, season: "xuan",
    steps: [{ label: "Pha trà nóng", acts: [A.cup, A.teaCup] }, { label: "Cho mứt tắc", acts: [A.kumquat("cup", 2)] },
      { label: "Thêm đường", acts: [A.sugarCup(2)] }, { label: "Khuấy đều", acts: [A.stir(3), A.serve] }] },
  { id: "trasua", name: "Trà sữa đá", price: 30_000, icon: "drink_trasua", needs: { tea: 10, milk: 80, condensed: 20, ice: 6, cup: 1 }, season: "ha",
    steps: [{ label: "Pha trà đậm", acts: [A.teaShaker(0.4)] }, { label: "Rót sữa tươi", acts: [A.milkShaker(0.25)] },
      { label: "Thêm sữa đặc", acts: [A.condShaker] }, { label: "Lắc với đá, rót ra, dập nắp", acts: [A.iceShaker, A.shake(5), A.cup, A.pour, A.seal, A.serve] }] },
);

/** Phase 60: thực đơn theo buổi — sáng xôi, trưa nước cam, tối sữa chua và chè. */
RECIPES.push(
  { id: "xoi", name: "Xôi đậu xanh", price: 15_000, icon: "food_xoi", slot: "sang", unit: "hộp", needs: { xoi: 2, topping: 20, cup: 1 },
    steps: [{ label: "Lấy hộp", acts: [A.box] }, { label: "Xới xôi", acts: [A.xoi(2)] }, { label: "Rắc đậu xanh, hành phi", acts: [A.topping(2)] }, { label: "Đưa khách", acts: [A.serveBox] }] },
  { id: "camep", name: "Nước cam", price: 25_000, icon: "drink_camep", slot: "trua", level: 2, needs: { orange: 3, sugar: 10, ice: 5, cup: 1 },
    steps: [{ label: "Vắt cam", acts: [A.orange(3)] }, { label: "Thêm đường", acts: [A.sugarShaker(1)] },
      { label: "Lắc với đá", acts: [A.iceShaker, A.shake(4)] }, { label: "Rót ra ly, dập nắp", acts: [A.cup, A.pour, A.seal, A.serve] }] },
  { id: "suachua", name: "Sữa chua đá", price: 22_000, icon: "drink_suachua", slot: "toi", level: 2, needs: { yogurt: 1, condensed: 10, ice: 4, cup: 1 },
    steps: [{ label: "Cho sữa chua vào ly", acts: [A.cup, A.yogurt] }, { label: "Thêm chút sữa đặc", acts: [A.condensed] },
      { label: "Thêm đá bào", acts: [A.crush, A.crushedCup] }, { label: "Khuấy nhẹ", acts: [A.stir(2), A.serve] }] },
  { id: "che", name: "Chè đậu đỏ", price: 20_000, icon: "drink_che", slot: "toi", level: 3, needs: { redbean: 60, coconut: 30, ice: 4, cup: 1 },
    steps: [{ label: "Múc đậu đỏ", acts: [A.cup, A.redbean(3)] }, { label: "Thêm đá bào", acts: [A.crush, A.crushedCup] },
      { label: "Rưới nước cốt dừa", acts: [A.coconut] }, { label: "Đưa khách", acts: [A.serve] }] },
);

/** Đơn vị khi gọi món: hộp xôi, ổ bánh mì, ly nước. */
export const unitOf = (r: { kind?: string; unit?: string }): string => r.unit ?? (r.kind === "food" ? "ổ" : "ly");

export const QUALITY = ["", "Tạm được", "Ngon", "Tuyệt hảo"] as const;
export const READY_MAX = 6;

/** Gói bán ở Tạp hoá Cô Ba (Phase 9): mỗi gói thêm `amount` đơn vị vào kho với giá gốc `price`. */
export interface Pack { id: string; label: string; amount: number; price: number }
export const PACKS: Pack[] = [
  { id: "beans", label: "Gói 500 g", amount: 500, price: 110_000 },
  { id: "condensed", label: "Hộp 380 ml", amount: 380, price: 30_000 },
  { id: "milk", label: "Hộp 1 lít", amount: 1000, price: 36_000 },
  { id: "sugar", label: "Gói 1 kg", amount: 1000, price: 25_000 },
  { id: "ice", label: "Bịch 40 viên", amount: 40, price: 12_000 },
  { id: "tea", label: "Gói 100 g", amount: 100, price: 40_000 },
  { id: "kumquat", label: "Bịch 20 quả", amount: 20, price: 18_000 },
  { id: "cup", label: "Lốc 50 cái", amount: 50, price: 40_000 },
  { id: "peach", label: "Hộp 12 miếng", amount: 12, price: 36_000 },
  { id: "bread", label: "Túi 10 ổ", amount: 10, price: 40_000 },
  { id: "pate", label: "Hộp 200 g", amount: 200, price: 25_000 },
  { id: "cha", label: "Cây 500 g", amount: 500, price: 90_000 },
  { id: "dochua", label: "Hũ 500 g", amount: 500, price: 30_000 },
  { id: "egg", label: "Vỉ 10 quả", amount: 10, price: 35_000 },
  // Phase 60
  { id: "xoi", label: "Nồi 20 vá", amount: 20, price: 60_000 },
  { id: "topping", label: "Hũ 300 g", amount: 300, price: 30_000 },
  { id: "orange", label: "Túi 12 trái", amount: 12, price: 42_000 },
  { id: "yogurt", label: "Lốc 8 hũ", amount: 8, price: 48_000 },
  { id: "redbean", label: "Hũ 500 g", amount: 500, price: 35_000 },
  { id: "coconut", label: "Hộp 400 ml", amount: 400, price: 30_000 },
];
export const SHOP_OPEN = 6 * 60;
export const SHOP_CLOSE = 21 * 60;

/** Giá một gói trong ngày: lệch tối đa ±15% giá gốc, cố định theo số ngày, làm tròn 500đ. Ngày 1 = giá gốc. */
export function packPrice(p: Pack, day: number): number {
  if (day <= 1) return p.price;
  let t = (day * 2654435761 + p.id.charCodeAt(0) * 97 + p.id.length * 7919) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296; // 0–1
  return Math.max(500, Math.round((p.price * (0.85 + r * 0.3)) / 500) * 500);
}
