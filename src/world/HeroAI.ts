import { Container, Graphics, Sprite, type Texture } from "pixi.js";
import type { Anim } from "./Character";
import { GAIT_CYCLE, TURN_TIME } from "./GuestAI";

/**
 * Phase 72 — Chủ quán vẽ bằng AI, ghép khớp: đầu (mở mắt / chớp / nói), thân, hai tay, hai chân; mặt sau là một mảnh.
 * Toạ độ các mảnh theo pixel ảnh gốc (iso.json), đổi sang đơn vị phòng bằng u; gốc (0,0) ở giữa hai bàn chân.
 * Động tác: đứng thở, đi (bước chân luân phiên, tay đung đưa, nhún), pha (hai tay đưa vào giữa, khuấy), bưng (ly trước ngực),
 * lau bàn (cúi người, tay quét), vẫy, nói (miệng nhép, tay minh hoạ).
 */
export interface HeroPart { x: number; y: number; w: number; h: number; pivot?: [number, number] }
export interface HeroMeta { u: number; parts: Record<string, HeroPart> }
/** Khung hình thật (từ bảng tư thế AI): w, h theo đơn vị phòng; (ax, ay) là điểm giữa hai bàn chân trong khung. */
export type PoseMeta = Record<string, { w: number; h: number; ax: number; ay: number }>;
const FEET_X = 860, FEET_Y = 2410;

export class HeroAI extends Container {
  wx = 0; wy = 0;
  dir: 1 | -1 = 1;
  front = false; back = false;
  anim: Anim = "idle";
  /** Đang bưng ly (đi hay đứng): hai tay đưa ra trước, ly trước ngực. */
  carry = false;
  private t = Math.random() * 10;
  private gait = Math.random();
  private px = 0; private py = 0;
  private lastDir: 1 | -1 = 1; private turnT = 0;
  private blinkIn = 2;
  private blinking = 0;
  private flip = new Container();
  private body = new Container();
  private frontG = new Container();
  private backS: Sprite;
  private parts: Record<string, Container> = {};
  private heads: Record<string, Sprite> = {};
  private cupG = new Graphics();
  private shadow = new Graphics();
  private legY: [number, number];
  private poseG = new Container();
  private poseS: Record<string, Sprite> = {};
  private poseKey = "";

  constructor(meta: HeroMeta, tex: Map<string, Texture>, private rs: number) {
    super();
    this.label = "interior-char";
    const u = meta.u, ux = (x: number) => (x - FEET_X) * u, uy = (y: number) => (y - FEET_Y) * u;
    // sprite đặt sao cho điểm (piv) của ảnh gốc nằm đúng ở gốc của container chứa nó
    const sprite = (name: string, p: HeroPart, piv: [number, number]) => {
      const s = new Sprite(tex.get(name));
      s.width = p.w * u; s.height = p.h * u;
      s.position.set((p.x - piv[0]) * u, (p.y - piv[1]) * u);
      return s;
    };
    const mk = (name: string): Container => {
      const p = meta.parts[name], piv = p.pivot ?? [p.x, p.y];
      const c = new Container();
      c.position.set(ux(piv[0]), uy(piv[1]));
      c.addChild(sprite(name, p, piv));
      this.parts[name] = c;
      return c;
    };
    this.shadow.ellipse(0, 0, 58, 17).fill({ color: 0x2b1a12, alpha: 0.22 });
    const legL = mk("legL"), legR = mk("legR");
    const tp = meta.parts.torso, torso = sprite("torso", tp, [tp.x, tp.y]);
    torso.position.set(ux(tp.x), uy(tp.y));
    const armL = mk("armL"), armR = mk("armR");
    const hp = meta.parts.head, hpiv = hp.pivot ?? [hp.x, hp.y];
    const headC = new Container();
    headC.position.set(ux(hpiv[0]), uy(hpiv[1]));
    this.parts.head = headC;
    for (const n of ["head", "head_blink", "head_talk"]) {
      const s = sprite(n, meta.parts[n] ?? hp, hpiv);
      s.visible = n === "head";
      this.heads[n] = s;
      headC.addChild(s);
    }
    // ly cà phê bưng trước ngực
    this.cupG.roundRect(-13, -30, 26, 32, 5).fill(0xfff3e0).stroke({ width: 3, color: 0x4b2e2e });
    this.cupG.rect(-11, -26, 22, 14).fill(0x8a5a33);
    this.cupG.position.set(0, uy(1500));
    this.cupG.visible = false;
    this.frontG.addChild(legL, legR, torso, armL, armR, headC, this.cupG);
    const bp = meta.parts.back;
    this.backS = sprite("back", bp, [bp.x, bp.y]);
    this.backS.position.set(ux(bp.x), uy(bp.y));
    this.backS.visible = false;
    this.body.addChild(this.frontG, this.backS);
    this.flip.addChild(this.shadow, this.body);
    this.addChild(this.flip);
    this.legY = [this.parts.legL.y, this.parts.legR.y];
  }

