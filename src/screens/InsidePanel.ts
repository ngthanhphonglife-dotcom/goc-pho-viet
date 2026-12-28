import type { Papers } from "../core/Papers";
import { formatClock, formatMoney } from "../core/GameState";
import { PAPERS, SAVING_RATE, type PaperId } from "../data/papers";
import { ROOMS, type RoomDef, type RoomId } from "../data/rooms";
import { sfx } from "../core/Sfx";
import { button, el, img, wait } from "./dom";

/**
 * Phase 103 — Vào bên trong toà nhà: thấy phòng thật, người trực ngồi sau quầy, chọn việc, nộp đơn rồi đóng dấu.
 * Luật giấy tờ, thuế, tiền gửi vẫn ở src/core/Papers.ts. Tranh: public/art/inside (cắt bằng tools/art/trong_nha/cat.py).
 */
const ART = import.meta.env.BASE_URL + "art/inside/", HUD = import.meta.env.BASE_URL + "art/hud/";
const PIC = { w: 2395, h: 1104 }, DESK = { w: 600, floor: 1010 };

export type OfficeAct = "paper" | "tax" | "deposit" | "withdraw" | "rent" | "nap" | "meal" | "donate" | "dental" | "clean";
export interface InsideHooks {
  top(): { minute: number; money: number; rain: boolean };
  /** Làm việc thật. Trả về lời người trực nói, null = chưa làm được. */
  act(kind: OfficeAct, arg: string | number): string | null;
  shopName(): string;
  /** Phase 104: việc riêng của nơi này, ngoài giấy tờ. */
  more(room: RoomId, who: [string, string]): Job[];
  /** Mở một bảng khác đè lên phòng (Sổ trật tự, bài hỏi, phòng riêng…). Trả về lời người trực nói sau đó (nếu có). */
  open(id: string): Promise<string | void>;
  leave(): void;
}
export interface Job {
  id: string; name: string; sub: string; /** chữ bên phải: giá, hoặc tình trạng */ tag: string; ok: boolean; done?: boolean;
  /** tờ đơn: các dòng, chữ trên nút, chữ trên dấu */
  rows: [string, string][]; go: string; stamp: string; kind: OfficeAct | "open" | "read"; arg: string | number;
  /** làm ngay khi chạm, không qua tờ đơn */ now?: boolean; /** kind "read": các dòng để đọc */ list?: string[];
}

export class InsidePanel {
  readonly el: HTMLElement;
  room: RoomId = "ubnd";
  private scene: HTMLElement; private bg: HTMLElement; private pic: HTMLImageElement; private who: HTMLImageElement; private desk: HTMLImageElement; private door: HTMLButtonElement; private signs: HTMLElement;
  private clock: HTMLElement; private money: HTMLElement; private say: HTMLElement; private name: HTMLElement; private role: HTMLElement; private box: HTMLElement;
  private busy = false; private night: HTMLElement; private poll = 0; private sig = "";

  constructor(host: HTMLElement, private papers: Papers, private h: InsideHooks) {
    this.el = el("div", "overlay inside", host); this.el.dataset.name = "Inside"; this.el.hidden = true;
    this.scene = el("div", "in-scene", this.el);
    this.bg = el("div", "in-bg", this.scene);
    this.pic = img("data:,", "in-pic", this.bg); this.pic.removeAttribute("src");
    this.night = el("div", "in-night", this.bg);
    this.signs = el("div", "", this.bg);
    el("i", "in-tint", this.bg);
    this.door = el("button", "in-door", this.bg); this.door.type = "button"; this.door.dataset.in = "door"; this.door.setAttribute("aria-label", "Ra phố");
    this.door.addEventListener("click", () => this.out());
    const w = el("div", "in-who", this.bg); this.who = img("data:,", "", w); this.who.removeAttribute("src");
    this.desk = img("data:,", "in-desk", this.bg); this.desk.removeAttribute("src");
    const top = el("div", "in-top", this.el);
    const pill = (icon: string, k: string) => { const p = el("div", "in-pill", top); p.dataset.in = k; img(HUD + icon + ".png", "", p); return el("span", "", p); };
    this.clock = pill("ic_sun", "clock"); this.money = pill("ic_money", "money"); el("span", "in-gap", top);
    button("in-out", top, "Ra phố", () => this.out()).dataset.in = "out";
    const card = el("div", "in-card", this.el), head = el("div", "in-head", card), plate = el("div", "in-plate", head);
    this.name = el("strong", "", plate); this.role = el("span", "", plate);
    this.say = el("p", "in-say", head);
    this.box = el("div", "in-box", card);
    const fit = () => { if (!this.el.hidden) this.layout(); };
    window.addEventListener("resize", fit);
    // 0.107.3: xoay máy: khung đổi cỡ thật lúc nào thì dàn lại lúc đó, không chỉ dựa vào "resize"
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(fit).observe(this.el);
  }

