import type { Container } from "pixi.js";
import { Character, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { NavGrid, Pt } from "./Nav";

/** 0.101.100: phục vụ bàn ngoài phố (Tâm) — đứng chờ cạnh xe, đi thật ra bàn mang món / dọn ly rồi về chỗ. */
export const WAITER_SPEED = 230;
/** Bị người khác chắn quá bấy nhiêu giây thì cứ đi (khỏi kẹt giữa phố). */
const PUSH = 1.2;

export class Waiter {
  readonly c: Character;
  private path: Pt[] = [];
  private arrive: (() => void) | null = null;
  private stuck = 0;
  private workT = 0;
  private on = false;
  /** Chỗ đứng chờ (World cập nhật theo chỗ đặt quầy). */
  home: Pt = { x: 0, y: 0 };
  canStep: (c: Character, x: number, y: number) => boolean = () => true;

  constructor(info: CharInfo, rig: Rig, layer: Container, private nav: NavGrid) {
    this.c = new Character(info, rig);
    this.c.label = "waiter";
    this.c.tappable = false;
    this.c.visible = false;
    layer.addChild(this.c);
  }
  setTextures(tex: Map<string, CharTextures>): void { const t = tex.get(this.c.info.id); if (t) this.c.setTextures(t); }

  get shown(): boolean { return this.on; }
  /** Đang đi mang món / dọn bàn (chưa nhận việc mới được). */
  get busy(): boolean { return !!this.arrive || this.workT > 0; }

  show(on: boolean): void {
    if (on === this.on) return;
    this.on = on; this.c.visible = on;
    this.path = []; this.arrive = null; this.workT = 0;
    if (on) { this.c.wx = this.home.x; this.c.wy = this.home.y; this.c.dir = 1; this.c.play("idle"); }
  }
  /** Đi tới chỗ `to`, tới nơi thì làm việc `done`. carry = cầm ly trên tay lúc đi. */
  go(to: Pt, done: () => void, carry: boolean): void {
    this.arrive = done;
    this.c.cup = carry ? 1 : 0;
    this.route(to);
  }
  private route(to: Pt): void {
    const from = { x: this.c.wx, y: this.c.wy }, goal = this.nav.free(to);
    const p = this.nav.findPath(from, goal);
    this.path = p.length ? p : [goal];
    this.stuck = 0;
  }

  update(dt: number, rain: boolean): void {
    if (!this.on) return;
    const c = this.c;
    c.umbrella = rain;
    if (this.workT > 0) {
      this.workT -= dt;
      if (this.workT <= 0) this.c.play("idle");
    } else if (this.path.length) {
      let left = WAITER_SPEED * dt;
      const x0 = c.wx, y0 = c.wy;
      while (left > 0 && this.path.length) {
        const t = this.path[0], d = Math.hypot(t.x - c.wx, t.y - c.wy), k = d <= left ? 1 : left / d;
        const nx = c.wx + (t.x - c.wx) * k, ny = c.wy + (t.y - c.wy) * k;
        if (this.stuck < PUSH && !this.canStep(c, nx, ny)) { this.stuck += dt; break; }
        if (Math.abs(t.x - c.wx) > 2) c.dir = t.x > c.wx ? 1 : -1;
        c.wx = nx; c.wy = ny; left -= d;
        if (k === 1) { this.path.shift(); this.stuck = 0; }
      }
      c.play(c.wx !== x0 || c.wy !== y0 ? "walk" : "idle");
      if (!this.path.length) {
        if (this.arrive) { const f = this.arrive; this.arrive = null; c.cup = 0; c.play("serve"); this.workT = 0.7; f(); }
        else { c.dir = 1; c.play("idle"); }
      }
    } else if (Math.hypot(this.home.x - c.wx, this.home.y - c.wy) > 12) this.route(this.home);
    else if (c.anim !== "idle") c.play("idle");
    c.update(dt);
  }
}
