/**
 * Đo hiệu năng (Phase 27): thời gian mỗi khung hình, phần tính toán và phần vẽ.
 * Khung cách nhau quá 250 ms (chuyển app, tải hình) không tính vào trung bình mà đếm riêng là "khựng".
 */
export interface PerfStats { fps: number; low: number; frameMs: number; updateMs: number; renderMs: number; worstMs: number; samples: number; hitches: number }
const KEEP = 360;

export class Perf {
  private dts: number[] = [];
  private upd = 0;
  private ren = 0;
  private n = 0;
  hitches = 0;

  /** Ghi một khung hình: dtMs = khoảng cách tới khung trước, updMs / renMs = thời gian tính và vẽ. */
  frame(dtMs: number, updMs = 0, renMs = 0): void {
    if (!(dtMs > 0)) return;
    if (dtMs > 250) { this.hitches++; return; }
    this.dts.push(dtMs);
    if (this.dts.length > KEEP) this.dts.shift();
    const k = this.n < 30 ? 1 / (this.n + 1) : 0.05;
    this.upd += (updMs - this.upd) * k;
    this.ren += (renMs - this.ren) * k;
    this.n++;
  }

  reset(): void { this.dts = []; this.upd = this.ren = 0; this.n = 0; this.hitches = 0; }

  get samples(): number { return this.dts.length; }

  get stats(): PerfStats {
    const d = this.dts;
    if (!d.length) return { fps: 0, low: 0, frameMs: 0, updateMs: 0, renderMs: 0, worstMs: 0, samples: 0, hitches: this.hitches };
    const avg = d.reduce((a, b) => a + b, 0) / d.length;
    const sorted = [...d].sort((a, b) => b - a);
    const slow = sorted.slice(0, Math.max(1, Math.round(d.length * 0.05)));          // 5% khung chậm nhất
    const slowAvg = slow.reduce((a, b) => a + b, 0) / slow.length;
    const r1 = (v: number) => Math.round(v * 10) / 10;
    return { fps: r1(1000 / avg), low: r1(1000 / slowAvg), frameMs: r1(avg), updateMs: r1(this.upd), renderMs: r1(this.ren), worstMs: r1(sorted[0]), samples: d.length, hitches: this.hitches };
  }
}

export type Quality = "low" | "med" | "high";
/** Mức chất lượng thấp hơn một bậc (null = đã thấp nhất). */
export const lowerQuality = (q: Quality): Quality | null => (q === "high" ? "med" : q === "med" ? "low" : null);
/** Ngưỡng "giật": dưới 70% số khung hình tối đa đang chọn. */
export const slowBelow = (fpsCap: number): number => Math.round(fpsCap * 0.7);

/** Lời khuyên sau khi đo: giữ nguyên / hạ một bậc / hạ thấp nhất + 30 khung hình. */
export function advise(s: PerfStats, quality: Quality, fpsCap: number): { verdict: "good" | "ok" | "slow"; quality: Quality; fps: 30 | 60; text: string } {
  const cap = fpsCap === 30 ? 30 : 60;
  if (s.fps >= cap * 0.9 && s.low >= cap * 0.6) return { verdict: "good", quality, fps: cap, text: "Máy chạy mượt. Giữ nguyên cài đặt hiện tại." };
  if (s.fps >= cap * 0.7) { const q = lowerQuality(quality) ?? quality; return { verdict: "ok", quality: q, fps: cap, text: q === quality ? "Tạm ổn, thỉnh thoảng hơi khựng." : "Tạm ổn. Hạ chất lượng hình một bậc sẽ mượt hơn." }; }
  return { verdict: "slow", quality: "low", fps: 30, text: "Máy đang chạy nặng. Nên chọn chất lượng Thấp và 30 khung hình." };
}
