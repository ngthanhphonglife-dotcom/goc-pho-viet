import { Container, Graphics, Sprite, Text, type Texture } from "pixi.js";
import { StaffAI, type GuestMeta } from "./GuestAI";
import { BLD_DIM, BUILDINGS, BUS_STOP_Y, CROSS_Y, FACADE, GATE_Y, NPC_ROUTES, PED_SETS, POIS, PROPS, RIVER, ROAD, STREET, VEHICLES, propKey, type Prop } from "./StreetMap";

/**
 * Phase 75 — Phố nhìn chéo nối liền với quán, mọi thứ đều chuyển động:
 * xe chạy hai làn (dừng cho người qua đường, buýt dừng ở trạm), người đi bộ trên hai vỉa hè và qua vạch kẻ,
 * cây đung đưa, nước sông gợn, thuyền trôi, đài phun nước, đèn đường bật khi tối, mèo thở, hơi bốc từ xe bán hàng.
 * Toạ độ lưới như quán (iso 2:1); mọi sprite nằm chung lớp `layer` của quán (xếp lớp theo zIndex = gx + gy).
 */
const TW = 168, TH = 84, OX = 540, OY = 640;
const iso = (gx: number, gy: number, z = 0) => ({ x: OX + (gx - gy) * TW / 2, y: OY + (gx + gy) * TH / 2 - z });
export type StreetMeta = Record<string, { w: number; h: number; ax: number; ay: number }>;
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };

interface Veh { s: Sprite; kind: string; dir: 1 | -1; gx: number; gy: number; v: number; vmax: number; len: number; served: boolean; dwell: number; ph: number }
interface Ped { ai: StaffAI; gx: number; gy: number; vy: 1 | -1; sp: number; side: 0 | 1; state: "walk" | "pause" | "cross"; t: number; toX: number; crossed: number; set: string }
interface Npc { ai: StaffAI; gx: number; gy: number; r: (typeof NPC_ROUTES)[number]; i: number; wait: number; face: 1 | -1; back: boolean }
interface Sway { s: Sprite; amp: number; ph: number; rate: number }
interface Boat { s: Sprite; gx: number; gy: number; sp: number; ph: number; key: string }

export class IsoStreet {
  readonly glow = new Container();
  private ground = new Container();
  private rs = 1;
  private meta: StreetMeta = {};
  private tex: Map<string, Texture> | null = null;
  private layer: Container | null = null;
  /** Phase 77: phố và quán là hai cảnh riêng — mọi vật của phố nằm chung lớp quán nên phải nhớ để tắt / bật cả loạt (renderable, không đụng visible). */
  private items: Container[] = [];
  private shown = true;
  private time = 0;
  private bld: { s: Sprite; z: number; x0: number; x1: number; y0: number; y1: number }[] = [];
  private sway: Sway[] = [];
  private lamps: { g: Graphics; ph: number }[] = [];
  private vehs: Veh[] = [];
  private peds: Ped[] = [];
  private npcs: Npc[] = [];
  private boats: Boat[] = [];
  private nextSpawn = [1, 2.5];
  private crossT = 6;
  private cat: Sprite | null = null;
  private nightS: Sprite[] = [];
  private shuttles: { s: Sprite; y: number; ph: number }[] = [];
  private marks: { c: Container; ring: Graphics; hot?: string; gx: number; gy: number; r: number; night: boolean; base: number }[] = [];
  private goal: string | null = null;
  private catBase = 1;
  private fountain: { x: number; y: number; h: number; g: Graphics } | null = null;
  private carts: { x: number; y: number; g: Graphics }[] = [];
  private glints: { x: number; y: number; ph: number; sp: number; g: Graphics }[] = [];
  private glintG = new Graphics();
  private riverG = new Graphics();
  private seed = 1;
  private rnd = () => { this.seed = (this.seed * 16807) % 2147483647; return (this.seed - 1) / 2147483646; };

  constructor(groundHost: Container) {
    this.ground.isRenderGroup = true;
    groundHost.addChild(this.ground);
  }

