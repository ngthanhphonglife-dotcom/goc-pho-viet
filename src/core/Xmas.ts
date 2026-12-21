import type { GameState } from "./GameState";

/** Sự kiện Giáng sinh theo ngày thật của máy: 20/12 đến 01/01. Phố treo đèn dây, tuyết rơi; mỗi năm nhận một phần quà. */
export const XMAS_GIFT = { money: 50_000, reputation: 3, text: "50.000đ và +3 uy tín" };

let enabled = (() => { try { return sessionStorage.getItem("gpv.test.noxmas") !== "1"; } catch { return true; } })();
export const setXmasOn = (on: boolean): void => { enabled = on; };

/** Ngày thật trong dịp Giáng sinh (20/12 → 01/01)? */
export function xmasOn(now: Date = new Date()): boolean {
  if (!enabled) return false;
  const m = now.getMonth() + 1, d = now.getDate();
  return (m === 12 && d >= 20) || (m === 1 && d <= 1);
}

/** Khoá quà theo mùa lễ: năm của tháng 12 ("xmas-2026"); 01/01 vẫn tính là mùa của năm trước. */
export function xmasKey(now: Date = new Date()): string {
  return "xmas-" + (now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear());
}

/** Nhận quà Giáng sinh một lần mỗi mùa lễ. Trả về true nếu vừa nhận. */
export function claimXmas(state: GameState, now: Date = new Date()): boolean {
  if (!xmasOn(now)) return false;
  const key = xmasKey(now);
  if ((state.value.seasons?.claimed ?? []).includes(key)) return false;
  state.update((s) => {
    (s.seasons ??= { claimed: [] }).claimed.push(key);
    s.money += XMAS_GIFT.money;
    s.reputation += XMAS_GIFT.reputation;
  });
  return true;
}
