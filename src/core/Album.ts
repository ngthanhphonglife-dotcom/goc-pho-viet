import type { GameState } from "./GameState";

/**
 * Phase 58 — Sổ ảnh kỷ niệm.
 * Khoảnh khắc đáng nhớ tự dán vào sổ (ly đầu tiên, khách quen đầu tiên, hội chợ, qua cơn bão, khai trương, bắt tay với Khang,
 * mẹ lên thăm, ngã rẽ…), mỗi tấm là một bức tranh vẽ bằng mã. Người chơi tự chụp thêm góc phố lúc đang chơi (ảnh lưu trên máy,
 * không gửi đi đâu) và ghi chú dưới mỗi tấm.
 */
export type MomentKind = "ly-dau" | "ly-100" | "ly-1000" | "khach-quen" | "lv3" | "lv5" | "hoi-cho" | "bao" | "ngap" | "nong"
  | "khai-truong" | "ban-hang-xom" | "me-tham" | "nga-re" | "cay-lon" | "chia-tay" | "pho-xua" | "ganh-rau" | "hoang-hon" | "chup";
export const MOMENTS: Record<MomentKind, { title: string; cap: (x: string) => string }> = {
  "ly-dau": { title: "Ly cà phê đầu tiên", cap: () => "Ly đầu tiên bán ra từ chiếc xe nhỏ ở phố Hiên Nhà. Tay còn run, mà vui ghê." },
  "ly-100": { title: "Ly thứ 100", cap: () => "Một trăm ly. Bắt đầu nhớ được ai thích ngọt, ai thích đắng." },
  "ly-1000": { title: "Ly thứ 1.000", cap: () => "Một ngàn ly. Cái phin cũ đã mòn vành." },
  "khach-quen": { title: "Khách quen đầu tiên", cap: (x) => `${x} giờ chỉ cần nói “như mọi khi”.` },
  "lv3": { title: "Cả phố biết tới quán", cap: () => "Uy tín Lv.3: người ta đã chỉ đường nhau tới quán." },
  "lv5": { title: "Quán có tiếng", cap: () => "Uy tín Lv.5: khách ở phường khác cũng tìm tới." },
  "hoi-cho": { title: "Đêm hội chợ", cap: () => "Gian hàng của quán giữa phố đi bộ, cờ bay rực rỡ, nhạc vang cả tối." },
  "bao": { title: "Qua cơn bão", cap: () => "Gió giật cả buổi chiều. Sáng hôm sau phố lại sáng trong." },
  "ngap": { title: "Ngày phố ngập", cap: () => "Nước lên tới mắt cá, cả phố xắn quần dắt xe. Vẫn có người ghé uống ly nóng." },
  "nong": { title: "Trưa nắng như đổ lửa", cap: () => "Nắng gắt cả ngày, ly trà đá bán không kịp tay." },
  "khai-truong": { title: "Ngày khai trương", cap: (x) => `Quán ${x} mở cửa, lẵng hoa xếp hai bên, cả phố ghé chung vui.` },
  "ban-hang-xom": { title: "Bắt tay với Khang", cap: () => "Hai quán hai bên đường, mỗi quán một gu." },
  "me-tham": { title: "Mẹ lên thăm quán", cap: () => "Mẹ đứng trước bảng hiệu hồi lâu, cười mà mắt đỏ hoe." },
  "nga-re": { title: "Ngã rẽ", cap: (x) => `Chọn con đường: ${x}.` },
  "cay-lon": { title: "Hàng cây rợp bóng", cap: () => "Hàng cây trồng năm nào giờ đã che mát cả vỉa hè bên kia đường." },
  "chia-tay": { title: "Chia tay bé Vy", cap: () => "Bé Vy theo ba mẹ vào Đà Lạt. Ly trà tắc cuối có ghi lời chúc." },
  "pho-xua": { title: "Tấm ảnh phố xưa", cap: () => "Ông Bảy để lại tấm ảnh phố Hiên Nhà năm ông ba mươi tuổi. Bà nhà ông cười ở góc trái." },
  "ganh-rau": { title: "Gánh rau có người nối", cap: () => "Cô Sáu dắt con gái tới quán. Gánh rau của má cô giờ có người nối." },
  "hoang-hon": { title: "Quán lúc phố lên đèn", cap: () => "Anh Phong tặng tấm ảnh quán lên đèn, treo ngay cửa phòng triển lãm." },
  "chup": { title: "Ảnh tự chụp", cap: () => "Góc phố lúc này." },
};
/** Số ảnh tự chụp tối đa (ảnh lưu trên máy). */
export const SHOTS_MAX = 9;
export const NOTE_MAX = 80;

