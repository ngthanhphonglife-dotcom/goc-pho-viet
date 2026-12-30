import { Container, Graphics, NineSliceSprite, Text, Texture } from "pixi.js";
import type { Character } from "./Character";

/**
 * Bộ óc của cư dân (0.35).
 * Mỗi người trên phố có nhu cầu tăng dần theo giờ (đói, thèm cà phê, mệt, muốn nói chuyện), có tiền trong túi,
 * có cảm nhận về quán của người chơi và nhớ ai là bạn. Họ tự chọn việc theo nhu cầu lớn nhất:
 *  - thèm cà phê → tự ghé quầy xếp hàng (chỉ người có tên, tối đa 2 lần một ngày);
 *  - đói → ghé tạp hoá Cô Ba mua đồ ăn;
 *  - muốn nói chuyện → gặp người đi ngược chiều thì dừng lại trò chuyện, có bong bóng câu nói;
 *  - mệt → đi về nhà sớm.
 * Trò chuyện thì cảm nhận về quán lan sang người nghe (lời khen / lời chê truyền miệng).
 * Lớp này chỉ điều khiển người trên phố; tiền, uy tín do Boot xử lý qua các hàm gọi lại.
 */
export type Need = "hunger" | "coffee" | "tired" | "social";
export const NEEDS: Need[] = ["hunger", "coffee", "tired", "social"];
export const MIND_RULES = {
  /** mỗi phút trong game nhu cầu tăng bao nhiêu (thang 0–100) */
  rise: { hunger: 0.09, coffee: 0.11, tired: 0.05, social: 0.12 } as Record<Need, number>,
  /** ngưỡng bắt đầu hành động */
  act: { hunger: 72, coffee: 70, tired: 88, social: 55 } as Record<Need, number>,
  chatNear: 150, chatSec: 7, lineSec: 2.3, chatCool: 45, coffeePerDay: 2, errandSec: 3.2, thinkSec: 2.6,
};

type Plan =
  | { kind: "chat"; other: Mind; t: number; lines: [Mind, string][]; i: number; lineT: number; meet: number; y?: number }
  | { kind: "errand"; x: number; stage: "go" | "buy"; t: number }
  | { kind: "coffee"; t: number }
  | { kind: "home" };

export interface Mind {
  id: string; c: Character; named: boolean;
  needs: Record<Need, number>;
  money: number;
  /** cảm nhận về quán của người chơi: −5 … +5 */
  opinion: number;
  /** ai là bạn: số lần đã trò chuyện */
  friends: Record<string, number>;
  plan: Plan | null;
  /** giây chờ trước khi lại tìm người nói chuyện */
  cool: number;
  coffees: number;
  /** câu đang hiện trên đầu và thời gian còn hiện */
  say: string; sayT: number; think: boolean;
  /** điều vừa làm gần nhất (để kể khi được hỏi) */
  last: string;
  /** false = người đứng làm việc tại chỗ theo lịch (Chú Tư, Cô Ba…): có nhu cầu và suy nghĩ nhưng không tự đi đâu */
  roam: boolean;
  /** 0.101.99: người đứng cố định đi ghé xe thì nhớ chỗ cũ để về lại. */
  home?: { x: number; y: number; dir: 1 | -1 };
  homeAt?: number;
  /** việc đang làm theo lịch (người đứng tại chỗ) */
  doing?: () => string;
}
export interface MindSave { op?: number; fr?: Record<string, number> }

const WALK = 104;
const r = (a: number, b: number) => a + Math.random() * (b - a);

