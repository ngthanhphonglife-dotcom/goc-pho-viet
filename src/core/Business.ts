import { INGREDIENTS, PACKS, READY_MAX, RECIPES, packPrice, slotsOn, type Recipe } from "../data/items";
import type { GameState } from "./GameState";
import { ensureToday } from "./DayStats";
import { currentLevel, levelInfo } from "./Reputation";
import { CART_MAX, STOCK_MAX } from "../data/economy";
import { season, seasonOf, seasonsOn } from "../data/seasons";
import { PASTRY } from "./Cafe";

/** 0.101.100: bánh ngọt trong tủ bánh — không nằm trong thực đơn, không pha, không tốn nguyên liệu; chỉ để hiện tên, giá, hình. */
const PASTRY_ITEM: Recipe = { id: PASTRY.id, name: PASTRY.name, price: PASTRY.price, icon: PASTRY.icon, needs: {}, steps: [] };

/** Kho nguyên liệu + khay ly pha sẵn (Phase 7). */
/** Số ly Ngon trở lên phải tự pha để quen tay một món. */
export const SKILL_NEED = 8;
/** Ly pha nhanh luôn ở mức Ngon (Tuyệt hảo thì phải tự tay pha). */
export const QUICK_QUALITY = 2;

export class Business {
  constructor(private state: GameState) {}

  /** Save cũ / ván mới chưa có kho → cấp kho khởi đầu. */
  ensure(): void {
    const s = this.state.value;
    // save cũ chưa có nguyên liệu mới (vd. Đào ngâm — Phase 24) → cấp phần khởi đầu của món đó
    if (s.stock && s.ready && INGREDIENTS.every((i) => typeof s.stock![i.id] === "number")) return;
    const stock = { ...(s.stock ?? {}) };
    for (const i of INGREDIENTS) if (typeof stock[i.id] !== "number" || !Number.isFinite(stock[i.id])) stock[i.id] = i.start;
    this.state.patchQuiet({ stock, ready: s.ready ?? [] });
  }

  stock(id: string): number { this.ensure(); return this.state.value.stock![id] ?? 0; }
  get ready() { this.ensure(); return this.state.value.ready!; }
  get readyFull(): boolean { return this.ready.length >= READY_MAX; }
  /** Phase 53: nguyên liệu chợ đầu mối (Boot gắn vào): ly pha bằng hàng ngon thì lên hạng, hàng chợ dùng trước. */
  wholesale: { lift(r: Recipe, q: number): number; take(r: Recipe): void; lotOf(ing: string): { n: number; grade: number; exp: number; src?: string } | null } | null = null;
  /** Chất lượng sau khi lên hạng của ly vừa pha (use / finishBrew). */
  lastQuality = 0;
  /** Phase 46: món của riêng quán (Boot gắn vào). */
  specials: { recipe(id: string): Recipe | undefined; readonly onMenu: Recipe[] } | null = null;
  recipe(id: string): Recipe {
    if (id === PASTRY.id) return PASTRY_ITEM;
    return RECIPES.find((r) => r.id === id) ?? this.specials?.recipe(id)
      // món riêng đã bỏ mà còn ly trên khay / khách đang gọi: vẫn hiện được, không pha thêm được
      ?? { id, name: "Món riêng cũ", price: 20_000, icon: "drink_rieng_cf", needs: { cup: 1, beans: 99_999 }, steps: [], custom: true };
  }

  // 0.113.0 — quen tay: tự pha đủ số ly Ngon trở lên của một món thì có nút Pha nhanh
  skill(id: string): number { return Math.min(SKILL_NEED, this.state.value.skills?.[id] ?? 0); }
  mastered(id: string): boolean { return this.skill(id) >= SKILL_NEED; }
  get masteredCount(): number { return Object.values(this.state.value.skills ?? {}).filter((n) => n >= SKILL_NEED).length; }
  /** Ghi một ly tự tay pha. Trả về true khi vừa quen tay món này. */
  practice(id: string, quality: number): boolean {
    if (quality < 2 || this.mastered(id)) return false;
    this.state.update((s) => { (s.skills ??= {})[id] = (s.skills[id] ?? 0) + 1; });
    return this.mastered(id);
  }

  /** Cấp uy tín hiện tại. */
  get level(): number { return currentLevel(this.state.value); }
  /** Món chưa mở (chưa đủ cấp uy tín). */
  isLocked(r: Recipe): boolean { return (r.level ?? 1) > this.level || !this.inSeason(r); }
  /** Món theo mùa (Phase 20) chỉ bán đúng mùa. */
  inSeason(r: Recipe): boolean { return !r.season || r.season === seasonOf(this.state.value.day).id; }
  /** Dòng chữ điều kiện mở món. */
  lockText(r: Recipe): string { return !this.inSeason(r) ? `Món theo mùa — chỉ bán vào ${season(r.season!).name.toLowerCase()}` : `Mở ở uy tín Lv.${r.level} — ${levelInfo(r.level ?? 1).name}`; }
  /** Thực đơn: món thường + món theo mùa (tắt mùa thì chỉ còn món thường). */
  /** Phase 69: đã có Bếp gas mini trên xe (Boot cung cấp) — mới bày món của bếp lên thực đơn. */
  kitchen: () => boolean = () => false;
  get menu(): Recipe[] { return [...RECIPES.filter((r) => (!r.season || seasonsOn()) && (!r.slot || slotsOn()) && (!r.cafe || this.kitchen())), ...(this.specials?.onMenu ?? [])]; }
  /** Các món đã mở. */
  get openRecipes(): Recipe[] { return this.menu.filter((r) => !this.isLocked(r)); }

