import { formatMoney } from "../core/GameState";
import { ADDS, ADD_ORDER, BASES, SPECIAL, STYLES, buildRecipe, fairPrice, styleOk, suggestName, taste, type Add, type Base, type Specials, type Style } from "../core/Specials";
import { costOf } from "../data/economy";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const ITEMS = import.meta.env.BASE_URL + "art/items/";
const ING: Record<Add, string> = { condensed: "ing_condensed", milk: "ing_milk", sugar: "ing_sugar", kumquat: "ing_kumquat", peach: "ing_peach" };
const BASE_ICON: Record<Base, string> = { cf: "ing_beans", cfnhe: "ing_beans", tra: "ing_tea" };

interface Draft { base: Base; adds: Add[]; style: Style; name: string; named: boolean; price: number; priced: boolean; id?: string }

/** Phase 46: bảng Món của quán — danh sách món riêng (pha thử, ghi lên bảng phấn, sửa, bỏ) và chỗ phối món mới. */
export class SpecialsPanel extends Modal {
  private draft: Draft | null = null;
  constructor(host: HTMLElement, private sp: Specials, private act: { tryBrew: (id: string) => void; changed: () => void; toast: (t: string) => void }) { super(host, "Món của quán", "Specials"); }

  show(): void { this.draft = null; this.render(); this.open(); }

  /** Mở thẳng chỗ phối món (sửa món `id` nếu có). */
  edit(id?: string): void {
    const d = id ? this.sp.get(id) : undefined;
    this.draft = d ? { base: d.base, adds: [...d.adds], style: d.style, name: d.name, named: true, price: d.price, priced: true, id } : { base: "cf", adds: ["condensed"], style: "da", name: "", named: false, price: 0, priced: false };
    this.render();
    this.open();
  }

  render(): void {
    this.body.replaceChildren();
    if (this.draft) { this.renderEditor(this.draft); return; }
    const why = this.sp.blocked;
    el("p", "intro", this.body, `Tự phối món riêng từ đồ trên quầy pha, đặt tên, định giá, pha thử một ly rồi ghi lên bảng phấn. Tối đa ${SPECIAL.slots} món.`);
    if (why) el("p", "up-why center", this.body, why).dataset.sp = "why";
    const list = el("div", "menu-list", this.body);
    for (const d of this.sp.list) {
      const r = this.sp.recipe(d.id)!, t = taste(d), cost = costOf(r);
      const c = el("div", "menu-card sp-card", list);
      c.dataset.special = d.id;
      img(ITEMS + r.icon + ".svg", "menu-icon", c, d.name);
      const info = el("div", "menu-info", c);
      const h = el("div", "menu-head", info);
      el("strong", "", h, d.name).dataset.notr = "1";
      el("span", "menu-price", h, formatMoney(d.price));
      el("span", "sp-stars", info, "★".repeat(t.stars) + "☆".repeat(5 - t.stars)).dataset.stars = String(t.stars);
      el("span", "menu-needs", info, [BASES[d.base], ...d.adds.map((a) => ADDS[a]), STYLES[d.style]].join(" · "));
      el("span", "menu-cost", info, `Vốn ${formatMoney(cost)} · lãi ${formatMoney(d.price - cost)} mỗi ly · đã bán ${d.sold ?? 0} ly`);
      el("span", "sp-status", info, d.onMenu ? "Đang ghi trên bảng phấn" : d.tried ? "Đã pha thử, chưa ghi lên bảng phấn" : "Chưa pha thử").dataset.status = d.onMenu ? "menu" : d.tried ? "tried" : "new";
      const acts = el("div", "sp-acts", c);
      const tb = button(d.tried ? "" : "primary", acts, "Pha thử", () => { this.close(); this.act.tryBrew(d.id); });
      tb.dataset.sp = "try";
      const mb = button(d.tried && !d.onMenu ? "primary" : "", acts, d.onMenu ? "Xoá khỏi bảng phấn" : "Ghi lên bảng phấn", () => {
        const on = !d.onMenu, w = this.sp.setMenu(d.id, on);
        if (w) this.act.toast(w); else { this.act.toast(on ? `Đã ghi ${d.name} lên bảng phấn! Khách sẽ gọi thử.` : `Đã xoá ${d.name} khỏi bảng phấn.`); this.act.changed(); }
        this.render();
      });
      mb.dataset.sp = "menu";
      mb.disabled = !d.tried;
      button("", acts, "Sửa", () => this.edit(d.id)).dataset.sp = "edit";
      button("", acts, "Bỏ món", () => { this.sp.remove(d.id); this.act.toast(`Đã bỏ món ${d.name}.`); this.act.changed(); this.render(); }).dataset.sp = "remove";
    }
    if (!this.sp.list.length) el("p", "note", this.body, "Chưa có món riêng nào.");
    const row = el("div", "modal-actions", this.body);
    const nb = button("primary", row, "Phối món mới", () => this.edit());
    nb.dataset.sp = "new";
    nb.disabled = !!why || this.sp.list.length >= SPECIAL.slots;
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
  }

