/**
 * 0.101.103: vẽ ly đang pha trên canvas, theo đúng dáng ly vẽ tay (tool_cups.png, khung 256×256).
 * Nước, sữa, đá nằm gọn trong lòng ly: mép theo thành ly, đáy cong, mặt nước là hình bầu dục; lớp nào vào trước nằm dưới, chỗ giáp nhau loang nhẹ.
 * Tranh ly phủ lại lên trên bằng phép nhân (multiply) nên nếp ly, viền, bóng kính hiện trên nước như tranh thành phẩm.
 */
export interface CupView {
  /** Các lớp từ dưới lên: màu, lượng (phần ly). Đã khuấy / lắc thì chỉ một lớp. */ layers: { color: string; v: number; kind?: string }[];
  ice: number; crushed: number; sealed: boolean;
  /** Thứ thấy được miếng: lát tắc, miếng đào, đậu đỏ, đậu xanh. */ bits: { kind: string; n: number }[];
}
/** Khung vẽ: 256 rộng, thêm TOP phía trên cho ống hút và đá nhô lên. */
export const CUP_W = 256, CUP_TOP = 52, CUP_H = 256 + CUP_TOP;
/** Tranh thành phẩm (drink_*.png) phóng và đặt sao cho thân ly trùng ly đang pha. */
export const DONE_ART = { x: -31, y: -50, size: 320 };
const LEFT: [number, number][] = [[62, 53], [82, 57], [90, 61], [100, 62], [140, 66], [180, 70.5], [206, 73.5], [214, 77], [224, 78]];
const Y0 = 238, Y1 = 78;   // đáy và mức đầy nhất

const leftAt = (y: number) => {
  for (let i = 1; i < LEFT.length; i++) if (y <= LEFT[i][0]) { const [a, xa] = LEFT[i - 1], [b, xb] = LEFT[i]; return xa + ((xb - xa) * Math.max(0, y - a)) / (b - a); }
  return LEFT[LEFT.length - 1][1];
};
/** Lớp nét + bóng kính của ly, đã bỏ màu xanh của nhựa: phủ lên nước mà không làm nước xỉn màu. Tính một lần từ tranh ly. */
let glassFor: HTMLImageElement | null = null, glassCv: HTMLCanvasElement | null = null;
function glass(art: HTMLImageElement): HTMLCanvasElement {
  if (glassFor === art && glassCv) return glassCv;
  const cv = document.createElement("canvas"); cv.width = cv.height = 1024;
  const c = cv.getContext("2d")!; c.drawImage(art, 0, 0, 1024, 1024);
  const im = c.getImageData(0, 0, 1024, 1024), p = im.data;
  for (let i = 0; i < p.length; i += 4) {
    const L = p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11, a = p[i + 3] / 255;
    if (L < 196) { p[i] = 62; p[i + 1] = 34; p[i + 2] = 22; p[i + 3] = 255 * a * Math.min(0.85, ((196 - L) / 120) * 0.85); }
    else { p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = 255 * a * Math.max(0, Math.min(0.3, ((L - 226) / 29) * 0.3)); }
  }
  c.putImageData(im, 0, 0); glassFor = art; glassCv = cv;
  return cv;
}
/** Mức nước (0–1 của ly) sau khi tính cả đá chiếm chỗ. */
export function cupLevel(sum: number, ice: number, crushed: number): number {
  if (sum <= 0) return 0;
  return Math.min(1, Math.min(1, sum) * 0.92 + Math.min(8, ice) * 0.062 + Math.min(3, crushed) * 0.12);
}
/** Mặt nước nằm ở hàng nào của khung 256 (để dòng rót chạm đúng mặt nước). */
export const cupSurfaceY = (level: number) => Y0 - 8 - level * (Y0 - 8 - Y1);

