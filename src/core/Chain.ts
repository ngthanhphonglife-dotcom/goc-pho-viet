import type { GameState } from "./GameState";
import { RECIPES } from "../data/items";
import { currentLevel, levelInfo } from "./Reputation";

/**
 * Phase 108 — Chuỗi quán (uy tín Lv.6 tới Lv.10).
 * Từ quán đầu tiên ở phố Hiên Nhà, bạn mở thêm tối đa 4 quán ở nơi khác. Bạn không đứng quầy ở đó mà làm chủ:
 * chọn quản lý, chọn món chủ lực theo ý khách từng tuần, ghé thăm giữ nề nếp, nâng quán, quyết định khi có chuyện.
 * Tiền lời cộng vào ví lúc hết ngày (cùng sổ bán hàng).
 */
export type SiteId = "truong" | "benxe" | "chodem" | "trungtam";
export interface SiteDef { id: SiteId; name: string; needRep: number; price: number; rent: number; /** số ly một ngày thường ở mức 1 */ base: number; note: string; /** món khách ở đây thích, mỗi tuần một món */ likes: string[]; weekend: number; rain: number }
export const SITES: SiteDef[] = [
  { id: "truong", name: "Quán cổng trường", needRep: 6, price: 6_000_000, rent: 80_000, base: 30, note: "Học sinh, thầy cô. Cuối tuần vắng.", likes: ["tratac", "tradao", "bacxiu"], weekend: 0.6, rain: 0.9 },
  { id: "benxe", name: "Quán bến xe", needRep: 7, price: 12_000_000, rent: 120_000, base: 40, note: "Tài xế, khách đi xa. Ngày nào cũng đều.", likes: ["den", "sua", "banhmi"], weekend: 1.1, rain: 1 },
  { id: "chodem", name: "Quán chợ đêm", needRep: 8, price: 20_000_000, rent: 170_000, base: 52, note: "Cuối tuần rất đông. Trời mưa thì vắng.", likes: ["tradao", "tratac", "banhmi"], weekend: 1.5, rain: 0.55 },
  { id: "trungtam", name: "Quán trung tâm", needRep: 9, price: 32_000_000, rent: 240_000, base: 70, note: "Dân văn phòng. Cuối tuần vắng hơn chút.", likes: ["bacxiu", "sua", "den"], weekend: 0.85, rain: 0.95 },
];
export const site = (id: SiteId): SiteDef => SITES.find((s) => s.id === id)!;

export interface ManagerDef { id: string; name: string; face: string; note: string; wage: number; sell?: number; save?: number; care?: number; luck?: number }
export const MANAGERS: ManagerDef[] = [
  { id: "binh", name: "Anh Bình", face: "k2", note: "Lanh tay: bán thêm 15% số ly", wage: 170_000, sell: 1.15 },
  { id: "tram", name: "Chị Trâm", face: "k7", note: "Kỹ tính: nề nếp giảm chậm một nửa", wage: 160_000, care: 0.5 },
  { id: "diep", name: "Chị Diệp", face: "k9", note: "Khéo tính: nguyên liệu rẻ hơn 15%", wage: 160_000, save: 0.85 },
  { id: "bao", name: "Bảo", face: "k12", note: "Lương thấp nhất, còn đang học việc", wage: 110_000 },
];
export const manager = (id?: string | null): ManagerDef | undefined => MANAGERS.find((m) => m.id === id);

export const CHAIN = {
  levels: 3,
  /** số ly theo mức quán */
  size: [1, 1.25, 1.5],
  /** giá nâng lên mức 2, mức 3 so với giá mở quán; cấp uy tín cần */
  up: [0.6, 1], upRep: [7, 8],
  /** món chủ lực trúng ý khách tuần này */
  taste: 1.3,
  /** tiền thu trung bình mỗi ly và phần nguyên liệu */
  cup: 24_000, cost: 0.4,
  /** nề nếp mất mỗi ngày; ghé thăm thì đầy lại, tốn từng này phút */
  decay: 9, visit: 45,
  /** nề nếp từ mức này trở lên thì mỗi quán góp 1 uy tín mỗi ngày */
  repFrom: 50,
  /** Lv.10: cả chuỗi đông hơn */
  legend: 1.15,
  /** khả năng có chuyện mỗi ngày */
  event: 0.4,
};

