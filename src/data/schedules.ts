import type { Anim } from "../world/Character";

/** Lịch sinh hoạt hằng ngày của hàng xóm (Phase 14). Phút tính từ 00:00. */
const CX = 1080;
type Script = [Anim, number][];
export interface Slot {
  from: number; to: number;
  /** Nhãn việc đang làm (hiện khi chạm / cho test). */
  what: string;
  x: number; y: number; dir: 1 | -1; script: Script;
  /** true = không có mặt trên phố (ở nhà / đi vắng). */
  away?: boolean;
  /** Trời mưa thì vào chỗ này trú (không ghi = vẫn ở chỗ cũ vì đã có mái). */
  shelter?: { x: number; y: number; dir: 1 | -1 };
  /** Chỗ này gắn với quầy cà phê: quầy dời sang khu khác thì đi theo (Phase 19). */
  stall?: boolean;
}
export interface Routine {
  /** Cửa nhà / lối rời phố: đi tới đây rồi mới khuất. */
  door: { x: number; y: number };
  slots: Slot[];
}
const H = (h: number, m = 0) => h * 60 + m;

const TU = { x: CX + 180, y: 1436, dir: 1 as const };
const BA = { x: CX + 960, y: 1325, dir: -1 as const };
const MAI = { x: CX + 10, y: 1606, dir: 1 as const, stall: true };
const SHELTER_SCRIPT: Script = [["idle", 5], ["talk", 2]];

/** Chỗ Dì Chín đứng bán: trên vỉa hè, sát bên trái chiếc xe trái cây (xe ở x 2430–2666, đậu sát lề). */
export const FRUIT_SPOT = { x: 2396, y: 1800 };

/** 0.35: góc chờ khách của chú Bảy xe ôm; chiếc xe máy đậu ngay bên phải. 0.108.0: dời ra đầu dãy xe đậu cạnh biển tên đường, không chen vào hàng chờ và trạm buýt nữa. */
export const XEOM_SPOT = { x: 428, y: 1782 };

