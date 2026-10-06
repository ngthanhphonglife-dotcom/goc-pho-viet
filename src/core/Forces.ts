/**
 * Các lực lượng và phương tiện (Phase 33). Mỗi lực lượng có việc riêng, lịch riêng, xe riêng.
 * Vẽ và mô tả giản lược cho trò chơi: không dùng phù hiệu thật, không phải tài liệu về tổ chức hay quy định thật.
 */
export type ForceId = "csgt" | "tratu" | "congan" | "qltt" | "yte" | "pccc" | "dienluc";
export interface ForceDef {
  id: ForceId; name: string; /** hình người */ look: string; /** hình xe */ ride: string; rideName: string;
  /** màu đèn nóc khi làm nhiệm vụ */ beacon: number; duty: string; tasks: string[]; schedule: string;
}
const H = (h: number, m = 0) => h * 60 + m;
export const FORCES: Record<ForceId, ForceDef> = {
  csgt: { id: "csgt", name: "Cảnh sát giao thông", look: "csgt", ride: "csgt_moto", rideName: "Mô tô tuần tra", beacon: 0x3f7db5,
    duty: "Giữ cho xe cộ đi lại trật tự, an toàn.", tasks: ["Điều tiết giao thông giờ cao điểm", "Xử lý xe vượt đèn đỏ, đậu xe sai chỗ, băng qua đường sai chỗ"], schedule: "Đứng chốt 6:45–8:30 và 16:30–18:30; mô tô tuần tra lúc 7:00 và 17:00." },
  tratu: { id: "tratu", name: "Trật tự đô thị", look: "tratu", ride: "tratu_truck", rideName: "Xe bán tải", beacon: 0xf2c14e,
    duty: "Giữ vỉa hè thông thoáng, phố xá sạch sẽ.", tasks: ["Kiểm tra việc dùng vỉa hè của các quầy, tiệm", "Xử lý lấn chiếm vỉa hè, xả rác"], schedule: "Ghé kiểm tra lúc 10:00 và 15:30 mỗi ngày; xe bán tải tuần tra lúc 10:30." },
  congan: { id: "congan", name: "Công an phường", look: "congan", ride: "congan_car", rideName: "Xe tuần tra", beacon: 0x3f7db5,
    duty: "Giữ an ninh, trật tự trong khu phố.", tasks: ["Đi tuần sáng và tối", "Xử lý gây ồn ban đêm", "Nhận của rơi, giấy tờ thất lạc"], schedule: "Đi bộ tuần lúc 9:00 và 20:00; xe tuần tra lúc 13:00 và 21:30." },
  qltt: { id: "qltt", name: "Quản lý thị trường", look: "qltt", ride: "qltt_car", rideName: "Xe công vụ", beacon: 0xf2c14e,
    duty: "Bảo vệ người mua: giá cả rõ ràng, hàng hoá có nguồn gốc.", tasks: ["Kiểm tra niêm yết giá", "Kiểm tra sổ nhập hàng, nguồn gốc hàng hoá"], schedule: "Kiểm tra một tiệm hoặc quầy lúc 11:00 Thứ Ba và Thứ Sáu." },
  yte: { id: "yte", name: "Y tế — cấp cứu 115", look: "yte", ride: "ambulance", rideName: "Xe cứu thương", beacon: 0x3f7db5,
    duty: "Chăm sóc sức khoẻ, cấp cứu người gặp nạn.", tasks: ["Cấp cứu khi có người gọi 115", "Kiểm tra an toàn thực phẩm ở các quầy ăn uống"], schedule: "Cấp cứu: có mặt khi được gọi. Kiểm tra an toàn thực phẩm lúc 14:00 các ngày 3, 8, 13…" },
  pccc: { id: "pccc", name: "Phòng cháy chữa cháy — 114", look: "pccc", ride: "firetruck", rideName: "Xe chữa cháy", beacon: 0xe5483f,
    duty: "Phòng cháy, chữa cháy, cứu nạn.", tasks: ["Chữa cháy khi có người gọi 114", "Diễn tập và nhắc bà con về an toàn cháy nổ"], schedule: "Chữa cháy: có mặt khi được gọi. Diễn tập lúc 9:30 các ngày 5, 15, 25…" },
  dienluc: { id: "dienluc", name: "Điện lực", look: "dienluc", ride: "dienluc_truck", rideName: "Xe thang sửa điện", beacon: 0xf2c14e,
    duty: "Giữ cho cả phố có điện an toàn.", tasks: ["Sửa đường dây, thay bóng đèn đường", "Báo trước lịch cúp điện qua tổ dân phố"], schedule: "Bảo trì đường dây lúc 13:30 các ngày 2, 8, 14…; sửa gấp khi có sự cố." },
};
export const FORCE_IDS = Object.keys(FORCES) as ForceId[];

/** Lượt ra phố theo lịch: "patrol" = xe chạy tuần dọc phố; "work" = tới một chỗ làm việc; "check" = kiểm tra một tiệm / quầy (Quản lý thị trường). */
export interface Round { force: ForceId; at: number; kind: "patrol" | "work" | "check"; day?: (day: number) => boolean; label?: string; x?: number; stay?: number }
export const FORCE_ROUNDS: Round[] = [
  { force: "csgt", at: H(7), kind: "patrol" },
  { force: "pccc", at: H(9, 30), kind: "work", day: (d) => d % 10 === 5, label: "Diễn tập phòng cháy chữa cháy", x: 1500, stay: 9 },
  { force: "tratu", at: H(10, 30), kind: "patrol" },
  { force: "qltt", at: H(11), kind: "check", day: (d) => d % 7 === 2 || d % 7 === 5 },
  { force: "congan", at: H(13), kind: "patrol" },
  { force: "dienluc", at: H(13, 30), kind: "work", day: (d) => d % 6 === 2, label: "Bảo trì đường dây điện", x: 2090, stay: 9 },
  { force: "csgt", at: H(17), kind: "patrol" },
  { force: "congan", at: H(21, 30), kind: "patrol" },
];
