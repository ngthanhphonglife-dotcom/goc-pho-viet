import { COUNTER, WAITER_ID, type Counter, type CounterGuest, type CounterStep, type StationId } from "../core/Counter";
import type { Recipe } from "../data/items";
import { itemSrc } from "../data/itemIcons";
import { sfx, type SfxName } from "../core/Sfx";
import { CUP_H, CUP_W, paintCup } from "./cup";
import { button, el, img } from "./dom";
import { CUP_COLOR, MIXED } from "./StallPanels";

/**
 * Phase 98 — Màn đứng sau quầy trong quán: khách nhìn thẳng vào người bán, đồ nghề bày trên mặt quầy, mỗi khách một mâm.
 * Luật chơi ở src/core/Counter.ts. Tranh: public/art/counter (cắt bằng tools/art/trong_quan/cat.py) và tranh đồ nghề sẵn có.
 */
const ART = import.meta.env.BASE_URL + "art/counter/";
const HUD = import.meta.env.BASE_URL + "art/hud/";
/** Khung nhìn thiết kế (px): dọc 440 x 956, ngang 956 x 440; mọi cỡ nhân với --c. */
const BASE_L = [956, 440], BASE_P = [440, 956];
/** Tranh nền rộng 1344 (đơn vị tranh), mép quầy ở dòng 590; tâm cửa sổ ở 672. */
const BG = { w: 1344, h: 620, base: 590, cx: 672 };

const STATIONS: Record<StationId, { src: string; icon?: string; name: string; w: number; snd: SfxName }> = {
  cup: { src: ART + "kely.webp", icon: itemSrc("tool_cups"), name: "Lấy ly", w: 1.2, snd: "clink" },
  phin: { src: itemSrc("tool_phin"), name: "Phin", w: 0.86, snd: "drip" },
  espresso: { src: ART + "espresso.webp", name: "Máy pha", w: 1.45, snd: "shot" },
  condensed: { src: itemSrc("ing_condensed"), name: "Sữa đặc", w: 0.74, snd: "pour" },
  milk: { src: itemSrc("ing_milk"), name: "Sữa tươi", w: 0.78, snd: "pour" },
  sugar: { src: itemSrc("ing_sugar"), name: "Đường", w: 0.78, snd: "scoop" },
  coconut: { src: itemSrc("ing_coconut"), name: "Cốt dừa", w: 0.76, snd: "pour" },
  yogurt: { src: itemSrc("ing_yogurt"), name: "Sữa chua", w: 0.76, snd: "drip" },
  redbean: { src: itemSrc("ing_redbean"), name: "Đậu đỏ", w: 0.76, snd: "scoop" },
  tea: { src: itemSrc("tool_teapot"), name: "Trà", w: 0.9, snd: "pour" },
  kumquat: { src: itemSrc("ing_kumquat"), name: "Tắc", w: 0.76, snd: "squeeze" },
  peach: { src: itemSrc("ing_peach"), name: "Đào", w: 0.72, snd: "drip" },
  orange: { src: itemSrc("ing_orange"), name: "Cam", w: 0.74, snd: "squeeze" },
  xoi: { src: itemSrc("ing_xoi"), name: "Xôi", w: 0.8, snd: "scoop" },
  topping: { src: itemSrc("ing_topping"), name: "Đậu xanh", w: 0.74, snd: "scoop" },
  shaker: { src: itemSrc("tool_shaker"), name: "Bình lắc", w: 0.78, snd: "pour" },
  ice: { src: ART + "thungda.webp", icon: itemSrc("tool_ice"), name: "Đá", w: 1.05, snd: "ice" },
  cake: { src: ART + "tubanh.webp", name: "Tủ bánh", w: 1.2, snd: "tap" },
};
const ORDER: StationId[] = ["cup", "phin", "espresso", "condensed", "milk", "sugar", "coconut", "yogurt", "redbean", "tea", "kumquat", "peach", "orange", "xoi", "topping", "shaker", "ice", "cake"];
/** Mỗi thứ dâng lên bao nhiêu phần ly (chỉ để vẽ). */
const VOL: Partial<Record<StationId, number>> = { condensed: 0.14, milk: 0.34, phin: 0.32, tea: 0.52, orange: 0.56, yogurt: 0.4, coconut: 0.16, redbean: 0.3, xoi: 0.6 };
const BITS: Partial<Record<StationId, number>> = { kumquat: 3, peach: 2, redbean: 3, topping: 2, xoi: 2 };

