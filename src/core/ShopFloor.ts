/**
 * Phase 65 — Trong quán.
 * Sau khai trương mặt bằng, chủ quán bấm "Vào quán" để bán trong nhà: khách vào cửa, đi tới bàn, ngồi xuống gọi món,
 * chờ được mang ra (kiên nhẫn giảm dần), uống xong thì đứng dậy ra về. Bàn có người vừa về thì bẩn, phải dọn mới có khách ngồi.
 * Lớp này chỉ giữ luật chơi (không vẽ); World/Interior vẽ theo `guests`, Boot lo tiền bạc và pha chế.
 */
export type FloorState = "enter" | "order" | "eat" | "leave";
export interface FloorGuest {
  uid: number;
  look: string;
  type: string;
  seat: number;
  recipe: string;
  state: FloorState;
  /** Giây đã ở trạng thái hiện tại. */
  t: number;
  patience: number;
  max: number;
  /** Đã nhận ly (chất lượng), hoặc bỏ về (0). */
  got?: number;
  /** Phase 66: đã gọi thêm một lần (bánh hoặc thêm ly) — mỗi khách chỉ gọi thêm một lần. */
  again?: boolean;
  /** Phase 67: khách trong nhóm tiệc sinh nhật đặt trước. */
  party?: boolean;
  /** Phase 70: khách đặc biệt (id) — chờ lâu hơn, ngồi lâu hơn, kể chuyện khi được mang món. */
  special?: string;
  /** Quán nhìn ngang: ô đứng gọi món ở quầy (0..2) cho tới khi nhận ly; sau đó đi ngồi. */
  slot?: number;
  /** Vừa nhận ly ở quầy: ô quầy cũ, để vẽ lúc đi về bàn. */
  fromSlot?: number;
}

export const FLOOR = {
  /** Số bàn có sẵn trong quán (mỗi bàn 2 ghế); Phase 66 mua thêm tới 5 bàn. */
  tables: 3,
  /** Giây đi từ cửa tới ghế / từ ghế ra cửa. */
  walk: 2.4,
  /** Quán nhìn ngang: giây đi từ cửa tới quầy. */
  walkCounter: 4.2,
  /** Số khách tối đa đứng ở quầy. */
  slots: 3,
  /** Giây ngồi uống sau khi nhận ly. */
  eat: [14, 24] as [number, number],
  /** Kiên nhẫn chờ món (giây), nhân với hệ số kiên nhẫn của quán. */
  patience: 48,
  /** Trong nhà: khách gọi món đông hơn ngoài xe một chút. */
  rateMul: 1.15,
  /** Phase 70: khách đặc biệt chờ lâu gấp đôi, ngồi lâu gấp 1,8 (còn kể chuyện). */
  specialMul: 2,
  specialEat: 1.8,
};

export class ShopFloor {
  guests: FloorGuest[] = [];
  /** Ghế bẩn (chỉ số ghế) — dọn rồi mới có khách ngồi. */
  readonly dirty = new Set<number>();
  private uid = 0;
  private timer = 2;
  /** Khách mỗi phút thật (Boot cung cấp). */
  rate: () => number = () => 0;
  /** Chọn món cho khách mới (Boot cung cấp). */
  pick: () => { recipe: string; look: string; type: string; party?: boolean; special?: string } | null = () => null;
  patienceMul: () => number = () => 1;
  /** Phase 66: số bàn hiện có (Boot cung cấp từ Cafe). */
  tables: () => number = () => FLOOR.tables;
  /** Phase 66: khả năng gọi thêm sau khi uống xong, và món gọi thêm (null = không gọi). */
  againChance: () => number = () => 0;
  pickAgain: (g: FloorGuest) => string | null = () => null;
  /** Khách bỏ về vì chờ lâu. */
  onLost: (g: FloorGuest) => void = () => {};
  rng: () => number = Math.random;
  /** Khách ra quầy gọi món và nhận ly rồi mới đi ngồi (quán nhìn ngang). */
  counterMode = false;

