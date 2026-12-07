import { Container, Graphics, Sprite, Text, type Texture } from "pixi.js";
import { Character, type Anim, type CharInfo, type CharTextures, type Rig } from "./Character";
import { HeroAI, type HeroMeta, type PoseMeta } from "./HeroAI";
import type { FloorGuest } from "../core/ShopFloor";

/**
 * Phase 72 — Cảnh trong quán nhìn chéo (isometric 2:1), dựng từ sprite vẽ bằng AI.
 * Hai bức tường sau (trái: gx=0, phải: gy=0) + sàn gạch bông 7x7 ô; quầy pha sát tường trái (chủ quán đứng sau quầy),
 * tủ mát, kệ, cửa sổ, cửa ra vào ở tường phải. Bàn gỗ + ghế nhựa đặt sau bàn (khách ngồi quay mặt ra phía người chơi).
 * Toạ độ lưới (gx, gy): +gx đi xuống bên phải, +gy đi xuống bên trái; độ sâu = gx + gy (xếp lớp theo chân).
 * Đơn vị phòng 1080 x 1800 như trước; mọi thứ nằm trong một lớp sắp theo zIndex = độ sâu.
 * Chủ quán là HeroAI (ghép khớp từ ảnh AI), khách / người phụ vẫn là nhân vật vector (thu nhỏ cho vừa cảnh).
 */
export const ROOM_W = 1080;
export const ROOM_H = 1800;
const TW = 168, TH = 84, N = 7, OX = 540, OY = 640, WH = 382, F = 168 / 110;
/** Khu đất rộng quanh quán: sân hiên bên phải (gx 7..11), vườn phía trước (gy 7..10), vỉa hè (gx 11..12), đường (gx 12..15). */
const GX = 15, GY = 10, PATIO_X = 11, SIDEWALK_X = 12;
const WORLD = { l: iso0(0, GY).x - 160, r: iso0(GX, 0).x + 160, t: iso0(0, 0, WH).y - 140, b: iso0(GX, GY).y + 120 };
function iso0(gx: number, gy: number, z = 0) { return { x: OX + (gx - gy) * TW / 2, y: OY + (gx + gy) * TH / 2 - z }; }
export type Grid = { gx: number; gy: number };
/** Lưới → toạ độ phòng. */
export const iso = (gx: number, gy: number, z = 0) => ({ x: OX + (gx - gy) * TW / 2, y: OY + (gx + gy) * TH / 2 - z });
/** Chỗ đứng sau quầy: chủ quán ở giữa, người phụ hai bên; phục vụ bàn ở đầu quầy. */
export const BAR_SPOTS = { me: { gx: 0.62, gy: 2.8 }, staff: [{ gx: 0.62, gy: 1.75 }, { gx: 0.62, gy: 3.8 }], waiter: { gx: 2.2, gy: 0.5 }, musician: { gx: 6.2, gy: 6.1 } };
/** Bàn (góc gx, gy của mặt bàn); 3 bàn có sẵn + 2 chỗ kê thêm. Mỗi bàn 2 ghế nhựa sau bàn. */
export const TABLES = [{ x: 5.0, y: 3.3 }, { x: 3.0, y: 4.3 }, { x: 5.0, y: 5.3 }, { x: 3.4, y: 1.0 }, { x: 3.0, y: 6.0 }];
/** Ghế i của bàn i>>1: chẵn = ghế trái (gx-.48, gy+.27), lẻ = ghế phải (gx+.27, gy-.48). */
export const seatGrid = (i: number): Grid & { dir: 1 | -1 } => { const t = TABLES[i >> 1]; return i % 2 ? { gx: t.x + 0.27, gy: t.y - 0.48, dir: -1 } : { gx: t.x - 0.48, gy: t.y + 0.27, dir: 1 }; };
export const seatPos = (i: number) => { const s = seatGrid(i), p = iso(s.gx, s.gy); return { x: p.x, y: p.y, dir: s.dir }; };
const AISLE = 6.3;
const DOORSTEP: Grid = { gx: 5.6, gy: 0.55 };
const HEAD_ROOM = 205;
const ITEM_KEYS = ["table", "stoolR", "stoolB", "counter", "fridge", "shelf", "plant", "succulent", "lantern", "winR", "winL", "board", "door"];
export const ISO_ITEMS = ITEM_KEYS;
export const ISO_HERO = ["head", "head_blink", "head_talk", "torso", "armL", "armR", "legL", "legR", "back"];
export interface IsoMeta { items: Record<string, { w: number; h: number }>; hero: HeroMeta }

export interface InteriorView { guests: FloorGuest[]; dirty: number[]; staff: { look: string; anim: Anim }[]; me: { look: string; anim: Anim } | null; brand: string; minute: number; ready: string[]; names: Record<string, string>;
  /** Phase 66: số bàn, đồ trang trí, tủ bánh — đổi thì vẽ lại phòng. */
  layout?: { tables: number; decor: string[]; pastry: boolean; kitchen?: boolean };
  /** Phase 67: điểm đánh giá, đêm nhạc, phục vụ bàn, ghế của nhóm tiệc (vẽ bóng bay). */
  stars?: number; music?: boolean; waiter?: { look: string; anim: Anim } | null; partySeats?: number[] }

interface Trip { go: Grid[]; back: Grid[]; i: number; phase: 0 | 1 | 2; act: Anim; hold: number; carry: boolean; dir: 1 | -1 }