  /** Có khung hình thật thì dùng chúng (đi, pha, bưng, lau, vẫy); ghép khớp chỉ còn là dự phòng. */
  setPoses(meta: PoseMeta, tex: Map<string, Texture>): void {
    this.poseG.removeChildren();
    this.poseS = {};
    for (const [k, m] of Object.entries(meta)) {
      const t = tex.get("pose:" + k);
      if (!t) continue;
      const sp = new Sprite(t);
      sp.width = m.w; sp.height = m.h; sp.position.set(-m.ax, -m.ay); sp.visible = false;
      this.poseS[k] = sp;
      this.poseG.addChild(sp);
    }
    if (Object.keys(this.poseS).length) { this.body.addChild(this.poseG); this.frontG.visible = false; this.backS.visible = false; }
  }

  /** Chọn khung theo động tác. */
  private pickPose(): string {
    const t = this.t, a = this.anim;
    if (a === "walk") return this.back ? `walkB${Math.floor(this.gait * 6) % 6}` : this.carry ? "work4" : `walkF${Math.floor(this.gait * 6) % 6}`;
    if (this.back) return "walkB1";
    if (a === "brew") return Math.floor(t / 1.2) % 3 === 2 ? "work2" : "work1";
    if (a === "serve") return "work3";
    if (a === "fix") return "work5";
    if (a === "wave") return "work6";
    if (a === "talk") return Math.floor(t / 0.55) % 2 ? "work7" : "work0";
    return this.carry ? "work3" : "work0";
  }

  play(a: Anim): void { this.anim = a; }