export const ROUTINES: Record<string, Routine> = {
  xeom: {
    door: { x: -200, y: 1782 },
    slots: [
      { from: H(0), to: H(6), what: "Ở nhà", ...XEOM_SPOT, dir: 1, script: [["idle", 5]], away: true },
      { from: H(6), to: H(21), what: "Chờ khách xe ôm", ...XEOM_SPOT, dir: 1, script: [["idle", 6], ["wave", 1.6], ["idle", 5], ["talk", 2]] },
      { from: H(21), to: H(30), what: "Về nhà", ...XEOM_SPOT, dir: 1, script: [["idle", 5]], away: true },
    ],
  },
  chutu: {
    door: { x: CX + 300, y: 1322 },
    slots: [
      { from: H(6), to: H(11, 30), what: "Sửa xe", ...TU, script: [["fix", 6], ["sit", 2.2]], shelter: { x: CX + 230, y: 1326, dir: 1 } },
      { from: H(11, 30), to: H(12, 30), what: "Nghỉ trưa", ...TU, script: [["sit", 5], ["talk", 2]], shelter: { x: CX + 230, y: 1326, dir: 1 } },
      { from: H(12, 30), to: H(18, 30), what: "Sửa xe", ...TU, script: [["fix", 6], ["sit", 2.2]], shelter: { x: CX + 230, y: 1326, dir: 1 } },
      { from: H(18, 30), to: H(22), what: "Ngồi hóng mát", ...TU, script: [["sit", 6], ["wave", 1.6]], shelter: { x: CX + 230, y: 1326, dir: 1 } },
      { from: H(22), to: H(30), what: "Về nhà ngủ", ...TU, script: [["idle", 5]], away: true },
    ],
  },
  coba: {
    door: { x: CX + 960, y: 1318 },
    slots: [
      { from: H(6), to: H(21), what: "Bán tạp hoá", ...BA, script: [["idle", 5], ["wave", 1.6], ["idle", 4], ["talk", 2.2]] },
      { from: H(21), to: H(22), what: "Dọn hàng", ...BA, script: [["idle", 4], ["wave", 1.6]] },
      { from: H(22), to: H(30), what: "Về nhà ngủ", ...BA, script: [["idle", 5]], away: true },
    ],
  },
  mai: {
    door: { x: -180, y: 1750 },
    slots: [
      { from: H(6), to: H(11), what: "Đứng uống cà phê", ...MAI, script: [["idle", 6], ["talk", 2]], shelter: { x: CX + 860, y: 1342, dir: -1 } },
      { from: H(11), to: H(15), what: "Đi làm", ...MAI, script: [["idle", 5]], away: true },
      { from: H(15), to: H(20), what: "Đứng uống cà phê", ...MAI, script: [["idle", 6], ["talk", 2]], shelter: { x: CX + 860, y: 1342, dir: -1 } },
      { from: H(20), to: H(30), what: "Về nhà", ...MAI, script: [["idle", 5]], away: true },
    ],
  },
  // ---- Phase 19: người ở các khu mới ----
  cosau: {
    door: { x: 4780, y: 1312 },
    slots: [
      { from: H(6), to: H(12), what: "Bán rau", x: 4825, y: 1332, dir: 1, script: [["idle", 5], ["wave", 1.6], ["idle", 4], ["talk", 2]] },
      { from: H(12), to: H(30), what: "Dọn hàng về", x: 4825, y: 1332, dir: 1, script: [["idle", 5]], away: true },
    ],
  },
  chunam: {
    door: { x: 5180, y: 1312 },
    slots: [
      { from: H(6), to: H(13), what: "Bán trái cây", x: 5090, y: 1332, dir: -1, script: [["idle", 5], ["talk", 2], ["idle", 4], ["wave", 1.6]] },
      { from: H(13), to: H(30), what: "Dọn hàng về", x: 5090, y: 1332, dir: -1, script: [["idle", 5]], away: true },
    ],
  },
  conam: {
    door: { x: 3330, y: 1312 },
    slots: [
      { from: H(6), to: H(11), what: "Bán bánh", x: 3370, y: 1345, dir: 1, script: [["idle", 4], ["serve", 2.5], ["idle", 3], ["talk", 2.4], ["wave", 1.6]] },
      { from: H(11), to: H(15), what: "Dọn hàng về", x: 3370, y: 1345, dir: 1, script: [["idle", 5]], away: true },
      { from: H(15), to: H(19), what: "Bán bánh", x: 3370, y: 1345, dir: 1, script: [["idle", 4], ["serve", 2.5], ["idle", 3], ["talk", 2.4]] },
      { from: H(19), to: H(30), what: "Dọn hàng về", x: 3370, y: 1345, dir: 1, script: [["idle", 5]], away: true },
    ],
  },
  chutam: {
    door: { x: 4350, y: 1312 },
    slots: [
      { from: H(6), to: H(10), what: "Bán trà nóng", x: 4390, y: 1345, dir: -1, script: [["idle", 4], ["serve", 2.5], ["idle", 3], ["talk", 2.4], ["wave", 1.6]] },
      { from: H(10), to: H(16), what: "Dọn hàng về", x: 4390, y: 1345, dir: -1, script: [["idle", 5]], away: true },
      { from: H(16), to: H(21), what: "Bán trà nóng", x: 4390, y: 1345, dir: -1, script: [["idle", 4], ["serve", 2.5], ["idle", 3], ["talk", 2.4]] },
      { from: H(21), to: H(30), what: "Dọn hàng về", x: 4390, y: 1345, dir: -1, script: [["idle", 5]], away: true },
    ],
  },
  comuoi: {
    door: { x: 5400, y: 1312 },
    slots: [
      { from: H(7), to: H(12), what: "Bán rau quả", x: 5360, y: 1340, dir: -1, script: [["idle", 4], ["wave", 1.8], ["idle", 3], ["talk", 2.4], ["serve", 2.5]] },
      { from: H(12), to: H(30), what: "Dọn hàng về", x: 5360, y: 1340, dir: -1, script: [["idle", 5]], away: true },
    ],
  },
  ongbay: {
    door: { x: 6270, y: 1312 },
    slots: [
      { from: H(6), to: H(9), what: "Ngồi hóng mát", x: 6290, y: 1452, dir: 1, script: [["sit", 7], ["talk", 2]] },
      { from: H(9), to: H(15), what: "Về nhà nghỉ", x: 6290, y: 1452, dir: 1, script: [["idle", 5]], away: true },
      { from: H(15), to: H(19), what: "Ngồi hóng mát", x: 6290, y: 1452, dir: 1, script: [["sit", 7], ["wave", 1.6]] },
      { from: H(19), to: H(30), what: "Về nhà", x: 6290, y: 1452, dir: 1, script: [["idle", 5]], away: true },
    ],
  },
  bena: {
    door: { x: 6270, y: 1312 },
    slots: [
      { from: H(6), to: H(15), what: "Đi học", x: 6480, y: 1500, dir: -1, script: [["idle", 5]], away: true },
      { from: H(15), to: H(18, 30), what: "Chơi ở công viên", x: 6480, y: 1500, dir: -1, script: [["idle", 3], ["wave", 1.6], ["idle", 2], ["talk", 1.6]] },
      { from: H(18, 30), to: H(30), what: "Về nhà", x: 6480, y: 1500, dir: -1, script: [["idle", 5]], away: true },
    ],
  },
  anhphong: {
    door: { x: 8760, y: 1750 },
    slots: [
      { from: H(6), to: H(8), what: "Chụp bình minh trên sông", x: 7900, y: 1316, dir: 1, script: [["idle", 5], ["talk", 2]] },
      { from: H(8), to: H(16), what: "Đi làm", x: 7900, y: 1316, dir: 1, script: [["idle", 5]], away: true },
      { from: H(16), to: H(19), what: "Chụp hoàng hôn", x: 7900, y: 1316, dir: 1, script: [["idle", 5], ["talk", 2]] },
      { from: H(19), to: H(30), what: "Về nhà", x: 7900, y: 1316, dir: 1, script: [["idle", 5]], away: true },
    ],
  },
};
export const SHELTER: Script = SHELTER_SCRIPT;

