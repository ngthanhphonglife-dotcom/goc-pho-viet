import { DEFAULT_PROFILE, NAME_MAX } from "../core/Achievements";
import { formatClock, formatMoney, weekdayOf, newGameState, type GameStateData } from "../core/GameState";
import { SAVER_OFF, SAVER_ON, saverOn, type SettingsService } from "../core/settings";
import type { Settings } from "../core/settings";
import { ICONS, UI_ART, button, el, img, nextFrame, wait } from "./dom";
import { LANGS, LANG_NAME, type Lang } from "../i18n/lang";
import { sfx } from "../core/Sfx";
import { voice, VOICE_ENABLED } from "../core/Voice";
import { portraitFile } from "../data/portraitIds";

export const TAGLINE = "Những câu chuyện nhỏ từ góc phố thân quen…";

export const TIPS = [
  "Mẹo nhỏ: khách quen thích ghé quầy vào buổi sáng sớm.",
  "Mẹo nhỏ: trời nắng nóng, trà tắc bán chạy hơn cà phê nóng.",
  "Mẹo nhỏ: nhớ ghé tạp hoá Cô Ba nhập đá và sữa trước giờ đông khách.",
  "Mẹo nhỏ: chú Tư sửa xe hay kể chuyện cũ của khu phố Hiên Nhà.",
  "Mẹo nhỏ: uy tín càng cao, càng mở khoá được nhiều khu phố mới.",
  "Mẹo nhỏ: trang trí quầy đẹp giúp khách ở lại lâu hơn.",
];

/** Lớp phủ chuyển cảnh: mờ dần qua màu kem, khoá thao tác trong lúc chuyển. */
export class Fader {
  readonly el: HTMLElement;
  busy = false;
  /** Giảm chuyển động (Phase 23): chuyển cảnh ngay, không mờ dần. */
  instant = false;
  private msg: HTMLElement;
  constructor(host: HTMLElement) {
    this.el = el("div", "fader", host);
    this.msg = el("p", "fader-msg", this.el);
  }
  /** `label`: dòng chữ hiện giữa màn hình khi bước giữa mất thời gian (nạp ảnh phố), để người chơi không tưởng game đứng. */
  async run(between: () => void | Promise<void>, ms = 350, label = ""): Promise<void> {
    if (this.busy) return;
    if (this.instant) ms = 20;
    this.busy = true;
    this.el.classList.add("on");
    await wait(ms);
    this.msg.textContent = label;
    this.el.classList.toggle("msg", !!label);
    await between();
    this.el.classList.remove("msg");
    await nextFrame();
    this.el.classList.remove("on");
    await wait(ms);
    this.busy = false;
  }
}

// ---------------------------------------------------------------- Splash

export class SplashScreen {
  readonly el: HTMLElement;
  constructor(host: HTMLElement) {
    this.el = el("section", "screen splash", host);
    this.el.dataset.screen = "splash";
    img(UI_ART + "logo.png", "logo", this.el, "Góc Phố Việt");
    el("p", "tagline", this.el, TAGLINE);
  }

  /** Hiện 0.6s → giữ 1.2s → ẩn 0.5s; chạm để bỏ qua. */
  async play(): Promise<void> {
    let skip: () => void = () => {};
    const skipped = new Promise<void>((r) => { skip = r; });
    this.el.addEventListener("pointerdown", () => skip(), { once: true });
    await nextFrame();
    this.el.classList.add("in");
    await Promise.race([wait(600 + 1200), skipped]);
    this.el.classList.remove("in");
    this.el.classList.add("out");
    await wait(500);
    this.el.remove();
  }
}

// ---------------------------------------------------------------- Loading

export class LoadingScreen {
  readonly el: HTMLElement;
  private fill: HTMLElement;
  private cart: HTMLElement;
  private pct: HTMLElement;
  private tip: HTMLElement;
  private errorBox: HTMLElement;
  private shown = 0;
  private target = 0;
  private raf = 0;
  /** Các giá trị % đã hiển thị (test kiểm tra chỉ tăng). */
  readonly history: number[] = [];

