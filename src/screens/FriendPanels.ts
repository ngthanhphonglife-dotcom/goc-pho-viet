import type { Business } from "../core/Business";
import { TASTE_TEXT, type Relations } from "../core/Relations";
import { QUALITY } from "../data/items";
import { FRIENDS, HEART_MAX, friend } from "../data/stories";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const CHARS = import.meta.env.BASE_URL + "art/chars/";
const ITEMS = import.meta.env.BASE_URL + "art/items/";

function hearts(parent: HTMLElement, n: number): HTMLElement {
  const row = el("span", "fr-hearts", parent);
  row.dataset.hearts = String(n);
  for (let i = 1; i <= HEART_MAX; i++) el("i", i <= n ? "on" : "", row, "♥");
  return row;
}

/** Nhật ký hàng xóm: tim, sở thích đã biết, các chương chuyện đã nghe. */
export class JournalPanel extends Modal {
  constructor(host: HTMLElement, private rel: Relations, private recipeName: (id: string) => string) { super(host, "Nhật ký hàng xóm", "Journal"); }

  show(): void {
    this.body.replaceChildren();
    const [seen, total] = this.rel.storyCount;
    el("p", "intro", this.body, `Đã nghe ${seen}/${total} câu chuyện. Trò chuyện mỗi ngày và tặng nước để thân hơn.`).dataset.journal = "count";
    const list = el("div", "fr-list", this.body);
    for (const f of FRIENDS) {
      const r = this.rel.get(f.id), h = this.rel.hearts(f.id), p = this.rel.progress(f.id);
      const c = el("div", "fr-card", list);
      c.dataset.friend = f.id;
      const head = el("div", "fr-head", c);
      img(CHARS + "portrait_" + f.id + ".svg", "fr-portrait", head, f.name);
      const t = el("div", "fr-headtxt", head);
      el("strong", "", t, f.name);
      el("span", "fr-role", t, f.role);
      hearts(t, h);
      const bar = el("div", "daily-bar", t);
      el("i", "", bar).style.width = Math.round(p.ratio * 100) + "%";
      el("span", "fr-next", t, p.missing === null ? "Bạn thân của quán" : `Còn ${p.missing} điểm tới tim kế tiếp`);
      const today = el("div", "fr-today", c);
      el("span", this.rel.talkedToday(f.id) ? "ok" : "", today, (this.rel.talkedToday(f.id) ? "✓ " : "○ ") + "Hôm nay đã trò chuyện");
      el("span", this.rel.giftedToday(f.id) ? "ok" : "", today, (this.rel.giftedToday(f.id) ? "✓ " : "○ ") + "Hôm nay đã tặng nước");
      const known = r.known.map((id) => `${this.recipeName(id)} (${TASTE_TEXT[this.rel.taste(f.id, id)]})`);
      el("p", "fr-taste", c, known.length ? "Đã biết: " + known.join(" · ") : "Chưa biết sở thích — thử tặng một ly xem sao.");
      const ul = el("ul", "fr-chapters", c);
      f.chapters.forEach((chp, i) => {
        const got = r.seen.includes(i);
        const li = el("li", got ? "got" : "", ul);
        li.dataset.chapter = String(i);
        el("strong", "", li, got ? chp.title : `🔒 Chuyện ${i + 1} — cần ${chp.hearts} tim`);
        if (got) el("span", "", li, chp.summary);
        else if (h >= chp.hearts) el("span", "new", li, "Có chuyện mới — tới trò chuyện để nghe");
      });
    }
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}

/** Chọn một ly trên khay để tặng. Trả về chỉ số ly trong khay, hoặc null nếu để sau. */
export class GiftPanel extends Modal {
  constructor(host: HTMLElement, private biz: Business, private rel: Relations) { super(host, "Tặng nước", "Gift"); }

  show(id: string): Promise<number | null> {
    this.body.replaceChildren();
    const f = friend(id)!;
    const head = el("div", "q-head", this.body);
    img(CHARS + "portrait_" + id + ".svg", "q-portrait", head);
    const t = el("div", "", head);
    el("strong", "q-title", t, `Tặng ${f.name} một ly?`);
    hearts(t, this.rel.hearts(id));
    el("p", "intro", this.body, "Chọn một ly trên khay pha sẵn. Mỗi người mỗi ngày nhận một lần; ly càng ngon và đúng món họ thích thì càng thân.");
    const list = el("div", "gift-list", this.body);
    return new Promise((resolve) => {
      let answered = false;
      const done = (v: number | null) => { if (answered) return; answered = true; this.onClose = null; this.close(); resolve(v); };
      this.biz.ready.forEach((cup, i) => {
        const r = this.biz.recipe(cup.recipe);
        const b = el("button", "btn gift-cup q" + cup.quality, list);
        b.type = "button";
        b.dataset.gift = String(i);
        b.dataset.recipe = cup.recipe;
        img(ITEMS + r.icon + ".svg", "", b, r.name);
        el("span", "t", b, r.name);
        el("span", "sub", b, QUALITY[cup.quality]);
        b.addEventListener("click", () => done(i));
      });
      const row = el("div", "modal-actions", this.body);
      button("", row, "Để sau", () => done(null)).dataset.panel = "later";
      this.onClose = () => done(null);
      this.open();
    });
  }
}