export class Minds {
  enabled = true;
  readonly list: Mind[] = [];
  worldWidth = 99999;
  /** Boot cung cấp: dịch chữ hiện trên phố. */
  tr: (s: string) => string = (s) => s;
  /** Tên quán của người chơi (để cư dân nhắc tới). */
  shop: () => string = () => "quán";
  /** Quầy đang mở bán và còn chỗ xếp hàng không. */
  stallOpen: () => boolean = () => false;
  /** 0.101.99: món ruột của người có tên khi ghé xe (khách đặc biệt gọi đúng món của mình). */
  recipeFor: (id: string) => string | undefined = () => undefined;
  /** Cho một cư dân vào hàng chờ của quầy; trả về true nếu vào được. */
  order: (m: Mind) => boolean = () => false;
  /** Chỗ đứng trước tạp hoá Cô Ba (null = không có). */
  grocery: () => number | null = () => null;
  /** 0.37.1: lách vật cản / người khi tự đi (StreetLife gắn vào); trả hệ số tốc độ. */
  steer: (c: Character, lane: number, dt: number) => number = () => 1;
  stepX: (c: Character, dx: number) => boolean = (c, dx) => { c.wx += dx; return true; };
  /** 0.37.1: đặt chỗ mới nếu không đè lên người khác (StreetLife gắn vào). */
  moveTo: (c: Character, x: number, y: number) => boolean = (c, x, y) => { c.wx = x; c.wy = y; return true; };
  /** 0.37.1: chỗ (x, y) có vật cản không — để không đứng nói chuyện đè lên ghế, thùng rác, cột. */
  blocked: (x: number, y: number) => boolean = () => false;
  /** Lời khen / lời chê về quán vừa lan sang một người (+1 / −1). */
  onGossip: (sign: 1 | -1, from: Mind, to: Mind) => void = () => {};
  /** Có gì cần lưu đổi (bạn bè, cảm nhận). */
  onChange: () => void = () => {};
  /** Đếm cho test. */
  chats = 0; errands = 0; orders = 0;
  private layer = new Container();
  private bubbles = new Map<Mind, { g: Graphics; t: Text; s?: NineSliceSprite; sw?: number; sh?: number; sd?: number }>();
  /** 0.101.29: ảnh bong bóng chibi (hud/bub_cream = nói, hud/bub_yellow = nghĩ); chưa có thì vẽ bong bóng đồ hoạ cũ. */
  private art: Texture[] = [];
  setArt(tex: Texture[]): void { this.art = tex; }
  private rs = 1;
  private minute = 9 * 60;
  private scanT = 0;

  constructor(parent: Container) { this.layer.zIndex = 9200; this.layer.label = "minds"; parent.addChild(this.layer); }
  setScale(rs: number): void { this.rs = rs; for (const [m] of this.bubbles) this.drawBubble(m); }

  /** Thêm một người vào sổ (người có tên giữ cảm nhận lâu dài; người qua đường thì nhu cầu ngẫu nhiên). */
  add(id: string, c: Character, named: boolean, save?: MindSave, still?: () => string): Mind {
    const old = this.list.find((m) => m.c === c);
    if (old) return old;
    const m: Mind = {
      id, c, named, money: Math.round(r(30, 120)) * 1000, opinion: save?.op ?? 0, friends: { ...(save?.fr ?? {}) }, plan: null, cool: r(4, 20), coffees: 0,
      needs: { hunger: r(10, 60), coffee: r(20, 65), tired: r(0, 30), social: r(10, 60) }, say: "", sayT: 0, think: false, last: "", roam: !still, doing: still,
    };
    this.list.push(m);
    return m;
  }
  /** Bỏ một người khỏi sổ (người qua đường đã đi khuất). */
  remove(c: Character): void {
    const i = this.list.findIndex((m) => m.c === c);
    if (i < 0) return;
    const m = this.list[i];
    if (m.plan?.kind === "chat") this.endChat(m.plan.other);
    this.dropBubble(m);
    this.list.splice(i, 1);
  }
  /**
   * 0.101.99: mời một cư dân có tên ghé xe cà phê ngay (khách đặc biệt tới giờ kể chuyện). Người đứng cố định tại chỗ
   * (Ông Bảy, Cô Sáu, Anh Phong) được ẩn đi, khách thay thế xếp hàng; xong thì về lại đúng chỗ cũ.
   */
  invite(id: string, minute: number): boolean {
    const m = this.get(id);
    if (!m || m.plan || !m.c.visible || m.c.reacting > 0 || m.coffees >= 3) return false;
    const home = { x: m.c.wx, y: m.c.wy, dir: m.c.dir };
    if (!this.order(m)) return false;
    m.plan = { kind: "coffee", t: 0 };
    m.coffees++; this.orders++;
    m.c.visible = false; m.c.tappable = false;
    m.last = "Ghé xe cà phê.";
    if (!m.roam) { m.home = home; m.homeAt = minute; }
    return true;
  }
  get(id: string): Mind | undefined { return this.list.find((m) => m.id === id && m.named); }
  of(c: Character): Mind | undefined { return this.list.find((m) => m.c === c); }

