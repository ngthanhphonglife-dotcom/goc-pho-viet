import { formatMoney, type GameState } from "../core/GameState";
import { BATCH_G, BATCH_MAX, BATCH_MIN, ROAST_SEC, ZONES, type Level, type Result, type Roast } from "../core/Roast";
import { DAY_START } from "../core/TimeSystem";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const clock = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

const SYNC = import.meta.env.BASE_URL + "art/sync/";
/** 0.101.93: hạt cà phê vẽ tay 5 độ chín (xanh → nhạt → vừa → đậm → cháy): hiện lần lượt theo vị trí kim (chồng mờ dần). */
const beanOpacity = (p: number, i: number): number => Math.max(0, 1 - Math.abs(Math.max(0, Math.min(1, p)) * 4 - i));
/** Kim đồng hồ nhiệt quay từ -125° (nguội) tới +105° (cháy). */
const dialAngle = (p: number): number => -125 + Math.max(0, Math.min(1, p)) * 230;

const SAY: Record<Result, string> = {
  perfect: "Hoàn hảo! Hạt chín đều, thơm lừng. Mẻ này pha ly nào cũng ngon hơn.",
  good: "Khá đẹp. Hạt rang ngon, ly pha lên một bậc.",
  raw: "Ra lò sớm quá, hạt còn sống và chua gắt. Hạt này dùng như hạt thường.",
  burnt: "Cháy rồi! Khói um cả quán. Hạt này dùng như hạt thường.",
};

/** Phase 54: bảng Rang cà phê (sáng sớm). Mua hạt xanh, chọn rang vừa / rang đậm, canh thang màu rồi "Ra lò". */
export class RoastPanel extends Modal {
  private level: Level = "light";
  private msg = "";
  private result: Result | null = null;
  /** Đang rang: mốc bắt đầu (ms). */
  private since = 0;
  private raf = 0;
  /** Vị trí lúc ra lò gần nhất (để kim và màu hạt đứng yên sau khi ra lò). */
  private last = 0;
  /** Test: cố định vị trí lúc ra lò (0–1). */
  debugPos: number | null = null;
  private fillEl: HTMLElement | null = null;
  private beanEl: HTMLElement | null = null;
  private dialEl: HTMLElement | null = null;
  private resolve: ((minutes: number) => void) | null = null;

  constructor(host: HTMLElement, private state: GameState, private roast: Roast, private onRoasted: () => void) {
    super(host, "Rang cà phê", "Roast");
  }

  get running(): boolean { return this.since > 0; }
  /** Phút đã mất đầu ngày. */
  get minutes(): number { return this.roast.batches * BATCH_MIN; }
  private pos(): number { return this.debugPos ?? Math.min(1, (performance.now() - this.since) / (ROAST_SEC * 1000)); }

  show(): Promise<number> {
    this.msg = ""; this.result = null; this.since = 0; this.last = 0;
    this.level = this.state.value.roast?.level ?? "light";
    this.state.update((s) => { s.roast = { batches: 0, perfect: s.roast?.perfect ?? 0, level: this.level }; });
    this.onClose = () => this.done();
    this.render();
    this.open();
    return new Promise((r) => { this.resolve = r; });
  }

  private done(): void {
    if (!this.resolve) return;
    cancelAnimationFrame(this.raf);
    this.since = 0;
    const r = this.resolve, m = this.minutes;
    this.resolve = null;
    this.onClose = null;
    this.close();
    r(m);
  }