  constructor(host: HTMLElement) {
    this.el = el("section", "screen loading", host);
    this.el.dataset.screen = "loading";
    img(UI_ART + "logo.png", "logo small", this.el, "Góc Phố Việt");
    const box = el("div", "progress", this.el);
    box.setAttribute("role", "progressbar");
    box.setAttribute("aria-valuemin", "0");
    box.setAttribute("aria-valuemax", "100");
    const track = el("div", "track", box);
    this.fill = el("i", "", track);
    this.cart = el("span", "cart", box);
    img(UI_ART + "load_cart.png", "", this.cart);
    this.pct = el("div", "pct", this.el, "0%");
    this.tip = el("p", "tip", this.el, TIPS[Math.floor(Math.random() * TIPS.length)]);
    this.errorBox = el("div", "load-error", this.el);
    this.errorBox.hidden = true;
    let i = TIPS.indexOf(this.tip.textContent!);
    this.tipTimer = window.setInterval(() => { i = (i + 1) % TIPS.length; this.tip.textContent = TIPS[i]; }, 3500);
  }
  private tipTimer = 0;

  /** Đặt tiến độ thật (0–1). Thanh chạy mượt tới giá trị này, không bao giờ lùi. */
  set(p: number): void {
    this.target = Math.max(this.target, Math.min(1, p));
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  private tick = () => {
    this.raf = 0;
    const diff = this.target - this.shown;
    this.shown = diff < 0.002 ? this.target : this.shown + Math.max(0.004, diff * 0.18);
    this.shown = Math.min(this.shown, this.target);
    const v = Math.round(this.shown * 100);
    this.fill.style.width = this.shown * 100 + "%";
    this.cart.style.left = this.shown * 100 + "%";
    this.pct.textContent = v + "%";
    this.el.querySelector(".progress")!.setAttribute("aria-valuenow", String(v));
    if (this.history[this.history.length - 1] !== v) this.history.push(v);
    if (this.shown < this.target) this.raf = requestAnimationFrame(this.tick);
  };

  /** Chờ thanh hiển thị chạy tới 100%. */
  async finish(): Promise<void> {
    this.set(1);
    while (this.shown < 1) await nextFrame();
    window.clearInterval(this.tipTimer);
    await wait(200);
  }

  showError(retry: () => void): void {
    this.errorBox.hidden = false;
    this.errorBox.replaceChildren();
    el("p", "", this.errorBox, "Không tải được dữ liệu, kiểm tra mạng rồi thử lại.");
    button("primary", this.errorBox, "Thử lại", () => { this.errorBox.hidden = true; retry(); });
  }
}

// ---------------------------------------------------------------- Main menu

export interface MenuActions {
  newGame(): void;
  continueGame(): void;
  settings(): void;
  /** Mở bảng quản lý ván đã lưu (Phase 22). */
  saves?(): void;
}

export class MainMenu {
  readonly el: HTMLElement;
  readonly newBtn: HTMLButtonElement;
  readonly continueBtn: HTMLButtonElement;
  readonly settingsBtn: HTMLButtonElement;
  readonly savesBtn!: HTMLButtonElement;
  private info: HTMLElement;
  private notice: HTMLElement;

  constructor(host: HTMLElement, actions: MenuActions, version: string) {
    this.el = el("section", "screen menu", host);
    this.el.dataset.screen = "menu";
    // Phase 93: nền màn chính là tranh phố chibi (dọc / ngang), đặt trong screens.css
    img(UI_ART + "logo.png", "logo", this.el, "Góc Phố Việt");
    el("p", "tagline", this.el, TAGLINE);
    const col = el("div", "menu-buttons", this.el);
    this.newBtn = button("primary big", col, "Chơi mới", actions.newGame);
    this.newBtn.dataset.menu = "new";
    this.continueBtn = button("big", col, "Tiếp tục", actions.continueGame);
    this.continueBtn.dataset.menu = "continue";
    this.info = el("span", "sub", this.continueBtn);
    // Phase 22: "Ván đã lưu" nằm cùng hàng với "Cài đặt" để cột nút không cao thêm
    const row = el("div", "menu-row", col);
    this.savesBtn = button("big", row, "Ván đã lưu", () => actions.saves?.());
    this.savesBtn.dataset.menu = "saves";
    this.settingsBtn = button("big", row, "Cài đặt", actions.settings);
    this.settingsBtn.dataset.menu = "settings";
    this.notice = el("p", "notice", this.el);
    this.notice.hidden = true;
    el("p", "version", this.el, "Phiên bản " + version);
  }

