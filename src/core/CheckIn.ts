import { INGREDIENTS } from "../data/items";
import type { GameState, GameStateData } from "./GameState";

/**
 * Phase 63 — Điểm danh hằng ngày.
 * Mỗi ngày THẬT (theo đồng hồ máy) vào quán nhận một phần quà trong vòng 7 ngày. Bỏ lỡ một ngày vẫn giữ chuỗi,
 * bỏ lỡ hai ngày trở lên thì quay lại ngày 1. Chỉ lưu trên máy: không mạng, không thông báo đẩy, không tài khoản.
 * Quà là tiền trong game, uy tín, nguyên liệu; không có gì liên quan tiền thật.
 */
export interface CheckInState {
  /** Ngày điểm danh gần nhất ("YYYY-MM-DD", giờ địa phương). */
  last: string;
  /** Ngày thứ mấy của vòng 7 ngày đã nhận lần gần nhất (1–7). */
  streak: number;
  /** Tổng số ngày đã điểm danh. */
  total: number;
  /** Chuỗi dài nhất (số ngày liên tiếp, không giới hạn 7). */
  best: number;
  /** Chuỗi hiện tại (số ngày liên tiếp, không giới hạn 7). */
  run?: number;
}

export interface CheckInReward { money?: number; reputation?: number; stock?: Record<string, number>; text: string; icon: string; big?: boolean }

/** Quà 7 ngày. Ngày 7 là phần lớn nhất. */
export const CHECKIN_REWARDS: CheckInReward[] = [
  { money: 30_000, text: "+30.000đ", icon: "💰" },
  { stock: { beans: 200, condensed: 150 }, text: "200 g cà phê hạt + 150 ml sữa đặc", icon: "📦" },
  { reputation: 2, text: "+2 uy tín", icon: "⭐" },
  { money: 50_000, text: "+50.000đ", icon: "💰" },
  { stock: { milk: 500, ice: 40, cup: 25 }, text: "500 ml sữa tươi, 40 viên đá, 25 ly", icon: "📦" },
  { reputation: 3, money: 20_000, text: "+3 uy tín, +20.000đ", icon: "⭐" },
  { money: 120_000, reputation: 5, text: "+120.000đ, +5 uy tín", icon: "🎁", big: true },
];
export const CHECKIN_DAYS = CHECKIN_REWARDS.length;
/** Được bỏ lỡ tối đa bấy ngày mà vẫn giữ chuỗi. */
export const CHECKIN_GRACE = 1;

/** Test các phase cũ tắt điểm danh (không nhắc, không chấm đỏ) qua sessionStorage. */
const enabled = (() => { try { return sessionStorage.getItem("gpv.test.nocheckin") !== "1"; } catch { return true; } })();
export const checkInOn = (): boolean => enabled;

const pad = (n: number) => String(n).padStart(2, "0");
/** "YYYY-MM-DD" theo giờ địa phương. */
export const dateKey = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Số ngày lịch giữa hai khoá "YYYY-MM-DD" (b − a). */
export function daysBetween(a: string, b: string): number {
  const p = (k: string) => { const [y, m, d] = k.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((p(b) - p(a)) / 86_400_000);
}

export interface CheckInStatus {
  /** Hôm nay nhận được không. */
  canClaim: boolean;
  /** Hôm nay đã nhận rồi. */
  claimedToday: boolean;
  /** Ngày thứ mấy (1–7) của phần quà sắp nhận (hoặc vừa nhận nếu đã nhận hôm nay). */
  day: number;
  /** Số ngày đã nhận trong vòng này (0–7). */
  got: number;
  /** Chuỗi liên tiếp đang có (không giới hạn 7). */
  run: number;
  total: number;
  best: number;
  /** Chuỗi bị đứt (quay lại ngày 1). */
  broken: boolean;
}

/** Tính trạng thái điểm danh từ dữ liệu lưu + ngày hôm nay (không ghi gì). */
export function checkInStatus(c: CheckInState | undefined, today: string): CheckInStatus {
  if (!c) return { canClaim: true, claimedToday: false, day: 1, got: 0, run: 0, total: 0, best: 0, broken: false };
  const gap = daysBetween(c.last, today), run = c.run ?? c.streak;
  if (gap <= 0) {
    // đã nhận hôm nay; nếu đồng hồ máy bị lùi (gap < 0) cũng không cho nhận lại
    return { canClaim: false, claimedToday: true, day: c.streak, got: c.streak, run, total: c.total, best: c.best, broken: false };
  }
  if (gap <= 1 + CHECKIN_GRACE) {
    const next = c.streak >= CHECKIN_DAYS ? 1 : c.streak + 1;
    return { canClaim: true, claimedToday: false, day: next, got: next === 1 ? 0 : c.streak, run, total: c.total, best: c.best, broken: false };
  }
  return { canClaim: true, claimedToday: false, day: 1, got: 0, run: 0, total: c.total, best: c.best, broken: true };
}

/** Hôm nay còn điểm danh được không (cho chấm đỏ trên nút Nhiệm vụ). */
export function checkInDue(s: GameStateData, now: Date = new Date()): boolean {
  return enabled && checkInStatus(s.checkin, dateKey(now)).canClaim;
}

export class CheckIn {
  /** Ngày hiện tại (test thay được). */
  now: () => Date = () => new Date();
  constructor(private state: GameState) {}

  get today(): string { return dateKey(this.now()); }
  get status(): CheckInStatus { return checkInStatus(this.state.value.checkin, this.today); }
  reward(day: number): CheckInReward { return CHECKIN_REWARDS[Math.max(0, Math.min(CHECKIN_DAYS - 1, day - 1))]; }

  /** Điểm danh hôm nay. Trả về phần quà vừa nhận, hoặc null nếu hôm nay đã nhận. */
  claim(): { day: number; reward: CheckInReward; run: number; broken: boolean } | null {
    const st = this.status;
    if (!st.canClaim) return null;
    const reward = this.reward(st.day), run = st.run + 1, today = this.today, c = this.state.value.checkin;
    this.state.update((s: GameStateData) => {
      s.money += reward.money ?? 0;
      s.reputation += reward.reputation ?? 0;
      if (reward.stock) {
        const stock = (s.stock ??= {});
        for (const [id, n] of Object.entries(reward.stock)) if (INGREDIENTS.some((i) => i.id === id)) stock[id] = (stock[id] ?? 0) + n;
      }
      s.checkin = { last: today, streak: st.day, total: (c?.total ?? 0) + 1, best: Math.max(c?.best ?? 0, run), run };
    });
    return { day: st.day, reward, run, broken: st.broken };
  }
}