  /** Còn pha được mấy ly món này. */
  canMake(r: Recipe): number {
    if (this.isLocked(r)) return 0;
    return Math.min(...Object.entries(r.needs).map(([id, n]) => Math.floor(this.stock(id) / n)));
  }

  status(id: string): "ok" | "low" | "out" {
    const i = INGREDIENTS.find((x) => x.id === id)!;
    const n = this.stock(id);
    return n <= 0 ? "out" : n <= i.low ? "low" : "ok";
  }

  /** Tổng tiền của giỏ { id: số gói } theo giá hôm nay. */
  /** Hệ số giá ở nơi đang mua (1 = tạp hoá Cô Ba; sạp sỉ ở chợ rẻ hơn — Phase 19). */
  priceMul = 1;
  /** Giá nhập đang lên / xuống do chuyện đời sống (Phase 32) — Boot cung cấp. */
  costMul: () => number = () => 1;
  /** Giá một gói ở nơi đang mua (làm tròn 500đ). */
  price(packId: string): number {
    const p = PACKS.find((x) => x.id === packId)!;
    const base = packPrice(p, this.state.value.day);
    const mul = this.priceMul * this.costMul();
    return mul === 1 ? base : Math.round((base * mul) / 500) * 500;
  }
  cartTotal(cart: Record<string, number>): number {
    const c = Business.cleanCart(cart);
    return PACKS.reduce((sum, p) => sum + (c[p.id] ?? 0) * this.price(p.id), 0);
  }
  /** Giỏ hàng hợp lệ: số gói là số nguyên 0 … CART_MAX (chặn số âm, số lẻ, số hỏng — Phase 24). */
  static cleanCart(cart: Record<string, number>): Record<string, number> {
    const out: Record<string, number> = {};
    for (const p of PACKS) {
      const n = cart?.[p.id];
      out[p.id] = typeof n === "number" && Number.isFinite(n) ? Math.min(CART_MAX, Math.max(0, Math.floor(n))) : 0;
    }
    return out;
  }

  /** Mua giỏ hàng: trừ tiền, cộng kho, ghi chi phí trong ngày. Trả về tổng tiền, hoặc 0 nếu giỏ trống / không đủ tiền. */
  buy(cart: Record<string, number>): number {
    this.ensure();
    cart = Business.cleanCart(cart);
    const total = this.cartTotal(cart);
    if (total <= 0 || total > this.state.value.money) return 0;
    this.state.update((s) => {
      s.money -= total;
      for (const p of PACKS) s.stock![p.id] = Math.min(STOCK_MAX, (s.stock![p.id] ?? 0) + (cart[p.id] ?? 0) * p.amount);
      const t = ensureToday(s);
      t.cost = (t.cost ?? 0) + total;
    });
    return total;
  }

  /** Trừ nguyên liệu cho một ly (pha theo đơn, không qua khay). */
  consume(r: Recipe): boolean {
    if (this.canMake(r) < 1) return false;
    this.state.update((s) => { for (const [id, n] of Object.entries(r.needs)) s.stock![id] -= n; });
    this.wholesale?.take(r);
    return true;
  }

  /** Phase 53: pha một ly chất lượng q: nguyên liệu chợ đầu mối thì ly lên hạng. Trả về chất lượng cuối, hoặc null nếu thiếu nguyên liệu. */
  use(r: Recipe, q: number): number | null {
    const lifted = this.wholesale?.lift(r, q) ?? q;
    if (!this.consume(r)) return null;
    return (this.lastQuality = lifted);
  }

  /** Lấy ly ngon nhất của món này trên khay. Trả về chất lượng, hoặc null nếu khay không có. */
  takeReady(recipe: string): number | null {
    const list = this.ready;
    let best = -1;
    list.forEach((c, i) => { if (c.recipe === recipe && (best < 0 || c.quality > list[best].quality)) best = i; });
    if (best < 0) return null;
    const q = list[best].quality;
    this.state.update((s) => { s.ready!.splice(best, 1); });
    return q;
  }

  /** Lấy ly ở vị trí i trên khay (để tặng). */
  takeReadyAt(i: number): { recipe: string; quality: number } | null {
    const cup = this.ready[i];
    if (!cup) return null;
    this.state.update((s) => { s.ready!.splice(i, 1); });
    return { ...cup };
  }

  /** Đặt một ly lên khay (nếu còn chỗ). */
  addReady(recipe: string, quality: number): boolean {
    if (this.readyFull) return false;
    this.state.update((s) => { s.ready!.push({ recipe, quality }); });
    return true;
  }

  /** Pha xong một ly: trừ nguyên liệu, thêm vào khay. Trả về false nếu thiếu nguyên liệu hoặc khay đầy. */
  finishBrew(r: Recipe, quality: number): boolean {
    if (this.canMake(r) < 1 || this.readyFull) return false;
    const lifted = this.wholesale?.lift(r, quality) ?? quality;
    this.state.update((s) => {
      for (const [id, n] of Object.entries(r.needs)) s.stock![id] -= n;
      s.ready!.push({ recipe: r.id, quality: lifted });
    });
    this.wholesale?.take(r);
    this.lastQuality = lifted;
    return true;
  }
}
