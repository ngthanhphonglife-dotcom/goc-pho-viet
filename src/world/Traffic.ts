import { Sprite, type Container, type Texture } from "pixi.js";
import { JUNCTION, type Light } from "./Signals";

/** Xe cộ chạy trên đường (Phase 18): hai làn ngược chiều, mật độ theo giờ và thời tiết, xe buýt tuyến 08 tới trạm mỗi giờ. */
export interface VehicleMeta { w: number; h: number; ax: number; ay: number; /** ảnh PNG (xe vẽ bằng AI); không có = id.svg */ file?: string;
  /** 0.101: bánh xe cắt tròn từ chính ảnh xe (toạ độ theo ảnh PNG pw×ph, r = bán kính vòng cắt) — quay theo quãng đường xe chạy */ pw?: number; ph?: number; wheels?: { x: number; y: number; r: number; R: number; file: string; /** lớp che (thân xe che trước bánh), không quay */ over?: string }[] }
type Wx = "sunny" | "cloudy" | "lightRain" | "heavyRain";
export interface Vehicle { uid: number; id: string; sp: Sprite; wheels?: Sprite[]; overs?: Sprite[]; x: number; y: number; dir: 1 | -1; speed: number; cruise: number; len: number; stopAt?: number; wait: number; lane: number;
  /** Phase 33: xe cố tình vượt đèn đỏ; đã vượt qua ngã ba; đang bị lực lượng yêu cầu tấp vào lề tại x */ runner?: boolean; ranRed?: boolean; held?: number; /** sẽ rẽ vào đường nhánh ở ngã ba */ turn?: boolean }
/** Xe từ đường nhánh chạy ra (nhìn từ phía trước). */
interface SideVehicle { id: string; into: string; sp: Sprite; y: number; x: number; /** đang chạy vào trong đường nhánh (nhìn từ phía sau) */ up?: boolean }
/** Một chỗ xe phải dừng khi đèn đỏ: vạch dừng của làn gần và làn xa, cùng trạng thái đèn. */
export interface StopPoint { near: number; far: number; light: () => Light }
/** Hình nhìn từ phía sau của xe rẽ vào đường nhánh. */
/** Ảnh xe vẽ quay đầu sang TRÁI (xích lô: xe kéo ở trước, người đạp ở sau) → lật ngược để đầu xe đi đúng hướng. */
const FACES_LEFT = new Set(["cyclo"]);
const TURN_AS: Record<string, string> = { car_white: "car_back", car_blue: "car_back", taxi: "car_back", moto_red: "moto_back", moto_blue: "moto_back", moto_grey: "moto_back", moto_ship: "moto_back", moto_girl: "moto_back", moto_office: "moto_back", moto_worker: "moto_back", moto_mom: "moto_back" };
const SIDE_KINDS: [string, string][] = [["car_front", "car_white"], ["moto_front", "moto_blue"], ["moto_front", "moto_grey"]];

/** 0.101: đi bên PHẢI đường như ở Việt Nam. Nhìn từ phía nam lên phố: làn trên (sát vỉa hè nhà, lane 0) chạy sang trái, làn dưới (lane 1) chạy sang phải.
 *  Xe rẽ vào đường nhánh (phía bắc) và xe từ đường nhánh nhập vào đều là rẽ phải, ở làn trên. (toạ độ chân bánh xe) */
export const LANES: { y: number; dir: 1 | -1 }[] = [{ y: 2000, dir: -1 }, { y: 2140, dir: 1 }];
export const BUS_STOP_X = 2890;
const SCALE = 0.86;
const MARGIN = 620;
const KINDS: [string, number, number][] = [["moto_red", 3, 300], ["moto_blue", 3, 320], ["moto_grey", 1.5, 280], ["moto_ship", 1.5, 290], ["moto_girl", 1.5, 300], ["moto_office", 1.5, 320], ["moto_worker", 1.2, 310], ["moto_mom", 1.2, 310], ["cyclo", 0.35, 120], ["car_white", 1.2, 250], ["car_blue", 1.2, 240], ["taxi", 1, 250]];

