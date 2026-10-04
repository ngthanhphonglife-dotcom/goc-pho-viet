import { Sprite, type Container, type Texture } from "pixi.js";

/** Xe cộ chạy trên đường (Phase 18): hai làn ngược chiều, mật độ theo giờ và thời tiết, xe buýt tuyến 08 tới trạm mỗi giờ. */
export interface VehicleMeta { w: number; h: number; ax: number; ay: number }
type Wx = "sunny" | "cloudy" | "lightRain" | "heavyRain";
interface Vehicle { uid: number; id: string; sp: Sprite; x: number; y: number; dir: 1 | -1; speed: number; cruise: number; len: number; stopAt?: number; wait: number }

/** Làn gần vỉa hè chạy sang phải, làn xa chạy sang trái (toạ độ chân bánh xe). */
export const LANES: { y: number; dir: 1 | -1 }[] = [{ y: 2000, dir: 1 }, { y: 2140, dir: -1 }];
export const BUS_STOP_X = 2890;
const SCALE = 0.86;
const MARGIN = 620;
const KINDS: [string, number, number][] = [["moto_red", 3, 300], ["moto_blue", 3, 320], ["moto_grey", 3, 280], ["car_white", 1.2, 250], ["car_blue", 1.2, 240], ["taxi", 1, 250]];

/** Số xe mỗi giây trên một làn. */
export function trafficRate(minute: number, kind: Wx): number {
  const h = minute / 60;
  const base = h < 5 ? 0.03 : h < 7 ? 0.12 : h < 9 ? 0.34 : h < 16 ? 0.2 : h < 19 ? 0.34 : h < 22 ? 0.15 : 0.04;
  return base * { sunny: 1, cloudy: 1, lightRain: 0.75, heavyRain: 0.5 }[kind];
}

export class Traffic {
  enabled = true;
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

  constructor(private layer: Container, private worldWidth: number) {}

  setTextures(tex: Map<string, Texture>, meta: Record<string, VehicleMeta>, rs: number): void {
    this.tex = tex; this.meta = meta; this.rs = rs;
    for (const v of this.vehicles) { v.sp.texture = tex.get(v.id)!; this.place(v); }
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
    v.sp.scale.set(v.dir, 1); // texture đã được raster đúng cỡ hiển thị (xem World.rasterize)
    v.sp.position.set(v.x * this.rs, v.y * this.rs);
    v.sp.zIndex = v.y;
  }

  /** Thêm một xe ở đầu làn (test có thể gọi trực tiếp). Trả về null nếu đầu làn đang có xe. */
  spawn(id?: string, lane = Math.floor(Math.random() * LANES.length)): Vehicle | null {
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
    if (this.vehicles.some((v) => v.y === L.y && Math.abs(v.x - x) < len / 2 + v.len / 2 + 260)) return null;
    const cruise = pick === "bus" ? 210 : (KINDS.find((k) => k[0] === pick)?.[2] ?? 260) * (0.9 + Math.random() * 0.25) * (this.kind === "heavyRain" ? 0.8 : 1);
    const sp = new Sprite(this.tex.get(pick)!);
    sp.label = "veh:" + pick;
    const v: Vehicle = { uid: ++this.uid, id: pick, sp, x, y: L.y, dir: L.dir, speed: cruise, cruise, len, wait: 0, stopAt: pick === "bus" ? BUS_STOP_X : undefined };
    this.place(v);
    this.layer.addChild(sp);
    this.vehicles.push(v);
    return v;
  }

  clear(): void {
    for (const v of this.vehicles) { this.layer.removeChild(v.sp); v.sp.destroy(); }
    this.vehicles.length = 0;
    this.busDue = false;
  }

  update(dt: number): boolean {
    if (!this.enabled) { if (this.vehicles.length) { this.clear(); return true; } return false; }
    if (this.busDue && this.spawn("bus", 0)) this.busDue = false;
    const rate = trafficRate(this.minute, this.kind);
    LANES.forEach((_, i) => {
      this.timers[i] -= dt;
      if (this.timers[i] <= 0) { this.timers[i] = (1 / rate) * (0.5 + Math.random()); if (!(i === 0 && this.busDue)) this.spawn(undefined, i); }
    });
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      // giữ khoảng cách với xe phía trước cùng làn
      let gap = Infinity, lead: Vehicle | null = null;
      for (const o of this.vehicles) {
        if (o === v || o.y !== v.y) continue;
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
      v.speed += Math.sign(want - v.speed) * Math.min(Math.abs(want - v.speed), 420 * dt);
      v.x += v.dir * v.speed * dt;
      if ((v.dir === 1 && v.x > this.worldWidth + MARGIN + 60) || (v.dir === -1 && v.x < -MARGIN - 60)) {
        this.layer.removeChild(v.sp); v.sp.destroy(); this.vehicles.splice(i, 1);
        continue;
      }
      v.sp.position.set(v.x * this.rs, v.y * this.rs);
    }
    return this.vehicles.length > 0;
  }

  snapshot() { return this.vehicles.map((v) => ({ uid: v.uid, id: v.id, x: v.x, y: v.y, dir: v.dir, speed: v.speed, len: v.len, waiting: v.wait > 0 })); }
}
