import { BREW as A, type BrewAct, type BrewStep, type Recipe } from "../data/items";
import { costOf } from "../data/economy";
import type { GameState } from "./GameState";
import { currentLevel, levelInfo } from "./Reputation";

/**
 * Phase 46 — Món của riêng quán.
 * Người bán tự phối món trên quầy pha: chọn nền (cà phê đậm, cà phê nhẹ, trà), thêm vị (sữa đặc, sữa tươi, đường, tắc, đào),
 * chọn kiểu (đá, lắc, đá bào, nóng); đặt tên, định giá; pha thử một ly rồi đưa lên bảng phấn.
 * Món hợp vị (nhiều sao) và giá phải chăng thì khách gọi nhiều; món lạ miệng hay quá đắt thì ít người gọi, khách bớt vui.
 */
export type Base = "cf" | "cfnhe" | "tra";
export type Add = "condensed" | "milk" | "sugar" | "kumquat" | "peach";
export type Style = "da" | "lac" | "dabao" | "nong";
export interface SpecialDef { id: string; name: string; price: number; base: Base; adds: Add[]; style: Style; tried?: boolean; onMenu?: boolean; sold?: number }

export const SPECIAL = { needRep: 2, slots: 2, priceMin: 15_000, priceMax: 45_000, nameMax: 22 };
export const BASES: Record<Base, string> = { cf: "Cà phê đậm", cfnhe: "Cà phê nhẹ", tra: "Trà" };
export const ADDS: Record<Add, string> = { condensed: "Sữa đặc", milk: "Sữa tươi", sugar: "Đường", kumquat: "Tắc", peach: "Đào" };
export const STYLES: Record<Style, string> = { da: "Đá", lac: "Lắc", dabao: "Đá bào", nong: "Nóng" };
export const ADD_ORDER: Add[] = ["condensed", "milk", "sugar", "kumquat", "peach"];

const coffee = (b: Base) => b !== "tra";
/** Kiểu pha được: cà phê không lắc trong bình lắc. */
export const styleOk = (b: Base, st: Style) => !(coffee(b) && st === "lac");