  private renderEditor(dr: Draft): void {
    const t = taste(dr), sug = suggestName(dr);
    const name = dr.named ? dr.name : sug;
    const r = buildRecipe({ id: "_", name, price: 0, base: dr.base, adds: dr.adds, style: dr.style });
    const cost = costOf(r), fair = fairPrice(cost, t.stars);
    if (!dr.priced) dr.price = fair;
    const chip = (box: HTMLElement, key: string, val: string, label: string, icon: string | null, on: boolean, ok: boolean, fn: () => void) => {
      const b = button(on ? "primary" : "", box, "", fn);
      b.dataset[key] = val;
      if (icon) img(ITEMS + icon + ".svg", "", b);
      el("span", "", b, label);
      b.disabled = !ok;
      b.setAttribute("aria-pressed", String(on));
    };
    el("h3", "q-section", this.body, "1. Nền");
    const bases = el("div", "sp-chips", this.body);
    for (const b of ["cf", "cfnhe", "tra"] as Base[]) chip(bases, "base", b, BASES[b], BASE_ICON[b], dr.base === b, true, () => { dr.base = b; if (!styleOk(b, dr.style)) dr.style = "da"; this.render(); });
    el("h3", "q-section", this.body, "2. Thêm vị (chọn nhiều)");
    const adds = el("div", "sp-chips", this.body);
    for (const a of ADD_ORDER) chip(adds, "add", a, ADDS[a], ING[a], dr.adds.includes(a), true, () => { dr.adds = dr.adds.includes(a) ? dr.adds.filter((x) => x !== a) : ADD_ORDER.filter((x) => x === a || dr.adds.includes(x)); this.render(); });
    el("h3", "q-section", this.body, "3. Kiểu");
    const styles = el("div", "sp-chips", this.body);
    for (const s of ["da", "lac", "dabao", "nong"] as Style[]) chip(styles, "style", s, STYLES[s], null, dr.style === s, styleOk(dr.base, s), () => { dr.style = s; this.render(); });
    // nếm thử
    const box = el("div", "sp-taste", this.body);
    box.dataset.sp = "taste";
    el("strong", "sp-stars", box, "★".repeat(t.stars) + "☆".repeat(5 - t.stars)).dataset.stars = String(t.stars);
    const ul = el("ul", "sp-notes", box);
    for (const n of t.notes.length ? t.notes : [{ t: "Vị bình thường, không có gì đặc biệt.", bad: false }]) el("li", n.bad ? "bad" : "", ul, n.t);
    el("span", "menu-cost", box, `Vốn ${formatMoney(cost)} mỗi ly · giá phải chăng khoảng ${formatMoney(fair)}`);
    // tên, giá
    el("h3", "q-section", this.body, "4. Tên món");
    const inp = el("input", "sp-name", this.body) as HTMLInputElement;
    inp.type = "text";
    inp.maxLength = SPECIAL.nameMax;
    inp.value = name;
    inp.placeholder = sug;
    inp.dataset.sp = "name";
    inp.addEventListener("input", () => { dr.name = inp.value; dr.named = inp.value.trim().length > 0; });
    el("h3", "q-section", this.body, "5. Giá bán");
    const pr = el("div", "sp-price", this.body);
    const rng = el("input", "", pr) as HTMLInputElement;
    rng.type = "range"; rng.min = String(SPECIAL.priceMin); rng.max = String(SPECIAL.priceMax); rng.step = "1000"; rng.value = String(dr.price);
    rng.dataset.sp = "price";
    const pv = el("strong", "", pr, formatMoney(dr.price));
    const hint = el("span", "sp-hint", this.body, "");
    const hintText = () => { const over = dr.price - fair; hint.textContent = over >= 8000 ? "Đắt quá, ít người gọi và khách uống xong không vui." : over > 2000 ? "Hơi đắt, ít người gọi hơn." : over < -4000 ? "Rẻ, khách gọi nhiều nhưng lãi mỏng." : "Giá vừa phải."; hint.dataset.level = over >= 8000 ? "bad" : over > 2000 ? "warn" : "ok"; };
    hintText();
    rng.addEventListener("input", () => { dr.price = Number(rng.value); dr.priced = true; pv.textContent = formatMoney(dr.price); hintText(); });
    const row = el("div", "modal-actions", this.body);
    button("primary", row, dr.id ? "Lưu thay đổi" : "Lưu món", () => {
      const res = this.sp.save({ name: dr.named ? inp.value : sug, price: dr.price, base: dr.base, adds: dr.adds, style: dr.style }, dr.id);
      if ("why" in res) { this.act.toast(res.why); return; }
      this.act.toast(dr.id ? "Đã sửa món. Pha thử lại một ly rồi ghi lên bảng phấn nhé." : "Đã lưu món mới! Pha thử một ly rồi ghi lên bảng phấn.");
      this.act.changed();
      this.draft = null;
      this.render();
    }).dataset.sp = "save";
    button("", row, "Quay lại", () => { this.draft = null; this.render(); }).dataset.sp = "back";
  }
}
