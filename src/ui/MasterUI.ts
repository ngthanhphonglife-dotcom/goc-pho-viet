import { ACTIONS, type ActionId } from "../core/actions";
import { checkInDue } from "../core/CheckIn";
import { formatClock, formatMoney, weekdayOf, type GameState, type GameStateData } from "../core/GameState";

const ICON_BASE = import.meta.env.BASE_URL + "art/icons/";

type Handler = (id: ActionId) => boolean | void;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, parent?: HTMLElement, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

function icon(name: string, parent: HTMLElement, alt = ""): HTMLImageElement {
  const img = el("img", "icon", parent);
  img.src = ICON_BASE + name + ".svg";
  img.alt = alt;
  img.draggable = false;
  img.decoding = "async";
  return img;
}

/**
 * Master UI (Phase 0): TopHUD, QuestPanel, RightActionMenu, BottomNavigation, popup placeholder, toast.
 * DOM + CSS + SVG → luôn sắc nét. Dữ liệu lấy từ GameState; nút phát sự kiện qua onAction().
 */
export class MasterUI {
  readonly root: HTMLElement;
  readonly buttons = new Map<ActionId, HTMLButtonElement>();
  private handlers: Handler[] = [];
  private refs!: {
    day: HTMLElement; weekday: HTMLElement; clock: HTMLElement;
    weatherIcon: HTMLImageElement; weatherLabel: HTMLElement; weatherTemp: HTMLElement; weatherBox: HTMLElement; energy: HTMLButtonElement; energyFill: HTMLElement;
    money: HTMLElement; reputation: HTMLElement; quests: HTMLElement;
  };
  private overlay!: HTMLElement;
  private popup!: { title: HTMLElement; icon: HTMLImageElement; tag: HTMLElement; body: HTMLElement; close: HTMLButtonElement; x: HTMLButtonElement };
  private toastEl!: HTMLElement;
  private toastTimer = 0;
  private lastFocus: HTMLElement | null = null;
  openAction: ActionId | null = null;
  /** Chạm vào số tiền trên HUD. */
  onWallet: (() => void) | null = null;

  constructor(host: HTMLElement, readonly state: GameState) {
    this.root = el("div", "safe-area", host);
    this.root.dataset.name = "SafeArea";
    this.buildTopHud();
    this.buildQuestPanel();
    this.buildRightMenu();
    this.buildBottomNav();
    this.buildPopup(host);
    this.toastEl = el("div", "toast", host.parentElement ?? this.root);   // 0.101.106: nằm trên mọi bảng, trước đây bị bảng đang mở che mất
    this.toastEl.setAttribute("role", "status");
    state.subscribe((s) => this.render(s));
  }

  /** Phase sau đăng ký xử lý nút. Trả về true = đã xử lý, không mở popup placeholder. */
  onAction(fn: Handler): void {
    this.handlers.push(fn);
  }

  invoke(id: ActionId): void {
    for (const h of this.handlers) if (h(id) === true) return;
    this.showPlaceholder(id);
  }

  // ------------------------------------------------------------------ build

