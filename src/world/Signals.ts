import { Assets, Container, Graphics, Sprite, type Texture } from "pixi.js";

/**
 * Ngã ba có đèn giao thông (Phase 33): đường nhánh nằm giữa "Mặt bằng cho thuê" và UBND phường (x 3160–3340, khớp tools/art/world.py).
 * Chu kỳ: phố chính xanh → vàng → đỏ (lúc đó đường nhánh xanh → vàng) → lặp lại.
 */
export const JUNCTION = { x0: 3160, x1: 3340, /** vạch dừng làn gần (xe chạy sang phải) và làn xa (xe chạy sang trái) */ stopNear: 3096, stopFar: 3404, /** đường nhánh: chỗ xe hiện ra, vạch dừng, tim đường */ sideX: 3210, sideTop: 1180, sideStop: 1752 };
export type Light = "green" | "yellow" | "red";
export const CYCLE = { green: 16, yellow: 3, sideGreen: 7, sideYellow: 3 };
const TOTAL = CYCLE.green + CYCLE.yellow + CYCLE.sideGreen + CYCLE.sideYellow;
const COLORS: Record<Light, number> = { red: 0xe5483f, yellow: 0xf2c14e, green: 0x4fbf6b };

export class Signals {
  enabled = true;
  /** Giây trong chu kỳ. */
  t = 0;
  /** Giữ nguyên một trạng thái của phố chính (cho test). */
  hold: Light | null = null;
  /** Số lần phố chính chuyển sang đỏ (cho test và để chọn xe vượt đèn). */
  reds = 0;
  onRed: () => void = () => {};
  private poles: { g: Graphics; spr: Sprite; side: boolean; x: number; y: number }[] = [];
  /** 0.101.95: ảnh chibi 3 pha (đỏ / vàng / xanh), nạp xong thì thay hình vẽ bằng mã. */
  private tex: Partial<Record<Light, Texture>> = {};
  private rs = 1;
  private last = "";

  constructor(layer: Container) {
    // Bố trí (0.33.1): mỗi trụ đứng ngay tại vạch dừng của hướng xe nó điều khiển, sát mép vỉa hè —
    // làn gần dừng trước ngã ba (trụ bên trái), làn xa dừng phía bên kia (trụ bên phải), đường nhánh có trụ nhỏ ở góc ngay vạch dừng của nó.
    for (const [x, y, side] of [[JUNCTION.stopNear - 4, 1818, false], [JUNCTION.stopFar + 4, 1818, false], [JUNCTION.x0 - 26, JUNCTION.sideStop + 6, true]] as [number, number, boolean][]) {
      const g = new Graphics();
      g.label = side ? "signal:side" : "signal:main";
      g.zIndex = y;
      layer.addChild(g);
      const spr = new Sprite(); spr.anchor.set(0.5, 1); spr.zIndex = y; spr.visible = false; spr.label = g.label + "-art";
      layer.addChild(spr);
      this.poles.push({ g, spr, side, x, y });
    }
    const base = import.meta.env.BASE_URL + "art/sync/";
    for (const [c, f] of [["red", "tl_red"], ["yellow", "tl_yellow"], ["green", "tl_green"]] as [Light, string][]) {
      Assets.load<Texture>(base + f + ".png").then((t) => { this.tex[c] = t; if (this.tex.red && this.tex.yellow && this.tex.green) { this.last = ""; this.draw(); } }).catch(() => {});
    }
  }

  get main(): Light { if (!this.enabled) return "green"; if (this.hold) return this.hold; return this.t < CYCLE.green ? "green" : this.t < CYCLE.green + CYCLE.yellow ? "yellow" : "red"; }
  get side(): Light {
    if (!this.enabled) return "red";
    if (this.hold) return this.hold === "red" ? "green" : "red";
    const s = this.t - CYCLE.green - CYCLE.yellow;
    return s < 0 ? "red" : s < CYCLE.sideGreen ? "green" : "yellow";
  }
  /** Đặt thẳng trạng thái phố chính (cho test). */
  set(main: Light): void { this.t = main === "green" ? 0 : main === "yellow" ? CYCLE.green : CYCLE.green + CYCLE.yellow; this.draw(); }