  private put(o: Container): void {
    if (!this.layer) return;
    this.layer.addChild(o);
    o.renderable = this.shown;
    if (this.items.length > 400) this.items = this.items.filter((x) => !x.destroyed);
    this.items.push(o);
  }
  /** Cảnh ngoài phố: hiện / ẩn toàn bộ phố (ô nền, nhà, xe, người, đèn, biểu tượng). */
  setShown(on: boolean): void {
    this.shown = on;
    this.ground.renderable = on; this.glow.renderable = on;
    for (const o of this.items) if (!o.destroyed) o.renderable = on;
  }

  private sprite(key: string | null, gx: number, gy: number, z = 0): Sprite | null {
    if (!key) return null;
    const m = this.meta[key], t = this.tex?.get("st:" + key);
    if (!m || !t) return null;
    const R = this.rs, s = new Sprite(t), p = iso(gx, gy, z);
    s.anchor.set(m.ax, m.ay); s.width = m.w * R; s.height = m.h * R;
    s.position.set(p.x * R, p.y * R);
    return s;
  }

  build(meta: StreetMeta, tex: Map<string, Texture>, rs: number, layer: Container): void {
    this.destroyContent();
    this.meta = meta; this.tex = tex; this.rs = rs; this.layer = layer;
    this.seed = 12345;
    this.buildGround();
    for (const b of BUILDINGS) {
      const s = this.sprite(b.name, FACADE, b.gy1);
      if (!s) continue;
      const m = meta[b.name], p = iso(FACADE, b.gy1);
      s.zIndex = FACADE + b.gy0 + 0.5;
      this.put(s);
      this.bld.push({ s, z: s.zIndex, x0: p.x - m.ax * m.w, x1: p.x + (1 - m.ax) * m.w, y0: p.y - m.ay * m.h, y1: p.y });
    }
    for (const p of PROPS) this.buildProp(p);
    // đài phun nước, hơi bốc từ xe bán hàng, vệt sáng trên sông
    const fm = meta.k_phunnuoc;
    if (fm) { const p = iso(18.0, GATE_Y), g = new Graphics(); g.zIndex = 18.0 + GATE_Y + 0.02; this.put(g); this.fountain = { x: p.x, y: p.y, h: fm.h, g }; }
    this.glintG.zIndex = 0; this.ground.addChild(this.glintG);
    for (let i = 0; i < 70; i++) { const gx = RIVER.x0 + 0.2 + this.rnd() * (RIVER.x1 - RIVER.x0 - 0.4), gy = STREET.y0 + this.rnd() * (STREET.y1 - STREET.y0); this.glints.push({ x: gx, y: gy, ph: this.rnd() * 6.28, sp: 0.5 + this.rnd(), g: this.glintG }); }
    // thuyền trôi
    for (const [k, gx, gy, sp] of [["k_thuyen", 22.3, 10, 0.34], ["k_thuyenmai", 23.6, -6, 0.26], ["k_thuyen", 23.1, 25, 0.3]] as const) {
      const s = this.sprite(k, gx, gy); if (!s) continue;
      this.put(s); this.boats.push({ s, gx, gy, sp, ph: this.rnd() * 6, key: k });
    }
    // biểu tượng nổi trên các điểm tương tác (hiện khi chủ quán đến gần)
    for (const o of POIS) {
      const c = new Container(), g = new Graphics(), t = new Text({ text: o.icon, style: { fontSize: 34 } });
      g.circle(0, 0, 30).fill(0xfffaf1).stroke({ width: 4, color: 0x4b2e2e }).poly([-9, 26, 9, 26, 0, 40]).fill(0xfffaf1);
      t.anchor.set(0.5); t.y = -1;
      c.addChild(g, t); c.visible = false;
      const q = iso(o.gx, o.gy, 215); c.position.set(q.x * rs, q.y * rs); c.scale.set(rs);
      const ring = new Graphics(); ring.circle(0, 0, 36).stroke({ width: 6, color: 0xf2b21b }); ring.visible = false; c.addChildAt(ring, 0);
      this.glow.addChild(c); this.marks.push({ c, ring, hot: o.hot, gx: o.gx, gy: o.gy, r: o.r, night: !!o.night, base: q.y * rs });
    }
    // người đi bộ
    const metas: Record<string, GuestMeta> = {};
    for (const id of [...PED_SETS, ...NPC_ROUTES.map((r) => r.id)]) {
      const gm: GuestMeta = {};
      for (const d of ["walkF", "walkB"]) for (let i = 0; i < 6; i++) { const m = meta[`c_${id}_${d}${i}`]; if (m) gm[d + i] = { w: m.w, h: m.h, ax: m.ax * m.w, ay: m.ay * m.h }; }
      metas[id] = gm;
    }
    const pedTex = new Map<string, Texture>();
    for (const id of [...PED_SETS, ...NPC_ROUTES.map((r) => r.id)]) for (const d of ["walkF", "walkB"]) for (let i = 0; i < 6; i++) { const t = tex.get(`st:c_${id}_${d}${i}`); if (t) pedTex.set(`guest:c_${id}:${d}${i}`, t); }
    for (let i = 0; i < 14; i++) {
      const set = PED_SETS[i % PED_SETS.length];
      if (!metas[set] || !pedTex.has(`guest:c_${set}:walkF0`)) continue;
      const ai = new StaffAI(metas[set], pedTex, "c_" + set, rs, i + 3);
      this.put(ai);
      const side = (i % 2) as 0 | 1;
      this.peds.push({ ai, gx: this.laneX(side), gy: STREET.y0 + 1 + this.rnd() * (STREET.y1 - STREET.y0 - 2), vy: this.rnd() < 0.5 ? 1 : -1, sp: 0.8 + this.rnd() * 0.5, side, state: "walk", t: 0, toX: 0, crossed: 0, set });
    }
    // nhân vật có tên: đứng / đi lại quanh cửa tiệm của mình
    for (const [k, r] of NPC_ROUTES.entries()) {
      if (!metas[r.id] || !pedTex.has(`guest:c_${r.id}:walkF0`)) continue;
      const ai = new StaffAI(metas[r.id], pedTex, "c_" + r.id, rs, k + 40);
      this.put(ai);
      this.npcs.push({ ai, gx: r.stops[0][0], gy: r.stops[0][1], r, i: 0, wait: r.stops[0][2] * (0.3 + this.rnd()), face: 1, back: false });
    }
    // xe cộ có sẵn trên đường để cảnh không trống lúc vừa vào
    for (let i = 0; i < 9; i++) this.spawn(i % 2, STREET.y0 + this.rnd() * (STREET.y1 - STREET.y0));
  }

