import { formatMoney } from "../core/GameState";
import type { SaveService, SlotInfo } from "../core/save";
import { button, el, img } from "./dom";
import { Modal } from "./screens";

const pad = (n: number) => String(n).padStart(2, "0");
function when(iso?: string): string {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}` : "";
}

/** Đang chạy trong app (khung Capacitor), không phải trình duyệt. */
const inApp = (): boolean => (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.() ?? location.protocol === "capacitor:";

export interface SavesActions {
  /** Chơi tiếp ván ở ô này. */
  play(slot: number): void;
  /** Bắt đầu ván mới ở ô này. */
  newGame(slot: number): void;
  /** Dữ liệu vừa đổi (xoá, nhập, khôi phục) → cập nhật Menu. */
  changed(message?: string): void;
}

/** Quản lý ván chơi (Phase 22): 3 ô lưu có ảnh thu nhỏ, tải game, xuất / nhập file, khôi phục bản sao lưu, xoá dữ liệu. Mở từ Menu chính. */
export class SavesPanel extends Modal {
  private file: HTMLInputElement;
  private importSlot = 1;
  private openBackups = 0;
  private armed = "";
  private note!: HTMLElement;
  /** Nội dung + tên file xuất gần nhất (cho test). */
  lastExport: { name: string; text: string } | null = null;

  constructor(host: HTMLElement, private saves: SaveService, private act: SavesActions) {
    super(host, "Ván đã lưu", "Saves");
    this.file = document.createElement("input");
    this.file.type = "file";
    this.file.accept = ".json,application/json";
    this.file.hidden = true;
    this.file.dataset.panel = "import-file";
    this.el.appendChild(this.file);
    this.file.addEventListener("change", () => void this.readFile());
  }

  show(): void {
    this.armed = "";
    this.openBackups = 0;
    this.render();
    this.open();
  }

  private say(text: string, bad = false): void {
    this.note.textContent = text;
    this.note.classList.toggle("bad", bad);
    this.note.hidden = !text;
  }

  /** Nút cần bấm hai lần (xoá, ghi đè): lần đầu đổi chữ, lần hai mới làm. */
  private twoStep(parent: HTMLElement, id: string, label: string, confirm: string, run: () => void): HTMLButtonElement {
    const on = this.armed === id;
    const b = button(on ? "danger" : "", parent, on ? confirm : label, () => {
      if (this.armed === id) { this.armed = ""; run(); } else { this.armed = id; this.render(); }
    });
    return b;
  }

  render(message = "", bad = false): void {
    this.body.replaceChildren();
    el("p", "intro", this.body, "Game tự lưu vào ô đang chơi.");
    this.note = el("p", "sv-note", this.body);
    this.say(message, bad);
    const list = el("div", "sv-slots", this.body);
    for (const s of this.saves.list()) this.slotCard(list, s);
    const foot = el("div", "sv-foot", this.body);
    el("span", "sv-usage", foot, `Đang chiếm khoảng ${Math.max(1, Math.round(this.saves.usage() / 1024))} KB trên máy.`);
    this.twoStep(foot, "wipe", "Xoá toàn bộ dữ liệu", "Bấm lần nữa để xoá HẾT cả 3 ô", () => {
      this.saves.clearAll();
      this.act.changed();
      this.render("Đã xoá toàn bộ ván chơi. Cài đặt vẫn giữ nguyên.");
    }).dataset.panel = "wipe";
    el("p", "note", this.body, "Đổi máy thì xuất file rồi nhập ở máy mới. Dữ liệu chỉ nằm trên máy bạn.");
  }

  private slotCard(list: HTMLElement, s: SlotInfo): void {
    const c = el("div", "sv-slot " + s.status + (s.active ? " active" : ""), list);
    c.dataset.slot = String(s.slot);
    const pic = el("div", "sv-thumb", c);
    if (s.thumb) img(s.thumb, "", pic, "Ảnh ván chơi ô " + s.slot);
    else el("span", "", pic, s.status === "empty" ? "Trống" : s.status === "corrupt" ? "Lỗi" : "Chưa có ảnh");
    const info = el("div", "sv-info", c);
    const h = el("div", "sv-head", info);
    el("strong", "", h, "Ô " + s.slot);
    if (s.active && s.status !== "empty") el("span", "sv-chip", h, "Đang chơi");
    if (s.status === "ok") {
      el("span", "sv-line", info, `${s.name ? s.name + " · " : ""}Ngày ${s.day} · ${formatMoney(s.money!)} · ★ ${s.reputation}`);
      el("span", "sv-time", info, "Lưu lúc " + when(s.savedAt));
    } else el("span", "sv-line", info, s.status === "empty" ? "Chưa có ván chơi" : "Dữ liệu ô này bị lỗi, không mở được");

    const row = el("div", "sv-actions", c);
    if (s.status === "ok") {
      button("primary", row, "Chơi", () => { this.close(); this.act.play(s.slot); }).dataset.play = String(s.slot);
      button("", row, "Xuất file", () => this.export(s.slot)).dataset.export = String(s.slot);
      const bk = button("", row, `Sao lưu (${s.backups})`, () => { this.openBackups = this.openBackups === s.slot ? 0 : s.slot; this.armed = ""; this.render(); });
      bk.dataset.backups = String(s.slot);
      bk.disabled = !s.backups;
    } else {
      button("primary", row, "Ván mới", () => { this.close(); this.act.newGame(s.slot); }).dataset.new = String(s.slot);
    }
    const imp = s.status === "ok"
      ? this.twoStep(row, "import" + s.slot, "Nhập file", "Ghi đè ô này?", () => this.pick(s.slot))
      : button("", row, "Nhập file", () => this.pick(s.slot));
    imp.dataset.import = String(s.slot);
    if (s.status !== "empty") this.twoStep(row, "delete" + s.slot, "Xoá", "Bấm lần nữa để xoá", () => {
      this.saves.clear(s.slot);
      this.act.changed();
      this.render(`Đã xoá ô ${s.slot}.`);
    }).dataset.delete = String(s.slot);

    if (this.openBackups === s.slot && s.status === "ok") {
      const box = el("div", "sv-backups", c);
      el("span", "sv-bk-title", box, "Tự sao lưu mỗi sáng, giữ 3 ngày. Khôi phục thì bản đang chơi vẫn được giữ.");
      for (const d of this.saves.dailies(s.slot)) {
        const r = el("div", "sv-bk", box);
        el("span", "", r, `Sáng ngày ${d.day} · ${formatMoney(d.money)} · ★ ${d.reputation}`);
        this.twoStep(r, `restore${s.slot}-${d.index}`, "Khôi phục", "Chắc chắn?", () => {
          const ok = this.saves.restoreDaily(s.slot, d.index);
          this.act.changed();
          this.render(ok ? `Đã khôi phục ô ${s.slot} về sáng ngày ${d.day}.` : "Không khôi phục được.", !ok);
        }).dataset.restore = String(d.index);
      }
    }
  }

  /**
   * Xuất file. 0.110.1: trong app iPhone, khung web không tải file xuống được (trước đây bấm vào không có gì mà vẫn báo "Đã xuất"),
   * nên mở bảng chia sẻ của máy để người chơi tự chọn "Lưu vào Tệp", AirDrop… Trình duyệt vẫn tải file như cũ.
   */
  private export(slot: number): void {
    const text = this.saves.exportText(slot);
    if (!text) { this.render("Ô này không có gì để xuất.", true); return; }
    const name = this.saves.exportName(slot);
    this.lastExport = { name, text };
    if (inApp()) { void this.share(slot, name, text); return; }
    try {
      const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      this.render(`Đã xuất ô ${slot} ra file ${name}.`);
    } catch {
      this.render("Trình duyệt không cho tải file xuống.", true);
    }
  }

  /** Chỉ báo "đã xuất" khi máy xác nhận file đã được lưu / gửi. */
  private async share(slot: number, name: string, text: string): Promise<void> {
    try {
      const files = [new File([text], name, { type: "application/json" })];
      if (!navigator.share || !navigator.canShare?.({ files })) { this.render("Máy này chưa hỗ trợ xuất file. Ván chơi của bạn vẫn còn nguyên.", true); return; }
      await navigator.share({ files });
      this.render(`Đã xuất ô ${slot} ra file ${name}.`);
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") this.render("Chưa xuất file. Muốn giữ file thì chọn Lưu vào Tệp.");
      else this.render("Không mở được bảng lưu file. Hãy thử lại.", true);
    }
  }

  private pick(slot: number): void {
    this.importSlot = slot;
    this.file.value = "";
    this.file.click();
  }

  private async readFile(): Promise<void> {
    const f = this.file.files?.[0];
    if (!f) return;
    let text = "";
    try { text = await f.text(); } catch { this.render("Không đọc được file.", true); return; }
    this.importText(text, this.importSlot);
  }

  /** Nhập nội dung file vào một ô (test gọi thẳng). */
  importText(text: string, slot: number): void {
    const r = this.saves.importText(text, slot);
    this.act.changed();
    this.render(r.ok ? `Đã nhập file vào ô ${slot} (ngày ${r.day}). Bấm "Chơi" để tiếp tục ván đó.` : r.error, !r.ok);
  }
}