  setScale(rs: number): void { this.rs = rs; this.last = ""; this.draw(); }

  update(dt: number): boolean {
    if (!this.enabled) { if (this.last !== "off") { this.last = "off"; for (const p of this.poles) p.g.visible = p.spr.visible = false; return true; } return false; }   // 0.101.107: ẩn cả ảnh chibi
    const before = this.main;
    if (!this.hold) this.t = (this.t + dt) % TOTAL;
    if (before !== "red" && this.main === "red") { this.reds++; this.onRed(); }
    return this.draw();
  }

  private draw(): boolean {
    const key = this.enabled ? this.main + this.side : "off";
    if (key === this.last) return false;
    this.last = key;
    const rs = this.rs;
    for (const p of this.poles) {
      const g = p.g, on = p.side ? this.side : this.main, s = p.side ? 0.72 : 1;
      g.visible = this.enabled;
      g.clear();
      const t = this.tex[on];
      if (t && this.tex.red && this.tex.yellow && this.tex.green) {
        // ảnh chibi: cột + đèn cao 470 (như bản vẽ cũ), chân đứng ở (x, y)
        p.spr.texture = t; p.spr.visible = this.enabled;
        p.spr.scale.set((470 * s * rs) / t.height);
        p.spr.position.set(p.x * rs, p.y * rs);
        g.ellipse(0, 0, 26 * rs * s, 7 * rs * s).fill({ color: 0x000000, alpha: 0.18 });
        g.position.set(p.x * rs, p.y * rs);
        continue;
      }
      p.spr.visible = false;
      g.position.set(p.x * rs, p.y * rs);
      const u = rs * s;
      g.ellipse(0, 0, 26 * u, 7 * u).fill({ color: 0x000000, alpha: 0.18 });
      g.roundRect(-7 * u, -330 * u, 14 * u, 330 * u, 5 * u).fill(0x55504e).stroke({ color: 0x2e2b2b, width: 3 * u });
      g.roundRect(-30 * u, -470 * u, 60 * u, 150 * u, 14 * u).fill(0x2e2b2b).stroke({ color: 0x1c1a1a, width: 3 * u });
      (["red", "yellow", "green"] as Light[]).forEach((c, i) => {
        const cy = (-442 + i * 46) * u;
        if (c === on) g.circle(0, cy, 26 * u).fill({ color: COLORS[c], alpha: 0.3 });
        g.circle(0, cy, 17 * u).fill(c === on ? COLORS[c] : 0x4a4644);
      });
    }
    return true;
  }

  get state() { return { main: this.main, side: this.side, t: this.t, reds: this.reds, poles: this.poles.map((p) => ({ x: p.x, y: p.y, visible: p.g.visible || p.spr.visible })) }; }
}

/**
 * Đèn cho người đi bộ ở vạch qua đường trước quầy (0.33.1): xe xanh → vàng → đỏ; lúc xe đỏ thì người đi bộ được băng qua.
 * Toạ độ khớp vạch qua đường trong tools/art/world.py (x 1640–2070).
 */
export const CROSSING = { x0: 1640, x1: 2070, stopNear: 1596, stopFar: 2116, /** chỗ đặt cụm đèn: sau vạch, giữa bảng menu và cột điện */ pole: 2130, /** lối người đi bộ: đầu trên (mép vỉa hè) và đầu dưới (bên kia đường, ngoài khung) */ top: { x: 1850, y: 1796 }, bottom: { x: 1905, y: 2440 } };
export const CROSS_CYCLE = { green: 18, yellow: 3, walk: 9 };
const CROSS_TOTAL = CROSS_CYCLE.green + CROSS_CYCLE.yellow + CROSS_CYCLE.walk;