  /** Cập nhật nút Tiếp tục theo save hiện có. */
  setSave(save: GameStateData | null, corrupt = false, slot = 1): void {
    this.continueBtn.disabled = !save;
    this.continueBtn.setAttribute("aria-disabled", String(!save));
    this.info.textContent = save ? `${slot > 1 ? "Ô " + slot + " · " : ""}Ngày ${save.day} · ${formatMoney(save.money)}` : "Chưa có ván chơi";
    this.notice.hidden = !corrupt;
    this.notice.textContent = corrupt ? "Dữ liệu lưu bị lỗi và không khôi phục được. Hãy bắt đầu ván mới." : "";
  }
}

// ---------------------------------------------------------------- Modal panels

/** 0.101.95: tên bảng → tranh banner đầu bảng (public/art/sync). */
const MODAL_BANNER: Record<string, string> = { Chill: "ban_chill", Fair: "ban_fair", Law: "ban_law", Plans: "ban_plan", Offices: "ban_office", Season: "ban_season", Mentor: "ban_mentor", Arcs: "ban_story" };

/**
 * 0.105.1: chữ trong nút luôn nằm gọn giữa khung. Chữ dài thì thu nhẹ cho vừa một dòng (tối đa 22%); vẫn dài thì cho xuống hàng
 * nhưng thu tới khi không chạm mép trên, dưới. Chỉ đụng tới nút đang bị chật, còn lại giữ nguyên.
 */
function fitButtons(root: HTMLElement): void {
  const range = document.createRange();
  // bảng đang phóng ra (scale) thì kích thước đo được nhỏ hơn thật: chia lại theo tỉ lệ
  const text = (b: HTMLElement) => { range.selectNodeContents(b); const r = range.getBoundingClientRect(), k = b.getBoundingClientRect().width / b.offsetWidth || 1; return { width: r.width / k, height: r.height / k }; };
  const all = [...root.querySelectorAll<HTMLElement>(".btn:not(.x)")].filter((b) => b.offsetParent && b.childElementCount <= 1 && b.textContent!.trim());
  for (const b of all) if (b.style.fontSize || b.style.whiteSpace) { b.style.fontSize = ""; b.style.whiteSpace = ""; }
  const room = (b: HTMLElement) => { const c = getComputedStyle(b); return { w: b.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), h: b.clientHeight, fs: parseFloat(c.fontSize) }; };
  const tight = all.map((b) => ({ b, t: text(b), r: room(b) })).filter(({ t, r }) => t.height > r.fs * 1.75 || t.width > r.w - 3);
  for (const { b, r } of tight) {
    const lo = Math.max(9, r.fs * 0.78);
    b.style.whiteSpace = "nowrap";
    let fs = r.fs, ok = false;
    for (let i = 0; i < 6 && fs >= lo - 0.01; i++) {
      b.style.fontSize = fs + "px";
      const w = text(b).width;
      if (w <= r.w - 3) { ok = true; break; }
      fs = fs <= lo ? 0 : Math.max(lo, Math.min(fs * 0.97, fs * ((r.w - 4) / w)));
    }
    if (ok) continue;
    b.style.whiteSpace = ""; b.style.fontSize = "";
    for (let f = r.fs, i = 0; i < 8; i++) {
      const c = b.clientHeight, h = text(b).height;
      if (h <= c * 0.74 || f <= lo) break;
      f = Math.max(lo, f * 0.94); b.style.fontSize = f + "px";
    }
  }
}

export abstract class Modal {
  readonly el: HTMLElement;
  protected card: HTMLElement;
  protected body: HTMLElement;
  private keyHandler = (e: KeyboardEvent) => { if (e.key === "Escape") this.close(); };