  /** Sang phút mới: nhu cầu tăng; sáng mới thì đặt lại số lần ghé quán. */
  tick(minute: number): void {
    const dm = minute - this.minute;
    // người đứng cố định ghé xe mà khách bị dọn (sang ngày, về menu) thì sau 90 phút trong game cho về chỗ cũ
    for (const m of this.list) if (m.home && m.homeAt !== undefined && (dm < 0 || minute - m.homeAt > 90)) this.release(m.id, m.c.wx, m.c.wy, m.c.dir);
    if (dm < 0 || dm > 90) { this.minute = minute; if (dm < 0) for (const m of this.list) { m.coffees = 0; m.needs.tired = r(0, 15); m.needs.hunger = r(10, 40); } return; }
    this.minute = minute;
    const morning = minute >= 6 * 60 && minute < 10 * 60 ? 1.8 : 1;
    for (const m of this.list) {
      for (const n of NEEDS) m.needs[n] = Math.min(100, m.needs[n] + MIND_RULES.rise[n] * dm * (n === "coffee" ? morning : 1));
    }
  }

  /** Nhu cầu lớn nhất đang thôi thúc (so với ngưỡng). */
  urge(m: Mind): Need | null {
    let best: Need | null = null, v = 0;
    for (const n of NEEDS) { const k = m.needs[n] / MIND_RULES.act[n]; if (k >= 1 && k > v) { v = k; best = n; } }
    return best;
  }

  /** Người này đang bận việc riêng (StreetLife để Minds điều khiển). */
  busy(c: Character): boolean { const m = this.of(c); return !!m && !!m.plan; }

  // ------------------------------------------------------------------ mỗi khung hình

  /** StreetLife gọi cho người đang đi dọc phố: trả về true nếu Minds đang điều khiển người này trong khung hình này. */
  drive(c: Character, dt: number, lane: number): boolean {
    if (!this.enabled) return false;
    const m = this.of(c);
    if (!m || !m.roam) return false;
    if (!m.plan) this.decide(m, lane);
    const p = m.plan;
    if (!p) return false;
    if (p.kind === "chat") return this.runChat(m, p, dt);
    if (p.kind === "errand") {
      if (p.stage === "go") {
        const d = p.x - c.wx;
        if (Math.abs(d) < 6) { p.stage = "buy"; p.t = MIND_RULES.errandSec; c.play("talk"); this.speak(m, "Cho con một ổ bánh mì nha cô!", MIND_RULES.errandSec); return true; }
        c.dir = d > 0 ? 1 : -1;
        const f = this.steer(c, lane, dt);
        c.play(f > 0 ? "walk" : "idle"); if (!this.stepX(c, Math.sign(d) * Math.min(Math.abs(d), WALK * c.info.scale * dt * f))) c.play("idle");
        return true;
      }
      p.t -= dt; c.play("talk");
      if (p.t <= 0) { m.needs.hunger = r(0, 10); m.money = Math.max(0, m.money - 20_000); m.last = "Vừa mua ổ bánh mì ở tạp hoá Cô Ba."; m.plan = null; this.errands++; }
      return true;
    }
    if (p.kind === "home") {
      // mệt: đi về đầu phố gần nhất (StreetLife lo bước đi), tới nơi thì nghỉ
      if (c.wx < -150 || c.wx > this.worldWidth + 150) { m.plan = null; m.needs.tired = r(0, 10); }
      return false;
    }
    // đang ở quầy: nhân vật bị ẩn, khách thay thế; lỡ hàng bị dọn (sang ngày, về menu) thì sau 4 phút cho đi tiếp
    p.t += dt;
    if (p.t > 240) { m.plan = null; c.visible = true; c.tappable = true; }
    return true;
  }

