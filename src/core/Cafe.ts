import type { GameState, GameStateData } from "./GameState";
import { currentLevel } from "./Reputation";

/**
 * 0.101.100: Dịch vụ quán ngoài phố (trước là "Nâng cấp quán" trong nhà, phase 66–85).
 * Giữ những thứ hợp với xe cà phê và bàn ghế vỉa hè: tủ bánh ngọt, bếp gas mini, phục vụ bàn, đêm nhạc acoustic, tiệc sinh nhật đặt trước.
 * Bỏ: thêm bàn (đã có Nâng cấp › Bàn ghế), tranh / đèn lồng / cây cảnh (đã có Trang trí), gian phụ / tầng lầu / sân thượng, điểm đánh giá quán.
 * Đồ cũ đã mua vẫn nằm trong save (s.cafe.owned) nhưng không còn tác dụng. Chỉ lưu trên máy.
 */
export type CafeItemId = "pastry" | "kitchen";
/** Đồ của quán trong nhà ở bản 1.14 trở về trước — chỉ để đọc save cũ. */
export type OldCafeItemId = "table4" | "table5" | "tranh" | "denlong" | "caycanh" | "mo1" | "mo2" | "mo3";
export interface CafeItem { id: CafeItemId; name: string; cost: number; desc: string; icon: string; /** uy tín tối thiểu */ rep: number }

export const CAFE_ITEMS: CafeItem[] = [
  { id: "pastry", name: "Tủ bánh ngọt", cost: 1_500_000, icon: "food_banhngot", rep: 2, desc: "Tủ kính bánh đặt cạnh xe. Khách đứng lại uống hay gọi thêm bánh, đưa ngay không cần pha." },
  { id: "kitchen", name: "Bếp gas mini", cost: 2_000_000, icon: "food_banhmichao", rep: 3, desc: "Bếp gas và chảo gang trên xe: bán được bánh mì thập cẩm, khách đứng lại uống còn gọi bánh mì chảo." },
];

/** Bánh ngọt bán ở tủ bánh (không pha, không tốn nguyên liệu trong kho). */
export const PASTRY = { id: "banh", name: "Bánh ngọt", price: 18_000, icon: "food_banhngot", /** phần khách gọi thêm chọn bánh */ share: 0.55, /** khách ngồi bàn hay gọi thêm hơn */ more: 0.2 };
/** Món chỉ khách ngồi bàn gọi (ăn tại chỗ). */
export const SEAT_ONLY = "banhmichao";

/** Phục vụ bàn, đêm nhạc, tiệc sinh nhật đặt trước. */
export const WAITER = { name: "Tâm", look: "tam", wage: 80_000, every: 1.2, rep: 2, from: 6 * 60, to: 22 * 60 };
export const MUSIC = { cost: 300_000, from: 18 * 60, to: 21 * 60, rateMul: 1.4, tipMul: 1.2, rep: 2 };
export const PARTY = { size: 4, bonus: 150_000, reputation: 3, chance: 0.35, rep: 2, hours: [14, 15, 16, 19], /** báo trước ít nhất (phút) */ notice: 60, /** quá giờ hẹn bấy nhiêu phút mà chưa có chỗ thì nhóm đi nơi khác */ wait: 60 };

export interface CafeParty { day: number; minute: number; accepted: boolean; started?: boolean; done?: "ok" | "fail" | "none"; uids?: number[]; served?: number }
export interface CafeState {
  owned: (CafeItemId | OldCafeItemId)[];
  /** Có thuê phục vụ bàn; ngày đã trả công gần nhất. */
  waiter?: boolean; waiterPaid?: number;
  /** Ngày đã đặt đêm nhạc; đêm đó đã hát chưa (mưa cả tối thì trả lại tiền). */
  music?: number; musicPlayed?: boolean;
  /** Tiệc sinh nhật được đặt (lời mời của ngày hôm nay). */
  party?: CafeParty;
  /** Chỉ còn trong save cũ (quán trong nhà). */
  rating?: number; ratingDays?: number; tablePos?: ({ x: number; y: number } | null)[];
}

export class Cafe {
  /** Số chỗ ngồi đang có quanh xe (Boot cung cấp) — tiệc cần đủ chỗ đứng. */
  seats: () => number = () => 0;
  constructor(private state: GameState) {}

  private get level(): number { return currentLevel(this.state.value); }
  private patch(f: (c: CafeState, s: GameStateData) => void): void { this.state.update((s: GameStateData) => { f((s.cafe ??= { owned: [] }), s); }); }
  has(id: CafeItemId): boolean { return !!this.state.value.cafe?.owned.includes(id); }
  get pastry(): boolean { return this.has("pastry"); }
  get kitchen(): boolean { return this.has("kitchen"); }

