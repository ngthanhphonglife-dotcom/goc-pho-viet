import type { CustomerType } from "../world/customerTypes";
import type { GameState } from "./GameState";

/**
 * Phase 45 — Khách quen nói "như mọi khi".
 * Vài người khách (tên hư cấu) hay ghé quán, ai cũng có một món ruột. Ghé đủ 3 lần thì thành khách quen:
 * lần sau họ chỉ nói "Như mọi khi nha!", người bán phải nhớ (hoặc giở Sổ tay khách quen) xem đó là món gì.
 * Nhớ đúng, pha ngon thì thân hơn: thân thì boa nhiều hơn, quán đông hơn chút, và họ dẫn bạn tới (bạn đó thành khách quen mới).
 */
export interface RegularDef {
  id: string; name: string; look: string; type: CustomerType;
  /** món ruột */
  fav: string;
  /** đôi dòng về người này (hiện trong sổ tay) */
  note: string;
  /** người sẽ được dẫn tới khi đủ thân */
  brings?: string;
  /** có từ đầu (không cần ai giới thiệu) */
  start?: boolean;
}

export const REGULARS: RegularDef[] = [
  { id: "thu", name: "Chị Thu", look: "cn2", type: "casual", fav: "sua", start: true, brings: "luc", note: "Công nhân xưởng may đi ca sớm. Sáng nào cũng vội, thích cà phê sữa đậm." },
  { id: "vy", name: "Bé Vy", look: "kh_hs2", type: "student", fav: "tratac", start: true, brings: "bin", note: "Học lớp 9 trường gần đây. Tan học là ghé, mê trà tắc chua chua." },
  { id: "tai", name: "Anh Tài", look: "kh_ship1", type: "shipper", fav: "den", start: true, brings: "duy", note: "Chạy giao hàng cả ngày. Uống đen đá cho tỉnh, ít khi nói nhiều." },
  { id: "hoa", name: "Cô Hoa", look: "kh_dl3", type: "casual", fav: "banhmi", start: true, brings: "tam", note: "Đi chợ sớm, ghé mua ổ bánh mì chả cho đứa cháu đi học." },
  { id: "luc", name: "Anh Lực", look: "cn1", type: "casual", fav: "banhmitrung", note: "Thợ cùng xưởng với chị Thu. Ăn bánh mì ốp la cho chắc bụng rồi mới vào ca." },
  { id: "bin", name: "Bé Bin", look: "kh_hs1", type: "student", fav: "tradao", note: "Bạn cùng lớp của Vy. Lúc nào cũng hỏi trà đào có nhiều miếng đào không." },
  { id: "duy", name: "Anh Duy", look: "kh_vp1", type: "office", fav: "bacxiu", note: "Hay đặt hàng do anh Tài giao. Không uống được đắng nên chỉ gọi bạc xỉu." },
  { id: "tam", name: "Ông Tám", look: "kh_dl2", type: "casual", fav: "den", note: "Hàng xóm của cô Hoa, về hưu. Sáng nào cũng nhâm nhi ly cà phê đen, đọc báo." },
];
export const regular = (id: string): RegularDef | undefined => REGULARS.find((r) => r.id === id);

export const REG = {
  /** ghé đủ bấy nhiêu lần thì thành khách quen */
  visits: 3,
  /** mỗi lần ra khách, khả năng là một khách quen (nếu có người chưa ghé hôm nay) */
  chance: 0.22,
  /** điểm thân thiết */
  right: 8, wrong: -4, served: 4, perfect: 2, angry: -8,
  /** mốc thân: Thân, Ruột */
  close: 30, dear: 70, max: 100,
  /** đủ bấy nhiêu điểm thì dẫn bạn tới */
  bring: 50,
};

export interface RegState { visits: number; bond: number; last?: number; known?: boolean; met?: boolean; brought?: boolean; right?: number; wrong?: number }

export type Tier = "new" | "regular" | "close" | "dear";
export const TIER_NAME: Record<Tier, string> = { new: "Mới ghé", regular: "Khách quen", close: "Thân", dear: "Khách ruột" };

export class Regulars {
  rng: () => number = Math.random;
  constructor(private state: GameState) {}

