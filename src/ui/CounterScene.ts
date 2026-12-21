import { sfx } from "../core/Sfx";
import { tr } from "../i18n";
import { portraitFile } from "../data/portraitIds";
import { itemSrc } from "../data/itemIcons";

/**
 * 0.101.74 (bản 2 dựng lại trong quán) — cận cảnh khách ở quầy, kiểu Tiny Coffee Shop Story:
 * nền quầy đá cẩm thạch (art/brew/inside_day_l.jpg), chân dung khách lớn sau quầy, khung thoại, nút trả lời, phiếu "Đơn số N".
 * order(): chào → khách gọi món → bấm trả lời → phiếu món hiện → đóng.   handoff(): "Mời bạn dùng!" → "Cảm ơn!" → đóng.
 * Chạm khung để bỏ qua chữ chạy / sang câu tiếp. Test tắt bằng sessionStorage gpv.test.nocscene.
 */
const ART = import.meta.env.BASE_URL + "art/";
const CPS = 55;
/** Khung nền 1920 x 1080; mặt quầy nằm ở y 805. */
const BG_W = 1920, BG_H = 1080;

export interface CounterGuest { look: string; name: string; say: string; icon: string; drink: string; no: number }

const off = (): boolean => { try { return sessionStorage.getItem("gpv.test.nocscene") === "1"; } catch { return false; } };

export class CounterScene {
  readonly el: HTMLElement;
  private stage: HTMLElement;
  private face: HTMLImageElement;
  private box: HTMLElement;
  private nameEl: HTMLElement;
  private textEl: HTMLElement;
  private choices: HTMLElement;
  private ticket: HTMLElement;
  private cupEl: HTMLImageElement;
  private timer = 0;
  private skip: (() => void) | null = null;
  private onResize = () => this.fit();
  /** Cho test: đang mở không. */
  get open(): boolean { return !this.el.hidden; }
  /** Dòng đang hiện (cho test). */
  get state() { return { open: this.open, who: this.nameEl.textContent ?? "", text: this.textEl.textContent ?? "", choices: [...this.choices.children].map((b) => b.textContent ?? ""), ticket: !this.ticket.hidden, log: this.log.slice() }; }
  private log: string[] = [];

