import { Container, Graphics, Sprite, Text, type Texture } from "pixi.js";
import { StaffAI, type GuestMeta } from "./GuestAI";
import type { NpcStop, Poi } from "./StreetMap";
import { EAST, BLD_DIM, BUILDINGS, BUS_STOP_Y, CROSS_Y, FACADE, FRUIT_K, GATE_Y, NPC_ROUTES, PED_FRAMES, PED_SETS, POIS, RIVAL_K, PROPS, RIVER, ROAD, STREET, VEHICLES, propKey, type Prop } from "./StreetMap";

/**
 * Phase 75 — Phố nhìn chéo nối liền với quán, mọi thứ đều chuyển động:
 * xe chạy hai làn (dừng cho người qua đường, buýt dừng ở trạm), người đi bộ trên hai vỉa hè và qua vạch kẻ,
 * cây đung đưa, nước sông gợn, thuyền trôi, đài phun nước, đèn đường bật khi tối, mèo thở, hơi bốc từ xe bán hàng.
 * Toạ độ lưới như quán (iso 2:1); mọi sprite nằm chung lớp `layer` của quán (xếp lớp theo zIndex = gx + gy).
 */
const TW = 168, TH = 84, OX = 540, OY = 640;
const iso = (gx: number, gy: number, z = 0) => ({ x: OX + (gx - gy) * TW / 2, y: OY + (gx + gy) * TH / 2 - z });
export type StreetMeta = Record<string, { w: number; h: number; ax: number; ay: number }>;
/** Phase 82: lát nền / sông / đường kéo dài thêm ngoài hai đầu phố (xe chạy ra vào không lơ lửng giữa nền tối); ngoài nữa là một mảng cỏ liền. */
const EXT = 10, GX0 = -5;
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };

interface Veh { s: Sprite; kind: string; dir: 1 | -1; gx: number; gy: number; v: number; vmax: number; len: number; served: boolean; dwell: number; ph: number; fl?: Graphics; fd?: Graphics; fs?: Graphics; drv?: Graphics; dpos?: { x: number; y: number }; parts?: FxPart[]; emitD?: number; emitS?: number }
/** Phase 83: hạt bụi / khói sau xe (toạ độ màn hình, đứng yên trong thế giới khi xe đã chạy qua). */
interface FxPart { smoke: boolean; x: number; y: number; vx: number; vy: number; r: number; gr: number; life: number; max: number; c: number; a: number }
/** Phase 83: tài xế ngồi trong xe bốn bánh (ảnh xe không có người): [x, y] đầu người trong ảnh (px của ảnh), cỡ, nón (0 không, 1 nón trắng, 2 nón xanh), áo, nhìn từ sau. */
const DRIVERS: Record<string, [number, number, number, 0 | 1 | 2, number, boolean]> = {
  taxi_dl: [150, 78, 1.0, 0, 0xf0f0f0, false], taxi_ur: [62, 104, 0.9, 0, 0xf0f0f0, true],
  cuuthuong_dl: [120, 108, 1.0, 1, 0xfafafa, false], cuuthuong_ur: [62, 118, 0.9, 1, 0xfafafa, true],
  buyt_dl: [150, 262, 1.4, 2, 0x3c6ebe, false], buyt_ur: [508, 132, 0.75, 2, 0x3c6ebe, true],
};
/** Khói xả: độ cao ống xả (px), nhịp/giây, cỡ, màu, độ đậm; xe đạp không có khói. */
const EXHAUST: Record<string, { h: number; rate: number; r: number; c: number; a: number }> = {
  moto: { h: 30, rate: 6, r: 6, c: 0xc9c9c9, a: 0.4 }, ship: { h: 30, rate: 6, r: 6, c: 0xc9c9c9, a: 0.4 }, xeom: { h: 30, rate: 6, r: 6, c: 0xc9c9c9, a: 0.4 },
  congan: { h: 30, rate: 6, r: 6, c: 0xc9c9c9, a: 0.4 }, csgt: { h: 30, rate: 6, r: 6, c: 0xc9c9c9, a: 0.4 },
  taxi: { h: 34, rate: 4, r: 8, c: 0xd2d2d2, a: 0.32 }, cuuthuong: { h: 36, rate: 4, r: 9, c: 0xcfcfcf, a: 0.34 }, buyt: { h: 44, rate: 5, r: 14, c: 0x8a8a8a, a: 0.5 },
};
interface Ped { ai: StaffAI; gx: number; gy: number; vy: 1 | -1; sp: number; side: 0 | 1; state: "walk" | "pause" | "cross"; t: number; toX: number; crossed: number; set: string }
interface Npc { ai: StaffAI; gx: number; gy: number; r: (typeof NPC_ROUTES)[number]; i: number; wait: number; face: 1 | -1; back: boolean; stops: NpcStop[]; speed: number; duty: boolean; look: [number, number] | null; act: "work" | "talk" | null }
/** Phase 81: trạng thái phố cũ chiếu sang phố nhìn chéo (lịch tuần tra, quán đối diện, xe trái cây). */
export interface StreetState { officers: Record<string, string>; rival: "none" | "coming" | "open" | "friends"; rivalBusy: boolean; fruit: boolean }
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
  private st: StreetState = { officers: {}, rival: "none", rivalBusy: false, fruit: false };
  private rivalC: { g: Graphics; f: Graphics; t: Text; khang: StaffAI | null; key: string } | null = null;
  private fruitC: { s: Sprite | null; g: Graphics; vendor: StaffAI | null; on: boolean } | null = null;
  private guestMeta: Record<string, GuestMeta> | null = null;
  private boats: Boat[] = [];
  private nextSpawn = [1, 2.5];
  private crossT = 6;
  private cat: Sprite | null = null;
  private nightS: Sprite[] = [];
  private shuttles: { s: Sprite; y: number; ph: number }[] = [];
  private marks: { c: Container; ring: Graphics; hot?: string; gx: number; gy: number; r: number; night: boolean; base: number; need?: "rival" | "fruit" }[] = [];
  private goal: string | null = null;
  private catBase = 1;
  private fountain: { x: number; y: number; h: number; g: Graphics } | null = null;
  private carts: { x: number; y: number; g: Graphics }[] = [];
  private glints: { x: number; y: number; ph: number; sp: number; g: Graphics }[] = [];
  private glintG = new Graphics();
  /** Phase 82: chuyển động cảnh bằng code: hoa phượng / hoa sữa rơi, chim bay ngang trời, bướm trong công viên. */
  private ambG = new Graphics();
  private petals: { x: number; y: number; z: number; vx: number; ph: number; c: number; tree: number }[] = [];
  private birds: { x: number; y: number; vx: number; ph: number; n: number }[] = [];
  private flies: { gx: number; gy: number; ph: number; c: number; hx: number; hy: number }[] = [];
  private trees: { gx: number; gy: number; c: number }[] = [];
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

  build(meta: StreetMeta, tex: Map<string, Texture>, rs: number, layer: Container, guests?: Record<string, GuestMeta> | null): void {
    this.destroyContent();
    this.meta = meta; this.tex = tex; this.rs = rs; this.layer = layer; this.guestMeta = guests ?? null;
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
    this.trees = PROPS.filter((p) => p.k === "cay_phuong" || p.k === "cay_sua").map((p) => ({ gx: p.gx, gy: p.gy, c: p.k === "cay_phuong" ? 0xe8452c : 0xfff6dc }));
    this.ambG = new Graphics(); this.glow.addChild(this.ambG);
    this.petals = []; for (let i = 0; i < 46; i++) this.petals.push(this.newPetal(true));
    this.birds = [{ x: 0, y: 0, vx: 0, ph: 0, n: 5 }, { x: 0, y: 0, vx: 0, ph: 0, n: 3 }].map((b) => this.newBirds(b.n, true));
    this.flies = []; for (let i = 0; i < 7; i++) { const gx = 16.4 + EAST + this.rnd() * 2.6, gy = -6 + this.rnd() * 30; this.flies.push({ gx, gy, hx: gx, hy: gy, ph: this.rnd() * 6, c: [0xfff07a, 0xffffff, 0xf7a8c4, 0x9fd3ff][i % 4] }); }
    // đài phun nước, hơi bốc từ xe bán hàng, vệt sáng trên sông
    const fm = meta.k_phunnuoc;
    if (fm) { const p = iso(18.0 + EAST, GATE_Y), g = new Graphics(); g.zIndex = 18.0 + EAST + GATE_Y + 0.02; this.put(g); this.fountain = { x: p.x, y: p.y, h: fm.h, g }; }
    this.glintG.zIndex = 0; this.ground.addChild(this.glintG);
    for (let i = 0; i < 70; i++) { const gx = RIVER.x0 + 0.2 + this.rnd() * (RIVER.x1 - RIVER.x0 - 0.4), gy = STREET.y0 + this.rnd() * (STREET.y1 - STREET.y0); this.glints.push({ x: gx, y: gy, ph: this.rnd() * 6.28, sp: 0.5 + this.rnd(), g: this.glintG }); }
    // thuyền trôi
    for (const [k, gx, gy, sp] of [["k_thuyen", 22.3 + EAST, 10, 0.34], ["k_thuyenmai", 23.6 + EAST, -6, 0.26], ["k_thuyen", 23.1 + EAST, 25, 0.3]] as const) {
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
      this.glow.addChild(c); this.marks.push({ c, ring, hot: o.hot, gx: o.gx, gy: o.gy, r: o.r, night: !!o.night, base: q.y * rs, need: o.need });
    }
    // người đi bộ
    const metas: Record<string, GuestMeta> = {};
    for (const id of [...PED_SETS, ...NPC_ROUTES.map((r) => r.id)]) {
      const gm: GuestMeta = {};
      for (const f of PED_FRAMES) { const m = meta[`c_${id}_${f}`]; if (m) gm[f] = { w: m.w, h: m.h, ax: m.ax * m.w, ay: m.ay * m.h }; }
      metas[id] = gm;
    }
    const pedTex = new Map<string, Texture>();
    for (const id of [...PED_SETS, ...NPC_ROUTES.map((r) => r.id)]) for (const f of PED_FRAMES) { const t = tex.get(`st:c_${id}_${f}`); if (t) pedTex.set(`guest:c_${id}:${f}`, t); }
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
      this.npcs.push({ ai, gx: r.home[0][0], gy: r.home[0][1], r, i: 0, wait: r.home[0][2] * (0.3 + this.rnd()), face: 1, back: false, stops: r.home, speed: r.speed, duty: false, look: null, act: null });
    }
    this.buildRival(pedTex, metas);
    this.applyState(true);
    // xe cộ có sẵn trên đường để cảnh không trống lúc vừa vào
    for (let i = 0; i < 9; i++) this.spawn(i % 2, STREET.y0 + this.rnd() * (STREET.y1 - STREET.y0));
  }

  private laneX(side: number): number { return side ? ROAD.x1 + 0.75 + this.rnd() * 0.15 : 11.75 + this.rnd() * 0.15; }

  private buildGround(): void {
    const tiles: { gx: number; gy: number; k: string; z: number }[] = [];
    const R = this.rs;
    // nền cỏ liền phủ kín mọi chỗ ngoài phố (không còn khoảng tối khi kéo camera ra mép)
    const under = new Graphics(), U = (gx: number, gy: number) => { const p = iso(gx, gy); return [p.x * R, p.y * R]; };
    under.poly([...U(-60, -90), ...U(70, -90), ...U(70, 100), ...U(-60, 100)]).fill(0x96a252);
    this.ground.addChild(under);
    for (let gy = Math.floor(STREET.y0) - EXT; gy < Math.ceil(STREET.y1) + EXT; gy++) {
      const cafeRow = gy >= 0 && gy < 7, garden = gy >= 7 && gy < 10;   // Phase 80: cỏ cả dưới khối quán (mặt tiền ảnh AI hẹp hơn 7 ô ở mặt bên)
      for (let gx = GX0; gx < 31 + EAST; gx++) {
        let k: string; const h = hash(gx, gy);
        if (gx >= RIVER.x0 && gx < RIVER.x1) continue;   // sông: một mảng nước liền (riverG), không lát ô
        else if (gx === RIVER.bank) k = "bosong";
        else if (gx >= RIVER.x1) k = h > 0.85 ? "co2" : h > 0.7 ? "cohoa" : "co";
        else if (gx >= ROAD.x1 + 1) k = gx >= 17 + EAST && gx <= 18 + EAST && gy >= 8 && gy <= 10 ? "gachbong" : gy === 9 && gx === 16 + EAST ? "lat" : h > 0.86 ? "co2" : h > 0.78 ? "cohoa" : "co";
        else if (gx === ROAD.x1) k = "lat";
        else if (gx >= ROAD.x0) k = gy === 12 ? "vachsang" : (gx === 14 ? "nhuavach" : (gx === 12 && gy === -6) || (gx === 16 && gy === 22) ? "nap" : h > 0.7 ? "nhua2" : "nhua");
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
    const ry0 = STREET.y0 - EXT, ry1 = STREET.y1 + EXT;
    rg.poly([...P(RIVER.x0, ry0), ...P(RIVER.x1, ry0), ...P(RIVER.x1, ry1), ...P(RIVER.x0, ry1)]).fill(0x5aa9c8);
    for (let i = 0; i < 18; i++) {
      const gx0 = RIVER.x0 + 0.25 + (i / 18) * (RIVER.x1 - RIVER.x0 - 0.5), pts: number[] = [];
      for (let gy = ry0; gy <= ry1; gy += 1.5) pts.push(...P(gx0 + Math.sin(gy * 0.9 + t * 0.9 + i * 1.7) * 0.22, gy));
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
  /** Phase 81: xe ôm phố cũ vừa chở khách → một xe ôm có khách chạy ra từ gần quán. */
  spawnKind(kind: string): void {
    const first = this.rnd() < 0.5 ? 0 : 1;
    for (const y of [5, 8, 2, 11, -1, 14, -4, 17, -7, 20]) for (const side of [first, 1 - first]) {   // chỗ trống gần quán nhất ở làn nào cũng được
      if (this.vehs.some((v) => v.dir === (side ? -1 : 1) && Math.abs(v.gy - y) < v.len + 2.9)) continue;
      this.spawn(side, y, kind);
      return;
    }
  }

  private spawn(side: number, atY?: number, force?: string): void {
    if (!this.layer) return;
    const dir: 1 | -1 = side ? -1 : 1, r = this.rnd();
    // Phase 80: thêm xe ôm chở khách, xe công an, xe CSGT, xe cứu thương (hiếm); thiếu ảnh thì lùi về xe máy
    let kind = r < 0.4 ? "moto" : r < 0.54 ? "ship" : r < 0.63 ? "xeom" : r < 0.71 ? "xedap" : r < 0.84 ? "taxi" : r < 0.93 ? "buyt" : r < 0.955 ? "congan" : r < 0.98 ? "csgt" : "cuuthuong";
    if (force) kind = force;
    if (!this.meta[`v_${kind}_dl`]) kind = "moto";
    const key = `v_${kind}_${dir > 0 ? "dl" : "ur"}`, s = this.sprite(key, 0, 0);
    if (!s) return;
    // Phase 82: chiều dài xe (ô) lấy theo bề ngang ảnh: ảnh xe chạy dọc phố rộng = (dài + ngang) x 84 px → xe sau không chồng lên xe trước
    const two = kind === "moto" || kind === "ship" || kind === "xedap" || kind === "xeom" || kind === "congan" || kind === "csgt", km = this.meta[key];
    const len = km ? Math.max(1.2, km.w / 84 - (two ? 0.55 : 1.15)) : 1.5,
      vmax = (({ moto: 3.0, ship: 3.4, xedap: 1.3, taxi: 2.8, buyt: 2.3, xeom: 2.7, congan: 2.4, csgt: 2.4, cuuthuong: 3.6 } as Record<string, number>)[kind] ?? 2.5) * (0.9 + this.rnd() * 0.25);
    const gy = atY ?? (dir > 0 ? STREET.y0 - EXT + 1 : STREET.y1 + EXT - 1);
    if (atY !== undefined && this.vehs.some((v) => v.dir === dir && Math.abs(v.gy - gy) < v.len + len + 1.5)) { s.destroy(); return; }
    this.put(s);
    let fl: Graphics | undefined;
    if (kind === "congan" || kind === "csgt" || kind === "cuuthuong") { fl = new Graphics(); this.put(fl); }   // đèn nháy xanh / đỏ
    const fd = new Graphics(), fs = new Graphics(); this.put(fd); this.put(fs);   // bụi dưới xe, khói trên xe
    let drv: Graphics | undefined, dpos: { x: number; y: number } | undefined;
    const dd = DRIVERS[`${kind}_${dir > 0 ? "dl" : "ur"}`], dm = this.meta[key];
    if (dd && dm) {
      const [hx, hy, k, hat, shirt, back] = dd, O = 0x4b2e2e, line = { width: 1.6 * this.rs, color: O }, r = 9 * k, R = this.rs;
      drv = new Graphics();
      drv.ellipse(0, (r * 0.9 + 8 * k) * R, 15 * k * R, 8 * k * R).fill(shirt).stroke(line);   // vai
      drv.circle(0, 0, r * R).fill(back ? 0x281e1c : 0xdeaa82).stroke(line);                    // đầu (nhìn từ sau thì toàn tóc)
      if (!back) drv.arc(0, 0, r * R, Math.PI, 0).lineTo(0, 0).fill(0x281e1c);
      if (hat) drv.arc(0, -r * 0.1 * R, r * 1.12 * R, Math.PI, 0).lineTo(0, -r * 0.1 * R).fill(hat === 2 ? 0x28468c : 0xf2f2f2).stroke(line);
      this.put(drv);
      dpos = { x: hx - dm.ax * dm.w, y: hy - dm.ay * dm.h };
    }
    this.vehs.push({ s, kind, dir, gx: dir > 0 ? ROAD.laneDown : ROAD.laneUp, gy, v: force ? vmax * 0.5 : vmax, vmax, len, served: kind !== "buyt" || dir < 0, dwell: 0, ph: this.rnd() * 6, fl, fd, fs, drv, dpos, parts: [], emitD: 0, emitS: 0 });
  }

  setGoal(hot: string | null): void { this.goal = hot; }

  private updateTraffic(dt: number, obstacles: { x: number; y: number }[]): void {
    for (let side = 0; side < 2; side++) {
      this.nextSpawn[side] -= dt;
      if (this.nextSpawn[side] <= 0) {
        const dir = side ? -1 : 1, edge = dir > 0 ? STREET.y0 - EXT + 1 : STREET.y1 + EXT - 1;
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
      const dv = Math.max(-acc * dt, Math.min(acc * dt, target - v.v));
      v.v += dv;
      v.gy += v.dir * v.v * dt;
      const p = iso(v.gx, v.gy), R = this.rs, bob = v.v > 0.1 ? Math.sin(this.time * (9 + v.v * 2) + v.ph) * (0.35 + 0.65 * Math.min(1, v.v / v.vmax)) : 0;   // rung theo tốc độ (không có khung bánh xe quay)
      v.s.position.set(p.x * R, (p.y + bob) * R);
      v.s.zIndex = v.gx + v.gy;
      this.updateFx(v, p, dt, dv > 0.002);
      if (v.drv && v.dpos) { v.drv.position.set((p.x + v.dpos.x) * R, (p.y + bob + v.dpos.y) * R); v.drv.zIndex = v.gx + v.gy + 0.02; }
      if (v.fl) {   // đèn nháy: xe máy lực lượng đèn ở đuôi xe, xe cứu thương đèn trên nóc
        const g = v.fl.clear(), amb = v.kind === "cuuthuong", m = this.meta[`v_${v.kind}_${v.dir > 0 ? "dl" : "ur"}`];
        const blink = Math.floor((this.time + v.ph) * 4) % 2, h = m ? m.h * (amb ? 0.86 : 0.72) : 150, off = amb ? 0 : (v.dir > 0 ? 34 : -34);
        const cx = p.x + off, cy = p.y + bob - h;
        for (const [k, col] of [[0, blink ? 0x3a7bff : 0xff3b3b], [1, blink ? 0xff3b3b : 0x3a7bff]] as const) {
          if (!amb && k === 1) continue;
          const x = cx + (amb ? (k ? 16 : -16) : 0);
          g.circle(x * R, cy * R, 26 * R).fill({ color: col, alpha: 0.22 }); g.circle(x * R, cy * R, 9 * R).fill({ color: col, alpha: 0.75 });
        }
        g.zIndex = v.gx + v.gy + 0.01;
      }
    }
    for (let i = this.vehs.length - 1; i >= 0; i--) {
      const v = this.vehs[i];
      if ((v.dir > 0 && v.gy > STREET.y1 + EXT) || (v.dir < 0 && v.gy < STREET.y0 - EXT)) { v.s.destroy(); v.fl?.destroy(); v.fd?.destroy(); v.fs?.destroy(); v.drv?.destroy(); this.vehs.splice(i, 1); }
    }
  }

  /** Phase 83: xe chạy có bụi tung sau bánh và khói xả (tăng ga thì khói nhiều hơn, phanh gấp thì bụi tung). Chỉ vẽ bằng nét, không thêm ảnh. */
  private updateFx(v: Veh, p: { x: number; y: number }, dt: number, accel: boolean): void {
    const parts = v.parts!, R = this.rs, fd = v.fd!.clear(), fs = v.fs!.clear(), sp = Math.min(1, v.v / v.vmax);
    const rx = v.dir * Math.min(v.len, 2.6) * 0.4 * 84, ry = -v.dir * Math.min(v.len, 2.6) * 0.4 * 42;   // đuôi xe trên màn hình
    const ex = EXHAUST[v.kind];
    if (v.v > 0.15 && parts.length < 44) {
      v.emitD! += dt * (3 + 9 * sp) * (v.kind === "xedap" ? 0.4 : 1);
      while (v.emitD! >= 1) { v.emitD!--; parts.push({ smoke: false, x: p.x + rx + (Math.random() - 0.5) * 30, y: p.y + ry + 4 + Math.random() * 6, vx: v.dir * 14 + (Math.random() - 0.5) * 20, vy: -6 - Math.random() * 8, r: 4, gr: 14 + Math.random() * 8, life: 0, max: 0.7 + Math.random() * 0.5, c: 0xcdb98f, a: 0.3 + 0.2 * sp }); }
      if (ex) {
        v.emitS! += dt * ex.rate * (accel ? 2.6 : 0.5 + 0.7 * sp);
        while (v.emitS! >= 1) { v.emitS!--; parts.push({ smoke: true, x: p.x + rx * 1.15 + (Math.random() - 0.5) * 8, y: p.y + ry * 1.15 - ex.h, vx: v.dir * 10 + (Math.random() - 0.5) * 14, vy: -(14 + Math.random() * 10), r: ex.r * 0.5, gr: ex.r * (1.6 + Math.random() * 0.8), life: 0, max: 0.9 + Math.random() * 0.7, c: ex.c, a: ex.a * (accel ? 1.35 : 1) }); }
      }
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i]; q.life += dt;
      if (q.life >= q.max) { parts.splice(i, 1); continue; }
      const u = q.life / q.max;
      q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * 0.8;
      (q.smoke ? fs : fd).circle(q.x * R, q.y * R, (q.r + (q.gr - q.r) * u) * R).fill({ color: q.c, alpha: q.a * (1 - u) * (u < 0.15 ? u / 0.15 : 1) });
    }
    fd.zIndex = v.gx + v.gy - 0.05; fs.zIndex = v.gx + v.gy + 0.03;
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
          p.state = "cross"; p.toX = p.side ? 11.8 : ROAD.x1 + 0.8; this.crossT = 9 + this.rnd() * 8; p.gy = CROSS_Y;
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

  private newPetal(any = false): { x: number; y: number; z: number; vx: number; ph: number; c: number; tree: number } {
    const k = this.trees.length ? Math.floor(this.rnd() * this.trees.length) : -1, t = k >= 0 ? this.trees[k] : { gx: 10, gy: 0, c: 0xe8452c };
    const p = iso(t.gx + (this.rnd() - 0.5) * 1.6, t.gy + (this.rnd() - 0.5) * 1.6);
    return { x: p.x, y: p.y, z: 170 + this.rnd() * 150 - (any ? this.rnd() * 160 : 0), vx: (this.rnd() - 0.3) * 18, ph: this.rnd() * 6, c: t.c, tree: k };
  }
  private newBirds(n: number, any = false): { x: number; y: number; vx: number; ph: number; n: number } {
    const dir = this.rnd() < 0.5 ? 1 : -1, a = iso(11, STREET.y0 + this.rnd() * (STREET.y1 - STREET.y0));
    return { x: a.x - dir * (any ? this.rnd() * 1400 : 1600), y: a.y - 700 - this.rnd() * 500, vx: dir * (70 + this.rnd() * 40), ph: this.rnd() * 6, n };
  }
  private updateAmbient(dt: number, night: boolean): void {
    const g = this.ambG.clear(), R = this.rs, t = this.time;
    for (let i = 0; i < this.petals.length; i++) {   // hoa rơi xoay xoay, trôi theo gió
      const p = this.petals[i];
      p.z -= dt * (26 + Math.sin(t * 1.3 + p.ph) * 8); p.x += (p.vx + Math.sin(t * 1.7 + p.ph) * 22) * dt;
      if (p.z <= 0) { this.petals[i] = this.newPetal(); continue; }
      const w = 4.2 * Math.abs(Math.cos(t * 3 + p.ph)) + 1.2, a = Math.min(1, p.z / 30);
      g.ellipse(p.x * R, (p.y - p.z) * R, w * R, 2.6 * R).fill({ color: p.c, alpha: 0.9 * a });
    }
    if (!night) for (let i = 0; i < this.birds.length; i++) {   // chim bay thành đàn, vỗ cánh
      const b = this.birds[i];
      b.x += b.vx * dt; b.y += Math.sin(t * 0.7 + b.ph) * 6 * dt;
      if (Math.abs(b.x - iso(11, 5).x) > 2400) { this.birds[i] = this.newBirds(b.n); continue; }
      for (let k = 0; k < b.n; k++) {
        const bx = b.x - Math.sign(b.vx) * k * 26, by = b.y + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 18 + Math.sin(t * 2 + k) * 3, f = Math.sin(t * 9 + k * 1.3 + b.ph) * 7;
        g.moveTo((bx - 11) * R, (by - f) * R).quadraticCurveTo((bx - 5) * R, (by - 4) * R, bx * R, by * R).quadraticCurveTo((bx + 5) * R, (by - 4) * R, (bx + 11) * R, (by - f) * R).stroke({ width: 2.4 * R, color: 0x3d2b26, alpha: 0.75, cap: "round" });
      }
    }
    if (!night) for (const f of this.flies) {   // bướm lượn quanh một chỗ trong công viên
      f.ph += dt;
      const gx = f.hx + Math.sin(f.ph * 0.7) * 0.8, gy = f.hy + Math.sin(f.ph * 0.53 + 1) * 1.1, p = iso(gx, gy, 60 + Math.sin(f.ph * 2.1) * 22), wing = Math.abs(Math.sin(f.ph * 14)) * 6 + 1.5;
      g.ellipse((p.x - wing * 0.7) * R, p.y * R, wing * R, 4.5 * R).fill({ color: f.c, alpha: 0.95 }).ellipse((p.x + wing * 0.7) * R, p.y * R, wing * R, 4.5 * R).fill({ color: f.c, alpha: 0.95 });
      g.circle(p.x * R, p.y * R, 1.6 * R).fill(0x3d2b26);
    }
  }

  private updateNpcs(dt: number): void {
    for (const n of this.npcs) {
      let walking = false;
      if (n.wait > 0) {
        n.wait -= dt;
        if (n.look) { const dx = n.look[0] - n.gx, dy = n.look[1] - n.gy; n.face = dx - dy >= 0 ? 1 : -1; n.back = dx + dy < 0; }
      } else {
        const stop = n.stops[n.i], dx = stop[0] - n.gx, dy = stop[1] - n.gy, d = Math.hypot(dx, dy);
        if (d < 0.08) { n.wait = stop[2]; n.look = stop[3] !== undefined ? [stop[3], stop[4] ?? n.gy] : null; n.act = stop[5] ?? null; n.i = (n.i + 1) % n.stops.length; }
        else {
          const step = Math.min(d, n.speed * dt); n.gx += dx / d * step; n.gy += dy / d * step; walking = true; n.look = null; n.act = null;
          const sx = dx - dy, sy = dx + dy;   // hướng trên màn hình (iso 2:1)
          n.face = sx >= 0 ? 1 : -1; n.back = sy < 0;
        }
      }
      const q = iso(n.gx, n.gy), a = n.ai;
      a.wx = q.x; a.wy = q.y; a.dir = n.face; a.back = n.back; a.front = !n.back;
      const anim = walking ? "walk" : n.act === "work" ? "fix" : n.act === "talk" || (n.duty && n.wait > 0 && n.look) ? "talk" : "idle";
      if (a.anim !== anim) a.play(anim);
      a.update(dt);
      a.zIndex = n.gx + n.gy + 0.02;
    }
  }

  /** Phase 81: nhận trạng thái phố cũ mỗi khung (rẻ: chỉ đổi khi khác). */
  setState(st: StreetState): void {
    const o = this.st;
    const same = o.rival === st.rival && o.rivalBusy === st.rivalBusy && o.fruit === st.fruit && Object.keys(st.officers).every((k) => o.officers[k] === st.officers[k]) && Object.keys(o.officers).length === Object.keys(st.officers).length;
    if (same) return;
    this.st = { officers: { ...st.officers }, rival: st.rival, rivalBusy: st.rivalBusy, fruit: st.fruit };
    this.applyState(false);
  }
  get state(): StreetState { return this.st; }
  /** Điểm tương tác có đang dùng được không (ki-ốt quán đối diện, xe trái cây chỉ khi có). */
  poiOn(p: Poi): boolean { return !p.need || (p.need === "rival" ? this.st.rival !== "none" : this.st.fruit); }
  /** Vật cản động cho chủ quán (ki-ốt, xe trái cây đang có mặt). */
  get extraBoxes(): [number, number, number, number][] {
    const b: [number, number, number, number][] = [];
    if (this.st.rival !== "none") b.push([RIVAL_K.gx - 0.1, RIVAL_K.gy - 0.1, RIVAL_K.gx + RIVAL_K.w + 0.1, RIVAL_K.gy + RIVAL_K.d + 0.1]);
    if (this.st.fruit) b.push([FRUIT_K.gx - 0.45, FRUIT_K.gy - 0.45, FRUIT_K.gx + 0.45, FRUIT_K.gy + 0.45]);
    return b;
  }

  private applyState(first: boolean): void {
    for (const n of this.npcs) {
      const r = n.r, mode = r.officer ? this.st.officers[r.officer] ?? "away" : "away", duty = !!r.duty && !!r.on?.includes(mode);
      if (duty === n.duty && !first) continue;
      n.duty = duty; n.stops = duty ? r.duty! : r.home; n.speed = duty ? r.dutySpeed ?? r.speed : r.speed; n.i = 0;
      if (!first) { n.wait = 0; n.look = null; }
    }
    this.drawRival();
    this.placeFruit();
  }

  // ------------------------------------------------------------------ Phase 81: quán đối diện, xe trái cây
  private box(g: Graphics, x0: number, y0: number, x1: number, y1: number, z0: number, h: number, c: { t: number; l: number; r: number }): void {
    const R = this.rs, q = (...pts: { x: number; y: number }[]) => pts.flatMap((p) => [p.x * R, p.y * R]), line = { width: 3 * R, color: 0x4b2e2e, join: "round" as const };
    g.poly(q(iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z0 + h), iso(x0, y1, z0 + h))).fill(c.l).stroke(line);
    g.poly(q(iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z0 + h), iso(x1, y0, z0 + h))).fill(c.r).stroke(line);
    g.poly(q(iso(x0, y0, z0 + h), iso(x1, y0, z0 + h), iso(x1, y1, z0 + h), iso(x0, y1, z0 + h))).fill(c.t).stroke(line);
  }
  private buildRival(pedTex: Map<string, Texture>, metas: Record<string, GuestMeta>): void {
    // thân sau (vách trái, vách sau tối, nóc) | anh Khang | mặt trước có ô cửa trống, quầy, mái hiên, bảng hiệu
    const K = RIVAL_K, kz = K.gx + K.w - 0.45 + K.gy + K.d / 2;
    const g = new Graphics(), f = new Graphics(), t = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 30, fill: 0xfffaf1 } });
    t.anchor.set(0.5); t.skew.set(0, -Math.atan(TH / TW));
    g.zIndex = kz - 0.05; f.zIndex = kz + 0.05; t.zIndex = kz + 0.06;
    this.put(g); this.put(f); this.put(t);
    let khang: StaffAI | null = null;
    const km = this.guestMeta?.staff_khang;
    if (km && this.tex) { khang = new StaffAI(km, this.tex, "staff_khang", this.rs, 7); this.put(khang); khang.visible = false; }
    this.rivalC = { g, f, t, khang, key: "" };
    // xe trái cây: xe hàng + đống trái cây + người bán (bộ khung người bán rong)
    const s = this.sprite(propKey(this.meta, "xehang"), FRUIT_K.gx, FRUIT_K.gy), fg = new Graphics();
    if (s) { s.zIndex = FRUIT_K.gx + FRUIT_K.gy; this.put(s); }
    fg.zIndex = FRUIT_K.gx + FRUIT_K.gy + 0.01; this.put(fg);
    let vendor: StaffAI | null = null;
    if (metas.vendor && pedTex.has("guest:c_vendor:walkF0")) { vendor = new StaffAI(metas.vendor, pedTex, "c_vendor", this.rs, 9); this.put(vendor); }
    this.fruitC = { s, g: fg, vendor, on: false };
  }
  private drawRival(): void {
    const c = this.rivalC;
    if (!c) return;
    const stage = this.st.rival;
    if (c.key === stage) return;
    c.key = stage;
    const g = c.g.clear(), f = c.f.clear(), K = RIVAL_K, x0 = K.gx, y0 = K.gy, x1 = K.gx + K.w, y1 = K.gy + K.d, R = this.rs, H = 262, O = 0x4b2e2e;
    c.t.visible = g.visible = f.visible = stage !== "none";
    if (c.khang) c.khang.visible = stage === "open" || stage === "friends";
    if (stage === "none") return;
    const q = (...pts: { x: number; y: number }[]) => pts.flatMap((p) => [p.x * R, p.y * R]), line = { width: 3 * R, color: O, join: "round" as const };
    const ctr = iso((x0 + x1) / 2, (y0 + y1) / 2);
    g.ellipse(ctr.x * R, ctr.y * R, 150 * R, 58 * R).fill({ color: 0x2b1a12, alpha: 0.16 });
    if (stage === "coming") {   // khung đang dựng, phủ bạt, bảng sắp khai trương
      this.box(g, x0, y0, x1, y1, 0, H, { t: 0xb9ccc9, l: 0x9fb7b3, r: 0x8aa5a0 });
      const pt = (p: { x: number; y: number }) => [p.x * R, p.y * R] as [number, number];
      for (let a = y0 + 0.2; a < y1; a += 0.3) f.moveTo(...pt(iso(x1, a, 0))).lineTo(...pt(iso(x1, a, H))).stroke({ width: 2 * R, color: 0x7e9692 });
      f.poly(q(iso(x1 + 0.02, y0 + 0.25, 120), iso(x1 + 0.02, y1 - 0.25, 120), iso(x1 + 0.02, y1 - 0.25, 175), iso(x1 + 0.02, y0 + 0.25, 175))).fill(0xfffaf1).stroke(line);
      c.t.text = "SẮP KHAI TRƯƠNG"; c.t.style.fill = 0x2a9d8f;
      const sp = iso(x1 + 0.02, (y0 + y1) / 2, 147);
      c.t.scale.set(1); c.t.scale.set(Math.min(1, ((y1 - y0 - 0.6) * 84 * 1.05) / Math.max(1, c.t.width)) * R); c.t.position.set(sp.x * R, sp.y * R);
      return;
    }
    const teal = 0x2a9d8f, accent = stage === "friends" ? 0xe57b8a : 0xb8283a;
        { const B = (a: number, z: number) => iso(x1 - 0.01, a, z);   // ô cửa nhìn vào trong: nền tối, kệ ly, máy pha (sau lưng anh Khang)
      g.poly(q(B(y0 + 0.18, 70), B(y1 - 0.18, 70), B(y1 - 0.18, 232), B(y0 + 0.18, 232))).fill(0x3a2c28);
      g.poly(q(B(y0 + 0.25, 196), B(y1 - 0.25, 196), B(y1 - 0.25, 202), B(y0 + 0.25, 202))).fill(0xc9b48a);
      for (let i = 0; i < 6; i++) { const p = B(y0 + 0.35 + i * 0.14, 202); g.roundRect((p.x - 5) * R, (p.y - 20) * R, 10 * R, 20 * R, 3 * R).fill(0xfffaf1); }
      const m = B(y1 - 0.42, 130); g.roundRect((m.x - 22) * R, (m.y - 40) * R, 44 * R, 46 * R, 6 * R).fill(0xb8bdc2).stroke({ width: 2 * R, color: O }); g.circle(m.x * R, (m.y - 18) * R, 7 * R).fill(0x2e2b2b); }
    // mặt trước (mặt gx = x1): khung quanh ô cửa trống, quầy, mái hiên, bảng hiệu
    f.poly(q(iso(x0, y1, 0), iso(x1, y1, 0), iso(x1, y1, H), iso(x0, y1, H))).fill(0x1f7a6f).stroke(line);   // vách trái (mặt gy = y1) che phần trong
    const P = (a: number, z: number) => iso(x1, a, z), wa = y0 + 0.18, wb = y1 - 0.18, wz0 = 70, wz1 = 232;
    for (const [a0, a1, z0, z1] of [[y0, y1, 0, wz0], [y0, y1, wz1, H], [y0, wa, wz0, wz1], [wb, y1, wz0, wz1]] as const) f.poly(q(P(a0, z0), P(a1, z0), P(a1, z1), P(a0, z1))).fill(teal);
    f.poly(q(P(y0, 0), P(y1, 0), P(y1, H), P(y0, H))).stroke(line);
    f.poly(q(P(wa, wz0), P(wb, wz0), P(wb, wz1), P(wa, wz1))).stroke(line);
    f.poly(q(iso(x0, y0, H), iso(x1, y0, H), iso(x1, y1, H), iso(x0, y1, H))).fill(0x5fbfb3).stroke(line);
    this.box(f, x1, y0 + 0.05, x1 + 0.26, y1 - 0.05, wz0 - 10, 12, { t: 0xe8d3b0, l: 0xc9b48a, r: 0xd8c3a0 });   // mặt quầy
    const n = 8, w = (y1 - y0 + 0.2) / n;
    for (let i = 0; i < n; i++) { const a0 = y0 - 0.1 + i * w, a1 = a0 + w; f.poly(q(iso(x1, a0, H - 2), iso(x1, a1, H - 2), iso(x1 + 0.5, a1, H - 26), iso(x1 + 0.5, a0, H - 26))).fill(i % 2 ? 0xfffaf1 : accent).stroke({ width: 1.5 * R, color: O, alpha: 0.6 }); }
    f.poly(q(P(y0 + 0.08, H + 4), P(y1 - 0.08, H + 4), P(y1 - 0.08, H + 66), P(y0 + 0.08, H + 66))).fill(0x1f3d39).stroke(line);   // bảng hiệu trên nóc
    c.t.text = stage === "friends" ? "PHỐ MỚI ♥ GÓC PHỐ" : "PHỐ MỚI COFFEE"; c.t.style.fill = 0xfffaf1;
    const sp = iso(x1, (y0 + y1) / 2, H + 35);
    c.t.scale.set(1); c.t.scale.set(Math.min(1, ((y1 - y0 - 0.3) * 84 * 1.05) / Math.max(1, c.t.width)) * R);
    c.t.position.set(sp.x * R, sp.y * R);
  }
  private placeFruit(): void {
    const f = this.fruitC;
    if (!f) return;
    const on = this.st.fruit;
    if (f.s) f.s.visible = on;
    f.g.visible = on;
    if (f.vendor) f.vendor.visible = on;
    if (on === f.on) return;
    f.on = on;
    const g = f.g.clear(), R = this.rs, top = iso(FRUIT_K.gx, FRUIT_K.gy, 96);
    // đống trái cây trên mặt xe: dưa hấu, xoài, cam, thanh long, chuối
    const fruit: [number, number, number, number][] = [[-30, 0, 15, 0x2f7d32], [-6, -4, 12, 0xf2b21b], [14, 2, 11, 0xf08a24], [34, -2, 12, 0xd93a6e], [-18, -16, 11, 0xf08a24], [6, -18, 12, 0xf2b21b], [26, -16, 10, 0x2f7d32]];
    for (const [dx, dy, r, c] of fruit) g.circle((top.x + dx) * R, (top.y + dy) * R, r * R).fill(c).stroke({ width: 2 * R, color: 0x4b2e2e });
    g.moveTo((top.x - 44) * R, (top.y - 4) * R).quadraticCurveTo((top.x - 36) * R, (top.y - 28) * R, (top.x - 22) * R, (top.y - 30) * R).stroke({ width: 7 * R, color: 0xf7d34a, cap: "round" });   // nải chuối
  }
  private updateExtras(dt: number): void {
    const c = this.rivalC;
    if (c?.khang?.visible) {
      const p = iso(RIVAL_K.gx + RIVAL_K.w - 0.45, RIVAL_K.gy + RIVAL_K.d / 2), k = c.khang;
      k.wx = p.x; k.wy = p.y; k.dir = 1; k.back = false; k.front = true;
      const a = this.st.rivalBusy ? "brew" : "idle";
      if (k.anim !== a) k.play(a);
      k.update(dt); k.zIndex = RIVAL_K.gx + RIVAL_K.w - 0.45 + RIVAL_K.gy + RIVAL_K.d / 2;
    }
    const f = this.fruitC;
    if (f?.vendor?.visible) {
      const p = iso(FRUIT_K.gx + 0.15, FRUIT_K.gy + 0.75), v = f.vendor;
      v.wx = p.x; v.wy = p.y; v.dir = 1; v.back = false; v.front = true;
      if (v.anim !== "idle") v.play("idle");
      v.update(dt); v.zIndex = FRUIT_K.gx + FRUIT_K.gy + 0.92;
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
    for (const n of this.npcs) if (n.gx > ROAD.x0 - 0.2 && n.gx < ROAD.x1 + 0.2) obst.push({ x: n.gx, y: n.gy });   // nhân vật có tên đứng sát lòng đường cũng được xe nhường
    if (hero && hero.gx > ROAD.x0 - 0.3 && hero.gx < ROAD.x1 + 0.3) obst.push({ x: hero.gx, y: hero.gy });
    this.updateTraffic(dt, obst);
    this.updatePeds(dt);
    this.updateNpcs(dt);
    this.updateExtras(dt);
    for (const w of this.sway) w.s.skew.x = Math.sin(t * w.rate + w.ph) * w.amp + Math.sin(t * w.rate * 2.3 + w.ph * 2) * w.amp * 0.3;
    if (Math.floor(t * 20) !== Math.floor((t - dt) * 20)) this.drawRiver(t);   // sóng gợn: đường lượn chạy dọc sông, trôi chậm
    for (const b of this.boats) {
      b.gy -= b.sp * dt; if (b.gy < STREET.y0 - EXT) b.gy = STREET.y1 + EXT;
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
    this.updateAmbient(dt, night);
    for (const n of this.nightS) n.visible = night;
    for (const m of this.marks) {
      const d = hero ? Math.hypot(hero.gx - m.gx, hero.gy - m.gy) : 99, goal = !!this.goal && m.hot === this.goal, on = (d < 6 || goal) && (!m.night || night) && (!m.need || this.poiOn(m as unknown as Poi));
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
    for (const v of this.vehs) { if (!v.s.destroyed) v.s.destroy(); if (v.fl && !v.fl.destroyed) v.fl.destroy(); }
    for (const p of this.peds) if (!p.ai.destroyed) p.ai.destroy({ children: true });
    for (const n of this.npcs) if (!n.ai.destroyed) n.ai.destroy({ children: true });
    for (const o of [this.rivalC?.g, this.rivalC?.f, this.rivalC?.t, this.rivalC?.khang, this.fruitC?.s, this.fruitC?.g, this.fruitC?.vendor]) if (o && !o.destroyed) o.destroy({ children: true });
    this.rivalC = null; this.fruitC = null;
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