export interface ChainChoice { text: string; money?: number; mul?: number; rep?: number; done: string }
export interface ChainEventDef { id: string; text: string; a: ChainChoice; b: ChainChoice }
/** Chuyện trong ngày ở một quán. Không chọn thì quản lý tự làm theo cách thứ hai. */
export const CHAIN_EVENTS: ChainEventDef[] = [
  { id: "may", text: "Máy pha bị rò nước.", a: { text: "Gọi thợ sửa ngay", money: -250_000, done: "Thợ tới liền, quán bán bình thường." }, b: { text: "Pha phin đỡ hôm nay", mul: 0.65, done: "Pha phin nên chậm, bán ít hơn 35%." } },
  { id: "nghi", text: "Một bạn phục vụ xin nghỉ đột xuất.", a: { text: "Thuê người làm thay", money: -120_000, done: "Có người thay, quán chạy đều." }, b: { text: "Đóng cửa sớm", mul: 0.75, done: "Đóng cửa sớm, bán ít hơn 25%." } },
  { id: "doan", text: "Có đoàn khách đặt trước cho cả buổi họp mặt.", a: { text: "Nhận, chuẩn bị thêm", money: -150_000, mul: 1.5, done: "Quán đông vui, bán thêm 50%." }, b: { text: "Từ chối khéo", done: "Quán bán như ngày thường." } },
  { id: "nhat", text: "Khách chê ly cà phê hôm nay nhạt.", a: { text: "Xin lỗi, pha lại", money: -50_000, rep: 1, done: "Khách vui lại. +1 uy tín." }, b: { text: "Giải thích cho qua", rep: -1, done: "Khách về không vui. −1 uy tín." } },
  { id: "giam", text: "Quán bên cạnh đang giảm giá.", a: { text: "Tặng kèm miếng đào", money: -150_000, mul: 1.1, done: "Khách ở lại, còn đông hơn chút." }, b: { text: "Giữ giá như cũ", mul: 0.8, done: "Khách qua đó thử, bán ít hơn 20%." } },
  { id: "dien", text: "Khu đó báo cúp điện buổi chiều.", a: { text: "Thuê máy phát", money: -200_000, done: "Đèn sáng, đá không tan." }, b: { text: "Bán tới lúc cúp điện", mul: 0.65, done: "Nghỉ nửa buổi, bán ít hơn 35%." } },
  { id: "bao", text: "Một bạn làm báo muốn viết về quán.", a: { text: "Mời nước, trò chuyện", money: -80_000, rep: 2, done: "Bài báo dễ thương lắm. +2 uy tín." }, b: { text: "Hẹn dịp khác", done: "Bạn ấy hẹn quay lại sau." } },
];
export const chainEvent = (id: string) => CHAIN_EVENTS.find((e) => e.id === id);

export interface SiteState { level: number; mgr?: string; dish: string; order: number; visited?: number; opened: number }
export interface ChainState { sites: Partial<Record<SiteId, SiteState>>; event?: { day: number; site: SiteId; id: string; pick?: "a" | "b" }; cups?: number }
/** Kết quả một ngày của chuỗi. */
export interface ChainDay { cups: number; revenue: number; cost: number; net: number; rep: number; per: Partial<Record<SiteId, { cups: number; net: number }>> }

