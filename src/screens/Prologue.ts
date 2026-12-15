import { NAME_MAX } from "../core/Achievements";
import { sfx } from "../core/Sfx";
import { brandLabel, brandLines, prologue, type CartChoice, type Gender, type Motive, type Scene } from "../core/Story";
import { tr } from "../i18n";

const ART = import.meta.env.BASE_URL + "art/story/";
export interface PrologueResult { skipped: boolean; motive?: Motive; cart?: CartChoice; shop?: string }

/**
 * Màn mở đầu (Phase 29): 5 cảnh có tranh, chữ hiện từng đoạn, có lựa chọn; cảnh cuối đặt tên thương hiệu.
 * Bỏ qua được bất cứ lúc nào (khi đó dùng lựa chọn mặc định).
 */
export class Prologue {
  readonly el: HTMLElement;
  private img: HTMLImageElement;
  private textEl: HTMLElement;
  private choicesEl: HTMLElement;
  private nextBtn: HTMLButtonElement;
  private dots: HTMLElement;
  private scenes: Scene[] = [];
  private at = 0;
  private line = 0;
  private result: PrologueResult = { skipped: false };
  private done: ((r: PrologueResult) => void) | null = null;
  private shop = "";
  private nameEl!: HTMLElement;
  private gender: Gender = "m";

