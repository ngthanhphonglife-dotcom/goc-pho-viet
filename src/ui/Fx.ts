/**
 * Hiệu ứng trên giao diện (Phase 26): đồng tiền bay về ví, số tiền nổi lên, thẻ "Ngày mới", pháo giấy.
 * Dùng Web Animations; "Giảm chuyển động" hoặc test cũ thì bỏ qua hết (không tạo phần tử nào).
 */
export class Fx {
  /** Tắt hẳn (test các phase cũ). */
  enabled = (() => { try { return sessionStorage.getItem("gpv.test.nofx") !== "1"; } catch { return true; } })();
  reduce = false;
  /** Đếm số hiệu ứng đã chạy theo loại (cho test). */
  readonly count: Record<string, number> = { coin: 0, float: 0, day: 0, confetti: 0, bump: 0 };
  private layer: HTMLElement;

  constructor(host: HTMLElement) {
    this.layer = document.createElement("div");
    this.layer.className = "fx-layer";
    this.layer.dataset.name = "Fx";
    this.layer.setAttribute("aria-hidden", "true");
    host.appendChild(this.layer);
  }

  get on(): boolean { return this.enabled && !this.reduce; }
  private add(cls: string, text = ""): HTMLElement {
    const e = document.createElement("div");
    e.className = cls;
    if (text) e.textContent = text;
    e.dataset.notr = "1";
    this.layer.appendChild(e);
    return e;
  }
  private local(x: number, y: number): { x: number; y: number } {
    const r = this.layer.getBoundingClientRect();
    return { x: x - r.left, y: y - r.top };
  }

  /** n đồng tiền bay từ (x, y) trên màn hình về phần tử `to`; tới nơi thì `to` nảy nhẹ. */
  coins(x: number, y: number, to: HTMLElement | null, n = 4): void {
    if (!this.on || !to) return;
    const a = this.local(x, y), tr = to.getBoundingClientRect(), b = this.local(tr.left + tr.width * 0.2, tr.top + tr.height / 2);
    for (let i = 0; i < n; i++) {
      const c = this.add("fx-coin", "đ");
      this.count.coin++;
      const sx = a.x + (Math.random() - 0.5) * 50, sy = a.y + (Math.random() - 0.5) * 30;
      const mx = (sx + b.x) / 2 + (Math.random() - 0.5) * 120, my = Math.min(sy, b.y) - 40 - Math.random() * 60;
      const anim = c.animate([
        { transform: `translate(${sx}px, ${sy}px) scale(0.4)`, opacity: 0 },
        { transform: `translate(${sx}px, ${sy - 26}px) scale(1.1)`, opacity: 1, offset: 0.18 },
        { transform: `translate(${mx}px, ${my}px) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${b.x}px, ${b.y}px) scale(0.55)`, opacity: 0.9 },
      ], { duration: 720 + i * 70, delay: i * 70, easing: "ease-in-out", fill: "both" });
      anim.onfinish = () => { c.remove(); if (i === n - 1) this.bump(to); };
    }
  }

  /** Chữ nổi lên rồi tan (vd. "+25.000đ"). */
  float(x: number, y: number, text: string, cls = ""): void {
    if (!this.on) return;
    const p = this.local(x, y), e = this.add("fx-float " + cls, text);
    this.count.float++;
    e.animate([
      { transform: `translate(${p.x}px, ${p.y}px) translate(-50%, 0) scale(0.7)`, opacity: 0 },
      { transform: `translate(${p.x}px, ${p.y - 24}px) translate(-50%, 0) scale(1.08)`, opacity: 1, offset: 0.2 },
      { transform: `translate(${p.x}px, ${p.y - 86}px) translate(-50%, 0) scale(1)`, opacity: 0 },
    ], { duration: 1300, easing: "ease-out", fill: "both" }).onfinish = () => e.remove();
  }

  /** Phần tử nảy nhẹ một cái. */
  bump(e: HTMLElement | null): void {
    if (!this.on || !e) return;
    this.count.bump++;
    e.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
  }

  /** Thẻ đầu ngày: "Ngày 2 · Thứ Ba". */
  dayCard(title: string, sub = ""): void {
    if (!this.on) return;
    this.layer.querySelector(".fx-day")?.remove();
    const e = this.add("fx-day");
    this.count.day++;
    const sun = document.createElement("i");
    const t = document.createElement("strong");
    t.textContent = title;
    e.append(sun, t);
    delete e.dataset.notr;
    if (sub) { const s = document.createElement("span"); s.textContent = sub; e.appendChild(s); }
    e.animate([
      { opacity: 0, transform: "translate(-50%, -30%) scale(0.92)" },
      { opacity: 1, transform: "translate(-50%, -50%) scale(1)", offset: 0.16 },
      { opacity: 1, transform: "translate(-50%, -50%) scale(1)", offset: 0.8 },
      { opacity: 0, transform: "translate(-50%, -70%) scale(1.02)" },
    ], { duration: 3000, easing: "ease-out", fill: "both" }).onfinish = () => e.remove();
  }

  /** Pháo giấy rơi từ trên xuống (lên cấp, xong hướng dẫn). */
  confetti(n = 28): void {
    if (!this.on) return;
    const w = this.layer.clientWidth, h = this.layer.clientHeight;
    const colors = ["#e2483d", "#f2b63c", "#5aa84f", "#3d8fd9", "#fff3b0", "#a61c3c"];
    for (let i = 0; i < n; i++) {
      const c = this.add("fx-confetti");
      this.count.confetti++;
      c.style.background = colors[i % colors.length];
      const x = Math.random() * w, drift = (Math.random() - 0.5) * 160, rot = (Math.random() - 0.5) * 900;
      c.animate([
        { transform: `translate(${x}px, -20px) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${x + drift}px, ${h * (0.55 + Math.random() * 0.35)}px) rotate(${rot}deg)`, opacity: 0 },
      ], { duration: 1500 + Math.random() * 900, delay: Math.random() * 350, easing: "cubic-bezier(.2,.6,.4,1)", fill: "both" }).onfinish = () => c.remove();
    }
  }

  /** Số hiệu ứng đang chạy. */
  get live(): number { return this.layer.childElementCount; }
}
