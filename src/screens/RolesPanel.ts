import { ROLES, ROLE_RULES, type Roles } from "../core/Roles";
import { el, img } from "./dom";
import { Modal } from "./screens";
import { whoFile } from "../data/portraitIds";

const ART = import.meta.env.BASE_URL + "art/";

/** Người làm ăn với quán (Phase 34): năm người có vai trò, mức tin cậy và tác động đang áp dụng. */
export class RolesPanel extends Modal {
  constructor(host: HTMLElement, private roles: Roles) { super(host, "Người làm ăn với quán", "Roles"); }

  show(): void {
    this.body.replaceChildren();
    el("p", "note", this.body, "Mỗi người gắn với một phần việc làm ăn của quán. Cư xử sòng phẳng, giữ lời thì họ tin hơn — và điều đó tính ra tiền thật.").dataset.roles = "intro";
    const list = el("div", "role-list", this.body);
    for (const r of ROLES) {
      const t = this.roles.trust(r.id), good = this.roles.good(r.id);
      const c = el("div", "role-card", list);
      c.dataset.role = r.id;
      c.dataset.trust = String(t);
      const top = el("div", "role-top", c);
      img(`${ART}${whoFile(r.who)}`, "role-face", top, r.name);
      const names = el("div", "role-names", top);
      el("strong", "", names, r.name);
      el("span", "", names, r.job);
      const eff = el("span", "role-effect" + (good === null ? "" : good ? " good" : " bad"), top, this.roles.effect(r.id));
      eff.dataset.roles = "effect";
      const bar = el("div", "role-bar", c);
      bar.setAttribute("role", "img");
      bar.setAttribute("aria-label", `Tin cậy ${t}/${ROLE_RULES.max}`);
      for (let i = 1; i <= ROLE_RULES.max; i++) el("i", i <= t ? "on" : "", bar);
      el("em", "", bar, this.roles.mood(r.id)).dataset.roles = "mood";
      el("p", "role-about", c, r.about);
    }
    const log = this.roles.log.slice(-5).reverse();
    if (log.length) {
      el("h3", "q-section", this.body, "Gần đây");
      const ul = el("div", "role-log", this.body);
      for (const l of log) { const row = el("div", "role-log-row " + (l.n > 0 ? "up" : "down"), ul); el("span", "", row, `Ngày ${l.day}`); el("strong", "", row, this.roles.def(l.id).name); el("em", "", row, l.n > 0 ? "tin bạn hơn" : "kém tin bạn"); el("span", "why", row, l.why); }
    }
    this.open();
  }
}
