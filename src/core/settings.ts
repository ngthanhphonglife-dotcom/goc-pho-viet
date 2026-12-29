import type { SaveStore } from "./save";
import { LocalSaveStore } from "./save";
import { detectLang, isLang, type Lang } from "../i18n/lang";

export interface Settings {
  /** 0–100 */
  music: number;
  /** 0–100 */
  sfx: number;
  /** Âm môi trường (tiếng phố, xe cộ, chim, nước…) 0–100 — Phase 21. */
  ambience: number;
  vibration: boolean;
  /** Giọng nhân vật: nói tiếng Việt bằng giọng đọc của máy / líu lo theo dấu thanh / tắt. */
  voice: "tts" | "off";
  /** Cỡ nút trên màn hình chơi: nhỏ / vừa / lớn (lớn = cỡ gốc của Master UI). */
  hud: HudSize;
  // ---- Phase 23: ngôn ngữ, đồ hoạ, trợ năng ----
  /** Chưa chọn thì theo ngôn ngữ của máy. */
  lang: Lang;
  /** Chất lượng hình: thấp (nhẹ máy) / vừa / cao. */
  quality: Quality;
  /** Số khung hình mỗi giây tối đa. */
  fps: 30 | 60;
  /** Cỡ chữ trong bảng và hội thoại: 0 = thường, 1 = lớn, 2 = rất lớn. */
  text: 0 | 1 | 2;
  /** Tương phản cao: chữ đậm hơn, viền rõ hơn, nền bảng đặc. */
  contrast: boolean;
  /** Giảm chuyển động: bỏ hiệu ứng trượt, mờ dần, cánh hoa bay. */
  reduceMotion: boolean;
  /** Hỗ trợ mù màu: thêm hoa văn / ký hiệu, đổi cặp xanh lá – đỏ sang xanh dương – cam. */
  colorblind: boolean;
  // ---- Phase 27: hiệu năng ----
  /** Tự hạ chất lượng hình khi máy chạy giật. */
  autoQuality: boolean;
  /** Hiện số khung hình mỗi giây ở góc màn hình. */
  showFps: boolean;
  /** Phase 61: chế độ nhẹ cho máy yếu — bớt người, bớt xe trên phố, bỏ cánh hoa bay. */
  lite: boolean;
  /** Phase 84: Ra phố dùng phố nhìn chéo (thử nghiệm). Mặc định tắt: Ra phố là phố 2D cũ nhìn ngang. */
  /** 0.101.64: đã áp mặc định "mát máy" (chất lượng vừa, 30 khung hình) cho người chưa tự chỉnh. */
  heatV: number;
}
export type Quality = "low" | "med" | "high";
/** 0.102.1: công tắc "Tiết kiệm pin" gộp ba mục: hình mức thấp, 30 khung hình, bớt người và xe. */
export const SAVER_ON: Partial<Settings> = { quality: "low", fps: 30, lite: true };
export const SAVER_OFF: Partial<Settings> = { quality: "med", fps: 30, lite: false };
export const saverOn = (s: Readonly<Settings>): boolean => s.lite && s.quality === "low" && s.fps === 30;
export const TEXT_SCALE = [1, 1.15, 1.3] as const;
export type HudSize = "s" | "m" | "l";
export const HUD_SCALE: Record<HudSize, number> = { s: 0.74, m: 0.86, l: 1 };

export const DEFAULT_SETTINGS: Settings = { music: 70, sfx: 80, ambience: 70, vibration: true, voice: "tts", hud: "m",
  lang: detectLang(), quality: "med", fps: 30, text: 0, contrast: false,
  reduceMotion: (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } })(), colorblind: false, autoQuality: true, showFps: false, lite: false, heatV: 1 }; // mặc định nói tiếng Việt bằng giọng đọc của máy; máy không có thì dùng file giọng nói có sẵn
const KEY = "gpv.settings";

function clamp(v: unknown, d: number): number {
  return typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : d;
}

