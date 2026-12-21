import type { GameState, GameStateData } from "./GameState";
import { currentLevel } from "./Reputation";

/**
 * Phase 66 — Nâng cấp quán trong nhà.
 * Sau khai trương, chủ quán mua dần: thêm bàn (bàn 4, bàn 5), tủ bánh ngọt (khách ngồi uống xong hay gọi thêm bánh,
 * bán ngay không cần pha), và đồ trang trí (tranh, đèn lồng, cây cảnh) — mỗi món một hiệu ứng nhỏ chỉ trong quán.
 * Chỉ lưu trên máy (s.cafe.owned).
 */
export type CafeItemId = "table4" | "table5" | "pastry" | "kitchen" | "tranh" | "denlong" | "caycanh" | "mo1" | "mo2" | "mo3";
export interface CafeItem { id: CafeItemId; name: string; cost: number; desc: string; kind: "table" | "kitchen" | "decor" | "expand"; needs?: CafeItemId; /** Phase 85: uy tín tối thiểu */ rep?: number }

export const CAFE_ITEMS: CafeItem[] = [
  { id: "table4", name: "Bàn thứ tư", cost: 800_000, kind: "table", desc: "Kê thêm một bàn hai ghế cạnh tủ mát: thêm chỗ cho khách ngồi." },
  { id: "table5", name: "Bàn thứ năm", cost: 1_200_000, kind: "table", needs: "table4", desc: "Thêm một bàn nữa ở góc dưới: quán đông vẫn có chỗ." },
  { id: "pastry", name: "Tủ bánh ngọt", cost: 1_500_000, kind: "kitchen", desc: "Tủ kính bánh trên quầy. Khách uống xong hay gọi thêm bánh, bán ngay không cần pha." },
  { id: "kitchen", name: "Bếp nhỏ", cost: 2_000_000, kind: "kitchen", desc: "Bếp gas và chảo gang sau quầy: khách trong quán gọi được bánh mì chảo, bánh mì thập cẩm (làm trên thớt, lò, chảo như bánh mì)." },
  { id: "tranh", name: "Tranh phố cũ", cost: 300_000, kind: "decor", desc: "Treo tranh phố trên tường: khách trong quán chờ món lâu hơn (+15% kiên nhẫn)." },
  { id: "denlong", name: "Dây đèn lồng", cost: 500_000, kind: "decor", desc: "Dây đèn lồng đỏ dọc tường: quán ấm cúng, khách ghé đông hơn (+10%)." },
  { id: "caycanh", name: "Chậu cây cảnh", cost: 400_000, kind: "decor", desc: "Chậu cây cảnh cạnh cửa: khách vui, tip nhiều hơn (+10%)." },
  // Phase 85: nơi tiêu tiền cuối game, mua lần lượt; hiệu ứng nhân với nhau (có trần chung của game)
  { id: "mo1", name: "Mở rộng gian phụ", cost: 35_000_000, kind: "expand", needs: "table5", rep: 4, desc: "Nối thêm gian bên cạnh, quán thoáng và sang hơn: khách vào quán đông hơn (+12%), khách chờ món kiên nhẫn hơn (+10%)." },
  { id: "mo2", name: "Làm tầng lầu", cost: 90_000_000, kind: "expand", needs: "mo1", rep: 5, desc: "Thêm tầng lầu có phòng riêng: khách đông thêm (+12%), tip nhiều hơn (+10%), tiệc sinh nhật được thưởng gấp rưỡi." },
  { id: "mo3", name: "Sân thượng ngắm phố", cost: 180_000_000, kind: "expand", needs: "mo2", rep: 5, desc: "Sân thượng treo đèn, nhìn xuống cả phố: khách thêm (+10%), tip thêm (+10%), tiếng lành đồn xa (+10 uy tín một lần)." },
];

/** Bánh ngọt bán ở tủ bánh (không pha, không tốn nguyên liệu trong kho). */
export const PASTRY = { id: "banh", name: "Bánh ngọt", price: 18_000 };
/** Khả năng một khách uống xong gọi thêm (bánh hoặc thêm ly). */
export const CAFE_AGAIN = { base: 0.2, pastry: 0.35 };

/** Phase 67: phục vụ bàn riêng của quán, đêm nhạc, tiệc sinh nhật đặt trước, điểm đánh giá. */
export const WAITER = { name: "Khang", look: "khang", wage: 80_000, every: 2.6 };
export const MUSIC = { cost: 300_000, from: 18 * 60, to: 21 * 60, rateMul: 1.4, tipMul: 1.2, look: "kh_dl2" };
export const PARTY = { size: 4, bonus: 150_000, reputation: 3, chance: 0.35, minRating: 3, hours: [14, 15, 16, 19] };

