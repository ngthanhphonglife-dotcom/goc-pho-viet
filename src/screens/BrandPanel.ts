import { CUP_PACK, SIGNS, type Brand } from "../core/Brand";
import { formatMoney } from "../core/GameState";
import { button, el } from "./dom";
import { Modal } from "./screens";

const BUZZ: Record<string, string> = { good: "Đang được khen", normal: "Bình thường", bad: "Đang bị chê" };

/** Phase 37: bảng Thương hiệu quán — độ nhận biết, tiếng tăm, khách quen, bảng hiệu, ly in tên, tin đồn gần nhất. */
export class BrandPanel extends Modal {
  constructor(host: HTMLElement, private brand: Brand, private ctx: () => { shop: string; level: number; money: number },
    private act: { sign: () => void; cups: () => void }) { super(host, "Thương hiệu quán", "Brand"); }

  show(): void {
    this.body.replaceChildren();
    const b = this.brand, d = b.data, k = this.ctx();
    el("p", "intro", this.body, `“${k.shop}” · đang có ${formatMoney(k.money)}`);
    // độ nhận biết
    const aw = el("div", "pp-card valid", this.body);
    aw.dataset.brand = "aw";
    const h = el("div", "pp-head", aw);
    el("strong", "", h, "Độ nhận biết");
    el("span", "pp-chip valid", h, `${b.awareness}/100`);
    const bar = el("div", "rep-bar", aw);
    el("i", "", bar).style.width = b.awareness + "%";
    el("span", "pp-why", aw, `Khoảng ${b.regulars} khách quen biết tới quán qua tên. Bán được ly nào, khách nhớ tên thêm một chút; ly in tên, bảng hiệu, tờ rơi ở công viên giúp nhớ nhanh hơn. Không thấy quán lâu thì người ta quên dần.`);
    // tiếng tăm
    const bz = b.buzzLabel;
    const buzz = el("div", "pp-card " + (bz === "bad" ? "expired" : "valid"), this.body);
    buzz.dataset.brand = "buzz";
    const hb = el("div", "pp-head", buzz);
    el("strong", "", hb, "Tiếng tăm");
    el("span", "pp-chip " + (bz === "bad" ? "expired" : bz === "good" ? "valid" : "pending"), hb, BUZZ[bz]);
    el("span", "pp-status", buzz, d.rumor ? `Ngày ${d.rumor.day}: ${d.rumor.text}` : "Chưa có tin đồn nào về quán.");
    el("span", "pp-why", buzz, `Khách vừa ý thì khen, chờ lâu bỏ đi thì chê. Được khen nhiều sẽ có tin đồn tốt (thêm người biết quán); bị chê nhiều sẽ có tin đồn xấu. Khách đông hơn nhờ thương hiệu: +${Math.round((b.rateMul - 1) * 100)}%.`);
    // bảng hiệu
    const sg = el("div", "pp-card valid", this.body);
    sg.dataset.brand = "sign";
    const hs = el("div", "pp-head", sg);
    el("strong", "", hs, "Biển tên trên xe");
    el("span", "pp-chip " + (d.sign ? "valid" : "none"), hs, d.sign ? SIGNS[d.sign - 1].name : "Chưa có");
    const n = b.nextSign();
    if (n) {
      el("span", "pp-why", sg, `${n.name}: ${n.text} Người đi ngang nhớ tên quán mỗi ngày.`);
      const row = el("div", "of-row", sg);
      const why = b.signBlocked(k.level);
      const t = el("div", "of-info", row);
      el("span", "", t, why ?? `Cần uy tín Lv.${n.needRep}`);
      const btn = button("primary", row, formatMoney(n.price), this.act.sign);
      btn.dataset.brand = "buy-sign";
      btn.disabled = why !== null;
    } else el("span", "pp-why", sg, "Biển tên trên xe đã sơn nổi và có đèn rọi, sáng cả buổi tối.");
    // ly in tên
    const cu = el("div", "pp-card valid", this.body);
    cu.dataset.brand = "cups";
    const hc = el("div", "pp-head", cu);
    el("strong", "", hc, "Ly in tên quán");
    el("span", "pp-chip " + (d.cups ? "valid" : "none"), hc, `Còn ${d.cups} ly`);
    el("span", "pp-why", cu, `Khách mang ly đi khắp phố, ai thấy cũng biết tên quán. Mỗi lần đặt ${CUP_PACK.n} ly.`);
    const row = el("div", "of-row", cu);
    el("div", "of-info", row);
    const cb = button("primary", row, `Đặt ${CUP_PACK.n} ly · ${formatMoney(CUP_PACK.price)}`, this.act.cups);
    cb.dataset.brand = "buy-cups";
    cb.disabled = b.cupsBlocked() !== null;
    const act = el("div", "modal-actions", this.body);
    button("primary", act, "Đóng", () => this.close()).dataset.panel = "close";
    this.open();
  }
}
