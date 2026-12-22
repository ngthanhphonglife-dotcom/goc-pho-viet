import type { Business } from "../core/Business";
import { itemSrc } from "../data/itemIcons";
import { TASTE_TEXT, type Relations } from "../core/Relations";
import { QUALITY } from "../data/items";
import { FRIENDS, HEART_MAX, friend } from "../data/stories";
import type { Arcs } from "../core/Arcs";
import { ARCS } from "../data/arcs";
import { button, el, framedPortrait, img } from "./dom";
import { Modal } from "./screens";
import { portraitFile } from "../data/portraitIds";

const CHARS = import.meta.env.BASE_URL + "art/chars/";

function hearts(parent: HTMLElement, n: number): HTMLElement {
  const row = el("span", "fr-hearts", parent);
  row.dataset.hearts = String(n);
  for (let i = 1; i <= HEART_MAX; i++) el("i", i <= n ? "on" : "", row, "♥");
  return row;
}

/** Nhật ký hàng xóm: tim, sở thích đã biết, các chương chuyện đã nghe. */
export class JournalPanel extends Modal {
  constructor(host: HTMLElement, private rel: Relations, private recipeName: (id: string) => string, private onArcs?: () => void) { super(host, "Nhật ký hàng xóm", "Journal"); }

  show(): void {
    this.body.replaceChildren();
    const [seen, total] = this.rel.storyCount;
    el("p", "intro", this.body, `Đã nghe ${seen}/${total} câu chuyện. Trò chuyện mỗi ngày và tặng nước để thân hơn.`).dataset.journal = "count";
    // 0.101.86: màn ngang chọn từng người ở hàng trên, chỉ hiện chi tiết một người (màn dọc vẫn hiện cả danh sách)
    const tabs = el("div", "fr-tabs", this.body);
    const list = el("div", "fr-list", this.body);
    const pick = (id: string): void => {
      for (const c of list.querySelectorAll<HTMLElement>(".fr-card")) c.classList.toggle("sel", c.dataset.friend === id);
      for (const b of tabs.querySelectorAll<HTMLElement>(".fr-tab")) b.classList.toggle("on", b.dataset.tab === id);
      this.scheduleFit();
    };
    for (const f of FRIENDS) {
      const tab = el("button", "fr-tab", tabs);
      tab.type = "button";
      tab.dataset.tab = f.id;
      framedPortrait(CHARS + portraitFile(f.id), "fr-portrait", tab, f.name);
      el("span", "fr-tab-name", tab, f.name);
      tab.addEventListener("click", () => pick(f.id));
    }
    for (const f of FRIENDS) {
      const r = this.rel.get(f.id), h = this.rel.hearts(f.id), p = this.rel.progress(f.id);
      const c = el("div", "fr-card", list);
      c.dataset.friend = f.id;
      const head = el("div", "fr-head", c);
      framedPortrait(CHARS + portraitFile(f.id), "fr-portrait", head, f.name);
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
    pick(FRIENDS[0].id);
    const row = el("div", "modal-actions", this.body);
    if (this.onArcs) button("", row, "Tuyến truyện dài", () => this.onArcs!()).dataset.panel = "arcs";   // Phase 38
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
    img(CHARS + portraitFile(id), "q-portrait", head);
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
        img(itemSrc(r.icon), "", b, r.name);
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

/** Phase 38: Tuyến truyện dài — mỗi tuyến 3 chương có lựa chọn và một chương kết; kết khác nhau theo lựa chọn. */
export class ArcsPanel extends Modal {
  constructor(host: HTMLElement, private arcs: Arcs, private level: () => number, private day: () => number) { super(host, "Tuyến truyện dài", "Arcs"); }

  show(): void {
    this.body.replaceChildren();
    const lv = this.level(), day = this.day();
    el("p", "intro", this.body, `Đã đi hết ${this.arcs.done}/${ARCS.length} tuyến. Mỗi tuyến có 3 kết khác nhau, tuỳ bạn chọn gì khi nghe chuyện.`).dataset.arcs = "count";
    const list = el("div", "fr-list", this.body);
    for (const a of ARCS) {
      const p = this.arcs.get(a.id), open = this.arcs.unlocked(a, lv), n = this.arcs.next(a);
      const c = el("div", "fr-card", list);
      c.dataset.arc = a.id;
      const head = el("div", "fr-head", c);
      framedPortrait(CHARS + portraitFile(a.final.who), "fr-portrait", head, friend(a.final.who)?.name ?? "");
      const t = el("div", "fr-headtxt", head);
      el("strong", "", t, a.title);
      el("span", "fr-role", t, `${friend(a.final.who)?.name ?? ""} · ${p.ch + (p.ending ? 1 : 0)}/${a.chapters.length + 1} chương`);
      el("p", "fr-taste", c, open ? a.blurb : `🔒 Mở từ Ngày ${a.startDay}, uy tín Lv.${a.needRep}`);
      const ul = el("ul", "fr-chapters", c);
      a.chapters.forEach((chp, i) => {
        if (i >= p.ch) return;
        const li = el("li", "got", ul);
        li.dataset.chapter = String(i);
        el("strong", "", li, `Chương ${i + 1}: ${chp.title}`);
        const pick = chp.choices.find((x) => p.picks.includes(x.key));
        el("span", "", li, pick ? `Bạn chọn: ${pick.text}` : chp.summary);
      });
      if (p.ending) {
        const e = a.endings.find((x) => x.id === p.ending)!;
        const li = el("li", "got", ul);
        li.dataset.ending = e.id;
        el("strong", "", li, `Kết: ${e.title}`);
        el("span", "", li, e.text);
      } else if (open && n) {
        const li = el("li", "", ul);
        li.dataset.next = String(n.index);
        el("strong", "", li, n.final ? `Chương kết: ${n.title}` : `Chương ${n.index + 1}: ${n.title}`);
        const ready = p.last === undefined || p.last < day;
        el("span", ready ? "new" : "", li, ready ? `Có chuyện mới — gặp ${friend(n.who)?.name ?? ""} để nghe` : "Hẹn ngày mai nghe tiếp");
      }
    }
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