  get isOpen(): boolean { return !this.el.hidden; }
  private get def(): RoomDef { return ROOMS[this.room]; }

  /** Nạp tranh trước khi mở để vào phòng là thấy ngay. */
  static async load(room: RoomId, ms = 2500): Promise<void> {
    const pics = ["room", "desk", "staff"].map((k) => { const i = new Image(); i.src = `${ART}${k}_${room}.webp`; return i.decode().catch(() => {}); });
    await Promise.race([Promise.all(pics), wait(ms)]);
  }
  open(room: RoomId): void {
    this.room = room; const d = this.def; this.busy = false;
    this.el.dataset.room = room;
    this.pic.src = `${ART}room_${room}.webp`; this.desk.src = `${ART}desk_${room}.webp`; this.who.src = `${ART}staff_${room}.webp`;
    this.name.textContent = d.staff; this.role.textContent = d.desk;
    this.signs.replaceChildren();
    const at = (n: HTMLElement, x: number, y: number, w: number, h: number): void => { Object.assign(n.style, { left: `calc(${x} * var(--b))`, top: `calc(${y} * var(--b))`, width: `calc(${w} * var(--b))`, height: `calc(${h} * var(--b))` }); };
    this.night.replaceChildren(); for (const g of d.glass ?? []) at(el("i", "", this.night), ...g);
    for (const [t, x, y, w, h, z, ink] of d.signs) {
      const s = el("span", "in-sign", this.signs, t);
      at(s, x, y, w, h); s.style.fontSize = `calc(${z} * var(--b))`; if (ink) s.style.color = ink;
    }
    at(this.door, ...d.door);
    this.el.hidden = false; this.el.classList.add("open"); this.el.parentElement?.classList.add("in-cafe");
    this.layout(); this.list(d.hello);
    // bảng khác đè lên phòng có thể đổi tiền, giờ, sức khoẻ: danh sách việc tự làm mới
    window.clearInterval(this.poll); this.poll = window.setInterval(() => { if (this.busy || this.el.hidden) return; this.topbar(); if (this.el.dataset.view === "list" && this.sign() !== this.sig) this.list(this.say.textContent ?? ""); }, 400);
  }
  close(): void {
    if (this.el.hidden) return;
    window.clearInterval(this.poll);
    this.el.classList.remove("open"); this.el.hidden = true; this.el.parentElement?.classList.remove("in-cafe");
    for (const i of [this.pic, this.desk, this.who]) i.removeAttribute("src");   // trả bộ nhớ tranh phòng
  }
  private out(): void { if (!this.busy) this.h.leave(); }

  /** Tranh phủ kín phần nhìn; màn dọc nhìn thẳng vào quầy, màn ngang thấy cả cửa. */
  layout(): void {
    const W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return;
    const land = W / H >= 1.2, c = Math.min(W / (land ? 956 : 440), H / (land ? 440 : 956), 2);
    this.el.classList.toggle("land", land); this.el.style.setProperty("--c", c.toFixed(4) + "px");
    const r = this.scene.getBoundingClientRect(), s = Math.max(r.height / PIC.h, r.width / PIC.w), w = PIC.w * s, d = this.def;
    const half = r.width / 2 / s, desk = 320;   // iPad nằm ngang: khung hẹp hơn điện thoại, người trực và cái bàn vẫn phải nằm trọn trong khung
    const mid = !land || half <= desk ? d.x : Math.min(d.x - desk + half, Math.max(d.x + desk - half, d.land));
    const left = Math.min(0, Math.max(r.width - w, r.width / 2 - mid * s));
    Object.assign(this.bg.style, { width: w + "px", height: PIC.h * s + "px", left: left + "px", top: (r.height - PIC.h * s) / 2 + "px" });
    this.bg.style.setProperty("--b", s.toFixed(5) + "px");
    const b = (n: number) => `calc(${n} * var(--b))`;
    Object.assign(this.desk.style, { width: b(DESK.w), left: b(d.x - DESK.w / 2), top: b(DESK.floor), transform: "translateY(-100%)" });
    const box = this.who.parentElement!; const [ww, foot] = d.who, wh = ww * 1.5;   // chỉ thấy từ ngực lên
    Object.assign(box.style, { left: b(d.x + 12 - ww / 2), width: b(ww), top: b(foot - wh), height: b(wh) });
  }

