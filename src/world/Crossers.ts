import type { Container } from "pixi.js";
import { Character, type CharInfo, type CharTextures, type Rig } from "./Character";
import { CROSSING } from "./Signals";

/**
 * Người đi bộ băng qua đường ở vạch trước quầy (0.33.1): đứng chờ ở mép vỉa hè lúc xe đang chạy,
 * đèn cho người đi bộ xanh mới bước xuống; người từ bên kia đường cũng chỉ sang khi đèn xanh.
 */
const LOOKS = ["kh_vp1", "kh_vp2", "kh_hs1", "kh_hs2", "kh_dl1", "kh_dl2", "kh_dl3"];
type Mode = "wait" | "down" | "up" | "away";
interface Walker { c: Character; mode: Mode; dir: 1 | -1; left: number }
const SPEED = 118;

export class Crossers {
  enabled = true;
  /** Tự có người tới băng qua (bài kiểm tra tắt đi để tự điều khiển). */
  auto = true;
  rng: () => number = Math.random;
  readonly list: Walker[] = [];
  private tex: Map<string, CharTextures> | null = null;
  private byId: Map<string, CharInfo>;
  private timer = 5;
  /** Số người đã băng qua xong (cho test). */
  crossed = 0;

  constructor(chars: CharInfo[], private rig: Rig, private layer: Container) { this.byId = new Map(chars.map((c) => [c.id, c])); }
  setTextures(tex: Map<string, CharTextures>): void { this.tex = tex; for (const w of this.list) w.c.setTextures(tex.get(w.c.info.id)!); }

  /** Thêm một người: fromTop = đứng chờ ở mép vỉa hè; ngược lại = từ bên kia đường đi sang. */
  spawn(fromTop: boolean): Walker | null {
    if (!this.enabled || !this.tex || this.list.length >= 5) return null;
    const look = LOOKS[Math.floor(this.rng() * LOOKS.length) % LOOKS.length], info = this.byId.get(look), t = this.tex.get(look);
    if (!info || !t) return null;
    const c = new Character(info, this.rig);
    c.tappable = false;
    c.setTextures(t);
    const off = (this.list.length % 3) * 38 - 38;
    if (fromTop) { c.wx = CROSSING.top.x + off; c.wy = CROSSING.top.y; c.dir = 1; c.play("idle"); }
    else { c.wx = CROSSING.bottom.x + off; c.wy = CROSSING.bottom.y; c.dir = -1; c.play("walk"); }
    this.layer.addChild(c);
    const w: Walker = { c, mode: fromTop ? "wait" : "up", dir: this.rng() < 0.5 ? 1 : -1, left: 620 };
    this.list.push(w);
    return w;
  }

  private remove(i: number): void { const w = this.list[i]; this.layer.removeChild(w.c); w.c.destroy({ children: true }); this.list.splice(i, 1); }
  clear(): void { for (let i = this.list.length - 1; i >= 0; i--) this.remove(i); }

  /** walk = đèn cho người đi bộ đang xanh; busy = giờ có người qua lại (ban ngày). */
  update(dt: number, walk: boolean, busy: boolean): void {
    if (!this.enabled) { if (this.list.length) this.clear(); return; }
    if (this.auto && busy) {
      this.timer -= dt;
      if (this.timer <= 0) { this.timer = 7 + this.rng() * 12; if (this.rng() < 0.55) this.spawn(true); else if (walk) this.spawn(false); }
    }
    const kx = (CROSSING.bottom.x - CROSSING.top.x) / (CROSSING.bottom.y - CROSSING.top.y);
    for (let i = this.list.length - 1; i >= 0; i--) {
      const w = this.list[i], c = w.c;
      if (w.mode === "wait") { if (walk) { w.mode = "down"; c.play("walk"); } else c.play("idle"); }
      else if (w.mode === "down") {
        c.wy += SPEED * dt; c.wx += SPEED * kx * dt; c.dir = 1;
        if (c.wy >= CROSSING.bottom.y) { this.crossed++; this.remove(i); continue; }
      } else if (w.mode === "up") {
        c.wy -= SPEED * dt; c.wx -= SPEED * kx * dt;
        if (c.wy <= CROSSING.top.y - 30) { w.mode = "away"; c.dir = w.dir; this.crossed++; }
      } else {
        c.play("walk");
        c.wx += w.dir * SPEED * dt; w.left -= SPEED * dt;
        if (w.left <= 0) { this.remove(i); continue; }
        if (w.left < 150) c.alpha = Math.max(0, w.left / 150);
      }
      c.update(dt);
    }
  }

  snapshot() { return this.list.map((w) => ({ id: w.c.info.id, mode: w.mode, x: w.c.wx, y: w.c.wy, anim: w.c.anim })); }
}