export class Interior {
  readonly root = new Container();
  private bg = new Graphics();
  private wall = new Container();
  private decorG = new Graphics();
  private layer = new Container();
  private over = new Container();
  private shade = new Graphics();
  private marks = new Graphics();
  private bubbles = new Container();
  private brandT: Text;
  private starT: Text;
  private fx = 0;
  private chars = new Map<string, Character>();
  private tex: Map<string, CharTextures> | null = null;
  private byId: Map<string, CharInfo>;
  private rs = 1;
  private skyKey = "";
  private lay = { tables: 3, decor: [] as string[], pastry: false, kitchen: false };
  private layKey = "3||0|0";
  private bubbleTexts = new Map<number, { g: Graphics; t: Text }>();
  private fit = { k: 1, x: 0, y: 0 };
  // sprite AI
  private isoMeta: IsoMeta | null = null;
  private tabS: Sprite[] = [];
  private stoolS: Sprite[] = [];
  private lanternX: Sprite[] = [];
  private bonsai: Sprite | null = null;
  private pastryG = new Graphics();
  private kitchenG = new Graphics();
  private counterBox = { x0: 0, x1: 0, y0: 0, y1: 0 };
  private hero: HeroAI | null = null;
  private hp: Grid = { ...BAR_SPOTS.me };
  private trip: Trip | null = null;

