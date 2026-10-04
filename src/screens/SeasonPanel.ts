import type { Seasons } from "../core/Seasons";
import { RECIPES } from "../data/items";
import { SEASON_DAYS, seasonsOn } from "../data/seasons";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const ITEMS = import.meta.env.BASE_URL + "art/items/";

/** Lịch mùa (Phase 20): mùa hiện tại, sự kiện đang diễn ra (nhận quà), những gì sắp tới. Mở bằng cách chạm tờ lịch trên màn hình. */
export class SeasonPanel extends Modal {
  constructor(host: HTMLElement, private seasons: Seasons, private claim: () => void) {
    super(host, "Lịch mùa", "Season");
  }

  show(): void {
    this.render();
    this.open();
  }

  render(): void {
    this.body.replaceChildren();
    const s = this.seasons.season;
    const head = el("div", "ss-now " + s.id, this.body);
    head.dataset.season = s.id;
    el("strong", "ss-name", head, s.name);
    el("span", "ss-day", head, seasonsOn() ? `Ngày ${this.seasons.dayInSeason}/${SEASON_DAYS} · năm thứ ${this.seasons.year}` : "");
    el("p", "ss-blurb", head, s.blurb);
    const facts = el("ul", "ss-facts", this.body);
    el("li", "", facts, "Thời tiết: " + s.weather + ".");
    el("li", "", facts, s.rate === 1 ? "Lượng khách: bình thường." : `Lượng khách: ${s.rate > 1 ? "đông hơn" : "ít hơn"} ${Math.round(Math.abs(s.rate - 1) * 100)}%.`);
    const r = RECIPES.find((x) => x.id === s.recipe);
    if (r && seasonsOn()) {
      const row = el("div", "ss-recipe", this.body);
      img(ITEMS + r.icon + ".svg", "ss-icon", row, r.name);
      const t = el("div", "", row);
      el("strong", "", t, "Món của mùa: " + r.name);
      el("span", "", t, "Chỉ bán trong mùa này — khách rất chuộng. Pha ở Quầy hàng như món thường.");
    }

    const e = this.seasons.event;
    if (e) {
      const card = el("div", "ss-event", this.body);
      card.dataset.event = e.id;
      el("strong", "", card, "Đang diễn ra: " + e.name);
      el("span", "", card, e.blurb);
      el("span", "ss-effect", card, e.effect + ". Có đồ trang trí chỉ bán dịp này (bảng Trang trí).");
      const got = this.seasons.giftClaimed(e);
      const b = button("primary", card, got ? "Đã nhận quà" : "Nhận quà: " + e.gift.text, () => this.claim());
      b.dataset.panel = "gift";
      b.disabled = got;
    }

    el("h3", "q-section", this.body, "Sắp tới");
    const list = el("div", "ss-list", this.body);
    for (const u of this.seasons.upcoming) {
      const row = el("div", "ss-row " + u.kind, list);
      el("span", "ss-in", row, u.inDays === 1 ? "Ngày mai" : `Còn ${u.inDays} ngày`);
      const t = el("div", "", row);
      el("strong", "", t, u.name);
      el("span", "", t, u.note);
    }
    el("p", "note", this.body, "Một năm trong game dài 28 ngày: Thu → Đông → Xuân → Hạ, mỗi mùa 7 ngày.");
  }
}