  private laneX(side: number): number { return side ? 15.75 + this.rnd() * 0.15 : 11.75 + this.rnd() * 0.15; }

  private buildGround(): void {
    const tiles: { gx: number; gy: number; k: string; z: number }[] = [];
    const R = this.rs;
    for (let gy = Math.floor(STREET.y0); gy < Math.ceil(STREET.y1); gy++) {
      const cafeRow = gy >= 0 && gy < 7, garden = gy >= 7 && gy < 10, x0 = cafeRow || garden ? 0 : 2;   // Phase 80: cỏ cả dưới khối quán (mặt tiền ảnh AI hẹp hơn 7 ô ở mặt bên)
      for (let gx = x0; gx < 28; gx++) {
        let k: string; const h = hash(gx, gy);
        if (gx >= RIVER.x0 && gx < RIVER.x1) continue;   // sông: một mảng nước liền (riverG), không lát ô
        else if (gx === RIVER.bank) k = "bosong";
        else if (gx >= RIVER.x1) k = h > 0.85 ? "co2" : h > 0.7 ? "cohoa" : "co";
        else if (gx >= 16) k = gx >= 17 && gx <= 18 && gy >= 8 && gy <= 10 ? "gachbong" : gy === 9 && gx === 16 ? "lat" : h > 0.86 ? "co2" : h > 0.78 ? "cohoa" : "co";
        else if (gx === 15) k = "lat";
        else if (gx >= ROAD.x0) k = gy === 12 ? "vachsang" : (gx === 13 ? "nhuavach" : (gx === 12 && gy === -6) || (gx === 14 && gy === 22) ? "nap" : h > 0.7 ? "nhua2" : "nhua");
        else if (gx === 11) k = "bovia";
        else if (garden) k = gx >= 3 && gx < 5 ? "lat" : h > 0.85 ? "cohoa" : h > 0.6 ? "co2" : "co";
        else if (gx >= 8) k = gx === 10 ? "gachvang" : "lat";
        else if (gx >= 7) k = cafeRow ? "lat" : "co";
        else k = h > 0.8 ? "co2" : "co";
        tiles.push({ gx, gy, k, z: gx + gy });
      }
    }
    this.ground.addChild(this.riverG);
    this.drawRiver(0);
    tiles.sort((a, b) => a.z - b.z || a.gx - b.gx);
    for (const t of tiles) {
      const key = "t_" + t.k, m = this.meta[key], tx = this.tex?.get("st:" + key);
      if (!m || !tx) continue;
      const s = new Sprite(tx), p = iso(t.gx + 0.5, t.gy + 0.5);
      s.anchor.set(m.ax, m.ay); s.width = m.w * R; s.height = m.h * R; s.position.set(p.x * R, p.y * R);
      this.ground.addChild(s);
    }
  }

