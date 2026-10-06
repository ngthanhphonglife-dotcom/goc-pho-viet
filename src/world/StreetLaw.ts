import { Container, Graphics, Sprite, Text, type Texture } from "pixi.js";
import { Character, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { NavGrid, Pt } from "./Nav";
import type { VehicleMeta } from "./Traffic";

/**
 * Cảnh xử lý vi phạm ngay trên phố (Phase 32): người / xe vi phạm có dấu "!" và tên lỗi,
 * người của lực lượng phụ trách đi bộ tới, làm việc vài giây, kết quả hiện ngay tại chỗ rồi ai về việc nấy.
 * Chỉ lo phần hình; ai vi phạm, bị xử lý ra sao do Boot (core/Law) quyết định.
 */
export type SceneStage = "notice" | "coming" | "handling" | "leaving";
export interface SceneAsk { who: string; label: string; officer: string; look?: string; veh?: string; agent?: Character | null; x?: number }
interface Scene {
  ask: SceneAsk; stage: SceneStage; timer: number; x: number; y: number;
  officer: Character; path: Pt[]; mark: Container; text: Text; plate: Graphics;
  actor?: Character; car?: Sprite; carDir: number; result: string;
}
const SPEED = 150, EDGE = 220;
/** Mép vỉa hè sát lòng đường (chỗ xe đậu sai) và làn người đứng. */
export const KERB_Y = 1938, WALK_Y = 1760;

export class StreetLaw {
  enabled = true;
  nav: NavGrid | null = null;
  /** Lực lượng đã tới nơi: Boot xử lý rồi trả về lời kết để hiện tại chỗ. */
  onHandle: (who: string) => { text: string; fine: boolean } = () => ({ text: "", fine: false });
  /** Cảnh đã xong (lực lượng rời đi). */
  onDone: (who: string) => void = () => {};
  /** Chỗ quầy đang đứng — không dựng cảnh đè lên quầy. */
  stallX = 0;
  private scene: Scene | null = null;
  private tex: Map<string, CharTextures> | null = null;
  private veh = new Map<string, Texture>();
  private vehMeta: Record<string, VehicleMeta> = {};
  private rs = 1;
  private byId: Map<string, CharInfo>;

  constructor(chars: CharInfo[], private rig: Rig, private layer: Container, public worldWidth: number) { this.byId = new Map(chars.map((c) => [c.id, c])); }

  setTextures(tex: Map<string, CharTextures>, veh: Map<string, Texture>, meta: Record<string, VehicleMeta>, rs: number): void {
    this.tex = tex; this.veh = veh; this.vehMeta = meta; this.rs = rs;
    const s = this.scene;
    if (!s) return;
    s.officer.setTextures(tex.get(s.ask.officer)!);
    if (s.actor && s.ask.look) s.actor.setTextures(tex.get(s.ask.look)!);
    if (s.car && s.ask.veh) s.car.texture = veh.get(s.ask.veh)!;
    this.place(s);
  }

  get busy(): boolean { return !!this.scene; }
  get state() { const s = this.scene; return s ? { who: s.ask.who, stage: s.stage, x: s.x, y: s.y, officer: { id: s.ask.officer, x: s.officer.wx, y: s.officer.wy, anim: s.officer.anim }, label: s.text.text, result: s.result, car: !!s.car, actor: s.actor?.info.id ?? null, markVisible: s.mark.visible } : null; }

  private mk(look: string): Character | null {
    const info = this.byId.get(look), t = this.tex?.get(look);
    if (!info || !t) return null;
    const c = new Character(info, this.rig);
    c.tappable = false;
    c.setTextures(t);
    this.layer.addChild(c);
    return c;
  }

  /** Chọn chỗ dựng cảnh: trong tầm phố, tránh quầy. */
  spot(pref?: number): number {
    const lo = 420, hi = Math.max(lo + 200, this.worldWidth - 420);
    for (let i = 0; i < 12; i++) {
      const x = pref !== undefined && i === 0 ? pref : lo + Math.random() * (hi - lo);
      if (Math.abs(x - this.stallX) > 420 && x >= lo && x <= hi) return x;
    }
    return this.stallX > (lo + hi) / 2 ? lo + 200 : hi - 200;
  }

  /** Dựng một cảnh (mỗi lúc chỉ một cảnh). */
  start(ask: SceneAsk): boolean {
    if (!this.enabled || this.scene || !this.tex) return false;
    const officer = this.mk(ask.officer);
    if (!officer) return false;
    let x: number, y: number, actor: Character | undefined, car: Sprite | undefined;
    if (ask.agent) { x = ask.agent.wx; y = ask.agent.wy; }
    else if (ask.veh && this.veh.get(ask.veh)) {
      x = this.spot(ask.x); y = KERB_Y;
      car = new Sprite(this.veh.get(ask.veh)!);
      car.label = "law:veh";
      this.layer.addChild(car);
    } else {
      x = this.spot(ask.x); y = WALK_Y;
      actor = this.mk(ask.look ?? "kh_vp1") ?? undefined;
      if (actor) { actor.wx = x; actor.wy = y; actor.dir = 1; actor.play("idle"); }
    }
    const fromLeft = x < this.worldWidth / 2;
    officer.wx = fromLeft ? -EDGE : this.worldWidth + EDGE;
    officer.wy = WALK_Y - 18;
    officer.dir = fromLeft ? 1 : -1;
    const mark = new Container();
    mark.zIndex = 9100;
    const plate = new Graphics(), text = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 44, fill: 0xffffff } });
    text.anchor.set(0.5);
    mark.addChild(plate, text);
    this.layer.addChild(mark);
    const s: Scene = { ask, stage: "notice", timer: 2.2, x, y, officer, path: [], mark, text, plate, actor, car, carDir: 1, result: "" };
    this.scene = s;
    this.label(s, "! " + ask.label, 0xb3261e);
    this.place(s);
    return true;
  }

  private label(s: Scene, t: string, color: number): void {
    s.text.text = t;
    s.text.scale.set(0.62 * this.rs);
    const w = s.text.width + 28 * this.rs, h = s.text.height + 14 * this.rs;
    s.plate.clear().roundRect(-w / 2, -h / 2, w, h, 12 * this.rs).fill({ color, alpha: 0.94 }).stroke({ color: 0xffffff, width: 3 * this.rs });
  }

  private place(s: Scene): void {
    const rs = this.rs;
    if (s.car && s.ask.veh) {
      const m = this.vehMeta[s.ask.veh];
      s.car.anchor.set(m.ax, m.ay);
      s.car.scale.set(s.carDir, 1);
      s.car.position.set(s.x * rs, s.y * rs);
      s.car.zIndex = s.y;
    }
    const top = s.car ? 210 : 350;
    s.mark.position.set(s.x * rs, (s.y - top) * rs);
  }

  private route(s: Scene, to: Pt): void {
    const nav = this.nav, c = s.officer;
    if (!nav) { s.path = [to]; return; }
    const from = nav.free({ x: Math.max(0, Math.min(this.worldWidth, c.wx)), y: c.wy });
    s.path = [from, ...nav.findPath(from, nav.free(to)), to];
  }
  private walk(s: Scene, dt: number): boolean {
    const c = s.officer;
    let move = SPEED * dt;
    while (s.path.length && move > 0) {
      const p = s.path[0], d = Math.hypot(p.x - c.wx, p.y - c.wy);
      if (d <= move) { c.wx = p.x; c.wy = p.y; move -= d; s.path.shift(); continue; }
      if (Math.abs(p.x - c.wx) > 2) c.dir = p.x > c.wx ? 1 : -1;
      c.wx += ((p.x - c.wx) / d) * move;
      c.wy += ((p.y - c.wy) / d) * move;
      move = 0;
    }
    return s.path.length === 0;
  }

  update(dt: number): void {
    const s = this.scene;
    if (!s) return;
    const o = s.officer;
    if (s.stage === "notice") {
      s.timer -= dt;
      s.mark.scale.set(1 + 0.06 * Math.sin(s.timer * 9));
      if (s.timer <= 0) { s.stage = "coming"; s.mark.scale.set(1); this.route(s, { x: s.x + (o.wx < s.x ? -86 : 86), y: s.car ? WALK_Y + 60 : s.y - 4 }); }
    } else if (s.stage === "coming") {
      o.play("walk");
      if (this.walk(s, dt)) {
        s.stage = "handling"; s.timer = 4.2;
        o.dir = o.wx < s.x ? 1 : -1;
        o.play("talk");
        if (s.actor) s.actor.dir = o.wx < s.x ? -1 : 1;
        const r = this.onHandle(s.ask.who);
        s.result = r.text;
        this.label(s, s.result || s.ask.label, r.fine ? 0x1f5c4a : 0xb7791f);
      }
    } else if (s.stage === "handling") {
      s.timer -= dt;
      if (s.timer <= 0) {
        s.stage = "leaving";
        s.mark.visible = false;
        const right = o.wx > this.worldWidth / 2;
        this.route(s, { x: right ? this.worldWidth + EDGE : -EDGE, y: WALK_Y - 18 });
        s.path = [s.path[s.path.length - 1]]; // đi thẳng ra đầu phố
        if (s.actor) s.actor.dir = right ? -1 : 1;
      }
    } else {
      o.play("walk");
      const gone = this.walk(s, dt);
      // xe dời đi, người vi phạm đi tiếp
      if (s.car) { s.x += 260 * dt * s.carDir; s.car.position.x = s.x * this.rs; }
      if (s.actor) { s.actor.play("walk"); s.actor.wx += s.actor.dir * 110 * dt; s.actor.update(dt); }
      if (gone) { const who = s.ask.who; this.clear(); this.onDone(who); return; }
    }
    o.update(dt);
    if (s.actor && s.stage !== "leaving") s.actor.update(dt);
  }

  /** Dọn cảnh ngay (về menu, đổi ngày, tắt). */
  clear(): void {
    const s = this.scene;
    if (!s) return;
    this.scene = null;
    for (const d of [s.officer, s.actor, s.car, s.mark]) if (d) { this.layer.removeChild(d); d.destroy({ children: true }); }
  }
}
