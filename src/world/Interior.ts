import { Container, Graphics, Text } from "pixi.js";
import { Character, type Anim, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { FloorGuest } from "../core/ShopFloor";

/**
 * Phase 65 — Cảnh trong quán, nhìn từ trên xuống chéo 3/4 (kiểu game quản lý quán: Hàng Rong Tuổi Thơ, Tiệm Sushi…).
 * Trên cùng là một dải tường sau (cửa sổ nhìn ra phố, bảng tên quán, kệ hũ, đồng hồ, tranh); còn lại là sàn gạch bông nhìn từ trên xuống.
 * Quầy pha sát tường bên trái (chủ quán và người phụ đứng sau quầy), bàn gỗ với ghế nhựa đỏ, cây xanh, cửa ra vào ở tường bên phải.
 * Vẽ hoàn toàn bằng mã (Graphics), đơn vị thiết kế: phòng rộng 1080, cao 1800.
 * Khách là nhân vật có khớp giống ngoài phố; đi từ cửa tới ghế, ngồi gọi món (bong bóng món + thanh kiên nhẫn), uống rồi ra về.
 */
export const ROOM_W = 1080;
export const ROOM_H = 1800;
/** Chân tường sau: từ đây xuống là sàn. */
const WALL_Y = 380;
/** Cửa ra vào (tường phải): khách xuất hiện ở đây. */
const DOOR = { x: 1130, y: 720 };
/** Phase 68: lối đi giữa hai cột bàn. */
const AISLE_X = 515;
/** Quầy pha nhìn từ trên: mặt quầy (trên) và mặt trước (dưới); người đứng sau quầy lộ nửa người trên. */
const COUNTER = { x0: 20, x1: 540, top: 470, front: 560, bottom: 640 };
const WIN = { xs: [580, 770], w: 140, y: 64, h: 160 };
const SIGN = { x: 500, y: 226, w: 320, h: 92 };
/** Chỗ đứng sau quầy: chủ quán ở giữa, người phụ hai bên. */
export const BAR_SPOTS = { me: { x: 280, y: 528 }, staff: [{ x: 120, y: 524 }, { x: 440, y: 524 }] };
/** Bàn (tâm mặt bàn); mỗi bàn 2 ghế nhựa phía sau bàn: khách ngồi quay mặt ra phía người chơi, mặt bàn che phần chân (như các game quản lý quán). */
/** 3 bàn có sẵn + 2 chỗ kê thêm (Phase 66: bàn thứ tư cạnh tủ mát, bàn thứ năm góc dưới). */
export const TABLES = [{ x: 290, y: 940 }, { x: 740, y: 1150 }, { x: 290, y: 1290 }, { x: 740, y: 820 }, { x: 740, y: 1480 }];
export const seatPos = (i: number) => { const t = TABLES[Math.floor(i / 2)], side = i % 2 ? 1 : -1; return { x: t.x + side * 66, y: t.y - 14, dir: (side > 0 ? -1 : 1) as 1 | -1 }; };

export interface InteriorView { guests: FloorGuest[]; dirty: number[]; staff: { look: string; anim: Anim }[]; me: { look: string; anim: Anim } | null; brand: string; minute: number; ready: string[]; names: Record<string, string>;
  /** Phase 66: số bàn, đồ trang trí, tủ bánh — đổi thì vẽ lại phòng. */
  layout?: { tables: number; decor: string[]; pastry: boolean; kitchen?: boolean };
  /** Phase 67: điểm đánh giá, đêm nhạc, phục vụ bàn, ghế của nhóm tiệc (vẽ bóng bay). */
  stars?: number; music?: boolean; waiter?: { look: string; anim: Anim } | null; partySeats?: number[] }

export class Interior {
  readonly root = new Container();
  private bg = new Graphics();
  private front = new Graphics();
  private sky = new Graphics();
  private marks = new Graphics();
  private layer = new Container();
  private bubbles = new Container();
  private brandT: Text;
  /** Phase 67: điểm đánh giá dưới bảng tên. */
  private starT: Text;
  private fx = 0;
  private chars = new Map<string, Character>();
  private tex: Map<string, CharTextures> | null = null;
  private byId: Map<string, CharInfo>;
  private rs = 1;
  private skyKey = "";
  /** Phase 66: bày trí hiện tại (số bàn, trang trí, tủ bánh). */
  private lay = { tables: 3, decor: [] as string[], pastry: false, kitchen: false };
  private layKey = "3||0";
  private bubbleTexts = new Map<number, { g: Graphics; t: Text }>();
  /** Khung nhìn: tỉ lệ và độ lệch (px) — để đổi toạ độ khi chạm. */
  private fit = { k: 1, x: 0, y: 0 };

  constructor(infos: CharInfo[], private rig: Rig) {
    this.byId = new Map(infos.map((c) => [c.id, c]));
    this.root.label = "interior";
    this.root.visible = false;
    this.layer.sortableChildren = true;
    this.brandT = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 40, fill: 0xfff3e0 } });
    this.brandT.anchor.set(0.5);
    this.starT = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "800", fontSize: 24, fill: 0xf2c26b } });
    this.starT.anchor.set(0.5, 0);
    this.root.addChild(this.bg, this.sky, this.brandT, this.starT, this.layer, this.front, this.marks, this.bubbles);
  }

  setTextures(tex: Map<string, CharTextures>, rs: number): void {
    this.tex = tex;
    this.rs = rs;
    for (const [id, c] of this.chars) { const t = tex.get(id.split("#")[0]); if (t) c.setTextures(t); }
    this.draw();
  }

  /** Đặt phòng vừa khung nhìn: dọc thì vừa chiều ngang, ngang thì vừa chiều cao; phần dư là tường / sàn kéo dài. */
  /** Phase 69: màn hình ngang — phòng phóng to vừa bề ngang hơn, kéo lên xuống để xem (đơn vị phòng). */
  private pan = 0;
  private maxPan = 0;
  private css = { w: 0, h: 0 };
  layout(cssW: number, cssH: number): void {
    this.css = { w: cssW, h: cssH };
    const wide = cssW > cssH * 1.1;
    // dọc: vừa chiều ngang, dồn xuống sát trên thanh dưới; ngang: thấy khoảng 1000 đơn vị chiều cao, kéo để xem phần còn lại
    const k = wide ? Math.min(cssW / ROOM_W, cssH / 1000) : Math.min(cssW / ROOM_W, (cssH * 0.84) / ROOM_H);
    this.maxPan = wide ? Math.max(0, ROOM_H - (cssH * 0.86) / k) : 0;
    this.pan = Math.max(0, Math.min(this.maxPan, this.pan));
    this.fit = { k, x: (cssW - ROOM_W * k) / 2, y: wide ? cssH * 0.02 - this.pan * k : Math.max(cssH * 0.02, cssH * 0.87 - ROOM_H * k) };
    this.root.scale.set(k / this.rs);
    this.root.position.set(this.fit.x, this.fit.y);
  }

  /** Kéo xem quán (màn hình ngang). dyPx: số px CSS kéo (dương = xem xuống dưới). */
  panBy(dyPx: number): void {
    if (!this.maxPan) return;
    this.pan = Math.max(0, Math.min(this.maxPan, this.pan + dyPx / this.fit.k));
    this.layout(this.css.w, this.css.h);
  }

  /** Toạ độ màn hình (px CSS) → toạ độ phòng. */
  toRoom(px: number, py: number): { x: number; y: number } { return { x: (px - this.fit.x) / this.fit.k, y: (py - this.fit.y) / this.fit.k }; }

  private draw(): void {
    const R = (n: number) => n * this.rs, O = 0x4b2e2e, g = this.bg.clear(), f = this.front.clear();
    // ---- tường sau (kéo dài sang hai bên và lên trên cho màn hình dài / rộng)
    g.rect(R(-3000), R(-3000), R(7080), R(3000 + WALL_Y)).fill(0xf6e3c2);
    for (let x = -3000; x < 4080; x += 60) g.rect(R(x), R(-3000), R(26), R(3000 + 300)).fill({ color: 0xe9cfa4, alpha: 0.45 });
    g.rect(R(-3000), R(300), R(7080), R(WALL_Y - 300)).fill(0xa87545);
    for (let x = -3000; x < 4080; x += 90) g.rect(R(x), R(300), R(4), R(WALL_Y - 300)).fill({ color: O, alpha: 0.25 });
    g.rect(R(-3000), R(294), R(7080), R(10)).fill(0x7a4b2e);
    // ---- sàn gạch bông nhìn từ trên xuống
    g.rect(R(-3000), R(WALL_Y), R(7080), R(4000)).fill(0xf1e4cc);
    const T = 120;
    for (let y = WALL_Y; y < WALL_Y + 2600; y += T) for (let x = -1200; x < 2280; x += T) {
      const c = ((x / T + (y - WALL_Y) / T) % 2 + 2) % 2 ? 0xede2cb : 0xf4ead6;
      g.rect(R(x), R(y), R(T), R(T)).fill(c);
      const cx = x + T / 2, cy = y + T / 2;
      g.circle(R(cx), R(cy), R(9)).fill({ color: 0xc96a4a, alpha: 0.55 });
      for (const [dx, dy] of [[0, -22], [22, 0], [0, 22], [-22, 0]]) g.ellipse(R(cx + dx), R(cy + dy), R(dx ? 12 : 6), R(dy ? 12 : 6)).fill({ color: 0x5c8a7a, alpha: 0.4 });
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.circle(R(x + (dx < 0 ? 0 : T)), R(y + (dy < 0 ? 0 : T)), R(8)).fill({ color: 0xc96a4a, alpha: 0.35 });
      g.rect(R(x), R(y), R(T), R(2)).fill({ color: O, alpha: 0.12 }); g.rect(R(x), R(y), R(2), R(T)).fill({ color: O, alpha: 0.12 });
    }
    g.rect(R(-3000), R(WALL_Y), R(7080), R(18)).fill({ color: O, alpha: 0.18 });   // bóng chân tường
    // ---- tường: bảng phấn, đồng hồ, tranh, cửa sổ, bảng tên, kệ hũ, đèn
    g.roundRect(R(30), R(36), R(190), R(150), R(10)).fill(0x2e3b33).stroke({ width: R(6), color: 0x8a5a33 });
    for (let k = 0; k < 4; k++) { g.rect(R(52), R(66 + k * 30), R(92 - (k % 2) * 28), R(6)).fill({ color: 0xfff3e0, alpha: 0.8 }); g.rect(R(160), R(66 + k * 30), R(40), R(6)).fill({ color: 0xf2c26b, alpha: 0.9 }); }
    g.circle(R(300), R(100), R(46)).fill(0xfffaf1).stroke({ width: R(6), color: 0x7a4b2e });
    for (let k = 0; k < 12; k++) { const an = (k / 12) * Math.PI * 2; g.circle(R(300 + Math.cos(an) * 35), R(100 + Math.sin(an) * 35), R(k % 3 ? 2.5 : 4)).fill(O); }
    g.moveTo(R(300), R(100)).lineTo(R(300), R(72)).stroke({ width: R(5), color: O, cap: "round" });
    g.moveTo(R(300), R(100)).lineTo(R(322), R(110)).stroke({ width: R(4), color: O, cap: "round" });
    if (this.lay.decor.includes("tranh")) {   // Phase 66: tranh phố cũ
      g.roundRect(R(380), R(50), R(160), R(120), R(6)).fill(0xa87545).stroke({ width: R(4), color: O });
      g.rect(R(392), R(62), R(136), R(96)).fill(0xbfe3f2); g.rect(R(392), R(124), R(136), R(34)).fill(0xe9cfa4);
      g.rect(R(404), R(98), R(36), R(28)).fill(0xf2c26b); g.rect(R(468), R(90), R(44), R(36)).fill(0xd9a35f);
      g.rect(R(446), R(96), R(6), R(36)).fill(0x6b3f22); g.circle(R(449), R(88), R(18)).fill(0x6b9c52);
    }
    for (const x of WIN.xs) {
      g.roundRect(R(x - 12), R(WIN.y - 12), R(WIN.w + 24), R(WIN.h + 24), R(10)).fill(0x7a4b2e).stroke({ width: R(4), color: O });
      g.rect(R(x - 20), R(WIN.y + WIN.h + 8), R(WIN.w + 40), R(14)).fill(0xa87545).stroke({ width: R(3), color: O });
    }
    if (this.lay.decor.includes("denlong")) {   // Phase 66: dây đèn lồng đỏ dọc tường
      g.moveTo(R(560), R(4)).quadraticCurveTo(R(820), R(34), R(1080), R(4)).stroke({ width: R(3), color: O });
      for (let k = 0; k < 6; k++) {
        const x = 590 + k * 90, tt = (x - 560) / 520, y = 4 + 4 * 15 * tt * (1 - tt);
        g.moveTo(R(x), R(y)).lineTo(R(x), R(y + 6)).stroke({ width: R(2), color: O });
        g.ellipse(R(x), R(y + 24), R(17), R(20)).fill(0xd9463b).stroke({ width: R(2.5), color: O });
        g.rect(R(x - 10), R(y + 5), R(20), R(5)).fill(0xf2c26b); g.rect(R(x - 10), R(y + 40), R(20), R(5)).fill(0xf2c26b);
      }
    }
    for (const dx of [40, SIGN.w - 40]) g.moveTo(R(SIGN.x + dx), R(-400)).lineTo(R(SIGN.x + dx), R(SIGN.y)).stroke({ width: R(2), color: O });
    g.roundRect(R(SIGN.x), R(SIGN.y), R(SIGN.w), R(SIGN.h), R(12)).fill(0x2f4a3a).stroke({ width: R(5), color: O });
    g.roundRect(R(SIGN.x + 8), R(SIGN.y + 8), R(SIGN.w - 16), R(SIGN.h - 16), R(8)).stroke({ width: R(2), color: 0xc8a46a });
    g.rect(R(20), R(232), R(500), R(12)).fill(0x8a5a33).stroke({ width: R(3), color: O });
    for (let i = 0; i < 8; i++) {
      const x = 52 + i * 60, c = [0xe0a21b, 0x6b3f22, 0xf2e3c2, 0xd9463b, 0x5c8a4a, 0xbfe3f2][i % 6];
      g.roundRect(R(x - 18), R(232 - 52), R(36), R(52), R(8)).fill(c).stroke({ width: R(3), color: O });
      g.rect(R(x - 20), R(232 - 60), R(40), R(10)).fill(0x7a4b2e);
    }
    // ---- quầy sau lưng sát tường (máy pha, máy xay, máy tính tiền) — nằm sau người đứng
    g.rect(R(COUNTER.x0 - 3000), R(WALL_Y - 20), R(COUNTER.x1 - COUNTER.x0 + 3000), R(70)).fill(0xa87545).stroke({ width: R(3), color: O });
    g.rect(R(COUNTER.x0 - 3000), R(WALL_Y - 34), R(COUNTER.x1 - COUNTER.x0 + 3004), R(18)).fill(0xf1e6d2).stroke({ width: R(3), color: O });
    g.roundRect(R(40), R(WALL_Y - 130), R(120), R(100), R(10)).fill(0xc7ccd1).stroke({ width: R(4), color: O });
    g.rect(R(58), R(WALL_Y - 112), R(84), R(26)).fill(0x5d6770);
    g.rect(R(76), R(WALL_Y - 80), R(9), R(22)).fill(0x5d6770); g.rect(R(112), R(WALL_Y - 80), R(9), R(22)).fill(0x5d6770);
    g.roundRect(R(200), R(WALL_Y - 106), R(50), R(72), R(8)).fill(0x5d6770).stroke({ width: R(3), color: O });
    g.moveTo(R(205), R(WALL_Y - 106)).lineTo(R(214), R(WALL_Y - 142)).lineTo(R(236), R(WALL_Y - 142)).lineTo(R(245), R(WALL_Y - 106)).closePath().fill({ color: 0xdff1f7, alpha: 0.85 }).stroke({ width: R(3), color: O });
    if (!this.lay.kitchen) {   // máy tính tiền (có bếp thì bếp chiếm chỗ này)
      g.roundRect(R(380), R(WALL_Y - 92), R(110), R(58), R(8)).fill(0x5d6770).stroke({ width: R(3), color: O });
      g.rect(R(394), R(WALL_Y - 82), R(82), R(20)).fill(0x9fe0b0);
    }
    if (this.lay.kitchen) {   // Phase 69: bếp nhỏ trên quầy sau lưng — bếp gas, chảo gang, nồi, hơi bốc
      g.roundRect(R(392), R(WALL_Y - 60), R(104), R(30), R(6)).fill(0x3d3a38).stroke({ width: R(3), color: O });
      g.ellipse(R(422), R(WALL_Y - 62), R(22), R(5)).fill({ color: 0x6ec6ff, alpha: 0.8 });
      g.ellipse(R(422), R(WALL_Y - 72), R(30), R(11)).fill(0x4a4744).stroke({ width: R(3), color: O });
      g.rect(R(448), R(WALL_Y - 78), R(26), R(7)).fill(0x2e2b2b);
      g.circle(R(415), R(WALL_Y - 74), R(7)).fill(0xfffdf7); g.circle(R(416), R(WALL_Y - 74), R(3)).fill(0xf7b733);
      g.roundRect(R(460), R(WALL_Y - 104), R(32), R(44), R(4)).fill(0xc9ced3).stroke({ width: R(3), color: O });
      for (const x of [414, 476]) g.moveTo(R(x), R(WALL_Y - 110)).quadraticCurveTo(R(x - 10), R(WALL_Y - 126), R(x), R(WALL_Y - 142)).stroke({ width: R(4), color: 0xb9b2a8, alpha: 0.8, cap: "round" });
    }
    // ---- cửa ra vào tường phải: thảm chùi chân và vệt nắng
    g.rect(R(1010), R(DOOR.y - 110), R(90), R(220)).fill({ color: 0xfff3c4, alpha: 0.45 });
    g.roundRect(R(930), R(DOOR.y - 80), R(90), R(160), R(10)).fill(0x8a5a33).stroke({ width: R(3), color: O });
    for (let k = 0; k < 5; k++) g.rect(R(944), R(DOOR.y - 66 + k * 30), R(62), R(12)).fill({ color: 0xc8955f, alpha: 0.8 });
    // ---- cây xanh ở góc (nhìn từ trên: chậu tròn, lá toả)
    const plant = (x: number, y: number, r: number) => {
      g.ellipse(R(x), R(y + r * 0.7), R(r * 0.9), R(r * 0.3)).fill({ color: 0x2b1a12, alpha: 0.2 });
      g.roundRect(R(x - r * 0.55), R(y - r * 0.1), R(r * 1.1), R(r * 0.8), R(r * 0.2)).fill(0xb4532a).stroke({ width: R(3), color: O });
      for (let k = 0; k < 7; k++) { const an = (k / 7) * Math.PI * 2; g.ellipse(R(x + Math.cos(an) * r * 0.55), R(y - r * 0.35 + Math.sin(an) * r * 0.35), R(r * 0.42), R(r * 0.24)).fill(k % 2 ? 0x5c8a4a : 0x6b9c52).stroke({ width: R(2), color: O }); }
      g.circle(R(x), R(y - r * 0.4), R(r * 0.25)).fill(0x4f7d3e);
    };
    plant(330, 1700, 60); plant(1010, 1700, 60); plant(560, 1720, 50);
    if (this.lay.decor.includes("caycanh")) {   // Phase 66: chậu cây cảnh (bonsai) cạnh cửa
      g.ellipse(R(985), R(560), R(70), R(16)).fill({ color: 0x2b1a12, alpha: 0.22 });
      g.roundRect(R(930), R(500), R(110), R(60), R(12)).fill(0x5c8a7a).stroke({ width: R(3), color: O });
      g.rect(R(924), R(494), R(122), R(14)).fill(0x4f7d6e).stroke({ width: R(3), color: O });
      g.moveTo(R(985), R(496)).quadraticCurveTo(R(950), R(440), R(990), R(400)).quadraticCurveTo(R(1020), R(370), R(980), R(330)).stroke({ width: R(12), color: 0x6b3f22, cap: "round" });
      for (const [lx, ly, rx, ry] of [[-50, 380, 50, 26], [30, 330, 56, 28], [-20, 290, 46, 24], [40, 410, 40, 20]] as const)
        g.ellipse(R(985 + lx), R(ly), R(rx), R(ry)).fill(0x4f7d3e).stroke({ width: R(2.5), color: O });
    } else plant(980, 470, 60);
    // tủ mát nước ngọt cạnh quầy (nhìn từ trên: nóc tủ + mặt kính)
    g.ellipse(R(660), R(WALL_Y + 152), R(80), R(14)).fill({ color: 0x2b1a12, alpha: 0.2 });
    g.roundRect(R(590), R(WALL_Y - 60), R(140), R(206), R(10)).fill(0xd9463b).stroke({ width: R(4), color: O });
    g.roundRect(R(604), R(WALL_Y - 30), R(112), R(150), R(6)).fill(0xdff1f7).stroke({ width: R(3), color: O });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g.roundRect(R(612 + k * 26), R(WALL_Y - 22 + r * 48), R(18), R(36), R(5)).fill([0xe0a21b, 0x5c8a4a, 0xd9463b, 0x6b3f22][(k + r) % 4]).stroke({ width: R(1.5), color: O });
    g.rect(R(600), R(WALL_Y - 58), R(120), R(18)).fill(0xfffaf1);
    // ghế băng chờ + kệ báo cạnh cửa
    { const bx = 40, by = 1540;
      g.roundRect(R(bx), R(by), R(200), R(46), R(10)).fill(0xa87545).stroke({ width: R(3), color: O });
      g.roundRect(R(bx), R(by + 40), R(200), R(20), R(6)).fill(0x7a4b2e).stroke({ width: R(3), color: O });
      for (const dx of [16, 168]) g.rect(R(bx + dx), R(by + 60), R(14), R(30)).fill(0x5a3a22);
      g.roundRect(R(bx + 50), R(by - 8), R(70), R(30), R(4)).fill(0xfffaf1).stroke({ width: R(2), color: O });
      for (let k = 0; k < 3; k++) g.rect(R(bx + 58), R(by + k * 7), R(54), R(3)).fill({ color: O, alpha: 0.5 }); }
    // ---- ghế nhựa đỏ (sau người ngồi): mặt ghế nhìn từ trên + chân
    for (let i = 0; i < this.lay.tables * 2; i++) {
      const s = seatPos(i);
      g.ellipse(R(s.x), R(s.y + 6), R(44), R(14)).fill({ color: 0x2b1a12, alpha: 0.22 });
      for (const dx of [-28, 28]) g.moveTo(R(s.x + dx * 0.8), R(s.y - 40)).lineTo(R(s.x + dx), R(s.y + 2)).stroke({ width: R(8), color: 0xa82a22, cap: "round" });
      g.roundRect(R(s.x - 38), R(s.y - 62), R(76), R(26), R(8)).fill(0xd9463b).stroke({ width: R(3), color: O });
      g.roundRect(R(s.x - 38), R(s.y - 44), R(76), R(10), R(4)).fill(0xa82a22);
      g.circle(R(s.x), R(s.y - 50), R(6)).fill(0xa82a22);
    }
    // ---- quầy pha nhìn từ trên (mặt trước che chân người đứng sau quầy)
    const C = COUNTER;
    f.ellipse(R((C.x0 + C.x1) / 2), R(C.bottom + 8), R((C.x1 - C.x0) / 2 + 20), R(16)).fill({ color: 0x2b1a12, alpha: 0.18 });
    f.roundRect(R(C.x0), R(C.front), R(C.x1 - C.x0), R(C.bottom - C.front), R(8)).fill(0x8a5a33).stroke({ width: R(4), color: O });
    for (let x = C.x0 + 22; x < C.x1 - 40; x += 86) f.roundRect(R(x), R(C.front + 14), R(62), R(C.bottom - C.front - 28), R(6)).stroke({ width: R(3), color: 0x6b3f22 });
    f.roundRect(R(C.x0 - 6), R(C.top), R(C.x1 - C.x0 + 12), R(C.front - C.top + 6), R(10)).fill(0xf1e6d2).stroke({ width: R(4), color: O });
    f.roundRect(R(C.x0 + 10), R(C.top + 8), R(C.x1 - C.x0 - 20), R(10), R(5)).fill({ color: 0xffffff, alpha: 0.55 });
    // đồ trên mặt quầy: hũ bánh, chồng ly, khay
    f.roundRect(R(180), R(C.top + 4), R(44), R(56), R(10)).fill({ color: 0xdff1f7, alpha: 0.9 }).stroke({ width: R(3), color: O });
    for (const [cx, cy] of [[192, 40], [210, 28], [198, 18]]) f.circle(R(cx), R(C.top + cy), R(8)).fill(0xd9a35f).stroke({ width: R(1.5), color: O });
    f.rect(R(178), R(C.top - 4), R(48), R(10)).fill(0x7a4b2e);
    for (let k = 0; k < 3; k++) f.roundRect(R(350 + k * 2), R(C.top + 40 - k * 12), R(26), R(14), R(3)).fill(0xfffaf1).stroke({ width: R(2), color: O });
    if (this.lay.pastry) {   // Phase 66: tủ kính bánh ngọt trên đầu quầy
      f.roundRect(R(410), R(C.top - 40), R(124), R(96), R(10)).fill({ color: 0xdff1f7, alpha: 0.85 }).stroke({ width: R(3), color: O });
      f.rect(R(410), R(C.top + 6), R(124), R(4)).fill(O);
      for (const [cx, cy, c] of [[436, -18, 0xf2c26b], [470, -18, 0xe58fb0], [504, -18, 0x6b3f22], [436, 28, 0xfff3e0], [470, 28, 0xd9a35f], [504, 28, 0xe58fb0]] as const) {
        f.roundRect(R(cx - 13), R(C.top + cy - 8), R(26), R(18), R(5)).fill(c).stroke({ width: R(1.5), color: O });
        f.rect(R(cx - 13), R(C.top + cy - 9), R(26), R(5)).fill({ color: 0xffffff, alpha: 0.6 });
      }
      f.roundRect(R(400), R(C.top - 52), R(144), R(16), R(6)).fill(0x7a4b2e).stroke({ width: R(2), color: O });
    } else f.roundRect(R(470), R(C.top + 20), R(56), R(40), R(6)).fill(0x7a4b2e).stroke({ width: R(2), color: O });
    // ---- bàn gỗ nhìn từ trên (trước người ngồi): mặt bàn, cạnh trước, chân, lọ hoa, hũ đường
    for (const t of TABLES.slice(0, this.lay.tables)) {
      f.ellipse(R(t.x), R(t.y + 70), R(124), R(18)).fill({ color: 0x2b1a12, alpha: 0.22 });
      for (const dx of [-92, 92]) f.rect(R(t.x + dx - 6), R(t.y + 24), R(12), R(48)).fill(0x5a3a22);
      f.roundRect(R(t.x - 116), R(t.y + 6), R(232), R(26), R(6)).fill(0x8a5a33).stroke({ width: R(3), color: O });
      f.roundRect(R(t.x - 116), R(t.y - 60), R(232), R(78), R(10)).fill(0xd9a35f).stroke({ width: R(3), color: O });
      for (let k = 0; k < 3; k++) f.rect(R(t.x - 102), R(t.y - 44 + k * 20), R(204), R(2)).fill({ color: 0x8a5a33, alpha: 0.4 });
      f.roundRect(R(t.x - 30), R(t.y - 50), R(60), R(56), R(6)).fill({ color: 0xfffaf1, alpha: 0.9 });
      f.circle(R(t.x + 2), R(t.y - 30), R(10)).fill(0x8fc1d4).stroke({ width: R(2), color: O });
      f.circle(R(t.x - 4), R(t.y - 36), R(7)).fill(0xe58fb0).stroke({ width: R(1.5), color: O });
      f.circle(R(t.x + 8), R(t.y - 32), R(6)).fill(0xf2c26b).stroke({ width: R(1.5), color: O });
      f.circle(R(t.x + 84), R(t.y - 20), R(9)).fill(0xfffaf1).stroke({ width: R(2), color: O });
      f.circle(R(t.x + 84), R(t.y - 20), R(4)).fill(0xd9463b);
    }
    this.front.zIndex = 0;
    this.skyKey = "";
  }

  /** Bầu trời ngoài cửa sổ theo giờ trong ngày. */
  private drawSky(minute: number): void {
    const h = minute / 60, key = h < 6 || h >= 19 ? "night" : h >= 17 ? "dusk" : "day";
    if (key === this.skyKey) return;
    this.skyKey = key;
    const R = (n: number) => n * this.rs, g = this.sky.clear();
    const sky = key === "night" ? 0x2b3a5a : key === "dusk" ? 0xf2b27a : 0xbfe3f2, roofs = key === "night" ? 0x1c2338 : 0x8fa8b5;
    for (const x of WIN.xs) {
      const { y, h: wh, w } = WIN;
      g.rect(R(x), R(y), R(w), R(wh)).fill(sky);
      g.rect(R(x), R(y + wh - 54), R(w), R(54)).fill(roofs);
      g.rect(R(x + 24), R(y + wh - 78), R(44), R(28)).fill(roofs);
      g.rect(R(x + 92), R(y + wh - 68), R(36), R(18)).fill(roofs);
      if (key === "night") g.circle(R(x + 116), R(y + 30), R(9)).fill(0xfff3b0);
      g.rect(R(x + w / 2 - 4), R(y), R(8), R(wh)).fill(0x7a4b2e);
      g.rect(R(x), R(y + wh / 2 - 4), R(w), R(8)).fill(0x7a4b2e);
    }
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

  /** Vẽ một khung: chủ quán, người phụ, khách theo trạng thái của ShopFloor. */
  update(v: InteriorView, dt: number): void {
    if (!this.root.visible || !this.tex) return;
    const R = (n: number) => n * this.rs;
    if (v.layout) {
      const key = `${v.layout.tables}|${v.layout.decor.join(",")}|${v.layout.pastry ? 1 : 0}|${v.layout.kitchen ? 1 : 0}`;
      if (key !== this.layKey) { this.layKey = key; this.lay = { tables: v.layout.tables, decor: [...v.layout.decor], pastry: v.layout.pastry, kitchen: !!v.layout.kitchen }; this.draw(); }
    }
    this.drawSky(v.minute);
    if (this.brandT.text !== v.brand) { this.brandT.text = v.brand; this.brandT.scale.set(1); this.brandT.scale.set(Math.min(1, (SIGN.w - 40) / Math.max(1, this.brandT.width)) * this.rs); }
    this.brandT.position.set(R(SIGN.x + SIGN.w / 2), R(SIGN.y + 32));
    const seen = new Set<string>();
    const put = (key: string, look: string, x: number, y: number, dir: 1 | -1, anim: Anim, z = y, front = false, back = false) => {
      const c = this.char(key, look);
      if (!c) return;
      seen.add(key);
      c.visible = true;
      c.wx = x; c.wy = y; c.dir = dir; c.front = front || back; c.back = back;
      if (c.anim !== anim) c.play(anim);
      c.update(dt);
      c.zIndex = z;
    };
    // sau quầy: zIndex thấp hơn mặt trước quầy (front nằm trên layer)
    if (v.me) put("me", v.me.look, BAR_SPOTS.me.x, BAR_SPOTS.me.y, 1, v.me.anim);
    v.staff.slice(0, 2).forEach((s, i) => put("staff#" + s.look, s.look, BAR_SPOTS.staff[i].x, BAR_SPOTS.staff[i].y, i ? -1 : 1, s.anim));
    // Phase 67: phục vụ bàn đứng giữa quầy và tủ mát; đêm nhạc: người chơi đàn ở góc ghế băng
    if (v.waiter) put("waiter", v.waiter.look, 565, 690, -1, v.waiter.anim);
    if (v.music) put("musician", "kh_dl2", 150, 1560, 1, "sit");
    this.fx += dt;
    if (v.stars !== undefined) {
      const st = `${"★".repeat(Math.round(v.stars))}${"☆".repeat(5 - Math.round(v.stars))} ${v.stars.toFixed(1).replace(".", ",")}`;
      if (this.starT.text !== st) this.starT.text = st;
      this.starT.scale.set(this.rs);
      this.starT.position.set(R(SIGN.x + SIGN.w / 2), R(SIGN.y + 52));
      this.starT.visible = true;
    } else this.starT.visible = false;
    // khách
    for (const gu of v.guests) {
      const s = seatPos(gu.seat), key = "g#" + gu.uid;
      // Phase 68: đi theo lối: từ cửa ngang tới lối giữa (đi nghiêng), thẳng xuống lối giữa tới hàng ghế (quay mặt ra), rồi ngang vào ghế
      const k = Math.min(1, gu.t / 2.4);
      const pts = [{ x: DOOR.x, y: DOOR.y }, { x: AISLE_X, y: DOOR.y }, { x: AISLE_X, y: s.y }, { x: s.x, y: s.y }];
      const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y)), tot = segs.reduce((a, b) => a + b, 0) || 1;
      const along = (u: number) => {
        let d = u * tot;
        for (let i = 0; i < segs.length; i++) {
          if (d <= segs[i] || i === segs.length - 1) { const f = segs[i] ? Math.min(1, d / segs[i]) : 1, a = pts[i], b = pts[i + 1]; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, front: i === 1, dir: (b.x < a.x ? -1 : 1) as 1 | -1 }; }
          d -= segs[i];
        }
        return { x: s.x, y: s.y, front: false, dir: s.dir };
      };
      if (gu.state === "enter") { const q = along(k); put(key, gu.look, q.x, q.y, k >= 1 ? s.dir : q.dir, k >= 1 ? "sit" : "walk", q.y, q.front && k < 1); }
      else if (gu.state === "leave") { const q = along(1 - k); put(key, gu.look, q.x, q.y, (-q.dir) as 1 | -1, "walk", q.y, false, q.front); }   // ra về: đi ngược lên lối giữa là quay lưng
      else put(key, gu.look, s.x, s.y, s.dir, "sit");
    }
    for (const [key, c] of this.chars) {
      if (seen.has(key)) continue;
      if (key.startsWith("g#")) { this.layer.removeChild(c); c.destroy({ children: true }); this.chars.delete(key); }
      else c.visible = false;
    }
    // ly bẩn trên bàn
    const m = this.marks.clear();
    // Phase 67: bóng bay trên ghế nhóm tiệc, nốt nhạc bay quanh người chơi đàn
    for (const ti of new Set((v.partySeats ?? []).map((i) => Math.floor(i / 2)))) {   // bóng bay buộc ở góc bàn tiệc
      const t = TABLES[ti];
      for (const side of [-1, 1]) {
        const bx = t.x + side * 126, bob = Math.sin(this.fx * 2 + ti + side) * 5;
        for (const [dx, dy, c] of [[-14, 0, 0xe58fb0], [12, -10, 0xf2c26b], [0, -30, 0x8fc1d4]] as const) {
          m.moveTo(R(bx), R(t.y - 20)).lineTo(R(bx + dx), R(t.y - 110 + dy + bob)).stroke({ width: R(1.5), color: 0x4b2e2e });
          m.ellipse(R(bx + dx), R(t.y - 126 + dy + bob), R(13), R(17)).fill(c).stroke({ width: R(2), color: 0x4b2e2e });
        }
      }
    }
    if (v.music) for (let k = 0; k < 3; k++) {
      const ph = (this.fx * 0.6 + k / 3) % 1, nx = 200 + k * 34 + Math.sin((this.fx + k) * 2) * 12, ny = 1500 - ph * 220;
      m.circle(R(nx), R(ny), R(9)).fill({ color: 0x4b2e2e, alpha: 1 - ph });
      m.rect(R(nx + 6), R(ny - 34), R(4), R(34)).fill({ color: 0x4b2e2e, alpha: 1 - ph });
    }
    for (const i of v.dirty) { const s = seatPos(i), t = TABLES[Math.floor(i / 2)]; const x = t.x + (s.dir > 0 ? -58 : 58); m.roundRect(R(x - 9), R(t.y - 24), R(18), R(24), R(4)).fill(0xfffaf1).stroke({ width: R(2), color: 0x4b2e2e }); m.rect(R(x - 6), R(t.y - 18), R(12), R(8)).fill(0x6b3f22); }
    this.marks.zIndex = 1;
    // bong bóng món
    const want = new Set<number>();
    for (const gu of v.guests) {
      if (gu.state !== "order") continue;
      want.add(gu.uid);
      let b = this.bubbleTexts.get(gu.uid);
      if (!b) {
        const t = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 26, fill: 0x4b2e2e } });
        t.anchor.set(0.5);
        b = { g: new Graphics(), t };
        this.bubbles.addChild(b.g, b.t);
        this.bubbleTexts.set(gu.uid, b);
      }
      const s = seatPos(gu.seat), name = v.names[gu.recipe] ?? gu.recipe, ready = v.ready.includes(gu.recipe);
      const bx = s.x + (gu.seat % 2 ? 14 : -14), by = s.y - 290 - (gu.seat % 2) * 64, w = 168, hh = 60, p = Math.max(0, gu.patience / Math.max(1, gu.max));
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

  /** Chạm vào phòng: khách đang gọi món (bong bóng hoặc người), hoặc ghế bẩn để dọn. */
  hit(px: number, py: number, guests: FloorGuest[], dirty: number[]): { kind: "guest"; uid: number } | { kind: "dirty"; seat: number } | { kind: "counter" } | null {
    const p = this.toRoom(px, py);
    for (const gu of guests) {
      if (gu.state !== "order") continue;
      const s = seatPos(gu.seat);
      if (Math.abs(p.x - s.x) < 115 && p.y > s.y - 340 && p.y < s.y + 20) return { kind: "guest", uid: gu.uid };
    }
    for (const i of dirty) { const t = TABLES[Math.floor(i / 2)]; if (Math.abs(p.x - t.x) < 140 && Math.abs(p.y - t.y) < 120) return { kind: "dirty", seat: i }; }
    if (p.x >= COUNTER.x0 && p.x <= COUNTER.x1 && p.y >= WALL_Y - 140 && p.y <= COUNTER.bottom) return { kind: "counter" };   // Phase 66: chạm quầy mở bảng Nâng cấp quán
    return null;
  }
}