/** Ghép công thức (các bước trên quầy pha) từ lựa chọn. */
export function buildRecipe(d: SpecialDef): Recipe {
  const has = (a: Add) => d.adds.includes(a);
  const steps: BrewStep[] = [];
  const needs: Record<string, number> = { cup: 1 };
  const need = (id: string, n: number) => { needs[id] = (needs[id] ?? 0) + n; };
  const step = (label: string, acts: BrewAct[], alt?: BrewAct[], altLabel?: string) => { if (acts.length) steps.push({ label, acts, ...(alt ? { alt, altLabel } : {}) }); };
  const milkLike = has("milk") || has("condensed") || has("sugar");
  if (coffee(d.base)) {
    const n = d.base === "cf" ? 2 : 1;
    need("beans", n * 10);
    step(has("condensed") ? "Chuẩn bị ly, sữa đặc" : "Chuẩn bị ly", has("condensed") ? [A.cup, A.condensed] : [A.cup]);
    if (has("condensed")) need("condensed", 30);
    step("Xay cà phê, cho vào phin", [A.phinOn, A.grind(n), A.beans(n)], [A.grind(n), A.pfBeans(n), A.tamp], "Xay cà phê, nén vào tay cầm");
    step("Rót nước sôi, chờ nhỏ giọt", [A.water, A.lift], [A.pfIn, A.shot(n === 2 ? 0.3 : 0.15)], "Chiết cà phê bằng máy");
    const add: BrewAct[] = [];
    if (has("milk")) { add.push(A.milkCup(0.3)); need("milk", 60); if (d.style === "nong") add.push(A.steam); }
    if (has("sugar")) { add.push(A.sugarCup(1)); need("sugar", 10); }
    if (has("kumquat")) { add.push(A.kumquat("cup", 2)); need("kumquat", 2); }
    if (has("peach")) { add.push(A.peach(2)); need("peach", 2); }
    if (milkLike) add.push(A.stir(2));
    step("Thêm vị, khuấy đều", add);
  } else if (d.style === "lac") {
    need("tea", 8);
    step("Pha trà", [A.teaShaker(0.5)]);
    const add: BrewAct[] = [];
    if (has("kumquat")) { add.push(A.kumquat("shaker", 3)); need("kumquat", 3); }
    if (has("sugar")) { add.push(A.sugarShaker(2)); need("sugar", 15); }
    if (has("milk")) { add.push(A.milkShaker(0.25)); need("milk", 60); }
    if (has("condensed")) { add.push(A.condShaker); need("condensed", 20); }
    step("Thêm vị vào bình lắc", add);
    need("ice", 5);
    step("Lắc với đá", [A.iceShaker, A.shake(5)]);
    const end: BrewAct[] = [A.cup, A.pour];
    if (has("peach")) { end.push(A.peach(2)); need("peach", 2); }
    step("Rót ra ly, dập nắp", [...end, A.seal, A.serve]);
    return finish(d, steps, needs);
  } else {
    need("tea", 8);
    // có sữa thì rót trà ít lại cho khỏi tràn ly
    step("Pha trà", [A.cup, has("milk") || has("condensed") ? { ...A.teaCup, amt: 0.4 } : A.teaCup]);
    const add: BrewAct[] = [];
    if (has("kumquat")) { add.push(A.kumquat("cup", 2)); need("kumquat", 2); }
    if (has("sugar")) { add.push(A.sugarCup(1)); need("sugar", 10); }
    if (has("milk")) { add.push(A.milkCup(0.25)); need("milk", 60); }
    if (has("condensed")) { add.push(A.condensed); need("condensed", 30); }
    if (has("peach")) { add.push(A.peach(2)); need("peach", 2); }
    if (milkLike || has("kumquat")) add.push(A.stir(2));
    step("Thêm vị, khuấy đều", add);
  }
  // kiểu: đá / đá bào / nóng
  const end: BrewAct[] = [];
  if (d.style === "da") { end.push(A.iceCup); need("ice", 4); }
  if (d.style === "dabao") { end.push(A.crush, A.crushedCup); need("ice", 5); }
  if (d.style !== "nong") end.push(A.seal);
  end.push(A.serve);
  step(d.style === "nong" ? "Đưa khách" : d.style === "dabao" ? "Thêm đá bào, dập nắp" : "Thêm đá, dập nắp", end);
  return finish(d, steps, needs);
}

function finish(d: SpecialDef, steps: BrewStep[], needs: Record<string, number>): Recipe {
  const icon = d.base === "tra" ? "drink_rieng_tra" : d.adds.includes("condensed") || d.adds.includes("milk") ? "drink_rieng_sua" : "drink_rieng_cf";
  return { id: d.id, name: d.name, price: d.price, icon, needs, steps, custom: true };
}