export interface Photo {
  id: string; kind: MomentKind; day: number; minute: number;
  /** chi tiết riêng: tên khách quen, tên quán, con đường… */
  x?: string;
  /** hình người trong ảnh (chân dung khách quen) */
  look?: string;
  note?: string;
}

/** Làm sạch sổ ảnh khi tải save (giữ đúng kiểu, cắt độ dài). */
export function cleanAlbum(raw: unknown): Photo[] {
  if (!Array.isArray(raw)) return [];
  const kinds = new Set(Object.keys(MOMENTS));
  const out: Photo[] = [];
  for (const p of raw.slice(0, 60)) {
    if (!p || typeof p !== "object") continue;
    const o = p as Record<string, unknown>;
    if (typeof o.id !== "string" || o.id.length > 24 || typeof o.kind !== "string" || !kinds.has(o.kind) || typeof o.day !== "number" || typeof o.minute !== "number") continue;
    const ph: Photo = { id: o.id, kind: o.kind as MomentKind, day: Math.max(1, Math.floor(o.day)), minute: Math.max(0, Math.min(1439, Math.floor(o.minute))) };
    if (typeof o.x === "string") ph.x = o.x.slice(0, 60);
    if (typeof o.look === "string" && /^[a-z0-9_]{1,20}$/.test(o.look)) ph.look = o.look;
    if (typeof o.note === "string" && o.note.trim()) ph.note = o.note.slice(0, NOTE_MAX);
    out.push(ph);
  }
  return out;
}

export class Album {
  enabled = true;
  constructor(private state: GameState) {}

  get list(): Photo[] { return this.state.value.album ?? []; }
  has(kind: MomentKind): boolean { return this.list.some((p) => p.kind === kind); }
  get(id: string): Photo | undefined { return this.list.find((p) => p.id === id); }
  get shots(): number { return this.list.filter((p) => p.kind === "chup").length; }

  /** Dán một khoảnh khắc (mỗi loại một lần, trừ ảnh tự chụp). Trả về ảnh vừa dán hoặc null. */
  add(kind: MomentKind, day: number, minute: number, extra: { x?: string; look?: string } = {}): Photo | null {
    if (!this.enabled || (kind !== "chup" && this.has(kind)) || (kind === "chup" && this.shots >= SHOTS_MAX)) return null;
    const n = this.list.length;
    const id = (kind === "chup" ? "c" : "m") + day + "-" + minute + "-" + n;
    const ph: Photo = { id, kind, day, minute, ...(extra.x ? { x: extra.x } : {}), ...(extra.look ? { look: extra.look } : {}) };
    this.state.update((s) => { s.album = [...(s.album ?? []), ph]; });
    return ph;
  }
  setNote(id: string, note: string): void {
    const t = note.trim().slice(0, NOTE_MAX);
    this.state.update((s) => { const p = s.album?.find((q) => q.id === id); if (p) { if (t) p.note = t; else delete p.note; } });
  }
  /** Chỉ bỏ được ảnh tự chụp (khoảnh khắc là kỷ niệm, giữ lại). */
  remove(id: string): boolean {
    const p = this.get(id);
    if (!p || p.kind !== "chup") return false;
    this.state.update((s) => { s.album = (s.album ?? []).filter((q) => q.id !== id); });
    return true;
  }
  title(p: Photo): string { return MOMENTS[p.kind].title; }
  caption(p: Photo): string { return MOMENTS[p.kind].cap(p.x ?? ""); }
}