  private drawRiver(t: number): void {
    const R = this.rs, rg = this.riverG.clear(), P = (gx: number, gy: number) => { const p = iso(gx, gy); return [p.x * R, p.y * R]; };
    rg.poly([...P(RIVER.x0, STREET.y0), ...P(RIVER.x1, STREET.y0), ...P(RIVER.x1, STREET.y1), ...P(RIVER.x0, STREET.y1)]).fill(0x5aa9c8);
    for (let i = 0; i < 18; i++) {
      const gx0 = RIVER.x0 + 0.25 + (i / 18) * (RIVER.x1 - RIVER.x0 - 0.5), pts: number[] = [];
      for (let gy = STREET.y0; gy <= STREET.y1; gy += 1.5) pts.push(...P(gx0 + Math.sin(gy * 0.9 + t * 0.9 + i * 1.7) * 0.22, gy));
      rg.poly(pts, false).stroke({ width: (2.2 + (i % 2)) * R, color: i % 2 ? 0xffffff : 0x2f7fa6, alpha: 0.12 + (i % 3) * 0.05, cap: "round", join: "round" });
    }
  }

  private buildProp(p: Prop): void {
    const key = p.k === "meo" && this.meta["k_cat0"] ? "k_cat0" : propKey(this.meta, p.k), s = this.sprite(key, p.gx, p.gy);
    if (!s || !this.layer) return;
    if (p.flip) s.scale.x *= -1;
    s.zIndex = p.gx + p.gy + (p.z ?? 0) * 0.01;
    if (p.k === "lancan") s.zIndex = p.gx + p.gy + 0.4;
    this.put(s);
    if (p.sway) this.sway.push({ s, amp: 0.018 * p.sway, ph: hash(p.gx, p.gy) * 6.28, rate: 0.9 + hash(p.gy, p.gx) * 0.6 });
    if (p.night) { this.nightS.push(s); s.visible = false; }
    if (p.shuttle) this.shuttles.push({ s, y: s.y, ph: hash(p.gx, p.gy) * 6 });
    if (p.k === "meo") { this.cat = s; this.catBase = s.scale.y; }
    if (p.cart) { const cp = iso(p.gx, p.gy), cg = new Graphics(); cg.zIndex = p.gx + p.gy + 0.5; this.put(cg); this.carts.push({ x: cp.x, y: cp.y, g: cg }); }
    if (p.lamp) {
      const m = this.meta[key!], g = new Graphics(), q = iso(p.gx, p.gy), hx = p.k === "den" ? 0.18 * m.w : 0, hy = -0.9 * m.h;
      for (const [r, a] of [[90, 0.08], [60, 0.12], [34, 0.2], [14, 0.5]] as const) g.ellipse(0, 0, r * 1.5, r * 0.75).fill({ color: 0xffd877, alpha: a });
      g.position.set((q.x + hx) * this.rs, (q.y + hy) * this.rs); g.scale.set(this.rs); g.alpha = 0;
      this.glow.addChild(g); this.lamps.push({ g, ph: hash(p.gx, p.gy) * 6 });
    }
  }

