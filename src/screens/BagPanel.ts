import { tr } from "../i18n";
import { itemSrc } from "../data/itemIcons";
import { ACHIEVEMENTS, NAME_MAX, type Achievements } from "../core/Achievements";
import type { Business } from "../core/Business";
import type { Decor } from "../core/Decor";
import { formatMoney } from "../core/GameState";
import { levelInfo } from "../core/Reputation";
import { STALL_NAMES } from "../core/Upgrades";
import { DECOR, STYLES } from "../data/decor";
import { INGREDIENTS, QUALITY, READY_MAX, ingShown } from "../data/items";
import { button, el, framedPortrait, img } from "./dom";
import { Modal } from "./screens";
import type { Papers } from "../core/Papers";
import { renderPapers } from "./OfficePanels";
import { portraitFile } from "../data/portraitIds";

const DECOR_ART = import.meta.env.BASE_URL + "art/decor/";
const CHARS = import.meta.env.BASE_URL + "art/chars/";
export type BagTab = "bag" | "profile" | "achievements" | "papers" | "album";
const TABS: [BagTab, string][] = [["bag", "Túi đồ"], ["profile", "Hồ sơ"], ["achievements", "Thành tựu"], ["papers", "Giấy tờ"], ["album", "Sổ ảnh"]];

/** Túi đồ · Hồ sơ người chơi · Thành tựu (Phase 16) — ba thẻ trong một bảng. */
export class BagPanel extends Modal {
  /** Chân dung chủ quầy theo giới tính (Phase 29). */
  playerLook: () => string = () => "player";
  /** Lý do ra bán cà phê (cốt truyện) — hiện trong Hồ sơ. */
  motive: () => string = () => "";
  /** Phase 58: trang Sổ ảnh (Boot gắn vào; null = tắt). */
  album: ((page: HTMLElement) => void) | null = null;
  private tab: BagTab = "bag";
  constructor(host: HTMLElement, private biz: Business, private decor: Decor, private ach: Achievements, private onRename: () => void,
    private papers: Papers | null = null, private goOffices: () => void = () => {}) { super(host, "Túi đồ", "Bag"); }

  show(tab: BagTab = this.tab): void {
    this.tab = tab;
    this.body.replaceChildren();
    const seg = el("div", "seg bag-tabs", this.body);
    for (const [id, label] of TABS) {
      if (id === "papers" && !this.papers) continue;
      if (id === "album" && !this.album) continue;
      const b = el("button", "seg-btn" + (id === tab ? " on" : ""), seg, label);
      b.type = "button";
      b.dataset.tab = id;
      b.addEventListener("click", () => this.show(id));
    }
    const page = el("div", "bag-page", this.body);
    page.dataset.page = tab;
    if (tab === "bag") this.bag(page);
    else if (tab === "profile") this.profile(page);
    else if (tab === "papers" && this.papers) renderPapers(page, this.papers, () => { this.close(); this.goOffices(); });
    else if (tab === "album" && this.album) this.album(page);
    else this.achievements(page);
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }

  private cell(grid: HTMLElement, src: string, name: string, qty: string, key: string, dim = false): void {
    const c = el("div", "inv-cell" + (dim ? " out" : ""), grid);
    c.dataset.bag = key;
    img(src, "inv-icon", c, name);
    el("strong", "inv-name", c, name);
    el("span", "inv-qty", c, qty);
  }

  private bag(page: HTMLElement): void {
    el("h3", "q-section", page, "Nguyên liệu");
    let grid = el("div", "inv-grid", page);
    for (const i of INGREDIENTS.filter(ingShown)) this.cell(grid, itemSrc(i.icon), i.name, `${this.biz.stock(i.id)} ${i.unit}`, "ing:" + i.id, this.biz.stock(i.id) <= 0);
    el("h3", "q-section", page, `Ly pha sẵn (${this.biz.ready.length}/${READY_MAX})`);
    if (!this.biz.ready.length) el("p", "note", page, "Khay đang trống.");
    else {
      grid = el("div", "inv-grid", page);
      this.biz.ready.forEach((c, k) => { const r = this.biz.recipe(c.recipe); this.cell(grid, itemSrc(r.icon), r.name, QUALITY[c.quality], "cup:" + k); });
    }
    const owned = DECOR.filter((d) => this.decor.owned(d.id) > 0);
    el("h3", "q-section", page, "Đồ trang trí");
    if (!owned.length) el("p", "note", page, "Chưa có món nào — mua ở bảng Trang trí.");
    else {
      grid = el("div", "inv-grid", page);
      for (const d of owned) this.cell(grid, DECOR_ART + d.id + ".png", d.name, `Kho ${this.decor.inStock(d.id)} · Đặt ${this.decor.placedCount(d.id)}`, "decor:" + d.id);
    }
    el("h3", "q-section", page, "Kiểu quầy đã có");
    el("p", "bag-styles", page, STYLES.filter((s) => this.decor.hasStyle(s.id)).map((s) => s.name + (this.decor.style === s.id ? " (đang dùng)" : "")).join(" · "));
  }

