import { Container, Graphics, Sprite, type Texture } from "pixi.js";
import type { Anim } from "./Character";

/**
 * Phase 72b — Khách và nhân viên vẽ bằng AI: mỗi người một bộ khung hình thật (đi từ trước 6, đi từ sau 6, ngồi 4).
 * Đi: lặp 6 khung, nhún nhẹ; ngồi: khung ngồi yên, xen kẽ nhấp ly (đang dùng), nói chuyện / vẫy tay (đang chờ món).
 * Khung ngồi có sẵn ghế nhựa đỏ; neo (ax, ay) ở đáy ghế nên khớp đúng chỗ ghế trong cảnh.
 */
export type GuestMeta = Record<string, { w: number; h: number; ax: number; ay: number }>;
export type Mood = "wait" | "talk" | "wave" | "drink";

/** Tên bộ khung theo mã nhân vật vector cũ (khách thường); khách đặc biệt / nhân viên không có thì dùng nhân vật vector. */
export function aiSet(look: string): string | null {
  if (look === "sv1" || look.startsWith("kh_hs")) return "student";
  if (/^(kh_vp|sv|cn|doanhnhan)/.test(look)) return "office";
  if (look.startsWith("kh_ship")) return "shipper";
  if (look === "kh_dl1" || look === "kh_dl3") return "elder";
  if (look === "kh_dl2") return "office";
  return null;
}

/** Quãng đường (đơn vị phòng, đo bằng hypot(dx, 2dy) của toạ độ màn hình) ứng với một chu kỳ đi 6 khung: khớp nhịp chân với tốc độ, chân không trượt. */
export const GAIT_CYCLE = 190;
/** Bóp dẹt ngắn khi quay đầu (giây). */
export const TURN_TIME = 0.14;
const TINTS = [0xffffff, 0xf6ecff, 0xeaf4ff, 0xfff1de];

export class GuestAI extends Container {
  wx = 0; wy = 0;
  dir: 1 | -1 = 1;
  front = true; back = false;
  anim: Anim = "idle";
  tappable = false;
  mood: Mood = "wait";
  protected t = Math.random() * 10;
  protected gait = Math.random();
  private px = 0; private py = 0;
  private lastDir: 1 | -1 = 1; private turnT = 0;
  private flip = new Container();
  private body = new Container();
  private shadow = new Graphics();
  protected frames: Record<string, Sprite> = {};
  private key = "";
  protected seed: number;

  constructor(meta: GuestMeta, tex: Map<string, Texture>, setId: string, private rs: number, seed = 0) {
    super();
    this.label = "interior-char";
    this.seed = seed;
    this.shadow.ellipse(0, 0, 40, 12).fill({ color: 0x2b1a12, alpha: 0.2 });
    const tint = TINTS[seed % TINTS.length], k = 1 + ((seed * 7) % 9 - 4) / 100;
    for (const [n, m] of Object.entries(meta)) {
      const t = tex.get(`guest:${setId}:${n}`);
      if (!t) continue;
      const s = new Sprite(t);
      s.width = m.w * k; s.height = m.h * k; s.position.set(-m.ax * k, -m.ay * k); s.visible = false; s.tint = tint;
      this.frames[n] = s;
      this.body.addChild(s);
    }
    this.flip.addChild(this.shadow, this.body);
    this.addChild(this.flip);
  }

  play(a: Anim): void { this.anim = a; }
  /** Khung hình AI không dùng bộ texture vector. */
  setTextures(): void { /* không làm gì */ }

  protected pick(): string {
    const t = this.t, a = this.anim;
    if (a === "walk") return `${this.back ? "walkB" : "walkF"}${Math.floor(this.gait * 6) % 6}`;
    if (a === "sit") {
      const ph = (t + this.seed * 1.3) % 6;
      if (this.mood === "drink") return ph < 1.6 ? "sit1" : "sit0";
      if (this.mood === "wave") return Math.floor(t * 2.2) % 2 ? "sit3" : "sit0";
      if (this.mood === "talk") return ph < 2.2 ? "sit2" : "sit0";
      return "sit0";
    }
    return this.back ? "walkB1" : "walkF1";
  }

