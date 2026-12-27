import { formatMoney } from "../core/GameState";
import type { Debt } from "../core/Debt";
import { HEALTH, type Health } from "../core/Health";
import type { Papers } from "../core/Papers";
import { DONATE, RULES } from "../data/papers";
import type { RoomId } from "../data/rooms";
import type { Job } from "./InsidePanel";

/** Phase 104–105: việc ở từng nơi ngoài giấy tờ (giấy tờ do InsidePanel tự liệt kê theo PAPERS). */
export interface RoomJobCtx { papers: Papers; health: Health; debt: Debt; day: number; minute: number; money: number; law: boolean; fair: boolean; who: [string, string] }

export function roomJobs(room: RoomId, c: RoomJobCtx): Job[] {
  const H = c.health, out: Job[] = [], base = { ok: true, tag: "", rows: [] as [string, string][], go: "", stamp: "", arg: 0 };
  const open = (id: string, name: string, sub: string, tag = "Xem"): void => { out.push({ ...base, id, name, sub, tag, kind: "open", arg: id }); };
  if (room === "congan" && c.law) open("law", "Sổ trật tự khu phố", "Ai bị nhắc, ai bị phạt, vì sao.");
  if (room === "qltt") out.push({ ...base, id: "rules", name: "Nội quy bán hàng", sub: "Bảy điều cần nhớ khi bán ở phố Hiên Nhà.", tag: "Xem", kind: "read", list: RULES });
  if (room === "home") {
    if (c.debt.enabled) {
      const owe = c.debt.arrears, pay = Math.min(owe, c.money);
      out.push({ ...base, id: "rent", name: "Tiền trọ", sub: owe ? (pay < owe ? `Còn thiếu ${formatMoney(owe)}, trả trước một phần cũng được.` : "Trả phần còn thiếu của các tuần trước.") : `${formatMoney(c.debt.rent)} mỗi tuần, thu tối Chủ Nhật.`,
        ok: owe > 0 && pay > 0, done: !owe, tag: owe ? formatMoney(owe) : "Không nợ", rows: [c.who, ["Khoản thu", "Tiền trọ còn thiếu"], ["Đang thiếu", formatMoney(owe)], ["Trả lần này", formatMoney(pay)]], go: `Trả ${formatMoney(pay)}`, stamp: "ĐÃ THU", kind: "rent" });
    }
    if (H.enabled) {
      const nap = H.napBlocked(c.day, c.minute), meal = H.mealBlocked(c.day, c.minute, c.money);
      out.push({ ...base, id: "nap", name: `Chợp mắt ${HEALTH.nap.minutes} phút`, sub: nap ?? `Còn ${H.napsLeft(c.day)} lần hôm nay.`, ok: !nap, tag: `+${HEALTH.nap.gain + Math.round(H.comfort / 5)} sức khoẻ`, kind: "nap", now: true });
      out.push({ ...base, id: "meal", name: "Ăn cơm với Bà Tám", sub: meal ?? `Lại sức, +${HEALTH.meal.gain} sức khoẻ.`, ok: !meal, tag: formatMoney(HEALTH.meal.cost), kind: "meal", now: true });
      open("room", "Lên phòng của bạn", `Sức khoẻ ${Math.round(H.energy)}/100. Sắm đồ cho phòng.`, "Vào");
    }
  }
  if (room === "nhavanhoa") {
    const why = c.papers.donateBlocked();
    out.push({ ...base, id: "donate", name: "Ủng hộ quỹ khuyến học", sub: why ?? `Mỗi tuần một lần · +${DONATE.rep} uy tín`, ok: !why, done: why === "Tuần này đã ủng hộ rồi", tag: formatMoney(DONATE.amount),
      rows: [c.who, ["Ủng hộ", "Quỹ khuyến học trường Hiên Nhà"], ["Số tiền", formatMoney(DONATE.amount)]], go: `Ủng hộ ${formatMoney(DONATE.amount)}`, stamp: "CẢM ƠN", kind: "donate" });
    open("plans", "Góp sức cho phố", "Trồng cây, sửa đèn đường, làm sân chơi.");
    if (c.fair) open("fair", "Hội chợ cuối tuần", "Đăng ký gian hàng, xem trò chơi.");
    open("board", "Bảng tin khu phố", "Việc hôm nay và sự kiện sắp tới.");
  }
  if (room === "nhakhoa" && H.enabled) {
    const job = (id: "dental" | "clean", name: string, sub: string, left: number, rows: [string, string][], stamp: string): void => {
      const cost = HEALTH[id].cost;
      out.push({ ...base, id, name, sub: left ? `Hẹn bạn ${left} ngày nữa quay lại.` : c.money < cost ? "Chưa đủ tiền" : sub, ok: !left && c.money >= cost, done: left > 0, tag: left ? "✓ Đã làm" : formatMoney(cost), rows: [c.who, ...rows, ["Chi phí", formatMoney(cost)]], go: `Làm luôn · ${formatMoney(cost)}`, stamp, kind: id });
    };
    job("dental", "Khám răng định kỳ", `Sáng dậy khoẻ thêm ${HEALTH.dental.morning}, trong ${HEALTH.dental.days} ngày.`, H.dentalLeft, [["Dịch vụ", "Khám răng"], ["Sáng dậy", `+${HEALTH.dental.morning} sức khoẻ`], ["Thời hạn", `${HEALTH.dental.days} ngày`]], "RĂNG TỐT");
    job("clean", "Lấy cao răng", `+${HEALTH.clean.gain} sức khoẻ ngay. Hai tuần một lần.`, H.cleanLeft, [["Dịch vụ", "Lấy cao răng"], ["Sức khoẻ", `+${HEALTH.clean.gain}`]], "SẠCH RỒI");
  }
  return out;
}
