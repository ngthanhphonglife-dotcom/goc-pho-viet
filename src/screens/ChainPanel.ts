import { CHAIN, MANAGERS, SITES, dishName, manager, site, type Chain, type SiteDef, type SiteId } from "../core/Chain";
import { formatMoney } from "../core/GameState";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

/** Ô chọn (món, quản lý): nền giấy trắng, đang chọn thì viền đỏ. */
const tile = (on: boolean, host: HTMLElement, go: () => void): HTMLButtonElement => { const b = el("button", "ch-tile" + (on ? " on" : ""), host); b.type = "button"; b.addEventListener("click", go); return b; };
const ART = import.meta.env.BASE_URL + "art/";

export interface ChainActs { open(id: SiteId): void; up(id: SiteId): void; visit(id: SiteId): void; mgr(id: SiteId, m: string): void; dish(id: SiteId, d: string): void; answer(p: "a" | "b"): void }

/** Phase 108: bảng Chuỗi quán: chuyện hôm nay, từng quán (quản lý, món chủ lực, nề nếp, ghé thăm, nâng mức), quán sắp mở được. */
export class ChainPanel extends Modal {
  /** Quán đang mở phần chi tiết. */
  private sel: SiteId | null = null;
  constructor(host: HTMLElement, private chain: Chain, private money: () => number, private act: ChainActs) { super(host, "Chuỗi quán", "Chain"); }

  show(sel?: SiteId): void {
    if (sel) this.sel = sel;
    const C = this.chain, money = this.money(), keep = this.isOpen ? this.body.scrollTop : 0;
    if (!this.sel || !C.at(this.sel)) this.sel = C.owned[0] ?? null;
    this.body.replaceChildren();
    if (!C.owned.length) el("p", "note", this.body, "Mở thêm quán ở nơi khác, giao cho quản lý trông. Tiền lời cộng vào sổ mỗi tối.").dataset.chain = "intro";
    else {
      const t = C.settle(), sum = el("div", "ch-sum", this.body); sum.dataset.chain = "sum";
      const cell = (v: string, l: string) => { const c = el("div", "", sum); el("strong", "", c, v); el("span", "", c, l); };
      cell(`${C.open.length}/${SITES.length}`, "quán mở"); cell(String(t?.cups ?? 0), "ly dự kiến"); cell(formatMoney(t?.net ?? 0), "lời dự kiến tối nay");
    }
    const e = C.event;
    if (e) {
      const c = el("div", "ch-event" + (e.pick ? " done" : ""), this.body); c.dataset.chain = "event";
      el("strong", "plan-name", c, `Hôm nay ở ${site(e.site).name.toLowerCase()}`);
      el("p", "", c, e.def.text);
      if (e.pick) el("p", "up-done", c, "✓ " + e.def[e.pick].done);
      else {
        const row = el("div", "ch-acts", c);
        for (const p of ["a", "b"] as const) { const x = e.def[p], b = button(p === "a" ? "primary" : "", row, "", () => this.act.answer(p)); b.dataset.pick = p; el("span", "", b, x.text); if (x.money) el("small", "", b, "−" + formatMoney(-x.money)); b.disabled = !!x.money && money < -x.money; }
        el("p", "note", c, `Chưa chọn thì quản lý tự làm theo cách “${e.def.b.text}”.`);
      }
    }
    for (const d of SITES) { const o = C.at(d.id); if (o) this.owned(d); else this.locked(d); }
    const row = el("div", "modal-actions", this.body);
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
    this.body.scrollTop = keep;
  }

  private shop(d: SiteDef, cls: string): HTMLElement { const c = el("section", "ch-card " + cls, this.body); c.dataset.site = d.id; const h = el("div", "ch-head", c); img(ART + `chain/${d.id}.webp`, "ch-pic", h, d.name); const t = el("div", "up-info", h); el("strong", "plan-name", t, d.name); return c; }