export interface CafeParty { day: number; minute: number; accepted: boolean; started?: boolean; done?: "ok" | "fail" | "none"; uids?: number[] }
export interface CafeState {
  owned: CafeItemId[];
  /** Phase 67: điểm đánh giá trung bình (1–5) và số ngày đã chấm (tối đa 6 ngày gần nhất có trọng số). */
  rating?: number; ratingDays?: number;
  /** Phase 67: có thuê phục vụ bàn; ngày đã trả công gần nhất. */
  waiter?: boolean; waiterPaid?: number;
  /** Phase 67: ngày đã đặt đêm nhạc. */
  music?: number;
  /** Phase 67: tiệc sinh nhật được đặt (lời mời của ngày hôm nay). */
  party?: CafeParty;
  /** 0.101.71: vị trí 5 bàn do người chơi kéo thả (quán nhìn ngang); null / thiếu = mặc định. */
  tablePos?: ({ x: number; y: number } | null)[];
}

export class Cafe {
  constructor(private state: GameState) {}

  private get owned(): CafeItemId[] { return this.state.value.cafe?.owned ?? []; }
  has(id: CafeItemId): boolean { return this.owned.includes(id); }
  /** Số bàn trong quán: 3 bàn có sẵn + bàn mua thêm. */
  get tables(): number { return 3 + (this.has("table4") ? 1 : 0) + (this.has("table5") ? 1 : 0); }
  get tablePos(): ({ x: number; y: number } | null)[] | undefined { return this.state.value.cafe?.tablePos; }
  setTablePos(pos: { x: number; y: number }[]): void { this.state.update((s) => { (s.cafe ??= { owned: [] }).tablePos = pos.map((p) => ({ x: p.x, y: p.y })); }); }
  get pastry(): boolean { return this.has("pastry"); }
  /** Phase 69: có bếp nhỏ — bán món ăn ngồi tại bàn. */
  get kitchen(): boolean { return this.has("kitchen"); }
  get decor(): CafeItemId[] { return this.owned.filter((id) => CAFE_ITEMS.find((i) => i.id === id)?.kind === "decor"); }
  get patienceMul(): number { return (this.has("tranh") ? 1.15 : 1) * (this.has("mo1") ? 1.1 : 1); }
  get rateMul(): number { return (this.has("denlong") ? 1.1 : 1) * (this.has("mo1") ? 1.12 : 1) * (this.has("mo2") ? 1.12 : 1) * (this.has("mo3") ? 1.1 : 1); }
  get tipMul(): number { return (this.has("caycanh") ? 1.1 : 1) * (this.has("mo2") ? 1.1 : 1) * (this.has("mo3") ? 1.1 : 1); }
  /** Phase 85: tiệc sinh nhật thưởng thêm khi có tầng lầu. */
  get partyMul(): number { return this.has("mo2") ? 1.5 : 1; }
  /** Khả năng khách gọi thêm sau khi uống xong. */
  get againChance(): number { return CAFE_AGAIN.base + (this.pastry ? CAFE_AGAIN.pastry : 0); }