export interface CounterHooks {
  recipe(id: string): Recipe;
  /** món đang bán được hôm nay (để bày đúng đồ nghề) */
  menu(): Recipe[];
  cake(): boolean;
  top(): { day: number; minute: number; money: string; rep: number };
  look(): { time: "day" | "eve" | "night"; rain: boolean; /** 0.103.0: trang trí ngày lễ */ fest: Fest | null; /** 0.104.0: đang có đêm nhạc */ music: boolean };
  /** 0.104.0: thẻ việc đang diễn ra trong quán (lời mời tiệc, tiệc, đêm nhạc) */
  events(): CounterEvent[];
  eventAct(id: string): void;
  /** 0.103.0: tên và chân dung người phụ */
  crew(id: string): { name: string; face: string };
  money(price: number): string;
  serve(slot: number): void;
  /** có ly pha sẵn trên khay không / đưa ly pha sẵn */
  ready(recipe: string): boolean;
  serveReady(slot: number): void;
  leave(force: boolean): void;
  settings(): void;
  /** lời nhắc khi quầy trống */
  idle(): { text: string; shop: boolean };
  shop(): void;
  discard(): void;
  miss(why: "empty" | "wrong" | "cup" | "early" | "busy", slot: number, st: StationId): void;
}
/** 0.103.0: đồ trang trí ngày lễ treo trong quán, cùng tranh với ngoài phố. Toạ độ theo tranh nền (1344 x 620): [ảnh, tâm x, mép trên y, bề ngang]. */
export type Fest = "tet" | "xmas" | "lanterns" | "flags" | "party";
export interface CounterEvent { id: string; icon: string; title: string; sub: string; /** chữ trên nút (có thì chạm được) */ act?: string }
const SYNC = import.meta.env.BASE_URL + "art/sync/", DECOR = import.meta.env.BASE_URL + "art/decor/";
const FEST: Record<Fest, [src: string, x: number, y: number, w: number][]> = {
  tet: [[SYNC + "str_tet.png", 672, 122, 600], [ART + "caudoi_a.png", 420, 268, 56], [ART + "caudoi_b.png", 926, 268, 56], [DECOR + "peach_branch.png", 1246, 346, 204], [DECOR + "peach_branch.png", 190, 397, 94]],
  xmas: [[SYNC + "xm_string.png", 672, 190, 474], [SYNC + "xm_wreath.png", 420, 300, 60], [SYNC + "xm_wreath.png", 926, 300, 60], [SYNC + "xm_wreath.png", 84, 330, 58]],
  lanterns: [[SYNC + "str_lanterns.png", 672, 190, 470], [DECOR + "star_lantern.png", 1246, 330, 178]],
  flags: [[SYNC + "str_flags.png", 672, 190, 470], [DECOR + "fest_flag.png", 1246, 318, 178]],
  party: [[SYNC + "str_flags.png", 672, 190, 470], [ART + "bongbay.png", 414, 236, 128], [ART + "bongbay.png", 934, 236, 128], [ART + "bongbay.png", 1246, 300, 160]],
};
/** Người hát đêm nhạc (tranh khách đội mũ nồi). */
export const SINGER_FACE = "k15";
/** Tranh khách nhìn thẳng: public/art/counter/g_<mặt>.webp. */
const faceSrc = (f: string) => `${ART}g_${f}.webp`;