/** Bánh xe: sprite con (lật theo xe), đặt đúng tâm bánh trong ảnh; quay theo quãng đường. Dùng chung cho xe trên phố và xe của các lực lượng (StreetLaw). */
export function dressWheels(box: { wheels?: Sprite[]; overs?: Sprite[] }, sp: Sprite, id: string, m: VehicleMeta, tex: Map<string, Texture>, rs: number): void {
  if (!m.wheels?.length) return;
  const pw = m.pw ?? m.w, ph = m.ph ?? m.h, W = Math.ceil(m.w * SCALE * rs), Hh = Math.ceil(m.h * SCALE * rs);
  if (!box.wheels) {
    box.wheels = m.wheels.map(() => { const s = new Sprite(); s.anchor.set(0.5); sp.addChild(s); return s; });
    box.overs = m.wheels.map((w) => { const s = new Sprite(); s.anchor.set(0.5); s.visible = !!w.over; sp.addChild(s); return s; });
  }
  m.wheels.forEach((w, i) => {
    const t = tex.get(id + ":w" + i), s = box.wheels![i];
    if (t) s.texture = t;
    s.position.set((w.x / pw - m.ax) * W, (w.y / ph - m.ay) * Hh);
    const o = box.overs?.[i], to = w.over ? tex.get(id + ":o" + i) : undefined;
    if (o && to) { o.texture = to; o.visible = true; o.position.copyFrom(s.position); } else if (o) o.visible = false;
  });
}
export function wheelRadius(m: VehicleMeta, i: number): number { const w = m.wheels![i]; return Math.max(8, w.R / (m.pw ?? m.w) * m.w * SCALE); }

/** Số xe mỗi giây trên một làn. */
export function trafficRate(minute: number, kind: Wx): number {
  const h = minute / 60;
  const base = h < 5 ? 0.03 : h < 7 ? 0.12 : h < 9 ? 0.34 : h < 16 ? 0.2 : h < 19 ? 0.34 : h < 22 ? 0.15 : 0.04;
  return base * { sunny: 1, cloudy: 1, lightRain: 0.75, heavyRain: 0.5 }[kind];
}

export class Traffic {
  enabled = true;
  /** Tự sinh xe theo giờ (bài kiểm tra tắt đi để tự xếp từng chiếc xe). */
  auto = true;
  readonly vehicles: Vehicle[] = [];
  private tex = new Map<string, Texture>();
  private meta: Record<string, VehicleMeta> = {};
  private rs = 1;
  private timers = LANES.map(() => 1.5);
  private minute = 9 * 60;
  private kind: Wx = "sunny";
  private synced = false;
  private uid = 0;
  private busDue = false;
  /** Số chuyến xe buýt đã tới (cho test). */
  buses = 0;
  /** Phase 33: đèn giao thông ở ngã ba (null = phố không có đèn — các bài kiểm tra cũ). */
  signals: { main: Light; side: Light } | null = null;
  /** Xe vừa vượt đèn đỏ qua khỏi ngã ba. */
  onRunner: (v: Vehicle) => void = () => {};
  /** Khả năng có một xe cố vượt mỗi lần đèn chuyển đỏ. */
  runnerChance = 0.14;
  rng: () => number = Math.random;
  /** 0.34: độ đông của xe (1 = như các bản trước). */
  density = 1;
  /** Phase 61: chế độ nhẹ — bớt xe (nhân thêm vào mật độ). */
  thin = 1;
  readonly side: SideVehicle[] = [];
  private sideTimer = 9;
  /** Số xe từ đường nhánh đã nhập vào phố chính, và số xe đã rẽ vào đường nhánh (cho test). */
  merged = 0;
  turned = 0;
  /** Các chỗ có đèn trên phố chính (ngã ba, vạch người đi bộ). */
  stops: StopPoint[] = [];
  /** Khả năng một xe con / xe máy ở làn gần sẽ rẽ vào đường nhánh. */
  turnChance = 0.12;

  constructor(private layer: Container, public worldWidth: number) {}
  /** Hình một loại xe (cho xe đậu bên lề — 0.35). */
  texture(id: string): Texture | null { return this.tex.get(id) ?? null; }
  vehMeta(id: string): VehicleMeta | null { return this.meta[id] ?? null; }

  setTextures(tex: Map<string, Texture>, meta: Record<string, VehicleMeta>, rs: number): void {
    this.tex = tex; this.meta = meta; this.rs = rs;
    for (const v of this.vehicles) { v.sp.texture = tex.get(v.id)!; v.wheels = undefined; v.sp.removeChildren(); this.place(v); }
    for (const s of this.side) { s.sp.texture = tex.get(s.id)!; this.placeSide(s); }
  }

  /** Báo giờ: đúng đầu mỗi giờ (06:00–21:00) có một chuyến xe buýt. Giờ nhảy cóc thì không sinh xe buýt bù. */
  setClock(minute: number, kind: Wx): void {
    const jump = !this.synced || Math.abs(minute - this.minute) > 3;
    if (!jump && this.enabled && Math.floor(minute / 60) > Math.floor(this.minute / 60) && minute >= 6 * 60 && minute <= 21 * 60 + 3) this.busDue = true; // đầu làn đang có xe thì chờ trống rồi mới vào
    this.minute = minute; this.kind = kind; this.synced = true;
  }