  private profile(page: HTMLElement): void {
    const m = this.ach.metrics, p = this.ach.profile;
    const head = el("div", "pf-head", page);
    framedPortrait(CHARS + portraitFile(this.playerLook()), "fr-portrait", head, "Chủ quán");
    const t = el("div", "pf-names", head);
    for (const [key, label, value] of [["name", "Tên của bạn", p.name], ["shop", "Tên thương hiệu", p.shop]] as const) {
      const row = el("label", "pf-field", t);
      el("span", "", row, label);
      const input = el("input", "pf-input", row);
      input.type = "text";
      input.maxLength = NAME_MAX;
      input.value = value;
      input.dataset.field = key;
      input.setAttribute("aria-label", label);
      input.addEventListener("change", () => { const next = this.ach.rename({ [key]: input.value }); input.value = next[key]; this.onRename(); });
    }
    if (this.motive()) { const mv = el("p", "pf-motive", page, `Vì sao ra bán cà phê: ${tr(this.motive())}`); mv.dataset.field = "motive"; }
    const rows: [string, string, string][] = [
      ["days", "Ngày mở quán", "Ngày " + m.days],
      ["rep", "Uy tín", `Lv.${m.repLevel} — ${levelInfo(m.repLevel).name}`],
      ["stall", "Quầy", `Lv.${m.stallLevel} — ${STALL_NAMES[m.stallLevel]}`],
      ["cups", "Số ly đã bán", String(m.cups)],
      ["revenue", "Tổng doanh thu", formatMoney(m.revenue)],
      ["tips", "Tiền tip đã nhận", formatMoney(m.tips)],
      ["happy", "Khách hài lòng", String(m.happy)],
      ["lost", "Khách bỏ đi", String(m.lost)],
      ["perfect", "Ly Tuyệt hảo đã bán", String(m.perfect)],
      ["hearts", "Tim thân thiết", `${m.hearts} ♥`],
      ["stories", "Câu chuyện đã nghe", `${m.stories}/24`],
      ["quests", "Nhiệm vụ đã xong", String(m.quests)],
      ["ach", "Thành tựu", `${this.ach.unlocked.length}/${ACHIEVEMENTS.length}`],
    ];
    const list = el("div", "pf-stats", page);
    for (const [key, label, value] of rows) {
      const r = el("div", "sv-row", list);
      r.dataset.stat = key;
      el("span", "sv-label", r, label);
      el("strong", "", r, value);
    }
  }

  private achievements(page: HTMLElement): void {
    el("p", "intro", page, `Đã đạt ${this.ach.unlocked.length}/${ACHIEVEMENTS.length} thành tựu. Đạt được là nhận thưởng ngay.`).dataset.ach = "count";
    const list = el("div", "ach-list", page);
    // đã đạt lên trước, rồi tới cái gần xong nhất
    const sorted = [...ACHIEVEMENTS].sort((a, b) => Number(this.ach.has(b.id)) - Number(this.ach.has(a.id)) || this.ach.progress(b) / b.target - this.ach.progress(a) / a.target);
    for (const a of sorted) {
      const got = this.ach.has(a.id), cur = this.ach.progress(a);
      const c = el("div", "ach-card" + (got ? " got" : ""), list);
      c.dataset.ach = a.id;
      el("span", "ach-cup", c, got ? "🏆" : "🔒");
      const t = el("div", "ach-info", c);
      el("strong", "", t, a.title);
      const money = a.key === "revenue";
      el("span", "ach-desc", t, `${a.desc} · ${got ? "đã nhận" : "thưởng"} +${formatMoney(a.reward)}`);
      if (!got) {
        const bar = el("div", "daily-bar", t);
        el("i", "", bar).style.width = Math.round((cur / a.target) * 100) + "%";
        el("span", "ach-prog", t, money ? `${formatMoney(cur)} / ${formatMoney(a.target)}` : `${cur}/${a.target}`);
      }
    }
  }
}