  /** Chọn việc cho một người đang rảnh. */
  private decide(m: Mind, lane: number): void {
    const u = this.urge(m), c = m.c;
    if (!u || c.reacting > 0) return;
    if (u === "coffee" && m.named && m.coffees < MIND_RULES.coffeePerDay && m.opinion >= -2 && m.money >= 25_000 && this.stallOpen()) {
      if (this.order(m)) { m.plan = { kind: "coffee", t: 0 }; m.coffees++; this.orders++; c.visible = false; c.tappable = false; m.last = "Ghé quầy cà phê."; }
      else m.needs.coffee -= 15; // hàng đông quá, để lúc khác
      return;
    }
    if (u === "hunger") {
      const g = this.grocery();
      if (g !== null && Math.abs(g - c.wx) < 900 && m.money >= 20_000) { m.plan = { kind: "errand", x: g, stage: "go", t: 0 }; this.think(m, "Đói bụng quá, ghé Cô Ba mua ổ bánh mì."); return; }
      m.needs.hunger -= 20;
      return;
    }
    if (u === "tired") { c.dir = c.wx < this.worldWidth / 2 ? -1 : 1; m.plan = { kind: "home" }; this.think(m, "Mỏi chân quá, về nhà nghỉ thôi."); m.last = "Đi bộ cả buổi, mệt nên về sớm."; return; }
    void lane;
  }

