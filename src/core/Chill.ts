import type { GameState, GameStateData } from "./GameState";

/**
 * Phase 71 — Hoạt động chill ngoài giờ.
 * Ba trò nhẹ, mỗi trò một lần mỗi ngày, đúng giờ và đúng khu đã mở:
 *  - Câu cá ở bờ sông (sáng sớm, chiều tà): ba lần quăng cần, phao chìm thì giật — cá bán cho bà con lấy tiền, hiếm khi được cá chép vàng.
 *  - Chợ đêm: ném vòng (ba vòng), trúng thì được quà là nguyên liệu; trúng cả ba lần lần đầu được Đèn lồng trang trí.
 *  - Trò chơi tuổi thơ: đá cầu với tụi nhỏ ở công viên, giữ cầu càng lâu càng được quý; giữ được 8 lần thì tụi nhỏ tặng Biển Xin chào.
 * Đi chơi tốn giờ (đồng hồ chạy thêm, xe tạm đóng) nhưng hồi sức khoẻ. Chỉ lưu trên máy (s.chill).
 */
export type ChillId = "fish" | "ring" | "kick";
export interface ChillDef {
  id: ChillId; name: string; place: string; zone: string;
  /** Giờ chơi được (phút trong ngày). */
  hours: [number, number][];
  /** Số phút đồng hồ chạy thêm sau khi chơi. */
  minutes: number;
  /** Sức khoẻ hồi lại (thư giãn). */
  energy: number;
  desc: string;
}
const H = (h: number, m = 0) => h * 60 + m;

export const CHILL: ChillDef[] = [
  { id: "fish", name: "Câu cá", place: "Bờ sông", zone: "bosong", hours: [[H(5), H(9)], [H(16), H(19)]], minutes: 60, energy: 15,
    desc: "Ba lần quăng cần: chờ phao chìm rồi giật thật nhanh. Cá câu được bán lại cho bà con; hiếm hoi mới gặp cá chép vàng." },
  { id: "ring", name: "Ném vòng ở chợ đêm", place: "Chợ Hiên Nhà", zone: "cho", hours: [[H(19), H(23)]], minutes: 60, energy: 10,
    desc: "Ba chiếc vòng: canh kim chạy vào ô xanh rồi ném. Trúng là được quà nguyên liệu; trúng cả ba có quà lớn." },
  { id: "kick", name: "Đá cầu với tụi nhỏ", place: "Công viên Hiên Nhà", zone: "congvien", hours: [[H(14), H(18)]], minutes: 45, energy: 10,
    desc: "Cầu rơi xuống tới vạch thì chạm để đá lên, mỗi lần cầu rơi nhanh hơn. Giữ cầu càng lâu tụi nhỏ càng quý." },
];
export const CHILL_BY_ID: Record<ChillId, ChillDef> = Object.fromEntries(CHILL.map((c) => [c.id, c])) as Record<ChillId, ChillDef>;
export const isChillId = (x: unknown): x is ChillId => typeof x === "string" && x in CHILL_BY_ID;

/** Cá: giá bán lại; cá chép vàng chỉ khi giật cực nhanh (kèm may mắn). */
export const FISH = { ro: { name: "cá rô", price: 30_000 }, loc: { name: "cá lóc", price: 60_000 }, vang: { name: "cá chép vàng", price: 150_000 } };
export type FishKind = keyof typeof FISH;
/** Quà ném vòng (mỗi vòng trúng một gói, theo thứ tự). */
export const RING_PRIZES: { id: string; amount: number; label: string }[] = [
  { id: "condensed", amount: 380, label: "hộp sữa đặc" },
  { id: "beans", amount: 500, label: "gói cà phê hạt" },
  { id: "peach", amount: 12, label: "hộp đào ngâm" },
];
export const RING_GRAND = "lantern_stand";
export const KICK = { gift: 8, giftDecor: "sign_welcome", repEvery: 3, max: 12 };

export interface ChillState { day: number; done: ChillId[]; best?: Partial<Record<ChillId, number>>; gifts?: string[] }
export interface ChillResult { money: number; reputation: number; stock: Record<string, number>; decor: string[]; lines: string[] }

export class Chill {
  constructor(private state: GameState) {}