  private place(v: Vehicle): void {
    const m = this.meta[v.id];
    v.sp.anchor.set(m.ax, m.ay);
    v.sp.scale.set(FACES_LEFT.has(v.id) ? -v.dir : v.dir, 1); // texture đã được raster đúng cỡ hiển thị (xem World.rasterize)
    v.sp.position.set(v.x * this.rs, v.y * this.rs);
    v.sp.zIndex = v.y;
    this.placeWheels(v);
  }

  private placeWheels(v: Vehicle): void { dressWheels(v, v.sp, v.id, this.meta[v.id], this.tex, this.rs); }
  private wheelRadius(v: Vehicle, i: number): number { return wheelRadius(this.meta[v.id], i); }
  /** Chân xả khói (toạ độ phố) tương đối so với đuôi xe. */
  exhaust(v: Vehicle): { x: number; y: number } {
    const big = v.id === "bus" || v.id.startsWith("car") || v.id === "taxi" || v.id.includes("car");
    return { x: v.x - v.dir * v.len * (big ? 0.5 : 0.46), y: v.y - (big ? 26 : 30) };
  }

  /** Thêm một xe ở đầu làn (test có thể gọi trực tiếp). Trả về null nếu đầu làn đang có xe. */
  spawn(id?: string, lane = Math.floor(Math.random() * LANES.length), anywhere = false): Vehicle | null {
    const L = LANES[lane];
    if (!this.tex.size) return null;
    let pick = id;
    if (!pick) {
      let r = Math.random() * KINDS.reduce((n, k) => n + k[1], 0);
      for (const k of KINDS) { r -= k[1]; if (r <= 0) { pick = k[0]; break; } }
      pick ??= KINDS[0][0];
    }
    const m = this.meta[pick];
    if (!m) return null;
    const x = L.dir === 1 ? -MARGIN : this.worldWidth + MARGIN;
    const len = m.w * SCALE;
    if (!anywhere && this.vehicles.some((v) => v.lane === lane && Math.abs(v.x - x) < len / 2 + v.len / 2 + 260)) return null;
    const cruise = pick === "bus" ? 210 : (KINDS.find((k) => k[0] === pick)?.[2] ?? 260) * (0.9 + Math.random() * 0.25) * (this.kind === "heavyRain" ? 0.8 : 1);
    const sp = new Sprite(this.tex.get(pick)!);
    sp.label = "veh:" + pick;
    const v: Vehicle = { uid: ++this.uid, id: pick, sp, x, y: L.y, dir: L.dir, speed: cruise, cruise, len, wait: 0, lane, stopAt: pick === "bus" ? BUS_STOP_X : undefined };
    if (this.signals && !anywhere && lane === 0 && TURN_AS[pick] && this.rng() < this.turnChance) v.turn = true;
    this.place(v);
    this.layer.addChild(sp);
    this.vehicles.push(v);
    return v;
  }

  clear(): void {
    for (const v of this.vehicles) { this.layer.removeChild(v.sp); v.sp.destroy({ children: true }); }
    this.vehicles.length = 0;
    for (const s of this.side) { this.layer.removeChild(s.sp); s.sp.destroy(); }
    this.side.length = 0;
    this.busDue = false;
  }

