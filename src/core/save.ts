import { cleanAlbum } from "./Album";
import { isSpecialId } from "./SpecialGuests";
import { isChillId } from "./Chill";
import { cleanRoles } from "./Roles";
import { cleanDebt } from "./Debt";
import { cleanEvents } from "./Events";
import { cleanLaw } from "./Law";
import { cleanGoal } from "./Goal";
import { EVENTS } from "../data/events";
import { STOCK_MAX, cleanMoney, cleanReputation } from "../data/economy";
import { READY_MAX } from "../data/items";
import type { GameStateData } from "./GameState";
import { deepClone } from "./clone";

/**
 * Lưu game. Giao diện SaveStore để sau này (app Capacitor) thay localStorage bằng Preferences/Filesystem
 * mà không đổi phần còn lại.
 */
export interface SaveStore {
  read(key: string): string | null;
  write(key: string, value: string): void;
  remove(key: string): void;
}

export class LocalSaveStore implements SaveStore {
  read(key: string): string | null {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  write(key: string, value: string): void {
    localStorage.setItem(key, value); // lỗi (đầy bộ nhớ, chế độ riêng tư) ném ra để SaveService báo
  }
  remove(key: string): void {
    try { localStorage.removeItem(key); } catch { /* bỏ qua */ }
  }
}

/** Bộ nhớ tạm cho test/khi trình duyệt chặn lưu. */
export class MemorySaveStore implements SaveStore {
  private m = new Map<string, string>();
  read(key: string) { return this.m.has(key) ? this.m.get(key)! : null; }
  write(key: string, value: string) { this.m.set(key, value); }
  remove(key: string) { this.m.delete(key); }
}

export const SAVE_VERSION = 1;
const KEY = "gpv.save";
const BACKUP = "gpv.save.bak";

export interface SaveFile {
  version: number;
  savedAt: string;
  state: GameStateData;
}

export type LoadResult =
  | { status: "none" }
  | { status: "ok"; file: SaveFile; fromBackup: boolean }
  | { status: "corrupt" };

function isNum(v: unknown, min = -Infinity, max = Infinity): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
}

/** Kiểm tra cấu trúc save (không tin dữ liệu trong bộ nhớ trình duyệt). */
export function validate(raw: unknown): SaveFile | null {
  if (!raw || typeof raw !== "object") return null;
  const f = raw as Partial<SaveFile>;
  if (!isNum(f.version, 1, SAVE_VERSION) || typeof f.savedAt !== "string" || !f.state || typeof f.state !== "object") return null;
  const s = f.state as Partial<GameStateData>;
  if (!isNum(s.day, 1, 100000) || !isNum(s.minuteOfDay, 0, 1439) || !isNum(s.money, -1e12, 1e12) || !isNum(s.reputation, -1e6, 1e6)) return null;
  if (!s.weather || typeof s.weather.label !== "string" || !isNum(s.weather.temperatureC, -20, 60)) return null;
  if (!Array.isArray(s.quests)) return null;
  if (s.player !== undefined && (!s.player || !isNum(s.player.x, -1e5, 1e5) || !isNum(s.player.y, -1e5, 1e5))) return null;
  for (const q of s.quests) {
    if (!q || typeof q.id !== "string" || typeof q.title !== "string" || !isNum(q.current, 0) || !isNum(q.target, 0)) return null;
  }
  // Phase 24: số trong save luôn được đưa về khoảng hợp lệ (tiền, uy tín, kho, khay)
  s.money = cleanMoney(s.money);
  s.reputation = cleanReputation(s.reputation);
  if (s.stock && typeof s.stock === "object") for (const k of Object.keys(s.stock)) { const n = s.stock[k]; s.stock[k] = isNum(n) ? Math.min(STOCK_MAX, Math.max(0, Math.floor(n))) : 0; }
  if (s.debt !== undefined) s.debt = cleanDebt(s.debt);
  if (s.law !== undefined) s.law = cleanLaw(s.law);
  if (s.goal !== undefined) s.goal = cleanGoal(s.goal);   // Phase 112
  if (s.roles !== undefined) s.roles = cleanRoles(s.roles);
  if (s.album !== undefined) s.album = cleanAlbum(s.album);   // Phase 58
  if (s.vips !== undefined) {   // Phase 70: khách đặc biệt (chỉ giữ id hợp lệ, số chương 0–3)
    const out: NonNullable<typeof s.vips> = {};
    if (s.vips && typeof s.vips === "object") for (const [k, v] of Object.entries(s.vips)) {
      if (!isSpecialId(k) || !v || typeof v !== "object" || !isNum(v.ch)) continue;
      out[k] = { ch: Math.max(0, Math.min(3, Math.floor(v.ch))), ...(isNum(v.day) ? { day: Math.max(1, Math.floor(v.day)) } : {}) };
    }
    s.vips = out;
  }
  if (s.chill !== undefined) {   // Phase 71: chill ngoài giờ
    const c = s.chill as unknown as Record<string, unknown> | null;
    if (!c || typeof c !== "object" || !isNum(c.day)) delete s.chill;
    else {
      const best: Record<string, number> = {};
      if (c.best && typeof c.best === "object") for (const [k, v] of Object.entries(c.best)) if (isChillId(k) && isNum(v)) best[k] = Math.max(0, Math.min(99, Math.floor(v)));
      s.chill = { day: Math.max(1, Math.floor(c.day as number)), done: Array.isArray(c.done) ? c.done.filter(isChillId) : [], best,
        gifts: Array.isArray(c.gifts) ? c.gifts.filter((g): g is string => typeof g === "string" && g.length < 30).slice(0, 10) : [] };
    }
  }
  if (s.minds !== undefined) {
    const out: NonNullable<typeof s.minds> = {};
    if (s.minds && typeof s.minds === "object") for (const [k, v] of Object.entries(s.minds).slice(0, 40)) {
      if (!v || typeof v !== "object" || k.length > 20) continue;
      const op = typeof v.op === "number" && isFinite(v.op) ? Math.max(-5, Math.min(5, Math.round(v.op))) : 0;
      const fr: Record<string, number> = {};
      if (v.fr && typeof v.fr === "object") for (const [f, n] of Object.entries(v.fr).slice(0, 40)) if (typeof n === "number" && isFinite(n) && f.length <= 20) fr[f] = Math.max(0, Math.min(999, Math.round(n)));
      if (op || Object.keys(fr).length) out[k] = { ...(op ? { op } : {}), ...(Object.keys(fr).length ? { fr } : {}) };
    }
    s.minds = Object.keys(out).length ? out : undefined;
  }
  if (s.events !== undefined) s.events = cleanEvents(s.events, (id) => EVENTS.some((e) => e.id === id));
  if (Array.isArray(s.ready) && s.ready.length > READY_MAX) s.ready = s.ready.slice(0, READY_MAX);
  return f as SaveFile;
}