/** Ô lịch đang áp dụng lúc `minute` (trước 06:00 tính là phần cuối của ngày hôm trước). */
export function slotAt(id: string, minute: number): Slot | null {
  const r = ROUTINES[id];
  if (!r) return null;
  const m = minute < H(6) ? minute + H(24) : minute;
  return r.slots.find((s) => m >= s.from && m < s.to) ?? r.slots[r.slots.length - 1];
}

/** Người qua đường có tên: ban ngày đi lại, 22:00–05:45 ở nhà. */
export const isNightForWalkers = (minute: number) => minute >= H(22) || minute < H(5, 45);

export type Wx = "sunny" | "cloudy" | "lightRain" | "heavyRain";
export const isRain = (k: Wx) => k === "lightRain" || k === "heavyRain";
/** 0.101.64: bớt người qua đường (6 → 4) cho đỡ rối màn hình và nhẹ máy. */
export const CROWD_MAX = 4;
/** Số người qua đường (không tên) nên có trên phố: cao điểm sáng / trưa / chiều, mưa thì vắng. */
export function crowdTarget(minute: number, kind: Wx): number {
  const h = minute / 60;
  const base = h < 6 ? 0 : h < 7 ? 0.5 : h < 9 ? 1 : h < 11 ? 0.5 : h < 13 ? 0.9 : h < 16 ? 0.4 : h < 19 ? 1 : h < 21 ? 0.6 : h < 22 ? 0.25 : 0;
  const w = { sunny: 1, cloudy: 0.9, lightRain: 0.5, heavyRain: 0.15 }[kind];
  return Math.round(base * w * CROWD_MAX);
}
