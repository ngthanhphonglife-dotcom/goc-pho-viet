import { PATH_NAME, type Path } from "../core/Chapter2";
import { shopSvg } from "./DreamPanel";
import { button, el } from "./dom";
import { Modal } from "./screens";

/** Phase 57: màn kết chương 2 — một năm sau, theo con đường đã chọn. */
export class Chapter2Panel extends Modal {
  constructor(host: HTMLElement) { super(host, "Chương 2", "Chapter2"); }

  /** first = vừa chọn xong (nút "Chơi tiếp"); không thì chỉ xem lại. */
  ending(path: Path, brand: string, lines: string[], effect: string, first: boolean, done?: () => void): void {
    this.body.replaceChildren();
    const pic = el("div", "dr-pic", this.body);
    pic.innerHTML = shopSvg("open", brand);
    const box = el("div", "dr-end", this.body);
    box.dataset.ch2 = "end";
    box.dataset.path = path;
    el("strong", "dr-title", box, `Màn kết chương 2: ${PATH_NAME[path]}`).dataset.ch2 = "title";
    for (const t of lines) el("p", "", box, t);
    const fx = el("p", "note", this.body, effect);
    fx.dataset.ch2 = "effect";
    el("p", "", box, "Câu chuyện khép lại thêm một chương. Góc phố vẫn thức dậy mỗi sáng, và bạn vẫn chơi tiếp được.");
    const row = el("div", "modal-actions", this.body);
    button("primary", row, first ? "Chơi tiếp" : "Đóng", () => { this.close(); done?.(); }).dataset.ch2 = "continue";
    this.open();
  }
}