  update(dt: number): void {
    this.t += dt;
    this.scale.set(this.rs);
    this.position.set(this.wx * this.rs, this.wy * this.rs);
    const mv = Math.hypot(this.wx - this.px, (this.wy - this.py) * 2);
    this.px = this.wx; this.py = this.wy;
    if (this.anim === "walk" && mv < 400) this.gait += mv / GAIT_CYCLE;
    if (this.dir !== this.lastDir) { this.lastDir = this.dir; this.turnT = TURN_TIME; }
    if (this.turnT > 0) this.turnT = Math.max(0, this.turnT - dt);
    this.flip.scale.x = this.dir * (this.turnT > 0 ? 1 - 0.3 * Math.sin(Math.PI * (1 - this.turnT / TURN_TIME)) : 1);
    const k = this.pick();
    if (k !== this.key) { if (this.frames[this.key]) this.frames[this.key].visible = false; this.key = k; }
    const sp = this.frames[k] ?? this.frames.sit0 ?? this.frames.walkF1;
    if (sp) sp.visible = true;
    // Phase 82: sống động hơn mà không cần thêm khung hình:
    //  đi: nhún theo bước, lắc nhẹ thân, bóng đổ co giãn theo nhịp chân;
    //  đứng: thở (thân co giãn rất ít từ bàn chân lên), thỉnh thoảng nhìn sang bên kia rồi quay lại; ngồi: thở nhẹ.
    const walking = this.anim === "walk", ph = this.gait * 2 * Math.PI, sit = this.anim === "sit";
    const breath = walking ? 0 : Math.sin(this.t * (sit ? 1.9 : 2.3) + this.seed) * (sit ? 0.008 : 0.013);
    this.body.y = walking ? -Math.abs(Math.sin(ph)) * 4 : 0;
    this.body.rotation = walking ? Math.sin(ph) * 0.022 : 0;
    this.body.scale.set(1 - breath * 0.4, 1 + breath);
    this.shadow.visible = walking || this.anim === "idle";
    this.shadow.alpha = walking ? 1 : 0.7;
    this.shadow.scale.set(walking ? 1 - Math.abs(Math.sin(ph)) * 0.12 : 1, 1);
    if (this.anim === "idle" && this.turnT <= 0) {   // nhìn quanh: mỗi 9–13 giây ngoảnh sang bên kia khoảng 1,4 giây
      const per = 9 + (this.seed % 5), q = (this.t + this.seed * 1.7) % per;
      if (q > per - 1.4) this.flip.scale.x = -this.dir;
    }
  }
}

/** Tên bộ khung nhân viên theo mã nhân vật vector cũ; không có thì dùng nhân vật vector. */
export function staffSet(look: string): string | null {
  return ({ mai: "staff_mai", sv1: "staff_tu", sv2: "staff_ngan", kh_vp2: "staff_hanh", khang: "staff_khang" } as Record<string, string>)[look] ?? null;
}

/** Nhân viên / phục vụ vẽ bằng AI: khung rót phin, khuấy, bưng khay, đứng (kèm vẫy, nói chuyện, cúi chào thỉnh thoảng), đi. */
export class StaffAI extends GuestAI {
  protected pick(): string {
    const t = this.t, a = this.anim, has = (n: string) => !!this.frames[n];
    if (a === "walk") return `${this.back ? "walkB" : "walkF"}${Math.floor(this.gait * 6) % 6}`;
    // Phase 82: bảng động tác 4 khung (đứng thở có chớp mắt, nói chuyện, làm việc) nếu nhân vật có
    if (a === "fix" && has("work0")) return `work${Math.floor(t * 4.5) % 4}`;
    if (a === "talk" && has("talk0")) return `talk${Math.floor(t * 5) % 4}`;
    if ((a === "idle" || a === "talk") && has("idle0")) {
      if ((t + this.seed * 1.3) % 4.6 < 0.16) return "idle2";   // chớp mắt
      return `idle${[0, 1, 3, 1][Math.floor(t * 1.8) % 4]}`;
    }
    if (a === "fix") return has("bow") ? "bow" : "serve";
    if (a === "brew") return (t % 5) < 3.2 || !has("stir") ? "brew" : "stir";
    if (a === "serve") return "serve";
    const ph = (t + this.seed * 2.3) % 11;   // đứng chờ: thỉnh thoảng vẫy tay / nói / cúi chào
    const rest = has("idle") ? "idle" : "walkF1";
    if (ph > 1.6 && ph < 3.2) return has("wave") ? "wave" : has("talk") ? "talk" : rest;
    if (ph > 6.4 && ph < 7.8) return has("talk") ? "talk" : rest;
    if (ph > 9.4 && ph < 10.6) return has("bow") ? "bow" : rest;
    return rest;
  }
}
