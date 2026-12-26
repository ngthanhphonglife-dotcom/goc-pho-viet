import { CUP_PACK, SIGNS, type Brand } from "../core/Brand";
import { formatMoney } from "../core/GameState";
import { button, el, more } from "./dom";
import { Modal } from "./screens";

const BUZZ: Record<string, string> = { good: "Đang được khen", normal: "Bình thường", bad: "Đang bị chê" };

/** Phase 37: bảng Thương hiệu quán — độ nhận biết, tiếng tăm, khách quen, bảng hiệu, ly in tên, tin đồn gần nhất. */
export class BrandPanel extends Modal {
  constructor(host: HTMLElement, private brand: Brand, private ctx: () => { shop: string; level: number; money: number },
    private act: { sign: () => void; cups: () => void }) { super(host, "Thương hiệu quán", "Brand"); }

  show(): void {
    this.body.replaceChildren();
    const b = this.brand, d = b.data, k = this.ctx();
    el("p", "intro", this.body, `“${k.shop}” · ${formatMoney(k.money)}`);
    // độ nhận biết
    const aw = el("div", "pp-card valid", this.body);
    aw.dataset.brand = "aw";
    const h = el("div", "pp-head", aw);
    el("strong", "", h, "Độ nhận biết");
    el("span", "pp-chip valid", h, `${b.awareness}/100`);
    const bar = el("div", "rep-bar", aw);
    el("i", "", bar).style.width = b.awareness + "%";
    el("span", "pp-why", aw, `Khoảng ${b.regulars} người nhớ tên quán · khách +${Math.round((b.rateMul - 1) * 100)}%`);
    // tiếng tăm
    const bz = b.buzzLabel;
    const buzz = el("div", "pp-card " + (bz === "bad" ? "expired" : "valid"), this.body);
    buzz.dataset.brand = "buzz";
    const hb = el("div", "pp-head", buzz);
    el("strong", "", hb, "Tiếng tăm");
    el("span", "pp-chip " + (bz === "bad" ? "expired" : bz === "good" ? "valid" : "pending"), hb, BUZZ[bz]);
    el("span", "pp-status", buzz, d.rumor ? `Ngày ${d.rumor.day}: ${d.rumor.text}` : "Chưa có tin đồn nào.");
    el("span", "pp-why", buzz, "Khách vui thì khen, chờ lâu bỏ đi thì chê.");
    // bảng hiệu
    const sg = el("div", "pp-card valid", this.body);
    sg.dataset.brand = "sign";
    const hs = el("div", "pp-head", sg);
    el("strong", "", hs, "Biển tên trên xe");
    el("span", "pp-chip " + (d.sign ? "valid" : "none"), hs, d.sign ? SIGNS[d.sign - 1].name : "Chưa có");
    const n = b.nextSign();
    if (n) {
      el("span", "pp-why", sg, `${n.name}: người đi ngang nhớ tên quán mỗi ngày.`);
      const row = el("div", "of-row", sg);
      const why = b.signBlocked(k.level);
      const t = el("div", "of-info", row);
      el("span", "", t, why ?? `Cần uy tín Lv.${n.needRep}`);
      const btn = button("primary", row, formatMoney(n.price), this.act.sign);
      btn.dataset.brand = "buy-sign";
      btn.disabled = why !== null;
    } else el("span", "pp-why", sg, "Đã sơn nổi và có đèn rọi.");
    // ly in tên
    const cu = el("div", "pp-card valid", this.body);
    cu.dataset.brand = "cups";
    const hc = el("div", "pp-head", cu);
    el("strong", "", hc, "Ly in tên quán");
    el("span", "pp-chip " + (d.cups ? "valid" : "none"), hc, `Còn ${d.cups} ly`);
    el("span", "pp-why", cu, "Khách mang ly đi, ai thấy cũng biết tên quán.");
    const row = el("div", "of-row", cu);
    el("div", "of-info", row);
    const cb = button("primary", row, `Đặt ${CUP_PACK.n} ly · ${formatMoney(CUP_PACK.price)}`, this.act.cups);
    cb.dataset.brand = "buy-cups";
    cb.disabled = b.cupsBlocked() !== null;
    more("brand-how", this.body, "Làm sao để nhiều người biết quán?", "Bán được ly nào là thêm người nhớ tên. Ly in tên, biển tên và tờ rơi ở công viên giúp nhanh hơn. Nghỉ bán lâu thì người ta quên dần.");
    const act = el("div", "modal-actions", this.body);
    button("primary", act, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