  // ---------------------------------------------------------------- ngã ba, đèn giao thông (Phase 33)
  get(uid: number): Vehicle | undefined { return this.vehicles.find((v) => v.uid === uid); }
  /** Khoảng cách từ đầu xe tới vạch dừng của làn nó đang chạy (âm = đã qua vạch). */
  toStopLine(v: Vehicle): number { return ((v.dir === 1 ? JUNCTION.stopNear : JUNCTION.stopFar) - v.x) * v.dir - v.len / 2; }
  /** Đèn vừa chuyển đỏ: có thể có một xe ở làn gần cố vượt (không phải xe buýt). Trả về xe đó. */
  pickRunner(force = false): Vehicle | null {
    if (!this.signals || (!force && this.rng() >= this.runnerChance)) return null;
    const c = this.vehicles.filter((v) => v.dir === 1 && v.id !== "bus" && v.held === undefined && !v.runner && this.toStopLine(v) > 30 && this.toStopLine(v) < 420).sort((a, b) => this.toStopLine(a) - this.toStopLine(b))[0];
    if (c) c.runner = true;
    return c ?? null;
  }
  /** Yêu cầu xe tấp vào lề tại x (lực lượng xử lý xong thì release). */
  hold(uid: number, x: number): boolean { const v = this.get(uid); if (!v) return false; v.held = x; return true; }
  release(uid: number): void { const v = this.get(uid); if (v) { v.held = undefined; v.runner = false; v.y = LANES[v.lane].y; } }
  /** Một xe từ đường nhánh xuất hiện (test có thể gọi trực tiếp). */
  spawnSide(kind = SIDE_KINDS[Math.floor(this.rng() * SIDE_KINDS.length)]): SideVehicle | null {
    if (!this.tex.get(kind[0]) || this.side.filter((s) => !s.up).length >= 2 || this.side.some((s) => !s.up && s.y < JUNCTION.sideTop + 170)) return null;
    const sp = new Sprite(this.tex.get(kind[0])!);
    sp.label = "veh:" + kind[0];
    const s: SideVehicle = { id: kind[0], into: kind[1], sp, y: JUNCTION.sideTop, x: JUNCTION.sideX };
    this.layer.addChild(sp);
    this.side.push(s);
    this.placeSide(s);
    return s;
  }
  private placeSide(s: SideVehicle): void {
    const m = this.meta[s.id], k = 0.42 + 0.48 * Math.min(1, (s.y - JUNCTION.sideTop) / (JUNCTION.sideStop - JUNCTION.sideTop));
    s.sp.anchor.set(m.ax, m.ay);
    s.sp.scale.set(k);
    s.sp.position.set(s.x * this.rs, s.y * this.rs);
    s.sp.zIndex = s.y;
  }
  private updateSide(dt: number): void {
    if (!this.signals) { if (this.side.length) { for (const s of this.side) { this.layer.removeChild(s.sp); s.sp.destroy(); } this.side.length = 0; } return; }
    this.sideTimer -= dt;
    if (this.sideTimer <= 0) { this.sideTimer = 10 + this.rng() * 16; if (this.rng() < trafficRate(this.minute, this.kind) * 2.2 * this.density * this.thin) this.spawnSide(); }
    for (let i = this.side.length - 1; i >= 0; i--) {
      const s = this.side[i];
      if (s.up) {
        // xe vừa rẽ vào: chạy hút vào trong đường nhánh rồi khuất
        s.y -= 150 * dt;
        if (s.y <= JUNCTION.sideTop) { this.layer.removeChild(s.sp); s.sp.destroy(); this.side.splice(i, 1); continue; }
        this.placeSide(s);
        continue;
      }
      const ahead = this.side.find((o) => o !== s && !o.up && o.y > s.y);
      const limit = ahead ? ahead.y - 150 : JUNCTION.sideStop;
      if (s.y < limit) s.y = Math.min(limit, s.y + 150 * dt);
      else if (!ahead && this.signals.side === "green" && !this.vehicles.some((v) => v.lane === 0 && v.x > JUNCTION.x0 - 260 && v.x < JUNCTION.x1 + 300)) {
        // rẽ phải nhập vào làn gần
        this.layer.removeChild(s.sp); s.sp.destroy(); this.side.splice(i, 1);
        const v = this.spawn(s.into, 0, true);
        if (v) { v.x = JUNCTION.sideX - 20; v.speed = 70; this.place(v); this.merged++; }   // rẽ phải từ đường nhánh → nhập làn trên (chạy sang trái)
        continue;
      }
      this.placeSide(s);
    }
  }

