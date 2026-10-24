import { seasonOf, seasonsOn } from "../data/seasons";
import type { GameState } from "./GameState";
import type { Weather } from "./GameState";
import type { WeatherKind } from "./weather";

/**
 * Phase 47 — Thời tiết lớn: bão, ngập nước, nắng nóng gay gắt.
 * Lịch cố định theo số ngày (cùng ván luôn giống nhau), có bản tin báo trước 2 ngày.
 * Người bán chuẩn bị (chằng mái che, kê cao hàng, thuê dù và quạt phun sương…) thì đỡ thiệt hại, bán được hơn;
 * không chuẩn bị thì mái che hỏng, hàng ướt, khách bớt kiên nhẫn. Hàng xóm giúp nhau qua các chuyện đời sống.
 */
export type BigKind = "bao" | "ngap" | "nong";
export interface Prep { id: string; label: string; cost: number; note: string }
export interface BigInfo { name: string; title: string; note: string; label: string; preps: Prep[] }

export const BIG_INFO: Record<BigKind, BigInfo> = {
  bao: {
    name: "Bão", title: "Bão vào chiều tối", label: "Bão",
    note: "Gió giật, mưa rất to từ trưa tới đêm. Ít khách ra đường; mái che không chằng dễ bị gió lật.",
    preps: [
      { id: "chang", label: "Chằng mái che, buộc dây", cost: 40_000, note: "Gió không lật được mái che, ly trên khay không đổ." },
      { id: "bat", label: "Căng bạt chắn mưa gió", cost: 60_000, note: "Khách ghé trú mưa, quán đỡ vắng hơn." },
    ],
  },
  ngap: {
    name: "Ngập nước", title: "Phố ngập buổi sáng", label: "Ngập nước",
    note: "Mưa lớn kéo dài, nước dâng ngập đường cả buổi sáng. Hàng để thấp dễ bị ướt; khách ngại lội nước.",
    preps: [
      { id: "ke", label: "Kê cao hàng, bọc túi nilon", cost: 20_000, note: "Nguyên liệu không bị ướt." },
      { id: "ung", label: "Bao cát chặn nước trước quầy", cost: 50_000, note: "Trước quầy khô ráo, khách vẫn ghé." },
    ],
  },
  nong: {
    name: "Nắng nóng", title: "Nắng nóng gay gắt", label: "Nắng gắt",
    note: "Nắng nóng tới gần 40°C từ 10 giờ tới 16 giờ. Khách thèm đồ uống đá, đứng chờ dưới nắng mau mệt.",
    preps: [
      { id: "du", label: "Thuê dù lớn, quạt phun sương", cost: 80_000, note: "Khách đứng chờ mát, không sốt ruột; người đi đường ghé tránh nắng." },
      { id: "da", label: "Đặt thêm 2 bao đá", cost: 40_000, note: "+160 viên đá cho ngày nắng." },
    ],
  },
};

export const BIG = { firstDay: 5, warn: 2, gapMin: 6, gapMax: 10, repair: 150_000, wet: 0.3 };
/** Nguyên liệu dễ ướt khi ngập. */
export const WET_ITEMS = ["bread", "sugar", "beans", "cup", "tea"];