  private get data(): ChillState | undefined { return this.state.value.chill; }
  doneToday(id: ChillId, day: number): boolean { const d = this.data; return !!d && d.day === day && d.done.includes(id); }
  best(id: ChillId): number { return this.data?.best?.[id] ?? 0; }
  gotGift(id: string): boolean { return !!this.data?.gifts?.includes(id); }
  inHours(id: ChillId, minute: number): boolean { return CHILL_BY_ID[id].hours.some(([a, b]) => minute >= a && minute < b); }

  /** Lý do chưa chơi được (null = chơi được). */
  blocked(id: ChillId, x: { day: number; minute: number; zoneOpen: (z: string) => boolean; inside: boolean }): string | null {
    const c = CHILL_BY_ID[id];
    if (!x.zoneOpen(c.zone)) return `Cần mở khu ${c.place}`;
    if (this.doneToday(id, x.day)) return "Hôm nay chơi rồi";
    if (!this.inHours(id, x.minute)) return `Chỉ chơi lúc ${c.hours.map(([a, b]) => `${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}–${Math.floor(b / 60)}:${String(b % 60).padStart(2, "0")}`).join(", ")}`;
    if (x.inside) return "Ra phố trước rồi mới đi chơi";
    return null;
  }

  /** Tính quà từ kết quả mini-game. fish: danh sách cá; ring: số vòng trúng (0–3); kick: số lần giữ cầu. */
  reward(id: ChillId, score: { fish?: FishKind[]; hits?: number; kicks?: number }): ChillResult {
    const r: ChillResult = { money: 0, reputation: 0, stock: {}, decor: [], lines: [] };
    if (id === "fish") {
      const got = (score.fish ?? []).slice(0, 3);
      for (const f of got) r.money += FISH[f].price;
      r.lines.push(got.length ? `Câu được ${got.map((f) => FISH[f].name).join(", ")}, bán lại cho bà con.` : "Hôm nay cá không cắn câu, ngồi ngắm sông cũng vui.");
      if (got.includes("vang")) r.reputation += 2;
    } else if (id === "ring") {
      const hits = Math.max(0, Math.min(3, Math.floor(score.hits ?? 0)));
      for (let i = 0; i < hits; i++) { const p = RING_PRIZES[i]; r.stock[p.id] = (r.stock[p.id] ?? 0) + p.amount; }
      r.lines.push(hits ? `Trúng ${hits} vòng: ${RING_PRIZES.slice(0, hits).map((p) => p.label).join(", ")}.` : "Trượt cả ba vòng, mua bịch bắp rang về.");
      if (hits >= 3 && !this.gotGift(RING_GRAND)) { r.decor.push(RING_GRAND); r.lines.push("Quà lớn: một chiếc Đèn lồng trang trí."); }
    } else {
      const k = Math.max(0, Math.min(KICK.max, Math.floor(score.kicks ?? 0)));
      r.reputation += Math.floor(k / KICK.repEvery);
      r.lines.push(k ? `Giữ cầu được ${k} lần, tụi nhỏ vỗ tay rần rần.` : "Cầu rơi ngay cú đầu, tụi nhỏ cười quá trời.");
      if (k >= KICK.gift && !this.gotGift(KICK.giftDecor)) { r.decor.push(KICK.giftDecor); r.lines.push("Tụi nhỏ vẽ tặng quán tấm Biển Xin chào."); }
    }
    return r;
  }

  /** Ghi đã chơi hôm nay, cộng tiền, uy tín, nguyên liệu (quà trang trí do Boot tặng qua Decor). */
  finish(id: ChillId, day: number, res: ChillResult, score: number): void {
    this.state.update((s: GameStateData) => {
      const c: ChillState = s.chill && s.chill.day === day ? s.chill : { day, done: [], best: s.chill?.best, gifts: s.chill?.gifts };
      if (!c.done.includes(id)) c.done.push(id);
      c.best = { ...(c.best ?? {}), [id]: Math.max(c.best?.[id] ?? 0, score) };
      if (res.decor.length) c.gifts = [...new Set([...(c.gifts ?? []), ...res.decor])];
      s.chill = c;
      s.money += res.money;
      s.reputation += res.reputation;
      const st = (s.stock ??= {});
      for (const [k, n] of Object.entries(res.stock)) st[k] = (st[k] ?? 0) + n;
    });
  }
}