const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const css = (c: number[], a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(",")},${a})`;
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
/** Số giả ngẫu nhiên cố định theo chỉ số: vẽ lại mỗi khung hình mà không nhảy. */
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

function body(c: CanvasRenderingContext2D, ys: number): void {
  const xl = leftAt(ys), rx = 128 - xl, ry = rx * 0.2;
  c.beginPath();
  c.moveTo(xl, ys);
  for (const [y, x] of LEFT) if (y > ys) c.lineTo(x, y);
  const bx = LEFT[LEFT.length - 1][1];
  c.bezierCurveTo(bx + 8, 241, 256 - bx - 8, 241, 256 - bx, 224);
  for (let i = LEFT.length - 1; i >= 0; i--) if (LEFT[i][0] > ys) c.lineTo(256 - LEFT[i][1], LEFT[i][0]);
  c.lineTo(256 - xl, ys);
  c.ellipse(128, ys, rx, ry, 0, 0, Math.PI, true);
  c.closePath();
}

/** Một viên đá: khối vuông bo góc nhìn chếch, ba mặt sáng tối, viền mảnh. */
export function cube(c: CanvasRenderingContext2D, x: number, y: number, s: number, rot: number, tint: number[], a: number): void {
  c.save();
  c.translate(x, y); c.rotate(rot); c.globalAlpha *= a;
  const w = s, h = s * 0.52, d = s * 0.78, white = [250, 253, 255], cold = [206, 228, 240];
  const face = (p: number[][], f: string) => { c.beginPath(); p.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); c.fillStyle = f; c.fill(); };
  c.lineJoin = "round";
  face([[-w, 0], [0, h], [0, h + d], [-w, d]], css(mix(white, tint, 0.34), 0.92));
  face([[w, 0], [0, h], [0, h + d], [w, d]], css(mix(cold, tint, 0.5), 0.92));
  face([[0, -h], [w, 0], [0, h], [-w, 0]], css(mix(white, tint, 0.1), 0.95));
  face([[-w * 0.5, -h * 0.05], [0, -h * 0.6], [w * 0.18, -h * 0.42], [-w * 0.3, h * 0.16]], "rgba(255,255,255,0.9)");
  c.beginPath(); c.moveTo(0, -h); c.lineTo(w, 0); c.lineTo(w, d); c.lineTo(0, h + d); c.lineTo(-w, d); c.lineTo(-w, 0); c.closePath();
  c.moveTo(-w, 0); c.lineTo(0, h); c.lineTo(w, 0); c.moveTo(0, h); c.lineTo(0, h + d);
  c.strokeStyle = css(mix([122, 92, 74], mix(tint, [60, 30, 16], 0.4), 0.55), 0.8); c.lineWidth = 1.3; c.stroke();
  c.restore();
}

function slice(c: CanvasRenderingContext2D, kind: string, x: number, y: number, r: number, rot: number): void {
  c.save(); c.translate(x, y); c.rotate(rot);
  if (kind === "peach") {
    c.beginPath(); c.arc(0, 0, r * 1.25, Math.PI * 0.05, Math.PI * 0.95); c.quadraticCurveTo(0, r * 0.1, r * 1.23, r * 0.2); c.closePath();
    const g = c.createLinearGradient(0, 0, 0, r * 1.3); g.addColorStop(0, "#d9482f"); g.addColorStop(0.3, "#f59a4a"); g.addColorStop(1, "#ffc36b");
    c.fillStyle = g; c.fill(); c.strokeStyle = "#a8432a"; c.lineWidth = 1.6; c.stroke();
  } else {
    c.beginPath(); c.ellipse(0, 0, r, r * 0.92, 0, 0, Math.PI * 2); c.fillStyle = "#5f9a34"; c.fill(); c.strokeStyle = "#3d6b22"; c.lineWidth = 1.4; c.stroke();
    c.beginPath(); c.ellipse(0, 0, r * 0.8, r * 0.73, 0, 0, Math.PI * 2); c.fillStyle = "#f3efb6"; c.fill();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a + 0.1) * r * 0.14, Math.sin(a + 0.1) * r * 0.13); c.lineTo(Math.cos(a + 0.1) * r * 0.7, Math.sin(a + 0.1) * r * 0.64); c.lineTo(Math.cos(a + 0.68) * r * 0.7, Math.sin(a + 0.68) * r * 0.64); c.closePath(); c.fillStyle = "#f2b63c"; c.fill(); }
  }
  c.restore();
}

/** Vẽ cả ly. `art` = tranh ly rỗng. */
export function paintCup(cv: HTMLCanvasElement, art: HTMLImageElement | null, s: CupView): void {
  const k = cv.width / CUP_W, c = cv.getContext("2d")!;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  c.setTransform(k, 0, 0, k, 0, CUP_TOP * k);
  const ready = !!art && art.complete && art.naturalWidth > 0;
  if (ready) { c.globalAlpha = 0.86; c.drawImage(art!, 0, 0, 256, 256); c.globalAlpha = 1; }
  const layers = s.layers.filter((l) => l.v > 0.002), sum = layers.reduce((a, l) => a + l.v, 0);
  const lv = cupLevel(sum, s.ice, s.crushed), ys = cupSurfaceY(lv);
  const topC = layers.length ? rgb(layers[layers.length - 1].color) : [214, 232, 242];
  if (sum > 0) {
    // ---- thân nước: các lớp chồng nhau, chỗ giáp loang vào nhau
    c.save(); body(c, ys); c.clip();
    const g = c.createLinearGradient(0, Y0 + 2, 0, ys - 14), H = Y0 + 2 - (ys - 14);
    let y = 0;
    const edges: { at: number; up: number[]; down: number[] }[] = [];
    layers.forEach((l, i) => {
      const col = rgb(l.color), part = l.v / sum, soft = Math.min(0.05, part * 0.3);
      g.addColorStop(Math.min(1, y + (i ? soft : 0)), css(mix(col, [40, 12, 0], 0.06)));
      g.addColorStop(Math.min(1, Math.max(y, y + part - (i < layers.length - 1 ? soft : 0))), css(mix(col, [255, 255, 255], 0.05)));
      y += part;
      if (i < layers.length - 1) edges.push({ at: Y0 + 2 - y * H, up: rgb(layers[i + 1].color), down: col });
    });
    c.fillStyle = g; c.fillRect(30, ys - 40, 200, 260);
    for (const [ei, e] of edges.entries()) for (let i = 0; i < 16; i++) {           // vệt loang mềm: lớp trên chảy xuống, lớp dưới cuộn lên
      const up = i % 2 === 0, x = 70 + (i / 15) * 116 + (rnd(i + ei * 20) - 0.5) * 16, len = 9 + rnd(i * 3 + ei) * 17, w = 8 + rnd(i + 40) * 10, yy = e.at + (up ? len * 0.45 : -len * 0.4), far = Math.abs(e.up[0] + e.up[1] - e.down[0] - e.down[1]) > 180, col = far ? mix(up ? e.up : e.down, [184, 118, 66], 0.5) : up ? e.up : e.down;   // cà phê gặp sữa thì chỗ loang ra màu nâu sữa
      c.save(); c.translate(x, yy); c.rotate((rnd(i + 9) - 0.5) * 0.9); c.scale(w, len);
      const rg = c.createRadialGradient(0, 0, 0, 0, 0, 1); rg.addColorStop(0, css(col, 0.55)); rg.addColorStop(0.55, css(col, 0.3)); rg.addColorStop(1, css(col, 0));
      c.fillStyle = rg; c.fillRect(-1, -1, 2, 2); c.restore();
    }
    // hạt lợn cợn: đậu đỏ, đậu xanh
    for (const b of s.bits) if (b.kind === "redbean" || b.kind === "topping" || b.kind === "xoi") {
      const col = b.kind === "redbean" ? [122, 36, 32] : b.kind === "topping" ? [240, 190, 70] : [255, 250, 236], n = Math.min(60, b.n * 16);
      let base = 0; for (const l of layers) { if (l.kind === b.kind) break; base += l.v; }
      const own = layers.find((l) => l.kind === b.kind)?.v ?? 0.1, yb = Y0 - (base / sum) * (Y0 - ys), yt = Y0 - ((base + own) / sum) * (Y0 - ys);
      for (let i = 0; i < n; i++) {
        c.beginPath(); c.ellipse(74 + rnd(i) * 108, yb - 4 - rnd(i + 77) * Math.max(4, yb - yt - 6), b.kind === "redbean" ? 7 : 5, b.kind === "redbean" ? 4.6 : 3.6, rnd(i + 5) * 3, 0, Math.PI * 2);
        c.fillStyle = css(mix(col, [0, 0, 0], rnd(i + 31) * 0.18)); c.fill(); c.strokeStyle = css(mix(col, [40, 14, 10], 0.55), 0.7); c.lineWidth = 1; c.stroke();
      }
    }
    // đá chìm: mờ theo màu nước
    const deepC = rgb(layers[layers.length > 1 ? layers.length - 2 : 0].color);
    const deep = Math.max(0, Math.min(8, s.ice) - 4) + (s.ice ? Math.min(3, Math.round(lv * 4)) : 0);
    for (let i = 0; i < deep; i++) { const x = [98, 152, 122, 164, 88, 136, 110][i % 7], yy = ys + 26 + [4, 14, 40, 46, 52, 70, 84][i % 7]; if (yy < Y0 - 30) cube(c, x, yy, 17, (rnd(i + 3) - 0.5) * 0.8, deepC, 0.62); }
    for (const b of s.bits) if (b.kind === "kumquat" || b.kind === "peach") for (let i = 0; i < Math.min(4, b.n); i++) {
      const yy = Math.min(Y0 - 24, ys + 24 + [6, 30, 66, 84][i]); slice(c, b.kind, [94, 158, 112, 142][i], yy, 21, (rnd(i + 60) - 0.5) * 1.2);
    }
    // sáng tối hai bên thành ly cho nước có khối
    const side = c.createLinearGradient(50, 0, 206, 0);
    side.addColorStop(0, "rgba(40,20,10,0.24)"); side.addColorStop(0.16, "rgba(40,20,10,0)"); side.addColorStop(0.8, "rgba(40,20,10,0)"); side.addColorStop(1, "rgba(40,20,10,0.28)");
    c.fillStyle = side; c.fillRect(40, ys - 30, 180, 260);
    c.restore();
    // ---- mặt nước hình bầu dục
    const rx = 128 - leftAt(ys) - 0.6, ry = rx * 0.2;
    c.beginPath(); c.ellipse(128, ys, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = css(mix(topC, [255, 255, 255], 0.2)); c.fill();
    c.save(); c.clip();
    c.beginPath(); c.ellipse(116, ys - ry * 0.25, rx * 0.62, ry * 0.42, -0.06, 0, Math.PI * 2); c.fillStyle = css(mix(topC, [255, 255, 255], 0.36), 0.75); c.fill();
    c.restore();
    c.beginPath(); c.ellipse(128, ys, rx, ry, 0, 0, Math.PI * 2); c.strokeStyle = css(mix(topC, [50, 26, 14], 0.42), 0.8); c.lineWidth = 1.6; c.stroke();
  }
  // ---- đá nổi trên mặt (chưa có nước thì nằm dưới đáy)
  const top = Math.min(4, s.ice), dry = sum <= 0;
  if (top || s.crushed) {
    c.save();
    c.beginPath(); c.moveTo(51, 40); c.ellipse(128, 40, 77, 21, 0, Math.PI, 0); for (const [yy, x] of LEFT) c.lineTo(256 - x, yy); c.bezierCurveTo(170, 243, 86, 243, 78, 224); for (let i = LEFT.length - 1; i >= 0; i--) c.lineTo(LEFT[i][1], LEFT[i][0]); c.closePath(); c.clip();
    const ry0 = dry ? 206 : ys;
    if (s.crushed) {                                                                                 // đá bào: đụn nhỏ lấm tấm
      const rx = 128 - leftAt(Math.min(200, ry0)) - 5, hh = 22 + Math.min(3, s.crushed) * 9;
      for (let i = 0; i < 170; i++) { const a = rnd(i) * 2 - 1, u = Math.sqrt(1 - a * a), yy = ry0 + 5 - rnd(i + 200) * hh * u; c.beginPath(); c.ellipse(128 + a * rx * 0.94, yy, 5 + rnd(i + 50) * 4, 3.6 + rnd(i + 90) * 2.6, rnd(i + 8) * 3, 0, Math.PI * 2); c.fillStyle = css(mix([250, 253, 255], topC, dry ? 0 : 0.06 + rnd(i + 11) * 0.12)); c.fill(); if (i % 3 === 0) { c.strokeStyle = "rgba(150,176,192,0.4)"; c.lineWidth = 0.9; c.stroke(); } }
    }
    const spots: [number, number, number][] = [[140, -10, 0.12], [90, -5, -0.2], [168, -1, 0.24], [118, 6, -0.08]];
    for (let i = 0; i < top; i++) { const [x, dy, r] = spots[i]; cube(c, dry ? [100, 150, 126, 128][i] : x, ry0 + dy - (dry && i === 3 ? 20 : 0) - 6, 20, r, topC, 0.98); }
    if (!dry) {                                                                                      // nước liếm lên chân đá
      const rx = 128 - leftAt(ys) - 0.6, ry = rx * 0.2;
      c.beginPath(); c.ellipse(128, ys, rx, ry, 0, 0, Math.PI); c.ellipse(128, ys + ry * 0.42, rx, ry * 0.62, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = css(mix(topC, [255, 255, 255], 0.12), 0.8); c.fill();
      c.save(); body(c, ys + ry * 0.7); c.clip(); const fd = c.createLinearGradient(0, ys, 0, ys + 46); fd.addColorStop(0, css(topC, 0.5)); fd.addColorStop(1, css(topC, 0)); c.fillStyle = fd; c.fillRect(40, ys, 180, 46); c.restore();
    }
    c.restore();
  }
  // ---- tranh ly phủ lại: nếp ly, viền, bóng kính
  if (ready && (sum > 0 || s.ice || s.crushed)) {
    c.save(); c.beginPath(); c.rect(0, 62, 256, 194); c.clip(); c.drawImage(glass(art!), 0, 0, 256, 256); c.restore();
    c.save(); c.beginPath(); c.moveTo(0, 0); c.rect(0, 0, 256, 80); c.ellipse(128, 40, 77.5, 21.4, 0, 0, Math.PI * 2, true); c.clip("evenodd"); c.beginPath(); c.ellipse(128, 40.5, 90, 31, 0, 0, Math.PI * 2); c.clip(); c.drawImage(art!, 0, 0, 256, 256); c.restore();   // vành miệng ly luôn trước mặt
    const sh = c.createLinearGradient(0, ys, 0, Y0); sh.addColorStop(0, "rgba(255,255,255,0.34)"); sh.addColorStop(1, "rgba(255,255,255,0.08)");
    c.save(); body(c, Math.max(96, ys + 6)); c.clip(); c.fillStyle = sh; c.beginPath(); c.moveTo(76, 90); c.lineTo(94, 90); c.lineTo(97, 226); c.lineTo(86, 224); c.closePath(); c.fill(); c.globalAlpha = 0.5; c.beginPath(); c.moveTo(176, 90); c.lineTo(181, 90); c.lineTo(172, 222); c.lineTo(168, 222); c.closePath(); c.fill(); c.restore();
  }
  if (s.sealed) {                                                                                    // màng dập nắp căng trên miệng ly
    c.beginPath(); c.ellipse(128, 39, 84, 25, 0, 0, Math.PI * 2); c.fillStyle = "rgba(255,250,236,0.5)"; c.fill(); c.strokeStyle = "#c9a878"; c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.ellipse(112, 33, 42, 8, -0.08, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,0.7)"; c.fill();
  }
}
