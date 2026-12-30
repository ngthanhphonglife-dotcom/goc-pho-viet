import { summarize, type DayRecord } from "../core/DayStats";
import { itemSrc } from "../data/itemIcons";
import { formatMoney, weekdayOf, type GameStateData } from "../core/GameState";
import { RECIPES } from "../data/items";
import { button, el, img } from "./dom";
import { Modal } from "./screens";
import { APP } from "../core/Delivery";
import type { GoalNow, GoalState, GoalView } from "../core/Goal";

const signed = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + formatMoney(Math.abs(n));

/** Bảng Tổng kết ngày (Phase 10). Trả về "next" (sang ngày mới) hoặc "stay" (bán tiếp — chỉ khi kết thúc sớm). */
export class DaySummaryPanel extends Modal {
  constructor(host: HTMLElement) { super(host, "Tổng kết ngày", "DaySummary"); }

  /** Phase 46: tên, hình của món riêng (bán chạy nhất có thể là món của quán). */
  recipeOf: (id: string) => { icon: string; name: string } = () => ({ icon: "drink_rieng_cf", name: "Món của quán" });
  /** Các khoản phải trả tối nay (tiền trọ, trả góp) — chỉ có vào Chủ Nhật. */
  dues: () => { key: string; label: string; amount: number }[] = () => [];
  /** Tên thương hiệu — hiện trên đầu sổ. */
  brand: () => string = () => "";

  /** Phase 53: có được chọn "Đi chợ đầu mối" không (Boot gắn vào). */
  market: () => boolean = () => false;
  roast: () => boolean = () => false;
  /** Phase 112: mục tiêu hôm nay và các việc gợi ý cho ngày mai (null = tắt). */
  goals: (() => { today: GoalNow | null; offers: GoalView[] }) | null = null;
  /** Mục tiêu đang chọn trên bảng: Boot ghi vào ván khi sang ngày mới. */
  picked: GoalState | null = null;

  show(s: Readonly<GameStateData>, early: boolean): Promise<"next" | "stay" | "market" | "roast"> {
    const d = summarize(s);
    this.body.replaceChildren();
    if (this.brand()) { const b = el("div", "sum-brand", this.body, `Sổ bán hàng · ${this.brand()}`); b.dataset.sum = "brand"; }
    el("strong", "q-title center", this.body, `Ngày ${s.day} · ${weekdayOf(s.day)}`);

    const money = el("div", "sum-money", this.body);
    const line = (label: string, value: string, cls = "", key = "") => {
      const r = el("div", "sum-line " + cls, money);
      if (key) r.dataset.sum = key;
      el("span", "", r, label);
      el("strong", "", r, value);
    };
    line("Doanh thu", formatMoney(d.revenue), "", "revenue");
    line("Tiền tip", formatMoney(d.tips), "", "tips");
    line("Chi phí nguyên liệu", d.cost ? "−" + formatMoney(d.cost) : formatMoney(0), "cost", "cost");
    if (d.upkeep) line("Chi phí cố định (điện nước, vệ sinh)", "−" + formatMoney(d.upkeep), "cost", "upkeep");
    if (d.wage) line("Tiền công người phụ", "−" + formatMoney(d.wage), "cost", "wage");
    if (d.service) line("Phục vụ bàn, đêm nhạc", (d.service > 0 ? "−" : "+") + formatMoney(Math.abs(d.service)), "cost", "service");
    if (d.cart2) {
      line(`Xe thứ hai: ${d.cart2.cups} ly (doanh thu và tip)`, "+" + formatMoney(d.cart2.revenue + d.cart2.tips), "", "cart2");
      line("Giữ xe thứ hai, điện nước", "−" + formatMoney(d.cart2.upkeep), "cost", "cart2-upkeep");
    }
    if (d.chain) line(`Chuỗi quán: ${d.chain.shops} quán, ${d.chain.cups} ly (đã trừ chi phí)`, signed(d.chain.net), d.chain.net < 0 ? "cost" : "", "chain");
    if (d.delivery) {
      line(`Đơn giao hàng ${APP.name}: ${d.delivery.orders} đơn (đã trừ phí ứng dụng)`, "+" + formatMoney(d.delivery.paid), "", "delivery");
      if (d.delivery.failed) line("Đơn bị huỷ vì shipper chờ lâu", String(d.delivery.failed), "cost", "delivery-failed");
    }
    if (d.tables) line(`Khách đứng lại uống: ${d.tables.sat} · gọi thêm ${d.tables.served} ly`, "", "", "tables");   // Phase 51
    if (d.cakes) line(`Bánh ngọt trong tủ: ${d.cakes} phần`, "", "", "cakes");
    if (d.rival) line(`Khách vãng lai sang quán đối diện: ${d.rival} người`, "", "", "rival");   // Phase 56
    line("Lợi nhuận", signed(d.profit), "profit " + (d.profit >= 0 ? "pos" : "neg"), "profit");

    const dues = this.dues();
    if (dues.length) {
      const total = dues.reduce((n, x) => n + x.amount, 0);
      const box = el("div", "sum-money sum-dues", this.body);
      box.dataset.sum = "dues";
      el("strong", "sum-dues-title", box, "Tối nay phải trả");
      for (const x of dues) { const r = el("div", "sum-line cost", box); r.dataset.sum = "due-" + x.key; el("span", "", r, x.label); el("strong", "", r, "−" + formatMoney(x.amount)); }
      if (s.money < total) el("span", "sum-dues-warn", box, `Tiền đang có ${formatMoney(s.money)}, còn thiếu ${formatMoney(total - s.money)}. Phần thiếu sẽ ghi vào Sổ thu chi.`);
    }

    const tiles = el("div", "sum-tiles", this.body);
    const tile = (key: string, value: string, label: string) => {
      const t = el("div", "sum-tile", tiles);
      t.dataset.sum = key;
      el("strong", "", t, value);
      el("span", "", t, label);
    };
    tile("cups", String(d.cups), "ly đã bán");
    tile("satisfaction", d.satisfaction === null ? "—" : d.satisfaction + "%", "khách hài lòng");
    tile("lost", String(d.lost), "khách bỏ đi");
    tile("rep", (d.repDelta > 0 ? "+" : "") + d.repDelta, "uy tín");

    this.goalCard();

    if (d.best) {
      const r = RECIPES.find((x) => x.id === d.best) ?? this.recipeOf(d.best);
      const b = el("div", "sum-best", this.body);
      b.dataset.sum = "best";
      img(itemSrc(r.icon), "", b, r.name);
      el("span", "", b, "Bán chạy nhất: ");
      el("strong", "", b, `${r.name} (${s.today!.byRecipe![d.best]} ly)`);
    }

    // biểu đồ số ly theo giờ (06h–24h)
    this.chart("Số ly theo giờ", "hours", d.byHour.map((v, i) => ({ v, label: i % 3 === 0 ? `${6 + i}h` : "", title: `${6 + i}h: ${v} ly` })), false);
    // lợi nhuận 7 ngày gần nhất (kể cả hôm nay)
    const hist: DayRecord[] = [...(s.history ?? []), d].slice(-7);
    if (hist.length > 1) this.chart("Lợi nhuận các ngày gần đây", "history", hist.map((h) => ({ v: h.profit, label: "N" + h.day, title: `Ngày ${h.day}: ${signed(h.profit)}` })), true);

    el("p", "note", this.body, d.cups === 0 ? "Hôm nay chưa bán được ly nào." : d.profit >= 0 ? "Một ngày có lãi!" : "Nhập nhiều hơn bán, kho đầy cho ngày mai.");

    return new Promise((resolve) => {
      let answered = false;
      const done = (v: "next" | "stay" | "market" | "roast") => { if (answered) return; answered = true; this.onClose = null; this.close(); resolve(v); };
      const row = el("div", "modal-actions", this.body);
      if (early) button("", row, "Bán tiếp", () => done("stay")).dataset.panel = "stay";
      if (this.market()) { const m = button("", row, "Đi chợ đầu mối", () => done("market")); m.dataset.panel = "market"; m.title = "Hàng rẻ và ngon hơn, nhưng quán mở muộn hơn một chút"; }
      if (this.roast()) { const r = button("", row, "Rang cà phê", () => done("roast")); r.dataset.panel = "roast"; r.title = "Hạt xanh rẻ hơn, rang đẹp thì ly pha ngon hơn, nhưng quán mở muộn hơn"; }
      button("primary", row, "Sang ngày mới", () => done("next")).dataset.panel = "next";
      // đóng bằng X: kết thúc sớm = bán tiếp; hết ngày thật = sang ngày mới
      this.onClose = () => done(early ? "stay" : "next");
      this.open();
    });
  }