/** Số ô lưu (Phase 22). Ô 1 dùng khoá cũ "gpv.save" để save của các bản trước vẫn mở được. */
export const SLOT_COUNT = 3;
/** Số bản sao lưu theo ngày giữ lại cho mỗi ô. */
export const DAILY_KEEP = 3;
const SLOT_KEY = "gpv.slot";
const keyOf = (slot: number) => (slot === 1 ? KEY : KEY + "." + slot);
const bakOf = (slot: number) => (slot === 1 ? BACKUP : KEY + "." + slot + ".bak");
const metaOf = (slot: number) => "gpv.meta." + slot;
const dailyOf = (slot: number) => "gpv.daily." + slot;
/** Phase 58: ảnh tự chụp trong Sổ ảnh (data URL JPEG), để riêng khỏi save cho save nhẹ. */
const photosOf = (slot: number) => "gpv.photos." + slot;

export interface SlotInfo {
  slot: number;
  status: "empty" | "ok" | "corrupt";
  active: boolean;
  savedAt?: string;
  day?: number;
  money?: number;
  reputation?: number;
  name?: string;
  /** Ảnh thu nhỏ (data URL) chụp lúc lưu gần nhất. */
  thumb?: string;
  /** Số bản sao lưu theo ngày đang có. */
  backups: number;
}
export interface DailyInfo { index: number; savedAt: string; day: number; money: number; reputation: number }
export type ImportResult = { ok: true; day: number } | { ok: false; error: string };

/** Mã kiểm tra nội dung (FNV-1a) — để nhận ra file xuất bị hỏng / bị sửa dở khi nhập lại. */
export function checksum(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, "0");
}
const EXPORT_APP = "goc-pho-viet";

export class SaveService {
  lastError: string | null = null;

  constructor(private store: SaveStore = new LocalSaveStore()) {}

  private parse(text: string | null): SaveFile | null {
    if (text === null) return null;
    try { return validate(JSON.parse(text)); } catch { return null; }
  }

  // ------------------------------------------------------------ ô lưu