  /** Quán chưa mở: giá, điều kiện. */
  private locked(d: SiteDef): void {
    const why = this.chain.openBlocked(d.id), c = this.shop(d, this.chain.level < d.needRep ? "later" : ""), t = c.querySelector(".up-info") as HTMLElement;
    el("span", "up-tier", t, d.note);
    el("span", "up-tier", t, `Thuê chỗ ${formatMoney(d.rent)} mỗi ngày`);
    if (why) el("span", "up-why", t, why);
    const b = button("primary ch-open", c, `Mở quán · ${formatMoney(d.price)}`, () => this.act.open(d.id)); b.dataset.open = d.id; b.disabled = !!why;
  }

  private owned(d: SiteDef): void {
    const C = this.chain, o = C.at(d.id)!, m = manager(o.mgr), r = C.dayOf(d.id), on = this.sel === d.id, like = C.liking(d.id);
    const c = this.shop(d, "own" + (on ? " on" : "")), t = c.querySelector(".up-info") as HTMLElement;
    el("span", "ch-lv", t, `Mức ${o.level}/${CHAIN.levels}`);
    el("span", "up-tier", t, m ? `${m.name} trông · khoảng ${r.cups} ly, lời ${formatMoney(r.net)}` : "Chưa có quản lý: quán đang đóng").dataset.chain = "line";
    const bar = el("div", "ch-order", t); el("span", "", bar, "Nề nếp"); const tr = el("i", "", bar); el("b", o.order < CHAIN.repFrom ? "low" : "", tr).style.width = Math.round(o.order) + "%";
    if (!on) { const b = button("small ch-more", c, "Quản lý quán", () => this.show(d.id)); b.dataset.more = d.id; return; }
    // món chủ lực
    el("h4", "", c, "Món chủ lực");
    el("p", "note", c, `Tuần này khách thích ${dishName(like)}. Bán đúng món: thêm ${Math.round((CHAIN.taste - 1) * 100)}% số ly.`).dataset.chain = "like";
    const ds = el("div", "ch-dish", c);
    for (const id of C.dishes(d.id)) { const b = tile(o.dish === id, ds, () => this.act.dish(d.id, id)); b.dataset.dish = id; img(ART + `items/${id === "banhmi" ? "food" : "drink"}_${id}.png`, "", b, ""); el("span", "", b, dishName(id)); if (id === like) el("em", "", b, "♥"); }
    // quản lý
    el("h4", "", c, "Quản lý");
    const ms = el("div", "ch-mgr", c);
    for (const x of MANAGERS) {
      const w = C.where(x.id), b = tile(w === d.id, ms, () => this.act.mgr(d.id, x.id)); b.dataset.mgr = x.id;
      const f = el("span", "ch-face", b); img(ART + `counter/g_${x.face}.webp`, "", f, "");
      const q = el("span", "ch-mt", b); el("strong", "", q, x.name); el("small", "", q, x.note); el("small", "", q, `${formatMoney(x.wage)}/ngày` + (w && w !== d.id ? ` · đang ở ${site(w).name.toLowerCase()}` : ""));
    }
    // ghé thăm, nâng mức
    const row = el("div", "ch-acts", c), vw = C.visitBlocked(d.id), uw = C.upBlocked(d.id);
    const v = button("", row, "", () => this.act.visit(d.id)); v.dataset.visit = d.id; v.disabled = !!vw; el("span", "", v, "Ghé thăm"); el("small", "", v, vw ?? `${CHAIN.visit} phút, nề nếp đầy lại`);
    const u = button("primary", row, "", () => this.act.up(d.id)); u.dataset.up = d.id; u.disabled = !!uw;
    el("span", "", u, o.level >= CHAIN.levels ? "Đã lớn nhất" : `Nâng mức ${o.level + 1}`);
    if (o.level < CHAIN.levels) el("small", "", u, uw && uw !== "Chưa đủ tiền" ? `Cần uy tín Lv.${CHAIN.upRep[o.level - 1]}` : `${formatMoney(C.upCost(d.id))} · thêm ${Math.round((CHAIN.size[o.level] / CHAIN.size[o.level - 1] - 1) * 100)}% khách`);
  }
}