  get seats(): number { return this.tables() * 2; }
  get waiting(): FloorGuest[] { return this.guests.filter((g) => g.state === "order"); }
  private freeSeat(): number {
    const taken = new Set(this.guests.map((g) => g.seat));
    for (let i = 0; i < this.seats; i++) if (!taken.has(i) && !this.dirty.has(i)) return i;
    return -1;
  }

  /** Thêm một khách (test gọi thẳng được). Trả về khách, hoặc null nếu hết chỗ. */
  spawn(p = this.pick()): FloorGuest | null {
    const seat = this.freeSeat();
    if (seat < 0 || !p) return null;
    let slot: number | undefined;
    if (this.counterMode) {
      const used = new Set(this.guests.filter((x) => x.slot !== undefined).map((x) => x.slot));
      for (let i = 0; i < FLOOR.slots; i++) if (!used.has(i)) { slot = i; break; }
      if (slot === undefined) return null;
    }
    const max = FLOOR.patience * this.patienceMul() * (p.special ? FLOOR.specialMul : 1);
    const g: FloorGuest = { uid: ++this.uid, look: p.look, type: p.type, seat, recipe: p.recipe, state: "enter", t: 0, patience: max, max, ...(slot !== undefined ? { slot } : {}), ...(p.party ? { party: true } : {}), ...(p.special ? { special: p.special } : {}) };
    this.guests.push(g);
    return g;
  }

  /** paused = đang mở bảng / hội thoại: khách không mất kiên nhẫn, không có khách mới. */
  update(dt: number, paused: boolean): void {
    if (!paused) {
      const r = this.rate();
      if (r > 0) {
        this.timer -= dt;
        if (this.timer <= 0) { this.spawn(); this.timer = (60 / r) * (0.6 + this.rng() * 0.8); }
      }
    }
    for (let i = this.guests.length - 1; i >= 0; i--) {
      const g = this.guests[i];
      g.t += dt;
      if (g.state === "enter" && g.t >= (g.slot !== undefined ? FLOOR.walkCounter : FLOOR.walk)) { g.state = "order"; g.t = 0; }
      else if (g.state === "order" && !paused) {
        g.patience -= dt;
        if (g.patience <= 0) { g.got = 0; this.onLost(g); this.leave(g); }
      } else if (g.state === "eat" && g.t >= (FLOOR.eat[0] + (g.uid % 5) * ((FLOOR.eat[1] - FLOOR.eat[0]) / 4)) * (g.special ? FLOOR.specialEat : 1)) {
        // Phase 66: ngồi lâu gọi thêm (một lần): bánh ở tủ bánh hoặc thêm ly
        const more = !g.again && !g.special && !paused && this.rng() < this.againChance() ? this.pickAgain(g) : null;
        if (more) { g.again = true; g.recipe = more; g.state = "order"; g.t = 0; g.patience = g.max; }
        else this.leave(g);
      }
      else if (g.state === "leave" && g.t >= FLOOR.walk) this.guests.splice(i, 1);
    }
  }

  private leave(g: FloorGuest): void {
    if (g.got) this.dirty.add(g.seat);   // có uống thì để lại ly trên bàn
    g.state = "leave"; g.t = 0;
  }

  /** Mang ly ra cho khách: trả về khách (đang chờ đúng món), hoặc null. */
  serve(uid: number, quality: number): FloorGuest | null {
    const g = this.guests.find((x) => x.uid === uid && x.state === "order");
    if (!g) return null;
    g.got = quality; g.state = "eat"; g.t = 0;
    g.fromSlot = g.slot; g.slot = undefined;
    return g;
  }

  /** Số ghế còn trống (không có khách, không bẩn). */
  get free(): number { const taken = new Set(this.guests.map((g) => g.seat)); let n = 0; for (let i = 0; i < this.seats; i++) if (!taken.has(i) && !this.dirty.has(i)) n++; return n; }

  clean(seat: number): boolean { return this.dirty.delete(seat); }

  /** Ra phố / hết ngày: mọi khách về, bàn dọn sạch. */
  clear(): void { this.guests = []; this.dirty.clear(); this.timer = 2; }
}