  /** Ô đang chơi (1–3). */
  get slot(): number {
    const n = Number(this.store.read(SLOT_KEY));
    return Number.isInteger(n) && n >= 1 && n <= SLOT_COUNT ? n : 1;
  }
  set slot(n: number) {
    if (!Number.isInteger(n) || n < 1 || n > SLOT_COUNT) return;
    try { this.store.write(SLOT_KEY, String(n)); } catch { /* bỏ qua */ }
  }

  hasSave(slot = this.slot): boolean {
    return this.store.read(keyOf(slot)) !== null || this.store.read(bakOf(slot)) !== null;
  }

  load(slot = this.slot): LoadResult {
    const main = this.store.read(keyOf(slot));
    const bak = this.store.read(bakOf(slot));
    if (main === null && bak === null) return { status: "none" };
    const m = this.parse(main);
    if (m) return { status: "ok", file: m, fromBackup: false };
    const b = this.parse(bak);
    if (b) {
      console.warn("[Save] Bản lưu chính bị lỗi, dùng bản dự phòng.");
      return { status: "ok", file: b, fromBackup: true };
    }
    return { status: "corrupt" };
  }

  /** Ghi save vào ô đang chơi; bản cũ (nếu hợp lệ) được giữ làm dự phòng. thumb = ảnh thu nhỏ mới (không truyền thì giữ ảnh cũ). Trả về false nếu không ghi được. */
  save(state: GameStateData, thumb?: string | null): boolean {
    const slot = this.slot;
    const file: SaveFile = { version: SAVE_VERSION, savedAt: new Date().toISOString(), state: deepClone(state) };
    try {
      const prev = this.store.read(keyOf(slot));
      if (prev !== null && this.parse(prev)) this.store.write(bakOf(slot), prev);
      this.store.write(keyOf(slot), JSON.stringify(file));
      this.lastError = null;
    } catch (e) {
      this.lastError = e instanceof Error ? e.message : String(e);
      console.warn("[Save] Không lưu được:", this.lastError);
      return false;
    }
    if (thumb) { try { this.store.write(metaOf(slot), JSON.stringify({ thumb })); } catch { /* ảnh thu nhỏ không quan trọng bằng save */ } }
    return true;
  }

  /** Xoá một ô (mặc định ô đang chơi): save, bản dự phòng, ảnh thu nhỏ, các bản sao lưu theo ngày. */
  clear(slot = this.slot): void {
    for (const k of [keyOf(slot), bakOf(slot), metaOf(slot), dailyOf(slot), photosOf(slot)]) this.store.remove(k);
  }

  /** Xoá toàn bộ dữ liệu ván chơi ở mọi ô (không đụng tới Cài đặt). */
  clearAll(): void {
    for (let s = 1; s <= SLOT_COUNT; s++) this.clear(s);
    this.store.remove(SLOT_KEY);
  }

  // ------------------------------------------------------------ Phase 58: ảnh tự chụp của Sổ ảnh (chỉ lưu trên máy)
  photos(slot = this.slot): Record<string, string> {
    try {
      const m = JSON.parse(this.store.read(photosOf(slot)) ?? "{}");
      const out: Record<string, string> = {};
      if (m && typeof m === "object") for (const [k, v] of Object.entries(m)) if (typeof v === "string" && v.startsWith("data:image/") && k.length <= 24) out[k] = v;
      return out;
    } catch { return {}; }
  }
  /** Ghi một ảnh; false nếu bộ nhớ đầy. */
  setPhoto(id: string, url: string | null, slot = this.slot): boolean {
    const all = this.photos(slot);
    if (url) all[id] = url; else delete all[id];
    try { this.store.write(photosOf(slot), JSON.stringify(all)); return true; } catch { return false; }
  }

  private thumbOf(slot: number): string | undefined {
    try { const m = JSON.parse(this.store.read(metaOf(slot)) ?? "null"); return typeof m?.thumb === "string" && m.thumb.startsWith("data:image/") ? m.thumb : undefined; } catch { return undefined; }
  }

  info(slot: number): SlotInfo {
    const r = this.load(slot), active = slot === this.slot, backups = this.dailies(slot).length;
    if (r.status === "none") return { slot, status: "empty", active, backups };
    if (r.status === "corrupt") return { slot, status: "corrupt", active, backups };
    const st = r.file.state;
    return { slot, status: "ok", active, savedAt: r.file.savedAt, day: st.day, money: st.money, reputation: st.reputation, name: st.profile?.name, thumb: this.thumbOf(slot), backups };
  }
  list(): SlotInfo[] { return Array.from({ length: SLOT_COUNT }, (_, i) => this.info(i + 1)); }