  // ---------------------------------------------------------------- Phase 67
  /** Điểm đánh giá hiện tại (mặc định 3,0 khi chưa có ngày nào). */
  get rating(): number { return this.state.value.cafe?.rating ?? 3; }
  /** Đánh giá kéo khách: 1★ ×0,91 · 3★ ×1,03 · 5★ ×1,15. */
  get ratingMul(): number { return 0.85 + 0.06 * this.rating; }
  /** Chấm điểm một ngày bán trong quán: tỉ lệ khách vui, khách bỏ về, bàn bẩn cuối ngày, đồ trang trí. */
  dayScore(d: { served: number; happy: number; lost: number; dirty: number }): number {
    const n = d.served + d.lost;
    if (!n) return this.rating;
    const sc = 1.6 + 3.2 * (d.happy / n) - 1.5 * (d.lost / n) - (d.dirty > 2 ? 0.4 : 0) + 0.2 * this.decor.length;
    return Math.max(1, Math.min(5, Math.round(sc * 10) / 10));
  }
  /** Cập nhật điểm trung bình sau một ngày (trung bình trượt, ngày mới nặng dần). Trả về điểm mới. */
  rate(score: number): number {
    let out = score;
    this.state.update((s: GameStateData) => {
      const c = (s.cafe ??= { owned: [] }), n = Math.min(6, c.ratingDays ?? 0);
      out = Math.round((((c.rating ?? 3) * n + score) / (n + 1)) * 10) / 10;
      c.rating = out; c.ratingDays = (c.ratingDays ?? 0) + 1;
    });
    return out;
  }
  get waiter(): boolean { return !!this.state.value.cafe?.waiter; }
  setWaiter(on: boolean): void { this.state.update((s: GameStateData) => { (s.cafe ??= { owned: [] }).waiter = on; }); }
  /** Trả công phục vụ bàn cho hôm nay (một lần mỗi ngày). Trả về số tiền đã trả, 0 nếu đã trả rồi, -1 nếu thiếu tiền. */
  payWaiter(day: number): number {
    const c = this.state.value.cafe;
    if (!c?.waiter || c.waiterPaid === day) return 0;
    if (this.state.value.money < WAITER.wage) return -1;
    this.state.update((s: GameStateData) => { s.money -= WAITER.wage; s.cafe!.waiterPaid = day; });
    return WAITER.wage;
  }
  waiterOn(day: number): boolean { return this.waiter && this.state.value.cafe?.waiterPaid === day; }
  /** Đêm nhạc: đặt trong ngày, trước 18:00. */
  musicBlocked(day: number, minute: number): string | null {
    if (this.state.value.cafe?.music === day) return "Hôm nay đã đặt";
    if (minute >= MUSIC.from) return "Chỉ đặt được trước 18:00";
    if (this.state.value.money < MUSIC.cost) return "Chưa đủ tiền";
    return null;
  }
  bookMusic(day: number, minute: number): boolean {
    if (this.musicBlocked(day, minute)) return false;
    this.state.update((s: GameStateData) => { s.money -= MUSIC.cost; (s.cafe ??= { owned: [] }).music = day; });
    return true;
  }
  musicOn(day: number, minute: number): boolean { return this.state.value.cafe?.music === day && minute >= MUSIC.from && minute < MUSIC.to; }
  get party(): CafeParty | undefined { return this.state.value.cafe?.party; }
  /** Đầu ngày: có thể có một nhóm khách hỏi đặt tiệc sinh nhật (quán từ 3★, có ít nhất 4 bàn... đủ 2 bàn trống là được). */
  offerParty(day: number, rng: () => number): CafeParty | null {
    const cur = this.party;
    if (cur?.day === day) return null;
    if (this.rating < PARTY.minRating || rng() >= PARTY.chance) { this.state.update((s: GameStateData) => { (s.cafe ??= { owned: [] }).party = { day, minute: 0, accepted: false, done: "none" }; }); return null; }
    const p: CafeParty = { day, minute: PARTY.hours[Math.floor(rng() * PARTY.hours.length) % PARTY.hours.length] * 60, accepted: false };
    this.state.update((s: GameStateData) => { (s.cafe ??= { owned: [] }).party = p; });
    return p;
  }
  acceptParty(): void { this.state.update((s: GameStateData) => { if (s.cafe?.party) s.cafe.party.accepted = true; }); }
  patchParty(f: (p: CafeParty) => void): void { this.state.update((s: GameStateData) => { if (s.cafe?.party) f(s.cafe.party); }); }

  /** Lý do chưa mua được (null = mua được). */
  blocked(id: CafeItemId): string | null {
    const it = CAFE_ITEMS.find((i) => i.id === id)!;
    if (this.has(id)) return "Đã có";
    if (it.needs && !this.has(it.needs)) return `Cần ${CAFE_ITEMS.find((i) => i.id === it.needs)!.name.toLowerCase()} trước`;
    if (it.rep && currentLevel(this.state.value) < it.rep) return `Cần uy tín Lv.${it.rep}`;
    if (this.state.value.money < it.cost) return "Chưa đủ tiền";
    return null;
  }

  buy(id: CafeItemId): CafeItem | null {
    if (this.blocked(id)) return null;
    const it = CAFE_ITEMS.find((i) => i.id === id)!;
    this.state.update((s: GameStateData) => {
      s.money -= it.cost;
      if (id === "mo3") s.reputation += 10;   // Phase 85: tiếng lành đồn xa
      (s.cafe ??= { owned: [] }).owned.push(id);
    });
    return it;
  }
}
