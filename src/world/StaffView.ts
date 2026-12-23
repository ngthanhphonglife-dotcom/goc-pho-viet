import type { Container } from "pixi.js";
import { Character, type Anim, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { Pt } from "./Nav";

/** Phase 41: người phụ quán đứng cạnh xe cà phê trong ca — pha (động tác pha), giao ly (đưa ly), rảnh thì đứng chờ. */
export interface StaffShown { look: string; anim: Anim }
/** Chỗ đứng so với chỗ người bán: cả hai đứng trong xe, bên phải người bán (0.101.62: không còn đứng ra ngoài xe bên trái); người thứ hai lùi sau một chút. */
export const STAFF_SLOTS: { dx: number; dy: number; dir: 1 | -1 }[] = [{ dx: 92, dy: 6, dir: -1 }, { dx: 150, dy: -6, dir: -1 }];

/** Người đứng trong xe: thu nhỏ và hạ xuống để đầu nằm dưới mái vải. */
export const STALL_K = 0.8, STALL_DY = 8;

export class StaffView {
  private chars = new Map<string, Character>();
  private tex: Map<string, CharTextures> | null = null;
  private byId: Map<string, CharInfo>;
  constructor(infos: CharInfo[], private rig: Rig, private layer: Container, private slots = STAFF_SLOTS, private k = STALL_K, private dy = STALL_DY) { this.byId = new Map(infos.map((c) => [c.id, c])); }

  setTextures(tex: Map<string, CharTextures>): void {
    this.tex = tex;
    for (const [id, c] of this.chars) { const t = tex.get(id); if (t) c.setTextures(t); }
  }

  /** Vẽ những người phụ đang đứng quầy cạnh chỗ người bán `home`. */
  update(list: StaffShown[], home: Pt, dt: number): void {
    const want = new Set(list.map((l) => l.look));
    for (const [id, c] of this.chars) if (!want.has(id)) c.visible = false;
    list.slice(0, this.slots.length).forEach((l, i) => {
      let c = this.chars.get(l.look);
      if (!c) {
        const info = this.byId.get(l.look);
        if (!info) return;
        c = new Character(info, this.rig);
        c.label = "staff";
        c.tappable = false;
        this.layer.addChild(c);
        const t = this.tex?.get(l.look);
        if (t) c.setTextures(t);
        this.chars.set(l.look, c);
      }
      const s = this.slots[i];
      c.visible = true;
      c.wx = home.x + s.dx; c.wy = home.y + s.dy; c.dir = s.dir;
      c.kVis = this.k; c.dyVis = this.dy;
      if (c.anim !== l.anim) c.play(l.anim);
      c.update(dt);
    });
  }
  /** Test: những người phụ đang hiện trên phố. */
  get shown(): { look: string; x: number; y: number; anim: Anim }[] { return [...this.chars.entries()].filter(([, c]) => c.visible).map(([look, c]) => ({ look, x: c.wx, y: c.wy, anim: c.anim })); }
}
