import { Graphics } from "pixi.js";

/**
 * Hiệu ứng trên phố (Phase 26): khói cà phê ở quầy, lá rơi từ tán cây, tim / sao khi khách vui, quầng sáng đèn trang trí ban đêm.
 * Vẽ bằng một lớp Graphics theo toạ độ phố (nhân rs = tỉ lệ raster), nhẹ: tối đa vài chục hạt.
 */
export type FxKind = "steam" | "leaf" | "spark" | "heart" | "ripple" | "drip" | "spray" | "smoke" | "note" | "exhaust";
interface P { k: FxKind; x: number; y: number; vx: number; vy: number; t: number; life: number; r: number; a: number; w: number; col: number; ground: number }
export interface Glow { x: number; y: number; r: number }

const LEAF_COLORS = [0x7fae5a, 0x9bbf5e, 0xd9b548, 0xc98a3c];
/** Tán cây thả lá: tâm x, nửa bề rộng, độ cao tán. */
const TREES = [{ x: 1250, w: 260, y: 560 }, { x: 2705, w: 120, y: 780 },
  // cây ở công viên và bờ sông (khớp ZONE_TREES trong tools/art/world.py)
  { x: 6000, w: 120, y: 780 }, { x: 7285, w: 120, y: 780 }, { x: 7600, w: 120, y: 780 }, { x: 8680, w: 120, y: 780 }];
const MAX = { low: 16, med: 34, high: 60 };

export class Vfx {
  readonly layer = new Graphics();
  readonly glowLayer = new Graphics();
  /** Tắt hẳn (test các phase cũ). */
  enabled = (() => { try { return sessionStorage.getItem("gpv.test.nofx") !== "1"; } catch { return true; } })();
  reduce = false;
  quality: "low" | "med" | "high" = "high";
  /** Chỗ bốc khói: ấm / phin trên quầy (toạ độ phố). */
  stall = { x: 0, y: 0 };
  /** Đang pha → khói dày hơn. */
  brewing = false;
  /** Quầy đang mở bán (ban ngày) thì mới có khói. */
  open = true;
  /** 0–1: trời tối tới đâu (đèn trang trí sáng theo). */
  night = 0;
  private list: P[] = [];
  private glows: Glow[] = [];
  /** Phần phố đang thấy trên màn hình (để chỉ phát hiệu ứng ở chỗ nhìn thấy). */
  view = { x0: 0, x1: 1600 };
  /** 0–1: mưa to tới đâu. */
  rain = 0;
  /** Mép mái che của quầy: y và khoảng x (nước nhỏ giọt khi mưa). */
  eave = { x0: 0, x1: 0, y: 0 };
  private rainT = 0;
  private steamT = 0;
  private leafT = 2;
  private time = 0;

  constructor() { this.glowLayer.blendMode = "add"; }

  private get on(): boolean { return this.enabled && !this.reduce; }
  get stats() {
    const n = (k: FxKind) => this.list.filter((p) => p.k === k).length;
    return { on: this.on, ripple: n("ripple"), drip: n("drip"), spray: n("spray"), rain: this.rain, steam: n("steam"), leaf: n("leaf"), spark: n("spark"), heart: n("heart"), total: this.list.length, glows: this.glows.length, night: this.night, glowShown: this.glowLayer.visible, max: MAX[this.quality] };
  }

  setGlows(g: Glow[]): void { this.glows = g; }

