import type { GameState } from "./GameState";

/**
 * 0.103.0: Tết Nguyên Đán theo ngày thật của máy: từ 23 tháng Chạp (đưa ông Táo) tới mùng 7.
 * Mùng 1 theo âm lịch Việt Nam (giờ GMT+7; năm 2030 lệch lịch Trung Quốc một ngày).
 */
const NEW_YEAR: Record<number, [month: number, day: number]> = { 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 2], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28] };
const BEFORE = 7, AFTER = 6;
export const TET_GIFT = { money: 100_000, text: "lì xì 100.000đ" };

let enabled = (() => { try { return sessionStorage.getItem("gpv.test.noxmas") !== "1"; } catch { return true; } })();
export const setTetOn = (on: boolean): void => { enabled = on; };

export function tetOn(now: Date = new Date()): boolean {
  const t = enabled ? NEW_YEAR[now.getFullYear()] : undefined;
  if (!t) return false;
  const d = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), t[0] - 1, t[1])) / 86_400_000);
  return d >= -BEFORE && d <= AFTER;
}
/** Nhận lì xì một lần mỗi cái Tết. Trả về true nếu vừa nhận. */
export function claimTet(state: GameState, now: Date = new Date()): boolean {
  const key = "tetthat-" + now.getFullYear();
  if (!tetOn(now) || (state.value.seasons?.claimed ?? []).includes(key)) return false;
  state.update((s) => { (s.seasons ??= { claimed: [] }).claimed.push(key); s.money += TET_GIFT.money; });
  return true;
}
