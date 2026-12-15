/**
 * Phase 73 — Đi lại tự do của chủ quán: bản đồ va chạm (tường, quầy, bàn, cây, xe...) và tìm đường.
 * Toạ độ là lưới quán (gx, gy). Chủ quán coi như một điểm; các ô cấm đã nới thêm bán kính người.
 */
import { PROP_BOXES, STREET_BOXES } from "./StreetMap";
export type G = { gx: number; gy: number };
/** Hộp cấm: [gx0, gy0, gx1, gy1]. */
type Box = [number, number, number, number];

/** Ranh giới khu đi lại ngoài phố (Phase 75: sân + vườn + cả phố, vỉa hè, công viên tới bờ sông). */
export const LAND = { x0: 0.3, y0: -21.6, x1: 21.3, y1: 32.6 };
/** Phase 77: trong quán chỉ đi được trong phòng (kể cả bậc cửa), không ra phố. */
export const LAND_IN = { x0: 0.3, y0: 0.3, x1: 10.75, y1: 7.75 };
let outScene = false;
/** Phase 77: phố và quán là hai cảnh riêng: đổi bản đồ va chạm theo cảnh đang chơi. */
export function setRoamScene(out: boolean): void { outScene = out; }
let extra: Box[] = [];
/** Phase 81: vật cản lúc có lúc không ngoài phố (ki-ốt quán đối diện, xe trái cây). */
export function setRoamExtra(b: Box[]): void {
  if (b.length === extra.length && b.every((x, i) => x.every((v, j) => v === extra[i][j]))) return;
  extra = b; cache.delete(-1);
}
const R = 0.2;   // bán kính chủ quán

/** Trong quán: quầy, tủ mát, khu ngồi chơi bên phải (kệ sách, sân khấu, ghế mây, sofa, bàn thấp). Mép sàn là ranh giới LAND_IN; lối ra ở mép phải (gy 3..4) và mép trước (gx 3..5). */
const FIXED_IN: Box[] = [
  [1.0, 1.5, 2.05, 4.35],                           // quầy
  [0, 5.6, 1.4, 7.0],                               // tủ mát
  [7.0, 0, 7.9, 0.8],                               // kệ sách
  [8.0, 0.9, 9.9, 2.5],                             // sân khấu
  [7.2, 4.3, 7.9, 5.1], [7.3, 5.9, 8.0, 6.7],       // ghế mây
  [8.2, 5.2, 8.9, 5.9],                             // bàn thấp
  [8.5, 4.1, 10.0, 5.4],                            // sofa góc
];
/** Ngoài phố: cả khối quán (mặt tiền đặc, cửa ở gy 3..4 là điểm "Vào quán"), hàng rào tre. */
const FIXED_OUT: Box[] = [
  [0, 0, 7.0, 7.0],
  [8.4, 7.75, 11.6, 8.05],
];
/** Cây, đèn, xe, bàn ngoài trời: [tâm gx, tâm gy, nửa rộng gx, nửa rộng gy]. */
const PROPS: [number, number, number, number][] = [
  [1.6, 9.0, 0.55, 0.55], [9.6, 9.5, 0.5, 0.5], [4.3, 9.6, 0.4, 0.4], [7.0, 9.0, 0.4, 0.4], [0.6, 7.6, 0.4, 0.4],
  [11.45, 1.6, 0.25, 0.25], [11.45, 6.2, 0.25, 0.25], [11.6, 3.4, 0.6, 0.9], [10.5, 0.7, 0.5, 0.4], [10.9, 9.2, 0.5, 0.4],
  [8.5, 1.5, 0.8, 0.8], [10.1, 3.7, 0.8, 0.8], [8.7, 5.5, 0.8, 0.8],
];
/** Bàn i (chỉ khi quán đã có bàn đó): chỉ mặt bàn chặn; ghế nhựa nhỏ, chủ quán đi sát được. */
const TABLES: { x: number; y: number }[] = [{ x: 5.0, y: 3.3 }, { x: 3.0, y: 4.3 }, { x: 5.0, y: 5.3 }, { x: 3.4, y: 1.0 }, { x: 3.0, y: 6.0 }];

const boxes = (tables: number, out_: boolean): Box[] => {
  if (!out_) {
    const inn: Box[] = [...FIXED_IN];
    for (let i = 0; i < Math.min(tables, TABLES.length); i++) { const t = TABLES[i]; inn.push([t.x - 0.1, t.y - 0.1, t.x + 1.1, t.y + 1.1]); }
    return inn;
  }
  const out: Box[] = [...FIXED_OUT, ...STREET_BOXES, ...PROP_BOXES, ...extra];
  for (const [cx, cy, hx, hy] of PROPS) out.push([cx - hx, cy - hy, cx + hx, cy + hy]);
  return out;
};

const cache = new Map<number, Box[]>();
const bx = (tables: number): Box[] => { const k = outScene ? -1 : tables; let b = cache.get(k); if (!b) { b = boxes(tables, outScene); cache.set(k, b); } return b; };

/** Điểm (gx, gy) có bị chặn không (ngoài khu đất hoặc vào ô cấm đã nới bán kính). */
export function blocked(gx: number, gy: number, tables: number): boolean {
  const L = outScene ? LAND : LAND_IN;
  if (gx < L.x0 || gx > L.x1 || gy < L.y0 || gy > L.y1) return true;
  for (const [x0, y0, x1, y1] of bx(tables)) if (gx > x0 - R && gx < x1 + R && gy > y0 - R && gy < y1 + R) return true;
  return false;
}