  // ------------------------------------------------------------------ xe cộ
  private spawn(side: number, atY?: number): void {
    if (!this.layer) return;
    const dir: 1 | -1 = side ? -1 : 1, r = this.rnd();
    // Phase 80: thêm xe ôm chở khách, xe công an, xe CSGT, xe cứu thương (hiếm); thiếu ảnh thì lùi về xe máy
    let kind = r < 0.4 ? "moto" : r < 0.54 ? "ship" : r < 0.63 ? "xeom" : r < 0.71 ? "xedap" : r < 0.84 ? "taxi" : r < 0.93 ? "buyt" : r < 0.955 ? "congan" : r < 0.98 ? "csgt" : "cuuthuong";
    if (!this.meta[`v_${kind}_dl`]) kind = "moto";
    const key = `v_${kind}_${dir > 0 ? "dl" : "ur"}`, s = this.sprite(key, 0, 0);
    if (!s) return;
    const len = ({ moto: 1.2, ship: 1.2, xedap: 1.1, taxi: 2.1, buyt: 3.8, xeom: 1.3, congan: 1.3, csgt: 1.3, cuuthuong: 2.2 } as Record<string, number>)[kind] ?? 1.5,
      vmax = (({ moto: 3.0, ship: 3.4, xedap: 1.3, taxi: 2.8, buyt: 2.3, xeom: 2.7, congan: 2.4, csgt: 2.4, cuuthuong: 3.6 } as Record<string, number>)[kind] ?? 2.5) * (0.9 + this.rnd() * 0.25);
    const gy = atY ?? (dir > 0 ? STREET.y0 - 3 : STREET.y1 + 3);
    if (atY !== undefined && this.vehs.some((v) => v.dir === dir && Math.abs(v.gy - gy) < v.len + len + 1.5)) { s.destroy(); return; }
    this.put(s);
    this.vehs.push({ s, kind, dir, gx: dir > 0 ? ROAD.laneDown : ROAD.laneUp, gy, v: vmax, vmax, len, served: kind !== "buyt" || dir < 0, dwell: 0, ph: this.rnd() * 6 });
  }

  setGoal(hot: string | null): void { this.goal = hot; }

  private updateTraffic(dt: number, obstacles: { x: number; y: number }[]): void {
    for (let side = 0; side < 2; side++) {
      this.nextSpawn[side] -= dt;
      if (this.nextSpawn[side] <= 0) {
        const dir = side ? -1 : 1, edge = dir > 0 ? STREET.y0 - 3 : STREET.y1 + 3;
        if (!this.vehs.some((v) => v.dir === dir && Math.abs(v.gy - edge) < v.len + 3)) { this.spawn(side); this.nextSpawn[side] = 1.1 + this.rnd() * 2.6; } else this.nextSpawn[side] = 0.4;
      }
    }
    for (const v of this.vehs) {
      let target = v.vmax;
      // xe đi trước
      for (const o of this.vehs) {
        if (o === v || o.dir !== v.dir) continue;
        const gap = (o.gy - v.gy) * v.dir - (o.len + v.len) / 2;
        if (gap > -0.5 && gap < 2.6) target = Math.min(target, gap < 0.5 ? 0 : Math.min(v.vmax, o.v) * Math.min(1, gap / 2.2));
      }
      // người qua đường / chủ quán đứng trên đường
      for (const o of obstacles) {
        if (Math.abs(o.x - v.gx) > 0.95) continue;
        const ahead = (o.y - v.gy) * v.dir - v.len / 2;
        if (ahead > -0.4 && ahead < 2.4) target = Math.min(target, ahead < 0.6 ? 0 : v.vmax * (ahead - 0.6) / 1.8);
      }
      // buýt dừng ở trạm
      if (!v.served) {
        const d = BUS_STOP_Y - v.gy;
        if (d < 2.6 && d > -0.3) target = Math.min(target, v.vmax * Math.max(0, d) / 2.6);
        if (d < 0.25 && v.v < 0.25) { v.dwell += dt; if (v.dwell > 4) v.served = true; }
      }
      const acc = target < v.v ? 7 : 2.4;
      v.v += Math.max(-acc * dt, Math.min(acc * dt, target - v.v));
      v.gy += v.dir * v.v * dt;
      const p = iso(v.gx, v.gy), R = this.rs, bob = v.v > 0.1 ? Math.sin(this.time * (9 + v.v * 2) + v.ph) * (0.35 + 0.65 * Math.min(1, v.v / v.vmax)) : 0;   // rung theo tốc độ (không có khung bánh xe quay)
      v.s.position.set(p.x * R, (p.y + bob) * R);
      v.s.zIndex = v.gx + v.gy;
    }
    for (let i = this.vehs.length - 1; i >= 0; i--) {
      const v = this.vehs[i];
      if ((v.dir > 0 && v.gy > STREET.y1 + 4) || (v.dir < 0 && v.gy < STREET.y0 - 4)) { v.s.destroy(); this.vehs.splice(i, 1); }
    }
  }