  update(dt: number): void {
    this.t += dt;
    const t = this.t, P = this.parts;
    this.scale.set(this.rs);
    this.position.set(this.wx * this.rs, this.wy * this.rs);
    const mv = Math.hypot(this.wx - this.px, (this.wy - this.py) * 2);
    this.px = this.wx; this.py = this.wy;
    if (this.anim === "walk" && mv < 400) this.gait += mv / GAIT_CYCLE;   // nhịp chân theo quãng đường đi: chân không trượt
    if (this.dir !== this.lastDir) { this.lastDir = this.dir; this.turnT = TURN_TIME; }   // quay đầu: bóp dẹt ngắn
    if (this.turnT > 0) this.turnT = Math.max(0, this.turnT - dt);
    this.flip.scale.x = this.dir * (this.turnT > 0 ? 1 - 0.3 * Math.sin(Math.PI * (1 - this.turnT / TURN_TIME)) : 1);
    if (Object.keys(this.poseS).length) {
      const k = this.pickPose();
      if (k !== this.poseKey) { if (this.poseS[this.poseKey]) this.poseS[this.poseKey].visible = false; this.poseKey = k; }
      const sp = this.poseS[k] ?? this.poseS.work0;
      if (sp) sp.visible = true;
      const walking = this.anim === "walk", a = this.anim;
      this.body.y = walking ? -Math.abs(Math.sin(this.gait * 2 * Math.PI)) * 5 : a === "brew" ? Math.sin(t * 6) * 1.2 : Math.sin(t * 1.7) * 0.8;
      this.body.rotation = a === "fix" ? Math.sin(t * 9) * 0.02 : 0;
      this.poseG.scale.y = 1 + (walking ? 0 : Math.sin(t * 2.2) * 0.014);   // thở
      this.shadow.visible = true;
      return;
    }
    this.frontG.visible = !this.back; this.backS.visible = this.back;
    // chớp mắt, nhép miệng khi nói
    this.blinkIn -= dt;
    if (this.blinkIn <= 0) { this.blinking = 0.13; this.blinkIn = 2.4 + Math.random() * 3; }
    if (this.blinking > 0) this.blinking -= dt;
    const talking = this.anim === "talk";
    const hk = talking && Math.floor(t * 8) % 2 ? "head_talk" : this.blinking > 0 ? "head_blink" : "head";
    for (const [k, s] of Object.entries(this.heads)) s.visible = k === hk;
    // tư thế theo động tác
    let legL = 0, legR = 0, liftL = 0, liftR = 0, armL = 0, armR = 0, bob = 0, lean = 0, headR = 0, breathe = Math.sin(t * 2.2) * 0.012;
    const walking = this.anim === "walk", a = this.anim;
    if (walking) {
      const s = Math.sin(t * 9.5);
      legL = s * 0.3; legR = -s * 0.3; liftL = -Math.max(0, s) * 18; liftR = -Math.max(0, -s) * 18;
      armL = this.carry ? -1.05 : s * 0.36; armR = this.carry ? 1.05 : -s * 0.36;
      bob = -Math.abs(s) * 9; lean = s * 0.018; headR = -s * 0.03; breathe = 0;
    } else if (a === "brew") {   // rót nước, khuấy: hai tay đưa vào giữa, tay phải xoay nhịp, đầu cúi theo
      armL = -1.0; armR = 1.05 + Math.sin(t * 6) * 0.16; lean = 0.03 + Math.sin(t * 3) * 0.01; headR = 0.06 + Math.sin(t * 3) * 0.02; bob = Math.sin(t * 6) * 1.5;
    } else if (a === "serve") {   // bưng ly ra: hai tay trước ngực
      armL = -1.1; armR = 1.1 + Math.sin(t * 2) * 0.03; lean = 0.03;
    } else if (a === "fix") {   // lau bàn: cúi người, tay quét
      lean = 0.14; armL = -0.5; armR = 1.0 + Math.sin(t * 9) * 0.38; headR = 0.07; bob = 4 + Math.sin(t * 9) * 1.2;
    } else if (a === "wave") {
      armR = -(2.45 + Math.sin(t * 10) * 0.28); lean = -0.01; bob = Math.sin(t * 5) * 1.5;
    } else if (talking) {
      armR = 0.35 + Math.sin(t * 5) * 0.25; armL = -0.1 - Math.sin(t * 4 + 1) * 0.1; headR = Math.sin(t * 3.3) * 0.03; bob = Math.sin(t * 6);
    } else {
      armL = Math.sin(t * 2) * 0.03; armR = -Math.sin(t * 2) * 0.03; headR = Math.sin(t * 1.3) * 0.015;
    }
    if (this.carry && !walking && a !== "brew") { armL = -1.1; armR = 1.1; }
    P.legL.rotation = legL; P.legR.rotation = legR;
    P.legL.y = this.legY[0] + liftL * 0.5; P.legR.y = this.legY[1] + liftR * 0.5;
    P.armL.rotation = armL; P.armR.rotation = armR;
    P.head.rotation = headR;
    this.body.y = bob;
    this.body.rotation = lean;
    this.cupG.visible = this.carry && !this.back;
    this.frontG.scale.y = 1 + breathe;
    this.backS.rotation = walking ? Math.sin(t * 9.5) * 0.022 : Math.sin(t * 1.3) * 0.006;
  }
}