export class CounterPanel {
  readonly el: HTMLElement;
  private room: HTMLElement; private bg: HTMLElement; private people: HTMLElement; private stone: HTMLElement; private trays: HTMLElement;
  private clock: HTMLElement; private money: HTMLElement; private rep: HTMLElement; private out: HTMLButtonElement; private idle: HTMLElement; private idleText: HTMLElement; private idleShop: HTMLButtonElement;
  private guestEl: (HTMLElement | null)[] = [null, null, null];
  private guestUid = [0, 0, 0];
  private trayEl: HTMLButtonElement[] = [];
  private stEl = new Map<StationId, HTMLElement>();
  private stKey = "";
  private topKey = "";
  private festBox: HTMLElement; private fest: Fest | null = null;
  private crewBox: HTMLElement; private crewKey = "";
  private eventBox: HTMLElement; private eventKey = "";
  private singer: HTMLElement;
  private waiter: HTMLElement; private waiterCup: HTMLImageElement; private waiterKey = "";
  private cupPic: HTMLImageElement | null = null;
  private paintAt = 0;

  constructor(host: HTMLElement, private c: Counter, private h: CounterHooks) {
    this.el = el("div", "overlay counter", host);   // lớp "overlay": mọi thứ ngoài phố tự dừng như khi mở bảng
    this.el.dataset.name = "Counter"; this.el.hidden = true;
    this.room = el("div", "ct-room", this.el);
    this.bg = el("div", "ct-bg", this.room);
    img(ART + "nen.webp", "ct-pic", this.bg);
    const win = (k: string) => el("i", "ct-rain " + k, this.bg);
    win("w"); win("d");
    this.festBox = el("div", "ct-fest", this.bg);
    el("i", "ct-tint", this.bg);
    for (const k of ["a", "b", "c", "r"]) el("i", "ct-lamp " + k, this.bg);
    // 0.104.0: đêm nhạc: người hát đứng sau micro ở góc phòng, nốt nhạc bay lên
    this.singer = el("div", "ct-singer", this.bg); this.singer.hidden = true;
    for (let i = 0; i < 3; i++) el("b", "", this.singer, i === 1 ? "♫" : "♪");
    // 0.105.0: phục vụ bưng ly đi sau lưng khách, trước khung cửa
    this.waiter = el("div", "ct-waiter", this.room); this.waiter.hidden = true;
    el("i", "", this.waiter).style.backgroundImage = `url("${import.meta.env.BASE_URL}art/walk/tam.png")`;
    this.waiterCup = img("data:,", "", this.waiter); this.waiterCup.removeAttribute("src");
    this.waiter.style.setProperty("--walk", COUNTER.walk + "s");
    // tới nơi thì đứng lại (kể cả lúc game đang dừng vì có hội thoại), quay mặt về phía khách
    this.waiter.addEventListener("transitionend", () => { this.waiter.dataset.walk = "false"; if (this.waiterCup.hidden) this.waiter.dataset.dir = this.el.classList.contains("land") ? "l" : "r"; });
    this.people = el("div", "ct-people", this.room);
    for (let i = 0; i < COUNTER.slots; i++) el("div", "ct-seat", this.people).dataset.slot = String(i);
    const top = el("div", "ct-top", this.el);
    const pill = (icon: string, k: string) => { const p = el("div", "ct-pill", top); p.dataset.ct = k; img(HUD + icon + ".png", "", p); return el("span", "", p); };
    this.clock = pill("ic_sun", "clock");
    el("span", "ct-gap", top);
    this.money = pill("ic_money", "money");
    this.rep = pill("ic_star", "rep");
    this.out = button("ct-out", top, "Ra phố", () => this.h.leave(this.c.closing));
    this.out.dataset.ct = "out";
    const gear = el("button", "ct-gear", top); gear.type = "button"; gear.setAttribute("aria-label", "Cài đặt"); img(HUD + "ic_gear.png", "", gear);
    gear.addEventListener("click", () => this.h.settings());
    const side = el("div", "ct-side", this.el);
    this.crewBox = el("div", "ct-crew", side); this.eventBox = el("div", "ct-crew ct-events", side);
    this.stone = el("div", "ct-stone", this.el);
    const front = el("div", "ct-front", this.el);
    this.trays = el("div", "ct-trays", front);
    for (let i = 0; i < COUNTER.slots; i++) this.trayEl.push(this.buildTray(i));
    this.idle = el("div", "ct-idle", front);
    this.idleText = el("span", "", this.idle);
    this.idleShop = button("", this.idle, "Mua nguyên liệu", () => this.h.shop());
    c.onChange = () => { if (!this.el.hidden) this.render(); };
    const fit = () => { if (!this.el.hidden) this.layout(); };
    window.addEventListener("resize", fit);
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(fit).observe(this.el);   // 0.107.3: xoay máy
  }