/** Chấm vị: 1–5 sao kèm lời nhận xét (để người chơi biết vì sao). */
export function taste(d: Pick<SpecialDef, "base" | "adds" | "style">): { stars: number; notes: { t: string; bad: boolean }[] } {
  const has = (a: Add) => d.adds.includes(a);
  let s = 2.5;
  const notes: { t: string; bad: boolean }[] = [];
  const say = (n: number, t: string) => { s += n; notes.push({ t, bad: n < 0 }); };
  const sweet = has("condensed") || has("milk") || has("sugar");
  if (coffee(d.base)) {
    if (has("condensed")) say(1.5, "Cà phê với sữa đặc: đúng vị quen thuộc.");
    if (has("milk")) say(0.5, "Sữa tươi làm cà phê dịu hơn.");
    if (has("condensed") && has("milk")) say(0.5, "Vừa sữa đặc vừa sữa tươi: béo như bạc xỉu.");
    if (has("sugar") && !has("condensed")) say(0.5, "Chút đường cho cà phê dễ uống.");
    if (has("sugar") && has("condensed")) say(-0.5, "Sữa đặc lại thêm đường: ngọt gắt.");
    if (has("kumquat")) say(-1, "Cà phê với tắc hơi lạ miệng.");
    if (has("peach")) say(-1.5, "Đào lấn mất vị cà phê.");
    if (d.base === "cfnhe" && !has("condensed") && !has("milk")) say(-1, "Cà phê nhẹ mà không có sữa thì nhạt.");
    if (d.base === "cf" && !sweet) say(0.5, "Đen đậm cho người sành.");
    if (d.style === "dabao" && (has("condensed") || has("milk"))) say(0.5, "Đá bào mát lạnh hợp với cà phê sữa.");
  } else {
    const fruit = has("kumquat") || has("peach");
    if (has("kumquat")) say(1, "Trà tắc chua dịu, giải khát.");
    if (has("peach")) say(1, "Trà với đào thơm ngọt.");
    if (has("kumquat") && has("peach")) say(0.5, "Tắc với đào: chua ngọt hài hoà.");
    if (fruit && has("sugar")) say(0.5, "Đường cân lại vị chua.");
    if (fruit && !has("sugar") && !has("condensed")) say(-0.5, "Không đường nên hơi chua.");
    if (fruit && (has("milk") || has("condensed"))) say(-1.5, "Sữa gặp trái cây chua dễ vón.");
    if (!fruit && (has("milk") || has("condensed"))) say(1, "Trà sữa béo thơm.");
    if (!d.adds.length) say(-1, "Trà không, hơi đơn điệu.");
    if (d.style === "lac") say(0.5, "Lắc với đá cho bọt mịn, mát.");
    if (d.style === "nong" && fruit && !has("sugar")) say(-0.5, "Trà nóng chua mà không ngọt thì khó uống.");
  }
  if (d.adds.length >= 4) say(-1, "Nhiều thứ quá, lẫn vị.");
  return { stars: Math.max(1, Math.min(5, Math.round(s))), notes };
}

/** Tên gợi ý theo lựa chọn. */
export function suggestName(d: Pick<SpecialDef, "base" | "adds" | "style">): string {
  const has = (a: Add) => d.adds.includes(a);
  const head = d.base === "tra" ? (has("milk") || has("condensed") ? "Trà sữa" : "Trà") : has("condensed") || has("milk") ? "Cà phê sữa" : "Cà phê";
  const fruit = [has("kumquat") ? "tắc" : "", has("peach") ? "đào" : ""].filter(Boolean).join(" ");
  const tail = d.style === "dabao" ? "đá bào" : d.style === "nong" ? "nóng" : d.style === "lac" ? "lắc" : "";
  return [head, fruit, tail, "nhà làm"].filter(Boolean).join(" ").replace(/\s+/g, " ");
}

