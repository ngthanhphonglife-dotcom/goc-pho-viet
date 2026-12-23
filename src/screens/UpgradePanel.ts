import { formatMoney } from "../core/GameState";
import { itemSrc } from "../data/itemIcons";
import { MAX_TIER, STALL_NAMES, UPGRADES, type UpgradeId, type Upgrades } from "../core/Upgrades";
import { button, el, img } from "./dom";
import { Modal } from "./screens";


/** Bảng Nâng cấp quầy (Phase 12). */
export class UpgradePanel extends Modal {
  constructor(host: HTMLElement, private up: Upgrades, private money: () => number, private onBuy: (id: UpgradeId) => void, private onPlans: () => void = () => {}, private onCafe: () => void = () => {}) { super(host, "Nâng cấp quầy", "Upgrade"); }

  show(): void {
    this.body.replaceChildren();
    const lv = this.up.stallLevel;
    const head = el("div", "up-head", this.body);
    head.dataset.up = "stall";
    el("strong", "up-stall", head, `Quầy Lv.${lv} — ${STALL_NAMES[lv]}`);
    el("span", "up-hint", head, lv >= 4 ? "Quầy đã ở cấp cao nhất!" : `Nâng cả 4 hạng mục lên mức ${lv} để quầy lên Lv.${lv + 1}`);
    el("span", "up-money", head, "Đang có: " + formatMoney(this.money())).dataset.up = "money";
    const list = el("div", "up-list", this.body);
    for (const u of UPGRADES) {
      const t = this.up.tier(u.id), cost = this.up.nextCost(u.id), why = this.up.blocked(u.id);
      const c = el("div", "up-card" + (why === "max" ? " max" : ""), list);
      c.dataset.upgrade = u.id;
      img(itemSrc(u.icon), "up-icon", c, u.name);
      const info = el("div", "up-info", c);
      const h = el("div", "up-name", info);
      el("strong", "", h, u.name);
      const pips = el("span", "up-pips", h);
      pips.dataset.tier = String(t);
      for (let i = 1; i <= MAX_TIER; i++) el("i", i <= t ? "on" : "", pips);
      el("span", "up-tier", info, u.tiers[t] + (t ? " · " + u.effect(t) : ""));
      if (cost !== null) el("span", "up-next", info, `Lên "${u.tiers[t + 1]}": ${u.effect(t + 1)}`);
      if (why === "rep" || why === "money" || why === "paper") el("span", "up-why", info, this.up.blockedText(u.id));
      if (cost === null) el("span", "up-done", c, "✓ Tối đa");
      else {
        const b = button("primary", c, formatMoney(cost), () => this.onBuy(u.id));
        b.dataset.buy = u.id;
        b.disabled = why !== null;
      }
    }
    const cafe = button("", this.body, "Dịch vụ quán: phục vụ bàn, tủ bánh, đêm nhạc, đặt tiệc ›", () => { this.close(); this.onCafe(); });
    cafe.dataset.panel = "cafe";
    cafe.classList.add("up-plans");
    const plans = button("", this.body, "Kế hoạch lớn: người phụ bán, góp sức cho phố ›", () => { this.close(); this.onPlans(); });
    plans.dataset.panel = "plans";
    plans.classList.add("up-plans");
    const row = el("div", "modal-actions", this.body);
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