  constructor(host: HTMLElement) {
    const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement) => { const e = document.createElement(tag); e.className = cls; parent.appendChild(e); return e; };
    this.el = mk("div", "cscene", host);
    this.el.dataset.name = "CounterScene";
    this.el.hidden = true;
    this.stage = mk("div", "cs-stage", this.el);
    this.stage.style.backgroundImage = `url("${ART}brew/inside_day_l.jpg")`;
    const clip = mk("div", "cs-clip", this.stage);   // chỉ lộ phần chân dung phía trên mặt quầy
    this.face = mk("img", "cs-face", clip);
    this.face.alt = ""; this.face.draggable = false;
    this.cupEl = mk("img", "cs-cup", this.stage);
    this.cupEl.alt = ""; this.cupEl.hidden = true;
    this.ticket = mk("div", "cs-ticket", this.stage);
    this.ticket.hidden = true;
    this.box = mk("div", "cs-box", this.stage);
    this.nameEl = mk("div", "cs-name", this.box);
    this.textEl = mk("p", "cs-text", this.box);
    this.choices = mk("div", "cs-choices", this.stage);
    this.el.addEventListener("click", (e) => { if (!(e.target as HTMLElement).closest(".cs-choice")) this.skip?.(); });
  }

  /** Phủ kín màn hình kiểu "cover": cắt bớt trên / dưới (hoặc hai bên), mặt quầy luôn nằm trong khung. */
  private fit(): void {
    const w = this.el.clientWidth || window.innerWidth, h = this.el.clientHeight || window.innerHeight;
    const s = Math.max(w / BG_W, h / BG_H);
    const sw = BG_W * s, sh = BG_H * s;
    Object.assign(this.stage.style, { width: sw + "px", height: sh + "px", left: (w - sw) / 2 + "px", top: (h - sh) / 2 + "px" });
    this.stage.style.setProperty("--s", String(s));
  }

  private wait(ms: number): Promise<void> {
    return new Promise((res) => {
      const t = window.setTimeout(done, ms);
      function done() { window.clearTimeout(t); res(); }
      this.skip = done;
    });
  }

  /** Hiện một câu (chữ chạy từng ký tự); xong thì giữ `hold` ms (chạm để qua sớm). */
  private async say(who: string, text: string, me: boolean, hold = 650): Promise<void> {
    this.nameEl.textContent = tr(who);
    this.box.classList.toggle("me", me);
    this.face.classList.toggle("talk", !me);
    const full = tr(text);
    this.log.push(`${who}: ${text}`);
    this.textEl.textContent = "";
    await new Promise<void>((res) => {
      const t0 = performance.now();
      let n = 0;
      window.clearInterval(this.timer);
      const end = () => { window.clearInterval(this.timer); this.textEl.textContent = full; this.skip = null; res(); };
      this.timer = window.setInterval(() => {
        const k = Math.min(full.length, Math.max(n + 1, Math.floor(((performance.now() - t0) / 1000) * CPS)));
        for (let i = n; i < k; i++) if (!me && i % 3 === 0 && full[i] !== " ") sfx.play("blip");
        n = k; this.textEl.textContent = full.slice(0, n);
        if (n >= full.length) end();
      }, 1000 / CPS);
      this.skip = end;
    });
    this.face.classList.remove("talk");
    await this.wait(hold);
  }

  private pick(options: string[]): Promise<void> {
    this.choices.replaceChildren();
    return new Promise((res) => {
      this.skip = null;
      options.forEach((o, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "btn cs-choice"; b.dataset.choice = String(i);
        b.textContent = tr(o);
        b.addEventListener("click", () => { sfx.play("tap"); this.choices.replaceChildren(); res(); });
        this.choices.appendChild(b);
      });
    });
  }

  private begin(g: CounterGuest): void {
    this.log = [];
    this.face.src = ART + "chars/" + portraitFile(g.look);
    this.ticket.hidden = true; this.cupEl.hidden = true;
    this.choices.replaceChildren();
    this.textEl.textContent = ""; this.nameEl.textContent = "";
    this.el.hidden = false;
    this.fit();
    window.addEventListener("resize", this.onResize);
    requestAnimationFrame(() => this.el.classList.add("open"));
  }

  private end(): void {
    window.clearInterval(this.timer);
    window.removeEventListener("resize", this.onResize);
    this.skip = null;
    this.el.classList.remove("open");
    this.el.hidden = true;
  }

  /** Chào → khách gọi món → "Được rồi!" → phiếu "Đơn số N". */
  async order(g: CounterGuest): Promise<void> {
    if (off()) return;
    this.begin(g);
    try {
      await this.say("Bạn", "Chào mừng quý khách!", true, 450);
      await this.say(g.name, g.say, false, 120);
      await this.pick([["Được rồi!", "Có ngay ạ!", "Dạ, em làm liền!"][(g.no + g.drink.length) % 3]]);
      this.log.push("Bạn: (trả lời)");
      this.ticket.replaceChildren();
      const t = document.createElement("div"); t.className = "cs-t-no"; t.textContent = `${tr("Đơn số")} ${g.no}`;
      const im = document.createElement("img"); im.src = itemSrc(g.icon); im.alt = "";
      const nm = document.createElement("div"); nm.className = "cs-t-drink"; nm.textContent = tr(g.drink);
      this.ticket.append(t, im, nm);
      this.ticket.hidden = false;
      sfx.play("open");
      await this.wait(1000);
    } finally { this.end(); }
  }

  /** Đưa ly: "Mời bạn dùng!" → "Cảm ơn!". */
  async handoff(g: CounterGuest): Promise<void> {
    if (off()) return;
    this.begin(g);
    try {
      this.cupEl.src = itemSrc(g.icon); this.cupEl.hidden = false;
      sfx.play("clink");
      await this.say("Bạn", "Mời bạn dùng!", true, 450);
      await this.say(g.name, "Cảm ơn!", false, 500);
    } finally { this.end(); }
  }
}