export class Crossing {
  enabled = true;
  t = 6;
  /** Giữ nguyên một trạng thái (cho test). */
  hold: Light | null = null;
  private g = new Graphics();
  private lines = new Graphics();
  private rs = 1;
  private last = "";

  constructor(layer: Container) {
    this.g.label = "signal:crossing";
    this.g.zIndex = 1818;
    this.lines.zIndex = 1;
    layer.addChild(this.lines, this.g);
  }

  /** Đèn cho xe. */
  get main(): Light { if (!this.enabled) return "green"; if (this.hold) return this.hold; return this.t < CROSS_CYCLE.green ? "green" : this.t < CROSS_CYCLE.green + CROSS_CYCLE.yellow ? "yellow" : "red"; }
  /** Người đi bộ được băng qua (xe đang đỏ). */
  get walk(): boolean { return this.enabled && this.main === "red"; }
  set(main: Light): void { this.t = main === "green" ? 0 : main === "yellow" ? CROSS_CYCLE.green : CROSS_CYCLE.green + CROSS_CYCLE.yellow; this.draw(); }
  setScale(rs: number): void { this.rs = rs; this.last = ""; this.draw(); }

  update(dt: number): boolean {
    if (!this.enabled) { if (this.last !== "off") { this.last = "off"; this.g.visible = this.lines.visible = false; return true; } return false; }
    if (!this.hold) this.t = (this.t + dt) % CROSS_TOTAL;
    return this.draw();
  }

  private draw(): boolean {
    const key = this.enabled ? this.main : "off";
    if (key === this.last) return false;
    this.last = key;
    const rs = this.rs, g = this.g.clear(), on = this.main;
    this.g.visible = this.lines.visible = this.enabled;
    // vạch dừng cho xe ở hai làn
    this.lines.clear().roundRect((CROSSING.stopNear + 14) * rs, 1846 * rs, 14 * rs, 214 * rs, 3 * rs).fill({ color: 0xf1f0ec, alpha: 0.9 }).roundRect((CROSSING.stopFar - 28) * rs, 2080 * rs, 14 * rs, 250 * rs, 3 * rs).fill({ color: 0xf1f0ec, alpha: 0.9 });
    // Bố trí (0.33.1): một cụm đèn duy nhất ở đầu bên phải vạch qua đường (phía không có quầy), không còn trụ đứng chắn trước quầy
    for (const x of [CROSSING.pole]) {
      const px = x * rs, py = 1818 * rs, u = rs * 0.9;
      g.ellipse(px, py, 26 * u, 7 * u).fill({ color: 0x000000, alpha: 0.18 });
      g.roundRect(px - 7 * u, py - 330 * u, 14 * u, 330 * u, 5 * u).fill(0x55504e).stroke({ color: 0x2e2b2b, width: 3 * u });
      g.roundRect(px - 30 * u, py - 470 * u, 60 * u, 150 * u, 14 * u).fill(0x2e2b2b).stroke({ color: 0x1c1a1a, width: 3 * u });
      (["red", "yellow", "green"] as Light[]).forEach((c, i) => {
        const cy = py + (-442 + i * 46) * u;
        if (c === on) g.circle(px, cy, 26 * u).fill({ color: COLORS[c], alpha: 0.3 });
        g.circle(px, cy, 17 * u).fill(c === on ? COLORS[c] : 0x4a4644);
      });
      // đèn người đi bộ: ô vuông xanh (được đi) / đỏ (chờ)
      g.roundRect(px - 22 * u, py - 300 * u, 44 * u, 44 * u, 8 * u).fill(0x2e2b2b);
      g.roundRect(px - 14 * u, py - 292 * u, 28 * u, 28 * u, 5 * u).fill(this.walk ? COLORS.green : COLORS.red);
    }
    return true;
  }

  get state() { return { main: this.main, walk: this.walk, t: this.t, visible: this.g.visible }; }
}