  private button(id: ActionId, cls: string, parent: HTMLElement): HTMLButtonElement {
    const b = el("button", "btn " + cls, parent);
    b.type = "button";
    b.dataset.action = id;
    b.setAttribute("aria-label", ACTIONS[id].label);
    b.addEventListener("click", () => this.invoke(id));
    // hiệu ứng nhấn cho cảm ứng (iOS không luôn bật :active)
    b.addEventListener("pointerdown", () => b.classList.add("pressed"));
    for (const ev of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(ev, () => b.classList.remove("pressed"));
    this.buttons.set(id, b);
    return b;
  }

  private buildTopHud(): void {
    const top = el("div", "top-hud", this.root);
    top.dataset.name = "TopHUD";

    const cal = el("div", "panel calendar", top);
    cal.dataset.name = "CalendarPanel";
    for (const left of ["27%", "73%"]) {
      const r = el("i", "ring", cal);
      r.style.left = `calc(${left} - 9 * var(--u))`;
    }
    const head = el("div", "head fit", cal);
    const day = el("span", "", head);
    const weekday = el("div", "weekday fit", cal);
    const clock = el("div", "clock fit", cal);
    // Phase 49: thanh sức khoẻ dưới đồng hồ, chạm để mở Phòng trọ
    const energy = el("button", "energy", cal) as HTMLButtonElement;
    energy.type = "button";
    energy.dataset.name = "EnergyBar";
    energy.setAttribute("aria-label", "Sức khoẻ");
    energy.hidden = true;
    const energyFill = el("i", "", energy);
    energy.addEventListener("click", (e) => { e.stopPropagation(); this.onEnergy?.(); });   // không mở Lịch mùa của ô lịch

    const weather = this.button("weather", "panel weather", top);
    weather.dataset.name = "WeatherPanel";
    const wIcon = icon("icon_weather_sun", weather);
    const wt = el("div", "txt", weather);
    const wLabel = el("div", "label fit", wt);
    const wTemp = el("div", "temp fit", wt);

    const money = el("div", "panel pill money", top);
    money.dataset.name = "MoneyPanel";
    icon("icon_money", money);
    const mVal = el("div", "value fit", money);
    // Phase 30: chạm vào số tiền → mở Sổ thu chi
    mVal.dataset.action = "wallet";
    mVal.setAttribute("role", "button");
    mVal.addEventListener("click", () => this.onWallet?.());
    const add = this.button("addMoney", "add-money", money);
    add.textContent = "+";

    const rep = el("div", "panel pill reputation", top);
    rep.dataset.name = "ReputationPanel";
    icon("icon_star", rep, "Uy tín");
    const rVal = el("div", "value fit", rep);

    const set = this.button("settings", "settings-btn", top);
    set.dataset.name = "SettingsButton";
    icon("icon_settings", set);

    const quest = el("div", "panel quest", this.root);
    quest.dataset.name = "QuestPanel";
    const ring = el("i", "ring", quest);
    ring.style.left = "calc(36 * var(--u))";
    const qt = el("div", "title", quest);
    icon("icon_quest_scroll", qt);
    el("span", "fit", qt, "Nhiệm vụ chính");
    // 0.33.1: chạm vào tiêu đề để đổi cách hiện — gọn (chỉ tiêu đề) → nhiệm vụ chính → đủ (thêm nhiệm vụ phụ trong ngày)
    const tog = el("button", "quest-toggle", quest);
    tog.type = "button";
    tog.dataset.action = "quest-toggle";
    tog.setAttribute("aria-label", "Thu gọn hoặc mở rộng bảng nhiệm vụ");
    const cycle = () => { this.setQuestMode(this.questMode === "mini" ? "main" : this.questMode === "main" ? "full" : "mini"); };
    tog.addEventListener("click", cycle);
    qt.addEventListener("click", cycle);
    this.questEl = quest;
    this.questToggle = tog;
    const rows = el("div", "", quest);

    this.refs = { day, weekday, clock, weatherIcon: wIcon, weatherLabel: wLabel, weatherTemp: wTemp, weatherBox: weather, energy, energyFill, money: mVal, reputation: rVal, quests: rows };
  }

  private buildQuestPanel(): void {
    /* nội dung dòng nhiệm vụ dựng trong render() theo GameState */
  }

  private buildRightMenu(): void {
    const menu = el("nav", "right-menu", this.root);
    menu.dataset.name = "RightActionMenu";
    menu.setAttribute("aria-label", "Menu phải");
    (["map", "quests", "inventory", "shop"] as ActionId[]).forEach((id, i) => {
      const b = this.button(id, "rbtn", menu);
      b.style.top = `calc(${8 + i * 176} * var(--u))`;
      icon(ACTIONS[id].icon, b);
      el("span", "lbl fit", b, ACTIONS[id].label);
    });
  }

  private buildBottomNav(): void {
    const nav = el("nav", "panel bottom-nav", this.root);
    nav.dataset.name = "BottomNavigation";
    nav.setAttribute("aria-label", "Thanh điều hướng");
    for (const x of [18.5, 81.5]) {
      const d = el("i", "divider", nav);
      d.style.left = x + "%";
    }
    const slots: [ActionId, number, number][] = [["stall", 1.8, 18.2], ["ingredients", 18.8, 35], ["upgrade", 65, 81.2], ["decorate", 81.8, 98.2]];
    for (const [id, x0, x1] of slots) {
      const b = this.button(id, "nbtn", nav);
      b.style.left = x0 + "%";
      b.style.width = x1 - x0 + "%";
      icon(ACTIONS[id].icon, b);
      el("span", "lbl fit", b, ACTIONS[id].label);
    }
    const sell = this.button("sell", "sell-btn", nav);
    sell.dataset.name = "SellButton";
    icon("icon_sell", sell);
    el("span", "lbl fit", sell, "Bán hàng");
  }

  private buildPopup(host: HTMLElement): void {
    const ov = el("div", "overlay", host);
    ov.hidden = true;
    ov.dataset.name = "PlaceholderPanel";
    ov.addEventListener("click", (e) => { if (e.target === ov) this.closePlaceholder(); });
    const card = el("div", "card", ov);
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    const head = el("div", "head", card);
    const title = el("span", "fit", head);
    title.id = "popup-title";
    card.setAttribute("aria-labelledby", "popup-title");
    const x = el("button", "btn x", head, "X");
    x.type = "button";
    x.setAttribute("aria-label", "Đóng");
    x.addEventListener("click", () => this.closePlaceholder());
    const big = el("div", "big", card);
    const ic = icon("icon_map", big);
    const tag = el("div", "tag", card);
    const body = el("div", "body", card);
    el("div", "note", card, "Tính năng đang được xây dựng");
    const close = el("button", "btn close", card, "Đóng");
    close.type = "button";
    close.addEventListener("click", () => this.closePlaceholder());
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !ov.hidden) this.closePlaceholder(); });
    this.overlay = ov;
    this.popup = { title, icon: ic, tag, body, close, x };
  }

  // ------------------------------------------------------------------ popup / toast

  private hideTimer = 0;

  showPlaceholder(id: ActionId): void {
    const a = ACTIONS[id];
    this.openAction = id;
    this.popup.title.textContent = a.title;
    this.popup.icon.src = ICON_BASE + a.icon + ".svg";
    this.popup.tag.textContent = "Sẽ có ở " + a.phase;
    this.popup.body.textContent = a.description;
    this.lastFocus = document.activeElement as HTMLElement | null;
    if (this.hideTimer) { window.clearTimeout(this.hideTimer); this.hideTimer = 0; }   // Phase 62: mở lại ngay sau khi đóng thì không bị ẩn mất
    this.overlay.hidden = false;
    requestAnimationFrame(() => this.overlay.classList.add("open"));
    this.popup.close.focus({ preventScroll: true });
  }

  closePlaceholder(): void {
    if (this.overlay.hidden) return;
    this.openAction = null;
    this.overlay.classList.remove("open");
    this.hideTimer = window.setTimeout(() => { this.hideTimer = 0; if (!this.overlay.classList.contains("open")) this.overlay.hidden = true; }, 180);
    this.lastFocus?.focus?.({ preventScroll: true });
  }

  get placeholderOpen(): boolean {
    return !this.overlay.hidden && this.openAction !== null;
  }

  get placeholderTitle(): string {
    return this.popup.title.textContent ?? "";
  }

  toast(message: string, ms = 1800): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add("show");
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove("show"), ms);
  }

  // ------------------------------------------------------------------ render

  private questKey = "";
  private questEl!: HTMLElement;
  private questToggle!: HTMLElement;
  /** Cách hiện bảng nhiệm vụ: "mini" = chỉ tiêu đề, "main" = nhiệm vụ chính (mặc định), "full" = thêm nhiệm vụ phụ trong ngày. Nhớ theo máy. */
  /** Boot gắn: tạo bộ nhiệm vụ phụ của hôm nay nếu chưa có. */
  needDaily: (() => void) | null = null;
  /** Phase 63: có nhiệm vụ (hằng ngày / sự kiện) đã xong chờ nhận thưởng không. */
  hasReward: (() => boolean) | null = null;
  /** Phase 112: mục tiêu hôm nay, hiện vào dòng còn trống khi chỉ có một nhiệm vụ chính. */
  goal: (() => { title: string; current: number; target: number; done: boolean } | null) | null = null;
  /** Phase 49: chạm thanh sức khoẻ. */
  onEnergy: (() => void) | null = null;
  questMode: "mini" | "main" | "full" = (() => { try { const v = localStorage.getItem("gpv.questbox"); return v === "mini" || v === "full" ? v : "main"; } catch { return "main"; } })();
  private lastState: Parameters<MasterUI["render"]>[0] | null = null;
  setQuestMode(m: "mini" | "main" | "full"): void {
    this.questMode = m;
    try { localStorage.setItem("gpv.questbox", m); } catch { /* bỏ qua */ }
    this.questKey = "";
    if (this.lastState) this.render(this.lastState);
  }

  private lastText = new WeakMap<HTMLElement, string>();
  private lastEnergy = -1;
  private render(s: Readonly<GameStateData>): void {
    const r = this.refs;
    // 0.102.1: chỉ chạm vào chữ khi chữ đổi thật, và chỉ đo lại đúng ô vừa đổi (trước đây mỗi phút trong game là đo lại cả màn hình)
    const changed: HTMLElement[] = [];
    const put = (e: HTMLElement, text: string) => { if (this.lastText.get(e) === text) return; this.lastText.set(e, text); e.textContent = text; changed.push(e); };
    put(r.day, "Ngày " + s.day);
    put(r.weekday, weekdayOf(s.day));
    put(r.clock, formatClock(s.minuteOfDay));
    const wsrc = ICON_BASE + "icon_weather_" + (["rain", "cloud", "moon"].includes(s.weather.icon) ? s.weather.icon : "sun") + ".svg";
    if (r.weatherIcon.dataset.src !== wsrc) { r.weatherIcon.dataset.src = wsrc; r.weatherIcon.src = wsrc; }
    r.weatherIcon.alt = s.weather.label;
    put(r.weatherLabel, s.weather.label);
    put(r.weatherTemp, s.weather.temperatureC + "°C");
    r.weatherBox.classList.toggle("alert", !!s.weather.alert);
    // Phase 63: chấm đỏ trên nút Nhiệm vụ khi hôm nay chưa điểm danh hoặc có thưởng chưa nhận
    const qb = this.buttons.get("quests");
    if (qb) qb.classList.toggle("dot", checkInDue(s) || !!this.hasReward?.());
    const hp = s.health;   // Phase 49
    r.energy.hidden = !hp;
    if (hp) { const e = Math.round(hp.energy); if (this.lastEnergy !== e) { this.lastEnergy = e; r.energyFill.style.width = e + "%"; r.energy.dataset.tier = e < 15 ? "exhausted" : e < 40 ? "tired" : "fit"; r.energy.title = `Sức khoẻ ${e}/100`; } }   // Phase 47: có bản tin thời tiết lớn
    put(r.money, formatMoney(s.money));
    put(r.reputation, String(s.reputation));

    // chỉ dựng lại danh sách nhiệm vụ khi dữ liệu nhiệm vụ đổi (đồng hồ chạy mỗi phút không đụng tới)
    this.lastState = s;
    // nhiệm vụ phụ được tạo khi cần (sang ngày mới chưa ai mở sổ thì chưa có) — nhờ Boot tạo rồi đọc lại
    if (this.questMode === "full" && (!s.daily || s.daily.day !== s.day)) this.needDaily?.();
    const dq = this.state.value.daily;
    const side = this.questMode === "full" && dq && dq.day === s.day ? dq.items.slice(0, 3) : [];
    const goal = this.questMode !== "mini" && s.quests.length < 2 ? this.goal?.() ?? null : null;
    const qkey = JSON.stringify([this.questMode, goal, s.quests.slice(0, 2), side.map((d) => [d.id, d.current, d.claimed])]);
    if (qkey === this.questKey) { for (const e of changed) if (e.classList.contains("fit")) fitOne(e); return; }
    this.questKey = qkey;
    r.quests.replaceChildren();
    const mainN = this.questMode === "mini" ? 0 : Math.min(2, s.quests.length);
    this.questEl.dataset.mode = this.questMode;
    this.questToggle.textContent = this.questMode === "mini" ? "▾" : this.questMode === "main" ? "+" : "▴";
    // chiều cao bảng theo nội dung: gọn 74, mỗi dòng 74, thêm 46 cho tiêu đề "Nhiệm vụ phụ"
    this.questEl.style.height = `calc(${this.questMode === "mini" ? 74 : 74 + Math.max(2, mainN) * 74 + (side.length ? 46 + side.length * 74 : 0)} * var(--u))`;
    if (this.questMode === "mini") {
      const q = s.quests[0];
      if (q && q.target > 0) { const sum = el("span", "quest-sum", r.quests, `${Math.min(q.current, q.target)}/${q.target}`); sum.dataset.quest = "summary"; }
    }
    if (side.length) {
      el("span", "quest-sub", r.quests, "Nhiệm vụ phụ hôm nay").style.top = `calc(${72 + Math.max(2, mainN) * 74} * var(--u))`;
      side.forEach((d, i) => {
        const done = d.current >= d.target;
        const row = el("div", "qrow side" + (done ? " done" : ""), r.quests);
        row.style.top = `calc(${72 + Math.max(2, mainN) * 74 + 46 + i * 74} * var(--u))`;
        row.dataset.daily = d.id;
        const box = el("span", "box", row);
        icon("icon_check", box);
        el("span", "qtitle fit", row, d.title);
        el("span", "qprog", row, d.target >= 1000 ? `${Math.round((100 * Math.min(d.current, d.target)) / d.target)}%` : `${Math.min(d.current, d.target)}/${d.target}`);
        const bar = el("span", "bar", row);
        el("i", "", bar).style.width = (100 * Math.min(1, d.current / d.target)).toFixed(1) + "%";
      });
    }
    s.quests.slice(0, mainN).forEach((q, i) => {
      const counted = q.target > 0;
      const checked = q.done || q.tracked || (counted && q.current >= q.target);
      const row = el("div", "qrow" + (counted ? "" : " no-count") + (checked ? " done" : ""), r.quests);
      row.style.top = `calc(${i === 0 ? 72 : 146} * var(--u))`;
      row.dataset.quest = q.id;
      const box = el("span", "box", row);
      icon("icon_check", box);
      el("span", "qtitle fit", row, q.title);
      if (counted) {
        el("span", "qprog", row, `${Math.min(q.current, q.target)}/${q.target}`);
        const bar = el("span", "bar", row);
        const fill = el("i", "", bar);
        fill.style.width = (100 * Math.min(1, q.current / q.target)).toFixed(1) + "%";
      }
    });
    if (goal) {
      const row = el("div", "qrow goal" + (goal.done ? " done" : ""), r.quests);
      row.style.top = `calc(${mainN ? 146 : 72} * var(--u))`;
      row.dataset.goal = goal.done ? "done" : "open";
      icon("icon_check", el("span", "box", row));
      el("span", "qtitle fit", row, goal.title);
      el("span", "qprog", row, goal.target >= 1000 ? `${Math.floor((100 * goal.current) / goal.target)}%` : `${goal.current}/${goal.target}`);
      el("i", "", el("span", "bar", row)).style.width = (100 * goal.current / goal.target).toFixed(1) + "%";
    }
    fitTexts(this.root);
  }
}

/** Co cỡ chữ để vừa khung một dòng (giống Auto Size của TextMeshPro), tối thiểu 60%. */
export function fitTexts(scope: HTMLElement): void {
  scope.querySelectorAll<HTMLElement>(".fit").forEach(fitOne);
}
function fitOne(e: HTMLElement): void {
  e.style.fontSize = "";
  const base = parseFloat(getComputedStyle(e).fontSize);
  let size = base;
  let guard = 0;
  while (e.scrollWidth > e.clientWidth + 0.5 && size > base * 0.6 && guard++ < 30) {
    size *= 0.95;
    e.style.fontSize = size + "px";
  }
}
