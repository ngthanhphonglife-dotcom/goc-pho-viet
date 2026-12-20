import { formatClock, formatMoney, weekdayOf } from "../core/GameState";
import { FORCE_NAME, LAW, LAW_RULES, PEOPLE, person, resultText, type Law } from "../core/Law";
import { tr } from "../i18n";
import { FORCES } from "../core/Forces";
import { el, img } from "./dom";

const ART = import.meta.env.BASE_URL + "art/";
import { Modal } from "./screens";
import { portraitFile } from "../data/portraitIds";

/** Sổ trật tự khu phố (Phase 32): ai vi phạm, lỗi gì, lực lượng nào xử lý, kết quả — ai cũng như ai. */
export class LawPanel extends Modal {
  constructor(host: HTMLElement, private law: Law, private day: () => number) { super(host, "Sổ trật tự khu phố", "Law"); }

  /** Có hiện phần giới thiệu các lực lượng không (Boot cung cấp). */
  showForces: () => boolean = () => true;

  show(): void {
    this.body.replaceChildren();
    const head = el("div", "up-head", this.body);
    head.dataset.law = "head";
    el("strong", "up-stall", head, "Luật chung cho mọi người");
    el("span", "up-money", head, `Đã xử lý ${this.law.cases} vụ · tiền phạt ${formatMoney(this.law.fines)}`).dataset.law = "total";
    el("p", "note", this.body, `Ai vi phạm cũng bị xử lý như nhau: lần đầu trong ${LAW_RULES.window} ngày thì nhắc nhở, tái phạm thì phạt, lần thứ ba trở đi phạt gấp đôi và lập biên bản.`);

    el("h3", "q-section", this.body, "Các lỗi thường gặp");
    const rules = el("div", "law-rules", this.body);
    for (const [id, r] of Object.entries(LAW)) { const row = el("div", "law-rule", rules); row.dataset.rule = id; el("strong", "", row, r.name); el("span", "", row, `${FORCE_NAME[r.by]} · phạt ${formatMoney(r.fine)}`); }

    // Phase 33: mỗi lực lượng một việc, một lịch, một loại xe
    if (this.showForces()) {
      el("h3", "q-section", this.body, "Các lực lượng trên phố");
      const fl = el("div", "force-list", this.body);
      fl.dataset.law = "forces";
      for (const f of Object.values(FORCES)) {
        const c = el("div", "force-card", fl);
        c.dataset.force = f.id;
        const top = el("div", "force-top", c);
        img(`${ART}chars/${portraitFile(f.look)}`, "force-face", top, f.name);
        const t = el("div", "force-titles", top);
        el("strong", "", t, f.name);
        el("span", "", t, f.rideName);
        img(`${ART}vehicles/${f.ride}.png`, "force-ride", top, f.rideName);
        el("p", "force-duty", c, f.duty);
        const ul = el("ul", "force-tasks", c);
        for (const x of f.tasks) el("li", "", ul, x);
        el("span", "force-when", c, f.schedule);
      }
    }

    el("h3", "q-section", this.body, "Các vụ gần đây");
    const log = [...this.law.log].reverse();
    if (!log.length) { el("p", "note", this.body, "Chưa có vụ nào. Phố mình đang yên ổn.").dataset.law = "empty"; }
    const list = el("div", "law-list", this.body);
    for (const c of log.slice(0, 20)) {
      const p = person(c.who)!, row = el("div", "law-case" + (c.who === "player" ? " me" : "") + (c.fine ? " fined" : ""), list);
      row.dataset.case = c.who;
      const a = el("div", "law-who", row);
      el("strong", "", a, p.name);
      el("span", "", a, p.cls);
      const b = el("div", "law-what", row);
      el("span", "", b, `${LAW[c.kind].name} · ${FORCE_NAME[LAW[c.kind].by]}`);
      el("strong", "", b, resultText(c));
      el("span", "law-when", row, `${weekdayOf(c.day)}, Ngày ${c.day} · ${formatClock(c.minute)}`);
    }

    // bảng tổng hợp theo người: thấy rõ tầng lớp nào cũng có tên
    const day = this.day();
    const rows = PEOPLE.map((p) => ({ p, n: this.law.log.filter((c) => c.who === p.id).length, recent: this.law.prior(p.id, day) })).filter((r) => r.n > 0).sort((x, y) => y.n - x.n);
    if (rows.length) {
      el("h3", "q-section", this.body, "Ai đã bị xử lý");
      const t = el("div", "law-rules", this.body);
      t.dataset.law = "people";
      for (const r of rows) { const row = el("div", "law-rule" + (r.p.id === "player" ? " me" : ""), t); row.dataset.person = r.p.id; el("strong", "", row, `${tr(r.p.name)} (${tr(r.p.cls)})`); el("span", "", row, `${r.n} vụ · ${r.recent} vụ trong ${LAW_RULES.window} ngày qua`); }
    }
    this.open();
  }
}
