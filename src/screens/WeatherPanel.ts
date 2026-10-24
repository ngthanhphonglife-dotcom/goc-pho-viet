import { BIG_INFO, type BigKind } from "../core/BigWeather";
import { formatMoney, type GameStateData } from "../core/GameState";
import { KIND_LABEL, KIND_NOTE, SLOTS, iconOf, slotOf, temperature, type WeatherKind } from "../core/weather";
import { ICONS, button, el, img } from "./dom";
import { Modal } from "./screens";

/** Phase 47: bản tin thời tiết lớn trong vài ngày tới và việc chuẩn bị. */
export interface BigHooks {
  upcoming(): { day: number; kind: BigKind }[];
  prepped(day: number, id: string): boolean;
  prepare(day: number, id: string): void;
  /** nhãn ngày: "Hôm nay", "Ngày mai", "Ngày 9" */
  dayLabel(day: number): string;
  /** nhiệt độ cộng thêm khi nắng gắt */
  hot(kind: BigKind | null): number;
  active(slot: number): BigKind | null;
}

/** Bảng "Dự báo hôm nay" (Phase 5): 3 buổi của ngày, buổi hiện tại được tô nổi. Phase 47: thêm bản tin thời tiết lớn. */
export class WeatherPanel extends Modal {
  big: BigHooks | null = null;
  private last: { s: Readonly<GameStateData>; current: WeatherKind; kinds: WeatherKind[] } | null = null;
  constructor(host: HTMLElement) {
    super(host, "Dự báo hôm nay", "WeatherForecast");
  }

  show(s: Readonly<GameStateData>, current: WeatherKind, kinds: WeatherKind[]): void {
    this.last = { s, current, kinds };
    this.body.replaceChildren();
    const now = slotOf(s.minuteOfDay);
    const list = el("div", "start-values", this.body);
    SLOTS.forEach((slot, i) => {
      const k = i === now ? current : kinds[i];
      const mid = (slot.from + slot.to) / 2;
      const big = this.big?.active(i) ?? null;
      const r = el("div", "sv-row" + (i === now ? " now" : ""), list);
      r.dataset.slot = String(i);
      img(ICONS + "icon_weather_" + iconOf(k, mid) + ".svg", "icon", r);
      const lab = el("span", "sv-label", r);
      el("strong", "", lab, slot.name);
      el("span", "", lab, ` ${String(slot.from / 60).padStart(2, "0")}:00–${String(slot.to / 60).padStart(2, "0")}:00`);
      el("strong", "sv-value", r, `${big ? BIG_INFO[big].label : KIND_LABEL[k]} · ${temperature(mid, k, s.day) + (this.big?.hot(big) ?? 0)}°C`);
    });
    el("p", "intro", this.body, KIND_NOTE[current]);
    this.renderBig();
    this.open();
  }

  private renderBig(): void {
    const B = this.big;
    const items = B?.upcoming() ?? [];
    if (!B || !items.length) return;
    for (const it of items) {
      const info = BIG_INFO[it.kind];
      const box = el("div", "bw-box", this.body);
      box.dataset.big = it.kind;
      box.dataset.day = String(it.day);
      el("strong", "bw-title", box, `Bản tin: ${info.title} · ${B.dayLabel(it.day)}`);
      el("p", "bw-note", box, info.note);
      el("span", "bw-ask", box, "Chuẩn bị:");
      for (const p of info.preps) {
        const done = B.prepped(it.day, p.id);
        const row = el("div", "bw-prep" + (done ? " done" : ""), box);
        row.dataset.prep = p.id;
        const t = el("div", "bw-txt", row);
        el("strong", "", t, p.label);
        el("span", "", t, p.note);
        const b = button(done ? "" : "primary", row, done ? "✓ Đã làm" : formatMoney(p.cost), () => { B.prepare(it.day, p.id); if (this.last) this.show(this.last.s, this.last.current, this.last.kinds); });
        b.disabled = done;
      }
    }
  }
}
