import type { GameState, GameStateData } from "./GameState";

/**
 * Phase 66 — Nâng cấp quán trong nhà.
 * Sau khai trương, chủ quán mua dần: thêm bàn (bàn 4, bàn 5), tủ bánh ngọt (khách ngồi uống xong hay gọi thêm bánh,
 * bán ngay không cần pha), và đồ trang trí (tranh, đèn lồng, cây cảnh) — mỗi món một hiệu ứng nhỏ chỉ trong quán.
 * Chỉ lưu trên máy (s.cafe.owned).
 */
export type CafeItemId = "table4" | "table5" | "pastry" | "tranh" | "denlong" | "caycanh";
export interface CafeItem { id: CafeItemId; name: string; cost: number; desc: string; kind: "table" | "kitchen" | "decor"; needs?: CafeItemId }

export const CAFE_ITEMS: CafeItem[] = [
  { id: "table4", name: "Bàn thứ tư", cost: 800_000, kind: "table", desc: "Kê thêm một bàn hai ghế cạnh tủ mát: thêm chỗ cho khách ngồi." },
  { id: "table5", name: "Bàn thứ năm", cost: 1_200_000, kind: "table", needs: "table4", desc: "Thêm một bàn nữa ở góc dưới: quán đông vẫn có chỗ." },
  { id: "pastry", name: "Tủ bánh ngọt", cost: 1_500_000, kind: "kitchen", desc: "Tủ kính bánh trên quầy. Khách uống xong hay gọi thêm bánh, bán ngay không cần pha." },
  { id: "tranh", name: "Tranh phố cũ", cost: 300_000, kind: "decor", desc: "Treo tranh phố trên tường: khách trong quán chờ món lâu hơn (+15% kiên nhẫn)." },
  { id: "denlong", name: "Dây đèn lồng", cost: 500_000, kind: "decor", desc: "Dây đèn lồng đỏ dọc tường: quán ấm cúng, khách ghé đông hơn (+10%)." },
  { id: "caycanh", name: "Chậu cây cảnh", cost: 400_000, kind: "decor", desc: "Chậu cây cảnh cạnh cửa: khách vui, tip nhiều hơn (+10%)." },
];

/** Bánh ngọt bán ở tủ bánh (không pha, không tốn nguyên liệu trong kho). */
export const PASTRY = { id: "banh", name: "Bánh ngọt", price: 18_000 };
/** Khả năng một khách uống xong gọi thêm (bánh hoặc thêm ly). */
export const CAFE_AGAIN = { base: 0.2, pastry: 0.25 };

export interface CafeState { owned: CafeItemId[] }

export class Cafe {
  constructor(private state: GameState) {}

  private get owned(): CafeItemId[] { return this.state.value.cafe?.owned ?? []; }
  has(id: CafeItemId): boolean { return this.owned.includes(id); }
  /** Số bàn trong quán: 3 bàn có sẵn + bàn mua thêm. */
  get tables(): number { return 3 + (this.has("table4") ? 1 : 0) + (this.has("table5") ? 1 : 0); }
  get pastry(): boolean { return this.has("pastry"); }
  get decor(): CafeItemId[] { return this.owned.filter((id) => CAFE_ITEMS.find((i) => i.id === id)?.kind === "decor"); }
  get patienceMul(): number { return this.has("tranh") ? 1.15 : 1; }
  get rateMul(): number { return this.has("denlong") ? 1.1 : 1; }
  get tipMul(): number { return this.has("caycanh") ? 1.1 : 1; }
  /** Khả năng khách gọi thêm sau khi uống xong. */
  get againChance(): number { return CAFE_AGAIN.base + (this.pastry ? CAFE_AGAIN.pastry : 0); }

  /** Lý do chưa mua được (null = mua được). */
  blocked(id: CafeItemId): string | null {
    const it = CAFE_ITEMS.find((i) => i.id === id)!;
    if (this.has(id)) return "Đã có";
    if (it.needs && !this.has(it.needs)) return `Cần ${CAFE_ITEMS.find((i) => i.id === it.needs)!.name.toLowerCase()} trước`;
    if (this.state.value.money < it.cost) return "Chưa đủ tiền";
    return null;
  }

  buy(id: CafeItemId): CafeItem | null {
    if (this.blocked(id)) return null;
    const it = CAFE_ITEMS.find((i) => i.id === id)!;
    this.state.update((s: GameStateData) => {
      s.money -= it.cost;
      (s.cafe ??= { owned: [] }).owned.push(id);
    });
    return it;
  }
}