  constructor(host: HTMLElement, title: string, name: string) {
    this.el = el("div", "overlay modal", host);
    this.el.dataset.name = name;
    this.el.hidden = true;
    this.el.addEventListener("click", (e) => { if (e.target === this.el) this.close(); });
    this.card = el("div", "card", this.el);
    this.card.setAttribute("role", "dialog");
    this.card.setAttribute("aria-modal", "true");
    const head = el("div", "head", this.card);
    el("span", "", head, title);
    const x = el("button", "btn x", head, "X");
    x.type = "button";
    x.setAttribute("aria-label", "Đóng");
    x.addEventListener("click", () => this.close());
    // 0.101.95: tranh banner chibi đầu bảng (chỉ màn dọc; màn ngang ẩn để khỏi tốn chỗ)
    const ban = MODAL_BANNER[name];
    if (ban) { const im = el("img", "modal-banner", this.card) as HTMLImageElement; im.src = import.meta.env.BASE_URL + "art/sync/" + ban + ".png"; im.alt = ""; im.draggable = false; }
    this.body = el("div", "modal-body", this.card);
    // 0.101.82: chơi ngang, nội dung hơi dài hơn khung thì thu nhỏ vừa đủ để hiện đủ, khỏi kéo
    new MutationObserver(() => this.scheduleFit()).observe(this.body, { childList: true, subtree: true, characterData: true });
  }

  private fitRaf = 0;
  private onResizeFit = () => this.scheduleFit();
  protected scheduleFit(): void {
    if (this.fitRaf || this.el.hidden) return;
    this.fitRaf = requestAnimationFrame(() => { this.fitRaf = 0; this.fit(); this.fitTitle(); fitButtons(this.body); });
  }
  /** Tên bảng dài trên máy nhỏ: thu chữ cho vừa một dòng (tối đa 25%) thay vì xuống hàng chạm mép dải. */
  private fitTitle(): void {
    const t = this.card.querySelector<HTMLElement>(".head > span");
    if (!t) return;
    t.style.fontSize = "";
    const fs = parseFloat(getComputedStyle(t).fontSize);
    for (let f = 0.96; f >= 0.75 && t.clientHeight > parseFloat(getComputedStyle(t).fontSize) * 1.9; f -= 0.04) t.style.fontSize = fs * f + "px";
  }
  /** Màn ngang thấp: thu cỡ (qua biến --u của thân bảng) tới tối đa 22% nếu như vậy là hết phải kéo; dài hơn nữa thì giữ cỡ thường và cho cuộn. */
  fit(): void {
    const b = this.body;
    const reset = () => { b.style.removeProperty("--u"); b.style.removeProperty("--fs-min"); b.style.removeProperty("--tap-min"); };
    reset();
    if (this.el.hidden || this.el.classList.contains("brew-full") || !window.matchMedia("(min-aspect-ratio: 6/5)").matches) return;
    let f = 1;
    for (let i = 0; i < 6; i++) {
      if (b.scrollHeight - b.clientHeight <= 2) return;
      if (f <= 0.741) { reset(); return; }   // đã thu hết mức mà vẫn dài: giữ cỡ thường, cho cuộn
      f = Math.max(0.74, f * (b.clientHeight / b.scrollHeight) * 0.99);
      b.style.setProperty("--u", `calc(var(--base-u) * ${f.toFixed(3)})`);
      b.style.setProperty("--fs-min", `${Math.max(9, 11 * f).toFixed(1)}px`);
      b.style.setProperty("--tap-min", `${Math.max(30, 34 * f).toFixed(1)}px`);
    }
    if (b.scrollHeight - b.clientHeight > 2) reset();
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  /** Mẹo lần đầu (Phase 25): Boot cho biết bảng `name` có mẹo chưa xem hay không. */
  static tip: ((name: string) => string | null) | null = null;

  /** Phase 62: hẹn giờ ẩn của lần đóng trước — mở lại ngay thì huỷ, kẻo bảng vừa mở bị ẩn mất (máy chậm, khung hình thưa). */
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  open(): void {
    if (this.hideTimer !== null) { clearTimeout(this.hideTimer); this.hideTimer = null; }
    if (this.el.hidden) {
      sfx.play("open");
      this.card.querySelector(".tip")?.remove();
      const text = Modal.tip?.(this.el.dataset.name ?? "");
      if (text) {
        const tip = el("div", "tip");
        tip.dataset.tip = this.el.dataset.name ?? "";
        el("span", "tip-text", tip, text);
        const ok = el("button", "tip-ok", tip, "Đã hiểu");
        ok.type = "button";
        ok.addEventListener("click", () => tip.remove());
        this.card.insertBefore(tip, this.body);
      }
    }
    this.el.hidden = false;
    document.addEventListener("keydown", this.keyHandler);
    window.addEventListener("resize", this.onResizeFit);
    requestAnimationFrame(() => { this.el.classList.add("open"); this.scheduleFit(); });
  }

  /** Gọi khi bảng bị đóng bằng nút X / Esc / chạm nền. */
  protected onClose: (() => void) | null = null;

  close(): void {
    if (this.el.hidden) return;
    const cb = this.onClose;
    this.onClose = null;
    cb?.();
    if (this.el.hidden) return;
    document.removeEventListener("keydown", this.keyHandler);
    window.removeEventListener("resize", this.onResizeFit);
    if (this.el.classList.contains("open")) sfx.play("close");
    this.el.classList.remove("open");
    if (this.hideTimer !== null) clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => { this.hideTimer = null; if (!this.el.classList.contains("open")) this.el.hidden = true; }, 180);
  }
}

