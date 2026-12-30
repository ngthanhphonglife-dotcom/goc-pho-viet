/** Cấp uy tín (Phase 11): mốc điểm, tên cấp và những gì mở ra. 0.101.36: hạ mốc cho dễ lên cấp (trước 45 / 140 / 300 / 550, nay 40 / 90 / 180 / 300). */
export interface RepLevel { level: number; name: string; need: number; unlocks: string[] }

export const REP_LEVELS: RepLevel[] = [
  { level: 1, name: "Quán mới", need: 0, unlocks: ["Cà phê đen, Cà phê sữa, Trà tắc", "Khách ghé quán, học sinh"] },
  { level: 2, name: "Được biết đến", need: 40, unlocks: ["Món mới: Bạc xỉu", "Khách văn phòng bắt đầu ghé", "Khu mới trên bản đồ: Chợ Hiên Nhà"] },
  { level: 3, name: "Quen thuộc", need: 90, unlocks: ["Món mới: Trà đào", "Shipper ghé mua mang đi", "Khu mới trên bản đồ: Công viên Hiên Nhà"] },
  { level: 4, name: "Đông khách", need: 180, unlocks: ["Khách tip thêm 1.000đ mỗi ly Ngon trở lên", "Khu mới trên bản đồ: Bờ sông"] },
  { level: 5, name: "Nổi tiếng khu phố", need: 300, unlocks: ["Khách tip thêm 2.000đ mỗi ly Ngon trở lên"] },
  // 0.110.0 (Phase 108): từ một chiếc xe thành chuỗi quán
  { level: 6, name: "Cả phường nhắc tên", need: 480, unlocks: ["Chuỗi quán: mở Quán cổng trường"] },
  { level: 7, name: "Đi đâu cũng gặp", need: 720, unlocks: ["Chuỗi quán: mở Quán bến xe", "Nâng quán trong chuỗi lên mức 2", "Khách tip thêm 3.000đ mỗi ly Ngon trở lên"] },
  { level: 8, name: "Có tiếng khắp quận", need: 1040, unlocks: ["Chuỗi quán: mở Quán chợ đêm", "Nâng quán trong chuỗi lên mức 3"] },
  { level: 9, name: "Niềm tự hào Hiên Nhà", need: 1450, unlocks: ["Chuỗi quán: mở Quán trung tâm", "Khách tip thêm 4.000đ mỗi ly Ngon trở lên"] },
  { level: 10, name: "Huyền thoại cà phê vỉa hè", need: 2000, unlocks: ["Cả chuỗi đông khách thêm 15%"] },
];
export const MAX_LEVEL = REP_LEVELS.length;

/** Cấp ứng với số điểm uy tín. */
export function levelOf(reputation: number): number {
  let lv = 1;
  for (const l of REP_LEVELS) if (reputation >= l.need) lv = l.level;
  return lv;
}

export const levelInfo = (level: number): RepLevel => REP_LEVELS[Math.min(MAX_LEVEL, Math.max(1, level)) - 1];

/** Cấp đang có = cấp cao nhất từng đạt (mất điểm không tụt cấp). */
export function currentLevel(s: { reputation: number; repLevel?: number }): number {
  return Math.max(s.repLevel ?? 1, levelOf(s.reputation));
}

/** Tiến độ tới cấp sau: 0–1, và số điểm còn thiếu (null nếu đã cấp cao nhất). */
export function progress(s: { reputation: number; repLevel?: number }): { ratio: number; missing: number | null; next: RepLevel | null } {
  const lv = currentLevel(s);
  if (lv >= MAX_LEVEL) return { ratio: 1, missing: null, next: null };
  const cur = levelInfo(lv), next = levelInfo(lv + 1);
  const ratio = Math.min(1, Math.max(0, (s.reputation - cur.need) / (next.need - cur.need)));
  return { ratio, missing: Math.max(0, next.need - s.reputation), next };
}

/** Tip thêm theo cấp cho ly Ngon trở lên. */
export const tipBonus = (level: number): number => (level >= 9 ? 4000 : level >= 7 ? 3000 : level >= 5 ? 2000 : level >= 4 ? 1000 : 0);

/** Loại khách ghé quán theo cấp. */
export function customerTypes(level: number): ("office" | "student" | "shipper" | "casual")[] {
  return level >= 3 ? ["casual", "student", "office", "shipper"] : level >= 2 ? ["casual", "student", "office"] : ["casual", "student"];
}