  get isOpen(): boolean { return !this.el.hidden; }
  open(): void {
    this.el.hidden = false; this.el.classList.add("open"); this.el.parentElement?.classList.add("in-cafe");
    this.stKey = ""; this.topKey = ""; this.crewKey = "-"; this.eventKey = "-"; this.waiterKey = ""; this.guestUid = [0, 0, 0];
    this.people.querySelectorAll(".ct-guest").forEach((n) => n.remove()); this.guestEl = [null, null, null];
    if (!this.cupPic) { this.cupPic = new Image(); this.cupPic.onload = () => this.render(); this.cupPic.src = itemSrc("tool_cups"); }
    this.layout(); this.render(); this.tick(0);
  }
  /** Mẹo lần đầu vào quán. */
  tip(text: string): void {
    this.el.querySelector(".ct-tip")?.remove();
    const t = el("div", "ct-tip", this.el); el("span", "", t, text);
    button("primary", t, "Đã hiểu", () => { sfx.play("tap"); t.remove(); });
  }
  close(): void { this.el.querySelector(".ct-tip")?.remove(); this.el.classList.remove("open"); this.el.hidden = true; this.el.parentElement?.classList.remove("in-cafe"); }

  /** Cỡ chữ, cỡ đồ theo màn hình; tranh nền luôn phủ kín phần trên quầy, mép quầy trùng bậu cửa sổ. */
  layout(): void {
    const W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return;
    const land = W / H >= 1.2, [bw, bh] = land ? BASE_L : BASE_P;
    const c = Math.min(W / bw, H / bh, 2);
    this.el.classList.toggle("land", land);
    this.el.style.setProperty("--c", c.toFixed(4) + "px");
    const r = this.room.getBoundingClientRect(), s = Math.max(r.width / BG.w, r.height / BG.base);
    Object.assign(this.bg.style, { width: BG.w * s + "px", height: BG.h * s + "px", left: r.width / 2 - BG.cx * s + "px", top: r.height - BG.base * s + "px" });
    this.bg.style.setProperty("--b", s.toFixed(4) + "px");
    const col = (land ? Math.min(r.width * 0.64, 640 * c) : r.width) / COUNTER.slots;
    this.people.style.setProperty("--gh", Math.min(r.height * (land ? 0.6 : 0.665), col * 1.42).toFixed(1) + "px");
    this.room.style.setProperty("--gh", this.people.style.getPropertyValue("--gh"));
    this.waiterKey = ""; this.renderWaiter();
  }
  /** Phục vụ đứng chờ ở góc phòng (màn ngang) hoặc ngoài khung hình (màn dọc, đêm nhạc), có việc thì bưng ly tới cạnh khách. */
  private renderWaiter(): void {
    const w = this.c.waiter, e = this.waiter;
    if (e.hidden !== !w) e.hidden = !w;
    if (!w) { this.waiterKey = ""; return; }
    const land = this.el.classList.contains("land"), side = land && this.el.dataset.music !== "true" ? 1 : -1, key = [w.phase, w.slot, w.uid, side].join();
    if (key === this.waiterKey) return;
    const first = !this.waiterKey; this.waiterKey = key;
    const W = this.room.clientWidth, seat = (this.people.children[0] as HTMLElement).clientWidth;
    const home = side > 0 ? Math.min(W / 2 + seat * 1.72, W - seat * 0.2) : -seat * 0.6;
    const at = w.phase === "go" ? W / 2 + (w.slot! - 1) * seat + side * seat * 0.4 : home;
    e.style.transition = first ? "none" : "";
    e.style.transform = `translateX(${at.toFixed(1)}px)`;
    e.dataset.walk = String(w.phase !== "idle");
    e.dataset.dir = (w.phase === "go") === (side > 0) || (w.phase === "idle" && side > 0) ? "l" : "r";
    this.waiterCup.hidden = w.phase !== "go";
    if (w.phase === "go") { const src = itemSrc(this.h.recipe(w.recipe).icon); if (this.waiterCup.getAttribute("src") !== src) this.waiterCup.src = src; }
  }