  // ------------------------------------------------------------ sao lưu theo ngày

  private readDaily(slot: number): SaveFile[] {
    try {
      const a = JSON.parse(this.store.read(dailyOf(slot)) ?? "[]");
      return Array.isArray(a) ? a.map((x) => validate(x)).filter((x): x is SaveFile => !!x) : [];
    } catch { return []; }
  }
  /** Giữ một bản sao của ván ở ô đang chơi (gọi mỗi sáng): mỗi ngày một bản, giữ DAILY_KEEP bản gần nhất. */
  backupDaily(state: GameStateData): boolean {
    const slot = this.slot;
    const list = this.readDaily(slot).filter((f) => f.state.day !== state.day);
    list.push({ version: SAVE_VERSION, savedAt: new Date().toISOString(), state: deepClone(state) });
    try { this.store.write(dailyOf(slot), JSON.stringify(list.slice(-DAILY_KEEP))); return true; } catch { return false; }
  }
  /** Các bản sao lưu theo ngày của một ô, mới nhất trước. */
  dailies(slot = this.slot): DailyInfo[] {
    return this.readDaily(slot).map((f, index) => ({ index, savedAt: f.savedAt, day: f.state.day, money: f.state.money, reputation: f.state.reputation })).reverse();
  }
  /** Khôi phục một bản sao lưu vào ô đó (bản đang có trở thành bản dự phòng). */
  restoreDaily(slot: number, index: number): boolean {
    const f = this.readDaily(slot)[index];
    if (!f) return false;
    try {
      const prev = this.store.read(keyOf(slot));
      if (prev !== null && this.parse(prev)) this.store.write(bakOf(slot), prev);
      this.store.write(keyOf(slot), JSON.stringify({ ...f, savedAt: new Date().toISOString() }));
      return true;
    } catch { return false; }
  }

  // ------------------------------------------------------------ xuất / nhập file

  /** Nội dung file xuất của một ô (null = ô trống / hỏng). */
  exportText(slot = this.slot): string | null {
    const r = this.load(slot);
    if (r.status !== "ok") return null;
    const body = JSON.stringify(r.file.state);
    return JSON.stringify({ app: EXPORT_APP, version: r.file.version, savedAt: r.file.savedAt, check: checksum(body), state: r.file.state }, null, 1);
  }
  exportName(slot = this.slot): string {
    const r = this.load(slot);
    return `goc-pho-viet-o${slot}-ngay${r.status === "ok" ? r.file.state.day : 0}.json`;
  }
  /** Nhập file vào một ô (ghi đè; bản đang có ở ô đó trở thành bản dự phòng). */
  importText(text: string, slot: number): ImportResult {
    if (text.length > 2_000_000) return { ok: false, error: "File quá lớn, không phải file lưu của game." };
    let raw: { app?: unknown; check?: unknown; state?: unknown; version?: unknown; savedAt?: unknown };
    try { raw = JSON.parse(text); } catch { return { ok: false, error: "File không đọc được (không phải file lưu của game)." }; }
    if (!raw || typeof raw !== "object" || raw.app !== EXPORT_APP) return { ok: false, error: "Đây không phải file lưu của Góc Phố Việt." };
    const file = validate({ version: raw.version, savedAt: raw.savedAt, state: raw.state });
    if (!file) return { ok: false, error: "File lưu bị thiếu dữ liệu hoặc thuộc bản game mới hơn." };
    if (typeof raw.check !== "string" || raw.check !== checksum(JSON.stringify(file.state))) return { ok: false, error: "File lưu bị hỏng (nội dung không khớp mã kiểm tra)." };
    try {
      const prev = this.store.read(keyOf(slot));
      if (prev !== null && this.parse(prev)) this.store.write(bakOf(slot), prev);
      this.store.write(keyOf(slot), JSON.stringify({ version: file.version, savedAt: new Date().toISOString(), state: file.state }));
      this.store.remove(metaOf(slot));       // ảnh thu nhỏ cũ không còn đúng
      return { ok: true, day: file.state.day };
    } catch (e) {
      return { ok: false, error: "Không ghi được vào bộ nhớ: " + (e instanceof Error ? e.message : String(e)) };
    }
  }

  /** Dung lượng dữ liệu ván chơi đang chiếm (byte, ước lượng theo số ký tự). */
  usage(): number {
    let n = 0;
    for (let s = 1; s <= SLOT_COUNT; s++) for (const k of [keyOf(s), bakOf(s), metaOf(s), dailyOf(s)]) n += this.store.read(k)?.length ?? 0;
    return n;
  }
}
