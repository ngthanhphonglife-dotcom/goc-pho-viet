import { Container, Graphics, Rectangle, Sprite, Text, Texture } from "pixi.js";
import { Character, type Anim, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { FloorGuest } from "../core/ShopFloor";
import type { InteriorView, Near } from "./Interior";
import { loadImage } from "../core/preload";
import { xmasOn } from "../core/Xmas";

/**
 * 0.101.67 — Trong quán nhìn ngang (mặt cắt 2D, cùng phong cách chibi với ngoài phố).
 * Nền phòng 2400 x 1000 (khung ngang đúng tỉ lệ màn hình, dựng bằng tools/gen_room_land.py): tường + cửa sổ + cửa phía trên, sàn gạch phối cảnh phía dưới; đồ nội thất là sprite rời; người đi bằng bảng đi bộ chibi (Character).
 * Mọi toạ độ ở đây là "px phòng" (2400 rộng). Độ sâu: zIndex = y của chân. Tỉ lệ người / đồ theo y (xa nhỏ, gần to).
 * Cùng giao diện với Interior (hit / nearby / tripTo / errand / roam / doorPush ...) nên World và Boot dùng chung.
 */
const BASE = import.meta.env.BASE_URL + "art/room2/";
export const RW = 2400;
export const RH = 1000;
/** Hàng đầu của sàn (chân tường). */
const Y0 = 500;
/** Tỉ lệ theo độ sâu: sát tường sau 0.80, càng gần người chơi càng to (1.0 ở giữa sàn). */
const sc = (y: number) => 0.80 + (y - Y0) * 0.0008;
/** Cao người (px phòng) ở tỉ lệ 1. */
const PH = 235;
/** Bề rộng sàn: hai đầu phòng là hai mép màn hình, chừa một dải sát tường. */
const leftB = (_y: number) => 70;
const rightB = (y: number) => RW - leftB(y);
const BACK_Y = 520, FRONT_Y = 985;
const COUNTER = { x0: 1100, x1: 1830, y: 915, band: 30 };
const HOME = { x: 1870, y: 893 };
/** Ô khách đứng gọi món ở quầy (phía trên mặt quầy). */
const SLOT_Y = 790, SLOTS = [{ x: 1224 }, { x: 1465 }, { x: 1706 }];
const DOOR = { x: 2195, y: 530 };
const LANE_Y = 590;
/** Bàn (chân bàn). Hai hàng thoáng ở nửa trái; ghế trái = chẵn, ghế phải = lẻ. */
const DEFAULT_TABLES = [{ x: 300, y: 650 }, { x: 680, y: 650 }, { x: 1060, y: 650 }, { x: 480, y: 800 }, { x: 860, y: 800 }];
const TABLES: { x: number; y: number }[] = DEFAULT_TABLES.map((t) => ({ ...t }));
const SEAT_DX = 114;
const STAFF_SPOT = [{ x: 1060, y: 893 }, { x: 1950, y: 893 }];
const WAITER_SPOT = { x: 1040, y: 850 };
const STAGE = { x: 190, y: 830 };
/** Tủ lạnh sau quầy (vật cản + vùng cấm đặt bàn). */
const FRIDGE = { x: 1770, y: 585, x0: 1700, x1: 1840, y0: 520, y1: 595 };
const FURN = 0.90;
/** Tốc độ đi (px phòng / giây ở tỉ lệ 1). */
const SPEED = 290;

type Item = { w: number; h: number };
type Pt = { x: number; y: number };
interface Trip { pts: Pt[]; i: number; phase: 0 | 1 | 2; act: Anim; hold: number; hold0: number; carry: boolean; dir: 1 | -1; seat: number; stay?: boolean; back: Pt[]; t: number }

const stoolKeys = ["stool_red", "stool_blue", "stool_cushion", "stool_red", "stool_blue", "stool_cushion", "stool_red", "stool_blue", "stool_cushion", "stool_red"];
const tableKeys = ["table_round", "table_check", "table_round", "table_check", "table_tea"];

function inRect(x: number, y: number, r: { x0: number; x1: number; y0: number; y1: number }): boolean { return x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1; }

export class SideRoom {
  readonly root = new Container();
  private bgC = new Container();
  private layer = new Container();
  private over = new Container();
  private marks = new Graphics();
  private bubbles = new Container();
  private shade = new Graphics();
  private plaque = new Graphics();
  private brandT!: Text;
  private starT!: Text;
  private tex: Map<string, CharTextures> | null = null;
  private byId: Map<string, CharInfo>;
  private chars = new Map<string, Character>();
  private rs = 1;
  private it = new Map<string, Texture>();
  private meta: Record<string, Item> = {};
  ready = false;
  private loading: Promise<void> | null = null;
  // vật dựng sẵn
  private tabS: Sprite[] = [];
  private stoolS: Sprite[] = [];
  private tabNo: { g: Graphics; t: Text }[] = [];
  private lanterns: Sprite[] = [];
  private bonsai: Sprite | null = null;
  private frameS: Sprite | null = null;
  private pastryS: Sprite | null = null;
  private fridgeS: Sprite | null = null;
  private stageS: Sprite | null = null;
  private tpKey = "";
  private lay = { tables: 3, decor: [] as string[], pastry: false, kitchen: false };
  private layKey = "";
  private skyKey = "";
  private fx = 0;
  private dt = 0;
  private bubbleTexts = new Map<number, { g: Graphics; t: Text }>();
  // hero
  private hp: Pt = { ...HOME };
  private hdir: 1 | -1 = -1;
  private free = false;
  private hv = 0;
  private idleT = 0;
  roam = { x: 0, y: 0 };
  doorPush = 0;
  private trip: Trip | null = null;
  private ring: { seat: number; p: number; clean: boolean } | null = null;
  private npc = new Map<string, { pos: Pt; tr: Trip }>();
  private npcHome = new Map<string, Pt>();
  // khung nhìn
  private fit = { k: 1, x: 0, y: 0 };
  private css = { w: 0, h: 0 };
  private cam = { x: RW / 2 };
  private k0 = 1;
  outdoor = false;

  constructor(infos: CharInfo[], private rig: Rig) {
    this.byId = new Map(infos.map((c) => [c.id, c]));
    this.root.label = "sideroom";
    this.root.visible = false;
    this.layer.sortableChildren = true;
    this.marks.zIndex = 4000;
    this.layer.addChild(this.marks);
    this.root.addChild(this.bgC, this.layer, this.over, this.shade, this.bubbles);
  }

  /** Nạp ảnh nền + đồ nội thất (một lần; giữ trong bộ nhớ khi còn ở quán, giải phóng khi rời). */
  load(): Promise<void> {
    if (this.ready) return Promise.resolve();
    this.loading ??= (async () => {
      const j = await (await fetch(BASE + "room2.json")).json() as { room: [number, number]; items: Record<string, [number, number]> };
      const names = Object.keys(j.items);
      const room = await loadImage(BASE + "room_land.jpg");
      const imgs = await Promise.all(names.map((n) => loadImage(BASE + n + ".png")));
      this.it.set("room", Texture.from(room));
      names.forEach((n, i) => { this.it.set(n, Texture.from(imgs[i])); this.meta[n] = { w: j.items[n][0], h: j.items[n][1] }; });
      this.ready = true;
      this.build();
    })().finally(() => { this.loading = null; });
    return this.loading;
  }

  release(): void {
    for (const c of this.chars.values()) c.destroy({ children: true });
    this.chars.clear();
    for (const c of [...this.layer.children]) if (c !== this.marks) c.destroy({ children: true });
    for (const c of [...this.bgC.children, ...this.over.children]) c.destroy({ children: true });
    for (const b of this.bubbleTexts.values()) { b.g.destroy(); b.t.destroy(); }
    this.bubbleTexts.clear();
    for (const t of this.it.values()) t.destroy(true);
    this.it.clear(); this.meta = {};
    this.tabS = []; this.stoolS = []; this.tabNo = []; this.lanterns = [];
    this.bonsai = null; this.frameS = null; this.pastryS = null; this.fridgeS = null; this.stageS = null;
    this.ready = false; this.layKey = ""; this.skyKey = "";
    this.trip = null; this.free = false; this.hp = { ...HOME }; this.roam = { x: 0, y: 0 }; this.npc.clear(); this.npcHome.clear(); this.hv = 0; this.idleT = 0; this.doorPush = 0;
  }

  setTextures(tex: Map<string, CharTextures>, rs: number): void {
    this.tex = tex;
    this.rs = rs;
    for (const c of this.chars.values()) { const t = tex.get(c.info.id); if (t) c.setTextures(t); }
    if (this.ready) this.build();
  }

  setOutdoor(_on: boolean): void { this.outdoor = false; this.trip = null; this.free = false; this.hp = { ...HOME }; this.roam = { x: 0, y: 0 }; this.hv = 0; this.idleT = 0; this.doorPush = 0; this.cam.x = RW / 2; if (this.css.w) this.layout(this.css.w, this.css.h); }
  setGoal(_hot: string | null): void { /* chỉ có ngoài phố */ }
  xeomRide(): void { /* chỉ có ngoài phố */ }
  hitCart(): number | null { return null; }
  get heroAt(): Pt { return { ...this.hp }; }
  get busy(): boolean { return !!this.trip; }

  // ------------------------------------------------------------------ khung nhìn
  layout(cssW: number, cssH: number): void {
    this.css = { w: cssW, h: cssH };
    // chơi ngang: đáy phòng nằm trên thanh menu dưới (86% chiều cao), cả bề rộng phòng vừa khít màn hình (màn vuông hơn thì cuộn ngang)
    const bottom = cssH * (cssW > cssH * 1.1 ? 0.86 : 0.88);
    const k = Math.max(cssW / RW, bottom / RH);
    this.k0 = k;
    const vw = cssW / k;
    this.cam.x = vw >= RW ? RW / 2 : Math.max(vw / 2, Math.min(RW - vw / 2, this.cam.x));
    this.fit = { k, x: cssW / 2 - this.cam.x * k, y: bottom - RH * k };
    this.root.scale.set(k / this.rs);
    this.root.position.set(this.fit.x, this.fit.y);
  }
  panBy(dxPx: number, _dyPx: number): void { this.cam.x -= dxPx / this.k0; this.layout(this.css.w, this.css.h); }
  toRoom(px: number, py: number): Pt { return { x: (px - this.fit.x) / this.fit.k, y: (py - this.fit.y) / this.fit.k }; }
  private follow(dt: number): void {
    if (!this.css.w) return;
    const vw = this.css.w / this.k0;
    if (vw >= RW) return;
    const e = this.hp.x - this.cam.x, lim = vw * 0.18;
    if (Math.abs(e) > lim) { this.cam.x += (e - Math.sign(e) * lim) * Math.min(1, dt * 4); this.layout(this.css.w, this.css.h); }
  }

  // ------------------------------------------------------------------ dựng cảnh
  private spr(key: string, x: number, y: number, k = 1, ax = 0.5, ay = 1, z = y, into: Container = this.layer): Sprite {
    const R = this.rs, m = this.meta[key], s = new Sprite(this.it.get(key));
    s.width = m.w * k * R; s.height = m.h * k * R;
    s.anchor.set(ax, ay);
    s.position.set(x * R, y * R);
    s.zIndex = z;
    into.addChild(s);
    return s;
  }
  /** Đồ đặt theo độ sâu: kích thước nhân tỉ lệ theo y. */
  private dep(key: string, x: number, y: number, k = FURN, ay = 0.97, z = y): Sprite { return this.spr(key, x, y, k * sc(y), 0.5, ay, z); }

  private build(): void {
    if (!this.ready) return;
    this.chars.clear();   // nhân vật nằm trong `layer` nên bị huỷ cùng lớp; dựng lại khi cần
    this.npc.clear();
    for (const c of [...this.layer.children]) if (c !== this.marks) c.destroy({ children: true });
    for (const c of [...this.bgC.children, ...this.over.children]) c.destroy({ children: true });
    this.tabS = []; this.stoolS = []; this.tabNo = []; this.lanterns = [];
    this.pathCache.clear();
    const R = this.rs;
    // nền phòng
    const bg = new Graphics(); bg.rect(-3000 * R, -3000 * R, 7000 * R, 7000 * R).fill(0x2b1b1b);
    this.bgC.addChild(bg);
    const room = new Sprite(this.it.get("room")); room.width = RW * R; room.height = RH * R; this.bgC.addChild(room);
    // dải dưới đáy phòng (sau thanh menu dưới): lật gương phần sàn sát đáy cho liền, khỏi lộ viền đen
    const rt = this.it.get("room")!, EXT = 260;
    const ext = new Sprite(new Texture({ source: rt.source, frame: new Rectangle(0, rt.height - EXT, rt.width, EXT) }));
    ext.width = RW * R; ext.height = -EXT * R; ext.position.set(0, (RH + EXT) * R);
    this.bgC.addChild(ext);
    // bảng tên quán trên tường (trên cửa sổ)
    this.plaque = new Graphics();
    this.plaque.roundRect(R * 1670, R * 150, R * 250, R * 76, R * 12).fill(0x2e3b33).stroke({ width: 5 * R, color: 0x8a5a33, join: "round" });
    // chữ trên bảng tên: dựng mới mỗi lần (lớp `over` bị huỷ cùng các con khi dựng lại / giải phóng)
    this.brandT = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 30, fill: 0xfff3e0 } });
    this.brandT.anchor.set(0.5);
    this.starT = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 21, fill: 0xf2c26b } });
    this.starT.anchor.set(0.5);
    this.over.addChild(this.plaque, this.brandT, this.starT);
    this.brandT.position.set(1795 * R, 177 * R); this.starT.position.set(1795 * R, 208 * R);
    this.brandT.text = ""; this.starT.text = "";
    // quầy dọc tường sau
    const cw = COUNTER.x1 - COUNTER.x0;
    const ck = cw / this.meta.counter_f.w, cx = (COUNTER.x0 + COUNTER.x1) / 2;
    this.spr("counter_f", cx, COUNTER.y + 4, ck, 0.5, 1, COUNTER.y);
    this.spr("counter_b", cx, COUNTER.y + 4 - 286 * ck + 16 * ck, ck, 0.5, 1, 9000);
    this.pastryS = this.spr("pastry", cx + cw * 0.27, COUNTER.y + 4 - 286 * ck + 36 * ck, 0.5, 0.5, 1, COUNTER.y + 0.5);
    this.fridgeS = this.dep("fridge", FRIDGE.x, FRIDGE.y, 0.9, 0.99, FRIDGE.y);
    // đồ luôn có
    this.dep("bookshelf", 1565, 556, 0.62, 0.99, 556);
    this.dep("palm", 80, 640, 0.8);
    this.dep("monstera", 2330, 800, 0.8, 0.98);
    this.dep("catbed", 70, 960, 0.8, 0.9);
    this.spr("succulent", 855, 407, 0.3, 0.5, 1, 407, this.bgC);
    this.spr("clock", 605, 265, 0.42, 0.5, 0.5, 0, this.bgC);
    this.bonsai = this.dep("succulent", 1330, 640, 0.6, 0.98, 640); this.bonsai.visible = false;
    this.frameS = this.spr("frame", 1105, 262, 0.46, 0.5, 0.5, 0, this.bgC);
    this.stageS = this.dep("stage", STAGE.x, STAGE.y, 0.95, 0.95); this.stageS.visible = false;
    // bàn + ghế
    TABLES.forEach((t, i) => {
      for (let side = 0; side < 2; side++) {
        const sx = t.x + (side ? 1 : -1) * SEAT_DX * sc(t.y);
        this.stoolS.push(this.dep(stoolKeys[i * 2 + side], sx, t.y + 4, 0.78 * FURN, 0.97, t.y + 4));
      }
      this.tabS.push(this.dep(tableKeys[i], t.x, t.y, FURN, 0.97, t.y + 0.2));
      const s = sc(t.y), c = new Graphics(), tx = new Text({ text: String(i + 1), style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 30 * R, fill: 0x4b2e2e } });
      c.circle(0, 0, 17 * R * s).fill(0xfff3e0).stroke({ width: 2.5 * R, color: 0x4b2e2e });
      tx.anchor.set(0.5); tx.scale.set(s);
      const nx = t.x * R, ny = (t.y - 86 * s) * R;
      c.position.set(nx, ny); tx.position.set(nx, ny + 1);
      c.zIndex = t.y + 0.3; tx.zIndex = t.y + 0.31;
      this.layer.addChild(c, tx); this.tabNo.push({ g: c, t: tx });
    });
    // đèn lồng treo trần
    for (const [x, y, k] of [[480, 96, 0.55], [1230, 96, 0.55]] as const) { const l = this.spr("lantern", x, y, k, 0.5, 0, 6000, this.over); this.lanterns.push(l); }
    if (xmasOn()) this.drawXmas(R);
    this.drawDecor();
  }

  /** Giáng sinh (20/12 → 01/01 theo ngày thật): dây đèn dọc tường trên, vòng thông giữa các cửa sổ, ngôi sao treo. */
  private drawXmas(R: number): void {
    const g = new Graphics(), cols = [0xe0392f, 0xf2c14e, 0x3f8f6b, 0xffffff];
    const SPAN = 400, Y = 40, SAG = 46;
    for (let x0 = -20, n = 0; x0 < RW; x0 += SPAN) {
      const at = (t: number) => ({ x: x0 + SPAN * t, y: Y + SAG * 4 * t * (1 - t) });
      g.moveTo(x0 * R, Y * R);
      for (let i = 1; i <= 10; i++) { const p = at(i / 10); g.lineTo(p.x * R, p.y * R); }
      g.stroke({ width: 3.5 * R, color: 0x3a2a22 });
      for (let i = 1; i <= 9; i++, n++) {
        const p = at(i / 10), c = cols[n % 4];
        g.circle(p.x * R, (p.y + 12) * R, 15 * R).fill({ color: c, alpha: 0.22 });
        g.circle(p.x * R, (p.y + 12) * R, 8 * R).fill(c).stroke({ width: 2 * R, color: 0x3a2a22 });
        g.circle((p.x - 2.5) * R, (p.y + 9) * R, 2.4 * R).fill({ color: 0xffffff, alpha: 0.75 });
      }
    }
    for (const x of [700, 1560, 2030]) {       // vòng thông + nơ
      const y = 232;
      g.circle(x * R, y * R, 38 * R).fill(0x2f7d4f).stroke({ width: 4 * R, color: 0x1e5236 });
      g.circle(x * R, y * R, 19 * R).fill(0x2a6a45);
      for (const a of [0.5, 2.0, 3.6, 5.2]) g.circle((x + 28 * Math.cos(a)) * R, (y + 28 * Math.sin(a)) * R, 5 * R).fill(0xe0392f);
      g.poly([x - 20, y + 30, x, y + 42, x + 20, y + 30, x + 17, y + 56, x, y + 42, x - 17, y + 56].map((v) => v * R)).fill(0xe0392f).stroke({ width: 2.5 * R, color: 0x8f1f18 });
    }
    for (const [x, y] of [[560, 140], [1180, 130]] as const) {   // ngôi sao vàng treo
      const pts: number[] = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 11 : 26; pts.push((x + r * Math.cos(a)) * R, (y + r * Math.sin(a)) * R); }
      g.moveTo(x * R, 70 * R).lineTo(x * R, (y - 26) * R).stroke({ width: 2.5 * R, color: 0x3a2a22 });
      g.poly(pts).fill(0xf2c14e).stroke({ width: 3 * R, color: 0xb8862a, join: "round" });
    }
    this.over.addChild(g);
  }

  private drawDecor(): void {
    this.lanterns.forEach((l) => { l.visible = this.lay.decor.includes("denlong"); });
    if (this.bonsai) this.bonsai.visible = this.lay.decor.includes("caycanh");
    if (this.frameS) this.frameS.visible = this.lay.decor.includes("tranh");
    this.tabS.forEach((s, i) => { s.visible = i < this.lay.tables; this.stoolS[i * 2].visible = i < this.lay.tables; this.stoolS[i * 2 + 1].visible = i < this.lay.tables; });
    this.tabNo.forEach((n, i) => { n.g.visible = n.t.visible = i < this.lay.tables; });
    if (this.pastryS) this.pastryS.visible = this.lay.pastry;
    if (this.fridgeS) this.fridgeS.visible = this.lay.kitchen;
  }

  private drawSky(minute: number): void {
    const h = minute / 60, key = h < 6 || h >= 19 ? "night" : h >= 17 ? "dusk" : "day";
    if (key === this.skyKey) return;
    this.skyKey = key;
    const R = this.rs, g = this.shade.clear();
    if (key === "day") return;
    g.rect(-3000 * R, -3000 * R, 7000 * R, 7000 * R).fill({ color: key === "night" ? 0x1c2b5a : 0xf2a05a, alpha: key === "night" ? 0.3 : 0.14 });
  }

  // ------------------------------------------------------------------ nhân vật
  private char(key: string, look: string): Character | null {
    let c = this.chars.get(key);
    if (c) return c;
    const info = this.byId.get(look) ?? this.byId.get("kh_dl1");
    if (!info) return null;
    c = new Character(info, this.rig);
    c.label = "room-char";
    c.tappable = false;
    const t = this.tex?.get(info.id);
    if (t) c.setTextures(t);
    this.layer.addChild(c);
    this.chars.set(key, c);
    return c;
  }
  private put(key: string, look: string, p: Pt, dir: 1 | -1, anim: Anim, zAdd = 0.5, scaleBias = 1): Character | null {
    const c = this.char(key, look);
    if (!c) return null;
    const s = sc(p.y);
    c.visible = true;
    c.wx = p.x; c.wy = p.y; c.dir = dir; c.front = false; c.back = false;
    if (c.anim !== anim) c.play(anim);
    c.update(this.dt);
    c.scale.set(this.rs * s * scaleBias * PH / this.rig.height);
    c.zIndex = p.y + zAdd;
    return c;
  }

  // ------------------------------------------------------------------ chỗ ngồi, đường đi
  seatSpot(seat: number): { x: number; y: number; dir: 1 | -1; s: number } {
    const t = TABLES[Math.min(TABLES.length - 1, seat >> 1)], s = sc(t.y), side = seat % 2 ? 1 : -1;
    return { x: t.x + side * SEAT_DX * s, y: t.y + 4, dir: (side > 0 ? -1 : 1) as 1 | -1, s };
  }
  /** Chỗ khách đứng: ô ở quầy (đang gọi / chờ ly) hoặc ghế. */
  spotOf(gu: FloorGuest): { x: number; y: number; dir: 1 | -1; s: number } {
    if (gu.slot !== undefined) return { x: SLOTS[gu.slot].x, y: SLOT_Y, dir: 1, s: sc(SLOT_Y) };
    return this.seatSpot(gu.seat);
  }
  /** Đường đi từ cửa tới ô quầy. */
  private counterPath(slot: number): Pt[] {
    return [{ x: DOOR.x, y: DOOR.y }, ...this.route({ x: DOOR.x, y: LANE_Y }, { x: SLOTS[slot].x, y: SLOT_Y })];
  }
  private obstacles(): { x0: number; x1: number; y0: number; y1: number }[] {
    const o = [{ x0: COUNTER.x0 - 10, x1: COUNTER.x1, y0: COUNTER.y - COUNTER.band, y1: COUNTER.y + 6 }, { x0: FRIDGE.x0, x1: FRIDGE.x1, y0: FRIDGE.y0, y1: FRIDGE.y1 }];
    for (let i = 0; i < this.lay.tables; i++) { const t = TABLES[i], s = sc(t.y); o.push({ x0: t.x - (SEAT_DX + 50) * s, x1: t.x + (SEAT_DX + 50) * s, y0: t.y - 24 * s, y1: t.y + 16 * s }); }
    return o;
  }
  blocked(x: number, y: number): boolean {
    if (y < BACK_Y || y > FRONT_Y || x < leftB(y) || x > rightB(y)) return true;
    for (const r of this.obstacles()) if (inRect(x, y, r)) return true;
    return false;
  }
  private behindOk = false; protected _b(): boolean { return this.behindOk; }
  private slideTo(p: Pt, dx: number, dy: number): Pt {
    if (!this.blocked(p.x + dx, p.y + dy)) return { x: p.x + dx, y: p.y + dy };
    if (!this.blocked(p.x + dx, p.y)) return { x: p.x + dx, y: p.y };
    if (!this.blocked(p.x, p.y + dy)) return { x: p.x, y: p.y + dy };
    return p;
  }
  // ------------------------------------------------------------------ tìm đường (lưới 20 px, A*)
  private pathCache = new Map<string, Pt[] | null>();
  private static readonly CELL = 20;
  private static readonly GX0 = 40;
  private static readonly GY0 = 500;
  private static readonly GW = 116;
  private static readonly GH = 25;
  private cellFree(cx: number, cy: number): boolean {
    if (cx < 0 || cy < 0 || cx >= SideRoom.GW || cy >= SideRoom.GH) return false;
    return !this.blocked(SideRoom.GX0 + cx * SideRoom.CELL, SideRoom.GY0 + cy * SideRoom.CELL);
  }
  private toCell(p: Pt): { cx: number; cy: number } | null {
    const c0 = Math.round((p.x - SideRoom.GX0) / SideRoom.CELL), r0 = Math.round((p.y - SideRoom.GY0) / SideRoom.CELL);
    if (this.cellFree(c0, r0)) return { cx: c0, cy: r0 };
    for (let r = 1; r <= 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (this.cellFree(c0 + dx, r0 + dy)) return { cx: c0 + dx, cy: r0 + dy };
    }
    return null;
  }
  private lineClear(a: Pt, b: Pt): boolean {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 8);
    for (let i = 1; i < n; i++) { const f = i / n; if (this.blocked(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f)) return false; }
    return true;
  }
  /** Các ô đi tới được từ điểm xuất phát (để kiểm tra bàn đặt không bít lối). */
  private reachable(from: Pt): Set<number> | null {
    const st = this.toCell(from);
    if (!st) return null;
    const W = SideRoom.GW, seen = new Set<number>([st.cy * W + st.cx]), q = [st];
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = c.cx + dx, ny = c.cy + dy, k = ny * W + nx;
        if (!seen.has(k) && this.cellFree(nx, ny)) { seen.add(k); q.push({ cx: nx, cy: ny }); }
      }
    }
    return seen;
  }
  /** Đường đi (không gồm điểm đầu) từ a tới b né bàn ghế và quầy; null nếu không có lối. */
  private walkPath(a: Pt, b: Pt): Pt[] | null {
    const key = `${Math.round(a.x / 4)},${Math.round(a.y / 4)}>${Math.round(b.x / 4)},${Math.round(b.y / 4)}`;
    if (this.pathCache.has(key)) return this.pathCache.get(key)!;
    const res = this.astar(a, b);
    if (this.pathCache.size > 400) this.pathCache.clear();
    this.pathCache.set(key, res);
    return res;
  }
  private astar(a: Pt, b: Pt): Pt[] | null {
    if (this.lineClear(a, b)) return [b];
    const sc0 = this.toCell(a), gc = this.toCell(b);
    if (!sc0 || !gc) return null;
    const W = SideRoom.GW, N = W * SideRoom.GH, g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    const idx = (c: { cx: number; cy: number }) => c.cy * W + c.cx, gi = idx(gc);
    const hf = (i: number) => { const dx = Math.abs((i % W) - gc.cx), dy = Math.abs(Math.floor(i / W) - gc.cy); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
    const open: number[] = [idx(sc0)]; g[idx(sc0)] = 0;
    const f = new Float32Array(N); f[idx(sc0)] = hf(idx(sc0));
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i;
      const cur = open.splice(bi, 1)[0];
      if (cur === gi) break;
      closed[cur] = 1;
      const cx = cur % W, cy = Math.floor(cur / W);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = cx + dx, ny = cy + dy;
        if (!this.cellFree(nx, ny)) continue;
        if (dx && dy && (!this.cellFree(cx + dx, cy) || !this.cellFree(cx, cy + dy))) continue;
        const ni = ny * W + nx;
        if (closed[ni]) continue;
        const ng = g[cur] + (dx && dy ? 1.41 : 1);
        if (ng < g[ni]) { g[ni] = ng; from[ni] = cur; f[ni] = ng + hf(ni); if (!open.includes(ni)) open.push(ni); }
      }
    }
    if (from[gi] < 0 && gi !== idx(sc0)) return null;
    const cells: Pt[] = [];
    for (let i = gi; i >= 0; i = from[i]) { cells.push({ x: SideRoom.GX0 + (i % W) * SideRoom.CELL, y: SideRoom.GY0 + Math.floor(i / W) * SideRoom.CELL }); if (i === idx(sc0)) break; }
    cells.reverse();
    // rút gọn: đi thẳng được tới điểm xa nhất thì bỏ các điểm giữa
    const pts: Pt[] = [a, ...cells.slice(1), b], out: Pt[] = [];
    let cur = pts[0], i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && !this.lineClear(cur, pts[j])) j--;
      out.push(pts[j]); cur = pts[j]; i = j;
    }
    return out;
  }
  /** Đường đi cho chủ quán / người phụ / khách: không gồm điểm đầu. */
  private route(a: Pt, b: Pt): Pt[] { return this.walkPath(a, b) ?? [b]; }
  /** Điểm đứng trước ghế (phía trước bàn) để khách tới rồi ngồi xuống. */
  private seatApproach(seat: number): Pt {
    const sp = this.seatSpot(seat);
    return { x: sp.x, y: sp.y + 30 * sp.s };
  }
  /** Đường vào / ra của khách: cửa → (tìm đường né bàn) → ghế. */
  guestPath(seat: number): Pt[] {
    const sp = this.seatSpot(seat);
    return [{ x: DOOR.x, y: DOOR.y }, ...this.route({ x: DOOR.x, y: LANE_Y }, this.seatApproach(seat)), { x: sp.x, y: sp.y }];
  }
  private along(pts: Pt[], u: number): { p: Pt; dir: 1 | -1 } {
    const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y)), tot = segs.reduce((a, b) => a + b, 0) || 1;
    let d = u * tot, dir: 1 | -1 = 1;
    for (let i = 0; i < segs.length; i++) {
      const a = pts[i], b = pts[i + 1];
      if (Math.abs(b.x - a.x) > 1) dir = b.x > a.x ? 1 : -1;
      if (d <= segs[i] || i === segs.length - 1) { const f = segs[i] ? Math.min(1, d / segs[i]) : 1; return { p: { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }, dir }; }
      d -= segs[i];
    }
    return { p: pts[pts.length - 1], dir };
  }
  private standSpot(seat: number, wide = 0): Pt {
    const t = TABLES[Math.min(TABLES.length - 1, seat >> 1)], s = sc(t.y), side = seat % 2 ? 1 : -1;
    return { x: t.x + side * (50 + wide) * s, y: t.y + 30 * s };
  }
  private mkTrip(from: Pt, seat: number, act: "serve" | "fix", stay: boolean, wide = 0): Trip {
    const stand = this.standSpot(seat, wide), side = seat % 2 ? 1 : -1;
    const hold = act === "serve" ? 1.1 : 1.6;
    return { pts: this.route(from, stand), back: [], i: 0, phase: 0, act, hold, hold0: hold, carry: act === "serve", dir: side as 1 | -1, seat, stay, t: 0 };
  }

  // ------------------------------------------------------------------ chủ quán đi lại
  tripTo(seat: number, act: "serve" | "fix"): void {
    if (this.trip || !this.ready) return;
    const tr = this.mkTrip(this.hp, seat, act, this.free);
    const home = this.route(this.standSpot(seat), HOME);
    tr.back = tr.stay ? [] : home;
    this.trip = tr;
  }
  private goHome(): void {
    if (this.trip) return;
    this.trip = { pts: [], back: this.route(this.hp, HOME), i: 0, phase: 2, act: "serve", hold: 0, hold0: 1, carry: false, dir: 1, seat: -1, t: 0 };
  }
  errand(key: string, seat: number, act: "serve" | "fix"): void {
    const home = this.npcHome.get(key);
    if (!home || this.npc.has(key) || !this.root.visible) return;
    const tr = this.mkTrip(home, seat, act, false, 24);
    tr.back = this.route(this.standSpot(seat, 24), home);
    tr.hold = act === "serve" ? 1.0 : 1.4; tr.hold0 = tr.hold;
    this.npc.set(key, { pos: { ...home }, tr });
  }
  private stepTrip(tr: Trip, pos: Pt, dt: number): { pos: Pt; dir: 1 | -1; carry: boolean; hold: boolean; walking: boolean; done: boolean } {
    let dir = tr.dir, carry = false, hold = false, walking = false, done = false;
    tr.t += dt;
    if (tr.phase === 1) { tr.hold -= dt; hold = true; carry = tr.carry; if (tr.hold <= 0) { tr.phase = 2; tr.i = 0; } }
    else {
      const list = tr.phase === 0 ? tr.pts : tr.back, tgt = list[tr.i];
      if (!tgt) { if (tr.phase === 0) tr.phase = 1; else done = true; }
      else {
        const dx = tgt.x - pos.x, dy = tgt.y - pos.y, d = Math.hypot(dx, dy), m = SPEED * sc(pos.y) * dt;
        if (d <= m) { pos = { x: tgt.x, y: tgt.y }; tr.i++; } else pos = { x: pos.x + dx / d * m, y: pos.y + dy / d * m };
        if (Math.abs(dx) > 2) dir = dx > 0 ? 1 : -1;
        walking = true; carry = tr.phase === 0 && tr.carry;
      }
    }
    if (tr.t > 14) done = true;   // phòng hờ kẹt
    return { pos, dir, carry, hold, walking, done };
  }

  nearby(guests: FloorGuest[], dirty: number[], _minute = 720): Near | null {
    if (!this.ready || this.trip || !this.root.visible) return null;
    const me = this.hp;
    let best: { d: number; r: Near } | null = null;
    const near = (seat: number) => {
      const t = TABLES[Math.min(TABLES.length - 1, seat >> 1)], s = sc(t.y);
      return Math.hypot((me.x - t.x) / s, (me.y - (t.y + 30 * s)) * 1.6 / s) / 1.0;
    };
    const LIM = 190;
    for (const gu of guests) {
      if (gu.state !== "order") continue;
      const d = gu.slot !== undefined ? (me.y > 800 ? 0 : 999) : near(gu.seat);
      if (d < LIM && (!best || d < best.d)) best = { d, r: { kind: "guest", uid: gu.uid, label: gu.slot !== undefined ? "Phục vụ ở quầy" : `Phục vụ bàn ${(gu.seat >> 1) + 1}` } };
    }
    for (const sd of dirty) {
      const d = near(sd);
      if (d < LIM && (!best || d < best.d)) best = { d, r: { kind: "dirty", seat: sd, label: `Dọn bàn ${(sd >> 1) + 1}` } };
    }
    if (!best && me.y < 570 && me.x > DOOR.x - 120) best = { d: 0, r: { kind: "door", label: "Ra phố" } };
    return best ? best.r : null;
  }

  private updateHero(v: InteriorView, dt: number): void {
    const h = this.hero(v);
    if (!h) return;
    const tr = this.trip;
    this.ring = null;
    let anim: Anim = v.me?.anim ?? "idle", dir = this.hdir;
    let carry = false;
    if (tr) {
      this.behindOk = true;
      const r = this.stepTrip(tr, this.hp, dt);
      this.hp = r.pos; dir = r.dir; carry = r.carry; this.hv = 0; this.idleT = 0;
      if (r.hold) { this.ring = { seat: tr.seat, p: Math.min(1, Math.max(0, 1 - tr.hold / tr.hold0)), clean: tr.act === "fix" }; anim = tr.act; }
      else if (r.walking) anim = "walk";
      if (r.done) {
        if (tr.stay) { this.trip = null; this.free = true; this.hdir = tr.dir; }
        else { this.trip = null; this.hp = { ...HOME }; this.free = false; }
      }
    } else {
      const mag = Math.hypot(this.roam.x, this.roam.y);
      this.hv += ((mag > 0.12 ? 1 : 0) - this.hv) * Math.min(1, dt * 12);
      if (this.hv <= 0.05) this.doorPush = 0;
      if (this.hv > 0.05) {
        // ra khỏi chỗ sau quầy thì phải đi qua đầu phải của quầy
        const wasBehind = false;
        this.behindOk = wasBehind;
        const m = SPEED * sc(this.hp.y) * dt * this.hv, vx = this.roam.x / Math.max(1, mag) * Math.min(1, mag), vy = this.roam.y / Math.max(1, mag) * Math.min(1, mag);
        this.hp = this.slideTo(this.hp, vx * m, vy * m * 0.62);
        if (wasBehind && this.hp.y > COUNTER.y - 6) this.hp = { x: this.hp.x, y: COUNTER.y - 8 };
        this.free = true; this.idleT = 0;
        if (Math.abs(vx) > 0.08) { this.hdir = vx > 0 ? 1 : -1; }
        dir = this.hdir;
        const into = this.hp.x > DOOR.x - 120 && this.hp.y < 560 && this.roam.y < -0.45;
        this.doorPush = into ? this.doorPush + dt : 0;
        anim = "walk";
      } else if (this.free) {
        if (v.me?.anim === "brew") this.goHome();
        else {
          this.idleT += dt;
          const ph = this.idleT % 16;
          anim = ph > 4 && ph < 5.6 ? "wave" : ph > 9 && ph < 10.8 ? "talk" : "idle";
        }
      } else this.hp = { ...HOME };
    }
    
    h.cup = carry ? 1 : 0;
    this.put("hero", v.me!.look, this.hp, dir, anim, 0.5);
  }
  private hero(v: InteriorView): Character | null {
    const c = this.chars.get("hero");
    if (!v.me) { if (c) c.visible = false; return null; }
    return this.char("hero", v.me.look);
  }

  // ------------------------------------------------------------------ sắp xếp bàn (kéo thả)
  arrange = false;
  onArrange: (pos: Pt[]) => void = () => {};
  onArrangeFail: (msg: string) => void = () => {};
  adrag: { i: number; x: number; y: number; ok: boolean; moved: boolean; reason: string } | null = null;
  private tableRect(x: number, y: number, pad = 0) { const s = sc(y); return { x0: x - (SEAT_DX + 50) * s - pad, x1: x + (SEAT_DX + 50) * s + pad, y0: y - 24 * s - pad, y1: y + 16 * s + pad }; }
  /** Đặt bàn theo vị trí đã lưu (null / thiếu = vị trí mặc định). */
  private setTablePos(pos?: ({ x: number; y: number } | null)[]): void {
    for (let i = 0; i < TABLES.length; i++) { const p = pos?.[i]; TABLES[i] = p ? { x: p.x, y: p.y } : { ...DEFAULT_TABLES[i] }; }
    this.pathCache.clear();
    if (this.ready) this.build();
  }
  setArrange(on: boolean): void { this.arrange = on; this.adrag = null; if (on) { this.trip = null; this.free = false; this.hp = { ...HOME }; this.npc.clear(); } }
  /** Kiểm tra một chỗ đặt bàn: trong sàn, không đè bàn khác / quầy / tủ lạnh, không bít lối đi. */
  private canPlace(i: number, x: number, y: number): string {
    const s = sc(y), r = this.tableRect(x, y);
    if (y < 600 || y > 880) return "Đặt bàn trong khoảng sàn giữa quán.";
    if (r.x0 < leftB(y) + 8 || r.x1 > rightB(y) - 30) return "Bàn sát tường quá.";
    const zones = [{ x0: COUNTER.x0 - 20, x1: COUNTER.x1 + 20, y0: SLOT_Y - 95, y1: COUNTER.y + 10 }, { x0: FRIDGE.x0 - 10, x1: FRIDGE.x1 + 10, y0: 520, y1: 640 }, { x0: DOOR.x - 140, x1: DOOR.x + 160, y0: 500, y1: 700 }];
    for (const z of zones) if (r.x0 < z.x1 && r.x1 > z.x0 && r.y0 < z.y1 && r.y1 > z.y0) return "Chỗ này vướng quầy hoặc lối ra vào.";
    for (let j = 0; j < this.lay.tables; j++) {
      if (j === i) continue;
      const o = this.tableRect(TABLES[j].x, TABLES[j].y, 14);
      if (r.x0 < o.x1 && r.x1 > o.x0 && r.y0 < o.y1 && r.y1 > o.y0) return "Đè lên bàn khác.";
    }
    // thử đặt rồi xem mọi ghế và ô quầy còn tới được từ cửa không
    const old = TABLES[i]; TABLES[i] = { x, y };
    let bad = "";
    try {
      const reach = this.reachable({ x: DOOR.x, y: LANE_Y }), W = SideRoom.GW;
      const need: Pt[] = [HOME, ...SLOTS.map((sl) => ({ x: sl.x, y: SLOT_Y }))];
      for (let t = 0; t < this.lay.tables * 2; t++) need.push(this.seatApproach(t));
      if (!reach) bad = "Bàn bít lối vào.";
      else for (const q of need) { const c = this.toCell(q); if (!c || !reach.has(c.cy * W + c.cx)) { bad = "Bàn bít lối đi tới ghế."; break; } }
    } finally { TABLES[i] = old; }
    void s;
    return bad;
  }
  arrangeDown(px: number, py: number): boolean {
    if (!this.arrange || !this.ready) return false;
    const p = this.toRoom(px, py);
    let best = -1, bd = 1e9;
    for (let i = 0; i < this.lay.tables; i++) {
      const t = TABLES[i], s = sc(t.y);
      if (Math.abs(p.x - t.x) < (SEAT_DX + 70) * s && p.y > t.y - 140 * s && p.y < t.y + 40 * s) { const d = Math.hypot(p.x - t.x, (p.y - t.y) * 2); if (d < bd) { bd = d; best = i; } }
    }
    if (best < 0) return false;
    this.adrag = { i: best, x: TABLES[best].x, y: TABLES[best].y, ok: true, moved: false, reason: "" };
    return true;
  }
  arrangeMove(px: number, py: number): void {
    const d = this.adrag;
    if (!d) return;
    const p = this.toRoom(px, py);
    const x = Math.round(p.x / 10) * 10, y = Math.round((p.y + 20) / 10) * 10;
    if (x === d.x && y === d.y) return;
    d.x = x; d.y = y; d.moved = true;
    d.reason = this.canPlace(d.i, x, y); d.ok = !d.reason;
  }
  arrangeUp(cancelled: boolean): void {
    const d = this.adrag;
    this.adrag = null;
    if (!d || !d.moved || cancelled) return;
    if (!d.ok) { this.onArrangeFail(d.reason || "Không đặt được ở đây."); return; }
    TABLES[d.i] = { x: d.x, y: d.y };
    this.pathCache.clear();
    this.trip = null; this.npc.clear();
    this.build();
    this.onArrange(TABLES.map((t) => ({ ...t })));
  }

  // ------------------------------------------------------------------ mỗi khung
  update(v: InteriorView, dt: number): void {
    if (!this.root.visible || !this.tex || !this.ready) return;
    const R = (n: number) => n * this.rs;
    this.dt = dt;
    if (v.layout) {
      const key = `${v.layout.tables}|${v.layout.decor.join(",")}|${v.layout.pastry ? 1 : 0}|${v.layout.kitchen ? 1 : 0}`;
      const tpKey = JSON.stringify(v.layout.tablePos ?? null);
      if (tpKey !== this.tpKey) { this.tpKey = tpKey; this.setTablePos(v.layout.tablePos); }
      if (key !== this.layKey) { this.layKey = key; this.pathCache.clear(); this.lay = { tables: Math.min(TABLES.length, v.layout.tables), decor: [...v.layout.decor], pastry: v.layout.pastry, kitchen: !!v.layout.kitchen }; this.drawDecor(); }
    }
    this.drawSky(v.minute);
    if (this.brandT.text !== v.brand) { this.brandT.text = v.brand; this.brandT.scale.set(1); this.brandT.scale.set(Math.min(1, 236 / Math.max(1, this.brandT.width / this.rs)) * this.rs); }
    if (v.stars !== undefined) {
      const st = `${"★".repeat(Math.round(v.stars))}${"☆".repeat(5 - Math.round(v.stars))} ${v.stars.toFixed(1).replace(".", ",")}`;
      if (this.starT.text !== st) this.starT.text = st;
      this.starT.scale.set(this.rs); this.starT.visible = true;
    } else this.starT.visible = false;
    const seen = new Set<string>(["hero"]);
    this.updateHero(v, dt);
    this.follow(dt);
    const putNpc = (key: string, look: string, home: Pt, dir0: 1 | -1, anim: Anim) => {
      this.npcHome.set(key, home);
      seen.add(key);
      const n = this.npc.get(key);
      if (!n) { this.put(key, look, home, dir0, anim, 0.5); return; }
      const r = this.stepTrip(n.tr, n.pos, dt);
      n.pos = r.pos;
      if (r.done) { this.npc.delete(key); this.put(key, look, home, dir0, anim, 0.5); return; }
      const c = this.put(key, look, n.pos, r.dir, r.hold ? (n.tr.act === "fix" ? "fix" : "serve") : r.walking ? "walk" : "idle", 0.5);
      if (c) c.cup = r.carry ? 1 : 0;
    };
    v.staff.slice(0, 2).forEach((s, i) => putNpc("staff#" + s.look, s.look, STAFF_SPOT[i], i ? -1 : 1, s.anim));
    if (v.waiter) putNpc("waiter", v.waiter.look, WAITER_SPOT, -1, v.waiter.anim);
    if (this.stageS) this.stageS.visible = !!v.music;
    if (v.music) { seen.add("musician"); this.put("musician", "kh_dl2", { x: STAGE.x - 10, y: STAGE.y - 6 }, -1, "sit", 0.6); }
    this.fx += dt;
    // khách
    for (const gu of v.guests) {
      const key = "g#" + gu.uid, sp = this.seatSpot(gu.seat);
      seen.add(key);
      const k = Math.min(1, gu.t / (gu.slot !== undefined ? 4.2 : 3.4));
      const mood = gu.state === "eat" ? "drink" : gu.state === "order" ? (gu.patience / Math.max(1, gu.max) < 0.45 ? "wave" : "talk") : "wait";
      if (gu.slot !== undefined) {
        // đứng ở quầy gọi món
        const pts = this.counterPath(gu.slot);
        if (gu.state === "enter" && k < 1) { const q = this.along(pts, k); this.put(key, gu.look, q.p, q.dir, "walk", 0.5); }
        else if (gu.state === "leave") { const q = this.along(pts, 1 - Math.min(1, gu.t / 3.4)); this.put(key, gu.look, q.p, (-q.dir) as 1 | -1, "walk", 0.5); }
        else {
          const c = this.put(key, gu.look, { x: SLOTS[gu.slot].x, y: SLOT_Y }, 1, mood === "wave" ? "wave" : "idle", 0.5);
          if (c) { c.cup = 0; c.talkMode = "speak"; }
        }
        continue;
      }
      const pts = this.guestPath(gu.seat);
      if (gu.state === "enter") {
        if (k >= 1) this.put(key, gu.look, { x: sp.x, y: sp.y }, sp.dir, "sit", 0.6);
        else { const q = this.along(pts, k); this.put(key, gu.look, q.p, q.dir, "walk", 0.5); }
      } else if (gu.state === "leave") {
        const q = this.along(pts, 1 - k); this.put(key, gu.look, q.p, (-q.dir) as 1 | -1, "walk", 0.5);
      } else if (gu.state === "eat" && gu.fromSlot !== undefined && gu.t < 3.2) {
        // vừa nhận ly ở quầy: cầm ly đi về bàn
        const way = this.route({ x: SLOTS[gu.fromSlot].x, y: SLOT_Y }, { x: sp.x, y: sp.y }), q = this.along([{ x: SLOTS[gu.fromSlot].x, y: SLOT_Y }, ...way], gu.t / 3.2);
        const c = this.put(key, gu.look, q.p, q.dir, "walk", 0.5);
        if (c) c.cup = 1;
      } else {
        const prev = this.chars.get(key), seatedBefore = !!prev && (prev.anim === "sit" || prev.anim === "wave");
        const c = this.put(key, gu.look, { x: sp.x, y: sp.y }, sp.dir, mood === "wave" && seatedBefore ? "wave" : "sit", 0.6);
        if (c) { c.cup = 0; c.talkMode = mood === "talk" || mood === "wave" ? "speak" : null; }
      }
    }
    for (const [key, c] of this.chars) {
      if (seen.has(key)) continue;
      if (key.startsWith("g#")) { this.layer.removeChild(c); c.destroy({ children: true }); this.chars.delete(key); }
      else c.visible = false;
    }
    // ghế có khách ngồi thì ghế vẫn hiện (người ngồi đè lên); ly bẩn, đĩa món, bóng bay, nốt nhạc, vòng tiến độ
    const m = this.marks.clear();
    if (this.arrange) {
      for (let i = 0; i < this.lay.tables; i++) {
        const t = this.adrag && this.adrag.i === i ? { x: this.adrag.x, y: this.adrag.y } : TABLES[i], s = sc(t.y), ok = !this.adrag || this.adrag.i !== i || this.adrag.ok, col = ok ? 0x3f8a3a : 0xd9463b;
        m.ellipse(R(t.x), R(t.y + 6 * s), R((SEAT_DX + 52) * s), R(34 * s)).fill({ color: col, alpha: this.adrag?.i === i ? 0.28 : 0.12 }).stroke({ width: R(4), color: col, alpha: 0.85 });
        m.circle(R(t.x), R(t.y + 6 * s), R(7)).fill({ color: col, alpha: 0.9 });
      }
    }
    const tc = (ti: number) => { const t = TABLES[Math.min(TABLES.length - 1, ti)], s = sc(t.y); return { x: t.x, y: t.y - 90 * s, s }; };
    for (const ti of new Set((v.partySeats ?? []).map((i) => i >> 1))) {
      const c = tc(ti);
      for (const side of [-1, 1]) {
        const bx = c.x + side * 110 * c.s, bob = Math.sin(this.fx * 2 + ti + side) * 5;
        for (const [dx, dy, col] of [[-14, 0, 0xe58fb0], [12, -10, 0xf2c26b], [0, -30, 0x8fc1d4]] as const) {
          m.moveTo(R(bx), R(c.y + 30)).lineTo(R(bx + dx * c.s), R(c.y - 150 * c.s + dy * c.s + bob)).stroke({ width: R(1.5), color: 0x4b2e2e });
          m.ellipse(R(bx + dx * c.s), R(c.y - 166 * c.s + dy * c.s + bob), R(13 * c.s), R(17 * c.s)).fill(col).stroke({ width: R(2), color: 0x4b2e2e });
        }
      }
    }
    if (v.music) for (let k = 0; k < 3; k++) {
      const ph = (this.fx * 0.6 + k / 3) % 1, nx = STAGE.x - 50 + k * 34 + Math.sin((this.fx + k) * 2) * 12, ny = STAGE.y - 260 - ph * 160;
      m.circle(R(nx), R(ny), R(10)).fill({ color: 0x4b2e2e, alpha: 1 - ph });
      m.rect(R(nx + 7), R(ny - 38), R(4), R(38)).fill({ color: 0x4b2e2e, alpha: 1 - ph });
    }
    for (const i of v.dirty) {
      const c = tc(i >> 1), x = c.x + (i % 2 ? 34 : -34) * c.s, y = c.y + 2, z = c.s;
      m.roundRect(R(x - 10 * z), R(y - 26 * z), R(20 * z), R(26 * z), R(4)).fill(0xfffaf1).stroke({ width: R(2), color: 0x4b2e2e }); m.rect(R(x - 7 * z), R(y - 19 * z), R(14 * z), R(9 * z)).fill(0x6b3f22);
    }
    for (const gu of v.guests) {
      if (gu.state !== "eat") continue;
      const c = tc(gu.seat >> 1), x = c.x + (gu.seat % 2 ? 40 : -40) * c.s, y = c.y + 8 * c.s, z = c.s;
      m.ellipse(R(x), R(y), R(30 * z), R(10 * z)).fill(0xfffaf1).stroke({ width: R(2.5), color: 0x4b2e2e });
      m.ellipse(R(x), R(y - 3 * z), R(18 * z), R(6 * z)).fill(gu.recipe.startsWith("banh") ? 0xe3a857 : 0x6b3f22);
    }
    if (this.ring) {
      const c = tc(this.ring.seat >> 1), x = c.x + (this.ring.seat % 2 ? 40 : -40) * c.s, y = c.y - 150 * c.s, r = 28;
      m.circle(R(x), R(y), R(r)).fill({ color: 0xfffaf1, alpha: 0.92 }).stroke({ width: R(3), color: 0x4b2e2e });
      m.moveTo(R(x), R(y)).arc(R(x), R(y), R(r - 5), -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.ring.p).closePath().fill(this.ring.clean ? 0x5c9ac4 : 0x3f8a3a);
    }
    // bong bóng món
    const want = new Set<number>();
    for (const gu of v.guests) {
      if (gu.state !== "order") continue;
      want.add(gu.uid);
      let b = this.bubbleTexts.get(gu.uid);
      if (!b) {
        const t = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 31, fill: 0x4b2e2e } });
        t.anchor.set(0.5);
        b = { g: new Graphics(), t };
        this.bubbles.addChild(b.g, b.t);
        this.bubbleTexts.set(gu.uid, b);
      }
      const sp = this.spotOf(gu), name = v.names[gu.recipe] ?? gu.recipe, ready = v.ready.includes(gu.recipe);
      const bx = Math.max(110, Math.min(RW - 110, sp.x + ((gu.slot ?? gu.seat) % 2 ? 40 : -40))), by = sp.y - PH * 0.82 * sp.s - 62 - ((gu.slot ?? gu.seat) % 2 ? 0 : 62), w = 190, hh = 62, p = Math.max(0, gu.patience / Math.max(1, gu.max));
      b.g.clear()
        .roundRect(R(bx - w / 2), R(by - hh / 2), R(w), R(hh), R(16)).fill(ready ? 0xe6f6dc : 0xfffaf1).stroke({ width: R(3), color: ready ? 0x3f8a3a : 0x4b2e2e })
        .moveTo(R(bx - 9), R(by + hh / 2)).lineTo(R(bx + ((gu.slot ?? gu.seat) % 2 ? 22 : -22)), R(by + hh / 2 + 22)).lineTo(R(bx + 9), R(by + hh / 2)).closePath().fill(ready ? 0xe6f6dc : 0xfffaf1)
        .roundRect(R(bx - w / 2 + 14), R(by + hh / 2 - 9), R((w - 28) * p), R(5), R(2.5)).fill(p > 0.5 ? 0x3f8a3a : p > 0.25 ? 0xe0a21b : 0xd9463b);
      if (gu.special) {
        const cx = bx - w / 2 + 6, cy = by - hh / 2 + 4, pts: number[] = [];
        for (let k = 0; k < 10; k++) { const ang = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 9 : 19; pts.push(R(cx + rr * Math.cos(ang)), R(cy + rr * Math.sin(ang))); }
        b.g.poly(pts).fill(0xe6b325).stroke({ width: R(2.5), color: 0x4b2e2e });
      }
      if (b.t.text !== name) b.t.text = name;
      b.t.scale.set(1); b.t.scale.set(Math.min(1, (w - 24) / Math.max(1, b.t.width)) * this.rs);
      b.t.position.set(R(bx), R(by - 4));
    }
    for (const [uid, b] of this.bubbleTexts) if (!want.has(uid)) { b.g.destroy(); b.t.destroy(); this.bubbleTexts.delete(uid); }
  }

  /** Chạm vào phòng: khách đang gọi món, ly bẩn trên bàn, hoặc quầy. */
  hit(px: number, py: number, guests: FloorGuest[], dirty: number[]): { kind: "guest"; uid: number } | { kind: "dirty"; seat: number } | { kind: "counter" } | null {
    const p = this.toRoom(px, py);
    for (const gu of guests) {
      if (gu.state !== "order") continue;
      const sp = this.spotOf(gu);
      if (Math.abs(p.x - sp.x) < 120 * sp.s && p.y > sp.y - PH * sp.s - 100 && p.y < sp.y + 30) return { kind: "guest", uid: gu.uid };
    }
    for (const i of dirty) { const t = TABLES[Math.min(TABLES.length - 1, i >> 1)], s = sc(t.y); if (Math.abs(p.x - t.x) < 170 * s && p.y > t.y - 200 * s && p.y < t.y + 20) return { kind: "dirty", seat: i }; }
    if (p.x >= COUNTER.x0 - 10 && p.x <= COUNTER.x1 + 10 && p.y >= COUNTER.y - 330 && p.y <= COUNTER.y + 10) return { kind: "counter" };
    return null;
  }
}