  private buildTray(i: number): HTMLButtonElement {
    const t = el("button", "ct-tray", this.trays); t.type = "button"; t.dataset.slot = String(i);
    el("span", "ct-mam", t);
    const cup = el("span", "ct-cup", t);
    const cv = el("canvas", "", cup) as HTMLCanvasElement; cv.width = CUP_W; cv.height = CUP_H;
    img(itemSrc("tool_phin_top"), "ct-phin", cup);
    img("data:,", "ct-done", cup).removeAttribute("src");
    el("span", "ct-steps", t);
    const face = el("span", "ct-face", t); img("data:,", "", face).removeAttribute("src");
    el("span", "ct-name", t);
    const hp = el("span", "ct-help", t); hp.hidden = true; img("data:,", "", hp).removeAttribute("src");
    const rd = el("span", "ct-have", t, "Có ly sẵn");
    rd.addEventListener("click", (e) => { e.stopPropagation(); this.h.serveReady(i); });
    t.addEventListener("click", () => { if (this.c.done(i)) this.h.serve(i); else if (this.c.trays[i]) { sfx.play("tap"); this.c.select(i); } });
    return t;
  }

  private buildStations(): void {
    const need = new Set<StationId>(["cup", "phin", "espresso", "ice"]);
    for (const r of this.h.menu()) for (const s of this.stepsOf(r)) { need.add(s.st); if (s.alt) need.add(s.alt); }
    if (this.h.cake()) need.add("cake");
    for (const t of this.c.trays) for (const s of t?.steps ?? []) need.add(s.st);
    const list = ORDER.filter((s) => need.has(s)), key = list.join();
    if (key === this.stKey) return;
    this.stKey = key; this.stEl.clear(); this.stone.replaceChildren();
    // màn dọc: hai hàng cho hai nửa có bề rộng gần bằng nhau; màn ngang: một hàng
    const total = list.reduce((n, s) => n + STATIONS[s].w, 0) + 0.8, rows = [el("div", "ct-row", this.stone), el("div", "ct-row", this.stone)];
    let sum = 0;
    const put = (id: StationId | "bin", w: number, src: string, name: string, tap: () => void) => {
      const b = el("button", "ct-st", rows[sum + w / 2 <= total / 2 ? 0 : 1]); b.type = "button"; b.dataset.st = id; b.style.setProperty("--w", String(w));
      sum += w;
      img(src, "", b); el("span", "", b, name);
      b.addEventListener("click", () => { b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); tap(); });
      return b;
    };
    for (const s of list) { const d = STATIONS[s]; this.stEl.set(s, put(s, d.w, d.src, d.name, () => this.use(s))); }
    put("bin", 0.8, ART + "thungrac.webp", "Đổ bỏ", () => this.h.discard());
  }
  private stepsOf(r: Recipe): CounterStep[] { return this.c.stepsFor(r); }

  /** Chạm một món đồ. */
  use(st: StationId): void {
    const r = this.c.tap(st);
    if (!r.ok) { this.h.miss(r.why, r.slot, st); if (r.why !== "empty") this.shake(this.trayEl[r.slot]); return; }
    sfx.play(STATIONS[st].snd);
    this.fly(st, r.slot);
  }
  private shake(e: HTMLElement): void { e.classList.remove("no"); void e.offsetWidth; e.classList.add("no"); }
  private fly(st: StationId, slot: number): void {
    if (this.el.closest("[data-motion=reduce]")) return;
    const a = this.stEl.get(st)?.getBoundingClientRect(), b = this.trayEl[slot].querySelector(".ct-cup")!.getBoundingClientRect();
    if (!a) return;
    const f = img(STATIONS[st].icon ?? STATIONS[st].src, "ct-fly", this.el);
    const w = Math.min(a.width, a.height) * 0.62;
    Object.assign(f.style, { width: w + "px", left: a.left + a.width / 2 - w / 2 + "px", top: a.top + a.height / 2 - w / 2 + "px" });
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * 0.3 - a.top - a.height / 2;
    f.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 30}px) scale(1.05)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(0.55)`, opacity: 0.2 }], { duration: 330, easing: "ease-in-out" }).onfinish = () => f.remove();
  }

  render(): void {
    this.buildStations();
    const C = this.c, next = C.nextStep(C.sel);
    for (const [s, b] of this.stEl) b.classList.toggle("hint", !!next && (next.st === s || next.alt === s) && !(next.st === "shaker" && C.trays[C.sel]!.steps.some((x) => x !== next && !x.done)));
    for (let i = 0; i < COUNTER.slots; i++) { this.renderGuest(i); this.renderTray(i); }
    this.out.querySelector(".t")!.textContent = C.closing ? "Ra luôn" : "Ra phố";
    this.out.classList.toggle("closing", C.closing);
    this.renderCrew(); this.renderWaiter();
    this.renderIdle();
  }
  /** 0.103.0: người phụ trong ca, đang làm món nào. */
  private renderCrew(): void {
    const list = this.c.crew.map((c) => {
      const t = c.slot === null ? null : this.c.trays[c.slot], g = t && t.by === c.id ? this.c.guests[c.slot!] : null;
      return { ...this.h.crew(c.id), id: c.id, job: g ? this.h.recipe(g.recipe).name : "" };
    });
    const w = this.c.waiter;
    if (w) list.push({ ...this.h.crew(WAITER_ID), id: WAITER_ID, job: w.phase === "go" ? "Mang " + this.h.recipe(w.recipe).name : "" });
    const key = list.map((c) => c.id + c.job).join("|");
    if (key === this.crewKey) return;
    this.crewKey = key; this.crewBox.replaceChildren();
    for (const c of list) {
      const p = el("div", "ct-mate" + (c.job ? " busy" : ""), this.crewBox); p.dataset.mate = c.id;
      img(c.face, "", el("i", "", p), c.name);
      const tx = el("div", "", p); el("b", "", tx, c.name); el("span", "", tx, c.job || "Đang rảnh");
    }
  }
  /** 0.104.0: lời mời tiệc, tiệc đang diễn ra, đêm nhạc. */
  private renderEvents(): void {
    const list = this.h.events(), key = JSON.stringify(list);
    if (key === this.eventKey) return;
    this.eventKey = key; this.eventBox.replaceChildren();
    for (const e of list) {
      const p = el(e.act ? "button" : "div", "ct-mate ct-event", this.eventBox); p.dataset.event = e.id;
      img(e.icon, "", p);
      const tx = el("div", "", p); el("b", "", tx, e.title); el("span", "", tx, e.sub);
      if (e.act) { (p as HTMLButtonElement).type = "button"; el("em", "", p, e.act); p.addEventListener("click", () => this.h.eventAct(e.id)); }
    }
  }
  private renderSinger(on: boolean): void {
    if (this.singer.hidden === !on) return;
    this.singer.hidden = !on;
    if (on && !this.singer.querySelector("img")) { img(faceSrc(SINGER_FACE), "ct-voice", this.singer); img(ART + "micro.png", "ct-micro", this.singer); }
    this.el.dataset.music = String(on);
  }
  private renderFest(kind: Fest | null): void {
    if (this.fest === kind) return;
    this.fest = kind; this.festBox.replaceChildren(); this.festBox.dataset.fest = kind ?? "";
    for (const [src, x, y, w] of kind ? FEST[kind] : []) Object.assign(img(src, "", this.festBox).style, { left: `calc(${x - w / 2} * var(--b))`, top: `calc(${y} * var(--b))`, width: `calc(${w} * var(--b))` });
  }
  private renderIdle(): void {
    const none = !this.c.trays.some(Boolean);
    this.idle.hidden = !none;
    if (!none) return;
    const m = this.h.idle();
    if (this.idleText.textContent !== m.text) this.idleText.textContent = m.text;
    this.idleShop.hidden = !m.shop;
  }

  private renderGuest(i: number): void {
    const g = this.c.guests[i], seat = this.people.children[i] as HTMLElement;
    if (!g) { this.guestEl[i]?.remove(); this.guestEl[i] = null; this.guestUid[i] = 0; return; }
    if (this.guestUid[i] !== g.uid) {
      this.guestEl[i]?.remove(); this.guestUid[i] = g.uid;
      const w = el("div", "ct-guest", seat);
      w.dataset.uid = String(g.uid);
      const body = img(faceSrc(g.face), "ct-body", w, g.name);
      body.addEventListener("click", () => { if (this.c.done(i)) this.h.serve(i); else this.c.select(i); });
      const r = this.h.recipe(g.recipe), tk = el("div", "ct-ticket", w);
      img(itemSrc(r.icon), "", tk);
      const tx = el("div", "", tk);
      if (g.special) { tk.classList.add("story"); el("u", "", tk).title = "Có chuyện muốn kể"; }
      if (g.party) el("em", "party", tx, "Sinh nhật"); else if (g.reg || g.name) el("em", g.reg ? "reg" : "", tx, g.name);
      el("b", "", tx, r.name);
      el("span", "", tx, this.h.money(r.price));
      el("i", "", el("div", "ct-bar", tx));
      this.guestEl[i] = w;
    }
    const e = this.guestEl[i]!;
    e.dataset.state = g.stay ? "stay" : g.state;
    if (g.mood) e.dataset.mood = g.mood;
  }

  private renderTray(i: number): void {
    const t = this.c.trays[i], g = this.c.guests[i], e = this.trayEl[i];
    e.classList.toggle("none", !t || !g);
    e.disabled = !t;
    if (!t || !g) { e.classList.remove("on", "ready"); return; }
    const r = this.h.recipe(g.recipe), done = this.c.done(i);
    e.classList.toggle("on", this.c.sel === i);
    e.classList.toggle("ready", done);
    e.querySelector(".ct-name")!.textContent = done ? "Đưa khách" : r.name;
    const face = e.querySelector<HTMLImageElement>(".ct-face img")!, src = faceSrc(g.face);
    if (face.getAttribute("src") !== src) face.src = src;
    const hp = e.querySelector<HTMLElement>(".ct-help")!;
    hp.hidden = !t.by;
    if (t.by) { const hf = this.h.crew(t.by).face, hi = hp.querySelector("img")!; if (hi.getAttribute("src") !== hf) hi.src = hf; }
    e.querySelector<HTMLElement>(".ct-have")!.hidden = !!t.by || done || !this.h.ready(g.recipe);
    const box = e.querySelector<HTMLElement>(".ct-steps")!, first = this.c.nextStep(i);
    const key = g.uid + ":" + t.steps.map((s) => s.st).join();
    if (box.dataset.key !== key) {
      box.dataset.key = key; box.replaceChildren();
      box.dataset.n = String(t.steps.length);
      for (const s of t.steps) { const o = el("span", "ct-step", box); o.dataset.step = s.st; img(s.st === "cake" ? itemSrc(r.icon) : STATIONS[s.st].icon ?? STATIONS[s.st].src, "", o, STATIONS[s.st].name); }
    }
    t.steps.forEach((s, k) => { const o = box.children[k] as HTMLElement; o.classList.toggle("ok", !!s.done); o.classList.toggle("nx", s === first); o.classList.toggle("run", s.left !== undefined); });
    this.paint(i);
  }

  private paint(i: number): void {
    const t = this.c.trays[i], g = this.c.guests[i], box = this.trayEl[i].querySelector<HTMLElement>(".ct-cup")!;
    if (!t || !g) return;
    const r = this.h.recipe(g.recipe), done = this.c.done(i), cake = t.steps[0].st === "cake", has = t.steps[0].done;
    const fin = box.querySelector<HTMLImageElement>(".ct-done")!, cv = box.querySelector("canvas")!;
    fin.hidden = !(done || cake); cv.hidden = done || cake || !has;
    if (!fin.hidden && fin.getAttribute("src") !== itemSrc(r.icon)) fin.src = itemSrc(r.icon);
    fin.classList.toggle("wait", cake && !done);
    box.classList.toggle("empty", !has && !cake);
    const ph = t.steps.find((s) => s.st === "phin");
    box.classList.toggle("drip", !!ph && ph.left !== undefined && ph.by === "phin");
    if (cv.hidden) return;
    const shaken = t.steps.some((s) => s.st === "shaker" && s.done);
    const layers: { color: string; v: number }[] = [], bits: { kind: string; n: number }[] = [];
    let ice = 0, full = 0;
    for (const s of t.steps) {
      full += VOL[s.st] ?? 0;
      const part = s.done ? 1 : s.left !== undefined ? 1 - s.left / s.dur! : 0;
      if (!part) continue;
      if (VOL[s.st]) layers.push({ color: CUP_COLOR[s.st === "phin" ? "coffee" : s.st] ?? "#C98A3A", v: VOL[s.st]! * part });
      if (BITS[s.st]) bits.push({ kind: s.st, n: BITS[s.st]! });
      if (s.st === "ice") ice = 4;
    }
    const k = 0.78 / Math.max(0.35, full);
    for (const l of layers) l.v *= k;
    const mix = shaken ? MIXED[r.id] : undefined, sum = layers.reduce((a, l) => a + l.v, 0);
    paintCup(cv, this.cupPic, { layers: mix ? mix.map(([color, p]) => ({ color, v: p * sum })) : layers, ice, crushed: 0, sealed: false, bits });
  }

  /** Mỗi khung hình: thanh chờ, vòng đang chạy, giờ, tiền. */
  tick(dt: number): void {
    for (const [i, g] of this.c.guests.entries()) {
      const e = this.guestEl[i];
      if (!g || !e) continue;
      const k = g.patience / g.max, bar = e.querySelector<HTMLElement>(".ct-bar i")!;
      { const v = `scaleX(${k.toFixed(2)})`; if (bar.dataset.k !== v) { bar.dataset.k = v; bar.style.transform = v; } }
      e.classList.toggle("low", k < 0.55 && k >= 0.28); e.classList.toggle("rush", k < 0.28 && g.state === "wait");
    }
    this.paintAt -= dt;
    const paint = this.paintAt <= 0; if (paint) this.paintAt = 0.09;
    for (const [i, t] of this.c.trays.entries()) {
      if (!t) continue;
      let any = false;
      t.steps.forEach((s, k) => { if (s.left === undefined) return; any = true; (this.trayEl[i].querySelectorAll<HTMLElement>(".ct-step")[k])?.style.setProperty("--p", String(Math.round((1 - s.left / s.dur!) * 100))); });
      if (any && paint) this.paint(i);
    }
    const t = this.h.top(), look = this.h.look(), key = [t.day, Math.floor(t.minute), t.money, t.rep, look.time, look.rain, look.fest, look.music].join("|");
    this.renderEvents();
    if (key !== this.topKey) {
      this.topKey = key;
      const mm = Math.floor(t.minute), hh = String(Math.floor(mm / 60)).padStart(2, "0") + ":" + String(mm % 60).padStart(2, "0");
      this.clock.textContent = `Ngày ${t.day} · ${hh}`;
      this.money.textContent = t.money; this.rep.textContent = String(t.rep);
      this.renderFest(look.fest); this.renderSinger(look.music); this.renderWaiter();
      this.el.dataset.time = look.time; this.el.dataset.rain = String(look.rain);
      this.clock.parentElement!.querySelector("img")!.src = HUD + (look.rain ? "ic_rain" : look.time === "night" ? "ic_moon" : "ic_sun") + ".png";
      if (!this.c.trays.some(Boolean)) this.renderIdle();
    }
  }
  /** Chỗ khách đứng trên màn hình (để tiền bay lên đúng chỗ). */
  spot(slot: number): { x: number; y: number } { const r = (this.people.children[slot] as HTMLElement).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - r.height * 0.35 }; }
  get moneyEl(): HTMLElement { return this.money.parentElement!; }
  face(g: CounterGuest): string { return faceSrc(g.face); }
}
