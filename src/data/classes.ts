/**
 * Các tầng lớp người trên phố (Phase 35, phần 2). Người qua đường không tên thuộc một nhóm; mỗi nhóm có giờ ra đường,
 * tốc độ đi và một thói quen riêng thấy được trên phố.
 *  - rush: đi nhanh, giờ tan ca / vào ca đông (công nhân, shipper)
 *  - group: hay đi thành nhóm hai người, đi chậm, hay dừng lại nói chuyện (sinh viên, học sinh)
 *  - phone: vừa đi vừa nghe điện thoại, không dừng lại tán gẫu (doanh nhân, nhân viên văn phòng)
 *  - photo: thỉnh thoảng dừng lại chụp ảnh (khách du lịch)
 *  - call: đi chậm, rao to; ghé thùng rác nhặt ve chai (đồng nát)
 *  - sell: đi chậm, rao bán; gặp người thì dừng lại mời (bán xôi rong)
 * Không có mua bán vé số hay trò may rủi (game không có cờ bạc).
 */
export type Habit = "rush" | "group" | "phone" | "photo" | "call" | "sell" | "stroll";
export interface PeopleClass {
  id: string; name: string; looks: string[]; speed: [number, number]; habit: Habit;
  /** [giờ bắt đầu, giờ kết thúc, trọng số] */ hours: [number, number, number][];
  /** câu rao / câu nói quen miệng */ lines?: string[];
}
export const CLASSES: PeopleClass[] = [
  { id: "worker", name: "Công nhân", looks: ["cn1", "cn2"], speed: [120, 145], habit: "rush", hours: [[5.5, 7.5, 3], [16.5, 18.5, 3], [11.5, 12.5, 0.6]] },
  { id: "office", name: "Nhân viên văn phòng", looks: ["kh_vp1", "kh_vp2"], speed: [100, 125], habit: "phone", hours: [[7, 9, 2], [11.5, 13, 1.2], [17, 19, 2]], lines: ["Dạ em nghe, chiều em gửi báo cáo ạ.", "Alo, em tới rồi nè."] },
  { id: "business", name: "Doanh nhân", looks: ["doanhnhan"], speed: [105, 120], habit: "phone", hours: [[7.5, 9.5, 0.8], [13, 16, 0.5], [17, 19, 0.6]], lines: ["Hợp đồng chốt chiều nay nha anh.", "Ừ, mười phút nữa tôi tới."] },
  { id: "student", name: "Sinh viên", looks: ["sv1", "sv2"], speed: [85, 105], habit: "group", hours: [[6.5, 8, 1.2], [11, 13.5, 1.4], [16, 21, 1.6]] },
  { id: "pupil", name: "Học sinh", looks: ["kh_hs1", "kh_hs2"], speed: [95, 115], habit: "group", hours: [[6.3, 7.3, 2.2], [11, 11.8, 1.2], [16.5, 17.5, 2]] },
  { id: "shipper", name: "Shipper", looks: ["kh_ship1", "kh_ship2"], speed: [125, 150], habit: "rush", hours: [[8, 21, 1]] },
  { id: "tourist", name: "Khách du lịch", looks: ["kh_dl1", "kh_dl2"], speed: [80, 100], habit: "photo", hours: [[8, 18, 0.9]] },
  { id: "neighbor", name: "Người trong xóm", looks: ["kh_dl3"], speed: [80, 100], habit: "stroll", hours: [[5.5, 9, 1], [15.5, 20, 1]] },
  { id: "recycler", name: "Đồng nát", looks: ["dongnat"], speed: [55, 70], habit: "call", hours: [[7, 17, 0.25]], lines: ["Ai ve chai, đồng nát bán không?", "Ai có giấy vụn, lon bia bán không?"] },
  { id: "vendor", name: "Bán xôi rong", looks: ["banxoi"], speed: [60, 75], habit: "sell", hours: [[5.5, 9, 0.5], [15.5, 18, 0.3]], lines: ["Xôi nóng đây, xôi đậu xôi bắp đây!", "Ai ăn xôi không?"] },
];

/** Trọng số của một nhóm lúc `minute` (phút trong ngày). */
export function classWeight(c: PeopleClass, minute: number): number {
  const h = minute / 60;
  return c.hours.reduce((n, [a, b, w]) => (h >= a && h < b ? Math.max(n, w) : n), 0);
}
/** Chọn nhóm cho người qua đường mới theo giờ. */
export function pickClass(minute: number, rnd: () => number = Math.random): PeopleClass {
  const ws = CLASSES.map((c) => classWeight(c, minute)), sum = ws.reduce((a, b) => a + b, 0);
  if (sum <= 0) return CLASSES.find((c) => c.id === "neighbor")!;
  let x = rnd() * sum;
  for (let i = 0; i < CLASSES.length; i++) { x -= ws[i]; if (x <= 0) return CLASSES[i]; }
  return CLASSES[CLASSES.length - 1];
}
/** Mọi câu người qua đường có thể nói (cho kiểm tra bản dịch). */
export const CLASS_LINES = CLASSES.flatMap((c) => c.lines ?? []);
