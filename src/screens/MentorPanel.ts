import { LESSONS, LESSON_MAX, LESSON_MIN, CLASS_MIN, CLASS_BEANS, CLASS_REP, type Mentor } from "../core/Mentor";
import { SKILL_MAX, SKILL_NAMES, STAFF, type Staff } from "../core/Staff";
import { button, el, img } from "./dom";
import { Modal } from "./screens";
import { portraitFile } from "../data/portraitIds";

const CHARS = import.meta.env.BASE_URL + "art/chars/";

/** Phase 55: bảng Dạy nghề — kèm người phụ học bài, mở lớp pha cà phê cho người trong phố. */
export class MentorPanel extends Modal {
  constructor(host: HTMLElement, private mentor: Mentor, private staff: Staff, private act: { teach: (id: string) => void; holdClass: () => void }) {
    super(host, "Dạy nghề", "Mentor");
  }

  show(): void {
    this.body.replaceChildren();
    el("p", "note", this.body, "Kèm người phụ học thêm bài thì họ pha nhanh hơn, ly ngon hơn. Mỗi người mỗi ngày một bài. Không thu tiền của ai.");
    el("h3", "q-section", this.body, "Kèm người phụ");
    const list = el("div", "staff-list", this.body);
    let any = false;
    for (const d of STAFF) {
      const why = this.mentor.whyNot(d.id), n = this.mentor.count(d.id), lv = this.staff.level(d.id);
      if ((this.staff.blocked(d.id) || this.staff.shiftOf(d.id) === "off") && n === 0) continue;
      any = true;
      const c = el("div", "staff-card" + (n > 0 ? " on" : ""), list);
      c.dataset.mentee = d.id;
      const top = el("div", "staff-top", c);
      img(CHARS + portraitFile(d.look), "plan-face", top, d.name);
      const info = el("div", "up-info", top);
      el("strong", "plan-name", info, d.name);
      el("span", "up-tier", info, `Tay nghề ${lv}/${SKILL_MAX}: ${SKILL_NAMES[lv]}`);
      el("span", "staff-strength", info, `Đã học ${n}/${LESSON_MAX} bài`).dataset.count = String(n);
      const chips = el("div", "ms-chips", c);
      for (const l of LESSONS) {
        const done = this.mentor.learned(d.id).includes(l.id);
        const chip = el("span", "pp-chip " + (done ? "valid" : "pending"), chips, l.name);
        chip.dataset.lesson = l.id;
      }
      const next = this.mentor.nextLesson(d.id);
      if (next) el("span", "up-tier", c, next.note);
      const row = el("div", "staff-shifts", c);
      const b = button(why ? "" : "primary", row, next ? `Kèm bài: ${next.name}` : "Đã học hết", () => this.act.teach(d.id));
      b.dataset.teach = d.id;
      (b as HTMLButtonElement).disabled = !!why;
      el("span", "up-tier", row, `${LESSON_MIN} phút`);
      if (why && next) el("span", "up-why", c, why);
    }
    if (!any) el("p", "note", this.body, "Chưa có người phụ nào. Nhận người ở bảng Người phụ quán rồi quay lại kèm nhé.");

    el("h3", "q-section", this.body, "Lớp pha cà phê cho người trong phố");
    const cls = el("div", "staff-card", this.body);
    cls.dataset.class = String(this.mentor.classes);
    el("span", "up-tier", cls, `Mở lớp buổi chiều cho bà con trong phố: ${CLASS_MIN} phút và ${CLASS_BEANS} g hạt. Bà con quý bạn hơn, uy tín tăng (khoảng ${CLASS_REP} điểm, thêm khi người phụ đã thạo việc). Mỗi tuần một lớp.`);
    const why = this.mentor.classWhyNot();
    const row = el("div", "staff-shifts", cls);
    const b = button(why ? "" : "primary", row, "Mở lớp", () => this.act.holdClass());
    b.dataset.panel = "class";
    (b as HTMLButtonElement).disabled = !!why;
    if (why) el("span", "up-why", cls, why);
    const foot = el("div", "modal-actions", this.body);
    button("", foot, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
