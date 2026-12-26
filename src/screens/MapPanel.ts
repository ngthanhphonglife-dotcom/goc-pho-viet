import type { Areas } from "../core/Areas";
import { ZONES, type ZoneId } from "../data/zones";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const THUMBS = import.meta.env.BASE_URL + "art/world/zones/";

/** Bản đồ khu phố (Phase 19): các khu nối nhau dọc con đường; chạm "Đi tới" để tới nơi. */
export class MapPanel extends Modal {
  constructor(host: HTMLElement, private areas: Areas, private info: { here: () => ZoneId; quest: () => { title: string; zone: ZoneId } | null; cart2?: () => ZoneId | null; chill?: () => void; changes?: () => { day: number; note: string }[] }, private go: (id: ZoneId) => void, private moveStall: (id: ZoneId) => void = () => {}) {
    super(host, "Bản đồ khu phố", "Map");
  }

  show(): void {
    this.render();
    this.open();
  }

  private render(): void {
    this.body.replaceChildren();
    const here = this.info.here();
    const q = this.info.quest();
    if (q) {
      const line = el("p", "map-quest", this.body);
      el("span", "map-pin q", line, "!");
      { const t = el("span", "", line); el("span", "", t, q.title); el("span", "", t, " · "); el("span", "", t, ZONES.find((z) => z.id === q.zone)!.name); }
    }
    // dải bản đồ: con đường chạy qua các khu theo đúng thứ tự trên phố
    const strip = el("div", "map-strip", this.body);
    for (const z of ZONES) {
      const open = this.areas.unlocked(z.id);
      const seg = el("div", "map-seg " + z.id + (open ? "" : " locked") + (z.id === here ? " here" : ""), strip);
      seg.dataset.seg = z.id;
      seg.style.flexGrow = String(z.x1 - z.x0);
      el("span", "map-seg-name", seg, z.name.replace(" Hiên Nhà", ""));
      if (z.id === here) el("span", "map-pin", seg, "Bạn");
      else if (q && q.zone === z.id) el("span", "map-pin q", seg, "!");
      if (!open) el("span", "map-lock", seg, `Lv.${z.level}`);
    }
    el("div", "map-road", strip);
    // Phase 71: chill ngoài giờ
    if (this.info.chill) { const b = button("primary map-chill", el("div", "map-chill-row", this.body), "Đi chill ngoài giờ", () => { this.close(); this.info.chill!(); }); b.dataset.map = "chill"; }

    const list = el("div", "map-list", this.body);
    for (const z of ZONES) {
      const open = this.areas.unlocked(z.id);
      const card = el("div", "map-card" + (open ? "" : " locked") + (z.id === here ? " here" : ""), list);
      card.dataset.zone = z.id;
      img(THUMBS + z.id + ".png", "map-thumb", card, z.name);
      const info = el("div", "map-info", card);
      el("strong", "", info, z.name);
      if (!open) el("span", "map-blurb", info, z.blurb);
      el("span", "map-perk", info, z.perk);
      const at = this.areas.stall.id === z.id;
      if (z.stall && z.id !== "hoasua") { const m = el("span", "map-sell", info, "Bán hàng: "); el("span", "", m, z.stall.note); }
      else if (!z.stall) el("span", "map-sell no", info, "Không bán hàng ở đây.");
      if (at) el("span", "map-stall", info, "Quầy đang ở đây");
      if (this.info.cart2?.() === z.id) el("span", "map-stall c2", info, "Xe thứ hai ở đây").dataset.mapCart2 = "1";
      const act = el("div", "map-act", card);
      if (!open) el("span", "map-need", act, `Mở khi uy tín đạt Lv.${z.level}`);
      else if (z.id === here) el("span", "map-here", act, "Bạn đang ở đây");
      else button("primary small", act, "Đi tới", () => { this.close(); this.go(z.id); }).dataset.go = z.id;
      if (open && z.stall && !at && this.info.cart2?.() !== z.id) button("small", act, "Dời quầy tới", () => { this.close(); this.moveStall(z.id); }).dataset.move = z.id;
    }
    // Phase 59: phố đổi thay theo năm tháng
    const ch = this.info.changes?.() ?? [];
    if (ch.length) {
      el("h3", "q-section", this.body, "Phố đổi thay");
      const ul = el("ul", "dr-reqs", this.body);
      ul.dataset.map = "changes";
      for (const c of ch) el("li", "", ul, `Ngày ${c.day}: ${c.note}`);
    }
    const n = this.areas.next;
    if (n) el("p", "note", this.body, `Khu kế tiếp: ${n.name} (uy tín Lv.${n.level}).`);
  }
}