  private topbar(): void {
    const t = this.h.top();
    this.clock.textContent = formatClock(t.minute); this.money.textContent = formatMoney(t.money);
    this.el.dataset.rain = String(t.rain); this.el.dataset.sky = t.minute >= 18 * 60 + 30 || t.minute < 5 * 60 + 30 ? "night" : t.minute >= 17 * 60 + 30 ? "dusk" : "day";
    const ic = HUD + (t.rain ? "ic_rain" : this.el.dataset.sky === "night" ? "ic_moon" : "ic_sun") + ".png", im = this.clock.parentElement!.querySelector("img")!; if (im.getAttribute("src") !== ic) im.src = ic;
  }

  /** Những việc làm được ở quầy này. */
  jobs(): Job[] {
    const P = this.papers, who: [string, string] = ["Người nộp", this.h.shopName()], out: Job[] = [];
    for (const p of PAPERS.filter((x) => this.def.offices.includes(x.office))) {
      const st = P.status(p.id), why = P.blocked(p.id), have = st === "valid" && !p.valid, renew = st === "valid" || st === "expired";
      out.push({
        id: p.id, name: p.name, sub: have || why === "Hồ sơ đang chờ kết quả" || !why ? (st === "none" || have ? p.why : P.statusText(p.id)) : why, ok: !why, done: have,
        tag: have ? "✓ Đã có" : st === "pending" ? "Đang chờ" : p.fee ? formatMoney(p.fee) : "Miễn phí",
        rows: [who, ["Việc", renew ? "Gia hạn" : "Cấp mới"], ["Lệ phí", p.fee ? formatMoney(p.fee) : "Miễn phí"], ["Kết quả", p.wait ? `Sau ${p.wait} ngày` : "Nhận ngay"], ["Thời hạn", p.valid ? `${p.valid} ngày` : "Lâu dài"]],
        go: p.fee ? `Nộp đơn · ${formatMoney(p.fee)}` : "Nộp đơn", stamp: p.wait ? "ĐÃ NHẬN" : "ĐÃ CẤP", kind: p.id === "food" ? "open" : "paper", arg: p.id === "food" ? "quiz" : p.id,
      });
      if (p.id === "food" && !have) out[out.length - 1].tag = "Làm bài";
    }
    if (this.room === "ubnd") {
      const owed = P.taxOwed, why = P.taxBlocked();
      out.push({
        id: "tax", name: "Thuế hằng tuần", sub: !P.valid("biz") ? "Chưa đăng ký kinh doanh nên chưa phải nộp" : !owed ? "3% doanh thu tuần trước, dưới 1.000.000đ thì miễn." : why ?? (P.tax?.late ? "Có khoản nộp trễ, đã cộng 10%." : "Thuế của tuần trước."), ok: !why, done: P.valid("biz") && !owed,
        tag: owed ? formatMoney(owed) : P.valid("biz") ? "Không nợ thuế" : "", rows: [who, ["Khoản thu", "Thuế tuần trước"], ["Số tiền", formatMoney(owed)]], go: `Nộp thuế · ${formatMoney(owed)}`, stamp: "ĐÃ THU", kind: "tax", arg: 0,
      });
    }
    if (this.room === "nganhang") {
      const sv = P.savings, rate = `${(SAVING_RATE * 100).toLocaleString("vi-VN")}% mỗi tuần`;
      for (const n of [100_000, 500_000]) {
        const why = P.bankBlocked("in", n);
        out.push({ id: "deposit" + n, name: `Gửi tiết kiệm ${formatMoney(n)}`, sub: why ?? `Lãi ${rate}`, ok: !why, tag: formatMoney(n), rows: [who, ["Số tiền gửi", formatMoney(n)], ["Lãi suất", rate], ["Đang gửi", formatMoney(sv)]], go: `Gửi ${formatMoney(n)}`, stamp: "ĐÃ NHẬN", kind: "deposit", arg: n });
      }
      const why = P.bankBlocked("out", sv);
      out.push({ id: "withdraw", name: "Rút tiền gửi", sub: why ?? "Rút hết, nhận tiền ngay.", ok: !why, tag: sv ? formatMoney(sv) : "", rows: [who, ["Số tiền rút", formatMoney(sv)]], go: `Rút ${formatMoney(sv)}`, stamp: "ĐÃ CHI", kind: "withdraw", arg: 0 });
    }
    return [...out, ...this.h.more(this.room, who)];
  }
  private sign(): string { return this.jobs().map((j) => [j.id, j.name, j.sub, j.tag, j.ok].join("|")).join("~"); }