  /** Mỗi khung hình: tìm cặp muốn nói chuyện, đếm giờ bong bóng. */
  update(dt: number): void {
    if (!this.enabled) { for (const m of this.list) this.dropBubble(m); return; }
    for (const m of this.list) {
      if (m.cool > 0) m.cool -= dt;
      if (m.sayT > 0) { m.sayT -= dt; if (m.sayT <= 0) { m.say = ""; this.dropBubble(m); } }
      this.placeBubble(m);
    }
    this.scanT -= dt;
    if (this.scanT > 0) return;
    this.scanT = 0.5;
    const free = this.list.filter((m) => m.roam && !m.plan && m.cool <= 0 && m.c.visible && m.c.reacting <= 0 && !m.c.talkMode && m.c.anim === "walk" && m.needs.social >= MIND_RULES.act.social);
    for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) {
      const a = free[i], b = free[j];
      if (a.plan || b.plan) continue;
      const dx = b.c.wx - a.c.wx;
      if (Math.abs(dx) > MIND_RULES.chatNear || Math.abs(b.c.wy - a.c.wy) > 80) continue;
      // đi ngược chiều, đang tiến lại gần nhau; hoặc là bạn quen thì cùng chiều cũng dừng lại
      const facing = a.c.dir !== b.c.dir && (Math.sign(dx) === a.c.dir || Math.abs(dx) < 80); // đang tiến lại gần, hoặc vừa chạm mặt nhau
      if (!facing && !(a.friends[b.id] && b.friends[a.id])) continue;
      // chỗ đó đã có người đang đứng nói chuyện thì thôi, khỏi chen chồng lên nhau
      const mid = (a.c.wx + b.c.wx) / 2;
      if (this.list.some((m) => m.plan?.kind === "chat" && Math.abs(m.c.wx - mid) < 220)) continue;
      this.startChat(a, b);
    }
  }

  // ------------------------------------------------------------------ trò chuyện

  /** Bắt đầu một cuộc trò chuyện giữa hai người (test gọi trực tiếp được). */
  startChat(a: Mind, b: Mind): boolean {
    if (a.plan || b.plan || a === b) return false;
    const lines = this.topic(a, b);
    // 0.37.1: đứng cùng một hàng, chỗ trống (không đè lên ghế, thùng rác, cột)
    const y = Math.round((a.c.wy + b.c.wy) / 2);
    let meet = (a.c.wx + b.c.wx) / 2;
    const ok = (x: number) => !this.blocked(x - 36, y) && !this.blocked(x + 36, y) && !this.blocked(x, y);
    for (let k = 0; k <= 8 && !ok(meet); k++) { const t = meet + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 30; if (ok(t)) { meet = t; break; } }
    if (!ok(meet)) return false;
    a.plan = { kind: "chat", other: b, t: MIND_RULES.chatSec, lines, i: 0, lineT: 0.4, meet, y };
    b.plan = { kind: "chat", other: a, t: MIND_RULES.chatSec, lines, i: 0, lineT: 0.4, meet, y };
    this.chats++;
    return true;
  }
  private runChat(m: Mind, p: Extract<Plan, { kind: "chat" }>, dt: number): boolean {
    const c = m.c, o = p.other.c;
    // bước lại gần: hai người đứng cách nhau khoảng 70, mặt hướng vào nhau
    const want = p.meet + (c.wx <= o.wx ? -36 : 36);
    const d = want - c.wx, dy = (p.y ?? c.wy) - c.wy;
    if (Math.abs(dy) > 1) this.moveTo(c, c.wx, c.wy + Math.sign(dy) * Math.min(Math.abs(dy), 60 * dt));
    if (Math.abs(d) > 4) { c.dir = d > 0 ? 1 : -1; c.play(this.stepX(c, Math.sign(d) * Math.min(Math.abs(d), WALK * 0.8 * dt)) ? "walk" : "idle"); return true; }
    if (Math.abs(dy) > 1) { c.play("walk"); return true; }
    c.dir = o.wx >= c.wx ? 1 : -1;
    const lead = m.c.wx <= o.wx; // người bên trái giữ nhịp câu nói
    c.play(p.lines[p.i]?.[0] === m ? "talk" : "idle");
    if (!lead) return true;
    p.lineT -= dt; p.t -= dt;
    if (p.lineT <= 0) {
      const ln = p.lines[p.i];
      if (!ln) { this.endChat(m); return true; }
      this.speak(ln[0], ln[1], MIND_RULES.lineSec);
      p.i++; p.lineT = MIND_RULES.lineSec;
      const q = (p.other.plan as typeof p | null);
      if (q?.kind === "chat") { q.i = p.i; }
    }
    return true;
  }
  private endChat(m: Mind): void {
    const p = m.plan;
    if (!p || p.kind !== "chat") return;
    const o = p.other;
    for (const x of [m, o]) {
      x.plan = null; x.needs.social = r(0, 15); x.cool = MIND_RULES.chatCool + r(0, 30);
      const y = x === m ? o : m;
      x.friends[y.id] = (x.friends[y.id] ?? 0) + 1;
      x.last = `Vừa đứng nói chuyện với ${y.named ? y.c.info.name : "một người quen"}.`;
      // đi tiếp hướng cũ của mình
      if (x.c.wx < y.c.wx) x.c.dir = -1; else x.c.dir = 1;
    }
    // lời đồn: người có cảm nhận rõ về quán kể cho người kia; người nghe nghiêng theo một bậc
    const [a, b] = Math.abs(m.opinion) >= Math.abs(o.opinion) ? [m, o] : [o, m];
    if (Math.abs(a.opinion) >= 2) {
      const sign = (a.opinion > 0 ? 1 : -1) as 1 | -1;
      if (Math.sign(b.opinion) !== sign || Math.abs(b.opinion) < Math.abs(a.opinion)) { b.opinion = Math.max(-5, Math.min(5, b.opinion + sign)); this.onGossip(sign, a, b); }
    }
    if (m.named || o.named) this.onChange();
  }

  /** Nội dung câu chuyện: hỏi thăm, thời tiết, và chuyện về quán nếu một trong hai có cảm nhận rõ. */
  private topic(a: Mind, b: Mind): [Mind, string][] {
    const shop = this.shop(), op = Math.abs(a.opinion) >= Math.abs(b.opinion) ? a : b, other = op === a ? b : a;
    const hi: [Mind, string][] = [[a, pick(GREET)], [b, pick(REPLY)]];
    if (op.opinion >= 2) return [...hi, [op, pick(PRAISE).replace("{0}", shop)], [other, pick(AGREE)]];
    if (op.opinion <= -2) return [...hi, [op, pick(COMPLAIN).replace("{0}", shop)], [other, pick(DOUBT)]];
    return [...hi, [a, pick(SMALL)], [b, pick(BYE)]];
  }

  // ------------------------------------------------------------------ ghé quầy

  /** Khách có tên rời quầy: nhớ lại được phục vụ ra sao. */
  served(id: string, mood: "happy" | "ok" | "meh" | "angry" | null): void {
    const m = this.get(id);
    if (!m) return;
    m.needs.coffee = r(0, 10);
    m.money = Math.max(0, m.money - 25_000);
    const d = mood === "happy" ? 1 : mood === "meh" ? -1 : mood === "angry" ? -2 : 0;
    m.opinion = Math.max(-5, Math.min(5, m.opinion + d));
    m.last = mood === "happy" ? `Vừa uống ly cà phê ngon ở ${this.shop()}.` : mood === "angry" ? `Đứng chờ ở ${this.shop()} lâu quá nên bỏ đi.` : mood === "meh" ? "Ly cà phê hôm nay không vừa miệng lắm." : `Vừa ghé ${this.shop()} uống cà phê.`;
  }
  /** Khách có tên rời hàng xong: hiện lại trên phố ở chỗ đó, đi tiếp. */
  release(id: string, x: number, y: number, dir: 1 | -1): void {
    const m = this.get(id);
    if (!m) return;
    m.plan = null;
    if (m.home) { x = m.home.x; y = m.home.y; dir = m.home.dir; m.home = undefined; m.homeAt = undefined; m.c.wx = x; m.c.wy = y; m.c.dir = dir; m.c.visible = true; m.c.tappable = true; return; }
    m.c.wx = x; m.c.wy = Math.min(1772, Math.max(1690, y)); m.c.dir = dir;
    m.c.visible = true; m.c.tappable = true;
    if (m.opinion >= 2) this.think(m, "Cà phê ngon thiệt, mai ghé nữa.");
    else if (m.opinion <= -2) this.think(m, "Lần sau chắc thử chỗ khác.");
  }

  // ------------------------------------------------------------------ suy nghĩ (chạm vào người để xem)

  /** Câu nói lên điều người này đang nghĩ. */
  thought(m: Mind): string {
    const p = m.plan, shop = this.shop();
    if (!m.roam) {
      const u = this.urge(m), doing = (m.doing?.() || "").trim();
      if (u === "coffee") return "Ước gì có ly cà phê lúc này cho tỉnh người.";
      if (u === "hunger") return "Làm xong việc này rồi kiếm gì ăn.";
      if (u === "tired") return "Hôm nay làm cả ngày, mỏi lưng quá.";
      if (m.opinion >= 3) return `Cà phê ${shop} ngon, mai ghé nữa.`;
      return doing ? `Việc lúc này: ${doing}.` : "Buôn bán đều đều là vui rồi.";
    }
    if (p?.kind === "chat") return `Đang nói chuyện với ${p.other.named ? p.other.c.info.name : "người quen"}.`;
    if (p?.kind === "errand") return "Đói bụng quá, ghé Cô Ba mua ổ bánh mì.";
    if (p?.kind === "coffee") return `Thèm cà phê, ghé ${shop}.`;
    if (p?.kind === "home") return "Mỏi chân quá, về nhà nghỉ thôi.";
    const u = this.urge(m);
    if (u === "coffee") return m.coffees >= MIND_RULES.coffeePerDay ? "Hôm nay uống đủ cà phê rồi." : "Thèm một ly cà phê sữa đá quá.";
    if (u === "hunger") return "Bụng bắt đầu đói rồi.";
    if (u === "social") return "Lâu rồi chưa gặp ai nói chuyện.";
    if (u === "tired") return "Hơi mỏi chân.";
    if (m.opinion >= 3) return `Cà phê ${shop} ngon, mai ghé nữa.`;
    if (m.opinion <= -3) return `Ở ${shop} chờ lâu quá, chắc thử chỗ khác.`;
    return m.last || "Đi dạo một vòng cho khoẻ.";
  }
  // ------------------------------------------------------------------ bong bóng trên đầu

  private think(m: Mind, s: string): void { this.speak(m, s, MIND_RULES.thinkSec, true); }
  speak(m: Mind, s: string, sec: number, think = false): void {
    // 0.101.64: tối đa 2 bong bóng cùng lúc cho đỡ rối chữ (người đang có bong bóng vẫn được đổi lời)
    if (m.sayT <= 0 && this.list.filter((o) => o !== m && o.sayT > 0 && o.c.visible).length >= 2) return;
    m.say = s; m.sayT = sec; m.think = think;
    this.drawBubble(m);
  }
  private drawBubble(m: Mind): void {
    if (!m.say) return;
    let b = this.bubbles.get(m);
    if (!b) {
      const g = new Graphics(), t = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 36, fill: 0x2a1a18, wordWrap: true, breakWords: document.documentElement.lang === "ja", wordWrapWidth: 330, align: "center", lineHeight: 43 } });
      t.anchor.set(0.5, 1);
      this.layer.addChild(g, t);
      b = { g, t };
      this.bubbles.set(m, b);
    }
    b.t.text = this.tr(m.say);
    b.t.scale.set(this.rs);
    const tw = b.t.width, th = b.t.height;
    const tex = this.art[m.think ? 1 : 0];
    if (tex) {
      // ảnh chibi chín mảnh: góc và đuôi giữ nguyên, thân giãn theo chữ; đuôi nằm góc dưới trái nên đặt lệch cho mũi đuôi chỉ vào đầu người nói
      const sc = 0.32 * this.rs, tailH = 43, padX = 22 * this.rs, padY = 11 * this.rs;
      b.g.visible = false;
      if (!b.s) { b.s = new NineSliceSprite({ texture: tex, leftWidth: 190, rightWidth: 80, topHeight: 70, bottomHeight: 85 }); this.layer.addChildAt(b.s, 0); }
      b.s.texture = tex;
      const W = Math.max(tw + 2 * padX, 190 * sc + 80 * sc), Ht = (th + 2 * padY) / sc + tailH;
      b.s.width = W / sc; b.s.height = Ht; b.s.scale.set(sc);
      b.sw = W; b.sh = Ht * sc; b.sd = tailH * sc;
      b.g.clear();
    } else {
      const w = tw + 28 * this.rs, h = th + 18 * this.rs;
      const g = b.g.clear();
      // bong bóng nói: góc nhọn; bong bóng nghĩ: viền đứt và hai chấm tròn
      g.roundRect(-w / 2, -h, w, h, 16 * this.rs).fill({ color: m.think ? 0xf4f1ea : 0xfffdf6, alpha: 0.96 }).stroke({ color: 0x4b2e2e, width: 3 * this.rs });
      if (m.think) g.circle(-8 * this.rs, 10 * this.rs, 7 * this.rs).circle(-16 * this.rs, 24 * this.rs, 4 * this.rs).fill(0xf4f1ea).stroke({ color: 0x4b2e2e, width: 2 * this.rs });
      else g.poly([-10 * this.rs, -1, 10 * this.rs, -1, 0, 16 * this.rs]).fill(0xfffdf6).stroke({ color: 0x4b2e2e, width: 3 * this.rs });
    }
    this.placeBubble(m);
  }
  private placeBubble(m: Mind): void {
    const b = this.bubbles.get(m);
    if (!b) return;
    const on = m.sayT > 0 && m.c.visible;
    b.t.visible = on;
    if (b.s) b.s.visible = on; else b.g.visible = on;
    if (!on) return;
    const x = m.c.wx * this.rs, y = (m.c.wy - 330 * m.c.size - 18 - m.c.brollyLift) * this.rs;
    if (b.s) {
      const sc = 0.32 * this.rs, sx = x - 70 * sc;   // mũi đuôi ở x = 70 trong ảnh gốc
      b.s.position.set(sx, y - (b.sh ?? 0));
      b.t.position.set(sx + (b.sw ?? 0) / 2, y - (b.sd ?? 0) - 11 * this.rs);
      return;
    }
    b.g.position.set(x, y);
    b.t.position.set(x, y - 9 * this.rs);
  }
  private dropBubble(m: Mind): void {
    const b = this.bubbles.get(m);
    if (!b) return;
    this.layer.removeChild(b.g, b.t); b.g.destroy(); b.t.destroy(); if (b.s) { this.layer.removeChild(b.s); b.s.destroy(); }
    this.bubbles.delete(m);
  }
  /** Bong bóng đang hiện (cho test). */
  get shown(): { id: string; text: string; think: boolean }[] { return this.list.filter((m) => m.sayT > 0 && m.c.visible).map((m) => ({ id: m.id, text: m.say, think: m.think })); }

  /** Lưu cảm nhận và bạn bè của người có tên. */
  save(): Record<string, MindSave> {
    const out: Record<string, MindSave> = {};
    for (const m of this.list) if (m.named && (m.opinion || Object.keys(m.friends).length)) out[m.id] = { ...(m.opinion ? { op: m.opinion } : {}), ...(Object.keys(m.friends).length ? { fr: m.friends } : {}) };
    return out;
  }
  load(data: Record<string, MindSave> | undefined): void {
    for (const m of this.list) if (m.named) { const d = data?.[m.id]; m.opinion = d?.op ?? 0; m.friends = { ...(d?.fr ?? {}) }; }
  }
  /** Ảnh chụp cho test. */
  snapshot() { return this.list.map((m) => ({ id: m.id, named: m.named, plan: m.plan?.kind ?? null, needs: { ...m.needs }, opinion: m.opinion, friends: { ...m.friends }, coffees: m.coffees, visible: m.c.visible, x: m.c.wx })); }
}

