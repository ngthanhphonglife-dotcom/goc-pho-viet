import { REG, REGULARS, TIER_NAME, type Regulars } from "../core/Regulars";
import { itemSrc } from "../data/itemIcons";
import { button, el, framedPortrait, img } from "./dom";
import { Modal } from "./screens";
import { portraitFile } from "../data/portraitIds";

const CHARS = import.meta.env.BASE_URL + "art/chars/";

/** Phase 45: Sổ tay khách quen — ai hay ghé, món ruột, thân tới đâu, ai sẽ dẫn bạn tới. */
export class RegularsPanel extends Modal {
  /** Phase 59: tin mới của khách quen (đổi việc, chuyển nhà…). */
  news: (id: string) => string | null = () => null;
  constructor(host: HTMLElement, private reg: Regulars, private recipe: (id: string) => { name: string; icon: string; open: boolean }) { super(host, "Sổ tay khách quen", "Regulars"); }

  show(): void {
    this.body.replaceChildren();
    const R = this.reg;
    el("p", "intro", this.body, `Ghé quán ${REG.visits} lần là thành khách quen. Khách quen chỉ nói "Như mọi khi nha!": nhớ đúng món ruột thì thân hơn, boa nhiều hơn, và họ dẫn bạn tới.`).dataset.regulars = "intro";
    const list = el("div", "fr-list", this.body);
    for (const d of REGULARS) {
      const s = R.get(d.id), open = R.unlocked(d.id);
      const c = el("div", "fr-card rg-card" + (open ? "" : " locked"), list);
      c.dataset.regular = d.id;
      const head = el("div", "fr-head", c);
      if (!open) {
        el("div", "fr-portrait rg-unknown", head, "?");
        const t = el("div", "fr-headtxt", head);
        el("strong", "", t, "Chưa quen");
        const by = REGULARS.find((x) => x.brings === d.id);
        el("span", "fr-next", t, by ? `${by.name} sẽ dẫn một người bạn tới khi đủ thân.` : "Chưa ai giới thiệu.");
        continue;
      }
      framedPortrait(CHARS + portraitFile(d.look), "fr-portrait", head, d.name);
      const t = el("div", "fr-headtxt", head);
      el("strong", "", t, d.name);
      el("span", "rg-tier", t, TIER_NAME[R.tier(d.id)]).dataset.tier = R.tier(d.id);
      if (s.known) {
        const bar = el("div", "daily-bar", t);
        el("i", "", bar).style.width = Math.round((s.bond / REG.max) * 100) + "%";
        el("span", "fr-next", t, s.bond >= REG.dear ? "Thân như người nhà" : s.bond >= REG.close ? `Còn ${REG.dear - s.bond} điểm thành khách ruột` : `Còn ${REG.close - s.bond} điểm tới mức thân`);
      } else el("span", "fr-next", t, `Đã ghé ${s.visits}/${REG.visits} lần`);
      el("p", "fr-taste", c, d.note);
      const nw = this.news(d.id);
      if (nw) el("p", "fr-role", c, `Tin mới: ${nw}`).dataset.news = d.id;
      const fav = this.recipe(d.fav);
      const f = el("div", "rg-fav", c);
      f.dataset.fav = d.id;
      img(itemSrc(fav.icon), "", f);
      el("span", "", f, `Món ruột: ${fav.name}` + (fav.open ? "" : " (quán chưa bán)"));
      if (s.known) el("span", "fr-role", c, `Nhớ đúng ${s.right ?? 0} lần · nhầm ${s.wrong ?? 0} lần · đã ghé ${s.visits} lần`);
    }
    const row = el("div", "modal-actions", this.body);
    button("", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
