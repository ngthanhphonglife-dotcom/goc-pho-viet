import { formatMoney } from "../core/GameState";
import type { QuestDef, QuestSystem } from "../core/QuestSystem";
import type { Daily } from "../core/Daily";
import { CHECKIN_REWARDS, type CheckIn } from "../core/CheckIn";
import type { EQItem, EventQuests } from "../core/EventQuests";
import type { GoalNow } from "../core/Goal";
import { ICONS, button, el, img } from "./dom";
import { Modal } from "./screens";
import { portraitFile } from "../data/portraitIds";

const CHARS = import.meta.env.BASE_URL + "art/chars/";

function rewards(parent: HTMLElement, d: QuestDef): void {
  const row = el("div", "q-rewards", parent);
  el("span", "q-rlabel", row, "Phần thưởng:");
  const m = el("span", "q-reward", row);
  img(ICONS + "icon_money.svg", "icon", m);
  el("strong", "", m, "+" + formatMoney(d.reward.money));
  const r = el("span", "q-reward", row);
  img(ICONS + "icon_star.svg", "icon", r);
  el("strong", "", r, "+" + d.reward.reputation + " uy tín");
}

function steps(parent: HTMLElement, d: QuestDef, flags: string[], current = 0): void {
  const ul = el("ul", "q-steps", parent);
  if (d.count) { el("li", "", ul, `${d.title}: ${current}/${d.count.target}`); return; }
  for (const s of d.steps) {
    const li = el("li", flags.includes(s.kind + ":" + s.id) ? "ok" : "", ul);
    el("span", "tick", li, flags.includes(s.kind + ":" + s.id) ? "✓" : "");
    el("span", "", li, s.label);
  }
}

/** Việc đã xong chờ nhận thưởng lên đầu, việc đã nhận xuống cuối. */
const byReady = <T extends { claimed?: boolean; current: number; target: number }>(items: readonly T[]): T[] => { const k = (q: T): number => (q.claimed ? 2 : q.current >= q.target ? 0 : 1); return [...items].sort((a, b) => k(a) - k(b)); };

/** Bảng nhận nhiệm vụ: Nhận / Để sau. */
export class QuestOfferPanel extends Modal {
  constructor(host: HTMLElement) { super(host, "Nhiệm vụ mới", "QuestOffer"); }

  show(d: QuestDef): Promise<boolean> {
    this.body.replaceChildren();
    const head = el("div", "q-head", this.body);
    img(CHARS + portraitFile(d.giver), "q-portrait", head);
    const t = el("div", "", head);
    el("strong", "q-title", t, d.title);
    el("span", "q-giver", t, d.giverName + " nhờ bạn");
    el("p", "intro", this.body, d.desc);
    steps(this.body, d, []);
    rewards(this.body, d);
    return new Promise((resolve) => {
      let answered = false;
      const done = (v: boolean) => { if (answered) return; answered = true; this.onClose = null; this.close(); resolve(v); };
      const row = el("div", "modal-actions", this.body);
      button("", row, "Để sau", () => done(false)).dataset.panel = "later";
      button("primary", row, "Nhận nhiệm vụ", () => done(true)).dataset.panel = "accept";
      this.onClose = () => done(false);
      this.open();
    });
  }
}

/** Bảng hoàn thành nhiệm vụ: bấm nhận thưởng. */
export class QuestDonePanel extends Modal {
  constructor(host: HTMLElement) { super(host, "Hoàn thành nhiệm vụ!", "QuestDone"); }

  show(d: QuestDef): Promise<void> {
    this.body.replaceChildren();
    el("strong", "q-title center", this.body, d.title);
    rewards(this.body, d);
    return new Promise((resolve) => {
      let answered = false;
      const done = () => { if (answered) return; answered = true; this.onClose = null; this.close(); resolve(); };
      const row = el("div", "modal-actions", this.body);
      button("primary", row, "Nhận thưởng", done).dataset.panel = "claim";
      this.onClose = done;
      this.open();
    });
  }
}