  constructor(infos: CharInfo[], private rig: Rig) {
    this.byId = new Map(infos.map((c) => [c.id, c]));
    this.root.label = "interior";
    this.root.visible = false;
    this.layer.sortableChildren = true;
    this.brandT = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 29, fill: 0xfff3e0 } });
    this.brandT.anchor.set(0.5);
    this.starT = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 22, fill: 0xf2c26b } });
    this.starT.anchor.set(0.5, 0);
    this.layer.addChild(this.marks);
    this.marks.zIndex = 60;
    this.root.addChild(this.bg, this.wall, this.decorG, this.layer, this.over, this.shade, this.bubbles);
    this.wall.addChild(this.brandT, this.starT);
  }

  /** Sprite AI (đồ nội thất + các mảnh chủ quán) đã raster: dựng cảnh. */
  setIso(meta: IsoMeta, tex: Map<string, Texture>, rs: number, poses?: PoseMeta): void {
    this.isoMeta = meta;
    this.rs = rs;
    for (const c of this.chars.values()) c.destroy({ children: true });   // raster lại: dựng mới toàn bộ
    this.chars.clear();
    this.hero?.destroy({ children: true });
    this.buildScene(tex);
    this.hero = new HeroAI(meta.hero, tex, rs);
    if (poses) this.hero.setPoses(poses, tex);
    this.layer.addChild(this.hero);
    this.draw();
  }

  setTextures(tex: Map<string, CharTextures>, rs: number): void {
    this.tex = tex;
    this.rs = rs;
    for (const [id, c] of this.chars) { const t = tex.get(id.split("#")[0]); if (t) c.setTextures(t); }
    this.draw();
  }

  private cam = { x: 700, y: 980 };
  /** Khung nhìn thu nhỏ để thấy cả quán lẫn sân vườn xung quanh; kéo (hai chiều) để xem khắp khu đất. */
  layout(cssW: number, cssH: number): void {
    this.css = { w: cssW, h: cssH };
    const wide = cssW > cssH * 1.1;
    const k = wide ? Math.min(cssW / 1600, cssH / 950) : cssW / 1200;
    this.k0 = k;
    const vw = cssW / k, vh = cssH / k;
    const clampAxis = (v: number, lo: number, hi: number, half: number, frac: number) => (hi - lo < half * 2 * 0.98 ? (lo + hi) / 2 : Math.max(lo + half * frac * 2, Math.min(hi - half * (2 - frac * 2), v)));
    this.cam.x = clampAxis(this.cam.x, WORLD.l, WORLD.r, vw / 2, 0.5);
    this.cam.y = clampAxis(this.cam.y, WORLD.t, WORLD.b, vh / 2, 0.48);
    this.fit = { k, x: cssW / 2 - this.cam.x * k, y: cssH * 0.48 - this.cam.y * k };
    this.root.scale.set(k / this.rs);
    this.root.position.set(this.fit.x, this.fit.y);
  }
  private k0 = 1;
  private css = { w: 0, h: 0 };

  /** Kéo xem khu đất (px CSS; kéo sang phải thì cảnh dịch sang phải). */
  panBy(dxPx: number, dyPx: number): void {
    this.cam.x -= dxPx / this.k0; this.cam.y -= dyPx / this.k0;
    this.layout(this.css.w, this.css.h);
  }

  /** Toạ độ màn hình (px CSS) → toạ độ phòng. */
  toRoom(px: number, py: number): { x: number; y: number } { return { x: (px - this.fit.x) / this.fit.k, y: (py - this.fit.y) / this.fit.k }; }

  // ------------------------------------------------------------------ dựng cảnh
  private spr(tex: Map<string, Texture>, key: string, gx: number, gy: number, ax = 0.5, ay = 1, z = 0, flip = false): Sprite {
    const m = this.isoMeta!.items[key], s = new Sprite(tex.get("iso:" + key));
    const R = this.rs;
    s.width = m.w * R; s.height = m.h * R;
    s.anchor.set(ax, ay);
    const p = iso(gx, gy, z);
    s.position.set(p.x * R, p.y * R);
    if (flip) s.scale.x *= -1;
    return s;
  }

  private buildScene(tex: Map<string, Texture>): void {
    for (const c of [this.layer.children.slice(), this.wall.children.slice(), this.over.children.slice()].flat()) if (c !== this.marks && c !== this.brandT && c !== this.starT) c.destroy();
    this.tabS = []; this.stoolS = []; this.lanternX = [];
    const add = (s: Sprite, depth: number, into: Container = this.layer) => { s.zIndex = depth; into.addChild(s); return s; };
    // trang trí tường (sprite AI)
    const wallAt = (k: string, gx: number, gy: number, z: number, flip = false) => add(this.spr(tex, k, gx, gy, 0.5, 0.5, z * F, flip), 0, this.wall);
    wallAt("board", 0, 1.4, 150); wallAt("shelf", 0, 2.95, 170); wallAt("winL", 0, 5.2, 150);
    wallAt("winR", 1.1, 0, 150); wallAt("winR", 2.8, 0, 150); wallAt("door", 5.6, 0, 80, true);
    // đồ đứng: quầy, tủ mát, cây
    const cs = add(this.spr(tex, "counter", 1.95, 4.2, 0.27, 0.985), 1.95 + 4.2);
    const cm = this.isoMeta!.items.counter, cp = iso(1.95, 4.2);
    this.counterBox = { x0: cp.x - 0.27 * cm.w, x1: cp.x + 0.73 * cm.w, y0: cp.y - 0.985 * cm.h, y1: cp.y + 10 };
    void cs;
    add(this.spr(tex, "fridge", 0.95, 6.3, 0.5, 0.985), 7.25);
    add(this.spr(tex, "plant", 6.75, 0.85, 0.5, 0.98), 7.6);
    add(this.spr(tex, "plant", 2.3, 6.9, 0.5, 0.98), 9.2);
    add(this.spr(tex, "succulent", 5.6, 6.8, 0.5, 0.95), 12.4);
    this.bonsai = add(this.spr(tex, "succulent", 6.7, 2.4, 0.5, 0.95), 9.1); this.bonsai.scale.set(this.bonsai.scale.x * 1.7, this.bonsai.scale.y * 1.7); this.bonsai.visible = false;
    // ngoài trời: bàn ngoài sân hiên có ô, cây to ở vườn, đèn đường, chậu cây dọc vỉa hè
    const big = (sp: Sprite, k: number) => { sp.scale.set(sp.scale.x * k, sp.scale.y * k); return sp; };
    for (const [tx, ty] of [[8.0, 1.0], [9.6, 3.2], [8.2, 5.0]] as const) {
      add(this.spr(tex, tx % 2 ? "stoolB" : "stoolR", tx - 0.48, ty + 0.27, 0.5, 0.97), tx + ty - 0.2);
      add(this.spr(tex, "stoolR", tx + 0.27, ty - 0.48, 0.5, 0.97), tx + ty - 0.2);
      add(this.spr(tex, "table", tx + 0.5, ty + 0.5, 0.5, 0.975), tx + ty + 1);
      const u = new Graphics(), R = this.rs, c = iso(tx + 0.5, ty + 0.5), top = c.y - 300;
      u.moveTo(c.x * R, (c.y - 20) * R).lineTo(c.x * R, top * R).stroke({ width: 7 * R, color: 0x7a4b2e, cap: "round" });
      u.ellipse(c.x * R, (top + 6) * R, 100 * R, 38 * R).fill(0xd9463b).stroke({ width: 3 * R, color: 0x4b2e2e });
      for (let k = -2; k <= 2; k++) u.poly([c.x * R, (top - 20) * R, (c.x + k * 46 - 20) * R, (top + 40) * R, (c.x + k * 46 + 20) * R, (top + 40) * R]).fill(k % 2 ? 0xfff3e0 : 0xd9463b);
      u.ellipse(c.x * R, (top - 20) * R, 118 * R, 12 * R).fill({ color: 0x000000, alpha: 0 });
      u.zIndex = tx + ty + 1.2; this.layer.addChild(u);
    }
    for (const [gx, gy, k] of [[10.2, 9.2, 1.7], [0.9, 9.4, 1.5], [4.6, 9.7, 1.5], [10.6, 7.5, 1.3]] as const) add(big(this.spr(tex, "plant", gx, gy, 0.5, 0.98), k), gx + gy);
    for (const [gx, gy] of [[11.45, 1.5], [11.45, 5.5], [11.45, 9.0]] as const) {
      const l = new Graphics(), R = this.rs, c = iso(gx, gy);
      l.ellipse(c.x * R, c.y * R, 22 * R, 8 * R).fill({ color: 0x2b1a12, alpha: 0.25 });
      l.moveTo(c.x * R, c.y * R).lineTo(c.x * R, (c.y - 300) * R).stroke({ width: 9 * R, color: 0x3a3a3a, cap: "round" });
      l.roundRect((c.x - 20) * R, (c.y - 340) * R, 40 * R, 44 * R, 8 * R).fill(0xfff1b8).stroke({ width: 4 * R, color: 0x3a3a3a });
      l.poly([(c.x - 28) * R, (c.y - 340) * R, (c.x + 28) * R, (c.y - 340) * R, c.x * R, (c.y - 366) * R]).fill(0x3a3a3a);
      l.zIndex = gx + gy; this.layer.addChild(l);
    }
    for (const [gx, gy] of [[11.5, 3.5], [11.5, 7.2]] as const) add(this.spr(tex, "succulent", gx, gy, 0.5, 0.95), gx + gy);
    // bàn + ghế
    const stoolKeys = ["stoolR", "stoolB", "stoolR", "stoolR", "stoolB", "stoolR", "stoolR", "stoolB", "stoolB", "stoolR"];
    TABLES.forEach((t, i) => {
      for (let side = 0; side < 2; side++) {
        const g = seatGrid(i * 2 + side);
        this.stoolS.push(add(this.spr(tex, stoolKeys[i * 2 + side], g.gx, g.gy, 0.5, 0.97), g.gx + g.gy));
      }
      this.tabS.push(add(this.spr(tex, "table", t.x + 0.5, t.y + 0.5, 0.5, 0.975), t.x + t.y + 1));
    });
    // đèn lồng treo
    for (const [gx, gy] of [[4.6, 2.2], [2.2, 1.0], [6.0, 4.2]] as const) { const l = add(this.spr(tex, "lantern", gx, gy, 0.5, 0, 215 * F), 99, this.over); this.lanternX.push(l); }
    // bày trí thêm trên quầy
    this.pastryG.zIndex = 1.95 + 4.2 + 0.01; this.kitchenG.zIndex = 1.95 + 4.2 + 0.01;
    this.layer.addChild(this.pastryG, this.kitchenG);
    this.drawCounterExtras();
  }

  /** Hộp nhìn chéo (cho tủ bánh, bếp). */
  private box(g: Graphics, x0: number, y0: number, x1: number, y1: number, z0: number, h: number, c: { t: number; l: number; r: number }, line = 0x4b2e2e): void {
    const R = this.rs, q = (...pts: { x: number; y: number }[]) => pts.flatMap((p) => [p.x * R, p.y * R]);
    g.poly(q(iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z0 + h), iso(x0, y1, z0 + h))).fill(c.l).stroke({ width: 3 * R, color: line, join: "round" });
    g.poly(q(iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z0 + h), iso(x1, y0, z0 + h))).fill(c.r).stroke({ width: 3 * R, color: line, join: "round" });
    g.poly(q(iso(x0, y0, z0 + h), iso(x1, y0, z0 + h), iso(x1, y1, z0 + h), iso(x0, y1, z0 + h))).fill(c.t).stroke({ width: 3 * R, color: line, join: "round" });
  }

  private drawCounterExtras(): void {
    const R = this.rs, p = this.pastryG.clear(), k = this.kitchenG.clear();
    // tủ kính bánh ngọt trên đầu quầy (gần cửa)
    this.box(p, 0.9, 1.9, 1.5, 2.5, 135, 34, { t: 0xdff1f7, l: 0xbfe3f2, r: 0x9fcbe0 });
    for (const [gx, gy, c] of [[1.0, 2.0, 0xf2c26b], [1.2, 2.2, 0xe58fb0], [1.0, 2.35, 0x6b3f22]] as const) { const q = iso(gx, gy, 171); p.roundRect((q.x - 10) * R, (q.y - 6) * R, 20 * R, 13 * R, 4 * R).fill(c).stroke({ width: 2 * R, color: 0x4b2e2e }); }
    // bếp gas nhỏ có chảo, hơi bốc
    this.box(k, 0.7, 3.5, 1.4, 4.0, 135, 22, { t: 0x4a4744, l: 0x3d3a38, r: 0x2e2b2b });
    const q = iso(1.05, 3.75, 157);
    k.ellipse(q.x * R, q.y * R, 30 * R, 11 * R).fill(0x2e2b2b).stroke({ width: 3 * R, color: 0x4b2e2e });
    k.circle((q.x - 6) * R, (q.y - 4) * R, 6 * R).fill(0xfffdf7); k.circle((q.x - 5) * R, (q.y - 4) * R, 2.5 * R).fill(0xf7b733);
    for (const dx of [-8, 10]) k.moveTo((q.x + dx) * R, (q.y - 12) * R).quadraticCurveTo((q.x + dx - 9) * R, (q.y - 32) * R, (q.x + dx) * R, (q.y - 50) * R).stroke({ width: 4 * R, color: 0xb9b2a8, alpha: 0.8, cap: "round" });
  }

  /** Nền: khoảng trống tối quanh phòng, hai tường, sàn gạch bông, mép sàn; trang trí thay đổi theo nâng cấp ở decorG. */
  private draw(): void {
    if (!this.isoMeta) return;
    const R = this.rs, O = 0x4b2e2e, g = this.bg.clear();
    const q = (...pts: { x: number; y: number }[]) => pts.flatMap((p) => [p.x * R, p.y * R]);
    const lw = 3 * F * R;
    g.rect(-3000 * R, -3000 * R, 7080 * R, 7000 * R).fill(0x2b1b1b);
    // mép đất dày (như lát cắt khu đất)
    g.poly(q(iso(0, GY, 0), iso(GX, GY, 0), iso(GX, GY, -34), iso(0, GY, -34))).fill(0x7a5a38).stroke({ width: lw, color: O, join: "round" });
    g.poly(q(iso(GX, 0, 0), iso(GX, GY, 0), iso(GX, GY, -34), iso(GX, 0, -34))).fill(0x5e4429).stroke({ width: lw, color: O, join: "round" });
    const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let gx = 0; gx < GX; gx++) for (let gy = 0; gy < GY; gy++) {
      const inRoom = gx < N && gy < N, patio = !inRoom && gx < PATIO_X && gy < N, garden = gy >= N && gx < PATIO_X, side = gx === PATIO_X, road = gx >= SIDEWALK_X;
      const path = garden && gx >= 3 && gx < 5;
      const col = inRoom ? ((gx + gy) % 2 ? 0xede2cb : 0xf6ecd8) : patio ? ((gx + gy) % 2 ? 0xd6c8aa : 0xe0d4ba) : path ? ((gx + gy) % 2 ? 0xd3c7ae : 0xddd1b8) : garden ? ((gx + gy) % 2 ? 0x86b562 : 0x8fbf6a) : side ? ((gx + gy) % 2 ? 0xcfc9bd : 0xd9d3c7) : road ? 0x66625e : 0x8fbf6a;
      g.poly(q(iso(gx, gy), iso(gx + 1, gy), iso(gx + 1, gy + 1), iso(gx, gy + 1))).fill(col).stroke({ width: (inRoom ? 1.5 : 1) * R, color: O, alpha: inRoom ? 0.14 : 0.1 });
      const c = iso(gx + 0.5, gy + 0.5);
      if (inRoom) {
        g.ellipse(c.x * R, c.y * R, 7 * F * R, 3.5 * F * R).fill({ color: 0xc96a4a, alpha: 0.5 });
        for (const [dx, dy] of [[0, -9], [14, 0], [0, 9], [-14, 0]]) g.ellipse((c.x + dx * F) * R, (c.y + dy * F) * R, (dx ? 7 : 4) * F * R, (dy ? 4 : 2.5) * F * R).fill({ color: 0x5c8a7a, alpha: 0.4 });
      } else if (garden && !path) {   // cỏ: vài chùm cỏ đậm, hoa nhỏ
        for (let k = 0; k < 3; k++) { const h = hash(gx * 7 + k, gy * 3 + k), dx = (hash(gx + k, gy) - 0.5) * 120, dy = (hash(gx, gy + k) - 0.5) * 50; g.ellipse((c.x + dx) * R, (c.y + dy) * R, (6 + h * 6) * R, 3 * R).fill({ color: 0x5e9a4a, alpha: 0.55 }); if (h > 0.8) g.circle((c.x + dx) * R, (c.y + dy - 4) * R, 3.5 * R).fill(h > 0.9 ? 0xf2c26b : 0xe58fb0); }
      } else if (road && gx === 13 && gy % 2 === 0) {   // vạch kẻ đường
        g.poly(q(iso(gx + 0.46, gy + 0.1), iso(gx + 0.54, gy + 0.1), iso(gx + 0.54, gy + 0.9), iso(gx + 0.46, gy + 0.9))).fill(0xf1e6c8);
      } else if (patio) g.ellipse(c.x * R, c.y * R, 5 * R, 2.5 * R).fill({ color: 0x8a7a5a, alpha: 0.18 });
    }
    // lề đường: bó vỉa
    g.poly(q(iso(SIDEWALK_X, 0, 0), iso(SIDEWALK_X, GY, 0), iso(SIDEWALK_X, GY, 8), iso(SIDEWALK_X, 0, 8))).fill(0xb7b0a3);
    // hàng rào cây phía sau sân hiên và bên trái vườn (nằm sau mọi thứ)
    const hedge = { t: 0x6ea457, l: 0x5a8c47, r: 0x4a7a3a };
    this.box(g, N, -0.3, PATIO_X, 0.05, 0, 64, hedge);
    this.box(g, -0.3, N, 0.05, GY, 0, 64, hedge);
    // hai tường sau
    g.poly(q(iso(0, 0), iso(N, 0), iso(N, 0, WH), iso(0, 0, WH))).fill(0xf6e3c2).stroke({ width: lw, color: O, join: "round" });
    g.poly(q(iso(0, 0), iso(0, N), iso(0, N, WH), iso(0, 0, WH))).fill(0xefd8b0).stroke({ width: lw, color: O, join: "round" });
    g.poly(q(iso(0, 0), iso(N, 0), iso(N, 0, 70 * F), iso(0, 0, 70 * F))).fill(0xa87545);
    g.poly(q(iso(0, 0), iso(0, N), iso(0, N, 70 * F), iso(0, 0, 70 * F))).fill(0x8f6038);
    g.moveTo(...q(iso(0, 0, 70 * F)) as [number, number]).lineTo(...q(iso(N, 0, 70 * F)) as [number, number]).stroke({ width: 2 * R, color: O, alpha: 0.5 });
    g.moveTo(...q(iso(0, 0, 70 * F)) as [number, number]).lineTo(...q(iso(0, N, 70 * F)) as [number, number]).stroke({ width: 2 * R, color: O, alpha: 0.5 });
    // bảng tên quán trên tường phải (hình bình hành theo mặt tường)
    const sa = 1.9, sb = 4.6, z0 = 312, z1 = 392, sc = iso((sa + sb) / 2, 0, (z0 + z1) / 2);
    g.poly(q(iso(sa, 0, z0), iso(sb, 0, z0), iso(sb, 0, z1), iso(sa, 0, z1))).fill(0x2e3b33).stroke({ width: 5 * R, color: 0x8a5a33, join: "round" });
    this.brandT.position.set(sc.x * R, (sc.y - 14) * R);
    this.brandT.skew.set(0, Math.atan(TH / TW));
    this.starT.position.set(sc.x * R, (sc.y + 6) * R);
    this.starT.skew.set(0, Math.atan(TH / TW));
    this.drawDecor();
    this.skyKey = "";
  }

  /** Phần trang trí đổi theo nâng cấp: tranh, đèn lồng, cây cảnh, tủ bánh, bếp, bàn thứ 4 và 5. */
  private drawDecor(): void {
    if (!this.isoMeta) return;
    const R = this.rs, O = 0x4b2e2e, g = this.decorG.clear();
    const q = (...pts: { x: number; y: number }[]) => pts.flatMap((p) => [p.x * R, p.y * R]);
    if (this.lay.decor.includes("tranh")) {   // tranh phố cũ trên tường phải, giữa cửa sổ và cửa ra vào
      const a = 3.85, b2 = 4.65, z0 = 100 * F, z1 = 190 * F;
      g.poly(q(iso(a, 0, z0), iso(b2, 0, z0), iso(b2, 0, z1), iso(a, 0, z1))).fill(0xa87545).stroke({ width: 4 * R, color: O, join: "round" });
      const i = 0.07, w = b2 - a, h = z1 - z0;
      g.poly(q(iso(a + i * w, 0, z0 + i * h), iso(b2 - i * w, 0, z0 + i * h), iso(b2 - i * w, 0, z1 - i * h), iso(a + i * w, 0, z1 - i * h))).fill(0xbfe3f2);
      g.poly(q(iso(a + i * w, 0, z0 + i * h), iso(b2 - i * w, 0, z0 + i * h), iso(b2 - i * w, 0, z0 + h * 0.4), iso(a + i * w, 0, z0 + h * 0.4))).fill(0xe9cfa4);
      g.poly(q(iso(a + w * 0.2, 0, z0 + h * 0.4), iso(a + w * 0.45, 0, z0 + h * 0.4), iso(a + w * 0.45, 0, z0 + h * 0.62), iso(a + w * 0.2, 0, z0 + h * 0.62))).fill(0xf2c26b);
      g.poly(q(iso(a + w * 0.55, 0, z0 + h * 0.4), iso(a + w * 0.82, 0, z0 + h * 0.4), iso(a + w * 0.82, 0, z0 + h * 0.7), iso(a + w * 0.55, 0, z0 + h * 0.7))).fill(0xd9a35f);
    }
    this.lanternX.forEach((l, i) => { l.visible = i === 0 || this.lay.decor.includes("denlong"); });
    if (this.bonsai) this.bonsai.visible = this.lay.decor.includes("caycanh");
    this.tabS.forEach((s, i) => { s.visible = i < this.lay.tables; this.stoolS[i * 2].visible = i < this.lay.tables; this.stoolS[i * 2 + 1].visible = i < this.lay.tables; });
    this.pastryG.visible = this.lay.pastry;
    this.kitchenG.visible = this.lay.kitchen;
  }

  /** Bầu trời / giờ trong ngày: phủ một lớp màu lên cả phòng. */
  private drawSky(minute: number): void {
    const h = minute / 60, key = h < 6 || h >= 19 ? "night" : h >= 17 ? "dusk" : "day";
    if (key === this.skyKey) return;
    this.skyKey = key;
    const R = this.rs, g = this.shade.clear();
    if (key === "day") return;
    g.rect(-3000 * R, -3000 * R, 7080 * R, 7000 * R).fill({ color: key === "night" ? 0x1c2b5a : 0xf2a05a, alpha: key === "night" ? 0.3 : 0.14 });
  }

  private char(key: string, look: string): Character | null {
    let c = this.chars.get(key);
    if (c) return c;
    const info = this.byId.get(look);
    if (!info) return null;
    c = new Character(info, this.rig);
    c.label = "interior-char";
    c.tappable = false;
    const t = this.tex?.get(look);
    if (t) c.setTextures(t);
    this.layer.addChild(c);
    this.chars.set(key, c);
    return c;
  }

  // ------------------------------------------------------------------ chủ quán đi lại
  /** Chủ quán rời quầy đi tới ghế (bưng món / lau bàn), làm xong thì về lại quầy. */
  tripTo(seat: number, act: "serve" | "fix"): void {
    if (!this.hero || this.trip) return;
    const s = seatGrid(seat), t = TABLES[seat >> 1], home = BAR_SPOTS.me;
    const stand: Grid = s.dir > 0 ? { gx: t.x + 0.1, gy: t.y + 1.55 } : { gx: t.x + 1.55, gy: t.y + 0.1 };
    const go: Grid[] = [{ gx: home.gx, gy: 1.2 }, { gx: 2.3, gy: 1.2 }];
    if (stand.gx > 5.5) go.push({ gx: AISLE - 0.3, gy: 1.2 }, { gx: AISLE - 0.3, gy: stand.gy });
    go.push(stand);
    this.trip = { go, back: [...go.slice(0, -1).reverse(), { ...home }], i: 0, phase: 0, act, hold: act === "serve" ? 1.1 : 1.6, carry: act === "serve", dir: s.dir };
  }
  get busy(): boolean { return !!this.trip; }

  private updateHero(v: InteriorView, dt: number): void {
    const h = this.hero!;
    h.visible = !!v.me;
    if (!v.me) return;
    const tr = this.trip;
    let anim: Anim = v.me.anim, dir: 1 | -1 = 1, back = false;
    h.carry = false;
    if (tr) {
      if (tr.phase === 1) {   // tới nơi: đưa món / lau bàn
        tr.hold -= dt; dir = tr.dir; anim = tr.act; h.carry = tr.carry;
        if (tr.hold <= 0) { tr.phase = 2; tr.i = 0; }
      } else {
        const list = tr.phase === 0 ? tr.go : tr.back, tgt = list[tr.i];
        if (!tgt) { if (tr.phase === 0) { tr.phase = 1; } else { this.trip = null; this.hp = { ...BAR_SPOTS.me }; } }
        else {
          const dx = tgt.gx - this.hp.gx, dy = tgt.gy - this.hp.gy, d = Math.hypot(dx, dy), m = 3.3 * dt;
          if (d <= m) { this.hp = { gx: tgt.gx, gy: tgt.gy }; tr.i++; } else this.hp = { gx: this.hp.gx + dx / d * m, gy: this.hp.gy + dy / d * m };
          dir = dx - dy >= 0 ? 1 : -1; back = dx + dy < -0.02; anim = "walk"; h.carry = tr.phase === 0 && tr.carry;
        }
      }
    } else this.hp = { ...BAR_SPOTS.me };
    const p = iso(this.hp.gx, this.hp.gy);
    h.wx = p.x; h.wy = p.y; h.dir = dir; h.back = back; h.front = !back;
    if (h.anim !== anim) h.play(anim);
    h.update(dt);
    h.zIndex = this.hp.gx + this.hp.gy + 0.02;
  }

  /** Vẽ một khung: chủ quán, người phụ, khách theo trạng thái của ShopFloor. */
  update(v: InteriorView, dt: number): void {
    if (!this.root.visible || !this.tex || !this.isoMeta) return;
    const R = (n: number) => n * this.rs;
    if (v.layout) {
      const key = `${v.layout.tables}|${v.layout.decor.join(",")}|${v.layout.pastry ? 1 : 0}|${v.layout.kitchen ? 1 : 0}`;
      if (key !== this.layKey) { this.layKey = key; this.lay = { tables: v.layout.tables, decor: [...v.layout.decor], pastry: v.layout.pastry, kitchen: !!v.layout.kitchen }; this.drawDecor(); }
    }
    this.drawSky(v.minute);
    if (this.brandT.text !== v.brand) { this.brandT.text = v.brand; this.brandT.scale.set(1); this.brandT.scale.set(Math.min(1, (2.7 * TW / 2 - 40) / Math.max(1, this.brandT.width / this.rs)) * this.rs); }
    const seen = new Set<string>();
    const sizeK = this.rs * HEAD_ROOM / this.rig.height;
    const put = (key: string, look: string, g: Grid, dir: 1 | -1, anim: Anim, front = true, back = false, depthAdd = 0.02) => {
      const c = this.char(key, look);
      if (!c) return;
      seen.add(key);
      const p = iso(g.gx, g.gy);
      c.visible = true;
      c.wx = p.x; c.wy = p.y; c.dir = dir; c.front = front || back; c.back = back;
      if (c.anim !== anim) c.play(anim);
      c.update(dt);
      c.scale.set(sizeK);
      c.zIndex = g.gx + g.gy + depthAdd;
    };
    this.updateHero(v, dt);
    v.staff.slice(0, 2).forEach((s, i) => put("staff#" + s.look, s.look, BAR_SPOTS.staff[i], i ? -1 : 1, s.anim));
    if (v.waiter) put("waiter", v.waiter.look, BAR_SPOTS.waiter, -1, v.waiter.anim);
    if (v.music) put("musician", "kh_dl2", BAR_SPOTS.musician, -1, "sit");
    this.fx += dt;
    if (v.stars !== undefined) {
      const st = `${"★".repeat(Math.round(v.stars))}${"☆".repeat(5 - Math.round(v.stars))} ${v.stars.toFixed(1).replace(".", ",")}`;
      if (this.starT.text !== st) this.starT.text = st;
      this.starT.scale.set(this.rs * 0.85);
      this.starT.visible = true;
    } else this.starT.visible = false;
    // khách: từ cửa, theo lối ven phải xuống hàng ghế, vào ghế; ra về đi ngược lại
    for (const gu of v.guests) {
      const s = seatGrid(gu.seat), t = TABLES[gu.seat >> 1], key = "g#" + gu.uid;
      const pts: Grid[] = [DOORSTEP, { gx: AISLE, gy: 0.95 }];
      if (gu.seat % 2) pts.push({ gx: AISLE, gy: s.gy }, { gx: s.gx, gy: s.gy });
      else { const ly = Math.max(0.6, t.y - 1.0); pts.push({ gx: AISLE, gy: ly }, { gx: s.gx, gy: ly }, { gx: s.gx, gy: s.gy }); }
      const segs = pts.slice(1).map((p, i) => Math.hypot(p.gx - pts[i].gx, p.gy - pts[i].gy)), tot = segs.reduce((a, b) => a + b, 0) || 1;
      const along = (u: number) => {
        let d = u * tot;
        for (let i = 0; i < segs.length; i++) {
          if (d <= segs[i] || i === segs.length - 1) {
            const f = segs[i] ? Math.min(1, d / segs[i]) : 1, a = pts[i], b = pts[i + 1];
            const sx = (b.gx - a.gx) - (b.gy - a.gy), sy = (b.gx - a.gx) + (b.gy - a.gy);
            return { g: { gx: a.gx + (b.gx - a.gx) * f, gy: a.gy + (b.gy - a.gy) * f }, dir: (sx >= 0 ? 1 : -1) as 1 | -1, back: sy < -0.02 };
          }
          d -= segs[i];
        }
        return { g: { gx: s.gx, gy: s.gy }, dir: s.dir, back: false };
      };
      const k = Math.min(1, gu.t / 3.4);
      if (gu.state === "enter") { const q = along(k); put(key, gu.look, q.g, k >= 1 ? s.dir : q.dir, k >= 1 ? "sit" : "walk", !q.back || k >= 1, q.back && k < 1); }
      else if (gu.state === "leave") { const q = along(1 - k); put(key, gu.look, q.g, (-q.dir) as 1 | -1, "walk", q.back, !q.back); }   // ra về đi ngược lại: hướng đảo
      else put(key, gu.look, s, s.dir, "sit");
    }
    for (const [key, c] of this.chars) {
      if (seen.has(key)) continue;
      if (key.startsWith("g#")) { this.layer.removeChild(c); c.destroy({ children: true }); this.chars.delete(key); }
      else c.visible = false;
    }
    // ly bẩn trên bàn, bóng bay nhóm tiệc, nốt nhạc
    const m = this.marks.clear();
    const tc = (ti: number) => iso(TABLES[ti].x + 0.5, TABLES[ti].y + 0.5);
    for (const ti of new Set((v.partySeats ?? []).map((i) => i >> 1))) {
      const c = tc(ti);
      for (const side of [-1, 1]) {
        const bx = c.x + side * 92, bob = Math.sin(this.fx * 2 + ti + side) * 5;
        for (const [dx, dy, col] of [[-14, 0, 0xe58fb0], [12, -10, 0xf2c26b], [0, -30, 0x8fc1d4]] as const) {
          m.moveTo(R(bx), R(c.y - 100)).lineTo(R(bx + dx), R(c.y - 210 + dy + bob)).stroke({ width: R(1.5), color: 0x4b2e2e });
          m.ellipse(R(bx + dx), R(c.y - 226 + dy + bob), R(13), R(17)).fill(col).stroke({ width: R(2), color: 0x4b2e2e });
        }
      }
    }
    if (v.music) for (let k = 0; k < 3; k++) {
      const mp = iso(BAR_SPOTS.musician.gx, BAR_SPOTS.musician.gy), ph = (this.fx * 0.6 + k / 3) % 1, nx = mp.x - 40 + k * 30 + Math.sin((this.fx + k) * 2) * 12, ny = mp.y - 170 - ph * 160;
      m.circle(R(nx), R(ny), R(9)).fill({ color: 0x4b2e2e, alpha: 1 - ph });
      m.rect(R(nx + 6), R(ny - 34), R(4), R(34)).fill({ color: 0x4b2e2e, alpha: 1 - ph });
    }
    for (const i of v.dirty) {
      const c = tc(i >> 1), x = c.x + (i % 2 ? 26 : -26), y = c.y - 96;
      m.roundRect(R(x - 9), R(y - 22), R(18), R(24), R(4)).fill(0xfffaf1).stroke({ width: R(2), color: 0x4b2e2e }); m.rect(R(x - 6), R(y - 16), R(12), R(8)).fill(0x6b3f22);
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
      const s = seatPos(gu.seat), name = v.names[gu.recipe] ?? gu.recipe, ready = v.ready.includes(gu.recipe);
      const bx = s.x + (gu.seat % 2 ? 14 : -14), by = s.y - 275 - (gu.seat % 2) * 78, w = 204, hh = 72, p = Math.max(0, gu.patience / Math.max(1, gu.max));
      b.g.clear()
        .roundRect(R(bx - w / 2), R(by - hh / 2), R(w), R(hh), R(16)).fill(ready ? 0xe6f6dc : 0xfffaf1).stroke({ width: R(3), color: ready ? 0x3f8a3a : 0x4b2e2e })
        .moveTo(R(bx - 12), R(by + hh / 2)).lineTo(R(bx), R(by + hh / 2 + 16)).lineTo(R(bx + 12), R(by + hh / 2)).closePath().fill(ready ? 0xe6f6dc : 0xfffaf1)
        .roundRect(R(bx - w / 2 + 14), R(by + hh / 2 - 12), R((w - 28) * p), R(6), R(3)).fill(p > 0.5 ? 0x3f8a3a : p > 0.25 ? 0xe0a21b : 0xd9463b);
      if (gu.special) {   // Phase 70: khách đặc biệt có ngôi sao vàng ở góc bong bóng
        const cx = bx - w / 2 + 6, cy = by - hh / 2 + 4, pts: number[] = [];
        for (let k = 0; k < 10; k++) { const ang = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 12 : 26; pts.push(R(cx + rr * Math.cos(ang)), R(cy + rr * Math.sin(ang))); }
        b.g.poly(pts).fill(0xe6b325).stroke({ width: R(2.5), color: 0x4b2e2e });
      }
      if (b.t.text !== name) b.t.text = name;
      b.t.scale.set(1); b.t.scale.set(Math.min(1, (w - 24) / Math.max(1, b.t.width)) * this.rs);
      b.t.position.set(R(bx), R(by - 6));
    }
    for (const [uid, b] of this.bubbleTexts) if (!want.has(uid)) { b.g.destroy(); b.t.destroy(); this.bubbleTexts.delete(uid); }
  }

  /** Chạm vào phòng: khách đang gọi món (bong bóng hoặc người), hoặc ghế bẩn để dọn, hoặc quầy. */
  hit(px: number, py: number, guests: FloorGuest[], dirty: number[]): { kind: "guest"; uid: number } | { kind: "dirty"; seat: number } | { kind: "counter" } | null {
    const p = this.toRoom(px, py);
    for (const gu of guests) {
      if (gu.state !== "order") continue;
      const s = seatPos(gu.seat);
      if (Math.abs(p.x - s.x) < 105 && p.y > s.y - 330 && p.y < s.y + 30) return { kind: "guest", uid: gu.uid };
    }
    for (const i of dirty) { const c = iso(TABLES[i >> 1].x + 0.5, TABLES[i >> 1].y + 0.5); if (Math.abs(p.x - c.x) < 120 && p.y > c.y - 170 && p.y < c.y + 20) return { kind: "dirty", seat: i }; }
    const C = this.counterBox;
    if (p.x >= C.x0 && p.x <= C.x1 && p.y >= C.y0 && p.y <= C.y1) return { kind: "counter" };   // chạm quầy mở bảng Nâng cấp quán
    return null;
  }
}