export class NewGamePanel extends Modal {
  private warn: HTMLElement;
  private startBtn: HTMLButtonElement;
  private onStart: (profile: { name: string; shop: string; gender: "m" | "f" }) => void = () => {};
  private gender: "m" | "f" = "m";
  private genderBtns: HTMLButtonElement[] = [];
  private fields: Record<"name" | "shop", HTMLInputElement> = {} as never;

  constructor(host: HTMLElement) {
    super(host, "Chơi mới", "NewGamePanel");
    const s = newGameState();
    const rows: [string, string, string][] = [
      ["icon_calendar", "Ngày", `Ngày ${s.day} · ${weekdayOf(s.day)}`],
      ["icon_weather_sun", "Giờ mở quầy", formatClock(s.minuteOfDay)],
      ["icon_money", "Vốn ban đầu", formatMoney(s.money)],
      ["icon_star", "Uy tín", String(s.reputation)],
    ];
    const list = el("div", "start-values", this.body);
    for (const [ic, label, value] of rows) {
      const r = el("div", "sv-row", list);
      img(ICONS + ic + ".svg", "icon", r);
      el("span", "sv-label", r, label);
      el("strong", "sv-value", r, value);
    }
    el("p", "intro", this.body, "Bạn nghỉ việc văn phòng, dồn tiền tiết kiệm mua một chiếc xe cà phê cũ và bắt đầu lại từ con số 0 ở góc phố Hiên Nhà.");
    // Phase 29: chọn nhân vật nam / nữ
    const g = el("div", "ng-gender", this.body);
    for (const [v, label, look] of [["m", "Nam giới", "player"], ["f", "Nữ giới", "player_f"]] as const) {
      const b = el("button", "", g);
      b.type = "button";
      b.dataset.gender = v;
      img(import.meta.env.BASE_URL + "art/chars/" + portraitFile(look), "", b, label);
      el("span", "", b, label);
      b.addEventListener("click", () => this.pickGender(v));
      this.genderBtns.push(b);
    }
    // Phase 25: đặt tên ngay từ đầu (đổi lại được trong Túi đồ › Hồ sơ)
    const names = el("div", "ng-names", this.body);
    for (const [key, label, value] of [["name", "Tên của bạn", DEFAULT_PROFILE.name], ["shop", "Tên thương hiệu", DEFAULT_PROFILE.shop]] as const) {
      const row = el("label", "pf-field", names);
      el("span", "", row, label);
      const input = el("input", "pf-input", row);
      input.type = "text";
      input.maxLength = NAME_MAX;
      input.placeholder = value;
      input.dataset.field = key;
      input.setAttribute("aria-label", label);
      input.autocomplete = "off";
      this.fields[key] = input;
    }
    this.warn = el("p", "warn", this.body, "Ván đang chơi sẽ bị thay thế bằng ván mới.");
    const row = el("div", "modal-actions", this.body);
    button("", row, "Huỷ", () => this.close()).dataset.panel = "cancel";
    this.startBtn = button("primary", row, "Bắt đầu", () => { this.close(); this.onStart({ name: this.fields.name.value, shop: this.fields.shop.value, gender: this.gender }); });
    this.startBtn.dataset.panel = "start";
  }