  /** Danh sách việc. */
  private list(say: string): void {
    this.topbar(); this.say.textContent = say; this.el.dataset.view = "list";
    this.box.replaceChildren(); this.sig = this.sign();
    for (const j of this.jobs()) {
      const b = el("button", "in-job" + (j.done ? " done" : ""), this.box); b.type = "button"; b.dataset.task = j.id; b.disabled = !j.ok;
      const t = el("span", "in-jt", b); el("b", "", t, j.name); el("em", "", t, j.sub);
      if (j.tag) el("span", "in-tag", b, j.tag);
      b.addEventListener("click", () => { if (this.busy) return; if (j.kind === "open") void this.go(j); else if (j.now) { const said = this.h.act(j.kind as OfficeAct, j.arg); this.list(said ?? "Chưa làm được việc này, bạn xem lại giúp nhé."); } else { sfx.play("open"); this.form(j); } });
    }
    this.box.scrollTop = 0;
  }

  /** Mở bảng khác đè lên phòng, đóng lại thì vẫn đang đứng ở quầy. */
  private async go(j: Job): Promise<void> {
    sfx.play("open");
    const said = await this.h.open(String(j.arg));
    if (this.isOpen && said) this.list(said);
  }
  /** Tờ đơn trên bàn: xem lại rồi nộp. */
  private form(j: Job): void {
    this.el.dataset.view = "form"; this.say.textContent = j.kind === "paper" ? "Bạn xem lại đơn giúp tôi nhé." : j.kind === "read" ? "Bạn đọc kỹ nhé, làm đúng là yên tâm bán." : "Bạn kiểm tra lại số tiền nhé.";
    this.box.replaceChildren();
    const p = el("div", "in-paper", this.box); p.dataset.task = j.id;
    el("strong", "", p, j.name);
    for (const [k, v] of j.rows) { const r = el("div", "in-row", p); el("span", "", r, k); el("b", "", r, v); }
    if (j.list) { const ol = el("ol", "in-rules", p); for (const t of j.list) el("li", "", ol, t); }
    const acts = el("div", "in-acts", this.box);
    if (j.kind === "read") { button("primary", acts, "Tôi nhớ rồi", () => { sfx.play("close"); this.list("Cảm ơn bạn. Bạn cần gì nữa không?"); }).dataset.in = "back"; return; }
    button("", acts, "Để sau", () => { if (this.busy) return; sfx.play("close"); this.list("Bạn cần làm việc gì khác không?"); }).dataset.in = "back";
    const ok = button("primary", acts, j.go, () => void this.submit(j, p)); ok.dataset.in = "ok";
  }

  private async submit(j: Job, paper: HTMLElement): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const said = this.h.act(j.kind as OfficeAct, j.arg);
    if (said === null) { this.busy = false; this.list("Chưa làm được việc này, bạn xem lại giúp nhé."); return; }
    this.topbar();
    this.box.querySelectorAll<HTMLButtonElement>(".in-acts .btn").forEach((b) => { b.disabled = true; });
    el("i", "in-stamp", paper, j.stamp);
    await wait(1150);
    this.busy = false;
    if (this.isOpen) this.list(said);
  }
  /** Mở thẳng tờ đơn (chỉ dẫn, bài test). */
  pick(id: PaperId | string): void { const j = this.jobs().find((x) => x.id === id); if (j?.ok && j.kind !== "open") this.form(j); }
}