/** Sổ nhiệm vụ: đang làm + đã xong. */
export class QuestLogPanel extends Modal {
  constructor(host: HTMLElement, private quests: QuestSystem, private currentOf: (id: string) => number,
    private daily: Daily | null = null, private day: () => number = () => 1, private onClaim: (id: string) => void = () => {},
    private onJournal: (() => void) | null = null,
    private extra: { checkin: CheckIn; events: EventQuests; onCheckIn: () => void; onClaimEvent: (id: string) => void } | null = null) { super(host, "Sổ nhiệm vụ", "QuestLog"); }

  /** Phase 112: mục tiêu hôm nay (chọn từ tối qua) — tự nhận thưởng khi đạt. */
  goal: () => GoalNow | null = () => null;
  private goalBlock(list: HTMLElement): void {
    const g = this.goal();
    if (!g) return;
    el("h3", "q-section", list, "Mục tiêu hôm nay");
    const c = el("div", "daily-card" + (g.done ? " claimed" : ""), list);
    c.dataset.goal = g.done ? "done" : "open";
    const t = el("div", "daily-info", c);
    el("strong", "", t, g.title);
    el("span", "daily-prog", t, `${g.asMoney ? `${formatMoney(g.current)} / ${formatMoney(g.target)}` : `${g.current}/${g.target}`} · +${formatMoney(g.money)}, +${g.reputation} uy tín`);
    el("i", "", el("div", "daily-bar", t)).style.width = Math.round((g.current / g.target) * 100) + "%";
    if (g.done) el("span", "daily-done", c, "✓ Đã nhận");
  }

  /** Phase 63: dải điểm danh 7 ngày. */
  private checkinBlock(list: HTMLElement): void {
    const x = this.extra!, st = x.checkin.status;
    const box = el("div", "checkin", list);
    box.dataset.checkin = st.claimedToday ? "done" : "due";
    el("h3", "q-section", box, "Điểm danh hằng ngày");
    const grid = el("div", "ci-grid", box);
    CHECKIN_REWARDS.forEach((r, i) => {
      const day = i + 1, got = day <= st.got || (st.claimedToday && day <= st.day), today = !st.claimedToday && day === st.day;
      const c = el("div", "ci-cell" + (got ? " got" : "") + (today ? " today" : "") + (r.big ? " ci-big" : ""), grid);
      c.dataset.ciDay = String(day);
      el("span", "ci-day", c, String(day));
      const mk = el("span", "ci-mark" + (got ? " ok" : ""), c);
      const HUD = import.meta.env.BASE_URL + "art/hud/";
      const ic = got ? "chk_on" : r.icon === "💰" ? "ic_money" : r.icon === "⭐" ? "ic_star" : r.icon === "🎁" ? "ci_gift" : r.icon === "📦" ? (r.stock?.beans ? "ci_beans" : "ci_milk") : "";
      if (ic) img(HUD + ic + ".png", "", mk, got ? "✓" : r.icon); else mk.textContent = r.icon;
    });
    // phần quà của ngày sắp nhận (hoặc vừa nhận)
    el("p", "ci-next", box, `Quà ngày ${st.day}: ${CHECKIN_REWARDS[st.day - 1].text}`);
    const row = el("div", "ci-row", box);
    el("span", "daily-prog", row, st.run > 0 ? `Chuỗi ${st.run} ngày` : st.total ? `Đã điểm danh ${st.total} ngày` : "Lỡ một ngày vẫn giữ chuỗi.");
    const b = button("primary", row, st.claimedToday ? "Hôm nay đã điểm danh" : "Điểm danh", () => { this.extra!.onCheckIn(); this.show(); });
    b.dataset.claim = "checkin";
    b.disabled = !st.canClaim;
  }