  private pickGender(v: "m" | "f"): void { this.gender = v; for (const b of this.genderBtns) b.classList.toggle("on", b.dataset.gender === v); }

  show(hasSave: boolean, onStart: (profile: { name: string; shop: string; gender: "m" | "f" }) => void): void {
    this.onStart = onStart;
    this.pickGender("m");
    this.fields.name.value = "";
    this.fields.shop.value = "";
    this.warn.hidden = !hasSave;
    this.startBtn.querySelector(".t")!.textContent = hasSave ? "Bắt đầu lại" : "Bắt đầu";
    this.open();
  }
}

export class SettingsPanel extends Modal {
  private toMenu: HTMLButtonElement;
  private voiceNote!: HTMLElement;
  private repaintVoice: () => void = () => {};
  private onMenu: (() => void) | null = null;
  private onSave: (() => void) | null = null;
  /** Người chơi chọn ngôn ngữ khác (Boot lưu game rồi tải lại trang). */
  onLang: ((lang: Lang) => void) | null = null;
  private saveBtn!: HTMLButtonElement;
  private replayBtn!: HTMLButtonElement;
  private benchBtn!: HTMLButtonElement;
  /** Đo hiệu năng (chỉ có khi đang trong game). */
  onBench: (() => void) | null = null;
  /** Chơi lại phần hướng dẫn (chỉ có khi đang trong game). */
  onReplay: (() => void) | null = null;

