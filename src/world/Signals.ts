import { Container, Graphics } from "pixi.js";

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
  /** Số lần phố chính chuyển sang đỏ (cho test và để chọn xe vượt đèn). */
  reds = 0;
  onRed: () => void = () => {};
  private poles: { g: Graphics; side: boolean; x: number; y: number }[] = [];
  private rs = 1;
  private last = "";

  constructor(layer: Container) {
    for (const [x, y, side] of [[JUNCTION.x0 - 46, 1818, false], [JUNCTION.x1 + 44, 1818, false], [JUNCTION.x0 + 8, 1330, true]] as [number, number, boolean][]) {
      const g = new Graphics();
      g.label = side ? "signal:side" : "signal:main";
      g.zIndex = y;
      layer.addChild(g);
      this.poles.push({ g, side, x, y });
    }
  }

  get main(): Light { if (!this.enabled) return "green"; return this.t < CYCLE.green ? "green" : this.t < CYCLE.green + CYCLE.yellow ? "yellow" : "red"; }
  get side(): Light {
    if (!this.enabled) return "red";
    const s = this.t - CYCLE.green - CYCLE.yellow;
    return s < 0 ? "red" : s < CYCLE.sideGreen ? "green" : "yellow";
  }
  /** Đặt thẳng trạng thái phố chính (cho test). */
  set(main: Light): void { this.t = main === "green" ? 0 : main === "yellow" ? CYCLE.green : CYCLE.green + CYCLE.yellow; this.draw(); }

  setScale(rs: number): void { this.rs = rs; this.last = ""; this.draw(); }

  update(dt: number): boolean {
    if (!this.enabled) { if (this.last !== "off") { this.last = "off"; for (const p of this.poles) p.g.visible = false; return true; } return false; }
    const before = this.main;
    this.t = (this.t + dt) % TOTAL;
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

  get state() { return { main: this.main, side: this.side, t: this.t, reds: this.reds, poles: this.poles.map((p) => ({ x: p.x, y: p.y, visible: p.g.visible })) }; }
}