/** Cài đặt người chơi; lưu ngay khi đổi. Phase âm thanh sau đọc music/sfx từ đây. */
export class SettingsService {
  private data: Settings;
  private listeners = new Set<(s: Settings) => void>();

  constructor(private store: SaveStore = new LocalSaveStore()) {
    let raw: Partial<Settings> = {};
    try { raw = JSON.parse(store.read(KEY) ?? "{}") ?? {}; } catch { raw = {}; }
    this.data = {
      music: clamp(raw.music, DEFAULT_SETTINGS.music),
      sfx: clamp(raw.sfx, DEFAULT_SETTINGS.sfx),
      ambience: clamp(raw.ambience, DEFAULT_SETTINGS.ambience),
      vibration: typeof raw.vibration === "boolean" ? raw.vibration : DEFAULT_SETTINGS.vibration,
      voice: raw.voice === "off" ? "off" : "tts", // bản cũ lưu "babble" (líu lo, đã bỏ) → Tiếng Việt
      hud: raw.hud === "s" || raw.hud === "l" ? raw.hud : "m",
      lang: isLang(raw.lang) ? raw.lang : DEFAULT_SETTINGS.lang,
      // 0.101.64: máy nóng — mặc định mới là chất lượng vừa + 30 khung hình. Người đã lưu cài đặt cũ (chưa có heatV) mà còn đang ở mức cao nhất / 60 thì hạ một lần; ai tự chỉnh sau đó được giữ nguyên.
      quality: raw.quality === "low" || raw.quality === "med" ? raw.quality : raw.quality === "high" ? (raw.heatV === 1 ? "high" : "med") : DEFAULT_SETTINGS.quality,
      fps: raw.fps === 60 ? (raw.heatV === 1 ? 60 : 30) : DEFAULT_SETTINGS.fps,
      text: raw.text === 1 || raw.text === 2 ? raw.text : 0,
      contrast: raw.contrast === true,
      reduceMotion: typeof raw.reduceMotion === "boolean" ? raw.reduceMotion : DEFAULT_SETTINGS.reduceMotion,
      colorblind: raw.colorblind === true,
      autoQuality: raw.autoQuality !== false,
      showFps: raw.showFps === true,
      lite: raw.lite === true,
      heatV: 1,
    };
  }

  get value(): Readonly<Settings> {
    return this.data;
  }

  set(patch: Partial<Settings>): void {
    this.data = {
      music: clamp(patch.music ?? this.data.music, this.data.music),
      sfx: clamp(patch.sfx ?? this.data.sfx, this.data.sfx),
      ambience: clamp(patch.ambience ?? this.data.ambience, this.data.ambience),
      vibration: patch.vibration ?? this.data.vibration,
      voice: patch.voice ?? this.data.voice,
      hud: patch.hud ?? this.data.hud,
      lang: patch.lang ?? this.data.lang,
      quality: patch.quality ?? this.data.quality,
      fps: patch.fps ?? this.data.fps,
      text: patch.text ?? this.data.text,
      contrast: patch.contrast ?? this.data.contrast,
      reduceMotion: patch.reduceMotion ?? this.data.reduceMotion,
      colorblind: patch.colorblind ?? this.data.colorblind,
      autoQuality: patch.autoQuality ?? this.data.autoQuality,
      showFps: patch.showFps ?? this.data.showFps,
      lite: patch.lite ?? this.data.lite,
      heatV: 1,
    };
    try { this.store.write(KEY, JSON.stringify(this.data)); } catch (e) { console.warn("[Settings] Không lưu được", e); }
    for (const fn of this.listeners) fn(this.data);
  }

  subscribe(fn: (s: Settings) => void): () => void {
    this.listeners.add(fn);
    fn(this.data);
    return () => this.listeners.delete(fn);
  }

  /** Rung ngắn khi bấm (Android Chrome). iOS web không hỗ trợ — app sẽ dùng Haptics. */
  haptic(ms = 12): void {
    if (this.data.vibration && "vibrate" in navigator) {
      try { navigator.vibrate(ms); } catch { /* bỏ qua */ }
    }
  }
}