  constructor(host: HTMLElement, settings: SettingsService) {
    super(host, "Cài đặt", "SettingsPanel");
    const slider = (label: string, key: "music" | "sfx" | "ambience") => {
      const r = el("label", "set-row set-l", this.body);
      el("span", "set-label", r, label);
      const input = el("input", "range", r);
      input.type = "range";
      input.min = "0";
      input.max = "100";
      input.step = "5";
      input.dataset.setting = key;
      const out = el("output", "set-value", r);
      settings.subscribe((s) => { input.value = String(s[key]); out.textContent = s[key] + "%"; input.style.setProperty("--v", s[key] + "%"); });
      input.addEventListener("input", () => settings.set({ [key]: Number(input.value) }));
    };
    slider("Âm nhạc", "music");
    slider("Hiệu ứng", "sfx");
    slider("Âm môi trường", "ambience");
    const r = el("label", "set-row set-l", this.body);
    el("span", "set-label", r, "Rung");
    const sw = el("input", "switch", r);
    sw.type = "checkbox";
    sw.setAttribute("role", "switch");
    sw.dataset.setting = "vibration";
    settings.subscribe((s) => { sw.checked = s.vibration; });
    sw.addEventListener("change", () => { settings.set({ vibration: sw.checked }); settings.haptic(30); });
    // giọng nhân vật
    const vr = el("div", "set-row", this.body);
    el("span", "set-label", vr, "Giọng nói");
    const seg = el("div", "seg", vr);
    const opts: ["tts" | "off", string][] = [["tts", "Tiếng Việt"], ["off", "Tắt"]];
    const NOTE_OK = "\"Tiếng Việt\": nhân vật nói lời thoại bằng tiếng Việt, mỗi người một giọng (dùng giọng đọc tiếng Việt của máy).";
    const NOTE_NO = "\"Tiếng Việt\": nhân vật nói lời thoại bằng tiếng Việt, mỗi người một giọng (giọng có sẵn trong game). Máy cài thêm giọng đọc tiếng Việt thì giọng sẽ tự nhiên hơn.";
    const btns = opts.map(([v, label]) => {
      const b = el("button", "seg-btn", seg, label);
      b.type = "button";
      b.dataset.voice = v;
      b.addEventListener("click", () => {
        settings.set({ voice: v });
        if (v !== "off") voice.say("coba", "Chào con, hôm nay bán đắt nghen!");
      });
      return b;
    });
    const paint = () => {
      const eff = voice.mode();
      btns.forEach((b) => b.classList.toggle("on", b.dataset.voice === eff));
      this.voiceNote.textContent = settings.value.voice === "tts" && !voice.ttsAvailable ? NOTE_NO : NOTE_OK;
    };
    this.voiceNote = el("p", "note", this.body, NOTE_OK);
    if (!VOICE_ENABLED) { vr.hidden = true; this.voiceNote.hidden = true; } // lồng tiếng tạm tắt
    settings.subscribe(paint);
    this.repaintVoice = paint;
    // cỡ nút trên màn hình chơi
    const hr = el("div", "set-row", this.body);
    el("span", "set-label", hr, "Cỡ nút");
    const hseg = el("div", "seg", hr);
    const hbtns = ([["s", "Nhỏ"], ["m", "Vừa"], ["l", "Lớn"]] as const).map(([v, label]) => {
      const b = el("button", "seg-btn", hseg, label);
      b.type = "button";
      b.dataset.hud = v;
      b.addEventListener("click", () => settings.set({ hud: v }));
      return b;
    });
    settings.subscribe((s) => hbtns.forEach((b) => b.classList.toggle("on", b.dataset.hud === s.hud)));
    // ---- Phase 23: nhóm chọn một trong vài mức + công tắc ----
    const choose = <K extends keyof Settings>(label: string, key: K, opts: [Settings[K], string][], hint = "") => {
      const row = el("div", "set-row", this.body);
      el("span", "set-label", row, label);
      const box = el("div", "seg", row);
      const bs = opts.map(([v, text]) => {
        const b = el("button", "seg-btn", box, text);
        b.type = "button";
        b.dataset[key as string] = String(v);
        b.addEventListener("click", () => settings.set({ [key]: v } as Partial<Settings>));
        return [b, v] as const;
      });
      settings.subscribe((s) => bs.forEach(([b, v]) => b.classList.toggle("on", s[key] === v)));
      if (hint) el("p", "note set-hint", this.body, hint);
    };
    const toggle = (label: string, key: "contrast" | "reduceMotion" | "colorblind" | "autoQuality" | "showFps" | "lite", hint: string) => {
      const row = el("label", "set-row", this.body);
      el("span", "set-label", row, label);
      const sw = el("input", "switch", row);
      sw.type = "checkbox";
      sw.setAttribute("role", "switch");
      sw.dataset.setting = key;
      settings.subscribe((s) => { sw.checked = s[key]; });
      sw.addEventListener("change", () => settings.set({ [key]: sw.checked }));
      el("p", "note set-hint", this.body, hint);
    };
    el("h3", "q-section set-sec", this.body, "Hiển thị");
    choose("Chất lượng hình", "quality", [["low", "Thấp"], ["med", "Vừa"], ["high", "Cao"]], "Máy nóng hoặc giật thì chọn Thấp: hình bớt nét, bớt hiệu ứng, đỡ tốn pin.");
    choose("Khung hình", "fps", [[30, "30"], [60, "60"]], "30 khung hình mỗi giây đỡ tốn pin hơn.");
    // Phase 27: tự chọn mức hình theo sức máy; người chơi tự bấm chọn mức thì tắt chế độ tự động
    toggle("Tự chỉnh theo máy", "autoQuality", "Khi game chạy giật, tự hạ chất lượng hình một bậc cho mượt.");
    for (const b of this.body.querySelectorAll<HTMLElement>("[data-quality]")) b.addEventListener("click", () => settings.set({ autoQuality: false }));
    toggle("Chế độ nhẹ", "lite", "Cho máy yếu: phố bớt người, bớt xe, không có cánh hoa bay.");   // Phase 61
    toggle("Hiện số khung hình", "showFps", "Hiện số khung hình mỗi giây ở góc màn hình.");
    this.benchBtn = button("", this.body, "Đo hiệu năng máy này", () => { this.close(); this.onBench?.(); });
    this.benchBtn.dataset.panel = "benchmark";
    this.benchBtn.classList.add("set-bench");
    el("h3", "q-section set-sec", this.body, "Trợ năng");
    choose("Cỡ chữ", "text", [[0, "Thường"], [1, "Lớn"], [2, "Rất lớn"]], "Chữ trong các bảng và hội thoại.");
    toggle("Tương phản cao", "contrast", "Chữ đậm hơn, viền rõ hơn, nền bảng không trong suốt.");
    toggle("Giảm chuyển động", "reduceMotion", "Bỏ hiệu ứng trượt, mờ dần và cánh hoa bay.");
    toggle("Hỗ trợ mù màu", "colorblind", "Thêm hoa văn và ký hiệu ở những chỗ đang phân biệt bằng màu xanh lá – đỏ.");
    // 0.102.1: công tắc duy nhất về máy nóng / hao pin hiện trong bảng cơ bản
    const pw = el("label", "set-row set-l set-saver", this.body);
    el("span", "set-label", pw, "Tiết kiệm pin");
    const psw = el("input", "switch", pw);
    psw.type = "checkbox";
    psw.setAttribute("role", "switch");
    psw.dataset.setting = "saver";
    settings.subscribe((s) => { psw.checked = saverOn(s); });
    psw.addEventListener("change", () => settings.set(psw.checked ? SAVER_ON : SAVER_OFF));
    const pwNote = el("p", "note set-hint set-l set-saver-hint", this.body, "Bật khi máy nóng hoặc giật: hình bớt nét, phố bớt người và xe.");
    const langHead = el("h3", "q-section set-sec set-h-lang", this.body, "Ngôn ngữ / Language");
    // 0.33.1: bảng Cài đặt chỉ giữ phần cơ bản (âm thanh, rung, ngôn ngữ, các nút); phần còn lại ẩn đi
    if (!sessionStorage.getItem("gpv.test.fullset")) {
      for (let n = hr as Element | null; n && n !== langHead; n = n.nextElementSibling) if (n !== pw && n !== pwNote) (n as HTMLElement).classList.add("set-extra");
      this.body.dataset.basic = "1";
    }
    {
      const row = el("div", "set-row set-lang", this.body);
      el("span", "set-label", row, "Ngôn ngữ");
      const box = el("div", "seg", row);
      box.dataset.notr = "1";
      for (const v of LANGS) {
        const b = el("button", "seg-btn", box, LANG_NAME[v]);
        b.lang = v;
        b.type = "button";
        b.dataset.lang = v;
        b.addEventListener("click", () => { if (settings.value.lang !== v) this.onLang?.(v); });
        settings.subscribe((s) => b.classList.toggle("on", s.lang === v));
      }
      el("p", "note set-hint", this.body, "Đổi ngôn ngữ sẽ lưu rồi tải lại game. Biển hiệu trên phố và tên riêng vẫn là tiếng Việt.");
    }
    // 0.101.44: liên kết ra trang web giới thiệu (mở bằng trình duyệt của máy; không gửi dữ liệu nào đi)
    {
      el("h3", "q-section set-sec set-h-about", this.body, "Về game");
      const links = el("div", "modal-actions set-links", this.body);
      const SITE = "https://ngthanhphonglife-dotcom.github.io/goc-pho-viet-site/";
      for (const [id, label, path] of [["site", "Trang web", ""], ["support", "Hỗ trợ", "support.html"], ["privacy", "Riêng tư", "privacy.html"]] as const) {
        button("", links, label, () => { window.open(SITE + path, "_blank", "noopener"); }).dataset.panel = "link-" + id;
      }
    }
    const actions = el("div", "modal-actions", this.body);
    this.saveBtn = button("", actions, "Lưu game", () => this.onSave?.());
    this.saveBtn.dataset.panel = "save-now";
    this.replayBtn = button("", actions, "Xem lại hướng dẫn", () => { this.close(); this.onReplay?.(); });
    this.replayBtn.dataset.panel = "replay-tutorial";
    this.toMenu = button("", actions, "Về Menu", () => { this.close(); this.onMenu?.(); });
    this.toMenu.dataset.panel = "to-menu";
    button("primary", actions, "Đóng", () => this.close()).dataset.panel = "close";
  }

  /** onMenu = null: đang ở Menu (ẩn nút Về Menu). */
  show(onMenu: (() => void) | null, onSave: (() => void) | null = null): void {
    this.onMenu = onMenu;
    this.onSave = onSave;
    this.toMenu.hidden = !onMenu;
    this.saveBtn.hidden = !onSave;
    this.replayBtn.hidden = !onMenu || !this.onReplay;
    this.benchBtn.hidden = !onMenu || !this.onBench;
    this.repaintVoice(); // danh sách giọng của máy nạp chậm → kiểm tra lại mỗi lần mở
    this.open();
  }
}