  private clock = 0;
  update(dt: number): boolean {
    this.clock += dt;
    if (!this.enabled) { if (this.vehicles.length) { this.clear(); return true; } return false; }
    if (this.busDue && this.spawn("bus", 0)) this.busDue = false;
    const rate = trafficRate(this.minute, this.kind) * this.density * this.thin;
    if (this.auto) LANES.forEach((_, i) => {
      this.timers[i] -= dt;
      if (this.timers[i] <= 0) { this.timers[i] = (1 / rate) * (0.5 + Math.random()); if (!(i === 0 && this.busDue)) this.spawn(undefined, i); }
    });
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      // giữ khoảng cách với xe phía trước cùng làn
      let gap = Infinity, lead: Vehicle | null = null;
      for (const o of this.vehicles) {
        if (o === v || o.lane !== v.lane || o.held !== undefined) continue;
        const d = (o.x - v.x) * v.dir - (o.len + v.len) / 2;
        if (d > -40 && d < gap) { gap = d; lead = o; }
      }
      let want = v.cruise;
      if (lead && gap < 240) want = Math.min(want, gap < 70 ? 0 : lead.speed);
      // xe buýt ghé trạm
      if (v.stopAt !== undefined) {
        const d = (v.stopAt - v.x) * v.dir;
        if (d <= 0) { if (v.wait === 0) { v.wait = 5; this.buses++; } v.wait -= dt; if (v.wait <= 0) { v.stopAt = undefined; v.wait = 0; } want = 0; v.x = v.stopAt ?? v.x; }
        else if (d < 260) want = Math.min(want, 40 + d * 0.65);
      }
      // Phase 33: dừng đèn đỏ ở ngã ba (đèn vàng: còn kịp dừng thì dừng, đã sát vạch không kịp dừng thì đi luôn); xe cố vượt thì không dừng
      if (v.held === undefined) {
        for (const sp of this.stops) {
          const d = ((v.dir === 1 ? sp.near : sp.far) - v.x) * v.dir - v.len / 2, m = sp.light();
          if (!v.runner && d > -24 && d < 440 && (m === "red" || (m === "yellow" && (v.speed < 90 || d > (v.speed * v.speed) / 840 + 10)))) want = Math.min(want, d < 10 ? 0 : 30 + d * 0.9);
        }
        if (this.signals && v.runner && !v.ranRed && v.x > JUNCTION.x1 + 80) { v.ranRed = true; this.onRunner(v); }
        // rẽ vào đường nhánh: chậm lại trước ngã ba, tới nơi thì đổi sang hình nhìn từ phía sau
        if (this.signals && v.turn && !v.runner) {
          const d = (JUNCTION.sideX + 86 - v.x) * v.dir;
          if (d < 240) want = Math.min(want, 70 + Math.max(0, d) * 0.6);
          if (d <= 6 && this.tex.get(TURN_AS[v.id])) {
            const sp = new Sprite(this.tex.get(TURN_AS[v.id])!);
            sp.label = "veh:" + TURN_AS[v.id];
            this.layer.addChild(sp);
            const s: SideVehicle = { id: TURN_AS[v.id], into: v.id, sp, y: JUNCTION.sideStop + 60, x: JUNCTION.sideX + 86, up: true };
            this.side.push(s);
            this.placeSide(s);
            this.turned++;
            this.layer.removeChild(v.sp); v.sp.destroy({ children: true }); this.vehicles.splice(i, 1);
            continue;
          }
        }
      }
      // bị yêu cầu dừng: tấp sát lề tại chỗ đã định
      if (v.held !== undefined) {
        const d = (v.held - v.x) * v.dir;
        want = d <= 4 ? 0 : Math.min(want, 40 + d * 0.7);
        v.y = LANES[v.lane].y + v.dir * 44 * Math.max(0, Math.min(1, 1 - d / 220));   // tấp sang bên phải của xe
        v.sp.zIndex = v.y;
      }
      v.speed += Math.sign(want - v.speed) * Math.min(Math.abs(want - v.speed), 420 * dt);
      v.x += v.dir * v.speed * dt;
      if (v.wheels) v.wheels.forEach((w, k) => { w.rotation += (v.dir * Math.sign(v.sp.scale.x) * v.speed * dt) / this.wheelRadius(v, k); });   // lăn không trượt: góc = quãng đường / bán kính lốp
      if ((v.dir === 1 && v.x > this.worldWidth + MARGIN + 60) || (v.dir === -1 && v.x < -MARGIN - 60)) {
        this.layer.removeChild(v.sp); v.sp.destroy({ children: true }); this.vehicles.splice(i, 1);
        continue;
      }
      v.sp.position.set(v.x * this.rs, (v.y + (v.id === "bus" ? 0.6 : 1.1) * Math.sin(this.clock * 17 + v.uid * 2.3) * Math.min(1, v.speed / 140)) * this.rs);   // xe rung nhẹ khi chạy
    }
    this.updateSide(dt);
    return this.vehicles.length > 0 || this.side.length > 0;
  }

  snapshot() { return this.vehicles.map((v) => ({ uid: v.uid, id: v.id, x: v.x, y: v.y, dir: v.dir, speed: v.speed, len: v.len, waiting: v.wait > 0, lane: v.lane, runner: !!v.runner, turn: !!v.turn, held: v.held ?? null, toStop: this.toStopLine(v) })); }
  sideSnapshot() { return this.side.map((s) => ({ id: s.id, y: s.y, x: s.x, up: !!s.up, scale: s.sp.scale.x })); }
}