  get(id: string): RegState { return this.state.value.regulars?.[id] ?? { visits: 0, bond: 0 }; }
  private write(id: string, fn: (r: RegState) => void): void {
    this.state.update((s) => { const all = (s.regulars ??= {}); fn((all[id] ??= { visits: 0, bond: 0 })); });
  }

  /** Có thể ghé quán: có từ đầu hoặc đã được bạn dẫn tới. */
  unlocked(id: string): boolean { const d = regular(id); return !!d && (!!d.start || !!this.get(id).met); }
  /** Đã thành khách quen (nói "như mọi khi"). */
  known(id: string): boolean { return !!this.get(id).known; }
  tier(id: string): Tier {
    const r = this.get(id);
    if (!r.known) return "new";
    return r.bond >= REG.dear ? "dear" : r.bond >= REG.close ? "close" : "regular";
  }
  /** Boa thêm theo độ thân. */
  tipMul(id: string): number { return ({ new: 1, regular: 1.1, close: 1.25, dear: 1.5 } as Record<Tier, number>)[this.tier(id)]; }
  /** Khách quen thân giới thiệu người quen: quán đông hơn chút (mỗi người thân +2%, tối đa +16%). */
  get rateMul(): number { return 1 + 0.02 * REGULARS.filter((d) => this.tier(d.id) === "close" || this.tier(d.id) === "dear").length; }
  get knownCount(): number { return REGULARS.filter((d) => this.known(d.id)).length; }

  /** Chọn một khách quen sẽ ghé (null nếu không ai): đã mở, món ruột đang bán, hôm nay chưa ghé, không đang đứng ở quầy. */
  pick(day: number, open: (recipe: string) => boolean, here: string[], force = false, types?: CustomerType[]): RegularDef | null {
    if (!force && this.rng() >= REG.chance) return null;
    const can = REGULARS.filter((d) => this.unlocked(d.id) && open(d.fav) && this.get(d.id).last !== day && !here.includes(d.id) && (!types || types.includes(d.type)));
    return can.length ? can[Math.floor(this.rng() * can.length) % can.length] : null;
  }
  /** Đánh dấu đã ghé hôm nay (lúc vào hàng). */
  arrived(id: string, day: number): void { this.write(id, (r) => { r.last = day; }); }

  private bond(r: RegState, n: number): void { r.bond = Math.max(0, Math.min(REG.max, r.bond + n)); }

  /** Đoán món "như mọi khi": trả về đúng / sai. */
  guess(id: string, recipe: string): boolean {
    const ok = regular(id)?.fav === recipe;
    this.write(id, (r) => { this.bond(r, ok ? REG.right : REG.wrong); if (ok) r.right = (r.right ?? 0) + 1; else r.wrong = (r.wrong ?? 0) + 1; });
    return ok;
  }

  /** Đã phục vụ xong. Trả về: vừa thành khách quen, vừa lên mốc thân, và người bạn sắp được dẫn tới (nếu vừa đủ thân). */
  served(id: string, mood: "happy" | "ok" | "meh", quality: number, rightRecipe: boolean): { becameKnown: boolean; tierUp: Tier | null; brings: RegularDef | null } {
    const before = this.tier(id), wasKnown = this.known(id);
    let becameKnown = false;
    this.write(id, (r) => {
      r.visits++;
      if (!r.known && r.visits >= REG.visits) { r.known = true; becameKnown = true; }
      if (wasKnown && rightRecipe) this.bond(r, (mood === "meh" ? 0 : REG.served) + (quality === 3 ? REG.perfect : 0));
    });
    const after = this.tier(id);
    const order: Tier[] = ["new", "regular", "close", "dear"];
    const tierUp = wasKnown && order.indexOf(after) > order.indexOf(before) ? after : null;
    const d = regular(id)!, r = this.get(id);
    let brings: RegularDef | null = null;
    if (d.brings && !r.brought && r.bond >= REG.bring && !this.get(d.brings).met) {
      brings = regular(d.brings) ?? null;
      this.write(id, (x) => { x.brought = true; });
      if (brings) this.write(brings.id, (x) => { x.met = true; });
    }
    return { becameKnown, tierUp, brings };
  }

  /** Khách quen bỏ về vì chờ lâu. */
  lost(id: string): void { if (this.known(id)) this.write(id, (r) => { this.bond(r, REG.angry); }); }
}