  /** Phase 112: một việc vừa sức cho ngày mai; không thích thì đổi việc khác. */
  private goalCard(): void {
    this.picked = null;
    const g = this.goals?.();
    if (!g || !g.offers.length) return;
    const box = el("div", "sum-goal", this.body);
    box.dataset.sum = "goal";
    if (g.today) { const t = el("span", "sum-goal-today" + (g.today.done ? " ok" : ""), box, g.today.done ? "✓ Mục tiêu hôm nay đã đạt" : "Mục tiêu hôm nay chưa đạt, mai làm tiếp"); t.dataset.sum = "goal-today"; }
    el("span", "sum-goal-head", box, "Mục tiêu ngày mai");
    const name = el("strong", "", box), why = el("span", "sum-goal-why", box);
    const foot = el("div", "sum-goal-foot", box), gift = el("span", "sum-goal-gift", foot);
    let i = 0;
    const draw = () => {
      const v = g.offers[i];
      this.picked = v.goal;
      box.dataset.goal = v.goal.kind;
      name.textContent = v.title; why.textContent = v.why;
      gift.textContent = `+${formatMoney(v.money)}, +${v.reputation} uy tín`;
    };
    if (g.offers.length > 1) button("", foot, "Đổi việc khác", () => { i = (i + 1) % g.offers.length; draw(); }).dataset.panel = "goal-next";
    draw();
  }

  private chart(title: string, key: string, bars: { v: number; label: string; title: string }[], signedBars: boolean): void {
    const box = el("div", "sum-chart", this.body);
    box.dataset.sum = key;
    el("span", "sum-chart-title", box, title);
    const max = Math.max(1, ...bars.map((b) => Math.abs(b.v)));
    const row = el("div", "sum-bars", box);
    for (const b of bars) {
      const col = el("div", "sum-bar", row);
      col.title = b.title;
      const fill = el("i", signedBars && b.v < 0 ? "neg" : "", col);
      fill.style.height = (b.v === 0 ? 0 : Math.max(6, (Math.abs(b.v) / max) * 100)).toFixed(0) + "%";
      fill.dataset.v = String(b.v);
      el("span", "", col, b.label);
    }
  }
}
