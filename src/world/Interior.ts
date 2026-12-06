import { Container, Graphics, Text } from "pixi.js";
import { Character, type Anim, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { FloorGuest } from "../core/ShopFloor";

/**
 * Phase 65 — Cảnh trong quán (nhìn ngang, như một căn phòng cắt mặt trước).
 * Tường sau có cửa sổ nhìn ra phố, kệ hũ, đèn treo, bảng tên quán; quầy pha bên trái (chủ quán và người phụ đứng sau quầy);
 * ba bộ bàn ghế; cửa ra vào bên phải. Vẽ hoàn toàn bằng mã (Graphics), đơn vị thiết kế: phòng rộng 1080, cao 1300.
 * Khách là nhân vật có khớp giống ngoài phố; đi từ cửa tới ghế, ngồi gọi món (bong bóng món + thanh kiên nhẫn), uống rồi ra về.
 */
export const ROOM_W = 1080;
export const ROOM_H = 1300;
const FLOOR_Y = 760;
const DOOR = { x: 1010, y: 900 };
const COUNTER = { x0: 0, x1: 470, top: 700, front: 728, bottom: 930 };
/** Chỗ đứng sau quầy: chủ quán ở giữa, người phụ hai bên. */
export const BAR_SPOTS = { me: { x: 250, y: 840 }, staff: [{ x: 105, y: 836 }, { x: 395, y: 836 }] };
/** Bàn (tâm mặt bàn); mỗi bàn 2 ghế trái / phải. */
export const TABLES = [{ x: 700, y: 960 }, { x: 900, y: 1170 }, { x: 470, y: 1190 }];
export const seatPos = (i: number) => { const t = TABLES[Math.floor(i / 2)], side = i % 2 ? 1 : -1; return { x: t.x + side * 92, y: t.y + 46, dir: (side > 0 ? -1 : 1) as 1 | -1 }; };

export interface InteriorView { guests: FloorGuest[]; dirty: number[]; staff: { look: string; anim: Anim }[]; me: { look: string; anim: Anim } | null; brand: string; minute: number; ready: string[]; names: Record<string, string> }

export class Interior {
  readonly root = new Container();
  private bg = new Graphics();
  private front = new Graphics();
  private sky = new Graphics();
  private marks = new Graphics();
  private layer = new Container();
  private bubbles = new Container();
  private brandT: Text;
  private chars = new Map<string, Character>();
  private tex: Map<string, CharTextures> | null = null;
  private byId: Map<string, CharInfo>;
  private rs = 1;
  private skyKey = "";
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
    this.root.addChild(this.bg, this.sky, this.brandT, this.marks, this.layer, this.front, this.bubbles);
  }

  setTextures(tex: Map<string, CharTextures>, rs: number): void {
    this.tex = tex;
    this.rs = rs;
    for (const [id, c] of this.chars) { const t = tex.get(id.split("#")[0]); if (t) c.setTextures(t); }
    this.draw();
  }

  /** Đặt phòng vừa khung nhìn: dọc thì vừa chiều ngang, ngang thì vừa chiều cao; phần dư là tường / sàn kéo dài. */
  layout(cssW: number, cssH: number): void {
    // chừa chỗ cho thanh dưới (nút Bán hàng): phòng nằm trong khoảng 4%–82% chiều cao màn hình
    const avail = cssH * 0.78, k = Math.min(cssW / ROOM_W, avail / ROOM_H);
    this.fit = { k, x: (cssW - ROOM_W * k) / 2, y: cssH * 0.04 + (avail - ROOM_H * k) / 2 };
    this.root.scale.set(k / this.rs);
    this.root.position.set(this.fit.x, this.fit.y);
  }

  /** Toạ độ màn hình (px CSS) → toạ độ phòng. */
  toRoom(px: number, py: number): { x: number; y: number } { return { x: (px - this.fit.x) / this.fit.k, y: (py - this.fit.y) / this.fit.k }; }

  private draw(): void {
    const R = (n: number) => n * this.rs, O = 0x4b2e2e, g = this.bg.clear(), f = this.front.clear();
    // tường sau (kéo dài ra ngoài khung cho màn hình dài / rộng)
    g.rect(R(-3000), R(-3000), R(7080), R(3000 + FLOOR_Y)).fill(0xf6e3c2);
    for (let x = -3000; x < 4080; x += 60) g.rect(R(x), R(-3000), R(26), R(3000 + 560)).fill({ color: 0xe9cfa4, alpha: 0.45 });
    g.rect(R(-3000), R(560), R(7080), R(FLOOR_Y - 560)).fill(0xa87545);   // ốp gỗ chân tường
    for (let x = -3000; x < 4080; x += 90) g.rect(R(x), R(560), R(4), R(FLOOR_Y - 560)).fill({ color: O, alpha: 0.25 });
    g.rect(R(-3000), R(552), R(7080), R(10)).fill(0x7a4b2e);
    // sàn gỗ
    g.rect(R(-3000), R(FLOOR_Y), R(7080), R(4000)).fill(0xc8955f);
    for (let y = FLOOR_Y + 40; y < FLOOR_Y + 3000; y += 70) g.rect(R(-3000), R(y), R(7080), R(3)).fill({ color: O, alpha: 0.18 });
    for (let i = 0; i < 60; i++) { const y = FLOOR_Y + 40 + Math.floor(i / 6) * 70, x = -200 + (i % 6) * 260 + (Math.floor(i / 6) % 2) * 130; g.rect(R(x), R(y), R(3), R(70)).fill({ color: O, alpha: 0.14 }); }
    g.rect(R(-3000), R(FLOOR_Y), R(7080), R(8)).fill({ color: O, alpha: 0.35 });
    // khung cửa sổ (bầu trời vẽ riêng theo giờ)
    for (const x of [560, 790]) {
      g.roundRect(R(x - 12), R(168), R(204), R(304), R(10)).fill(0x7a4b2e).stroke({ width: R(4), color: O });
      g.rect(R(x + 88), R(180), R(8), R(280)).fill(0x7a4b2e);
      g.rect(R(x), R(316), R(180), R(8)).fill(0x7a4b2e);
      g.rect(R(x - 22), R(468), R(224), R(16)).fill(0xa87545).stroke({ width: R(3), color: O });
      g.circle(R(x + 30), R(450), R(16)).fill(0x5c8a4a); g.rect(R(x + 20), R(452), R(20), R(16)).fill(0xb4532a);   // chậu cây bệ cửa
    }
    // bảng tên quán
    g.roundRect(R(480), R(40), R(440), R(96), R(12)).fill(0x2f4a3a).stroke({ width: R(5), color: O });
    g.roundRect(R(492), R(52), R(416), R(72), R(8)).stroke({ width: R(2), color: 0xc8a46a });
    // kệ hũ sau quầy
    for (const y of [300, 430]) {
      g.rect(R(30), R(y), R(400), R(14)).fill(0x8a5a33).stroke({ width: R(3), color: O });
      for (let i = 0; i < 6; i++) {
        const x = 60 + i * 64, c = [0xe0a21b, 0x6b3f22, 0xf2e3c2, 0xd9463b, 0x5c8a4a, 0xbfe3f2][(i + y / 10) % 6];
        g.roundRect(R(x - 20), R(y - 62), R(40), R(62), R(8)).fill(c).stroke({ width: R(3), color: O });
        g.rect(R(x - 22), R(y - 72), R(44), R(12)).fill(0x7a4b2e);
      }
    }
    // đèn treo
    for (const x of [300, 640, 900]) {
      g.moveTo(R(x), R(-400)).lineTo(R(x), R(200)).stroke({ width: R(3), color: O });
      g.circle(R(x), R(232), R(70)).fill({ color: 0xffe08a, alpha: 0.18 });
      g.moveTo(R(x - 40), R(232)).lineTo(R(x - 18), R(196)).lineTo(R(x + 18), R(196)).lineTo(R(x + 40), R(232)).closePath().fill(0xd9463b).stroke({ width: R(3), color: O });
      g.circle(R(x), R(240), R(12)).fill(0xffe9a8);
    }
    // cửa ra vào
    g.rect(R(950), R(480), R(130), R(FLOOR_Y - 480)).fill(0x8a5a33).stroke({ width: R(4), color: O });
    g.roundRect(R(966), R(500), R(98), R(120), R(6)).fill(0xbfe3f2).stroke({ width: R(3), color: O });
    g.circle(R(975), R(660), R(7)).fill(0xf2b544);
    g.roundRect(R(968), R(640), R(94), R(26), R(4)).fill(0xfffaf1).stroke({ width: R(2), color: O });
    // bàn ghế: ghế (sau người ngồi) vẽ ở nền, mặt bàn vẽ trước
    for (let i = 0; i < TABLES.length * 2; i++) {
      const s = seatPos(i);
      g.ellipse(R(s.x), R(s.y + 4), R(30), R(7)).fill({ color: 0x2b1a12, alpha: 0.18 });
      g.roundRect(R(s.x - 6 - s.dir * 18), R(s.y - 150), R(12), R(110), R(5)).fill(0x7a4b2e).stroke({ width: R(2), color: O });   // lưng ghế
      g.roundRect(R(s.x - 30), R(s.y - 52), R(60), R(14), R(5)).fill(0xa87545).stroke({ width: R(3), color: O });
      for (const dx of [-24, 18]) g.rect(R(s.x + dx), R(s.y - 40), R(6), R(42)).fill(0x7a4b2e);
    }
    // quầy pha (mặt trước che chân người đứng sau quầy)
    const C = COUNTER;
    f.rect(R(C.x0 - 3000), R(C.top), R(C.x1 - C.x0 + 3000), R(C.front - C.top)).fill(0xe8d5b0).stroke({ width: R(4), color: O });
    f.rect(R(C.x0 - 3000), R(C.front), R(C.x1 - C.x0 + 3000), R(C.bottom - C.front)).fill(0x8a5a33).stroke({ width: R(4), color: O });
    for (let x = 40; x < C.x1; x += 86) f.roundRect(R(x), R(C.front + 24), R(62), R(C.bottom - C.front - 48), R(6)).stroke({ width: R(3), color: 0x6b3f22 });
    // máy pha, máy tính tiền, ly trên quầy
    f.roundRect(R(40), R(C.top - 120), R(130), R(120), R(10)).fill(0xc7ccd1).stroke({ width: R(4), color: O });
    f.rect(R(60), R(C.top - 100), R(90), R(30)).fill(0x5d6770);
    f.roundRect(R(330), R(C.top - 70), R(110), R(70), R(8)).fill(0x5d6770).stroke({ width: R(3), color: O });
    f.rect(R(345), R(C.top - 60), R(80), R(24)).fill(0x9fe0b0);
    // mặt bàn (trước người ngồi)
    for (const t of TABLES) {
      f.ellipse(R(t.x), R(t.y + 60), R(70), R(10)).fill({ color: 0x2b1a12, alpha: 0.2 });
      f.rect(R(t.x - 5), R(t.y + 4), R(10), R(56)).fill(O);
      f.roundRect(R(t.x - 66), R(t.y - 8), R(132), R(16), R(6)).fill(0xa87545).stroke({ width: R(3), color: O });
      f.circle(R(t.x + 30), R(t.y - 20), R(10)).fill(0x5c8a4a); f.rect(R(t.x + 24), R(t.y - 14), R(12), R(8)).fill(0xfffaf1);   // lọ hoa nhỏ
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
    for (const x of [560, 790]) {
      g.rect(R(x), R(180), R(180), R(280)).fill(sky);
      g.rect(R(x), R(380), R(180), R(80)).fill(roofs);
      g.rect(R(x + 30), R(350), R(50), R(40)).fill(roofs);
      if (key === "night") g.circle(R(x + 140), R(220), R(10)).fill(0xfff3b0);
      g.rect(R(x + 88), R(180), R(8), R(280)).fill(0x7a4b2e);
      g.rect(R(x), R(316), R(180), R(8)).fill(0x7a4b2e);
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
    this.drawSky(v.minute);
    if (this.brandT.text !== v.brand) { this.brandT.text = v.brand; this.brandT.scale.set(1); this.brandT.scale.set(Math.min(1, 390 / Math.max(1, this.brandT.width)) * this.rs); }
    this.brandT.position.set(R(700), R(88));
    const seen = new Set<string>();
    const put = (key: string, look: string, x: number, y: number, dir: 1 | -1, anim: Anim, z = y) => {
      const c = this.char(key, look);
      if (!c) return;
      seen.add(key);
      c.visible = true;
      c.wx = x; c.wy = y; c.dir = dir;
      if (c.anim !== anim) c.play(anim);
      c.update(dt);
      c.zIndex = z;
    };
    // sau quầy: zIndex thấp hơn mặt trước quầy (front nằm trên layer)
    if (v.me) put("me", v.me.look, BAR_SPOTS.me.x, BAR_SPOTS.me.y, 1, v.me.anim);
    v.staff.slice(0, 2).forEach((s, i) => put("staff#" + s.look, s.look, BAR_SPOTS.staff[i].x, BAR_SPOTS.staff[i].y, i ? -1 : 1, s.anim));
    // khách
    for (const gu of v.guests) {
      const s = seatPos(gu.seat), key = "g#" + gu.uid;
      const k = Math.min(1, gu.t / 2.4);
      if (gu.state === "enter") put(key, gu.look, DOOR.x + (s.x - DOOR.x) * k, DOOR.y + (s.y - DOOR.y) * k, s.x < DOOR.x ? -1 : 1, k >= 1 ? "sit" : "walk");
      else if (gu.state === "leave") put(key, gu.look, s.x + (DOOR.x - s.x) * k, s.y + (DOOR.y - s.y) * k, 1, "walk");
      else put(key, gu.look, s.x, s.y, s.dir, "sit");
    }
    for (const [key, c] of this.chars) {
      if (seen.has(key)) continue;
      if (key.startsWith("g#")) { this.layer.removeChild(c); c.destroy({ children: true }); this.chars.delete(key); }
      else c.visible = false;
    }
    // ly bẩn trên bàn
    const m = this.marks.clear();
    for (const i of v.dirty) { const s = seatPos(i), t = TABLES[Math.floor(i / 2)]; const x = t.x + (s.dir > 0 ? -34 : 34); m.roundRect(R(x - 9), R(t.y - 32), R(18), R(24), R(4)).fill(0xfffaf1).stroke({ width: R(2), color: 0x4b2e2e }); m.rect(R(x - 6), R(t.y - 26), R(12), R(8)).fill(0x6b3f22); }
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
      const bx = s.x + (gu.seat % 2 ? 14 : -14), by = s.y - 300 - (gu.seat % 2) * 70, w = 168, hh = 60, p = Math.max(0, gu.patience / Math.max(1, gu.max));
      b.g.clear()
        .roundRect(R(bx - w / 2), R(by - hh / 2), R(w), R(hh), R(16)).fill(ready ? 0xe6f6dc : 0xfffaf1).stroke({ width: R(3), color: ready ? 0x3f8a3a : 0x4b2e2e })
        .moveTo(R(bx - 12), R(by + hh / 2)).lineTo(R(bx), R(by + hh / 2 + 16)).lineTo(R(bx + 12), R(by + hh / 2)).closePath().fill(ready ? 0xe6f6dc : 0xfffaf1)
        .roundRect(R(bx - w / 2 + 14), R(by + hh / 2 - 12), R((w - 28) * p), R(6), R(3)).fill(p > 0.5 ? 0x3f8a3a : p > 0.25 ? 0xe0a21b : 0xd9463b);
      if (b.t.text !== name) b.t.text = name;
      b.t.scale.set(1); b.t.scale.set(Math.min(1, (w - 24) / Math.max(1, b.t.width)) * this.rs);
      b.t.position.set(R(bx), R(by - 6));
    }
    for (const [uid, b] of this.bubbleTexts) if (!want.has(uid)) { b.g.destroy(); b.t.destroy(); this.bubbleTexts.delete(uid); }
  }

  /** Chạm vào phòng: khách đang gọi món (bong bóng hoặc người), hoặc ghế bẩn để dọn. */
  hit(px: number, py: number, guests: FloorGuest[], dirty: number[]): { kind: "guest"; uid: number } | { kind: "dirty"; seat: number } | null {
    const p = this.toRoom(px, py);
    for (const gu of guests) {
      if (gu.state !== "order") continue;
      const s = seatPos(gu.seat);
      if (Math.abs(p.x - s.x) < 115 && p.y > s.y - 340 && p.y < s.y + 20) return { kind: "guest", uid: gu.uid };
    }
    for (const i of dirty) { const t = TABLES[Math.floor(i / 2)]; if (Math.abs(p.x - t.x) < 140 && Math.abs(p.y - t.y) < 120) return { kind: "dirty", seat: i }; }
    return null;
  }
}
