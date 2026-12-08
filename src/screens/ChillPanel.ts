import { CHILL, CHILL_BY_ID, KICK, type ChillId, type Chill, type FishKind } from "../core/Chill";
import { sfx } from "../core/Sfx";
import { button, el } from "./dom";
import { Modal } from "./screens";

export interface ChillScore { fish?: FishKind[]; hits?: number; kicks?: number }
export interface ChillHooks {
  why(id: ChillId): string | null;
  play(id: ChillId): void;
  best(id: ChillId): number;
  rng?: () => number;
}

const now = () => performance.now();
/** Phase 73: hình chủ quán (hàng câu cá / ném vòng / đá cầu, mỗi hàng 6 khung) và đồ vật, chia từ hình người chơi vẽ (tools/art/chill_pack.py). */
const ART = (import.meta.env.BASE_URL || "/") + "art/chill/";
const heroUrl = (g: ChillId, k: number) => `${ART}hero_${g}_${k}.png`;
const propUrl = (n: string) => `${ART}prop_${n}.png`;
const img = (parent: HTMLElement, cls: string, src: string): HTMLImageElement => {
  const i = el("img", cls, parent) as HTMLImageElement;
  i.src = src; i.alt = ""; i.draggable = false; i.decoding = "async";
  return i;
};

/**
 * Phase 71: bảng Chill ngoài giờ (danh sách ba trò) và ba mini-game nhẹ vẽ bằng thẻ HTML:
 * câu cá (chờ phao chìm rồi giật), ném vòng (canh kim vào ô xanh), đá cầu (chạm khi cầu rơi tới vạch).
 */
export class ChillPanel extends Modal {
  private resolve: ((s: ChillScore | null) => void) | null = null;
  private raf = 0;
  private timers: number[] = [];
  private score: ChillScore = {};

  constructor(host: HTMLElement, readonly chill: Chill, private h: ChillHooks) {
    super(host, "Chill ngoài giờ", "Chill");
    this.onClose = () => this.end(null);
  }

