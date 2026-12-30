import { Container, Graphics, Sprite, Text, type Texture } from "pixi.js";
import { Character, WALK_LOOK, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { NavGrid, Pt } from "./Nav";
import { AROUND } from "./stall";

/**
 * Khách hàng (Phase 8): đi tới xếp hàng trước xe cà phê, gọi món, chờ có giới hạn, nhận ly rồi rời đi.
 * Lớp này chỉ lo phần "trên phố"; tiền/uy tín do Boot xử lý qua serve()/onLost.
 */
import { TYPES, type CustomerType } from "./customerTypes";
export { TYPES, type CustomerType };
export const QUEUE_MAX = 6;
const CX = 1080;
/** Chỗ đứng: 0 = trước quầy (đang gọi món), 1–5 = hàng chờ phía trước bảng menu. */
// 0.35: hàng chờ giãn ra và so le trước / sau để không đứng chồng lên nhau, bong bóng món không đè nhau
// 0.101.7: người vẽ lại to hơn bộ xương cũ nên giãn hàng chờ (cách nhau ~125 thay vì ~100) cho khỏi chồng thành cụm
const SLOTS: Pt[] = [{ x: CX + 802, y: 1744 }, { x: CX + 932, y: 1722 }, { x: CX + 1062, y: 1772 }, { x: CX + 1192, y: 1722 }, { x: CX + 1322, y: 1772 }, { x: CX + 1452, y: 1722 }];   // 0.101.52: dời khỏi bàn ghế khách; cách nhau ≥130 ngang để chạm đúng người

export interface Customer {
  uid: number;
  type: CustomerType;
  look: string;
  recipe: string;
  c: Character;
  /** Phase 51: "toSeat" = đi tới ghế; "seated" = đang ngồi lại quán. */
  state: "arriving" | "waiting" | "leaving" | "toSeat" | "seated";
  slot: number;
  path: Pt[];
  patience: number;
  max: number;
  mood: "happy" | "ok" | "meh" | "angry" | null;
  bubble: Container;
  moodT: number;
  /** 0.35: cư dân có tên tự ghé quầy (id của họ) — rời quầy thì trả lại cho phố */
  who?: string;
  /** Phase 45: khách quen (id trong REGULARS) */
  reg?: string;
  /** Phase 45: khách quen chỉ nói "Như mọi khi nha!" — món ẩn cho tới khi người bán nhớ ra */
  usual?: boolean;
  /** đã chọn món "như mọi khi" (đúng hay sai thì món cũng hiện ra) */
  guessed?: boolean;
  /** chọn đúng món ruột */
  right?: boolean;
  /** Phase 51: ghế đang ngồi, thời gian còn ngồi, món gọi thêm (đang chờ mang ra bàn) */
  seat?: number; sitT?: number; more?: string | null; asked?: boolean;
  /** Phase 56: khách vãng lai sang quán đối diện (băng qua đường, đứng mua bên đó rồi đi) */
  rival?: boolean; rivalT?: number;
  /** 0.101.100: khách trong nhóm tiệc sinh nhật đặt trước (đi thẳng tới bàn, gọi món ngay, chờ lâu hơn). */
  party?: boolean;
  /** 0.101.10: việc làm lúc đứng chờ (mỗi loại khách một kiểu) — đếm ngược tới việc kế, việc đang làm, câu đang nói */
  idleT?: number; act?: { kind: "look" | "talk" | "wave" | "watch" | "phone"; t: number }; line?: string; lineT?: number;
}
/** 0.101.10: lúc xếp hàng, mỗi loại khách có thói quen riêng và câu nói riêng (không đứng trơ như tượng). */
export const WAIT_HABITS: Record<CustomerType, { acts: ("look" | "talk" | "wave" | "watch" | "phone")[]; every: [number, number]; lines: string[]; chat: string[] }> = {
  office: { acts: ["watch", "watch", "look", "talk"], every: [2.5, 5], lines: ["Sắp trễ họp rồi…", "Một ly thôi, nhanh giùm nha.", "Sáng nay deadline dồn tới.", "Thơm ghê, chắc ngon."], chat: ["Anh cũng ghé đây hả?", "Ly đen đá thôi, quen rồi."] },
  student: { acts: ["talk", "talk", "wave", "look"], every: [2, 4], lines: ["Mày làm bài chưa?", "Trà tắc hôm nay đông ghê!", "Tí nữa trống đánh rồi nè.", "Cho tao xin ngụm nha."], chat: ["Chiều nay có kiểm tra á.", "Nhà mày ở đâu vậy?"] },
  shipper: { acts: ["phone", "phone", "watch", "look"], every: [2, 4], lines: ["Đơn này gấp quá trời…", "Chị ơi, cho em ly nhanh nha.", "Khách nhắn hối rồi nè.", "Kẹt xe muốn xỉu."], chat: ["Ông chạy khu nào vậy?", "Hôm nay mưa là đơn nhiều."] },
  casual: { acts: ["look", "look", "wave", "talk"], every: [3, 6], lines: ["Quán xinh ghê.", "Nghe mùi cà phê là mê liền.", "Hôm nay trời đẹp nhỉ.", "Để coi nay uống gì nè."], chat: ["Quán mới mở hả bạn?", "Nghe nói ở đây ngon lắm."] },
};
/** Phase 51: một chỗ ngồi — ghế (chỗ khách ngồi, hướng mặt) và mặt bàn (chỗ để ly bẩn). */
/** Khách đứng uống cạnh ghế: lùi ra phía ngoài ghế (xa bàn) bấy nhiêu đơn vị. */
export const SEAT_STAND = 46;
/** Hạ người ngồi xuống mặt ghế đẩu (đơn vị nhân vật). */
const SEAT_SINK = 30;
export interface Seat { x: number; y: number; dir: 1 | -1; tx: number; ty: number; /** lớp vẽ của ghế (khách ngồi vẽ trước ghế) */ z?: number }
export const SEAT_RULES = { sit: [20, 34] as [number, number], askAt: 12, more: 0.4, wait: 28, party: 2.2, partyStay: 14 };
/** Phase 45: khách quen sắp ghé (Boot chọn). */
export interface RegularVisit { id: string; look: string; type: CustomerType; recipe: string; usual: boolean }

export class Customers {
  readonly list: Customer[] = [];
  /** Hàng chờ theo thứ tự (phần tử 0 = đầu hàng). */
  readonly queue: Customer[] = [];
  autoSpawn = true;
  tr: (s: string) => string = (s) => s;
  /** Hỗ trợ mù màu (Phase 23): thanh kiên nhẫn dùng xanh dương → cam → nâu sẫm thay cho xanh lá → vàng → đỏ. */
  colorblind = false;
  /** Quầy đang lệch bao nhiêu so với chỗ gốc ở phố Hiên Nhà (Phase 19). */
  dx = 0;
  /** Trời đang mưa → khách che ô (Phase 14). */
  raining = false;
  /** Số khách mỗi phút (Boot cung cấp theo giờ/thời tiết/uy tín). */
  rate: () => number = () => 0;
  /** Chọn món cho loại khách (Boot cung cấp theo thực đơn đang mở + thời tiết). */
  pick: (type: CustomerType) => string = () => "sua";
  /** Các loại khách đang ghé quán (Boot cung cấp theo cấp uy tín). */
  types: () => CustomerType[] = () => ["office", "student", "shipper", "casual"];
  /** Hệ số kiên nhẫn (bàn ghế — Phase 12). */
  patienceMul: () => number = () => 1;
  /** Phase 41: người phụ giữ khách (Ngân) làm khách đang chờ bớt sốt ruột. */
  drainMul: () => number = () => 1;
  onLost: (c: Customer) => void = () => {};
  /** Phase 46: tên hình ly của một món (món riêng không có hình riêng). */
  iconOf: (recipe: string) => string = () => "";
  /** Phase 51: các chỗ ngồi đang có (Boot tính theo bàn ghế đã nâng cấp, quán có mặt bằng). */
  seats: () => Seat[] = () => [];
  /** Phase 51: khả năng khách ngồi lại sau khi nhận ly (0 = không ai ngồi). */
  sitChance: () => number = () => 0;
  /** Phase 51: ghế bẩn (khách vừa đi, còn ly) — phải dọn mới có người ngồi. */
  readonly dirty = new Set<number>();
  onSit: (c: Customer) => void = () => {};
  /** 0.101.100: khách ngồi bàn gọi thêm món gì (Boot thêm bánh ngọt, bánh mì chảo), và khả năng gọi thêm. */
  pickMore: (type: CustomerType) => string = (t) => this.pick(t);
  moreChance: () => number = () => SEAT_RULES.more;
  /** 0.101.100: khách ngồi bàn chờ lâu quá nên đứng dậy (để biết tiệc hỏng). */
  onGiveUp: (c: Customer) => void = () => {};
  private taken = new Map<number, number>();
  private dirtyG: Graphics | null = null;
  private dirtyKey = "";
  /** Phase 45: lần ra khách này có phải khách quen không (Boot quyết định). */
  pickRegular: () => RegularVisit | null = () => null;
  /** 0.35: khách rời quầy kèm tâm trạng (để cư dân nhớ quán phục vụ ra sao) */
  onMood: (c: Customer) => void = () => {};
  /** 0.35: cư dân có tên đã rời quầy xong — Minds cho họ đi tiếp trên phố */
  onRelease: (c: Customer) => void = () => {};
  onChange: () => void = () => {};
  /** Phase 56: khách vãng lai này có sang quán đối diện không (Boot quyết định). */
  toRival: () => boolean = () => false;
  /** Phase 56: lối băng qua đường (đầu vỉa hè bên này, đầu bên kia) và chỗ đứng mua ở quán đối diện. */
  rivalWay: () => { top: Pt; bottom: Pt; spot: Pt } | null = () => null;
  onRival: (c: Customer) => void = () => {};
  /** Phase 56: đèn cho người đi bộ đang xanh (băng qua đường đúng luật). */
  canCross: () => boolean = () => true;
  /** Phase 56: khách tới quầy bên kia (để anh Khang pha). */
  onRivalBuy: (c: Customer) => void = () => {};
  private uid = 0;
  private timer = 4;
  private tex: Map<string, CharTextures> | null = null;
  private items = new Map<string, Texture>();
  private rs = 1;

  constructor(private chars: CharInfo[], private rig: Rig, private layer: Container, private nav: NavGrid, public worldW: number) {}

  setTextures(tex: Map<string, CharTextures>, items: Map<string, Texture>, rs: number): void {
    this.tex = tex;
    this.items = items;
    this.rs = rs;
    for (const cu of this.list) { cu.c.setTextures(tex.get(cu.look)!); this.drawBubble(cu); }
  }

  /** Số khách đang đứng chờ (đã tới chỗ). */
  get waiting(): number { return this.queue.filter((c) => c.state === "waiting").length; }
  get front(): Customer | null { const f = this.queue[0]; return f && f.state === "waiting" && f.slot === 0 ? f : null; }

  /** 0.109.0: khách này đang đứng chờ ở quầy (không cần đứng đầu hàng) thì giao ly được. */
  waitingBy(uid: number): Customer | null { return this.queue.find((c) => c.uid === uid && c.state === "waiting") ?? null; }

  /** Thêm một khách (test có thể chỉ định loại/món/hướng). Trả về null nếu hàng đã đủ 6. */
  spawn(type?: CustomerType, recipe?: string, fromLeft = Math.random() < 0.5, opts: { look?: string; x?: number; y?: number; who?: string; reg?: string; usual?: boolean } = {}): Customer | null {
    if (this.queue.length >= QUEUE_MAX || !this.tex) return null;
    const pool = this.types();
    const t = type ?? pool[Math.floor(Math.random() * pool.length)];
    const def = TYPES[t];
    const look = opts.look && this.chars.some((c) => c.id === opts.look) ? opts.look : this.freshLook(def.looks);
    const info = this.chars.find((c) => c.id === look)!;
    const c = new Character(info, this.rig);
    c.label = "customer";
    c.wx = opts.x ?? (fromLeft ? -140 : this.worldW + 140);
    c.wy = opts.y ?? 1736;
    // 0.37.1: hai khách cùng xuất hiện ở mép phố thì xếp cách nhau, không chồng lên nhau rồi đi song song
    if (opts.x === undefined) for (let k = 0; k < 8 && this.list.some((o) => Math.abs(o.c.wx - c.wx) < 40 && Math.abs(o.c.wy - c.wy) < 20); k++) c.wx += fromLeft ? -60 : 60;
    if (opts.x === undefined) for (let k = 0; k < 8 && this.occupied(c.wx, c.wy); k++) c.wx += fromLeft ? -50 : 50;
    c.setTextures(this.tex.get(look)!);
    c.play("walk");
    this.layer.addChild(c);
    const bubble = new Container();
    bubble.zIndex = 9000;
    bubble.visible = false;
    this.layer.addChild(bubble);
    const cu: Customer = { uid: ++this.uid, type: t, look, recipe: recipe ?? this.pick(t), c, state: "arriving", slot: -1, path: [], patience: def.patience * this.patienceMul(), max: def.patience * this.patienceMul(), mood: null, bubble, moodT: 0 };
    if (opts.who) cu.who = opts.who;
    if (opts.reg) { cu.reg = opts.reg; if (opts.usual) cu.usual = true; }
    this.list.push(cu);
    this.queue.push(cu);
    this.drawBubble(cu);
    this.onChange();
    return cu;
  }

  /** 0.101.91: không lấy hình trùng với người đang có mặt trên phố (cùng bảng ảnh đi bộ cũng tính là trùng); hết hình khác thì đành dùng lại. */
  private freshLook(looks: string[]): string {
    const same = (a: string, b: string) => a === b || (WALK_LOOK[a] !== undefined && WALK_LOOK[a] === WALK_LOOK[b]);
    const seen: string[] = [];
    for (const ch of this.layer.children) if (ch instanceof Character && ch.visible) seen.push(ch.info.id);
    const fresh = looks.filter((l) => !seen.some((o) => same(o, l))), from = fresh.length ? fresh : looks;
    return from[Math.floor(Math.random() * from.length)];
  }

  /** 0.101.100: số ghế trống và sạch. */
  get freeSeats(): number[] { const out: number[] = []; this.seats().forEach((_, i) => { if (!this.taken.has(i) && !this.dirty.has(i)) out.push(i); }); return out; }
  /** 0.101.100: nhóm tiệc sinh nhật tới: mỗi người đi thẳng ra một ghế, ngồi xuống là gọi món. Thiếu ghế thì trả về null (chưa vào). */
  spawnParty(n: number): Customer[] | null {
    const seats = this.freeSeats;
    if (seats.length < n || !this.tex) return null;
    const left = Math.random() < 0.5, kinds: CustomerType[] = ["student", "casual", "office", "student"], out: Customer[] = [];
    for (let i = 0; i < n; i++) {
      const type = kinds[i % kinds.length], look = this.freshLook(TYPES[type].looks);
      const c = new Character(this.chars.find((x) => x.id === look)!, this.rig);
      c.label = "customer";
      c.wx = left ? -140 - i * 70 : this.worldW + 140 + i * 70; c.wy = 1736 - (i % 2) * 26;
      c.setTextures(this.tex.get(look)!);
      c.play("walk");
      this.layer.addChild(c);
      const bubble = new Container();
      bubble.zIndex = 9000; bubble.visible = false;
      this.layer.addChild(bubble);
      const cu: Customer = { uid: ++this.uid, type, look, recipe: "", c, state: "toSeat", slot: -1, path: [], patience: 1, max: 1, mood: null, bubble, moodT: 0, seat: seats[i], asked: true, more: null, party: true };
      this.list.push(cu);
      this.taken.set(seats[i], cu.uid);
      const sp = this.seats()[seats[i]];
      this.go(cu, { x: sp.x, y: sp.y });
      this.onSit(cu);
      out.push(cu);
    }
    this.onChange();
    return out;
  }
  get party(): Customer[] { return this.list.filter((c) => c.party && (c.state === "seated" || c.state === "toSeat")); }
  /** Tiệc xong: cả nhóm ngồi thêm một lúc rồi cùng về. */
  endParty(): void { for (const c of this.party) if (!c.more) c.sitT = SEAT_RULES.partyStay; }

  /** Phase 45: cho một khách quen vào hàng. */
  spawnRegular(v: RegularVisit, fromLeft = Math.random() < 0.5): Customer | null {
    return this.spawn(v.type, v.recipe, fromLeft, { look: v.look, reg: v.id, usual: v.usual });
  }

  /** Phase 56: một khách vãng lai đi ngang rồi băng qua đường sang quán đối diện (không vào hàng của mình). */
  spawnRival(fromLeft = Math.random() < 0.5): Customer | null {
    const way = this.rivalWay();
    if (!way || !this.tex) return null;
    const pool = this.types();
    const t = pool[Math.floor(Math.random() * pool.length)];
    const def = TYPES[t];
    const look = def.looks[Math.floor(Math.random() * def.looks.length)];
    const info = this.chars.find((c) => c.id === look)!;
    const c = new Character(info, this.rig);
    c.label = "customer";
    c.wx = fromLeft ? -140 : this.worldW + 140;
    c.wy = 1736;
    c.setTextures(this.tex.get(look)!);
    c.play("walk");
    this.layer.addChild(c);
    const bubble = new Container();
    bubble.zIndex = 9000;
    bubble.visible = false;
    this.layer.addChild(bubble);
    const cu: Customer = { uid: ++this.uid, type: t, look, recipe: "", c, state: "leaving", slot: -1, path: [], patience: 0, max: 1, mood: null, bubble, moodT: 0, rival: true };
    this.list.push(cu);
    this.go(cu, way.top);
    const jx = Math.random() * 40;
    cu.path.push({ x: way.bottom.x + jx, y: way.bottom.y }, { x: way.spot.x + jx, y: way.spot.y + Math.random() * 30 });
    this.onRival(cu);
    return cu;
  }

  /** Phase 45: vẽ lại bong bóng (vừa nhớ ra món "như mọi khi"). */
  refresh(uid: number): void { const cu = this.list.find((c) => c.uid === uid); if (cu) this.drawBubble(cu); }

  /** 0.37.1: có người đứng chắn ngay phía trước điểm (x, y) không (World gắn vào) — để khách không đi xuyên người khác. */
  personAt: (self: Character, x: number, y: number) => boolean = () => false;
  /** 0.37.1: bước tới (x, y) có đè lên người khác không (World gắn vào StreetLife.canStep). */
  canStep: (self: Character, x: number, y: number) => boolean = () => true;
  /** 0.101.29: có ai (người qua đường, dân có tên) đang đứng đúng chỗ (x, y) không — để khách mới không hiện ra đè lên họ. */
  occupied: (x: number, y: number) => boolean = () => false;

  private go(cu: Customer, to: Pt): void {
    const from = { x: cu.c.wx, y: cu.c.wy };
    // 0.101.107: khách mới tới từ bên trái đi vòng sau xe, không chen vào lối về trước bánh xe
    const L = AROUND.left + this.dx, R = AROUND.right + this.dx;
    if (cu.state === "arriving" && !cu.rival && from.x < R - 60 && to.x > L && !(from.y > 1690 && from.x > L)) {
      const via: Pt[] = [];
      if (from.x < L - 30) { if (from.y > AROUND.back + 40) via.push({ x: Math.min(L, Math.max(from.x + 90, AROUND.up + this.dx)), y: AROUND.back }); via.push({ x: L, y: AROUND.back }); }
      via.push({ x: R, y: AROUND.back }, to);
      const path: Pt[] = [];
      let at: Pt = from, ok = true;
      for (const v of via) { const q = this.nav.findPath(at, v); if (!q.length) { ok = false; break; } path.push(...q); at = q[q.length - 1]; }
      if (ok) { cu.path = path; return; }
    }
    const p = this.nav.findPath(from, to);
    cu.path = p.length ? p : [to];
  }

  private leave(cu: Customer, mood: Customer["mood"]): void {
    const i = this.queue.indexOf(cu);
    if (i >= 0) this.queue.splice(i, 1);
    cu.state = "leaving";
    cu.mood = mood;
    cu.moodT = 2.2;
    // Phase 26: nét mặt theo tâm trạng lúc rời quầy
    cu.c.expression = mood === "happy" ? "happy" : mood === "angry" || mood === "meh" ? "sad" : "normal";
    cu.slot = -1;
    this.onMood(cu);
    const exitLeft = cu.c.wx < AROUND.right + 60 + this.dx;   // 0.101.107: đầu hàng và chỗ đứng uống thì về bên trái, giữa hàng bỏ đi thì về bên phải (không đi ngược chiều nhau)
    // 0.101.103: rời quầy là ghé ra làn ngoài (1768) ngay rồi mới đi thẳng, khỏi cắt mặt người đang tới (làn trong 1736)
    const lane = { x: cu.c.wx + (exitLeft ? -90 : 90), y: 1768 };
    const edge = { x: exitLeft ? 60 : this.worldW - 60, y: 1768 };   // 0.101.103: người về đi làn ngoài, người tới đi làn trong (1736)
    this.go(cu, lane);
    cu.path.push(...this.nav.findPath(cu.path[cu.path.length - 1], edge), { x: exitLeft ? -160 : this.worldW + 160, y: 1768 });
    this.drawBubble(cu);
    this.onChange();
  }

  /** Phase 51: ghế còn trống và sạch. */
  freeSeat(): number {
    const n = this.seats().length;
    for (let i = 0; i < n; i++) if (!this.taken.has(i) && !this.dirty.has(i)) return i;
    return -1;
  }
  /** Phase 51: khách đang ngồi (ghế → khách). */
  get seated(): Customer[] { return this.list.filter((c) => c.state === "seated" || c.state === "toSeat"); }
  takenBy(i: number): Customer | undefined { const u = this.taken.get(i); return u === undefined ? undefined : this.list.find((c) => c.uid === u); }

  /** Phase 51: khách nhận ly xong thì ngồi lại một lúc. */
  private sitDown(cu: Customer, seat: number, mood: Customer["mood"]): void {
    const i = this.queue.indexOf(cu);
    if (i >= 0) this.queue.splice(i, 1);
    const sp = this.seats()[seat];
    cu.state = "toSeat"; cu.seat = seat; cu.slot = -1; cu.asked = false; cu.more = null;
    cu.mood = mood; cu.moodT = 2.2;
    cu.c.expression = mood === "happy" ? "happy" : "normal";
    this.taken.set(seat, cu.uid);
    this.onMood(cu);
    this.onSit(cu);
    this.go(cu, { x: sp.x, y: sp.y });
    this.drawBubble(cu);
    this.onChange();
  }
  /** Phase 51: khách đứng dậy ra về, bàn còn ly bẩn. */
  private standUp(cu: Customer, mood: Customer["mood"]): void {
    if (cu.seat !== undefined) this.taken.delete(cu.seat);   // 0.101.103: hết bàn ghế nên không còn ly bẩn phải dọn
    cu.more = null;
    cu.c.play("walk");
    this.leave(cu, mood);
  }
  /** Phase 51: mang món gọi thêm ra bàn. Trả về khách hoặc null. */
  serveSeat(uid: number): Customer | null {
    const cu = this.list.find((c) => c.uid === uid);
    if (!cu || cu.state !== "seated" || !cu.more) return null;
    cu.more = null;
    cu.mood = "happy"; cu.moodT = 2.2;
    cu.c.expression = "happy";
    cu.sitT = Math.max(cu.sitT ?? 0, 8);
    this.drawBubble(cu);
    this.onChange();
    return cu;
  }
  /** Phase 51: dọn một bàn bẩn. */
  clean(i: number): boolean { const ok = this.dirty.delete(i); if (ok) this.onChange(); return ok; }

  /** Giao ly cho một khách đang chờ. Trả về khách (đã rời hàng) hoặc null nếu khách không còn đứng chờ. */
  serve(uid: number, mood: "happy" | "ok" | "meh"): Customer | null {
    const cu = this.waitingBy(uid);
    if (!cu) return null;
    const seat = mood !== "meh" && Math.random() < this.sitChance() ? this.freeSeat() : -1;
    if (seat >= 0) { this.sitDown(cu, seat, mood); cu.c.react(1.2); return cu; }
    this.leave(cu, mood);
    cu.c.react(1.2);
    return cu;
  }

  /** Mời một khách đang chờ đi (hết món) — không mất uy tín. */
  dismiss(uid: number): boolean {
    const cu = this.waitingBy(uid);
    if (!cu) return false;
    this.leave(cu, "meh");
    return true;
  }

  /** Dọn hết khách (sang ngày mới, về menu). */
  clear(): void {
    for (const cu of this.list) { this.layer.removeChild(cu.c, cu.bubble); cu.c.destroy({ children: true }); cu.bubble.destroy({ children: true }); }
    this.list.length = 0;
    this.queue.length = 0;
    this.taken.clear();
    this.dirty.clear();   // sang ngày mới bàn đã dọn
    this.timer = 4;
    this.onChange();
  }

  /** Phase 51: ly bẩn trên bàn (mỗi ghế bẩn một ly cạnh mép bàn). */
  private drawDirty(): void {
    const seats = this.seats();
    const key = [...this.dirty].sort().map((i) => { const s = seats[i]; return s ? `${i}:${s.tx}:${s.ty}` : ""; }).join("|") + "@" + this.rs;
    if (key === this.dirtyKey) return;
    this.dirtyKey = key;
    if (!this.dirtyG) { this.dirtyG = new Graphics(); this.dirtyG.label = "dirty-cups"; this.layer.addChild(this.dirtyG); }
    const g = this.dirtyG.clear(), rs = this.rs;
    let z = 0;
    for (const i of this.dirty) {
      const s = seats[i];
      if (!s) continue;
      const x = s.tx + (s.dir === 1 ? -22 : 22), y = s.ty;
      z = Math.max(z, y + 2);
      g.poly([(x - 9) * rs, (y - 26) * rs, (x + 9) * rs, (y - 26) * rs, (x + 7) * rs, y * rs, (x - 7) * rs, y * rs]).fill({ color: 0xf4fafd, alpha: 0.9 }).stroke({ width: 2 * rs, color: 0x4b2e2e });
      g.rect((x - 6) * rs, (y - 9) * rs, 12 * rs, 8 * rs).fill(0x8a5632);
      g.rect((x + 2) * rs, (y - 40) * rs, 3 * rs, 16 * rs).fill(0xd93a30);
    }
    g.zIndex = z || 1600;
  }

  /** Khách tại toạ độ phố (để chạm). */
  at(wx: number, wy: number): Customer | null {
    let best: Customer | null = null;
    for (const cu of this.list) {
      const s = cu.c.size;
      if (Math.abs(wx - cu.c.wx) <= 62 * s && wy <= cu.c.wy + 6 && wy >= cu.c.wy - 440 * s && (!best || cu.c.wy > best.c.wy)) best = cu;
    }
    return best;
  }

  /** paused = đang mở bảng/hội thoại: khách vẫn đi nhưng kiên nhẫn không giảm, không có khách mới. */
  update(dt: number, paused: boolean): void {
    for (const cu of this.list) cu.c.umbrella = this.raining;
    if (this.autoSpawn && !paused) {
      const r = this.rate();
      if (r > 0) {
        this.timer -= dt;
        if (this.timer <= 0) {
          const rv = this.queue.length < QUEUE_MAX ? this.pickRegular() : null;
          if (rv) this.spawnRegular(rv);
          else if (this.rivalWay() && this.toRival()) this.spawnRival();   // Phase 56: khách vãng lai sang quán đối diện
          else this.spawn();
          this.timer = (60 / r) * (0.6 + Math.random() * 0.8);
        }
      }
    }
    let changed = false;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const cu = this.list[i];
      const c = cu.c;
      const sit = cu.state === "seated";
      const sz = sit ? this.seats()[cu.seat ?? 0]?.z ?? 0 : 0;
      c.zBias = 0; c.zFloor = sz; c.seatLower = sz ? SEAT_SINK : 0;   // người ngồi LÊN ghế: vẽ trước ghế, hông chạm mặt ghế
      // dồn hàng (khách đang ngồi không nằm trong hàng)
      if (cu.state === "arriving" || cu.state === "waiting") {
        const slot = this.queue.indexOf(cu);
        if (slot !== cu.slot) { cu.state = "arriving"; cu.slot = slot; cu.act = undefined; cu.line = undefined; cu.lineT = undefined; this.go(cu, { x: SLOTS[slot].x + this.dx, y: SLOTS[slot].y }); changed = true; }
      }
      // đi theo đường
      if (cu.path.length) {
        let left = TYPES[cu.type].speed * c.info.scale * dt * (cu.state === "leaving" ? 1.1 : 1);
        // 0.37.1: không đi xuyên người khác — chốt chặn canStep bên dưới (đứng chờ, quá 6 giây thì cho qua);
        // 0.39.0: bỏ lượt chờ 4 giây riêng ở đây, vì hai lượt chờ xen nhau làm khách kẹt rất lâu
        const x0 = c.wx, y0 = c.wy;
        // Phase 56: khách sang quán đối diện đứng ở đầu vạch, chờ đèn đi bộ mới băng qua
        if (cu.rival && cu.rivalT === undefined && cu.path.length === 2 && c.wy < 1830 && !this.canCross()) left = 0;
        while (left > 0 && cu.path.length) {
          const t = cu.path[0];
          const d = Math.hypot(t.x - c.wx, t.y - c.wy);
          // 0.37.1: không bước đè lên người khác (chốt chặn chung của StreetLife)
          if (d <= left) { if (!this.canStep(c, t.x, t.y)) { c.play("idle"); break; } c.wx = t.x; c.wy = t.y; left -= d; cu.path.shift(); }
          else {
            if (Math.abs(t.x - c.wx) > 2) c.dir = t.x > c.wx ? 1 : -1;
            const ux = (t.x - c.wx) / d, uy = (t.y - c.wy) / d, nx = c.wx + ux * left, ny = c.wy + uy * left;
            if (this.canStep(c, nx, ny)) { c.wx = nx; c.wy = ny; }
            else {
              // 0.39.0: có người chắn thì bước chéo sang bên để vòng qua (hai bên lần lượt), không được mới đứng chờ
              const sx = c.wx + (-uy * 0.8 + ux * 0.4) * left, sy = c.wy + (ux * 0.8 + uy * 0.4) * left;
              const tx = c.wx + (uy * 0.8 + ux * 0.4) * left, ty = c.wy + (-ux * 0.8 + uy * 0.4) * left;
              const free = (x: number, y: number) => !this.nav.blocked(x, y) && !this.nav.blocked(x + (x - c.wx) * 6, y + (y - c.wy) * 6) && this.canStep(c, x, y);
              const goal = cu.path[cu.path.length - 1];
              const repath = () => { if (!cu.rival) this.go(cu, goal); };   // Phase 56: khách sang bên kia đi ngoài lưới đường đi, giữ nguyên lộ trình
              if (free(sx, sy)) { c.wx = sx; c.wy = sy; repath(); } else if (free(tx, ty)) { c.wx = tx; c.wy = ty; repath(); } else c.play("idle");
            }
            left = 0;
          }
        }
        c.play(c.wx !== x0 || c.wy !== y0 || !cu.path.length ? "walk" : "idle");
        if (!cu.path.length) {
          if (cu.state === "leaving" && cu.rival && cu.rivalT === undefined) {
            // Phase 56: tới quầy bên kia: đứng mua một lúc rồi đi tiếp ra mép phố
            cu.rivalT = 3 + Math.random() * 3; c.dir = -1; c.play("idle"); this.onRivalBuy(cu);
            c.update(dt); this.placeBubble(cu);
            continue;
          }
          if (cu.state === "leaving") { this.layer.removeChild(c, cu.bubble); c.destroy({ children: true }); cu.bubble.destroy({ children: true }); this.list.splice(i, 1); continue; }
          if (cu.state === "toSeat") {
            // Phase 51: tới ghế thì ngồi xuống, quay mặt vào bàn
            const sp = this.seats()[cu.seat ?? 0];
            cu.state = "seated"; cu.sitT = SEAT_RULES.sit[0] + Math.random() * (SEAT_RULES.sit[1] - SEAT_RULES.sit[0]);
            c.play("idle"); if (sp) { c.dir = sp.dir; c.wx = sp.x; c.wy = sp.y; } c.cup = 1;   // 0.101.64: chưa có ảnh ngồi đủ chân (nửa thân trông cụt) nên khách đứng uống cạnh ghế, quay mặt vào bàn
            if (cu.party) {   // 0.101.100: nhóm tiệc ngồi xuống là gọi món
              cu.sitT = 1e6; cu.more = this.pickMore(cu.type); cu.recipe = cu.more; cu.max = cu.patience = SEAT_RULES.wait * SEAT_RULES.party * this.patienceMul(); this.drawBubble(cu);
            }
            changed = true;
            c.update(dt); this.placeBubble(cu);
            continue;
          }
          cu.state = "waiting";
          c.play("idle");
          c.dir = -1;
          cu.idleT = 0.8 + Math.random() * 2; cu.act = undefined;
          changed = true;
        }
      } else if (cu.rival && cu.rivalT !== undefined && cu.rivalT > 0) {
        cu.rivalT -= dt;
        if (cu.rivalT <= 0) cu.path = [{ x: c.wx + (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 160), y: 3500 }];   // mua xong đi tiếp về phía cuối phố bên này (ra khỏi khung)
      } else if (cu.state === "seated" && !paused) {
        // Phase 51: ngồi lại; giữa chừng có khi gọi thêm một ly, chờ mang ra bàn
        if (c.anim === "walk" || c.anim === "sit") c.play("idle");
        if (c.cup !== 1) c.cup = 1;
        cu.sitT = (cu.sitT ?? 0) - dt;
        if (!cu.asked && !cu.more && (cu.sitT ?? 0) < SEAT_RULES.askAt) {
          cu.asked = true;
          if (Math.random() < this.moreChance()) { cu.more = this.pickMore(cu.type); cu.recipe = cu.more; cu.mood = null; cu.max = cu.patience = SEAT_RULES.wait * this.patienceMul(); cu.usual = false; this.drawBubble(cu); changed = true; }
        }
        if (cu.more) {
          cu.patience -= dt * 0.5 * this.drainMul();
          if (cu.patience <= 0) { this.onGiveUp(cu); this.standUp(cu, "meh"); changed = false; }
        } else if ((cu.sitT ?? 0) <= 0) { this.standUp(cu, cu.mood === "happy" ? "happy" : "ok"); changed = false; }
      } else if (cu.state === "waiting" && !paused) {
        this.waitHabit(cu, dt);
        cu.patience -= dt * (cu.slot === 0 ? 1 : 0.5) * this.drainMul();
        if (cu.patience <= 0) { this.onLost(cu); this.leave(cu, "angry"); changed = false; }
      }
      if (cu.moodT > 0) { cu.moodT -= dt; if (cu.moodT <= 0) cu.bubble.visible = false; }
      // cư dân có tên: nói xong cảm nhận thì đi tiếp như người của phố (Minds nhận lại)
      if (cu.who && cu.state === "leaving" && cu.moodT <= 0) { this.onRelease(cu); this.layer.removeChild(c, cu.bubble); c.destroy({ children: true }); cu.bubble.destroy({ children: true }); this.list.splice(i, 1); continue; }
      c.update(dt);
      this.placeBubble(cu);
    }
    this.drawDirty();
    if (changed) this.onChange();
  }

  // ------------------------------------------------------------------ bong bóng món + thanh kiên nhẫn

  /** 0.101.10: việc làm khi đứng chờ — nhìn quanh, coi đồng hồ, bấm điện thoại, vẫy tay, trò chuyện với người đứng cạnh. */
  private waitHabit(cu: Customer, dt: number): void {
    const c = cu.c, H = WAIT_HABITS[cu.type];
    if (cu.lineT !== undefined && cu.lineT > 0) { cu.lineT -= dt; if (cu.lineT <= 0) { cu.line = undefined; this.drawLine(cu); } }
    if (cu.act) {
      cu.act.t -= dt;
      if (cu.act.t <= 0) { cu.act = undefined; c.play("idle"); c.dir = -1; cu.idleT = H.every[0] + Math.random() * (H.every[1] - H.every[0]); }
      return;
    }
    cu.idleT = (cu.idleT ?? 1) - dt;
    if (cu.idleT > 0) return;
    const kind = H.acts[Math.floor(Math.random() * H.acts.length)];
    const next = this.queue[cu.slot + 1], prev = this.queue[cu.slot - 1];
    const mate = [next, prev].find((o) => o && o.state === "waiting" && Math.abs(o.c.wx - c.wx) < 220 && Math.abs(o.c.wy - c.wy) < 200);
    if (kind === "talk" && mate && !mate.act) {
      // hai người đứng cạnh nhau quay mặt vào nhau, nói qua nói lại
      const a = cu, b = mate;
      const dir = b.c.wx >= a.c.wx ? 1 : -1;
      a.act = { kind: "talk", t: 3.6 }; b.act = { kind: "talk", t: 3.6 };
      a.c.dir = dir; b.c.dir = dir === 1 ? -1 : 1;
      a.c.play("talk"); b.c.play("idle");
      this.say(a, H.chat[Math.floor(Math.random() * H.chat.length)], 1.8);
      b.lineT = undefined; b.idleT = 1.8;
      const reply = WAIT_HABITS[b.type].chat[Math.floor(Math.random() * WAIT_HABITS[b.type].chat.length)];
      window.setTimeout(() => { if (b.state === "waiting" && b.act) { b.c.play("talk"); a.c.play("idle"); this.say(b, reply, 1.8); } }, 1900);
      return;
    }
    if (kind === "talk") { cu.act = { kind: "talk", t: 2.4 }; c.play("talk"); this.say(cu, H.lines[Math.floor(Math.random() * H.lines.length)], 2.2); return; }
    if (kind === "wave") { cu.act = { kind: "wave", t: 1.6 }; c.dir = Math.random() < 0.5 ? 1 : -1; c.play("wave"); return; }
    if (kind === "phone" || kind === "watch") { cu.act = { kind, t: 2.2 }; c.play("idle"); c.dir = 1; if (Math.random() < 0.5) this.say(cu, H.lines[Math.floor(Math.random() * H.lines.length)], 2); return; }
    cu.act = { kind: "look", t: 2 }; c.dir = Math.random() < 0.5 ? 1 : -1; c.play("idle");
  }

  private say(cu: Customer, text: string, sec: number): void { cu.line = text; cu.lineT = sec; this.drawLine(cu); }

  /** Câu nói lúc chờ: bong bóng nhỏ phía trên bong bóng món. */
  private drawLine(cu: Customer): void {
    const b = cu.bubble;
    const old = b.getChildByLabel("line");
    if (old) { b.removeChild(old); old.destroy({ children: true }); }
    if (!cu.line || cu.state !== "waiting") return;
    const t = new Text({ text: this.tr(cu.line), style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 34, fill: 0x2a1a18, wordWrap: true, breakWords: document.documentElement.lang === "ja", wordWrapWidth: 300, align: "center", lineHeight: 41 } });
    t.anchor.set(0.5, 1);
    const w = t.width + 28, h = t.height + 16;
    const g = new Graphics();
    g.roundRect(-w / 2, -h, w, h, 16).fill({ color: 0xfffdf6, alpha: 0.96 }).stroke({ color: 0x4b2e2e, width: 3 });
    g.poly([-9, -1, 9, -1, 0, 14]).fill(0xfffdf6).stroke({ color: 0x4b2e2e, width: 3 });
    t.position.set(0, -8);
    const box = new Container();
    box.label = "line";
    box.addChild(g, t);
    box.position.set(0, -122);
    b.addChild(box);
  }

  private drawBubble(cu: Customer): void {
    const b = cu.bubble;
    for (const ch of b.removeChildren()) ch.destroy();
    const g = new Graphics();
    g.roundRect(-52, -104, 104, 96, 22).fill(0xfffaf1).stroke({ width: 5, color: 0x4b2e2e });
    g.poly([-12, -10, 12, -10, 0, 8]).fill(0xfffaf1).stroke({ width: 5, color: 0x4b2e2e });
    g.rect(-14, -14, 28, 7).fill(0xfffaf1);
    b.addChild(g);
    if (cu.mood) {
      const m = new Graphics();
      if (cu.mood === "happy") m.circle(-13, -66, 15).circle(13, -66, 15).fill(0xe2483d).poly([-27, -60, 27, -60, 0, -30]).fill(0xe2483d);
      else if (cu.mood === "angry") m.moveTo(-26, -40).lineTo(-12, -74).lineTo(0, -46).lineTo(12, -74).lineTo(26, -40).stroke({ width: 8, color: 0xae1c3f, join: "round", cap: "round" });
      else m.circle(-22, -56, 7).circle(0, -56, 7).circle(22, -56, 7).fill(cu.mood === "ok" ? 0x79a867 : 0x9b9a9a);
      b.addChild(m);
    } else if (cu.usual && !cu.guessed) {
      // Phase 45: "như mọi khi" — trái tim nhỏ và ba chấm, chưa lộ món
      const h = new Graphics();
      h.circle(-11, -78, 11).circle(11, -78, 11).fill(0xe2483d).poly([-21, -73, 21, -73, 0, -54]).fill(0xe2483d);
      h.circle(-20, -40, 5).circle(0, -40, 5).circle(20, -40, 5).fill(0x4b2e2e);
      b.addChild(h);
      const bar = new Graphics();
      bar.label = "bar";
      b.addChild(bar);
    } else {
      const t = this.items.get(cu.recipe) ?? this.items.get(this.iconOf(cu.recipe));   // Phase 46: món riêng dùng hình theo nền
      if (t) {
        const s = new Sprite(t);
        s.anchor.set(0.5);
        s.position.set(0, -64);
        s.width = s.height = 70;
        b.addChild(s);
      }
      const bar = new Graphics();
      bar.label = "bar";
      b.addChild(bar);
    }
    b.scale.set(this.rs * 0.95);
    if (cu.line) this.drawLine(cu);
  }

  private placeBubble(cu: Customer): void {
    const b = cu.bubble;
    b.visible = cu.mood ? cu.moodT > 0 : cu.state === "waiting" || (cu.state === "seated" && !!cu.more);
    if (!b.visible) return;
    b.position.set(cu.c.wx * this.rs, (cu.c.wy - 322 * cu.c.size - cu.c.brollyLift - (cu.slot > 0 && cu.slot % 2 === 0 ? 34 : 0)) * this.rs);
    const bar = b.getChildByLabel("bar") as Graphics | null;
    if (bar) {
      const k = Math.max(0, cu.patience / cu.max);
      bar.clear().roundRect(-38, -26, 76, 10, 5).fill(0xd9d2c6).roundRect(-38, -26, 76 * k, 10, 5).fill(this.colorblind ? (k > 0.5 ? 0x2f6fb5 : k > 0.25 ? 0xf0a500 : 0x3b2a28) : k > 0.5 ? 0x5aa84f : k > 0.25 ? 0xe9b93a : 0xd9463b);
    }
  }

  snapshot() {
    return this.list.map((cu) => ({ uid: cu.uid, type: cu.type, look: cu.look, recipe: cu.recipe, state: cu.state, slot: cu.slot, x: cu.c.wx, y: cu.c.wy, patience: cu.patience, max: cu.max, mood: cu.mood, bubble: cu.bubble.visible, reg: cu.reg, usual: cu.usual, guessed: cu.guessed, seat: cu.seat, more: cu.more, anim: cu.c.anim, rival: cu.rival }));
  }
}