  /** Phase 63: nhiệm vụ của sự kiện / mùa đang mở. */
  private eventBlock(list: HTMLElement): void {
    for (const g of this.extra!.events.groups) {
      el("h3", "q-section", list, `${g.kind === "event" ? "Sự kiện" : "Theo mùa"}: ${g.name} (còn ${g.daysLeft} ngày)`).dataset.eventGroup = g.kind;
      for (const q of byReady(g.items)) this.eventCard(list, q);
    }
  }
  private eventCard(list: HTMLElement, q: EQItem): void {
    const full = q.current >= q.target;
    const c = el("div", "daily-card" + (q.claimed ? " claimed" : full ? " full" : ""), list);
    c.dataset.eventq = q.id;
    const t = el("div", "daily-info", c);
    el("strong", "", t, q.title);
    const shown = q.key === "revenue" ? `${formatMoney(q.current)} / ${formatMoney(q.target)}` : `${q.current}/${q.target}`;
    el("span", "daily-prog", t, `${shown} · +${formatMoney(q.money)}, +${q.reputation} uy tín`);
    const bar = el("div", "daily-bar", t);
    el("i", "", bar).style.width = Math.round((q.current / q.target) * 100) + "%";
    if (q.claimed) el("span", "daily-done", c, "✓ Đã nhận");
    else {
      const b = button("primary", c, "Nhận", () => { this.extra!.onClaimEvent(q.id); this.show(); });
      b.dataset.claim = q.id;
      b.disabled = !full;
    }
  }

  show(): void {
    this.body.replaceChildren();
    const list = el("div", "q-list", this.body);
    this.goalBlock(list);
    if (this.extra) this.checkinBlock(list);
    if (this.extra) this.eventBlock(list);
    el("h3", "q-section", list, "Đang làm");
    const active = this.quests.active;
    if (!active.length) el("p", "note", list, "Chưa có nhiệm vụ nào. Hãy trò chuyện với hàng xóm!");
    for (const d of active) {
      const c = el("div", "q-card", list);
      c.dataset.quest = d.id;
      el("strong", "q-title", c, d.title);
      const g = el("span", "q-giver", c, d.giverName);
      el("em", "q-kind " + (d.kind === "main" ? "main" : "side"), g, d.kind === "main" ? "Chính" : "Phụ");
      steps(c, d, this.quests.flags(d.id), this.currentOf(d.id));
      rewards(c, d);
    }
    if (this.daily) {
      el("h3", "q-section", list, "Hằng ngày").dataset.day = String(this.day());
      for (const q of byReady(this.daily.items)) {
        const full = q.current >= q.target;
        const c = el("div", "daily-card" + (q.claimed ? " claimed" : full ? " full" : ""), list);
        c.dataset.daily = q.id;
        const t = el("div", "daily-info", c);
        el("strong", "", t, q.title);
        const shown = q.key === "revenue" ? `${formatMoney(q.current)} / ${formatMoney(q.target)}` : `${q.current}/${q.target}`;
        el("span", "daily-prog", t, `${shown} · +${formatMoney(q.money)}, +${q.reputation} uy tín`);
        const bar = el("div", "daily-bar", t);
        el("i", "", bar).style.width = Math.round((q.current / q.target) * 100) + "%";
        if (q.claimed) el("span", "daily-done", c, "✓ Đã nhận");
        else {
          const b = button("primary", c, "Nhận", () => { this.onClaim(q.id); this.show(); });
          b.dataset.claim = q.id;
          b.disabled = !full;
        }
      }
    }
    const done = this.quests.completed;
    if (done.length) {
      el("h3", "q-section", list, `Đã xong (${done.length})`);
      for (const d of done) {
        const c = el("div", "q-card done", list);
        c.dataset.quest = d.id;
        el("strong", "q-title", c, "✓ " + d.title);
      }
    }
    const row = el("div", "modal-actions", this.body);
    if (this.onJournal) button("", row, "Nhật ký", () => { this.close(); this.onJournal!(); }).dataset.panel = "journal";
    button("primary", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