/** Số ngẫu nhiên cố định theo ngày (mở lại game không đổi kết quả). */
const roll = (day: number, salt: number): number => { let t = (day * 7919 + salt * 104729) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export class Chain {
  /** Quán có mặt bằng ở phố đã khai trương (Boot). */
  cafeOpen: () => boolean = () => false;
  raining: () => boolean = () => false;
  constructor(private state: GameState) {}

  get d(): ChainState { return this.state.value.chain ?? { sites: {} }; }
  get level(): number { return currentLevel(this.state.value); }
  at(id: SiteId): SiteState | undefined { return this.d.sites[id]; }
  get owned(): SiteId[] { return SITES.map((s) => s.id).filter((id) => this.at(id)); }
  get open(): SiteId[] { return this.owned.filter((id) => this.at(id)!.mgr); }
  get topLevel(): number { return Math.max(0, ...this.owned.map((id) => this.at(id)!.level)); }
  /** Quản lý này đang ở quán nào. */
  where(mgr: string): SiteId | undefined { return this.owned.find((id) => this.at(id)!.mgr === mgr); }
  private write(fn: (c: ChainState) => void): void { this.state.update((s) => { fn((s.chain ??= { sites: {} })); }); }

  /** Món khách ở quán này thích trong tuần. */
  liking(id: SiteId, day = this.state.value.day): string { const l = site(id).likes; return l[(Math.floor((day - 1) / 7) + SITES.findIndex((s) => s.id === id)) % l.length]; }

  openBlocked(id: SiteId): string | null {
    const d = site(id);
    if (this.at(id)) return "Đã mở";
    if (this.level < d.needRep) return `Cần uy tín Lv.${d.needRep} — ${levelInfo(d.needRep).name}`;
    if (!this.cafeOpen()) return "Cần khai trương quán ở phố Hiên Nhà trước";
    if (this.state.value.money < d.price) return "Chưa đủ tiền";
    return null;
  }
  openSite(id: SiteId): string | null {
    const why = this.openBlocked(id); if (why) return why;
    const free = MANAGERS.find((m) => m.id === "bao" && !this.where(m.id)) ?? MANAGERS.find((m) => !this.where(m.id));
    this.write((c) => { c.sites[id] = { level: 1, dish: "sua", order: 100, opened: this.state.value.day, ...(free ? { mgr: free.id } : {}) }; });
    this.state.update((s) => { s.money -= site(id).price; });
    return null;
  }
  upCost(id: SiteId): number { const l = this.at(id)?.level ?? 1; return Math.round(site(id).price * (CHAIN.up[l - 1] ?? 0)); }
  upBlocked(id: SiteId): string | null {
    const s = this.at(id); if (!s) return "Chưa mở";
    if (s.level >= CHAIN.levels) return "Đã nâng hết";
    const need = CHAIN.upRep[s.level - 1];
    if (this.level < need) return `Cần uy tín Lv.${need} — ${levelInfo(need).name}`;
    return this.state.value.money < this.upCost(id) ? "Chưa đủ tiền" : null;
  }
  upgrade(id: SiteId): string | null {
    const why = this.upBlocked(id); if (why) return why;
    const cost = this.upCost(id);
    this.write((c) => { c.sites[id]!.level++; });
    this.state.update((s) => { s.money -= cost; });
    return null;
  }
  /** Giao quán cho quản lý này; người đó đang ở quán khác thì hai quán đổi quản lý cho nhau. */
  setManager(id: SiteId, mgr: string): void {
    if (!this.at(id) || !manager(mgr)) return;
    const from = this.where(mgr); if (from === id) return;
    this.write((c) => { const old = c.sites[id]!.mgr; c.sites[id]!.mgr = mgr; if (from) { if (old) c.sites[from]!.mgr = old; else delete c.sites[from]!.mgr; } });
  }
  setDish(id: SiteId, dish: string): void { if (this.at(id) && this.dishes(id).includes(dish)) this.write((c) => { c.sites[id]!.dish = dish; }); }
  dishes(id: SiteId): string[] { return ["den", "sua", "tratac", "bacxiu", "tradao", "banhmi"].filter((r) => site(id).likes.includes(r) || r === "sua"); }

  visitBlocked(id: SiteId): string | null {
    const s = this.at(id), m = this.state.value.minuteOfDay;
    if (!s) return "Chưa mở";
    if (s.visited === this.state.value.day) return "Hôm nay đã ghé";
    return m < 6 * 60 || m > 21 * 60 ? "Quán mở 6:00–21:00" : null;
  }
  visit(id: SiteId): string | null {
    const why = this.visitBlocked(id); if (why) return why;
    this.write((c) => { const s = c.sites[id]!; s.visited = this.state.value.day; s.order = 100; });
    return null;
  }

  // ---- chuyện trong ngày
  get event(): { def: ChainEventDef; site: SiteId; pick?: "a" | "b" } | null {
    const e = this.d.event, def = e && chainEvent(e.id);
    return e && def && e.day === this.state.value.day && this.at(e.site) ? { def, site: e.site, pick: e.pick } : null;
  }
  /** Sáng sớm: hôm nay quán nào có chuyện không. */
  onNewDay(day: number): string | null {
    const open = this.open;
    if (!open.length || roll(day, 1) >= CHAIN.event) return null;
    const id = open[Math.floor(roll(day, 2) * open.length)], def = CHAIN_EVENTS[Math.floor(roll(day, 3) * CHAIN_EVENTS.length)];
    this.write((c) => { c.event = { day, site: id, id: def.id }; });
    return `${site(id).name}: ${def.text} Mở Chuỗi quán để quyết định`;
  }
  answer(pick: "a" | "b"): ChainChoice | string {
    const e = this.event; if (!e || e.pick) return "Chuyện này xong rồi.";
    const c = e.def[pick];
    if (c.money && this.state.value.money < -c.money) return "Chưa đủ tiền.";
    this.write((x) => { x.event!.pick = pick; });
    this.state.update((s) => { s.money += c.money ?? 0; s.reputation = Math.max(0, s.reputation + (c.rep ?? 0)); });
    return c;
  }

  // ---- tính tiền
  /** Ước tính hoặc chốt một ngày của một quán. */
  dayOf(id: SiteId, day = this.state.value.day): { cups: number; revenue: number; cost: number; net: number } {
    const s = this.at(id), d = site(id), m = manager(s?.mgr);
    if (!s || !m) return { cups: 0, revenue: 0, cost: 0, net: 0 };
    const wd = (day - 1) % 7, e = this.event;
    let n = d.base * CHAIN.size[s.level - 1] * (wd >= 5 ? d.weekend : 1) * (this.raining() ? d.rain : 1) * (s.dish === this.liking(id, day) ? CHAIN.taste : 1) * (0.7 + 0.3 * s.order / 100) * (m.sell ?? 1) * (this.level >= 10 ? CHAIN.legend : 1);
    if (e?.site === id) n *= e.def[e.pick ?? "b"].mul ?? 1;
    const cups = Math.round(n), revenue = cups * CHAIN.cup, cost = Math.round((revenue * CHAIN.cost * (m.save ?? 1)) / 1000) * 1000 + m.wage + d.rent;
    return { cups, revenue, cost, net: revenue - cost };
  }
  /** Sổ của cả chuỗi hôm nay (chưa cộng vào ví). */
  settle(): ChainDay | undefined {
    if (!this.open.length) return undefined;
    const out: ChainDay = { cups: 0, revenue: 0, cost: 0, net: 0, rep: 0, per: {} };
    for (const id of this.open) { const r = this.dayOf(id); out.cups += r.cups; out.revenue += r.revenue; out.cost += r.cost; out.net += r.net; out.per[id] = { cups: r.cups, net: r.net }; if (this.at(id)!.order >= CHAIN.repFrom) out.rep++; }
    const e = this.event; if (e && !e.pick) out.rep += e.def.b.rep ?? 0;   // không chọn: quản lý tự làm theo cách thứ hai
    return out;
  }
  /** Sang ngày mới: nề nếp giảm dần, cộng số ly của chuỗi. */
  closeDay(r: ChainDay): void {
    this.write((c) => { c.cups = (c.cups ?? 0) + r.cups; for (const id of Object.keys(c.sites) as SiteId[]) { const s = c.sites[id]!; s.order = Math.max(0, s.order - CHAIN.decay * (manager(s.mgr)?.care ?? 1)); } });
  }
}
export const dishName = (id: string): string => RECIPES.find((r) => r.id === id)?.name ?? id;