  /** Bắn n hạt loại k tại (x, y). */
  emit(k: FxKind, x: number, y: number, n = 1, dir: 1 | -1 = 1): void {
    if (!this.on) return;
    for (let i = 0; i < n; i++) {
      if (this.list.length >= MAX[this.quality]) { const j = this.list.findIndex((p) => p.k === "exhaust") >= 0 ? this.list.findIndex((p) => p.k === "exhaust") : this.list.findIndex((p) => p.k === "leaf" || p.k === "steam"); if (j < 0) return; this.list.splice(j, 1); }
      const r = Math.random;
      if (k === "exhaust") this.list.push({ k, x, y, vx: -dir * (26 + r() * 30), vy: -(8 + r() * 16), t: 0, life: 0.9 + r() * 0.5, r: 6 + r() * 3, a: r() * 6, w: 1 + r(), col: 0x8f8b86, ground: 0 });   // 0.101: khói xả: bay ra phía sau xe, loãng dần
      else if (k === "note") this.list.push({ k, x: x + (r() - 0.5) * 60, y, vx: (r() - 0.5) * 30, vy: -(48 + r() * 22), t: 0, life: 2.2 + r() * 0.6, r: 9 + r() * 3, a: r() * 6, w: 1.6 + r(), col: r() < 0.5 ? 0x8e6fb5 : 0xc8553b, ground: 0 });   // 0.42.1: nốt nhạc bay lên
      else if (k === "smoke") this.list.push({ k: "steam", x: x + (r() - 0.5) * 40, y, vx: (r() - 0.5) * 20, vy: -(60 + r() * 40), t: 0, life: 2.4 + r() * 1.0, r: 20 + r() * 12, a: r() * 6, w: 1.2 + r(), col: 0x5c5a5e, ground: 0 });
      else if (k === "steam") this.list.push({ k, x: x + (r() - 0.5) * 26, y, vx: (r() - 0.5) * 14, vy: -(46 + r() * 26), t: 0, life: 1.9 + r() * 0.8, r: 9 + r() * 5, a: r() * 6, w: 1.4 + r(), col: 0xffffff, ground: 0 });
      else if (k === "leaf") this.list.push({ k, x, y, vx: 14 + r() * 26, vy: 58 + r() * 34, t: 0, life: 30, r: 8 + r() * 4, a: r() * 6, w: 2 + r() * 2, col: LEAF_COLORS[Math.floor(r() * LEAF_COLORS.length)], ground: 1400 + r() * 380 });
      else if (k === "ripple") { if (this.list.length >= MAX[this.quality] - 6) return; this.list.push({ k, x, y, vx: 0, vy: 0, t: 0, life: 0.55 + r() * 0.2, r: 10 + r() * 10, a: 0, w: 0, col: 0xdcefff, ground: 0 }); }
      else if (k === "drip") this.list.push({ k, x, y, vx: 0, vy: 520 + r() * 120, t: 0, life: 0.5, r: 5, a: 0, w: 0, col: 0xcfe6fb, ground: y + 230 + r() * 40 });
      else if (k === "spray") this.list.push({ k, x: x + (r() - 0.5) * 30, y, vx: (r() - 0.5) * 120, vy: -(90 + r() * 110), t: 0, life: 0.45 + r() * 0.2, r: 4 + r() * 3, a: 0, w: 0, col: 0xe6f2ff, ground: 0 });
      else if (k === "spark") { const ang = (i / n) * Math.PI * 2 + r() * 0.5, sp = 150 + r() * 110; this.list.push({ k, x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60, t: 0, life: 0.6 + r() * 0.25, r: 6 + r() * 4, a: 0, w: 0, col: r() < 0.5 ? 0xffd34d : 0xfff3b0, ground: 0 }); }
      else this.list.push({ k, x: x + (i - (n - 1) / 2) * 30 + (r() - 0.5) * 10, y: y - r() * 14, vx: (r() - 0.5) * 22, vy: -(70 + r() * 30), t: -i * 0.12, life: 1.2, r: 13, a: 0, w: 0, col: 0xe2483d, ground: 0 });
    }
  }

