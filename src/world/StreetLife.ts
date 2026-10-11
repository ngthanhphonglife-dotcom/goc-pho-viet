import type { Container } from "pixi.js";
import { Character, type Anim, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { NavGrid, Pt } from "./Nav";
import type { Minds } from "./Minds";
import { CLASSES, pickClass, type PeopleClass } from "../data/classes";
import { CROWD_MAX, ROUTINES, SHELTER, crowdTarget, isNightForWalkers, isRain, slotAt, type Slot, type Wx } from "../data/schedules";

/**
 * Đời sống trên phố.
 * Phase 3: người đứng tại chỗ theo kịch bản lặp, người đi bộ qua lại trên vỉa hè.
 * Phase 14: lịch sinh hoạt theo giờ (đi làm, nghỉ trưa, về nhà), tìm đường khi đổi chỗ, người qua đường tránh vật cản,
 * đám đông theo giờ cao điểm, trời mưa thì che ô / vào mái hiên trú.
 */

const CX = 1080; // phần giữa phố bắt đầu từ đây (xem tools/art/world.py)

interface Stationed { id: string; x: number; y: number; dir: 1 | -1; script: [Anim, number][]; tappable?: boolean }
interface Walker { id: string; x: number; y: number; dir: 1 | -1; speed: number }

const STATIONED: Stationed[] = [
  // chủ quầy đứng sau xe cà phê (chạm vào thì tính là chạm xe cà phê)
  { id: "player", x: CX + 662, y: 1415, dir: 1, tappable: false, script: [["idle", 4], ["brew", 3.2], ["idle", 2], ["serve", 1.6]] },
  { id: "chutu", x: CX + 185, y: 1432, dir: 1, script: [["fix", 6], ["sit", 2.2]] },
  { id: "coba", x: CX + 960, y: 1325, dir: -1, script: [["idle", 5], ["wave", 1.6], ["idle", 4], ["talk", 2.2]] },
  { id: "mai", x: CX + 470, y: 1641, dir: 1, script: [["sit", 6], ["talk", 2]] },
  // Phase 19: người ở các khu mới (lịch theo giờ trong data/schedules.ts)
  { id: "cosau", x: 4825, y: 1332, dir: 1, script: [["idle", 5], ["wave", 1.6]] },
  { id: "chunam", x: 5090, y: 1332, dir: -1, script: [["idle", 5], ["talk", 2]] },
  { id: "ongbay", x: 6140, y: 1422, dir: 1, script: [["sit", 6]] },
  { id: "bena", x: 6480, y: 1500, dir: -1, script: [["idle", 3], ["wave", 1.6]] },
  { id: "anhphong", x: 7900, y: 1316, dir: 1, script: [["idle", 5]] },
  // 0.35: chú Bảy xe ôm ngồi chờ khách sát lề
  { id: "xeom", x: 2380, y: 1790, dir: 1, script: [["idle", 6], ["wave", 1.6]] },
];

const WALKERS: Walker[] = [
  { id: "hoang", x: 1250, y: 1762, dir: 1, speed: 112 },
  { id: "lan", x: 2060, y: 1742, dir: -1, speed: 96 },
  { id: "nam", x: 2150, y: 1754, dir: -1, speed: 96 },
  { id: "minh", x: 320, y: 1772, dir: 1, speed: 150 },
];
/** Hình dùng cho người qua đường không tên. */
const CROWD_LOOKS = ["kh_vp1", "kh_vp2", "kh_hs1", "kh_hs2", "kh_ship1", "kh_ship2", "kh_dl1", "kh_dl2", "kh_dl3"];
const MARGIN = 220;
const MOVE_SPEED = 108;

export interface Agent {
  c: Character;
  script?: [Anim, number][];
  step: number;
  left: number;
  speed: number;
  /** nghỉ ở đầu phố trước khi quay lại */
  rest: number;
  /** true = tạm ngưng kịch bản (người chơi đang điều khiển) */
  hold?: () => boolean;
  /** làn đi của người qua đường (y gốc) */
  lane?: number;
  /** Phase 14 — lịch sinh hoạt: khoá ô lịch đang theo, đường đang đi, đích tới, có mặt hay không */
  key?: string;
  path?: Pt[];
  goal?: { x: number; y: number; dir: 1 | -1; script: [Anim, number][]; away: boolean };
  away?: boolean;
  what?: string;
}
interface Passer {
  c: Character; lane: number; speed: number;
  /** 0.35: tầng lớp và thói quen; t = đếm giờ tới lần làm thói quen kế tiếp; pause = đang dừng lại bao lâu */
  cls?: PeopleClass; t: number; pause: number; buddy?: Passer;
}

export class StreetLife {
  readonly agents: Agent[] = [];
  /** Người qua đường không tên (đám đông theo giờ). */
  readonly crowd: Passer[] = [];
  /** Bật / tắt đám đông (test các phase cũ tắt để kết quả ổn định). */
  crowdEnabled = true;
  /** Phố dài hơn thì người qua đường nhiều hơn tương ứng (Phase 19). */
  crowdScale = 1;
  /** 0.34: độ đông của người qua đường (1 = như các bản trước). */
  calm = 1;
  /** Quầy đang lệch bao nhiêu so với chỗ gốc; khách quen ngồi ở quầy đi theo. */
  stallDX = 0;
  setStall(dx: number): void {
    if (dx === this.stallDX) return;
    this.stallDX = dx;
    if (this.synced) this.setClock(this.minute, this.kind, true);
  }
  nav: NavGrid | null = null;
  /** 0.35: bộ óc của cư dân (World gắn). */
  minds: Minds | null = null;
  /** 0.35: người qua đường thuộc các tầng lớp, mỗi nhóm một thói quen (bài kiểm tra cũ tắt đi: hình như cũ). */
  classesOn = true;
  /** 0.35: người đang đứng trên vỉa hè (khách xếp hàng, người đang trò chuyện) — người đi qua phải lách (World cung cấp). */
  obstacles: () => Pt[] = () => [];
  private passerId = 0;
  private minute = 9 * 60;
  private kind: Wx = "sunny";
  private synced = false;
  private crowdTimer = 2;
  private tex: Map<string, CharTextures> | null = null;
  private byId: Map<string, CharInfo>;

  constructor(chars: CharInfo[], private rig: Rig, private layer: Container, public worldWidth: number) {
    const byId = (this.byId = new Map(chars.map((c) => [c.id, c])));
    for (const s of STATIONED) {
      const c = new Character(byId.get(s.id)!, rig);
      c.wx = s.x; c.wy = s.y; c.dir = s.dir;
      c.tappable = s.tappable !== false;
      c.play(s.script[0][0]);
      this.agents.push({ c, script: s.script, step: 0, left: s.script[0][1], speed: 0, rest: 0 });
      layer.addChild(c);
    }
    for (const w of WALKERS) {
      const c = new Character(byId.get(w.id)!, rig);
      c.wx = w.x; c.wy = w.y; c.dir = w.dir;
      c.play("walk");
      this.agents.push({ c, step: 0, left: 0, speed: w.speed, rest: 0, lane: w.y });
      layer.addChild(c);
    }
  }

  setTextures(tex: Map<string, CharTextures>): void {
    this.tex = tex;
    for (const a of this.agents) a.c.setTextures(tex.get(a.c.info.id)!);
    this.applyPlayerLook();
    for (const p of this.crowd) p.c.setTextures(tex.get(p.c.info.id)!);
  }

  /** Người đi dọc vỉa hè phải dừng chờ ở x này không (đèn ở miệng đường nhánh — World cung cấp). */
  gate: ((x: number, dir: 1 | -1) => boolean) | null = null;

  get raining(): boolean { return isRain(this.kind); }

  // ------------------------------------------------------------------ lịch sinh hoạt (Phase 14)

  /**
   * Báo giờ + thời tiết hiện tại. Đổi ô lịch → nhân vật tự đi tới chỗ mới.
   * Giờ nhảy cóc (vào game, sang ngày, test) hoặc snap = true → đặt thẳng vào chỗ, không đi bộ.
   */
  setClock(minute: number, kind: Wx, snap = false): void {
    const jump = !this.synced || Math.abs(minute - this.minute) > 3;
    this.minute = minute;
    this.kind = kind;
    this.synced = true;
    const rain = isRain(kind), night = isNightForWalkers(minute);
    for (const a of this.agents) {
      const id = a.c.info.id;
      const slot = slotAt(id, minute);
      if (slot) {
        const sheltering = rain && !!slot.shelter && !slot.away;
        const key = slot.from + (sheltering ? ":s" : "") + (slot.away ? ":a" : "") + (slot.stall ? ":" + this.stallDX : "");
        if (key !== a.key) { a.key = key; this.assign(a, slot, sheltering, snap || jump); }
      } else if (!a.script) {
        // người qua đường có tên: che ô khi mưa; đêm thì về nhà (đi hết phố rồi ở lại ngoài khung)
        a.c.umbrella = rain;
        if ((snap || jump) && night) { a.c.wx = a.c.dir === 1 ? this.worldWidth + MARGIN + 40 : -MARGIN - 40; a.rest = 3; }
      }
    }
    if ((snap || jump) && !this.crowdEnabled) this.clearCrowd();
  }

  private assign(a: Agent, slot: Slot, sheltering: boolean, snap: boolean): void {
    const id = a.c.info.id, door = ROUTINES[id].door;
    const spot = sheltering ? slot.shelter! : slot;
    const off = slot.stall ? this.stallDX : 0;
    const goal = { x: spot.x + off, y: spot.y, dir: spot.dir, script: sheltering ? SHELTER : slot.script, away: !!slot.away };
    a.what = slot.away ? slot.what : sheltering ? "Trú mưa" : slot.what;
    if (snap || !this.nav) { a.path = undefined; a.goal = undefined; this.arrive(a, goal); return; }
    const c = a.c;
    if (a.away) { c.wx = door.x; c.wy = door.y; this.show(a, true); } // từ nhà bước ra
    const to = goal.away ? door : goal;
    const from = this.nav.free({ x: c.wx, y: c.wy });
    const path = this.nav.findPath(from, this.nav.free(to));
    a.path = [from, ...path, { x: to.x, y: to.y }]; // bước ra chỗ trống trước, rồi mới theo đường đã tìm
    a.goal = goal;
    c.umbrella = this.raining;
  }

  private show(a: Agent, on: boolean): void {
    a.away = !on;
    a.c.visible = on;
    a.c.tappable = on;
  }

  private arrive(a: Agent, g: NonNullable<Agent["goal"]>): void {
    const c = a.c;
    a.path = undefined;
    a.goal = undefined;
    c.umbrella = false;
    if (g.away) { this.show(a, false); return; }
    this.show(a, true);
    c.wx = g.x; c.wy = g.y; c.dir = g.dir;
    a.script = g.script;
    a.step = 0;
    a.left = g.script[0][1];
    c.play(g.script[0][0]);
  }

  /** Đi theo đường đã tìm. Trả về true khi tới nơi. */
  private follow(a: Agent, dt: number): boolean {
    const c = a.c, path = a.path!;
    let move = MOVE_SPEED * c.info.scale * (this.raining ? 1.25 : 1) * dt;
    while (path.length && move > 0) {
      const p = path[0], d = Math.hypot(p.x - c.wx, p.y - c.wy);
      if (d <= move) { c.wx = p.x; c.wy = p.y; move -= d; path.shift(); continue; }
      if (Math.abs(p.x - c.wx) > 2) c.dir = p.x > c.wx ? 1 : -1;
      c.wx += ((p.x - c.wx) / d) * move;
      c.wy += ((p.y - c.wy) / d) * move;
      move = 0;
    }
    return path.length === 0;
  }

  /** Người đi dọc phố: gặp vật cản phía trước thì lách sang làn trống gần nhất, qua rồi thì về làn cũ. */
  private steer(c: Character, lane: number, dt: number): void {
    const nav = this.nav;
    if (!nav) return;
    const ahead = c.wx + c.dir * 70;
    const y0 = nav.area.y0, y1 = nav.area.y1;
    const inside = (x: number) => x > nav.area.x0 && x < Math.min(nav.area.x1, nav.maxX);
    const obs = this.obstacles();
    const hit = (x: number, y: number) => (inside(x) && nav.blocked(x, y)) || obs.some((o) => Math.abs(o.x - x) < 48 && Math.abs(o.y - y) < 28);
    let want = lane;
    if (hit(ahead, c.wy)) {
      want = c.wy;
      for (let k = 1; k <= 5; k++) {
        const up = c.wy - k * 26, down = c.wy + k * 26;
        if (down <= y1 && !nav.blocked(ahead, down)) { want = down; break; }
        if (up >= y0 && !nav.blocked(ahead, up)) { want = up; break; }
      }
    } else if (hit(ahead, lane) || hit(c.wx, lane) || hit(c.wx - c.dir * 45, lane)) want = c.wy; // còn đi ngang vật cản → giữ làn đang đi, qua hẳn mới về làn cũ
    const dy = want - c.wy;
    if (Math.abs(dy) > 0.5) c.wy += Math.sign(dy) * Math.min(Math.abs(dy), 90 * dt);
  }

  // ------------------------------------------------------------------ đám đông

  private clearCrowd(): void {
    for (const p of this.crowd) { this.minds?.remove(p.c); this.layer.removeChild(p.c); p.c.destroy({ children: true }); }
    this.crowd.length = 0;
  }

  /** Thêm một người qua đường ở đầu phố (test có thể gọi trực tiếp). */
  spawnPasser(fromLeft = Math.random() < 0.5, clsId?: string, buddyOf?: Passer): Passer | null {
    if (!this.tex || (!buddyOf && this.crowd.length >= Math.round(CROWD_MAX * this.crowdScale * this.calm))) return null;
    const cls = this.classesOn ? (buddyOf?.cls ?? (clsId ? CLASSES.find((k) => k.id === clsId) : undefined) ?? pickClass(this.minute)) : undefined;
    const look = cls ? cls.looks[Math.floor(Math.random() * cls.looks.length)] : CROWD_LOOKS[Math.floor(Math.random() * CROWD_LOOKS.length)];
    const c = new Character(this.byId.get(look)!, this.rig);
    c.tappable = false;
    c.dir = fromLeft ? 1 : -1;
    c.wx = fromLeft ? -MARGIN + 40 : this.worldWidth + MARGIN - 40;
    let lane = 1690 + Math.floor(Math.random() * 4) * 26;
    if (buddyOf) { lane = buddyOf.lane >= 1742 ? buddyOf.lane - 26 : buddyOf.lane + 26; c.wx = buddyOf.c.wx - buddyOf.c.dir * 46; c.dir = buddyOf.c.dir; }
    c.wy = lane;
    c.setTextures(this.tex.get(look)!);
    c.play("walk");
    c.umbrella = this.raining;
    this.layer.addChild(c);
    const speed = buddyOf ? buddyOf.speed : cls ? cls.speed[0] + Math.random() * (cls.speed[1] - cls.speed[0]) : 92 + Math.random() * 40;
    const p: Passer = { c, lane, speed, cls, t: 6 + Math.random() * 14, pause: 0 };
    this.crowd.push(p);
    const m = this.minds?.add("p" + ++this.passerId, c, false);
    // người vội (đi ca, giao hàng) và người đang nghe điện thoại thì không dừng lại tán gẫu; người đi rao thì lo việc của mình
    if (m && cls && cls.habit !== "group" && cls.habit !== "stroll" && cls.habit !== "photo") { m.needs.social = 0; m.cool = 9999; }
    if (buddyOf) { p.buddy = buddyOf; buddyOf.buddy = p; }
    else if (cls?.habit === "group" && Math.random() < 0.55) this.spawnPasser(fromLeft, undefined, p); // đi thành cặp
    return p;
  }

  /** Thói quen của từng tầng lớp. Trả về true nếu người này đang dừng lại làm việc riêng. */
  private habit(p: Passer, dt: number): boolean {
    const cls = p.cls, c = p.c;
    if (!cls) return false;
    if (p.pause > 0) { p.pause -= dt; return true; }
    if (p.buddy && !this.crowd.includes(p.buddy)) p.buddy = undefined;
    // đi cặp: người đi sau chờ bạn mình khi bạn dừng lại
    if (p.buddy && p.buddy.pause > 0) { c.play("idle"); return true; }
    p.t -= dt;
    if (p.t > 0) return false;
    const say = (s: string, sec: number) => { const m = this.minds?.of(c); if (m && this.minds) this.minds.speak(m, s, sec); };
    const onScreen = c.wx > 0 && c.wx < this.worldWidth;
    if (cls.habit === "photo") { p.t = 18 + Math.random() * 20; if (onScreen) { p.pause = 3; c.play("idle"); say("Chụp một tấm làm kỷ niệm!", 2.6); return true; } }
    else if (cls.habit === "call") { p.t = 10 + Math.random() * 8; if (onScreen) { say(cls.lines![Math.floor(Math.random() * cls.lines!.length)], 2.8); if (Math.random() < 0.35) { p.pause = 2.5; c.play("idle"); return true; } } }
    else if (cls.habit === "sell") {
      p.t = 9 + Math.random() * 8;
      if (onScreen) {
        // gặp người thì dừng lại mời
        const near = [...this.crowd.map((q) => q.c), ...this.agents.filter((a) => !a.away && a.c.visible).map((a) => a.c)].find((o) => o !== c && Math.abs(o.wx - c.wx) < 110 && Math.abs(o.wy - c.wy) < 90);
        if (near) { p.pause = 3; c.dir = near.wx > c.wx ? 1 : -1; c.play("talk"); say("Mua xôi ăn sáng không con?", 2.8); return true; }
        say(cls.lines![Math.floor(Math.random() * cls.lines!.length)], 2.6);
      }
    } else if (cls.habit === "phone") { p.t = 14 + Math.random() * 14; if (onScreen && cls.lines && Math.random() < 0.6) say(cls.lines[Math.floor(Math.random() * cls.lines.length)], 2.4); }
    else p.t = 30;
    return false;
  }

  /** Bỏ một người qua đường (đã lên xe ôm…). */
  dropPasser(p: Passer): void {
    const i = this.crowd.indexOf(p);
    if (i < 0) return;
    if (p.buddy) p.buddy.buddy = undefined;
    this.layer.removeChild(p.c); p.c.destroy({ children: true }); this.crowd.splice(i, 1);
  }

  private updateCrowd(dt: number): void {
    if (!this.crowdEnabled) { if (this.crowd.length) this.clearCrowd(); return; }
    this.crowdTimer -= dt;
    if (this.crowdTimer <= 0) {
      this.crowdTimer = 1.5 + Math.random() * 2.5;
      if (this.crowd.length < Math.round(crowdTarget(this.minute, this.kind) * this.crowdScale * this.calm)) this.spawnPasser();
    }
    const rain = this.raining;
    for (let i = this.crowd.length - 1; i >= 0; i--) {
      const p = this.crowd[i], c = p.c;
      c.umbrella = rain;
      if (this.minds?.drive(c, dt, p.lane)) { c.update(dt); continue; }
      if (this.habit(p, dt)) { c.update(dt); continue; }
      if (this.gate?.(c.wx, c.dir)) { c.play("idle"); c.update(dt); continue; }
      c.play("walk");
      c.wx += c.dir * p.speed * c.info.scale * (rain ? 1.25 : 1) * dt;
      this.steer(c, p.lane, dt);
      c.update(dt);
      if ((c.dir === 1 && c.wx > this.worldWidth + MARGIN) || (c.dir === -1 && c.wx < -MARGIN)) {
        if (p.buddy) p.buddy.buddy = undefined;
        this.minds?.remove(c);
        this.layer.removeChild(c);
        c.destroy({ children: true });
        this.crowd.splice(i, 1);
      }
    }
  }

  // ------------------------------------------------------------------ mỗi khung hình

  update(dt: number): void {
    const night = isNightForWalkers(this.minute), rain = this.raining;
    for (const a of this.agents) {
      const c = a.c;
      if (a.away) continue;
      if (c.talkMode) {
        // đang trò chuyện với người chơi: đứng lại, ngưng kịch bản
        if (!a.script || a.path) c.play("idle");
        else if (c.anim === "wave" || c.anim === "talk" || c.anim === "serve" || c.anim === "brew") c.play("idle");
      } else if (a.path && a.goal) {
        // đang đổi chỗ theo lịch
        if (c.reacting > 0) c.play("idle");
        else { c.play("walk"); if (this.follow(a, dt)) this.arrive(a, a.goal); }
      } else if (a.script && a.hold?.()) {
        // người chơi đang điều khiển nhân vật này
      } else if (a.script) {
        a.left -= dt;
        if (a.left <= 0) {
          a.step = (a.step + 1) % a.script.length;
          a.left = a.script[a.step][1];
          c.play(a.script[a.step][0]);
        }
      } else if (c.reacting > 0) {
        c.play("idle");                       // dừng lại chào khi được chạm
      } else if (a.rest > 0) {
        if (!night) { a.rest -= dt; if (a.rest <= 0) c.dir = c.dir === 1 ? -1 : 1; } // đêm: ở nhà, sáng mới ra
      } else {
        if (this.minds?.drive(c, dt, a.lane ?? c.wy)) { c.update(dt); continue; } // 0.35: đang trò chuyện / đi mua đồ / ghé quầy
        if (this.gate?.(c.wx, c.dir)) { c.play("idle"); c.update(dt); continue; } // chờ đèn ở miệng đường nhánh
        c.play("walk");
        c.wx += c.dir * a.speed * c.info.scale * (rain ? 1.25 : 1) * dt;
        if (a.lane !== undefined) this.steer(c, a.lane, dt);
        if ((c.dir === 1 && c.wx > this.worldWidth + MARGIN) || (c.dir === -1 && c.wx < -MARGIN)) a.rest = 2 + Math.random() * 4;
      }
      c.update(dt);
    }
    this.updateCrowd(dt);
  }

  /** Nhân vật tại toạ độ phố (ưu tiên người đứng gần camera hơn). */
  characterAt(wx: number, wy: number): Character | null {
    let best: Character | null = null;
    for (const { c } of this.agents) {
      if (!c.tappable) continue;
      const s = c.size;
      const top = c.wy - (c.anim === "sit" || c.anim === "fix" ? 270 : 315) * s;
      if (Math.abs(wx - c.wx) <= 62 * s && wy <= c.wy + 6 && wy >= top && (!best || c.wy > best.wy)) best = c;
    }
    return best;
  }

  agent(id: string): Agent | undefined {
    if (id === "player") return this.agents[0]; // chủ quầy luôn là người đầu tiên (hình có thể là player hoặc player_f)
    return this.agents.find((a) => a.c.info.id === id);
  }

  /** Bộ hình của chủ quầy: "player" (nam) hoặc "player_f" (nữ). */
  playerLook = "player";
  setPlayerLook(id: string): void { this.playerLook = this.byId.has(id) ? id : "player"; this.applyPlayerLook(); }
  private applyPlayerLook(): void {
    const me = this.agents[0]?.c, info = this.byId.get(this.playerLook), t = this.tex?.get(this.playerLook);
    if (me && info && t && (me.info.id !== this.playerLook || true)) me.setLook(info, t);
  }

  /** Người đứng tại chỗ (trừ chủ quầy) — là vật cản trên vỉa hè. */
  stationedSpots(): { x: number; y: number }[] {
    return this.agents.filter((a, i) => a.script && i !== 0).map((a) => ({ x: a.c.wx, y: a.c.wy }));
  }

  get(id: string): Character | undefined {
    return this.agents.find((a) => a.c.info.id === id)?.c;
  }

  /** Ảnh chụp trạng thái — cho test. */
  snapshot() {
    return this.agents.map(({ c, script, away, what, path }) => ({
      id: c.info.id, name: c.info.name, x: c.wx, y: c.wy, dir: c.dir, anim: c.anim, face: c.faceShown, z: c.zIndex,
      stationed: !!script, reacting: c.reacting > 0, pose: { ...c.pose }, parts: Object.keys(c.info.parts).length, inLayer: c.parent === this.layer,
      away: !!away, what: what ?? "", moving: !!path, umbrella: c.umbrellaShown,
    }));
  }

  crowdSnapshot() {
    return this.crowd.map(({ c, lane, cls, pause, buddy }) => ({ id: c.info.id, x: c.wx, y: c.wy, lane, dir: c.dir, umbrella: c.umbrellaShown, cls: cls?.id ?? null, habit: cls?.habit ?? null, paused: pause > 0, buddy: !!buddy }));
  }
}
