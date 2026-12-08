import type { Container } from "pixi.js";
import { Character, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { NavGrid, Pt } from "./Nav";

/**
 * Lực lượng tuần tra / kiểm tra trên phố (Phase 18):
 *  - Cảnh sát giao thông đứng điều tiết giờ cao điểm (06:45–08:30, 16:30–18:30).
 *  - Công an phường đi tuần dọc phố lúc 09:00 và 20:00, dừng nhìn quầy một chút.
 *  - Trật tự đô thị ghé quầy 10:00 và 15:30 kiểm tra việc dùng vỉa hè.
 *  - Cán bộ y tế phường ghé 14:00 vào các ngày chia 5 dư 3 (Ngày 3, 8, 13…) kiểm tra an toàn thực phẩm.
 */
const CX = 1080;
type Wx = "sunny" | "cloudy" | "lightRain" | "heavyRain";
export type OfficerId = "csgt" | "congan" | "tratu" | "yte";
type Mode = "away" | "toPost" | "post" | "pass" | "pause" | "toStall" | "inspect" | "leave";
interface Officer { id: OfficerId; c: Character; mode: Mode; path: Pt[]; timer: number; paused: boolean }

export const STALL_SPOT = { x: CX + 560, y: 1724 }; // trước quầy, tránh chỗ Mai ngồi và hàng khách
export const CSGT_POST = { x: 2560, y: 1768 };
const H = (h: number, m = 0) => h * 60 + m;
export const CSGT_SHIFTS: [number, number][] = [[H(6, 45), H(8, 30)], [H(16, 30), H(18, 30)]];
export const ROUNDS: { id: OfficerId; at: number; kind: "pass" | "inspect"; day?: (day: number) => boolean }[] = [
  { id: "congan", at: H(9), kind: "pass" },
  { id: "tratu", at: H(10), kind: "inspect" },
  { id: "yte", at: H(14), kind: "inspect", day: (d) => d % 5 === 3 },
  { id: "tratu", at: H(15, 30), kind: "inspect" },
  { id: "congan", at: H(20), kind: "pass" },
];
const SPEED = 118;
const EDGE = 200;

export class Patrol {
  enabled = true;
  nav: NavGrid | null = null;
  /** Người kiểm tra đã tới trước quầy — Boot chạy hội thoại rồi gọi release(id). */
  onInspect: (id: "tratu" | "yte") => void = () => {};
  private officers: Officer[] = [];
  private minute = 9 * 60;
  private day = 1;
  private synced = false;
  private raining = false;

  /** Quầy đang lệch bao nhiêu so với chỗ gốc (Phase 19) — người kiểm tra tới đúng chỗ quầy đang đứng. */
  stallDX = 0;
  constructor(chars: CharInfo[], rig: Rig, layer: Container, public worldWidth: number) {
    const byId = new Map(chars.map((c) => [c.id, c]));
    for (const id of ["csgt", "congan", "tratu", "yte"] as OfficerId[]) {
      const info = byId.get(id);
      if (!info) continue;
      const c = new Character(info, rig);
      c.tappable = false;
      c.visible = false;
      layer.addChild(c);
      this.officers.push({ id, c, mode: "away", path: [], timer: 0, paused: false });
    }
  }

  setTextures(tex: Map<string, CharTextures>): void {
    for (const o of this.officers) o.c.setTextures(tex.get(o.id)!);
  }

  private get(id: OfficerId): Officer | undefined { return this.officers.find((o) => o.id === id); }
  private onDuty(minute: number): boolean { return CSGT_SHIFTS.some(([a, b]) => minute >= a && minute < b); }

  private enter(o: Officer, fromLeft: boolean, y: number): void {
    o.c.wx = fromLeft ? -EDGE : this.worldWidth + EDGE;
    o.c.wy = y;
    o.c.dir = fromLeft ? 1 : -1;
    o.c.visible = true;
  }
  private route(o: Officer, to: Pt): void {
    const nav = this.nav;
    if (!nav) { o.path = [to]; return; }
    const from = nav.free({ x: o.c.wx, y: o.c.wy });
    o.path = [from, ...nav.findPath(from, nav.free(to)), to];
  }
  private hide(o: Officer): void { o.mode = "away"; o.c.visible = false; o.path = []; }

  /** Bắt đầu một lượt (test có thể gọi trực tiếp). */
  start(id: OfficerId, kind: "pass" | "inspect" | "post"): boolean {
    const o = this.get(id);
    if (!o || !this.enabled || o.mode !== "away") return false;
    if (kind === "post") { this.enter(o, false, CSGT_POST.y); this.route(o, CSGT_POST); o.mode = "toPost"; }
    else if (kind === "pass") { this.enter(o, true, 1742); this.route(o, { x: STALL_SPOT.x + this.stallDX - 90, y: 1700 }); o.mode = "pass"; }
    else { this.enter(o, true, 1742); this.route(o, { x: STALL_SPOT.x + this.stallDX, y: STALL_SPOT.y }); o.mode = "toStall"; }
    return true;
  }

  /** Kiểm tra xong: người kiểm tra rời đi. */
  release(id: OfficerId): void {
    const o = this.get(id);
    if (!o || o.mode !== "inspect") return;
    this.route(o, { x: this.worldWidth + EDGE, y: 1742 });
    o.mode = "leave";
  }

  setClock(minute: number, day: number, kind: Wx): void {
    const jump = !this.synced || day !== this.day || Math.abs(minute - this.minute) > 3;
    const prev = this.minute;
    this.minute = minute; this.day = day; this.synced = true;
    this.raining = kind === "lightRain" || kind === "heavyRain";
    if (!this.enabled) { for (const o of this.officers) if (o.mode !== "away") this.hide(o); return; }
    const csgt = this.get("csgt");
    if (jump) {
      // giờ nhảy cóc: bỏ các lượt đang dở; cảnh sát giao thông đứng sẵn ở chốt nếu đang trong ca
      for (const o of this.officers) this.hide(o);
      if (csgt && this.onDuty(minute)) { csgt.c.wx = CSGT_POST.x; csgt.c.wy = CSGT_POST.y; csgt.c.dir = 1; csgt.c.visible = true; csgt.mode = "post"; csgt.timer = 0; }
      return;
    }
    if (csgt) {
      if (this.onDuty(minute) && csgt.mode === "away") this.start("csgt", "post");
      else if (!this.onDuty(minute) && (csgt.mode === "post" || csgt.mode === "toPost")) { this.route(csgt, { x: this.worldWidth + EDGE, y: CSGT_POST.y }); csgt.mode = "leave"; }
    }
    for (const r of ROUNDS) if (prev < r.at && minute >= r.at && (!r.day || r.day(day))) this.start(r.id, r.kind);
  }

  private walk(o: Officer, dt: number): boolean {
    const c = o.c;
    let move = SPEED * (this.raining ? 1.2 : 1) * dt;
    while (o.path.length && move > 0) {
      const p = o.path[0], d = Math.hypot(p.x - c.wx, p.y - c.wy);
      if (d <= move) { c.wx = p.x; c.wy = p.y; move -= d; o.path.shift(); continue; }
      if (Math.abs(p.x - c.wx) > 2) c.dir = p.x > c.wx ? 1 : -1;
      c.wx += ((p.x - c.wx) / d) * move;
      c.wy += ((p.y - c.wy) / d) * move;
      move = 0;
    }
    return o.path.length === 0;
  }

  update(dt: number): void {
    for (const o of this.officers) {
      if (o.mode === "away") continue;
      const c = o.c;
      c.umbrella = this.raining && o.id !== "csgt" && o.mode !== "inspect";
      if (o.mode === "post") {
        o.timer -= dt;
        if (o.timer <= 0) { o.timer = c.anim === "wave" ? 2.6 : 1.8; c.play(c.anim === "wave" ? "idle" : "wave"); }
      } else if (o.mode === "pause") {
        c.play("idle");
        o.timer -= dt;
        if (o.timer <= 0) { this.route(o, { x: this.worldWidth + EDGE, y: 1742 }); o.mode = "leave"; }
      } else if (o.mode === "inspect") {
        c.play("talk");
      } else {
        c.play("walk");
        if (this.walk(o, dt)) {
          if (o.mode === "toPost") { o.mode = "post"; o.timer = 0; c.dir = 1; c.play("idle"); }
          else if (o.mode === "pass") { o.mode = "pause"; o.timer = 2.5; c.dir = 1; }
          else if (o.mode === "toStall") { o.mode = "inspect"; c.dir = 1; this.onInspect(o.id as "tratu" | "yte"); }
          else this.hide(o);
        }
      }
      c.update(dt);
    }
  }

  /** Phase 81: chế độ hiện tại của từng người (phố nhìn chéo hiện theo). */
  get modes(): Record<string, string> { const o: Record<string, string> = {}; for (const x of this.officers) o[x.id] = this.enabled ? x.mode : "away"; return o; }
  snapshot() { return this.officers.map((o) => ({ id: o.id, mode: o.mode, x: o.c.wx, y: o.c.wy, visible: o.c.visible, anim: o.c.anim, umbrella: o.c.umbrellaShown })); }
}