  /** Trả về true nếu cần vẽ lại màn hình. */
  update(dt: number, rs: number): boolean {
    if (!this.on) {
      if (this.list.length || this.glowLayer.visible) { this.list = []; this.layer.clear(); this.glowLayer.clear(); this.glowLayer.visible = false; return true; }
      return false;
    }
    this.time += dt;
    // nguồn phát đều: khói ở quầy, lá ở tán cây
    if (this.open && this.stall.x) {
      this.steamT -= dt;
      if (this.steamT <= 0) { this.emit("steam", this.stall.x, this.stall.y); this.steamT = (this.brewing ? 0.16 : 0.55) * (this.quality === "low" ? 1.8 : 1); }
    }
    this.leafT -= dt;
    if (this.leafT <= 0) {
      // chỉ thả lá ở những cây đang nằm trong (hoặc sát) khung nhìn
      const near = TREES.filter((t) => t.x > this.view.x0 - 400 && t.x < this.view.x1 + 400);
      const t = near[Math.floor(Math.random() * near.length)];
      if (t && this.rain < 0.5) this.emit("leaf", t.x + (Math.random() - 0.5) * 2 * t.w, t.y + Math.random() * 60);
      this.leafT = (this.quality === "low" ? 5 : 2.2) + Math.random() * 2.5;
    }
    // mưa: vòng nước loang trên vỉa hè / lòng đường trong khung nhìn, nước nhỏ giọt ở mép mái che
    if (this.rain > 0.05) {
      this.rainT -= dt;
      if (this.rainT <= 0) {
        const n = this.quality === "low" ? 1 : this.rain > 0.7 ? 3 : 2;
        for (let i = 0; i < n; i++) this.emit("ripple", this.view.x0 + Math.random() * (this.view.x1 - this.view.x0), 1360 + Math.random() * 900);
        if (this.eave.x1 > this.eave.x0 && Math.random() < 0.6) this.emit("drip", this.eave.x0 + Math.random() * (this.eave.x1 - this.eave.x0), this.eave.y);
        this.rainT = (this.quality === "low" ? 0.3 : 0.14) / (0.4 + this.rain);
      }
    }
    const g = this.layer.clear();
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.t += dt;
      if (p.t < 0) continue;
      const k = p.t / p.life;
      if (k >= 1) { this.list.splice(i, 1); continue; }
      if (p.k === "exhaust") {
        p.a += dt * p.w; p.x += p.vx * dt; p.vx *= 1 - 1.6 * dt; p.y += (p.vy + Math.sin(p.a) * 6) * dt;
        g.circle(p.x * rs, p.y * rs, p.r * (1 + k * 2.2) * rs).fill({ color: p.col, alpha: 0.62 * (1 - k) * Math.min(1, k * 8) });
      } else if (p.k === "steam") {
        p.a += dt * p.w; p.x += (p.vx + Math.sin(p.a) * 16) * dt; p.y += p.vy * dt;
        g.circle(p.x * rs, p.y * rs, p.r * (1 + k * 1.9) * rs).fill({ color: p.col, alpha: 0.34 * (1 - k) * Math.min(1, k * 6) });
      } else if (p.k === "leaf") {
        if (p.y < p.ground) { p.a += dt * p.w; p.x += (p.vx + Math.sin(p.a) * 38) * dt; p.y += p.vy * dt; if (p.y >= p.ground) { p.t = 0; p.life = 2.4; } }
        const fall = p.y < p.ground;
        // lá có đầu nhọn, xoay theo p.a và chao nghiêng (không còn là đốm bầu dục phẳng)
        const cx = p.x * rs, cy = p.y * rs, L = p.r * 1.25 * rs, Wd = p.r * 0.5 * (fall ? 0.35 + 0.65 * Math.abs(Math.cos(p.a * 1.7)) : 1) * rs, an = fall ? p.a * 0.9 : 0.3;
        const ux = Math.cos(an), uy = Math.sin(an) * 0.6, nx = -uy, ny = ux;
        const al = fall ? 0.95 : 0.95 * (1 - k);
        g.poly([cx - ux * L, cy - uy * L, cx - ux * L * 0.2 + nx * Wd, cy - uy * L * 0.2 + ny * Wd, cx + ux * L, cy + uy * L, cx - ux * L * 0.2 - nx * Wd, cy - uy * L * 0.2 - ny * Wd]).fill({ color: p.col, alpha: al });
        g.moveTo(cx - ux * L, cy - uy * L).lineTo(cx + ux * L * 0.8, cy + uy * L * 0.8).stroke({ width: Math.max(1, 1.2 * rs), color: 0x4b2e2e, alpha: al * 0.35 });
      } else if (p.k === "ripple") {
        const rr = p.r * (0.3 + k * 1.5) * rs;
        g.ellipse(p.x * rs, p.y * rs, rr, rr * 0.36).stroke({ width: Math.max(1, 3 * rs), color: p.col, alpha: 0.6 * (1 - k) });
      } else if (p.k === "drip") {
        p.y += p.vy * dt;
        if (p.y >= p.ground) { this.list.splice(i, 1); this.emit("ripple", p.x, p.ground); continue; }
        g.roundRect((p.x - 2) * rs, (p.y - 14) * rs, 4 * rs, 16 * rs, 2 * rs).fill({ color: p.col, alpha: 0.85 });
      } else if (p.k === "spray") {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
        g.circle(p.x * rs, p.y * rs, p.r * rs).fill({ color: p.col, alpha: 0.7 * (1 - k) });
      } else if (p.k === "note") {
        p.a += dt * p.w; p.x += (p.vx + Math.sin(p.a) * 20) * dt; p.y += p.vy * dt;
        const s = p.r * rs, x = p.x * rs, y = p.y * rs, al = (1 - k) * Math.min(1, k * 8);
        g.ellipse(x, y, s, s * 0.75).fill({ color: p.col, alpha: al });
        g.rect(x + s * 0.62, y - s * 3, s * 0.32, s * 3).fill({ color: p.col, alpha: al });
        g.poly([x + s * 0.62, y - s * 3, x + s * 1.7, y - s * 2.4, x + s * 1.7, y - s * 1.9, x + s * 0.94, y - s * 2.3]).fill({ color: p.col, alpha: al });
      } else if (p.k === "spark") {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt;
        const s = p.r * (1 - k * 0.6) * rs;
        g.star(p.x * rs, p.y * rs, 4, s, s * 0.42, p.t * 5).fill({ color: p.col, alpha: 1 - k * k });
      } else {
        p.x += p.vx * dt; p.y += p.vy * dt;
        const s = p.r * (0.6 + 0.4 * Math.min(1, k * 5)) * rs, x = p.x * rs, y = p.y * rs;
        g.circle(x - s * 0.5, y - s * 0.3, s * 0.56).circle(x + s * 0.5, y - s * 0.3, s * 0.56).poly([x - s * 1.02, y - s * 0.05, x + s * 1.02, y - s * 0.05, x, y + s * 1.05]).fill({ color: p.col, alpha: 1 - k * k });
      }
    }
    // quầng sáng đèn trang trí: chỉ hiện khi trời tối, nhấp nháy rất nhẹ
    const gl = this.glowLayer.clear();
    const lit = this.night > 0.04 && this.glows.length > 0;
    gl.visible = lit;
    if (lit) this.glows.forEach((o, i) => {
      const f = 0.9 + 0.1 * Math.sin(this.time * 2.3 + i * 1.7);
      for (let k = 0; k < 9; k++) gl.circle(o.x * rs, o.y * rs, o.r * (1 - k / 9.5) * rs).fill({ color: 0xffc866, alpha: 0.045 * this.night * f }); // nhiều lớp mỏng chồng nhau → quầng sáng mềm, không lộ viền
    });
    return this.list.length > 0 || lit;
  }

  clear(): void { this.list = []; this.layer.clear(); }
}
