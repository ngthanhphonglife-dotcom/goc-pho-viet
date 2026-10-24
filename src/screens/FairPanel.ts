import { FAIR, RING, ringHit, type Fair, type FairGame, type FairResult } from "../core/Fair";
import { formatMoney } from "../core/GameState";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const ITEMS = import.meta.env.BASE_URL + "art/items/";

export interface FairHooks {
  today(): { day: number; minute: number };
  register(day: number): void;
  /** câu hỏi đoán món: các món đang bán (tên, nguyên liệu) */
  quiz(): { name: string; icon: string; parts: string[] }[];
  /** chơi xong một lượt: trả về số vé nhận */
  played(game: FairGame, score: number): number;
}

/** Phase 48: bảng Hội chợ cuối tuần — giờ hội chợ, đăng ký gian hàng, gian trò chơi (ném vòng, đoán món), kết quả trao giải. */
export class FairPanel extends Modal {
  /** Test / trợ năng: cố định vị trí kim ném vòng (0–1); null = chạy qua lại. */
  fixedPos: number | null = null;
  ringPos = 0;
  private raf = 0;
  constructor(host: HTMLElement, private fair: Fair, private h: FairHooks) { super(host, "Hội chợ cuối tuần", "Fair"); }

  close(): void { cancelAnimationFrame(this.raf); super.close(); }

  show(): void { cancelAnimationFrame(this.raf); this.renderMain(); this.open(); }

  private renderMain(): void {
    this.body.replaceChildren();
    const { day, minute } = this.h.today(), F = this.fair;
    const nd = F.isFairDay(day) && minute < FAIR.to ? day : F.next(day + (F.isFairDay(day) ? 1 : 0));
    const on = F.active(day, minute);
    const when = nd === day ? "hôm nay" : `ngày ${nd}`;
    const st = el("p", "intro", this.body, on ? "Hội chợ đang diễn ra tới 22:00! Phố đi bộ, xe cộ tạm tránh, cả phố dựng gian hàng." : F.postponed(day) ? "Tối nay có bão nên hội chợ hoãn sang Chủ Nhật sau." : `Hội chợ tối Chủ Nhật ${when}, 16:00–22:00. Phố đi bộ, cả phố dựng gian hàng, có gian trò chơi.`);
    st.dataset.fair = on ? "on" : "off";
    // gian hàng của quán
    const box = el("div", "fr-booth", this.body);
    box.dataset.fair = "booth";
    el("strong", "", box, "Gian hàng của quán");
    const reg = F.registered(nd);
    if (reg) {
      el("span", "fr-ok", box, `✓ Đã có gian cho hội chợ ngày ${nd}. Trong giờ hội chợ khách đông hơn ${Math.round((FAIR.rateReg - 1) * 100)}%.`).dataset.fair = "registered";
      const x = F.day(nd);
      if (on || x.cups) el("span", "fr-stat", box, `Đã bán ở hội chợ: ${x.cups ?? 0} ly · khách vui ${x.happy ?? 0}`).dataset.fair = "cups";
    } else {
      el("span", "", box, `Phí gian hàng ${formatMoney(FAIR.fee)} (ban tổ chức thu). Có gian thì khách đông hơn ${Math.round((FAIR.rateReg - 1) * 100)}% trong giờ hội chợ, được xét giải "Gian hàng được yêu thích" (bán từ ${FAIR.favCups} ly, khách vui từ ${Math.round(FAIR.favHappy * 100)}%: uy tín +${FAIR.favRep}).`);
      const why = F.registerBlocked(nd, day, minute, Number.MAX_SAFE_INTEGER) ?? null;
      const b = button("primary", box, `Đăng ký gian (${formatMoney(FAIR.fee)})`, () => { this.h.register(nd); this.renderMain(); });
      b.dataset.fair = "register";
      b.disabled = !!why;
      if (why) b.title = why;
    }
    // gian trò chơi
    const games = el("div", "fr-games", this.body);
    games.dataset.fair = "games";
    el("strong", "", games, "Gian trò chơi (miễn phí)");
    el("span", "", games, `Mỗi tối ${FAIR.plays} lượt. Thắng nhờ khéo tay, nhớ món; mỗi điểm được một vé hội chợ. Đủ ${FAIR.ticketsPrize} vé thì nhận giải "Khéo tay" (uy tín +${FAIR.ticketsRep}).`);
    const x = F.day(day), left = F.playsLeft(day);
    if (on) el("span", "fr-stat", games, `Còn ${left} lượt · đã có ${x.tickets ?? 0} vé`).dataset.fair = "plays";
    const row = el("div", "fr-gbtn", games);
    const g1 = button("primary", row, "Ném vòng", () => this.ring());
    g1.dataset.game = "vong";
    const g2 = button("primary", row, "Đoán món", () => this.quizView());
    g2.dataset.game = "doan";
    g1.disabled = g2.disabled = !on || left < 1;
    if (!on) el("span", "fr-why", games, "Gian trò chơi chỉ mở trong giờ hội chợ.");
    if (F.won) el("p", "note", this.body, `Quán đã ${F.won} lần nhận giải "Gian hàng được yêu thích".`).dataset.fair = "won";
    const r2 = el("div", "modal-actions", this.body);
    button("", r2, "Đóng", () => this.close()).dataset.panel = "close";
  }

