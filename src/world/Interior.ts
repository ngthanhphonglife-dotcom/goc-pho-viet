import { Container, Graphics, Sprite, Text, type Texture } from "pixi.js";
import { Character, type Anim, type CharInfo, type CharTextures, type Rig } from "./Character";
import { HeroAI, type HeroMeta, type PoseMeta } from "./HeroAI";
import { findPath, setRoamExtra, setRoamScene, slide, stickToGrid } from "./Roam";
import { IsoStreet, type StreetMeta, type StreetState } from "./IsoStreet";
import { CART, CART_HERO, CART_QUEUE, CART_SPAWN, CART_STAFF, CART_STOOLS, POIS } from "./StreetMap";
import { GuestAI, StaffAI, aiSet, staffSet, type GuestMeta, type Mood } from "./GuestAI";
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
/** Phase 75: khung nhìn bao cả con phố dài (gy -16..33) và công viên, sông (gx tới 28). */
const WORLD_IN = { l: -40, r: 1120, t: 178, b: 1348 };   // Phase 77: trong quán chỉ thấy phòng quán
const WORLD = { l: iso0(0, 33).x - 250, r: iso0(28 + 2, -22).x + 250, t: iso0(0, -22, WH).y - 140, b: iso0(28 + 2, 33).y + 150 };
function iso0(gx: number, gy: number, z = 0) { return { x: OX + (gx - gy) * TW / 2, y: OY + (gx + gy) * TH / 2 - z }; }
export type Grid = { gx: number; gy: number };
/** Việc ở gần chủ quán: khách chờ món, bàn bẩn, hoặc điểm tương tác ngoài phố. */
export type Near = { kind: "guest"; uid: number; label: string } | { kind: "dirty"; seat: number; label: string } | { kind: "cart"; label: string } | { kind: "door"; label: string } | { kind: "poi"; id: string; hot?: string; chill?: "fish" | "ring" | "kick"; label: string };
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
/** Cửa quán nhìn từ ngoài phố (mặt tiền gx = 7, cửa gy 3..4). */
const DOOR_OUT: Grid = { gx: 7.6, gy: 3.5 };
const DOORSTEP: Grid = { gx: 5.6, gy: 0.55 };
const HEAD_ROOM = 205;
const ITEM_KEYS = ["table", "stoolR", "stoolB", "counter", "fridge", "shelf", "plant", "succulent", "lantern", "winR", "winL", "board", "door"];
export const ISO_ITEMS = ITEM_KEYS;
export const ISO_HERO = ["head", "head_blink", "head_talk", "torso", "armL", "armR", "legL", "legR", "back"];
export type PropMeta = Record<string, { w: number; h: number; ax: number; ay: number }>;
export interface IsoMeta { items: Record<string, { w: number; h: number }>; hero: HeroMeta }

export interface InteriorView { guests: FloorGuest[]; dirty: number[]; staff: { look: string; anim: Anim }[]; me: { look: string; anim: Anim } | null; brand: string; minute: number; ready: string[]; names: Record<string, string>;
  /** Phase 66: số bàn, đồ trang trí, tủ bánh — đổi thì vẽ lại phòng. */
  layout?: { tables: number; decor: string[]; pastry: boolean; kitchen?: boolean };
  /** Phase 67: điểm đánh giá, đêm nhạc, phục vụ bàn, ghế của nhóm tiệc (vẽ bóng bay). */
  stars?: number; music?: boolean; waiter?: { look: string; anim: Anim } | null; partySeats?: number[];
  /** Phase 76: Ra phố bằng phố chéo — khách xếp hàng ở xe cà phê. */
  cart?: CartView;
  /** Phase 78: mặt bằng ngoài phố — "open" quán đã khai trương, "rent" còn cho thuê, "soon" đã ký đang sửa; `shopSign` là chữ trên bảng khi chưa khai trương. */
  shop?: "open" | "rent" | "soon"; shopSign?: string;
  /** Phase 81: trạng thái phố cũ (lịch tuần tra, quán đối diện, xe trái cây) để phố nhìn chéo hiện theo. */
  street?: StreetState }

/** Phase 76: khách ở xe cà phê ngoài sân hiên (Ra phố). */
export interface CartGuest { uid: number; look: string; state: "arriving" | "waiting" | "leaving" | "toSeat" | "seated"; slot: number; patience: number; max: number; recipe: string; mood: "happy" | "ok" | "meh" | "angry" | null; sit: number }
export interface CartView { guests: CartGuest[] }

interface Trip { go: Grid[]; back: Grid[]; i: number; phase: 0 | 1 | 2; act: Anim; hold: number; hold0: number; carry: boolean; dir: 1 | -1; seat: number; stay?: boolean }