  private render(): void {
    const s = this.state.value, z = ZONES[this.level], price = this.roast.price(), n = this.roast.batches;
    this.body.replaceChildren();
    el("p", "wh-time", this.body, "Sáng sớm, máy rang nhỏ sau quầy. Hạt xanh rẻ hơn hạt rang sẵn, nhưng phải canh lửa.").dataset.rs = "intro";
    el("p", "shop-money", this.body, "Tiền của bạn: " + formatMoney(s.money)).dataset.rs = "money";
    const seg = el("div", "seg", this.body);
    for (const k of ["light", "dark"] as Level[]) {
      const b = button("seg-btn" + (k === this.level ? " on" : ""), seg, ZONES[k].name, () => { if (!this.running) { this.level = k; this.render(); } });
      b.dataset.roast = k;
      (b as HTMLButtonElement).disabled = this.running;
    }
    el("p", "note", this.body, z.taste).dataset.rs = "taste";
    // thang màu hạt: vùng khá (nhạt) và vùng hoàn hảo (đậm), kim chạy từ trái sang phải
    const bar = el("div", "rs-bar", this.body);
    bar.dataset.rs = "bar";
    const zone = (a: number, b: number, cls: string) => { const e = el("i", cls, bar); e.style.left = a * 100 + "%"; e.style.width = (b - a) * 100 + "%"; };
    zone(z.good[0], z.good[1], "rs-zg");
    zone(z.perfect[0], z.perfect[1], "rs-zp");
    zone(z.burn, 1, "rs-zb");
    this.fillEl = el("b", "rs-needle", bar);
    this.fillEl.style.left = this.last * 100 + "%";
    // sân khấu: máy rang chibi (có khói khi đang rang), đồng hồ nhiệt, hạt đổi màu theo độ chín, bao hạt và muỗng
    const stage = el("div", "rs-stage" + (this.running ? " on" : ""), this.body);
    stage.dataset.rs = "stage";
    img(SYNC + "roaster.png", "rs-machine", stage, "Máy rang").draggable = false;
    img(SYNC + "smoke.png", "rs-smoke", stage, "").draggable = false;
    const dial = el("div", "rs-dial", stage);
    img(SYNC + "dial_face.png", "", dial, "Đồng hồ nhiệt").draggable = false;
    this.dialEl = el("i", "rs-hand", dial);
    this.dialEl.style.transform = `rotate(${dialAngle(this.last)}deg)`;
    el("b", "rs-hub", dial);
    this.beanEl = el("div", "rs-bean", stage);
    this.beanEl.dataset.rs = "bean";
    for (let i = 0; i < 5; i++) img(SYNC + "bean" + i + ".png", "", this.beanEl, "").draggable = false;
    this.setBean(this.last);
    img(SYNC + "sack.png", "rs-sack", stage, "").draggable = false;
    img(SYNC + "scoop.png", "rs-scoop", stage, "").draggable = false;
    if (this.msg) el("p", "wh-msg" + (this.result ? " rs-" + this.result : ""), this.body, this.msg).dataset.rs = "msg";
    const row = el("div", "modal-actions", this.body);
    const can = !this.running && n < BATCH_MAX && s.money >= price;
    const go = button("", row, this.running ? "Đang rang..." : n >= BATCH_MAX ? "Hết mẻ" : s.money < price ? "Không đủ tiền" : `Cho mẻ ${BATCH_G} g vào máy (${formatMoney(price)})`, () => this.start());
    go.dataset.panel = "start";
    (go as HTMLButtonElement).disabled = !can;
    const drop = button("primary", row, "Ra lò", () => this.drop());
    drop.dataset.panel = "drop";
    (drop as HTMLButtonElement).disabled = !this.running;
    el("p", "note", this.body, "Ra lò khi kim chạy vào vùng xanh đậm của thang.");
    el("p", "note", this.body, `Mỗi mẻ ${BATCH_G} g, mất ${BATCH_MIN} phút. Tối đa ${BATCH_MAX} mẻ (đã rang ${n}). Chỉ dùng tiền trong game.`);
    const home = button("primary", el("div", "modal-actions", this.body), `Về quán (tới ${clock(DAY_START + this.minutes)})`, () => this.done());
    home.dataset.panel = "home";
  }

  /** Hạt hiện đúng màu theo độ rang và kim đồng hồ nhiệt chạy theo. */
  private setBean(p: number): void {
    if (this.beanEl) [...this.beanEl.children].forEach((c, i) => { (c as HTMLElement).style.opacity = String(beanOpacity(p, i)); });
    if (this.dialEl) this.dialEl.style.transform = `rotate(${dialAngle(p)}deg)`;
  }

  private start(): void {
    if (this.running || this.roast.batches >= BATCH_MAX || this.state.value.money < this.roast.price()) return;
    this.msg = ""; this.result = null; this.last = 0;
    this.since = performance.now();
    this.render();
    const tick = () => {
      if (!this.running) return;
      const p = this.pos();
      if (this.fillEl) this.fillEl.style.left = p * 100 + "%";
      this.setBean(p);
      if (p >= 1 && this.debugPos === null) { this.drop(); return; }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private drop(): void {
    if (!this.running) return;
    cancelAnimationFrame(this.raf);
    this.last = this.pos();
    const res = this.roast.judge(this.level, this.last);
    this.since = 0;
    if (!this.roast.roast(this.level, res)) { this.msg = "Không đủ tiền mua hạt xanh."; this.result = null; this.render(); return; }
    this.result = res;
    this.msg = SAY[res];
    this.onRoasted();
    this.render();
  }
}