  /** Ném vòng: kim chạy qua lại, bấm "Ném" khi kim ở vùng xanh. 3 lần ném. */
  private ring(): void {
    cancelAnimationFrame(this.raf);
    this.body.replaceChildren();
    el("p", "intro", this.body, "Bấm Ném khi kim nằm trong vùng xanh. Mỗi lần trúng là một vé.");
    const bar = el("div", "fr-bar", this.body);
    const zone = el("div", "fr-zone", bar);
    zone.style.left = RING.zone[0] * 100 + "%";
    zone.style.width = (RING.zone[1] - RING.zone[0]) * 100 + "%";
    const needle = el("div", "fr-needle", bar);
    const marks = el("div", "fr-marks", this.body);
    marks.dataset.fair = "marks";
    let n = 0, hits = 0, t0 = performance.now();
    const tick = () => {
      const tt = (performance.now() - t0) / 1000 * RING.speed;
      this.ringPos = this.fixedPos ?? Math.abs(((tt % 2) + 2) % 2 - 1);
      needle.style.left = this.ringPos * 100 + "%";
      this.raf = requestAnimationFrame(tick);
    };
    tick();
    const row = el("div", "modal-actions", this.body);
    const b = button("primary", row, `Ném (còn ${RING.throws} lần)`, () => {
      const hit = ringHit(this.ringPos);
      n++; if (hit) hits++;
      el("span", hit ? "hit" : "miss", marks, hit ? "◎ Trúng" : "○ Trượt");
      b.textContent = `Ném (còn ${RING.throws - n} lần)`;
      t0 = performance.now() - Math.random() * 600;   // ném xong kim chạy lại từ chỗ khác
      if (n >= RING.throws) { b.disabled = true; cancelAnimationFrame(this.raf); window.setTimeout(() => this.done("vong", hits), 500); }
    });
    b.dataset.fair = "throw";
  }

  /** Đoán món: đọc nguyên liệu, chọn đúng tên món. 3 câu. */
  private quizView(): void {
    const all = this.h.quiz();
    const qs: { right: number; opts: { name: string; icon: string }[]; parts: string[] }[] = [];
    const pool = [...all].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 3 && pool.length >= 3; i++) {
      const q = pool[i % pool.length];
      const others = all.filter((x) => x.name !== q.name).sort(() => Math.random() - 0.5).slice(0, 2);
      const opts = [q, ...others].sort(() => Math.random() - 0.5);
      qs.push({ right: opts.indexOf(q), opts, parts: q.parts });
    }
    let k = 0, score = 0;
    const ask = () => {
      this.body.replaceChildren();
      const q = qs[k];
      el("p", "intro", this.body, `Câu ${k + 1}/${qs.length}: Ly này gồm những gì?`);
      el("p", "fr-parts", this.body, q.parts.join(" · ")).dataset.fair = "parts";
      const box = el("div", "fr-opts", this.body);
      q.opts.forEach((o, i) => {
        const b = button("", box, "", () => {
          const ok = i === q.right;
          if (ok) score++;
          b.classList.add(ok ? "right" : "wrong");
          box.querySelectorAll("button").forEach((x) => ((x as HTMLButtonElement).disabled = true));
          window.setTimeout(() => { k++; if (k < qs.length) ask(); else this.done("doan", score); }, 450);
        });
        b.dataset.ans = String(i);
        b.dataset.right = String(i === q.right);
        img(ITEMS + o.icon + ".svg", "", b);
        el("span", "", b, o.name);
      });
    };
    if (!qs.length) { this.done("doan", 0); return; }
    ask();
  }

  private done(g: FairGame, score: number): void {
    const t = this.h.played(g, score);
    this.body.replaceChildren();
    const p = el("p", "intro center", this.body, t ? `Giỏi quá! Được ${t} vé hội chợ.` : "Lần này chưa được vé nào. Thử lại nhé!");
    p.dataset.fair = "score";
    p.dataset.tickets = String(t);
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Về gian hội chợ", () => this.renderMain()).dataset.fair = "back";
  }

  /** Cuối buổi: ban tổ chức trao giải. */
  showResult(r: FairResult): void {
    cancelAnimationFrame(this.raf);
    this.body.replaceChildren();
    const box = el("div", "fr-result", this.body);
    box.dataset.fair = "result";
    el("strong", "", box, "Hội chợ tàn, ban tổ chức trao giải");
    if (r.reg) el("span", "", box, `Gian của quán bán ${r.cups} ly, ${r.happy} khách vui.`);
    if (r.fav) el("span", "fr-prize", box, `🏆 Gian hàng được yêu thích: uy tín +${FAIR.favRep}`).dataset.fair = "fav";
    else if (r.reg) el("span", "", box, `Cảm ơn quán đã góp gian: uy tín +${FAIR.thanksRep}`);
    if (r.skill) el("span", "fr-prize", box, `🎁 Giải Khéo tay (${r.tickets} vé): uy tín +${FAIR.ticketsRep}`).dataset.fair = "skill";
    else if (r.tickets) el("span", "", box, `Đã có ${r.tickets} vé hội chợ, chưa đủ ${FAIR.ticketsPrize} vé để nhận giải Khéo tay.`);
    if (!r.rep) el("span", "", box, "Hẹn gặp lại ở hội chợ tuần sau!");
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