  // ------------------------------------------------------------------ người đi bộ
  private updatePeds(dt: number): void {
    this.crossT -= dt;
    for (const p of this.peds) {
      p.t -= dt;
      let anim: "walk" | "idle" = "walk", dx = 0, dy = 0;
      if (p.state === "pause") { anim = "idle"; if (p.t <= 0) p.state = "walk"; }
      else if (p.state === "walk") {
        dy = p.vy * p.sp * dt; p.gy += dy;
        if (p.gy > STREET.y1 - 1 || p.gy < STREET.y0 + 1) p.vy = (p.vy * -1) as 1 | -1;
        else if (this.rnd() < dt * 0.05) { p.state = "pause"; p.t = 1.2 + this.rnd() * 3; }
        else if (this.crossT <= 0 && Math.abs(p.gy - CROSS_Y) < 0.25 && this.peds.every((o) => o.state !== "cross")) {   // tới vạch kẻ: sang đường
          p.state = "cross"; p.toX = p.side ? 11.8 : 15.8; this.crossT = 9 + this.rnd() * 8; p.gy = CROSS_Y;
        }
      } else {
        const dir = Math.sign(p.toX - p.gx) || 1; dx = dir * 1.15 * dt; p.gx += dx;
        if ((p.toX - p.gx) * dir <= 0) { p.gx = p.toX; p.side = (p.side ? 0 : 1) as 0 | 1; p.state = "walk"; p.vy = this.rnd() < 0.5 ? 1 : -1; p.gy += p.vy * 0.4; }
      }
      const q = iso(p.gx, p.gy), a = p.ai;
      let sx: number, sy: number;
      if (p.state === "cross") { sx = Math.sign(p.toX - p.gx); sy = sx; } else { sx = -p.vy; sy = p.vy; }
      a.wx = q.x; a.wy = q.y; a.dir = sx >= 0 ? 1 : -1; a.back = sy < 0; a.front = !a.back;
      if (a.anim !== anim) a.play(anim);
      a.update(dt);
      a.zIndex = p.gx + p.gy + 0.02;
    }
  }

  private updateNpcs(dt: number): void {
    for (const n of this.npcs) {
      let walking = false;
      if (n.wait > 0) n.wait -= dt;
      else {
        const [tx, ty] = n.r.stops[n.i], dx = tx - n.gx, dy = ty - n.gy, d = Math.hypot(dx, dy);
        if (d < 0.08) { n.wait = n.r.stops[n.i][2]; n.i = (n.i + 1) % n.r.stops.length; }
        else {
          const st = Math.min(d, n.r.speed * dt); n.gx += dx / d * st; n.gy += dy / d * st; walking = true;
          const sx = dx - dy, sy = dx + dy;   // hướng trên màn hình (iso 2:1)
          n.face = sx >= 0 ? 1 : -1; n.back = sy < 0;
        }
      }
      const q = iso(n.gx, n.gy), a = n.ai;
      a.wx = q.x; a.wy = q.y; a.dir = n.face; a.back = n.back; a.front = !n.back;
      const anim = walking ? "walk" : "idle";
      if (a.anim !== anim) a.play(anim);
      a.update(dt);
      a.zIndex = n.gx + n.gy + 0.02;
    }
  }