  constructor(host: HTMLElement) {
    const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement, text = ""): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; parent.appendChild(e); return e; };
    this.el = mk("div", "prologue", host);
    this.el.dataset.name = "Prologue";
    this.el.hidden = true;
    const card = mk("div", "pro-card", this.el);
    const top = mk("div", "pro-top", card);
    this.dots = mk("div", "pro-dots", top);
    const skip = mk("button", "pro-skip", top, "Bỏ qua mở đầu");
    skip.type = "button";
    skip.dataset.pro = "skip";
    skip.addEventListener("click", () => this.finish(true));
    const box = mk("div", "pro-artbox", card);
    this.img = mk("img", "pro-art", box);
    this.img.alt = "";
    this.nameEl = mk("div", "pro-cartname", box);
    this.nameEl.dataset.pro = "cartname";
    this.nameEl.dataset.notr = "1";
    this.nameEl.hidden = true;
    this.textEl = mk("div", "pro-text", card);
    this.choicesEl = mk("div", "pro-choices", card);
    this.nextBtn = mk("button", "btn primary pro-next", card, "Tiếp");
    this.nextBtn.type = "button";
    this.nextBtn.dataset.pro = "next";
    this.nextBtn.addEventListener("click", () => this.next());
  }

  get open(): boolean { return !this.el.hidden; }
  /** Trạng thái hiện tại — cho test. */
  get state() { const s = this.scenes[this.at]; return { open: this.open, scene: s?.id ?? "", line: this.line, lines: s?.lines.length ?? 0, choices: this.open ? [...this.choicesEl.querySelectorAll<HTMLElement>("[data-choice]")].map((b) => b.dataset.choice!) : [], result: { ...this.result } }; }

  run(name: string, shop: string, gender: Gender = "m"): Promise<PrologueResult> {
    this.gender = gender;
    this.scenes = prologue(name);
    this.at = 0;
    this.result = { skipped: false };
    this.shop = shop;
    this.el.hidden = false;
    requestAnimationFrame(() => this.el.classList.add("open"));
    return new Promise((resolve) => { this.done = resolve; this.show(); });
  }

  private show(): void {
    const s = this.scenes[this.at];
    this.line = 0;
    this.img.src = ART + s.art + "_" + this.gender + ".jpg";
    this.el.dataset.g = this.gender;
    this.dots.replaceChildren(...this.scenes.map((_, i) => { const d = document.createElement("i"); if (i <= this.at) d.className = "on"; return d; }));
    this.el.dataset.scene = s.id;
    this.nameEl.hidden = s.input !== "brand";
    this.paintName();
    this.paint();
  }

  /** Cảnh đặt tên: chữ trên thân xe trong tranh đổi theo tên đang gõ. */
  private paintName(): void {
    const lines = brandLines(brandLabel(this.shop));
    this.nameEl.replaceChildren(...lines.map((l) => { const d = document.createElement("span"); d.textContent = l; return d; }));
    this.nameEl.dataset.lines = String(lines.length);
    const longest = Math.max(...lines.map((l) => l.length));
    this.nameEl.style.setProperty("--k", String(Math.min(1, 7.2 / Math.max(1, longest)) * (lines.length > 1 ? 0.72 : 1)));
  }

  /** Vẽ các dòng đã mở của cảnh; hết dòng thì hiện lựa chọn / ô đặt tên. */
  private paint(reply = ""): void {
    const s = this.scenes[this.at];
    this.textEl.replaceChildren();
    for (let i = 0; i <= Math.min(this.line, s.lines.length - 1); i++) { const p = document.createElement("p"); p.textContent = s.lines[i]; if (i === this.line) p.className = "new"; this.textEl.appendChild(p); }
    if (reply) { const p = document.createElement("p"); p.className = "reply new"; p.dataset.pro = "reply"; p.textContent = reply; this.textEl.appendChild(p); }
    this.choicesEl.replaceChildren();
    const last = this.line >= s.lines.length - 1;
    const waiting = last && !!s.choices && !this.chosen(s);
    if (last && s.choices && waiting) {
      for (const c of s.choices) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pro-choice";
        b.dataset.choice = c.value;
        b.textContent = c.text;
        b.addEventListener("click", () => this.choose(s, c));
        this.choicesEl.appendChild(b);
      }
    }
    if (last && s.input === "brand") {
      const lab = document.createElement("label");
      lab.className = "pro-brand";
      const span = document.createElement("span");
      span.textContent = "Tên thương hiệu xe cà phê";
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = NAME_MAX;
      input.value = this.shop;
      input.dataset.pro = "brand";
      input.autocomplete = "off";
      input.setAttribute("aria-label", tr("Tên thương hiệu xe cà phê"));
      input.addEventListener("input", () => { this.shop = input.value; this.paintName(); });
      lab.append(span, input);
      this.choicesEl.appendChild(lab);
    }
    this.nextBtn.hidden = waiting;
    this.nextBtn.textContent = this.at === this.scenes.length - 1 && last ? "Mở quán thôi!" : "Tiếp";
    this.textEl.scrollTop = this.textEl.scrollHeight;
  }

  private chosen(s: Scene): boolean {
    const key = s.choices![0].key;
    return key === "spot" ? this.spotOk : (this.result as unknown as Record<string, unknown>)[key] !== undefined;
  }
  private spotOk = false;

  private choose(_s: Scene, c: NonNullable<Scene["choices"]>[number]): void {
    sfx.play("tap");
    if (c.key === "spot") {
      // chỗ không bán được thì nghe lý do rồi chọn lại
      if (!c.ok) { this.paint(c.reply); return; }
      this.spotOk = true;
    } else (this.result as unknown as Record<string, unknown>)[c.key] = c.value;
    this.paint(c.reply ?? "");
  }

  private next(): void {
    const s = this.scenes[this.at];
    sfx.play("tap");
    if (this.line < s.lines.length - 1) { this.line++; this.paint(); return; }
    if (s.choices && !this.chosen(s)) return;
    if (this.at < this.scenes.length - 1) { this.at++; this.show(); return; }
    this.finish(false);
  }

  private finish(skipped: boolean): void {
    if (!this.done) return;
    const d = this.done;
    this.done = null;
    this.spotOk = false;
    this.el.classList.remove("open");
    this.el.hidden = true;
    d({ ...this.result, skipped, shop: skipped ? undefined : this.shop });
  }

  /** Đóng ngay (về menu giữa chừng). */
  abort(): void { this.finish(true); }
}