const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const GREET = ["Ủa, đi đâu đó?", "Lâu quá mới gặp nha!", "Ăn sáng chưa?", "Hôm nay trời đẹp ghê ha."];
const REPLY = ["Đi làm nè, còn bạn?", "Ừ, dạo này bận quá trời.", "Ăn rồi, mới ghé chợ về.", "Ừ, mát mẻ dễ chịu."];
const PRAISE = ["Cà phê {0} ngon lắm, ghé thử đi!", "Ly bạc xỉu ở {0} hết sảy.", "Chủ quán {0} dễ thương, pha nhanh lắm."];
const AGREE = ["Vậy mai tui ghé thử.", "Thiệt hả? Để chiều tui qua.", "Nghe nói nhiều người khen lắm."];
const COMPLAIN = ["Ghé {0} chờ lâu muốn xỉu.", "Bữa ở {0} ly cà phê nhạt quá.", "{0} đông mà pha chậm ghê."];
const DOUBT = ["Vậy hả, để coi lại.", "Chắc bữa đó đông khách thôi.", "Ừ, để tui tính."];
const SMALL = ["Giá rau ngoài chợ lên rồi đó.", "Chiều nay coi chừng mưa nha.", "Mai nhớ đi sớm, kẹt xe lắm."];
const BYE = ["Ừ, thôi đi nha!", "Bữa nào cà phê nói chuyện tiếp.", "Ừ, giữ sức khoẻ nha."];
/** Mọi câu cư dân có thể nói (cho kiểm tra bản dịch). */
export const MIND_LINES = [...GREET, ...REPLY, ...PRAISE, ...AGREE, ...COMPLAIN, ...DOUBT, ...SMALL, ...BYE];