  // ------------------------------------------------------------------ mỗi khung hình
  /** `hero`: chỗ chủ quán đứng (để xe nhường và để nhà tự mờ khi che người). `minute`: giờ trong ngày. */
  update(dt: number, minute: number, hero: { gx: number; gy: number } | null): void {
    if (!this.layer) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const t = this.time, R = this.rs;
    const obst: { x: number; y: number }[] = this.peds.filter((p) => p.state === "cross").map((p) => ({ x: p.gx, y: p.gy }));
    if (hero && hero.gx > ROAD.x0 - 0.3 && hero.gx < ROAD.x1 + 0.3) obst.push({ x: hero.gx, y: hero.gy });
    this.updateTraffic(dt, obst);
    this.updatePeds(dt);
    this.updateNpcs(dt);
    for (const w of this.sway) w.s.skew.x = Math.sin(t * w.rate + w.ph) * w.amp + Math.sin(t * w.rate * 2.3 + w.ph * 2) * w.amp * 0.3;
    if (Math.floor(t * 20) !== Math.floor((t - dt) * 20)) this.drawRiver(t);   // sóng gợn: đường lượn chạy dọc sông, trôi chậm
    for (const b of this.boats) {
      b.gy -= b.sp * dt; if (b.gy < STREET.y0 - 5) b.gy = STREET.y1 + 5;
      const p = iso(b.gx, b.gy);
      b.s.position.set(p.x * R, (p.y + Math.sin(t * 1.3 + b.ph) * 2.2) * R); b.s.rotation = Math.sin(t * 0.9 + b.ph) * 0.018; b.s.zIndex = b.gx + b.gy;
    }
    if (this.cat) {
      this.cat.scale.y = this.catBase * (1 + Math.sin(t * 2.1) * 0.02);
      // 6 giây một vòng: 3 giây ngồi yên (đuôi buông), 3 giây vẫy đuôi
      const ph = t % 6, f = ph < 3 ? 0 : [0, 1, 2, 3, 2, 1][Math.floor((ph - 3) * 4) % 6], tx = this.tex?.get("st:k_cat" + f);
      if (tx && this.cat.texture !== tx) this.cat.texture = tx;
    }
    // đèn đường: sáng dần từ 17:30, tắt lúc 5:30
    const h = minute / 60, dark = h < 5.5 || h >= 18.5 ? 1 : h >= 17.5 ? h - 17.5 : h < 6.5 ? 6.5 - h : 0;
    for (const l of this.lamps) { l.g.visible = dark > 0.02; l.g.alpha = dark * (0.92 + Math.sin(t * 7 + l.ph) * 0.05); }
    // đài phun nước
    if (this.fountain) {
      const f = this.fountain, g = f.g.clear(), top = { x: f.x * R, y: (f.y - f.h * 0.55) * R };
      for (let i = 0; i < 16; i++) {
        const u = ((t * 0.9 + i / 16) % 1), a = (i / 16) * 6.283 * 3.1, vx = Math.cos(a) * 52, k = u * 1.0;
        g.circle(top.x + vx * k * R, top.y + (-150 * k + 210 * k * k) * R * 0.55, 3.4 * R).fill({ color: 0xdff4ff, alpha: 0.85 * (1 - u * 0.4) });
      }
      for (let i = 0; i < 2; i++) { const u = (t * 0.45 + i * 0.5) % 1; g.ellipse(top.x, (f.y - f.h * 0.22) * R, (30 + u * 70) * R, (11 + u * 26) * R).stroke({ width: 2 * R, color: 0xffffff, alpha: 0.5 * (1 - u) }); }
    }
    // hơi bốc từ xe bán hàng
    for (const c of this.carts) {
      const g = c.g.clear();
      for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i / 4) % 1; g.circle((c.x - 18 + Math.sin(t * 1.5 + i * 2) * 8 + u * 10) * R, (c.y - 130 - u * 90) * R, (7 + u * 11) * R).fill({ color: 0xffffff, alpha: 0.42 * (1 - u) }); }
    }
    // vệt sáng lấp lánh trên mặt sông
    const gg = this.glintG.clear();
    for (const s of this.glints) {
      s.y += s.sp * 0.25 * dt; if (s.y > STREET.y1) s.y = STREET.y0;
      const a = Math.max(0, Math.sin(t * s.sp * 1.3 + s.ph)), p = iso(s.x, s.y);
      if (a > 0.05) gg.ellipse(p.x * R, (p.y + 1) * R, 13 * R, 3 * R).fill({ color: 0xffffff, alpha: 0.5 * a });
    }
    // cầu lông bay lên xuống, bàn ném vòng chỉ có ban đêm (chợ đêm), biểu tượng điểm tương tác
    for (const sh of this.shuttles) { sh.s.y = sh.y - (28 + Math.abs(Math.sin(t * 2.2 + sh.ph)) * 46) * R; sh.s.rotation = Math.sin(t * 4.4 + sh.ph) * 0.35; }
    const night = h >= 18.5 || h < 5.5;
    for (const n of this.nightS) n.visible = night;
    for (const m of this.marks) {
      const d = hero ? Math.hypot(hero.gx - m.gx, hero.gy - m.gy) : 99, goal = !!this.goal && m.hot === this.goal, on = (d < 6 || goal) && (!m.night || night);
      m.ring.visible = goal; if (goal) m.ring.alpha = 0.55 + Math.sin(t * 5) * 0.45;
      m.c.visible = on;
      if (on) { m.c.alpha = goal ? 1 : Math.max(0.35, Math.min(1, (6 - d) / 2)); m.c.y = m.base + Math.sin(t * 3 + m.gx) * 5 * R; m.c.scale.set(R * (d < m.r ? 1.18 : 1)); }
    }
    // nhà tự mờ khi che chủ quán
    if (hero) {
      const hp = iso(hero.gx, hero.gy), hz = hero.gx + hero.gy;
      for (const b of this.bld) {
        const behind = hz < b.z && hp.x > b.x0 && hp.x < b.x1 && hp.y - 90 > b.y0 && hp.y - 90 < b.y1;
        b.s.alpha += ((behind ? 0.32 : 1) - b.s.alpha) * Math.min(1, dt * 8);
      }
    }
  }

  private destroyContent(): void {
    for (const v of this.vehs) if (!v.s.destroyed) v.s.destroy();
    for (const p of this.peds) if (!p.ai.destroyed) p.ai.destroy({ children: true });
    for (const n of this.npcs) if (!n.ai.destroyed) n.ai.destroy({ children: true });
    for (const b of this.bld) if (!b.s.destroyed) b.s.destroy();
    for (const w of this.sway) if (!w.s.destroyed) w.s.destroy();
    for (const b of this.boats) if (!b.s.destroyed) b.s.destroy();
    if (this.fountain && !this.fountain.g.destroyed) this.fountain.g.destroy(); for (const c of this.carts) if (!c.g.destroyed) c.g.destroy(); this.carts = []; this.cat = null;
    for (const c of this.ground.removeChildren()) c.destroy();
    for (const c of this.glow.removeChildren()) c.destroy();
    this.nightS = []; this.shuttles = []; this.marks = []; this.items = [];
    this.vehs = []; this.peds = []; this.npcs = []; this.bld = []; this.sway = []; this.boats = []; this.lamps = []; this.glints = [];
    this.fountain = null;
    this.glintG = new Graphics(); this.riverG = new Graphics();
  }

  /** Rời quán: bỏ hết sprite phố (các sprite đồ vật nằm chung lớp quán, do Interior xoá cùng lúc). */
  release(): void { this.destroyContent(); this.layer = null; this.tex = null; }
  /** Cho test: vị trí các nhân vật có tên. */
  get npcState() { return this.npcs.map((n) => ({ id: n.r.id, gx: n.gx, gy: n.gy, walking: n.ai.anim === "walk", shown: n.ai.renderable })); }
  get bldDim() { return BLD_DIM; }
  static readonly vehicles = VEHICLES;
}