  // ---------------------------------------------------------------- phục vụ bàn
  get waiter(): boolean { return !!this.state.value.cafe?.waiter; }
  get waiterBlocked(): string | null { return this.level < WAITER.rep ? `Cần uy tín Lv.${WAITER.rep}` : null; }
  setWaiter(on: boolean): boolean {
    if (on && this.waiterBlocked) return false;
    this.patch((c) => { c.waiter = on; });
    return true;
  }
  /** Trả công phục vụ bàn cho hôm nay (một lần mỗi ngày, lúc làm việc đầu tiên). Trả về số tiền đã trả, 0 nếu đã trả rồi, -1 nếu thiếu tiền. */
  payWaiter(day: number): number {
    const c = this.state.value.cafe;
    if (!c?.waiter || c.waiterPaid === day) return 0;
    if (this.state.value.money < WAITER.wage) return -1;
    this.patch((k, s) => { s.money -= WAITER.wage; k.waiterPaid = day; });
    return WAITER.wage;
  }

  // ---------------------------------------------------------------- đêm nhạc
  /** Đêm nhạc: đặt trong ngày, trước 18:00. */
  musicBlocked(day: number, minute: number): string | null {
    if (this.level < MUSIC.rep) return `Cần uy tín Lv.${MUSIC.rep}`;
    if (this.state.value.cafe?.music === day) return "Hôm nay đã đặt";
    if (minute >= MUSIC.from) return "Chỉ đặt được trước 18:00";
    if (this.state.value.money < MUSIC.cost) return "Chưa đủ tiền";
    return null;
  }
  bookMusic(day: number, minute: number): boolean {
    if (this.musicBlocked(day, minute)) return false;
    this.patch((c, s) => { s.money -= MUSIC.cost; c.music = day; c.musicPlayed = false; });
    return true;
  }
  /** Đang giờ hát của đêm nhạc đã đặt (chưa tính mưa). */
  musicOn(day: number, minute: number): boolean { return this.state.value.cafe?.music === day && minute >= MUSIC.from && minute < MUSIC.to; }
  /** Đã hát được một lúc: không trả lại tiền nữa. */
  playedMusic(): void { if (!this.state.value.cafe?.musicPlayed) this.patch((c) => { c.musicPlayed = true; }); }
  /** Hết giờ mà mưa cả tối, chưa hát được: nhóm nhạc trả lại tiền. Trả về số tiền. */
  refundMusic(day: number, minute: number): number {
    const c = this.state.value.cafe;
    if (!c || c.music === undefined || c.musicPlayed !== false || (c.music === day && minute < MUSIC.to) || c.music > day) return 0;
    this.patch((k, s) => { s.money += MUSIC.cost; k.musicPlayed = true; });
    return MUSIC.cost;
  }

  // ---------------------------------------------------------------- tiệc sinh nhật
  get party(): CafeParty | undefined { return this.state.value.cafe?.party; }
  /** Đầu ngày: có thể có một nhóm khách hỏi đặt tiệc sinh nhật (uy tín từ Lv.2, đủ ghế quanh xe). */
  offerParty(day: number, minute: number, rng: () => number): CafeParty | null {
    if (this.party?.day === day) return null;
    const hours = PARTY.hours.filter((h) => h * 60 >= minute + PARTY.notice);
    if (this.level < PARTY.rep || this.seats() < PARTY.size || !hours.length || rng() >= PARTY.chance) { this.patch((c) => { c.party = { day, minute: 0, accepted: false, done: "none" }; }); return null; }
    const p: CafeParty = { day, minute: hours[Math.floor(rng() * hours.length) % hours.length] * 60, accepted: false };
    this.patch((c) => { c.party = p; });
    return p;
  }
  /** Lời mời đang chờ trả lời (hôm nay, chưa tới giờ). */
  partyOffer(day: number, minute: number): CafeParty | null { const p = this.party; return p && p.day === day && !p.accepted && !p.done && minute < p.minute ? p : null; }
  acceptParty(): void { this.patch((c) => { if (c.party) c.party.accepted = true; }); }
  patchParty(f: (p: CafeParty) => void): void { this.patch((c) => { if (c.party) f(c.party); }); }
  /** Sắp tới giờ tiệc: chừa bàn, không cho khách khác ngồi. */
  partySoon(day: number, minute: number): boolean { const p = this.party; return !!p && p.day === day && p.accepted && !p.started && !p.done && minute >= p.minute - 25; }

  // ---------------------------------------------------------------- mua đồ
  /** Lý do chưa mua được (null = mua được). */
  blocked(id: CafeItemId): string | null {
    const it = CAFE_ITEMS.find((i) => i.id === id)!;
    if (this.has(id)) return "Đã có";
    if (this.level < it.rep) return `Cần uy tín Lv.${it.rep}`;
    if (this.state.value.money < it.cost) return "Chưa đủ tiền";
    return null;
  }
  buy(id: CafeItemId): CafeItem | null {
    if (this.blocked(id)) return null;
    const it = CAFE_ITEMS.find((i) => i.id === id)!;
    this.patch((c, s) => { s.money -= it.cost; c.owned.push(id); });
    return it;
  }
}
