import { modText, type Ctx, type EventDef, type Events, type Mod, type Outcome } from "../core/Events";
import { sfx } from "../core/Sfx";
import { button, el, img } from "./dom";
import { Modal } from "./screens";
import { whoFile } from "../data/portraitIds";

const ART = import.meta.env.BASE_URL + "art/";

/**
 * Bảng "Chuyện hôm nay" (Phase 31): một chuyện đời sống tìm tới, người chơi phải chọn cách xử lý
 * (không có nút đóng — chuyện đã tới thì phải trả lời), rồi xem kết quả và các hậu quả.
 */
export class EventPanel extends Modal {
  private resolved = true;
  private done: (() => void) | null = null;

  constructor(host: HTMLElement, private events: Events, private onChosen: (o: Outcome) => void) { super(host, "Chuyện hôm nay", "Event"); }

  /** Chưa trả lời thì không đóng được. */
  override close(): void { if (this.resolved) { super.close(); const d = this.done; this.done = null; d?.(); } }
  /** Đóng ngay không cần trả lời (về menu giữa chừng) — chuyện vẫn chờ, vào lại sẽ hiện lại. */
  abort(): void { this.resolved = true; this.close(); this.el.classList.remove("open"); this.el.hidden = true; }

  private head(e: EventDef, c: Ctx): void {
    this.body.replaceChildren();
    if (e.art) { const a = img(`${ART}${e.art}_${c.gender}.jpg`, "ev-art", this.body); a.dataset.ev = "art"; }
    const head = el("div", "ev-head", this.body);
    if (e.who) img(`${ART}${whoFile(e.who)}`, "ev-face", head, e.name ?? "");
    const t = el("div", "ev-titles", head);
    el("strong", "ev-title", t, e.title).dataset.ev = "title";
    if (e.name) el("span", "ev-name", t, e.name);
  }

  show(e: EventDef): Promise<void> {
    const c = this.events.ctx();
    this.resolved = false;
    this.el.dataset.event = e.id;
    this.el.dataset.stage = "ask";
    this.head(e, c);
    el("p", "ev-text", this.body, e.text(c)).dataset.ev = "text";
    const list = el("div", "ev-choices", this.body);
    e.choices.forEach((ch, i) => {
      const why = this.events.blocked(i);
      const b = button("", list, ch.text, () => this.pick(e, i));
      b.dataset.choice = String(i);
      b.disabled = !!why;
      if (why) { const w = el("span", "ev-why", b, why); w.dataset.ev = "why"; }
    });
    this.open();
    return new Promise((resolve) => { this.done = resolve; });
  }

  private pick(e: EventDef, i: number): void {
    const o = this.events.choose(i);
    if (!o) { sfx.play("error"); return; }
    sfx.play("tap");
    this.onChosen(o);
    this.el.dataset.stage = "result";
    this.head(e, this.events.ctx());
    el("p", "ev-picked", this.body, o.choice.text).dataset.ev = "picked";
    el("p", "ev-text", this.body, o.choice.result).dataset.ev = "result";
    if (o.notes.length) {
      const n = el("ul", "ev-notes", this.body);
      n.dataset.ev = "notes";
      for (const x of o.notes) el("li", "", n, x);
    }
    const ok = button("primary", this.body, "Tiếp tục", () => { this.resolved = true; this.close(); });
    ok.dataset.ev = "ok";
  }
}

/** Danh sách "chuyện đang ảnh hưởng tới quán" — dùng trong Sổ thu chi. */
export function modLines(mods: Mod[], day: number): string[] {
  return mods.map((m) => `${m.note}: ${modText(m)}, còn ${m.until - day + 1} ngày`);
}