/** Làm sạch tên người chơi đặt: bỏ ký tự lạ, gọn khoảng trắng, tối đa 22 ký tự. */
export function cleanName(v: string, fallback: string): string {
  const t = v.replace(/[<>{}[\]\\`"]/g, "").replace(/\s+/g, " ").trim().slice(0, SPECIAL.nameMax).trim();
  return t || fallback;
}

/** Giá "phải chăng" theo vốn và độ ngon. */
export function fairPrice(cost: number, stars: number): number {
  return Math.max(SPECIAL.priceMin, Math.min(SPECIAL.priceMax, Math.round((cost * 1.3 + 6000 + 2000 * (stars - 3)) / 1000) * 1000));
}

export class Specials {
  constructor(private state: GameState) {}
  private cache = new Map<string, { key: string; r: Recipe }>();

  /** Test / trợ năng: ghép công thức, chấm vị, làm sạch tên mà không cần lưu. */
  readonly build = buildRecipe;
  readonly taste = taste;
  readonly clean = cleanName;

  get list(): SpecialDef[] { return this.state.value.specials ?? []; }
  get(id: string): SpecialDef | undefined { return this.list.find((d) => d.id === id); }
  /** Công thức của một món riêng (giữ nguyên đối tượng khi chưa đổi). */
  recipe(id: string): Recipe | undefined {
    const d = this.get(id);
    if (!d) return undefined;
    const key = JSON.stringify([d.name, d.price, d.base, d.adds, d.style]);
    const c = this.cache.get(id);
    if (c && c.key === key) return c.r;
    const r = buildRecipe(d);
    this.cache.set(id, { key, r });
    return r;
  }
  /** Các món riêng đang ghi trên bảng phấn. */
  get onMenu(): Recipe[] { return this.list.filter((d) => d.onMenu).map((d) => this.recipe(d.id)!); }
  stars(id: string): number { const d = this.get(id); return d ? taste(d).stars : 3; }
  cost(id: string): number { const r = this.recipe(id); return r ? costOf(r) : 0; }
  fair(id: string): number { return fairPrice(this.cost(id), this.stars(id)); }
  /** Khách thích gọi món riêng cỡ nào (nhân với trọng số chọn món). */
  demand(id: string): number {
    const d = this.get(id);
    if (!d) return 0;
    const st = [0, 0.3, 0.6, 1, 1.5, 2][this.stars(id)];
    const over = d.price - this.fair(id);
    return st * Math.max(0.25, Math.min(1.4, 1 - over / 15_000));
  }
  /** Khách uống xong vui hay không: món lạ miệng (≤ 2 sao) hoặc đắt hơn giá phải chăng 8.000đ trở lên thì bớt vui. */
  moodDown(id: string): boolean { const d = this.get(id); return !!d && (this.stars(id) <= 2 || d.price - this.fair(id) >= 8000); }

  get blocked(): string | null {
    if (currentLevel(this.state.value) < SPECIAL.needRep) return `Cần uy tín Lv.${SPECIAL.needRep} — ${levelInfo(SPECIAL.needRep).name}`;
    return null;
  }
  /** Lưu món mới hoặc sửa món cũ (sửa thì phải pha thử lại). Trả về id, hoặc lý do không lưu được. */
  save(d: Omit<SpecialDef, "id" | "tried" | "onMenu" | "sold">, id?: string): { id: string } | { why: string } {
    const why = this.blocked;
    if (why) return { why };
    if (!styleOk(d.base, d.style)) return { why: "Cà phê không lắc trong bình lắc." };
    const name = cleanName(d.name, suggestName(d));
    const price = Math.max(SPECIAL.priceMin, Math.min(SPECIAL.priceMax, Math.round(d.price / 1000) * 1000));
    const adds = ADD_ORDER.filter((a) => d.adds.includes(a));
    if (id && this.get(id)) {
      this.state.update((s) => { const x = s.specials!.find((y) => y.id === id)!; Object.assign(x, { name, price, base: d.base, adds, style: d.style, tried: false, onMenu: false }); });
      return { id };
    }
    if (this.list.length >= SPECIAL.slots) return { why: `Tối đa ${SPECIAL.slots} món riêng. Bỏ bớt một món trước đã.` };
    const nid = ["rieng1", "rieng2", "rieng3"].find((x) => !this.get(x))!;
    this.state.update((s) => { (s.specials ??= []).push({ id: nid, name, price, base: d.base, adds, style: d.style }); });
    return { id: nid };
  }
  markTried(id: string): void { this.state.update((s) => { const x = s.specials?.find((y) => y.id === id); if (x) x.tried = true; }); }
  setMenu(id: string, on: boolean): string | null {
    const d = this.get(id);
    if (!d) return "Không có món này.";
    if (on && !d.tried) return "Pha thử một ly trước khi ghi lên bảng phấn.";
    this.state.update((s) => { const x = s.specials!.find((y) => y.id === id)!; x.onMenu = on; });
    return null;
  }
  remove(id: string): void { this.state.update((s) => { s.specials = (s.specials ?? []).filter((d) => d.id !== id); }); this.cache.delete(id); }
  sold(id: string): void { this.state.update((s) => { const x = s.specials?.find((y) => y.id === id); if (x) x.sold = (x.sold ?? 0) + 1; }); }
}