export class Interior {
  readonly root = new Container();
  private bg = new Graphics();
  private floorG = new Graphics();
  private ground = new Container();
  private wallG = new Graphics();
  private street = new IsoStreet(this.ground);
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
  private chars = new Map<string, Character | GuestAI>();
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
  private itex: Map<string, Texture> | null = null;
  private guestMeta: Record<string, GuestMeta> | null = null;
  private propMeta: PropMeta | null = null;
  private hp: Grid = { ...BAR_SPOTS.me };
  /** Phase 76: đang là màn Ra phố (chủ quán đứng ở xe cà phê ngoài sân hiên), không phải trong quán. */
  outdoor = false;
  private cartPos = new Map<number, { g: Grid; dir: 1 | -1; back: boolean; walk: boolean }>();
  private cartBub = new Map<number, { g: Graphics; t: Text }>();
  private get home(): Grid { return this.outdoor ? CART_HERO : BAR_SPOTS.me; }
  /** Phase 73: vector cần điều khiển (phải, xuống), chủ quán đã rời quầy chưa, hướng đang quay mặt. */
  roam = { x: 0, y: 0 };
  private free = false;
  private hv = 0; private idleT = 0; private hdir: Grid = { gx: 0, gy: 0 };
  private npc = new Map<string, { pos: Grid; tr: Trip }>();
  private npcHome = new Map<string, Grid>();
  private face: { dir: 1 | -1; back: boolean } = { dir: 1, back: false };
  get heroAt(): Grid { return { ...this.hp }; }
  private trip: Trip | null = null;
  private ring: { seat: number; p: number; clean: boolean } | null = null;
  private tabNo: { g: Graphics; t: Text }[] = [];
  /** Phase 77: ngoài phố / trong quán là hai cảnh riêng. outObjs = đồ chỉ hiện ngoài phố (mặt tiền quán, bàn ghế sân hiên, vườn); roomObjs = đồ chỉ hiện trong quán. */
  private outObjs: Container[] = [];
  private roomObjs: Container[] = [];
  private signT: Text | null = null;
  private facadeObjs: Container[] = [];
  private shop: "open" | "rent" | "soon" = "open";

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
    this.root.addChild(this.bg, this.floorG, this.ground, this.wallG, this.wall, this.decorG, this.layer, this.over, this.shade, this.street.glow, this.bubbles);
    this.wall.addChild(this.brandT, this.starT);
  }

  /** Sprite AI (đồ nội thất + các mảnh chủ quán) đã raster: dựng cảnh. */
  setIso(meta: IsoMeta, tex: Map<string, Texture>, rs: number, poses?: PoseMeta, guests?: Record<string, GuestMeta>, props?: PropMeta, street?: StreetMeta): void {
    this.isoMeta = meta;
    this.itex = tex; this.guestMeta = guests ?? null; this.propMeta = props ?? null;
    this.rs = rs;
    for (const c of this.chars.values()) c.destroy({ children: true });   // raster lại: dựng mới toàn bộ
    this.chars.clear();
    this.hero?.destroy({ children: true });
    this.streetMeta = street ?? null;
    this.buildScene(tex);
    if (street) this.street.build(street, tex, rs, this.layer, guests);
    this.hero = new HeroAI(meta.hero, tex, rs);
    if (poses) this.hero.setPoses(poses, tex);
    this.layer.addChild(this.hero);
    this.draw();
    this.applyScene();
  }

  /** Rời quán: bỏ hết sprite quán (World giải phóng texture) để phố không phải gánh bộ nhớ của quán. */
  release(): void {
    this.street.release();
    this.outdoor = false; setRoamScene(false); this.cartPos.clear(); for (const b of this.cartBub.values()) { b.g.destroy(); b.t.destroy(); } this.cartBub.clear();
    this.trip = null; this.free = false; this.hp = { ...BAR_SPOTS.me }; this.roam = { x: 0, y: 0 }; this.npc.clear(); this.npcHome.clear(); this.hv = 0; this.idleT = 0;
    for (const c of this.chars.values()) c.destroy({ children: true });
    this.chars.clear();
    this.hero?.destroy({ children: true });
    this.hero = null;
    for (const c of [this.layer.children.slice(), this.wall.children.slice(), this.over.children.slice()].flat()) if (c !== this.marks && c !== this.brandT && c !== this.starT) c.destroy({ children: true });
    this.tabS = []; this.stoolS = []; this.lanternX = []; this.tabNo = [];
    this.isoMeta = null; this.itex = null; this.guestMeta = null; this.propMeta = null;
  }

  setTextures(tex: Map<string, CharTextures>, rs: number): void {
    this.tex = tex;
    this.rs = rs;
    for (const [id, c] of this.chars) { if (c instanceof GuestAI) continue; const t = tex.get(id.split("#")[0]); if (t) c.setTextures(t); }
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
    const W = this.outdoor ? WORLD : WORLD_IN;
    this.cam.x = clampAxis(this.cam.x, W.l, W.r, vw / 2, 0.5);
    this.cam.y = clampAxis(this.cam.y, W.t, W.b, vh / 2, 0.48);
    this.fit = { k, x: cssW / 2 - this.cam.x * k, y: cssH * 0.48 - this.cam.y * k };
    this.root.scale.set(k / this.rs);
    this.root.position.set(this.fit.x, this.fit.y);
  }
  private k0 = 1;
  private css = { w: 0, h: 0 };

  /** Phase 75: phố dài, camera đi theo chủ quán khi anh ta ra khỏi vùng giữa màn hình (êm, không giật). */
  private followHero(dt: number): void {
    if (!this.css.w || !(this.free || this.trip)) return;
    const p = iso(this.hp.gx, this.hp.gy, 90), vw = this.css.w / this.k0, vh = this.css.h / this.k0;
    const ex = Math.abs(p.x - this.cam.x) - vw * 0.16, ey = Math.abs(p.y - this.cam.y) - vh * 0.14;
    if (ex <= 0 && ey <= 0) return;
    const f = Math.min(1, dt * 3.2);
    if (ex > 0) this.cam.x += Math.sign(p.x - this.cam.x) * ex * f;
    if (ey > 0) this.cam.y += Math.sign(p.y - this.cam.y) * ey * f;
    this.layout(this.css.w, this.css.h);
  }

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
    this.tabS = []; this.stoolS = []; this.lanternX = []; this.tabNo = [];
    this.outObjs = []; this.roomObjs = [];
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
    // ngoài trời (sprite AI): bàn ghế nhựa vỉa hè ở sân hiên, cây to ở vườn, hàng rào tre, đèn đường, xe bánh mì, xe máy
    const P = this.propMeta;
    const prop = (name: string, gx: number, gy: number, flip = false, k = 1) => {
      const m = P?.[name], t = tex.get("oprop:" + name);
      if (!m || !t) return null;
      const AN: Record<string, [number, number]> = { raotre: [0.5, 0.97], banghe: [0.5, 0.85], xebm: [0.5, 0.97], xemay: [0.5, 0.95] };
      const sp = new Sprite(t), R = this.rs, an = AN[name] ?? [m.ax / m.w, m.ay / m.h], p = iso(gx, gy);
      sp.width = m.w * R * k; sp.height = m.h * R * k; sp.anchor.set(an[0], an[1]);
      if (flip) sp.scale.x *= -1;
      sp.position.set(p.x * R, p.y * R);
      const o = add(sp, gx + gy); this.outObjs.push(o); return o;
    };
    for (const [tx, ty] of [[8.0, 1.0], [9.6, 3.2], [8.2, 5.0]] as const) prop("banghe", tx + 0.5, ty + 0.5);
    prop("phuong", 1.6, 9.0); prop("bang", 9.6, 9.5, true, 0.9); prop("chuoi", 4.3, 9.6); prop("chuoi", 7.0, 9.0, true, 0.85); prop("bang", 0.6, 7.6, false, 0.7);
    for (const gx of [9.0, 10.8]) prop("raotre", gx, 7.9, false, 0.8);
    for (const [gx, gy] of [[11.45, 1.6], [11.45, 6.2]] as const) prop("den", gx, gy, false, 0.82);
    prop("xebm", 11.6, 3.4); prop("xemay", 10.5, 0.7); prop("xemay", 10.9, 9.2, true);
    for (const [gx, gy] of [[11.5, 7.2]] as const) this.outObjs.push(add(this.spr(tex, "succulent", gx, gy, 0.5, 0.95), gx + gy));
    // tường thấp có cột trụ bao khu ăn trong nhà (như Farm And Feast): mặt trước (phía vườn) và mặt phải (phía sân hiên), mỗi mặt chừa một lối có bậc đá
    const WC = { t: 0xe9b983, l: 0xd0905a, r: 0xb8743f }, PC = { t: 0xf3c994, l: 0xdc9e66, r: 0xc2814a }, SC = { t: 0xe0dacd, l: 0xbab3a6, r: 0xa39c8f };
    const piece = (x0: number, y0: number, x1: number, y1: number, h: number, c: { t: number; l: number; r: number }, z = 0) => { const gg = new Graphics(); this.box(gg, x0, y0, x1, y1, z, h, c); gg.zIndex = x1 + y1 - 0.08; this.layer.addChild(gg); };
    const WL = 7.04, WT = 0.24;   // vị trí mặt tường (ngay ngoài mép sàn 7x7) và bề dày
    for (let i = 0; i < N; i++) {
      if (i !== 3 && i !== 4) piece(i, WL, i + 1, WL + WT, 40, WC);   // mặt trước: lối vào ở gx 3..5 (nối đường đất của vườn)
      if (i !== 3) piece(WL, i, WL + WT, i + 1, 40, WC);              // mặt phải: lối vào ở gy 3..4 (nối sân hiên)
    }
    for (const gx of [0.08, 3, 5, 7.1]) piece(gx - 0.17, WL - 0.05, gx + 0.17, WL + WT + 0.05, 66, PC);
    for (const gy of [0.08, 3, 4, 7.1]) if (gy !== 7.1) piece(WL - 0.05, gy - 0.17, WL + WT + 0.05, gy + 0.17, 66, PC);
    piece(3.05, WL, 4.95, WL + 0.36, 11, SC); piece(3.05, WL + 0.36, 4.95, WL + 0.7, 5, SC);   // bậc đá lối trước
    piece(WL, 3.05, WL + 0.36, 3.95, 11, SC); piece(WL + 0.36, 3.05, WL + 0.7, 3.95, 5, SC);   // bậc đá lối phải
    // bàn + ghế
    const stoolKeys = ["stoolR", "stoolR", "stoolR", "stoolR", "stoolR", "stoolR", "stoolR", "stoolR", "stoolR", "stoolR"];
    TABLES.forEach((t, i) => {
      for (let side = 0; side < 2; side++) {
        const g = seatGrid(i * 2 + side);
        const st = add(this.spr(tex, stoolKeys[i * 2 + side], g.gx, g.gy, 0.5, 0.97), g.gx + g.gy);
        st.scale.set(st.scale.x * 0.68, st.scale.y * 0.68);   // ghế nhỏ lại cho vừa người ngồi (khớp ghế trong khung ngồi)
        this.stoolS.push(st);
      }
      this.tabS.push(add(this.spr(tex, "table", t.x + 0.5, t.y + 0.5, 0.5, 0.975), t.x + t.y + 1));
      // số bàn trên mặt bàn (như bàn đánh số trong Farm And Feast)
      const R = this.rs, c = iso(t.x + 0.5, t.y + 0.5, 84), bg = new Graphics();
      bg.circle(0, 0, 17 * R).fill(0xfff3e0).stroke({ width: 3 * R, color: 0x4b2e2e });
      const tx = new Text({ text: String(i + 1), style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 24 * R, fill: 0x4b2e2e } });
      tx.anchor.set(0.5);
      bg.position.set(c.x * R, c.y * R); tx.position.set(c.x * R, c.y * R + 1);
      bg.zIndex = t.x + t.y + 1.05; tx.zIndex = t.x + t.y + 1.06;
      this.layer.addChild(bg, tx); this.tabNo.push({ g: bg, t: tx });
    });
    // đèn lồng treo
    for (const [gx, gy] of [[4.6, 2.2], [2.2, 1.0], [6.0, 4.2]] as const) { const l = add(this.spr(tex, "lantern", gx, gy, 0.5, 0, 215 * F), 99, this.over); this.lanternX.push(l); }
    // bày trí thêm trên quầy
    // bản cũ bị huỷ cùng lớp quán (release / dựng lại) → tạo mới, nếu không lần nạp thứ hai (Về Menu rồi chơi ván mới) lỗi và màn hình trống
    this.pastryG = new Graphics(); this.kitchenG = new Graphics();
    this.pastryG.zIndex = 1.95 + 4.2 + 0.01; this.kitchenG.zIndex = 1.95 + 4.2 + 0.01;
    this.layer.addChild(this.pastryG, this.kitchenG);
    this.drawCounterExtras();
    this.buildFacade();
    this.roomObjs = this.layer.children.filter((c) => c !== this.marks && !this.outObjs.includes(c));
  }

  /**
   * Phase 77: mặt tiền quán nhìn từ ngoài phố (đặc, thay phòng quán): khối 7x7 cao 360, cửa ở gy 3..4 (điểm "Vào quán"), cửa sổ, mái hiên sọc, bảng tên.
   * Mặt phải (gx = 7, hướng ra phố) và mặt trái (gy = 7, hướng ra vườn) chia thành dải 1 ô để xếp lớp đúng với chủ quán, khách đứng sát tường.
   */
  private streetMeta: StreetMeta | null = null;
  /** Bề ngang tối đa (px thế giới) của chữ trên bảng tên mặt tiền. */
  private signW = 168;
  /**
   * Phase 80: mặt tiền quán vẽ bằng AI (q_open đang mở / q_rent cho thuê, sắp khai trương): một ảnh neo ở góc chân tường trước (ô 7,7).
   * Chữ trên bảng tên vẫn do game viết (tên quán, CHO THUÊ, SẮP KHAI TRƯƠNG). Không có ảnh thì vẽ bằng mã như Phase 77.
   */
  private facadeArt(closed: boolean): boolean {
    const key = closed ? "q_rent" : "q_open", m = this.streetMeta?.[key], tx = this.itex?.get("st:" + key);
    if (!m || !tx) return false;
    const R = this.rs, s = new Sprite(tx), p = iso(N, N);
    s.anchor.set(m.ax, m.ay); s.width = m.w * R; s.height = m.h * R; s.position.set(p.x * R, p.y * R);
    s.zIndex = N;
    this.layer.addChild(s); this.outObjs.push(s); this.facadeObjs.push(s);
    // bảng tên trên ảnh: giữa mặt cửa (gy 3,4), cao 470 px thế giới; dài khoảng 3,8 ô
    const t = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 44, fill: closed ? 0xb8283a : 0xfff3e0 } });
    t.anchor.set(0.5);
    const c = iso(N, 3.4, 472);
    t.position.set(c.x * R, c.y * R);
    t.skew.set(0, -Math.atan(TH / TW));
    t.zIndex = N + 0.05;
    this.layer.addChild(t); this.outObjs.push(t); this.facadeObjs.push(t);
    this.signT = t; this.signW = 285;
    for (const o of this.facadeObjs) o.renderable = this.outdoor;
    return true;
  }

  private buildFacade(): void {
    for (const o of this.facadeObjs) { if (!o.destroyed) o.destroy(); }
    this.outObjs = this.outObjs.filter((o) => !o.destroyed);
    this.facadeObjs = [];
    const closed = this.shop !== "open";   // chưa khai trương: cửa cuốn kéo xuống, không mái hiên, bảng sáng chữ đỏ
    if (this.facadeArt(closed)) return;
    this.signW = 168;
    const R = this.rs, O = 0x4b2e2e, S = N, H = 360, lw = 3 * R;
    const q = (...pts: { x: number; y: number }[]) => pts.flatMap((p) => [p.x * R, p.y * R]);
    type Pl = "r" | "l";
    const P = (pl: Pl, a: number, z: number, d = 0) => (pl === "r" ? iso(S + d, a, z) : iso(a, S + d, z));
    /** Hình chữ nhật (hoặc mái hiên dốc: mép A ở (zA, dA), mép B ở (zB, dB)) trên mặt tường, cắt theo dải [lo, hi] của trục a. */
    const quad = (g: Graphics, pl: Pl, a0: number, a1: number, zA: number, zB: number, fill: number, lo: number, hi: number, dA = 0, dB = 0, line = false) => {
      const x0 = Math.max(a0, lo), x1 = Math.min(a1, hi);
      if (x1 <= x0) return;
      const f = (a: number, z: number, d: number) => P(pl, a, z, d);
      g.poly(q(f(x0, zA, dA), f(x1, zA, dA), f(x1, zB, dB), f(x0, zB, dB))).fill(fill);
      if (line) g.poly(q(f(x0, zA, dA), f(x1, zA, dA), f(x1, zB, dB), f(x0, zB, dB))).stroke({ width: lw * 0.6, color: O, join: "round" });
    };
    const WALL: Record<Pl, number> = { r: 0xf0d3a5, l: 0xdcb98a }, WOOD: Record<Pl, number> = { r: 0xa87545, l: 0x8f6038 }, TRIM: Record<Pl, number> = { r: 0xb8743f, l: 0x9c6034 };
    const shutter = (g: Graphics, pl: Pl, a0: number, a1: number, z0: number, z1: number, lo: number, hi: number) => {
      quad(g, pl, a0, a1, z0, z1, 0x8a5a33, lo, hi, 0, 0, true);
      const e = 0.06 * (a1 - a0);
      quad(g, pl, a0 + e, a1 - e, z0 + 8, z1 - 8, 0xb5b0a6, lo, hi);
      for (let z = z0 + 18; z < z1 - 10; z += 14) quad(g, pl, a0 + e, a1 - e, z, z + 2.5, 0x8f8a80, lo, hi);
    };
    const win = (g: Graphics, pl: Pl, a0: number, a1: number, lo: number, hi: number) => {
      if (closed) { shutter(g, pl, a0, a1, 78, 192, lo, hi); return; }
      quad(g, pl, a0, a1, 78, 192, 0x8a5a33, lo, hi, 0, 0, true);
      const e = 0.07 * (a1 - a0);
      quad(g, pl, a0 + e, a1 - e, 88, 182, 0xbfe3f2, lo, hi);
      quad(g, pl, a0 + e, a1 - e, 150, 182, 0xdff1f7, lo, hi);
      const m = (a0 + a1) / 2;
      quad(g, pl, m - 0.03, m + 0.03, 88, 182, 0x8a5a33, lo, hi);
    };
    const strip = (pl: Pl, j: number) => {
      const g = new Graphics(), lo = j - 0.02, hi = j + 1.02;
      quad(g, pl, 0, S, 0, H, WALL[pl], lo, hi);
      quad(g, pl, 0, S, 0, 48, WOOD[pl], lo, hi);
      quad(g, pl, 0, S, H - 26, H, TRIM[pl], lo, hi);
      if (pl === "r") {
        win(g, pl, 0.6, 2.3, lo, hi); win(g, pl, 4.7, 6.4, lo, hi);
        if (closed) shutter(g, pl, 3.0, 4.0, 0, 172, lo, hi);   // cửa cuốn
        else {
          quad(g, pl, 3.0, 4.0, 0, 172, 0x8a5a33, lo, hi, 0, 0, true);   // cửa ra vào
          quad(g, pl, 3.07, 3.93, 6, 164, 0xdff1f7, lo, hi);
          quad(g, pl, 3.07, 3.93, 6, 70, 0xbfe3f2, lo, hi);
          quad(g, pl, 3.78, 3.84, 78, 108, 0x4b2e2e, lo, hi);   // tay nắm
        }
        quad(g, pl, 2.2, 4.8, 262, 326, 0x8a5a33, lo, hi, 0, 0, true);   // bảng tên (chữ là signT)
        quad(g, pl, 2.3, 4.7, 270, 318, closed ? 0xfff3e0 : 0x2e3b33, lo, hi);
        if (!closed) {
          for (let a = 0.3, k = 0; a < 6.7; a += 0.55, k++) quad(g, pl, a, Math.min(a + 0.55, 6.7), 254, 214, k % 2 ? 0xfff3e0 : 0xb8283a, lo, hi, 0, 0.55, false);   // mái hiên sọc đỏ trắng
          quad(g, pl, 0.3, 6.7, 258, 254, 0x7a1d29, lo, hi, 0, 0);
        }
      } else {
        win(g, pl, 1.0, 2.6, lo, hi); win(g, pl, 4.4, 6.0, lo, hi);
      }
      // đường viền: chân tường, đỉnh tường; góc đứng ở hai đầu
      const a0 = Math.max(0, lo), a1 = Math.min(S, hi), pt = (a: number, z: number) => { const c = P(pl, a, z); return [c.x * R, c.y * R] as [number, number]; };
      g.moveTo(...pt(a0, 0)).lineTo(...pt(a1, 0)).stroke({ width: lw, color: O });
      g.moveTo(...pt(a0, H)).lineTo(...pt(a1, H)).stroke({ width: lw, color: O });
      g.moveTo(...pt(a0, 48)).lineTo(...pt(a1, 48)).stroke({ width: lw * 0.5, color: O, alpha: 0.5 });
      if (j === 0) g.moveTo(...pt(0, 0)).lineTo(...pt(0, H)).stroke({ width: lw, color: O });
      if (j === S - 1) g.moveTo(...pt(S, 0)).lineTo(...pt(S, H)).stroke({ width: lw, color: O });
      g.zIndex = S + j + 0.1;
      this.layer.addChild(g); this.outObjs.push(g); this.facadeObjs.push(g);
    };
    const roof = new Graphics();
    roof.poly(q(iso(0, 0, H), iso(S, 0, H), iso(S, S, H), iso(0, S, H))).fill(0xd8c3a0).stroke({ width: lw, color: O, join: "round" });
    const m = 0.45;
    roof.poly(q(iso(m, m, H), iso(S - m, m, H), iso(S - m, S - m, H), iso(m, S - m, H))).fill(0xc9b189).stroke({ width: lw * 0.5, color: O, alpha: 0.5, join: "round" });
    roof.zIndex = S;
    this.layer.addChild(roof); this.outObjs.push(roof); this.facadeObjs.push(roof);
    for (let j = 0; j < S; j++) { strip("l", j); strip("r", j); }
    // chữ tên quán trên bảng (mặt phải: chữ chạy lên bên phải theo mặt tường)
    const t = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 29, fill: closed ? 0xb8283a : 0xfff3e0 } });
    t.anchor.set(0.5);
    const c = P("r", 3.5, 294);
    t.position.set(c.x * R, c.y * R);
    t.skew.set(0, -Math.atan(TH / TW));
    t.zIndex = S + 5.2;
    this.layer.addChild(t); this.outObjs.push(t); this.facadeObjs.push(t);
    this.signT = t;
    for (const o of this.facadeObjs) o.renderable = this.outdoor;
  }

  /** Phase 77: bật cảnh ngoài phố (phố + mặt tiền quán + sân hiên) hoặc cảnh trong quán (phòng quán). */
  private applyScene(): void {
    const out = this.outdoor;
    this.street.setShown(out);
    for (const o of this.outObjs) if (!o.destroyed) o.renderable = out;
    for (const o of this.roomObjs) if (!o.destroyed) o.renderable = !out;
    for (const o of [this.floorG, this.wallG, this.wall, this.decorG, this.over]) o.renderable = !out;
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
    g.rect(-4000 * R, -4000 * R, 10000 * R, 9000 * R).fill(0x2b1b1b);
    const fl = this.floorG.clear();
    for (let gx = 0; gx < N; gx++) for (let gy = 0; gy < N; gy++) {   // Phase 75: ngoài sàn quán là ô nền sprite của IsoStreet
      fl.poly(q(iso(gx, gy), iso(gx + 1, gy), iso(gx + 1, gy + 1), iso(gx, gy + 1))).fill((gx + gy) % 2 ? 0xede2cb : 0xf6ecd8).stroke({ width: 1.5 * R, color: O, alpha: 0.14 });
      const c = iso(gx + 0.5, gy + 0.5);
      fl.ellipse(c.x * R, c.y * R, 7 * F * R, 3.5 * F * R).fill({ color: 0xc96a4a, alpha: 0.5 });
      for (const [dx, dy] of [[0, -9], [14, 0], [0, 9], [-14, 0]]) fl.ellipse((c.x + dx * F) * R, (c.y + dy * F) * R, (dx ? 7 : 4) * F * R, (dy ? 4 : 2.5) * F * R).fill({ color: 0x5c8a7a, alpha: 0.4 });
    }
    const w = this.wallG.clear();
    // hai tường sau
    w.poly(q(iso(0, 0), iso(N, 0), iso(N, 0, WH), iso(0, 0, WH))).fill(0xf6e3c2).stroke({ width: lw, color: O, join: "round" });
    w.poly(q(iso(0, 0), iso(0, N), iso(0, N, WH), iso(0, 0, WH))).fill(0xefd8b0).stroke({ width: lw, color: O, join: "round" });
    w.poly(q(iso(0, 0), iso(N, 0), iso(N, 0, 70 * F), iso(0, 0, 70 * F))).fill(0xa87545);
    w.poly(q(iso(0, 0), iso(0, N), iso(0, N, 70 * F), iso(0, 0, 70 * F))).fill(0x8f6038);
    w.moveTo(...q(iso(0, 0, 70 * F)) as [number, number]).lineTo(...q(iso(N, 0, 70 * F)) as [number, number]).stroke({ width: 2 * R, color: O, alpha: 0.5 });
    w.moveTo(...q(iso(0, 0, 70 * F)) as [number, number]).lineTo(...q(iso(0, N, 70 * F)) as [number, number]).stroke({ width: 2 * R, color: O, alpha: 0.5 });
    // bảng tên quán trên tường phải (hình bình hành theo mặt tường)
    const sa = 1.9, sb = 4.6, z0 = 312, z1 = 392, sc = iso((sa + sb) / 2, 0, (z0 + z1) / 2);
    w.poly(q(iso(sa, 0, z0), iso(sb, 0, z0), iso(sb, 0, z1), iso(sa, 0, z1))).fill(0x2e3b33).stroke({ width: 5 * R, color: 0x8a5a33, join: "round" });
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
    this.tabNo.forEach((n, i) => { n.g.visible = n.t.visible = i < this.lay.tables; });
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
    g.rect(-4000 * R, -4000 * R, 10000 * R, 9000 * R).fill({ color: key === "night" ? 0x1c2b5a : 0xf2a05a, alpha: key === "night" ? 0.3 : 0.14 });
  }

  private char(key: string, look: string): Character | GuestAI | null {
    let c = this.chars.get(key);
    if (c) return c;
    const set = (key.startsWith("g#") || key.startsWith("c#") || key === "musician") ? aiSet(look) : null;
    if (set && this.guestMeta?.[set] && this.itex) {   // khách vẽ bằng AI: khung hình thật
      const ai = new GuestAI(this.guestMeta[set], this.itex, set, this.rs, Number(key.replace(/\D/g, "")) || 0);
      this.layer.addChild(ai);
      this.chars.set(key, ai);
      return ai;
    }
    const sset = key.startsWith("staff#") || key === "waiter" ? staffSet(look) : null;
    if (sset && this.guestMeta?.[sset] && this.itex) {   // nhân viên / phục vụ vẽ bằng AI
      const ai = new StaffAI(this.guestMeta[sset], this.itex, sset, this.rs, 0);
      this.layer.addChild(ai);
      this.chars.set(key, ai);
      return ai;
    }
    const info = this.byId.get(look);
    if (!info) return null;
    const vc = new Character(info, this.rig);
    c = vc;
    c.label = "interior-char";
    c.tappable = false;
    const t = this.tex?.get(look);
    if (t) vc.setTextures(t);
    this.layer.addChild(vc);
    this.chars.set(key, vc);
    return vc;
  }

  // ------------------------------------------------------------------ chủ quán đi lại
  /** Chủ quán rời quầy đi tới ghế (bưng món / lau bàn), làm xong thì về lại quầy. */
  tripTo(seat: number, act: "serve" | "fix"): void {
    if (!this.hero || this.trip) return;
    const s = seatGrid(seat), t = TABLES[seat >> 1], home = { ...this.home };
    const stand: Grid = s.dir > 0 ? { gx: t.x + 0.1, gy: t.y + 1.55 } : { gx: t.x + 1.55, gy: t.y + 0.1 };
    const stay = this.free;   // đang đi tự do ngoài quầy: làm xong đứng nguyên chỗ, không tự về quầy
    const go = findPath(this.hp, stand, this.lay.tables), back = stay ? [] : findPath(stand, home, this.lay.tables);
    this.trip = { go, back, i: 0, phase: 0, act, hold: act === "serve" ? 1.1 : 1.6, hold0: act === "serve" ? 1.1 : 1.6, carry: act === "serve", dir: s.dir, seat, stay };
  }
  /** Về quầy (đi vòng qua bàn, quầy). */
  private goHome(): void {
    if (this.trip) return;
    this.trip = { go: [], back: findPath(this.hp, { ...this.home }, this.lay.tables), i: 0, phase: 2, act: "serve", hold: 0, hold0: 1, carry: false, dir: 1, seat: -1 };
  }
  /** Phase 73: việc ở gần chủ quán (khách chờ món, bàn có ly bẩn) để hiện nút tương tác; không có thì null. */
  nearby(guests: FloorGuest[], dirty: number[], minute = 720): Near | null {
    if (!this.hero || this.trip || !this.root.visible) return null;
    const me = this.hp;
    let best: { d: number; r: Near } | null = null;
    const dist = (a: Grid, b: Grid) => Math.hypot(a.gx - b.gx, a.gy - b.gy);
    const near = (seat: number) => { const t = TABLES[seat >> 1]; return Math.min(dist(me, seatGrid(seat)), dist(me, { gx: t.x + 0.5, gy: t.y + 0.5 })); };
    for (const gu of guests) {
      if (gu.state !== "order") continue;
      const d = near(gu.seat);
      if (d < 1.6 && (!best || d < best.d)) best = { d, r: { kind: "guest", uid: gu.uid, label: `Phục vụ bàn ${(gu.seat >> 1) + 1}` } };
    }
    for (const sd of dirty) {
      const d = near(sd);
      if (d < 1.6 && (!best || d < best.d)) best = { d, r: { kind: "dirty", seat: sd, label: `Dọn bàn ${(sd >> 1) + 1}` } };
    }
    if (!best && this.nearCart()) best = { d: 0, r: { kind: "cart", label: "Bán hàng" } };   // Phase 76: đứng gần xe cà phê thì nút tương tác mở bảng Bán hàng
    if (!best) {   // Phase 77: cửa quán (ngoài phố: "Vào quán"; trong quán: lối ra ở mặt phải / mặt trước: "Ra phố")
      if (this.outdoor ? Math.hypot(me.gx - DOOR_OUT.gx, me.gy - DOOR_OUT.gy) < 1.0 : Math.hypot(me.gx - 7.45, me.gy - 3.5) < 0.9 || Math.hypot(me.gx - 4.0, me.gy - 7.45) < 0.9) best = { d: 0, r: { kind: "door", label: this.outdoor ? (this.shop === "rent" ? "Mặt bằng cho thuê" : this.shop === "soon" ? "Mặt bằng đang sửa" : "Vào quán") : "Ra phố" } };
    }
    if (!best) {   // Phase 75b/c: điểm tương tác ngoài phố (cơ quan, tiệm, bảng tin, bản đồ, chill)
      const h = minute / 60;
      for (const o of POIS) {
        if (o.night && !(h >= 18.5 || h < 5.5)) continue;
        if (!this.street.poiOn(o)) continue;   // Phase 81: ki-ốt quán đối diện / xe trái cây chỉ khi có mặt
        const d = Math.hypot(me.gx - o.gx, me.gy - o.gy);
        if (d < o.r && (!best || d < best.d)) best = { d, r: { kind: "poi", id: o.id, hot: o.hot, chill: o.chill, label: o.label } };
      }
    }
    return best ? best.r : null;
  }
  get busy(): boolean { return !!this.trip; }

  /** Phase 76: bật / tắt màn Ra phố; chủ quán về chỗ đứng (xe cà phê hoặc quầy), camera nhìn vào chỗ đó. */
  setOutdoor(on: boolean): void {
    this.outdoor = on;
    setRoamScene(on);
    this.applyScene();
    this.trip = null; this.free = false; this.roam = { x: 0, y: 0 }; this.hv = 0; this.idleT = 0;
    this.hp = { ...this.home };
    for (const [k, c] of [...this.chars]) if (k.startsWith("g#") || k.startsWith("c#")) { this.layer.removeChild(c); c.destroy({ children: true }); this.chars.delete(k); }
    this.cartPos.clear();
    const p = on ? iso(CART.gx, CART.gy, 120) : { x: 700, y: 980 };
    this.cam = { x: p.x, y: p.y };
    if (this.css.w) this.layout(this.css.w, this.css.h);
  }

  /** Phase 76: chạm khách ở xe cà phê (màn Ra phố). */
  hitCart(px: number, py: number, guests: CartGuest[]): number | null {
    const p = this.toRoom(px, py);
    let best: { d: number; uid: number } | null = null;
    for (const gu of guests) {
      if (gu.state === "leaving") continue;
      const pos = this.cartPos.get(gu.uid); if (!pos) continue;
      const c = iso(pos.g.gx, pos.g.gy);
      const dx = Math.abs(p.x - c.x), dy = p.y - c.y;
      if (dx < 85 && dy > -230 && dy < 30 && (!best || dx < best.d)) best = { d: dx, uid: gu.uid };
    }
    return best ? best.uid : null;
  }
  /** Chủ quán đứng gần xe cà phê hoặc hàng khách. */
  nearCart(): boolean { return this.outdoor && Math.hypot(this.hp.gx - CART.gx, this.hp.gy - CART.gy) < 2.3; }
  /** Điểm nhiệm vụ cần ghé (mã điểm nóng của phố cũ): biểu tượng viền vàng, hiện từ xa. */
  setGoal(hot: string | null): void { this.street.setGoal(hot); }
  /** Phase 81: xe ôm phố cũ vừa chở khách → xe ôm có khách chạy trên phố nhìn chéo. */
  xeomRide(): void { if (this.outdoor) this.street.spawnKind("xeom"); }
  /** Phase 81: chủ quán đẩy cần điều khiển vào cửa bao lâu (giây): Boot đổi cảnh khi đủ lâu, khỏi phải bấm nút. */
  doorPush = 0;
  get streetState() { return this.street.state; }
  get npcState() { return this.street.npcState; }

  /** Đi một bước theo chuyến (đi tới bàn, đứng làm việc, đi về): dùng cho chủ quán và cho người phụ / phục vụ. */
  private stepTrip(tr: Trip, pos: Grid, dt: number): { pos: Grid; dir: 1 | -1; back: boolean; carry: boolean; hold: boolean; walking: boolean; done: boolean } {
    let dir: 1 | -1 = tr.dir, back = false, carry = false, hold = false, walking = false, done = false;
    if (tr.phase === 1) {   // tới nơi: đưa món / lau bàn
      tr.hold -= dt; hold = true; carry = tr.carry;
      if (tr.hold <= 0) { tr.phase = 2; tr.i = 0; }
    } else {
      const list = tr.phase === 0 ? tr.go : tr.back, tgt = list[tr.i];
      if (!tgt) { if (tr.phase === 0) tr.phase = 1; else done = true; }
      else {
        const dx = tgt.gx - pos.gx, dy = tgt.gy - pos.gy, d = Math.hypot(dx, dy), m = 3.3 * dt;
        if (d <= m) { pos = { gx: tgt.gx, gy: tgt.gy }; tr.i++; } else pos = { gx: pos.gx + dx / d * m, gy: pos.gy + dy / d * m };
        dir = dx - dy >= 0 ? 1 : -1; back = dx + dy < -0.02; walking = true; carry = tr.phase === 0 && tr.carry;
      }
    }
    return { pos, dir, back, carry, hold, walking, done };
  }

  /** Người phụ / phục vụ đi ra bàn đưa món hoặc dọn rồi về chỗ (chỉ hình ảnh: việc đã tính xong ở Boot). `key`: "waiter" hoặc "staff#<mã>". */
  errand(key: string, seat: number, act: "serve" | "fix"): void {
    const home = this.npcHome.get(key);
    if (!home || this.npc.has(key) || !this.root.visible) return;
    const s = seatGrid(seat), t = TABLES[seat >> 1];
    const stand: Grid = s.dir > 0 ? { gx: t.x + 0.3, gy: t.y + 1.55 } : { gx: t.x + 1.55, gy: t.y + 0.3 };
    const hold = act === "serve" ? 1.0 : 1.4;
    this.npc.set(key, { pos: { ...home }, tr: { go: findPath(home, stand, this.lay.tables), back: findPath(stand, home, this.lay.tables), i: 0, phase: 0, act, hold, hold0: hold, carry: act === "serve", dir: s.dir, seat } });
  }

  private updateHero(v: InteriorView, dt: number): void {
    const h = this.hero!;
    h.visible = !!v.me;
    if (!v.me) return;
    const tr = this.trip;
    this.ring = null;
    let anim: Anim = v.me.anim, dir: 1 | -1 = 1, back = false;
    h.carry = false;
    if (tr) {
      const r = this.stepTrip(tr, this.hp, dt);
      this.hp = r.pos; dir = r.dir; back = r.back; h.carry = r.carry; this.hv = 0; this.idleT = 0;
      if (r.hold) { this.ring = { seat: tr.seat, p: Math.min(1, Math.max(0, 1 - tr.hold / tr.hold0)), clean: tr.act === "fix" }; anim = tr.act; }   // vòng tiến độ như Farm And Feast
      else if (r.walking) anim = "walk";
      if (r.done) {
        if (tr.stay) { this.trip = null; this.free = true; this.face = { dir: tr.dir, back: false }; }
        else { this.trip = null; this.hp = { ...this.home }; this.free = false; }
      }
    } else {
      const mag = Math.hypot(this.roam.x, this.roam.y);
      if (mag > 0.12) this.hdir = stickToGrid(this.roam.x, this.roam.y);
      this.hv += ((mag > 0.12 ? 1 : 0) - this.hv) * Math.min(1, dt * 12);   // tăng / giảm tốc êm, không giật
      if (this.hv <= 0.05) this.doorPush = 0;
      if (this.hv > 0.05) {   // cần điều khiển: đi tự do, va chạm tường / quầy / bàn, trượt dọc vật cản
        const g = this.hdir, m = 3.1 * dt * this.hv;
        this.hp = slide(this.hp, g.gx * m, g.gy * m, this.lay.tables);
        this.free = true; this.idleT = 0;
        // Phase 81: đi thẳng vào cửa là đổi cảnh (ngoài phố: đẩy về phía mặt tiền ở cửa; trong quán: đẩy ra lối ra)
        const me = this.hp, into = this.outdoor ? Math.hypot(me.gx - DOOR_OUT.gx, me.gy - DOOR_OUT.gy) < 0.75 && g.gx < -0.55
          : (Math.hypot(me.gx - 7.45, me.gy - 3.5) < 0.7 && g.gx > 0.55) || (Math.hypot(me.gx - 4.0, me.gy - 7.45) < 0.7 && g.gy > 0.55);
        this.doorPush = into ? this.doorPush + dt : 0;
        const sx = g.gx - g.gy, sy = g.gx + g.gy;
        this.face = { dir: sx >= 0 ? 1 : -1, back: sy < -0.2 };
        anim = "walk";
      } else if (this.free) {
        if (v.me.anim === "brew") this.goHome();   // pha chế phải đứng ở quầy
        else {   // đứng rảnh: thỉnh thoảng vẫy tay, nói chuyện, nhìn sang bên kia
          this.idleT += dt;
          const ph = this.idleT % 16;
          anim = ph > 4 && ph < 5.6 ? "wave" : ph > 9 && ph < 10.8 ? "talk" : "idle";
          if (ph > 12.8 && ph < 14.2) this.face = { dir: this.face.dir, back: false }, dir = (this.face.dir * -1) as 1 | -1;
        }
      } else this.hp = { ...this.home };
      if (!(this.free && this.hv <= 0.05 && this.idleT % 16 > 12.8 && this.idleT % 16 < 14.2)) dir = this.face.dir;
      back = this.face.back;
    }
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
    const shop = v.shop ?? "open";
    if (shop !== this.shop) { this.shop = shop; this.buildFacade(); }
    const signText = shop === "open" ? v.brand : (v.shopSign ?? "");
    if (this.signT && this.signT.text !== signText) { this.signT.text = signText; this.signT.scale.set(1); this.signT.scale.set(Math.min(1, this.signW / Math.max(1, this.signT.width / this.rs)) * this.rs); }
    if (this.brandT.text !== v.brand) { this.brandT.text = v.brand; this.brandT.scale.set(1); this.brandT.scale.set(Math.min(1, (2.7 * TW / 2 - 40) / Math.max(1, this.brandT.width / this.rs)) * this.rs); }
    const seen = new Set<string>();
    const sizeK = this.rs * HEAD_ROOM / this.rig.height;
    const put = (key: string, look: string, g: Grid, dir: 1 | -1, anim: Anim, front = true, back = false, depthAdd = 0.02, mood: Mood = "wait") => {
      const c = this.char(key, look);
      if (!c) return;
      seen.add(key);
      const p = iso(g.gx, g.gy);
      c.visible = true;
      c.wx = p.x; c.wy = p.y; c.dir = dir; c.front = front || back; c.back = back;
      if (c.anim !== anim) c.play(anim);
      if (c instanceof GuestAI) { c.mood = mood; c.update(dt); }
      else { c.update(dt); c.scale.set(sizeK); }
      c.zIndex = g.gx + g.gy + depthAdd;
    };
    this.updateHero(v, dt);
    if (this.outdoor) {
      if (v.street) { this.street.setState(v.street); setRoamExtra(this.street.extraBoxes); }
      this.street.update(dt, v.minute, v.me ? this.hp : null);
    }
    this.followHero(dt);
    const putNpc = (key: string, look: string, home: Grid, dir0: 1 | -1, anim: Anim) => {
      this.npcHome.set(key, home);
      const n = this.npc.get(key);
      if (!n) { put(key, look, home, dir0, anim); return; }
      const r = this.stepTrip(n.tr, n.pos, dt);
      n.pos = r.pos;
      if (r.done) { this.npc.delete(key); put(key, look, home, dir0, anim); return; }
      put(key, look, n.pos, r.dir, r.hold ? (n.tr.act === "fix" ? "fix" : "serve") : r.walking ? "walk" : "idle", true, r.back);
    };
    v.staff.slice(0, 2).forEach((s, i) => putNpc("staff#" + s.look, s.look, this.outdoor ? CART_STAFF[i] : BAR_SPOTS.staff[i], i ? -1 : 1, s.anim));
    if (v.waiter && !this.outdoor) putNpc("waiter", v.waiter.look, BAR_SPOTS.waiter, -1, v.waiter.anim);
    if (v.music && !this.outdoor) put("musician", "kh_dl2", BAR_SPOTS.musician, -1, "sit");
    this.fx += dt;
    if (v.stars !== undefined) {
      const st = `${"★".repeat(Math.round(v.stars))}${"☆".repeat(5 - Math.round(v.stars))} ${v.stars.toFixed(1).replace(".", ",")}`;
      if (this.starT.text !== st) this.starT.text = st;
      this.starT.scale.set(this.rs * 0.85);
      this.starT.visible = true;
    } else this.starT.visible = false;
    // khách: từ cửa, theo lối ven phải xuống hàng ghế, vào ghế; ra về đi ngược lại
    const taken = new Set<number>();   // ghế đã có khách AI ngồi (khung ngồi có sẵn ghế): ẩn ghế trong cảnh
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
      const ai = (key.startsWith("g#") && aiSet(gu.look) !== null && !!this.guestMeta);
      const mood: Mood = gu.state === "eat" ? "drink" : gu.state === "order" ? (gu.patience / Math.max(1, gu.max) < 0.45 ? "wave" : "talk") : "wait";
      if (gu.state === "enter") { const q = along(k); put(key, gu.look, q.g, k >= 1 ? s.dir : q.dir, k >= 1 ? "sit" : "walk", !q.back || k >= 1, q.back && k < 1, 0.02, mood); if (ai && k >= 1) taken.add(gu.seat); }
      else if (gu.state === "leave") { const q = along(1 - k); put(key, gu.look, q.g, (-q.dir) as 1 | -1, "walk", q.back, !q.back); }   // ra về đi ngược lại: hướng đảo
      else { put(key, gu.look, s, s.dir, "sit", true, false, 0.02, mood); if (ai) taken.add(gu.seat); }
    }
    this.cartNames = v.names;
    if (v.cart && this.outdoor) this.updateCart(v.cart, dt, put, seen); else this.cartPos.clear();
    this.stoolS.forEach((st, i) => { st.visible = (i >> 1) < this.lay.tables && !taken.has(i); });
    for (const [key, c] of this.chars) {
      if (seen.has(key)) continue;
      if (key.startsWith("g#") || key.startsWith("c#")) { this.layer.removeChild(c); c.destroy({ children: true }); this.chars.delete(key); }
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
    // đĩa / ly trước khách đang dùng món
    for (const gu of v.guests) {
      if (gu.state !== "eat") continue;
      const c = tc(gu.seat >> 1), x = c.x + (gu.seat % 2 ? 34 : -34), y = c.y - 74;
      m.ellipse(R(x), R(y), R(27), R(10)).fill(0xfffaf1).stroke({ width: R(2.5), color: 0x4b2e2e });
      m.ellipse(R(x), R(y - 3), R(16), R(5.5)).fill(gu.recipe.startsWith("banh") ? 0xe3a857 : 0x6b3f22);
    }
    // vòng tiến độ khi chủ quán đang lau bàn / đưa món
    if (this.ring) {
      const c = tc(this.ring.seat >> 1), x = c.x + (this.ring.seat % 2 ? 26 : -26), y = c.y - 150, r = 26;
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
        const t = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 25, fill: 0x4b2e2e } });
        t.anchor.set(0.5);
        b = { g: new Graphics(), t };
        this.bubbles.addChild(b.g, b.t);
        this.bubbleTexts.set(gu.uid, b);
      }
      const s = seatPos(gu.seat), name = v.names[gu.recipe] ?? gu.recipe, ready = v.ready.includes(gu.recipe);
      const bx = s.x + (gu.seat % 2 ? 50 : -50), by = s.y - 238 - (gu.seat % 2) * 58, w = 148, hh = 50, p = Math.max(0, gu.patience / Math.max(1, gu.max));
      b.g.clear()
        .roundRect(R(bx - w / 2), R(by - hh / 2), R(w), R(hh), R(16)).fill(ready ? 0xe6f6dc : 0xfffaf1).stroke({ width: R(3), color: ready ? 0x3f8a3a : 0x4b2e2e })
        .moveTo(R(bx - 9), R(by + hh / 2)).lineTo(R(bx + (gu.seat % 2 ? -34 : 34)), R(by + hh / 2 + 22)).lineTo(R(bx + 9), R(by + hh / 2)).closePath().fill(ready ? 0xe6f6dc : 0xfffaf1)
        .roundRect(R(bx - w / 2 + 14), R(by + hh / 2 - 9), R((w - 28) * p), R(5), R(2.5)).fill(p > 0.5 ? 0x3f8a3a : p > 0.25 ? 0xe0a21b : 0xd9463b);
      if (gu.special) {   // Phase 70: khách đặc biệt có ngôi sao vàng ở góc bong bóng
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

  /**
   * Phase 76: khách ở xe cà phê. Logic khách (đến, xếp hàng, kiên nhẫn, ngồi ghế, về) vẫn của Customers; ở đây chỉ vẽ lại:
   * đi dọc vỉa hè từ đầu phố tới đúng chỗ trong hàng, đứng quay mặt về xe, ngồi ghế nhựa, rồi quay đi khi về.
   */
  private updateCart(c: CartView, dt: number, put: (key: string, look: string, g: Grid, dir: 1 | -1, anim: Anim, front?: boolean, back?: boolean, depthAdd?: number, mood?: Mood) => void, seen: Set<string>): void {
    const live = new Set<number>();
    for (const gu of c.guests) {
      live.add(gu.uid);
      const stool = CART_STOOLS[Math.min(gu.sit, CART_STOOLS.length - 1)];
      const from = CART_SPAWN[gu.uid % 2];
      let pos = this.cartPos.get(gu.uid);
      if (!pos) { pos = { g: { ...from }, dir: 1, back: false, walk: true }; this.cartPos.set(gu.uid, pos); }
      const seated = gu.state === "seated" || gu.state === "toSeat";
      const tgt: Grid = gu.state === "leaving" ? { ...from } : seated ? { gx: stool.gx, gy: stool.gy } : CART_QUEUE(Math.max(0, gu.slot));
      const dx = tgt.gx - pos.g.gx, dy = tgt.gy - pos.g.gy, d = Math.hypot(dx, dy), step = 1.9 * dt;
      if (d > 0.04) {
        const f = Math.min(1, step / d);
        pos.g = { gx: pos.g.gx + dx * f, gy: pos.g.gy + dy * f };
        const sx = dx - dy, sy = dx + dy;
        pos.dir = sx >= 0 ? 1 : -1; pos.back = sy < -0.02; pos.walk = d > step;
      } else pos.walk = false;
      let anim: Anim = pos.walk ? "walk" : "idle", dir = pos.dir, back = pos.back;
      if (!pos.walk) {
        if (seated && gu.state === "seated") { anim = "sit"; dir = stool.dir as 1 | -1; back = false; }
        else if (gu.state !== "leaving") { dir = -1; back = false; }   // đứng quay mặt về xe (hướng −gx = sang trái màn hình)
      }
      const mood: Mood = gu.state === "waiting" && gu.patience / Math.max(1, gu.max) < 0.4 ? "wave" : "wait";
      put("c#" + gu.uid, gu.look, pos.g, dir, anim, !back, back, 0.02, mood);
    }
    for (const uid of [...this.cartPos.keys()]) if (!live.has(uid)) this.cartPos.delete(uid);
    // bong bóng món + thanh kiên nhẫn trên đầu khách đầu hàng và khách ngồi
    const want = new Set<number>();
    const R = (n: number) => n * this.rs;
    for (const gu of c.guests) {
      const pos = this.cartPos.get(gu.uid);
      if (!pos || gu.state === "leaving" || gu.state === "arriving" || (gu.state === "waiting" && gu.slot > 0)) continue;
      want.add(gu.uid);
      let b = this.cartBub.get(gu.uid);
      if (!b) {
        const t = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 25, fill: 0x4b2e2e } });
        t.anchor.set(0.5);
        b = { g: new Graphics(), t }; this.bubbles.addChild(b.g, b.t); this.cartBub.set(gu.uid, b);
      }
      const q = iso(pos.g.gx, pos.g.gy), bx = q.x, by = q.y - 250, w = 148, hh = 50, p = Math.max(0, gu.patience / Math.max(1, gu.max));
      b.g.clear().roundRect(R(bx - w / 2), R(by - hh / 2), R(w), R(hh), R(16)).fill(0xfffaf1).stroke({ width: R(3), color: 0x4b2e2e })
        .moveTo(R(bx - 9), R(by + hh / 2)).lineTo(R(bx), R(by + hh / 2 + 20)).lineTo(R(bx + 9), R(by + hh / 2)).closePath().fill(0xfffaf1)
        .roundRect(R(bx - w / 2 + 14), R(by + hh / 2 - 9), R((w - 28) * p), R(5), R(2.5)).fill(p > 0.5 ? 0x3f8a3a : p > 0.25 ? 0xe0a21b : 0xd9463b);
      const name = this.cartNames[gu.recipe] ?? gu.recipe;
      if (b.t.text !== name) b.t.text = name;
      b.t.scale.set(1); b.t.scale.set(Math.min(1, (w - 24) / Math.max(1, b.t.width)) * this.rs);
      b.t.position.set(R(bx), R(by - 4));
    }
    for (const [uid, b] of this.cartBub) if (!want.has(uid)) { b.g.destroy(); b.t.destroy(); this.cartBub.delete(uid); }
    void seen;
  }
  private cartNames: Record<string, string> = {};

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
