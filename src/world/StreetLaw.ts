import { Container, Graphics, Sprite, Text, type Texture } from "pixi.js";
import { Character, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { NavGrid, Pt } from "./Nav";
import { dressWheels, wheelRadius, type VehicleMeta } from "./Traffic";

/**
 * Cảnh các lực lượng làm việc ngay trên phố (Phase 32–33).
 *  - "law": người / xe vi phạm có biển đỏ ghi tên lỗi; lực lượng phụ trách tới bằng XE RIÊNG của mình (Phase 33), xuống xe, làm việc, kết quả hiện tại chỗ, rồi lên xe rời đi.
 *  - "work": xe công vụ tới một chỗ để làm việc (cấp cứu, chữa cháy, sửa điện, kiểm tra) rồi rời đi.
 *  - "patrol": xe tuần tra chạy chậm dọc phố, không dừng.
 * Chỉ lo phần hình; ai vi phạm, bị xử lý ra sao do Boot (core/Law, core/Forces) quyết định.
 */
export type SceneStage = "arrive" | "notice" | "driving" | "coming" | "handling" | "returning" | "leaving";
export interface SceneAsk {
  who: string; label: string; officer: string; mode?: "law" | "work" | "patrol";
  look?: string; veh?: string; agent?: Character | null; x?: number;
  /** xe của lực lượng (không ghi = đi bộ tới như Phase 32) và màu đèn nóc chớp */ ride?: string; beacon?: number;
  /** xe đang chạy bị yêu cầu tấp vào lề: vị trí hiện tại và đã dừng hẳn chưa */ live?: { x: () => number | null; y: () => number; stopped: () => boolean };
  /** số giây làm việc tại chỗ */ stay?: number;
  /** 0.33.1 — loại lỗi (để diễn hoạt cảnh riêng: xả rác, băng qua đường, gây ồn) */ kind?: string;
  /** xe ưu tiên đang làm nhiệm vụ khẩn cấp: không dừng đèn đỏ, có còi và đèn hai màu */ emergency?: boolean;
  /** người cần giúp ngồi tại chỗ (cấp cứu) — được đưa lên xe khi xong */ patient?: string;
  /** khói bốc lên tại chỗ cho tới khi xử lý xong (chữa cháy) */ fx?: "smoke";
}
interface Scene {
  ask: SceneAsk; stage: SceneStage; timer: number; x: number; y: number; mode: "law" | "work" | "patrol";
  officer: Character; path: Pt[]; mark: Container; text: Text; plate: Graphics;
  actor?: Character; car?: Sprite; carDir: number; result: string;
  ride?: Sprite; rideX: number; rideY: number; lamp?: Graphics; blink: number;
  /** bánh xe quay của xe lực lượng và xe vi phạm */ rideW: { wheels?: Sprite[]; overs?: Sprite[] }; carW: { wheels?: Sprite[]; overs?: Sprite[] }; lastRide?: number; lastCar?: number;
  prop?: Graphics; patient?: Character; fxT: number;
  /** chỗ xảy ra vi phạm (xe / người đang trên đường tới đó) */ homeX: number; homeY: number; wait?: number;
}
const SPEED = 150, EDGE = 220, DRIVE = 360, CRAWL = 190;
/** Mép vỉa hè sát lòng đường (chỗ xe đậu sai), làn người đứng, và làn xe công vụ chạy tới. */
export const KERB_Y = 1938, WALK_Y = 1760, SERVICE_Y = 1972;
/** 0.101.103: xe lực lượng và xe vi phạm chạy sang phải nên đi ở làn dưới (đúng chiều), gần tới chỗ mới tấp vào lề trên. */
const DRIVE_Y = 2130, PULL = 420;
/** Đèn nóc nằm ở đâu trên ảnh xe (tỉ lệ ngang, dọc). Xe không có đèn nóc thì không chớp. */
const BEACON: Record<string, [number, number]> = { congan_car: [0.46, 0.045], qltt_car: [0.46, 0.045], ambulance: [0.645, 0.05], firetruck: [0.752, 0.105], csgt_moto: [0.075, 0.345] };

export class StreetLaw {
  enabled = true;
  nav: NavGrid | null = null;
  /** Lực lượng đã tới nơi: Boot xử lý rồi trả về lời kết để hiện tại chỗ. */
  onHandle: (who: string) => { text: string; fine: boolean } = () => ({ text: "", fine: false });
  /** Làm việc xong, bắt đầu rời đi (Boot thả xe đang bị giữ). */
  onLeave: (who: string) => void = () => {};
  /** Cảnh đã xong (lực lượng rời hẳn). */
  onDone: (who: string) => void = () => {};
  /** Các chỗ có đèn trên phố: xe công vụ không khẩn cấp phải dừng khi đèn đỏ (World cung cấp). */
  stops: () => { x: number; red: boolean }[] = () => [];
  /** Phát hiệu ứng tại chỗ (khói, nốt nhạc) và còi xe ưu tiên — Boot nối với Vfx / Sfx. */
  onFx: (kind: "smoke" | "spark", x: number, y: number) => void = () => {};
  onSiren: () => void = () => {};
  /** 0.34: người / xe vi phạm đi tới chỗ đó rồi mới bị nhắc, xong việc thì đi khuất hẳn mới dọn cảnh (không tự nhiên hiện ra / biến mất). Bài kiểm tra cũ tắt đi. */
  walkIn = true;
  /** Một điểm trên phố có đang nằm trong khung nhìn không (World cung cấp). */
  inView: (x: number) => boolean = () => false;
  /** Chỗ quầy đang đứng — không dựng cảnh đè lên quầy. */
  stallX = 0;
  /** Số cảnh đã dựng (cho test). */
  count = 0;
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
    if (s.ride && s.ask.ride) s.ride.texture = veh.get(s.ask.ride)!;
    this.place(s);
  }

  get busy(): boolean { return !!this.scene; }
  get state() {
    const s = this.scene;
    return s ? { who: s.ask.who, mode: s.mode, stage: s.stage, x: s.x, y: s.y, officer: { id: s.ask.officer, x: s.officer.wx, y: s.officer.wy, anim: s.officer.anim, visible: s.officer.visible }, label: s.text.text, result: s.result,
      car: !!s.car, actor: s.actor?.info.id ?? null, actorAt: s.actor ? { x: s.actor.wx, y: s.actor.wy, anim: s.actor.anim } : null, prop: !!s.prop && s.prop.visible, patient: s.patient ? { id: s.patient.info.id, visible: s.patient.visible, anim: s.patient.anim } : null, emergency: !!s.ask.emergency, markVisible: s.mark.visible, ride: s.ride ? { id: s.ask.ride!, x: s.rideX, y: s.rideY, lamp: !!s.lamp } : null, live: !!s.ask.live } : null;
  }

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
    const mode = ask.mode ?? "law";
    let x: number, y: number, actor: Character | undefined, car: Sprite | undefined;
    if (ask.live) { const lx = ask.live.x(); if (lx === null) { this.drop(officer); return false; } x = lx; y = ask.live.y(); }
    else if (ask.agent) { x = ask.agent.wx; y = ask.agent.wy; }
    else if (mode !== "law") { x = ask.x !== undefined ? ask.x : this.spot(); y = WALK_Y; }
    else if (ask.veh && this.veh.get(ask.veh)) {
      x = this.spot(ask.x); y = KERB_Y;
      car = new Sprite(this.veh.get(ask.veh)!);
      car.label = "law:veh";
      this.layer.addChild(car);
    } else {
      x = this.spot(ask.x); y = WALK_Y;
      actor = this.mk(ask.look ?? "kh_vp1") ?? undefined;
      // băng qua đường sai chỗ: đứng dưới lòng đường sát lề; các lỗi khác: đứng trên vỉa hè
      if (actor) { actor.wx = x; actor.wy = ask.kind === "jaywalk" ? KERB_Y - 58 : y; actor.dir = 1; actor.play(ask.kind === "noise" ? "talk" : "idle"); }
    }
    let prop: Graphics | undefined, patient: Character | undefined;
    if (mode === "law" && ask.kind === "litter") {
      // xả rác: ly nhựa và giấy vụn nằm dưới chân
      prop = new Graphics();
      prop.zIndex = y + 2;
      this.layer.addChild(prop);
    }
    if (mode === "work" && ask.patient) {
      patient = this.mk(ask.patient) ?? undefined;
      if (patient) { patient.wx = x; patient.wy = WALK_Y; patient.dir = -1; patient.play("sit", "sad"); }
    }
    let ride: Sprite | undefined, lamp: Graphics | undefined;
    if (ask.ride && this.veh.get(ask.ride)) {
      ride = new Sprite(this.veh.get(ask.ride)!);
      ride.label = "law:ride";
      this.layer.addChild(ride);
      if (ask.beacon !== undefined) { lamp = new Graphics(); lamp.zIndex = 9050; this.layer.addChild(lamp); }
    }
    const fromLeft = ride ? true : x < this.worldWidth / 2;
    officer.wx = fromLeft ? -EDGE : this.worldWidth + EDGE;
    officer.wy = WALK_Y - 18;
    officer.dir = fromLeft ? 1 : -1;
    officer.visible = !ride;
    const mark = new Container();
    mark.zIndex = 9100;
    const plate = new Graphics(), text = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 44, fill: 0xffffff } });
    text.anchor.set(0.5);
    mark.addChild(plate, text);
    this.layer.addChild(mark);
    // xe / người vi phạm đi từ đầu phố gần nhất tới chỗ đó
    const arrive = this.walkIn && mode === "law" && !ask.live && !ask.agent && !!(car || actor);
    const homeX = x, homeY = actor ? actor.wy : y;
    if (arrive) {
      if (car) x = -420;
      else if (actor) { const left = homeX < this.worldWidth / 2; actor.wx = left ? -EDGE : this.worldWidth + EDGE; actor.wy = WALK_Y; actor.dir = left ? 1 : -1; actor.play("walk"); }
    }
    const s: Scene = { ask, mode, stage: arrive ? "arrive" : mode === "law" ? "notice" : "driving", timer: 2.2, x, y, officer, path: [], mark, text, plate, actor, car, carDir: 1, result: "", ride, rideX: -520, rideY: DRIVE_Y, rideW: {}, carW: {}, lamp, blink: 0, prop, patient, fxT: 0, homeX, homeY };
    if (arrive) { s.mark.visible = false; if (prop) prop.visible = false; }
    if (ask.emergency && ride) this.onSiren();
    this.scene = s;
    this.count++;
    if (mode === "law") this.label(s, "! " + ask.label, 0xb3261e); else { this.label(s, ask.label, 0x2f65a7); s.mark.visible = false; }
    if (mode !== "law" && !ride) { s.stage = "coming"; this.goTo(s); }
    this.place(s);
    return true;
  }

  private label(s: Scene, t: string, color: number): void {
    s.text.text = t;
    s.text.scale.set(0.62 * this.rs);
    const w = s.text.width + 28 * this.rs, h = s.text.height + 14 * this.rs;
    s.plate.clear().roundRect(-w / 2, -h / 2, w, h, 12 * this.rs).fill({ color, alpha: 0.94 }).stroke({ color: 0xffffff, width: 3 * this.rs });
  }

  /** Xe lực lượng đang chạy (người chơi qua đường phải chờ xe qua). */
  get moving(): { x: number; y: number; len: number } | null { const s = this.scene; return s?.ride && s.ride.visible && (s.stage === "driving" || s.stage === "leaving") ? { x: s.rideX, y: s.rideY, len: 420 } : null; }

  private place(s: Scene): void {
    const rs = this.rs;
    if (s.car && s.ask.veh) {
      const m = this.vehMeta[s.ask.veh];
      s.car.anchor.set(m.ax, m.ay);
      s.car.scale.set(s.carDir, 1);
      s.car.position.set(s.x * rs, s.y * rs);
      s.car.zIndex = s.y;
      dressWheels(s.carW, s.car, s.ask.veh, m, this.veh, rs);
      s.carW.wheels?.forEach((w, i) => { w.rotation += ((s.x - (s.lastCar ?? s.x)) * s.carDir) / wheelRadius(m, i); });
      s.lastCar = s.x;
    }
    if (s.ride && s.ask.ride) {
      const m = this.vehMeta[s.ask.ride];
      s.ride.anchor.set(m.ax, m.ay);
      s.ride.position.set(s.rideX * rs, s.rideY * rs);
      s.ride.zIndex = s.rideY;
      dressWheels(s.rideW, s.ride, s.ask.ride, m, this.veh, rs);
      s.rideW.wheels?.forEach((w, i) => { w.rotation += (s.rideX - (s.lastRide ?? s.rideX)) / wheelRadius(m, i); });
      s.lastRide = s.rideX;
      if (s.lamp) {
        const tick = Math.floor(s.blink * 5) % 2 === 0, on = tick && s.stage !== "leaving";
        // xe ưu tiên: đèn đỏ – xanh chớp luân phiên; xe khác: một màu
        const col = s.ask.emergency ? (tick ? 0xe5483f : 0x3f7db5) : s.ask.beacon ?? 0x3f7db5, big = s.ask.emergency ? s.stage !== "leaving" : on;
        s.lamp.clear();
        const at = BEACON[s.ask.ride];                       // quầng sáng mềm ngay trên đèn nóc, không phải chấm tròn lơ lửng
        if (at && (big || on)) for (const [r0, a] of [[34, 0.12], [24, 0.18], [14, 0.32]]) s.lamp.circle(0, 0, r0 * (big ? 1.35 : 1) * rs).fill({ color: col, alpha: a });
        if (at) s.lamp.position.set((s.rideX + (at[0] - m.ax) * m.w * 0.86) * rs, (s.rideY + (at[1] - m.ay) * m.h * 0.86) * rs);
      }
    }
    if (s.prop) { const px = (s.x + 52) * rs, py = (s.y + 4) * rs; s.prop.clear().roundRect(px - 9 * rs, py - 22 * rs, 18 * rs, 22 * rs, 4 * rs).fill(0xf6f1e6).stroke({ color: 0x4a2e22, width: 2 * rs }).circle(px + 26 * rs, py - 6 * rs, 8 * rs).fill(0xd9d2c4).stroke({ color: 0x4a2e22, width: 2 * rs }); }
    const top = s.car || s.ask.live ? 230 : 350;
    s.mark.position.set(s.x * rs, (s.y - top) * rs);
  }

  /** Chỗ xe của lực lượng dừng: ngay phía sau chỗ cần tới. */
  private parkX(s: Scene): number { return s.x - (s.car || s.ask.live ? 430 : 250); }
  private route(s: Scene, to: Pt): void {
    const nav = this.nav, c = s.officer;
    if (!nav) { s.path = [to]; return; }
    const from = nav.free({ x: Math.max(0, Math.min(this.worldWidth, c.wx)), y: c.wy });
    s.path = [from, ...nav.findPath(from, nav.free(to)), to];
  }
  /** Người của lực lượng đi tới chỗ làm việc. */
  private goTo(s: Scene): void {
    const o = s.officer, road = !!(s.car || s.ask.live);
    this.route(s, { x: s.x + (o.wx < s.x ? -86 : 86), y: road ? WALK_Y + 60 : s.y - 4 });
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
    s.blink += dt;
    // hoạt cảnh tại chỗ: khói bốc lên cho tới khi dập xong; người gây ồn có nốt nhạc bay quanh
    s.fxT -= dt;
    if (s.fxT <= 0) {
      s.fxT = 0.22;
      if (s.ask.fx === "smoke" && (s.stage !== "leaving" && s.stage !== "returning") && !(s.stage === "handling" && s.timer < 1.2)) this.onFx("smoke", s.x + 40, s.y - 420);
      if (s.ask.kind === "noise" && (s.stage === "notice" || s.stage === "driving" || s.stage === "coming")) { s.fxT = 0.9; this.onFx("spark", s.x, s.y - 330); }
    }
    // xe công vụ không khẩn cấp dừng đèn đỏ như mọi xe
    const before = s.rideX;
    if (s.ask.live) { const lx = s.ask.live.x(); if (lx !== null) { s.x = lx; s.y = s.ask.live.y(); } }
    if (s.stage === "arrive") {
      let there = false;
      if (s.car) {
        const d = s.homeX - s.x;
        s.x += Math.min(d, (d > 300 ? DRIVE * 0.8 : 80 + d * 0.8) * dt);
        s.y = DRIVE_Y - (DRIVE_Y - KERB_Y) * Math.max(0, Math.min(1, 1 - d / PULL)); // gần tới thì tấp vào sát lề
        there = s.homeX - s.x < 3;
        if (there) { s.x = s.homeX; s.y = KERB_Y; }
      } else if (s.actor) {
        const a = s.actor, dx = s.homeX - a.wx, dy = s.homeY - a.wy;
        if (Math.abs(dx) > 4) { a.dir = dx > 0 ? 1 : -1; a.wx += Math.sign(dx) * Math.min(Math.abs(dx), SPEED * dt); }
        else if (Math.abs(dy) > 3) a.wy += Math.sign(dy) * Math.min(Math.abs(dy), 110 * dt); // bước xuống lòng đường (băng qua sai chỗ)
        else there = true;
        if (there) { a.wx = s.homeX; a.wy = s.homeY; a.dir = 1; a.play(s.ask.kind === "noise" ? "talk" : "idle"); }
      } else there = true;
      if (there) { s.stage = "notice"; s.timer = 2.2; s.mark.visible = true; if (s.prop) s.prop.visible = true; }
    } else if (s.stage === "notice") {
      s.timer -= dt;
      s.mark.scale.set(1 + 0.06 * Math.sin(s.timer * 9));
      if (s.timer <= 0) { s.mark.scale.set(1); if (s.ride) s.stage = "driving"; else { s.stage = "coming"; this.goTo(s); } }
    } else if (s.stage === "driving") {
      if (s.mode === "patrol") {
        s.rideX += CRAWL * dt;
        if (s.rideX > this.worldWidth + 560) { const who = s.ask.who; this.clear(); this.onDone(who); return; }
      } else {
        const target = this.parkX(s), d = target - s.rideX;
        const ready = !s.ask.live || s.ask.live.stopped();
        s.rideX += Math.sign(d) * Math.min(Math.abs(d), (d > 320 ? DRIVE : 90 + Math.abs(d) * 0.8) * dt);
        s.rideY = DRIVE_Y - (DRIVE_Y - KERB_Y - 6) * Math.max(0, Math.min(1, 1 - Math.abs(d) / PULL));
        if (Math.abs(target - s.rideX) < 4 && ready) {
          s.stage = "coming";
          o.visible = true; o.wx = s.rideX + 70; o.wy = WALK_Y + 56; o.dir = 1;
          if (s.mode !== "law") s.mark.visible = true;
          this.goTo(s);
        }
      }
    } else if (s.stage === "coming") {
      o.play("walk");
      if (this.walk(s, dt)) {
        s.stage = "handling"; s.timer = s.ask.stay ?? 4.2;
        o.dir = o.wx < s.x ? 1 : -1;
        o.play(s.mode === "work" && s.ask.officer !== "yte" ? "fix" : "talk");
        if (s.actor) s.actor.dir = o.wx < s.x ? -1 : 1;
        if (s.mode === "law") {
          const r = this.onHandle(s.ask.who);
          s.result = r.text;
          this.label(s, s.result || s.ask.label, r.fine ? 0x1f5c4a : 0xb7791f);
        } else s.mark.visible = true;
      }
    } else if (s.stage === "handling") {
      s.timer -= dt;
      if (s.timer <= 0) {
        s.mark.visible = false;
        if (s.prop) s.prop.visible = false; // đã nhặt rác bỏ vào thùng
        if (s.actor) s.actor.dir = s.actor.wx < this.worldWidth / 2 ? -1 : 1;
        if (s.ride) { s.stage = "returning"; this.route(s, { x: s.rideX + 70, y: WALK_Y + 56 }); }
        else {
          s.stage = "leaving";
          const right = o.wx > this.worldWidth / 2;
          s.path = [{ x: right ? this.worldWidth + EDGE : -EDGE, y: WALK_Y - 18 }]; // đi thẳng ra đầu phố
          if (s.actor) s.actor.dir = s.actor.wx < this.worldWidth / 2 ? -1 : 1; // người vi phạm đi về đầu phố gần mình nhất
          this.onLeave(s.ask.who);
        }
      }
    } else if (s.stage === "returning") {
      o.play("walk");
      if (this.walk(s, dt)) { o.visible = false; if (s.patient) s.patient.visible = false; s.stage = "leaving"; this.onLeave(s.ask.who); }
    } else {
      // xe vi phạm dời đi, người vi phạm đi tiếp; lực lượng lên xe rời phố (hoặc đi bộ ra đầu phố)
      if (s.car) { s.x += 260 * dt * s.carDir; s.y = Math.min(DRIVE_Y, s.y + 80 * dt); this.place(s); }
      if (s.actor) { s.actor.play("walk"); s.actor.wx += s.actor.dir * SPEED * dt; if (s.actor.wy > WALK_Y) s.actor.wy = Math.max(WALK_Y, s.actor.wy - 90 * dt); s.actor.update(dt); }
      let gone: boolean;
      if (s.ride) {
        s.rideX += DRIVE * 0.8 * dt;
        s.rideY = Math.min(DRIVE_Y, s.rideY + 90 * dt);
        gone = s.rideX > this.worldWidth + 560;
      } else { if (s.path.length) o.play("walk"); gone = this.walk(s, dt); if (gone) o.visible = false; }
      // người / xe vi phạm còn trong khung nhìn thì chưa dọn cảnh, kẻo họ biến mất trước mắt người chơi
      if (gone && this.walkIn) { s.wait = (s.wait ?? 0) + dt; if (s.wait < 90 && ((s.actor && s.actor.wx > -EDGE && s.actor.wx < this.worldWidth + EDGE && this.inView(s.actor.wx)) || (s.car && s.x < this.worldWidth + 400 && this.inView(s.x)))) gone = false; }
      if (gone) { const who = s.ask.who; this.clear(); this.onDone(who); return; }
    }
    if (s.ride && !s.ask.emergency && s.rideX > before) for (const p of this.stops()) { const lim = p.x - 230; if (p.red && before <= lim && s.rideX > lim) s.rideX = lim; }
    if (o.visible) o.update(dt);
    if (s.actor && s.stage !== "leaving") s.actor.update(dt);
    if (s.patient?.visible) s.patient.update(dt);
    this.place(s);
  }

  private drop(d: Container): void { this.layer.removeChild(d); d.destroy({ children: true }); }
  /** Dọn cảnh ngay (về menu, đổi ngày, tắt). */
  clear(): void {
    const s = this.scene;
    if (!s) return;
    this.scene = null;
    for (const d of [s.officer, s.actor, s.car, s.mark, s.ride, s.lamp, s.prop, s.patient]) if (d) this.drop(d);
  }
}