function rng(seed: number): number {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Lịch thời tiết lớn tới ngày `upTo`: { ngày: loại }. Bão kéo theo ngập buổi sáng hôm sau. */
export function schedule(upTo: number): Map<number, BigKind> {
  const out = new Map<number, BigKind>();
  let d = BIG.firstDay + Math.floor(rng(17) * 3);
  while (d <= upTo + 1) {
    const sid = seasonsOn() ? seasonOf(d).id : "ha";
    const pool: BigKind[] = sid === "ha" ? ["nong", "bao", "nong"] : sid === "thu" ? ["bao", "ngap"] : sid === "dong" ? ["ngap"] : ["nong"];
    const k = pool[Math.floor(rng(d * 7349) * pool.length) % pool.length];
    out.set(d, k);
    if (k === "bao") out.set(d + 1, "ngap");
    d += (k === "bao" ? 1 : 0) + BIG.gapMin + Math.floor(rng(d * 104729) * (BIG.gapMax - BIG.gapMin + 1));
  }
  return out;
}

export interface BigState { prep?: Record<string, string[]>; hit?: Record<string, string>; warned?: number[]; forced?: Record<string, BigKind | "none"> }

export class BigWeather {
  enabled = true;
  private cache: { upTo: number; map: Map<number, BigKind> } | null = null;
  constructor(private state: GameState) {}

  private get s(): BigState { return this.state.value.bigwx ?? {}; }
  private write(fn: (b: BigState) => void): void { this.state.update((s) => { fn((s.bigwx ??= {})); }); }

  /** Loại thời tiết lớn của ngày (null = ngày thường). */
  on(day: number): BigKind | null {
    if (!this.enabled) return null;
    const f = this.s.forced?.[day];
    if (f) return f === "none" ? null : f;
    if (!this.cache || this.cache.upTo < day + BIG.warn) this.cache = { upTo: day + 30, map: schedule(day + 30) };
    return this.cache.map.get(day) ?? null;
  }
  /** Test / sự kiện: ép một ngày có thời tiết lớn ("none" = ngày thường; null = theo lịch). */
  force(day: number, k: BigKind | "none" | null): void { this.write((b) => { b.forced ??= {}; if (k) b.forced[day] = k; else delete b.forced[day]; }); }

  /** Thời tiết lớn sắp tới trong `warn` ngày (kể cả hôm nay). */
  upcoming(day: number): { day: number; kind: BigKind }[] {
    const out: { day: number; kind: BigKind }[] = [];
    for (let d = day; d <= day + BIG.warn; d++) { const k = this.on(d); if (k) out.push({ day: d, kind: k }); }
    return out;
  }

  /** Đang trong giờ của thời tiết lớn không. Bão: 12:00–24:00; ngập: 06:00–11:00; nắng: 10:00–16:00. */
  active(day: number, minute: number): BigKind | null {
    const k = this.on(day);
    if (!k) return null;
    const [a, b] = k === "bao" ? [12 * 60, 24 * 60] : k === "ngap" ? [6 * 60, 11 * 60] : [10 * 60, 16 * 60];
    return minute >= a && minute < b ? k : null;
  }

  /** Thời tiết hiện ra trong buổi đó (bão: chiều tối mưa lớn; ngập: sáng mưa nhẹ; nắng: nắng cả ngày). */
  kindAt(day: number, slot: number): WeatherKind | null {
    const k = this.on(day);
    if (k === "bao") return slot === 0 ? "cloudy" : "heavyRain";
    if (k === "ngap") return slot === 0 ? "lightRain" : null;
    if (k === "nong") return "sunny";
    return null;
  }
  /** Sửa nhãn, nhiệt độ hiện trên HUD. */
  decorate(w: Weather, day: number, minute: number): Weather {
    const a = this.active(day, minute);
    const soon = this.upcoming(day).length > 0;
    let out: Weather = soon ? { ...w, alert: true } : w;
    if (a === "nong") out = { ...out, label: BIG_INFO.nong.label, temperatureC: w.temperatureC + 6 };
    else if (a) out = { ...out, label: BIG_INFO[a].label };
    return out;
  }

  prepped(day: number, id: string): boolean { return (this.s.prep?.[day] ?? []).includes(id); }
  /** Chuẩn bị cho ngày `day` (trừ tiền ở Boot). Trả lý do nếu không được. */
  prepare(day: number, id: string, today: number, money: number): string | null {
    const k = this.on(day);
    const p = k ? BIG_INFO[k].preps.find((x) => x.id === id) : undefined;
    if (!k || !p) return "Không có việc chuẩn bị này.";
    if (day < today || day > today + BIG.warn) return "Chưa tới lúc chuẩn bị.";
    if (this.prepped(day, id)) return "Đã chuẩn bị rồi.";
    if (money < p.cost) return "Chưa đủ tiền.";
    this.write((b) => { b.prep ??= {}; (b.prep[day] ??= []).push(id); });
    return null;
  }

  /** Đã báo trước cho ngày này chưa (bản tin buổi sáng). */
  warned(day: number): boolean { return (this.s.warned ?? []).includes(day); }
  markWarned(day: number): void { this.write((b) => { b.warned = [...(b.warned ?? []).filter((d) => d >= day - 10), day]; }); }
  /** Đã xảy ra hậu quả (thiệt hại / an toàn) của ngày này chưa. */
  hit(day: number, k: string): boolean { return this.s.hit?.[day + ":" + k] !== undefined; }
  markHit(day: number, k: string, text: string): void { this.write((b) => { b.hit ??= {}; b.hit[day + ":" + k] = text; for (const key of Object.keys(b.hit)) if (Number(key.split(":")[0]) < day - 10) delete b.hit[key]; }); }

  /** Khách nhiều / ít trong giờ thời tiết lớn. */
  rateMul(day: number, minute: number): number {
    const a = this.active(day, minute);
    if (a === "bao") return this.prepped(day, "bat") ? 0.85 : 0.6;
    if (a === "ngap") return this.prepped(day, "ung") ? 0.85 : 0.5;
    if (a === "nong") return this.prepped(day, "du") ? 1.15 : 0.85;
    return 1;
  }
  /** Khách đứng chờ mau mệt (nắng gắt mà không có dù, quạt). */
  drainMul(day: number, minute: number): number { return this.active(day, minute) === "nong" && !this.prepped(day, "du") ? 1.4 : 1; }
  /** Món khách thèm: nắng gắt thì đồ đá, bão / ngập thì đồ nóng. */
  pickMul(day: number, minute: number, iced: boolean, food: boolean): number {
    const a = this.active(day, minute);
    if (!a || food) return 1;
    if (a === "nong") return iced ? 1.8 : 0.4;
    return iced ? 0.8 : 1.6;
  }
}