/** Đi từ `p` theo vector (dx, dy) trên lưới; bị chặn thì trượt dọc theo trục còn lại. */
export function slide(p: G, dx: number, dy: number, tables: number): G {
  if (!blocked(p.gx + dx, p.gy + dy, tables)) return { gx: p.gx + dx, gy: p.gy + dy };
  if (!blocked(p.gx + dx, p.gy, tables)) return { gx: p.gx + dx, gy: p.gy };
  if (!blocked(p.gx, p.gy + dy, tables)) return { gx: p.gx, gy: p.gy + dy };
  return p;
}

/** Vector cần điều khiển trên màn hình (phải, xuống) → hướng đi trên lưới (độ dài = độ nghiêng của cần, tối đa 1). */
export function stickToGrid(sx: number, sy: number): G {
  const m = Math.min(1, Math.hypot(sx, sy));
  if (m < 1e-3) return { gx: 0, gy: 0 };
  const vx = sx + 2 * sy, vy = 2 * sy - sx, l = Math.hypot(vx, vy) || 1;   // ảnh chiếu 2:1: ngang 84 px / ô, dọc 42 px / ô
  return { gx: vx / l * m, gy: vy / l * m };
}

const STEP = 0.25, CW = Math.ceil((LAND.x1 + 0.5) / STEP), CH = Math.ceil((LAND.y1 - LAND.y0 + 1) / STEP), ROW0 = Math.floor(LAND.y0 / STEP);
const cell = (g: G): [number, number] => [Math.round(g.gx / STEP), Math.round(g.gy / STEP) - ROW0];
const pos = (c: number, r: number): G => ({ gx: c * STEP, gy: (r + ROW0) * STEP });

function clear(a: G, b: G, tables: number): boolean {
  const n = Math.max(2, Math.ceil(Math.hypot(b.gx - a.gx, b.gy - a.gy) / 0.08));
  for (let i = 1; i < n; i++) { const t = i / n; if (blocked(a.gx + (b.gx - a.gx) * t, a.gy + (b.gy - a.gy) * t, tables)) return false; }
  return true;
}

/** Ô trống gần `g` nhất (khi điểm đích nằm trong ô cấm). */
function nearestFree(g: G, tables: number): G {
  if (!blocked(g.gx, g.gy, tables)) return g;
  const [c0, r0] = cell(g);
  for (let rad = 1; rad < 12; rad++) {
    let best: G | null = null, bd = 1e9;
    for (let c = c0 - rad; c <= c0 + rad; c++) for (let r = r0 - rad; r <= r0 + rad; r++) {
      if (Math.max(Math.abs(c - c0), Math.abs(r - r0)) !== rad) continue;
      const p = pos(c, r);
      if (blocked(p.gx, p.gy, tables)) continue;
      const d = Math.hypot(p.gx - g.gx, p.gy - g.gy);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) return best;
  }
  return g;
}

/** Tìm đường (A* trên lưới 0,25, đi 8 hướng, rồi nắn thẳng) từ `from` tới `to`; trả các điểm dọc đường, điểm cuối là `to`. */
export function findPath(from: G, to: G, tables: number): G[] {
  if (clear(from, to, tables)) return [{ ...to }];
  const s = cell(nearestFree(from, tables)), e = cell(nearestFree(to, tables));
  const id = (c: number, r: number) => r * CW + c;
  const gScore = new Map<number, number>([[id(s[0], s[1]), 0]]), came = new Map<number, number>();
  const open: { c: number; r: number; f: number }[] = [{ c: s[0], r: s[1], f: 0 }];
  const closed = new Set<number>();
  const h = (c: number, r: number) => Math.hypot(c - e[0], r - e[1]);
  let found = false, bestK = id(s[0], s[1]), bestH = h(s[0], s[1]);
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
    const cur = open.splice(bi, 1)[0], ci = id(cur.c, cur.r);
    if (closed.has(ci)) continue;
    closed.add(ci);
    const hh = h(cur.c, cur.r);
    if (hh < bestH) { bestH = hh; bestK = ci; }
    if (cur.c === e[0] && cur.r === e[1]) { found = true; break; }
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      if (!dc && !dr) continue;
      const c = cur.c + dc, r = cur.r + dr;
      if (c < 0 || r < 0 || c >= CW || r >= CH) continue;
      const p = pos(c, r);
      if (blocked(p.gx, p.gy, tables)) continue;
      if (dc && dr && (blocked(cur.c * STEP + dc * STEP, (cur.r + ROW0) * STEP, tables) || blocked(cur.c * STEP, (cur.r + ROW0 + dr) * STEP, tables))) continue;   // không cắt góc
      const ni = id(c, r), ng = (gScore.get(ci) ?? 0) + (dc && dr ? 1.4142 : 1);
      if (ng < (gScore.get(ni) ?? 1e9)) { gScore.set(ni, ng); came.set(ni, ci); open.push({ c, r, f: ng + h(c, r) }); }
    }
  }
  const raw: G[] = [];
  for (let k: number | undefined = found ? id(e[0], e[1]) : bestK; k !== undefined; k = came.get(k)) raw.push(pos(k % CW, Math.floor(k / CW)));   // không tới được: đi tới chỗ gần đích nhất
  raw.reverse();
  if (found) raw.push({ ...to });
  // nắn thẳng: bỏ điểm giữa nếu nhìn thẳng được
  const out: G[] = [];
  let a = from, i = 0;
  while (i < raw.length) {
    let j = raw.length - 1;
    while (j > i && !clear(a, raw[j], tables)) j--;
    out.push(raw[j]); a = raw[j]; i = j + 1;
  }
  return out;
}