  /** Danh sách trò. */
  show(): void {
    this.stop();
    this.body.replaceChildren();
    el("p", "note", this.body, "Ngoài giờ bán, ra bờ sông, chợ đêm hay công viên chơi một chút cho khoẻ người. Mỗi trò một lần mỗi ngày; đi chơi thì đồng hồ chạy thêm và xe tạm đóng.");
    const list = el("div", "staff-list", this.body);
    for (const c of CHILL) {
      const why = this.h.why(c.id);
      const card = el("div", "staff-card" + (why ? " locked" : ""), list);
      card.dataset.chill = c.id;
      const top = el("div", "staff-head", card);
      el("strong", "plan-name", top, `${c.name} · ${c.place}`);
      el("span", "staff-duty", top, `${c.minutes} phút`);
      el("span", "staff-stats", card, c.desc);
      const best = this.h.best(c.id);
      if (best) el("span", "staff-stats", card, c.id === "fish" ? `Lần nhiều nhất: ${best} con cá` : c.id === "ring" ? `Lần nhiều nhất: trúng ${best} vòng` : `Kỷ lục: giữ cầu ${best} lần`);
      const row = el("div", "staff-shifts", card);
      const b = button("primary", row, "Đi chơi", () => this.h.play(c.id));
      b.dataset.play = c.id;
      b.disabled = !!why;
      if (why) el("span", "up-why", card, why);
    }
    button("", el("div", "modal-actions", this.body), "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }

  /** Chạy mini-game; kết quả null nếu đóng giữa chừng. */
  play(id: ChillId): Promise<ChillScore | null> {
    this.stop();
    this.score = id === "fish" ? { fish: [] } : id === "ring" ? { hits: 0 } : { kicks: 0 };
    this.body.replaceChildren();
    const c = CHILL_BY_ID[id];
    el("p", "note", this.body, c.desc);
    const stage = el("div", "cg cg-" + id, this.body);
    stage.dataset.game = id;
    for (let k = 0; k < 6; k++) new Image().src = heroUrl(id, k);
    const status = el("p", "cg-status", this.body, "");
    status.setAttribute("aria-live", "polite");
    const act = el("div", "modal-actions", this.body);
    if (id === "fish") this.fish(stage, status, act);
    else if (id === "ring") this.ring(stage, status, act);
    else this.kick(stage, status, act);
    this.open();
    return new Promise((res) => { this.resolve = res; });
  }

  /** Test / máy yếu: kết thúc ngay với một kết quả cho sẵn. */
  finishNow(s: ChillScore): void { this.score = s; this.end(s); }

  private end(s: ChillScore | null): void {
    this.stop();
    const r = this.resolve;
    this.resolve = null;
    if (r) r(s);
  }
  private stop(): void {
    cancelAnimationFrame(this.raf);
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
  }
  private later(ms: number, fn: () => void): void { this.timers.push(window.setTimeout(fn, ms)); }
  private get rng(): () => number { return this.h.rng ?? Math.random; }
  private doneButton(act: HTMLElement, label = "Về quán"): void {
    act.replaceChildren();
    const b = button("primary", act, label, () => { const s = this.score; this.close(); this.end(s); });
    b.dataset.chillDone = "1";
  }

  // ---------------------------------------------------------------- câu cá
  private fish(stage: HTMLElement, status: HTMLElement, act: HTMLElement): void {
    el("div", "cg-sky", stage);
    const water = el("div", "cg-water", stage);
    img(stage, "cg-prop cg-reeds", propUrl("reeds"));
    img(stage, "cg-prop cg-dock", propUrl("dock"));
    const hero = img(stage, "cg-hero", heroUrl("fish", 0));
    const pose = (k: number) => { hero.src = heroUrl("fish", k); };
    const bob = el("div", "cg-bob", water);
    const mark = el("span", "cg-bite", water, "!");
    mark.hidden = true;
    const counts = el("div", "cg-count", stage);
    let cast = 0, biteAt = 0, phase: "wait" | "bite" | "idle" = "idle";
    const pull = button("primary", act, "Giật cần", () => {
      if (phase === "wait") { phase = "idle"; bob.classList.remove("wait"); status.textContent = "Giật sớm quá, cá chạy mất!"; pose(0); sfx.play("error"); next(); return; }
      if (phase !== "bite") return;
      const dt = now() - biteAt;
      phase = "idle"; mark.hidden = true; bob.classList.remove("bite");
      const kind: FishKind = dt < 380 && this.rng() < 0.4 ? "vang" : dt < 600 ? "loc" : "ro";
      this.score.fish!.push(kind);
      status.textContent = kind === "vang" ? "Trời ơi, cá chép vàng!" : kind === "loc" ? "Được một con cá lóc!" : "Được một con cá rô!";
      sfx.play(kind === "vang" ? "quest" : "coin");
      img(el("span", "cg-catch " + kind, counts), "cg-fishimg", propUrl(kind === "vang" ? "carp" : "fish"));
      pose(5);
      next();
    });
    pull.dataset.pull = "1";
    const start = () => {
      cast++;
      phase = "wait";
      pose(1); this.later(260, () => { if (phase === "wait") pose(2); }); this.later(620, () => { if (phase === "wait") pose(3); });   // kéo cần ra sau, quăng, rồi đứng chờ
      bob.classList.add("wait");
      status.textContent = `Lần quăng ${cast}/3: chờ phao chìm…`;
      this.later(1200 + this.rng() * 2300, () => {
        if (phase !== "wait") return;
        phase = "bite"; biteAt = now(); mark.hidden = false; bob.classList.add("bite"); pose(4);
        sfx.play("blip");
        this.later(900, () => { if (phase !== "bite") return; phase = "idle"; mark.hidden = true; bob.classList.remove("bite", "wait"); pose(0); status.textContent = "Chậm tay rồi, cá ăn mồi chạy mất."; next(); });
      });
    };
    const next = () => { bob.classList.remove("wait"); if (cast >= 3) { status.textContent += ` Xong ba lần quăng: ${this.score.fish!.length} con cá.`; this.doneButton(act); } else this.later(1100, start); };
    this.later(500, start);
  }

  // ---------------------------------------------------------------- ném vòng
  private ring(stage: HTMLElement, status: HTMLElement, act: HTMLElement): void {
    img(stage, "cg-prop cg-ringtable", propUrl("ringtable"));
    const hero = img(stage, "cg-hero", heroUrl("ring", 1));
    const pose = (k: number) => { hero.src = heroUrl("ring", k); };
    const bar = el("div", "cg-bar", stage);
    const zone = el("div", "cg-zone", bar);
    const needle = el("div", "cg-needle", bar);
    const dots = el("div", "cg-count", stage);
    let left = 0, throws = 0, t0 = now(), zoneAt = 0.4, speed = 1.1;
    const W = 0.18;
    const placeZone = () => { zoneAt = 0.1 + this.rng() * (0.9 - W - 0.1); zone.style.left = `${zoneAt * 100}%`; zone.style.width = `${W * 100}%`; };
    placeZone();
    const pos = () => 0.5 - 0.5 * Math.cos(((now() - t0) / 1000) * speed * Math.PI);
    const tick = () => { left = pos(); needle.style.left = `${left * 100}%`; this.raf = requestAnimationFrame(tick); };
    this.raf = requestAnimationFrame(tick);
    status.textContent = "Vòng 1/3: ném khi kim nằm trong ô xanh.";
    const toss = button("primary", act, "Ném vòng", () => {
      if (throws >= 3) return;
      throws++;
      const p = pos(), hit = p >= zoneAt && p <= zoneAt + W;
      if (hit) this.score.hits = (this.score.hits ?? 0) + 1;
      pose(3); this.later(240, () => pose(4)); this.later(700, () => pose(hit ? 5 : 0));   // vung tay, vòng bay đi, rồi reo mừng / tiếc
      el("span", "cg-dot " + (hit ? "hit" : "miss"), dots, hit ? "◎" : "○");
      sfx.play(hit ? "coin" : "error");
      if (throws >= 3) { cancelAnimationFrame(this.raf); status.textContent = `Trúng ${this.score.hits} trên 3 vòng.`; this.doneButton(act); return; }
      status.textContent = `${hit ? "Trúng rồi!" : "Trượt mất."} Vòng ${throws + 1}/3.`;
      speed += 0.35; t0 = now(); placeZone(); this.later(1100, () => pose(2));
    });
    toss.dataset.toss = "1";
  }

  // ---------------------------------------------------------------- đá cầu
  private kick(stage: HTMLElement, status: HTMLElement, act: HTMLElement): void {
    const court = el("div", "cg-court", stage);
    el("div", "cg-line", court);
    const hero = img(stage, "cg-hero", heroUrl("kick", 0));
    const pose = (k: number) => { hero.src = heroUrl("kick", k); };
    const sh = el("div", "cg-shuttle", court);
    img(sh, "cg-shuttleimg", propUrl("shuttle"));
    const count = el("div", "cg-big", stage, "0");
    let p = 0, v = 0.45, last = now(), over = false;
    const LINE: [number, number] = [0.74, 0.96];
    const finish = (why: string) => {
      over = true; cancelAnimationFrame(this.raf);
      status.textContent = `${why} Giữ cầu được ${this.score.kicks} lần.`;
      pose(this.score.kicks! >= KICK.max ? 5 : 4);
      sfx.play(this.score.kicks! >= KICK.gift ? "quest" : "lost");
      this.doneButton(act);
    };
    const tick = () => {
      const t = now(), dt = Math.min(0.05, (t - last) / 1000); last = t;
      p += v * dt;
      sh.style.top = `${p * 88}%`;
      if (p >= 1) { finish("Cầu rơi xuống đất."); return; }
      this.raf = requestAnimationFrame(tick);
    };
    status.textContent = "Chạm “Đá” khi cầu rơi vào vạch vàng.";
    const kickB = button("primary", act, "Đá", () => {
      if (over) return;
      if (p >= LINE[0] && p <= LINE[1]) {
        this.score.kicks = (this.score.kicks ?? 0) + 1;
        count.textContent = String(this.score.kicks);
        pose(this.score.kicks! % 2 ? 1 : 2);
        sfx.play("blip");
        if (this.score.kicks >= KICK.max) { finish("Giỏi quá, tụi nhỏ phục sát đất!"); return; }
        p = 0; v *= 1.12;
      } else finish(p < LINE[0] ? "Đá hụt rồi." : "Cầu rơi xuống đất.");
    });
    kickB.dataset.kick = "1";
    this.later(600, () => { last = now(); this.raf = requestAnimationFrame(tick); });
  }
}
