import type { PerfStats, Quality } from "../core/Perf";
import { button, el } from "./dom";
import { Modal } from "./screens";

export interface BenchResult { stats: PerfStats; verdict: "good" | "ok" | "slow"; text: string; quality: Quality; fps: 30 | 60; current: { quality: Quality; fps: number }; device: { screen: string; ratio: number; canvas: string }; /** Phase 61 */ drawn?: { drawn: number; total: number }; lite?: boolean }
const Q_NAME: Record<Quality, string> = { low: "Thấp", med: "Vừa", high: "Cao" };

/** Kết quả đo hiệu năng (Phase 27): số khung hình, lời khuyên, nút áp dụng. */
export class PerfPanel extends Modal {
  constructor(host: HTMLElement, private apply: (q: Quality, fps: 30 | 60) => void) { super(host, "Hiệu năng máy", "Perf"); }

  show(r: BenchResult): void {
    this.body.replaceChildren();
    const head = el("div", "perf-head " + r.verdict, this.body);
    head.dataset.perf = "verdict";
    el("strong", "perf-fps", head, String(Math.round(r.stats.fps)));
    el("span", "", head, "khung hình mỗi giây");
    el("p", "intro", this.body, r.text).dataset.perf = "advice";
    const list = el("div", "start-values", this.body);
    const row = (key: string, label: string, value: string) => { const x = el("div", "sv-row", list); x.dataset.perf = key; el("span", "sv-label", x, label); el("strong", "sv-value", x, value); };
    row("low", "Lúc chậm nhất", `${Math.round(r.stats.low)} khung hình/giây`);
    row("update", "Tính toán mỗi khung", `${r.stats.updateMs} ms`);
    row("render", "Vẽ mỗi khung", `${r.stats.renderMs} ms`);
    row("hitches", "Số lần khựng", String(r.stats.hitches));
    row("now", "Đang dùng", r.lite ? `Hình ${Q_NAME[r.current.quality]} · ${r.current.fps} khung hình · chế độ nhẹ` : `Hình ${Q_NAME[r.current.quality]} · ${r.current.fps} khung hình`);
    if (r.drawn) row("drawn", "Hình đang vẽ", `${r.drawn.drawn} / ${r.drawn.total} (ngoài màn hình thì không vẽ)`);   // Phase 61
    row("device", "Màn hình", `${r.device.screen} · ×${r.device.ratio}`);
    row("canvas", "Khung vẽ", r.device.canvas);
    const acts = el("div", "modal-actions", this.body);
    const change = r.quality !== r.current.quality || r.fps !== r.current.fps;
    if (change) button("primary", acts, `Dùng hình ${Q_NAME[r.quality]} · ${r.fps} khung hình`, () => { this.apply(r.quality, r.fps); this.close(); }).dataset.panel = "apply";
    button(change ? "" : "primary", acts, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
