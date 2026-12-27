import type { OfficeId } from "./papers";

/** Phase 103: những toà nhà bước vào bên trong được. Toạ độ theo tranh phòng (rộng 2395, cao 1104). */
export type RoomId = "ubnd" | "nganhang" | "yte" | "congan" | "qltt" | "home" | "nhavanhoa" | "nhakhoa";
export interface RoomDef {
  id: RoomId; name: string;
  /** Người trực và nơi làm việc. */
  staff: string; desk: string;
  /** Tâm bàn; màn ngang nhìn vào điểm `land`. */
  x: number; land: number;
  /** Người trực: bề rộng, mép dưới (khuất sau bàn). */
  who: [number, number];
  /** Cửa ra phố [trái, trên, rộng, cao]. */
  door: [number, number, number, number];
  /** Chữ trên biển trong phòng [chữ, trái, trên, rộng, cao, cỡ chữ, màu]. */
  signs: [string, number, number, number, number, number, string?][];
  /** Khoảng nhìn ra phố [trái, trên, rộng, cao]: tối thì phủ màu đêm. */
  glass?: [number, number, number, number][];
  /** Nơi không phải cơ quan: giờ mở cửa. Không ghi = theo giờ của cơ quan cùng mã. */
  open?: { text: string; shifts: [number, number][] };
  hello: string;
  /** Các cơ quan làm việc tại quầy này. */
  offices: OfficeId[];
}
export const ROOMS: Record<RoomId, RoomDef> = {
  ubnd: { id: "ubnd", name: "UBND phường Hiên Nhà", staff: "Chị Thảo", desk: "Bộ phận Một cửa", x: 697, land: 862, who: [226, 780], door: [1045, 440, 486, 512],
    signs: [["MỘT CỬA", 585, 369, 226, 64, 37], ["UBND PHƯỜNG HIÊN NHÀ", 1125, 364, 326, 70, 22.5], ["KHU VỰC CHỜ", 1766, 369, 226, 64, 27]],
    hello: "Chào bạn, bạn cần làm giấy tờ gì?", offices: ["ubnd", "thue", "dienluc"] },
  nganhang: { id: "nganhang", name: "Ngân hàng Hiên Nhà", staff: "Chị Ngân", desk: "Quầy giao dịch", x: 716, land: 965, who: [240, 776], door: [1010, 410, 556, 522],
    signs: [["NGÂN HÀNG HIÊN NHÀ", 868, 218, 840, 106, 54]],
    hello: "Chào anh chị, hôm nay mình giao dịch gì ạ?", offices: ["nganhang"] },
  // Phase 104
  yte: { id: "yte", name: "Trạm y tế phường", staff: "Cô Hoà", desk: "Phòng khám", x: 668, land: 980, who: [232, 762], door: [1090, 480, 388, 440],
    signs: [["TRẠM Y TẾ PHƯỜNG", 1024, 252, 528, 94, 45, "#1f7a55"]],
    hello: "Chào bạn, bạn tới khám sức khoẻ hả?", offices: ["yte"] },
  congan: { id: "congan", name: "Công an phường", staff: "Anh Dũng", desk: "Trực ban", x: 1668, land: 1310, who: [250, 748], door: [640, 400, 542, 520],
    signs: [["CÔNG AN PHƯỜNG", 640, 277, 540, 92, 50]], glass: [[838, 420, 327, 488], [1452, 414, 440, 300]],
    hello: "Chào bạn, bạn cần gì?", offices: ["congan"] },
  qltt: { id: "qltt", name: "Đội quản lý thị trường", staff: "Chú Quang", desk: "Bộ phận tiếp dân", x: 1850, land: 1468, who: [244, 770], door: [860, 430, 860, 490],
    signs: [["ĐỘI QUẢN LÝ THỊ TRƯỜNG", 800, 224, 976, 78, 52]],
    hello: "Chào bạn, quán mình niêm yết giá chưa?", offices: ["qltt"] },
  // Phase 105
  home: { id: "home", name: "Nhà trọ Bà Tám", staff: "Bà Tám", desk: "Chủ nhà trọ", x: 554, land: 938, who: [236, 766], door: [600, 425, 1000, 510],
    signs: [["NHÀ TRỌ BÀ TÁM", 805, 236, 976, 84, 52, "#5b3114"]], glass: [[626, 430, 942, 495], [1726, 396, 258, 535]], open: { text: "Mở cả ngày", shifts: [[0, 1440]] },
    hello: "Về rồi hả con? Mệt thì nghỉ chút đi.", offices: [] },
  nhavanhoa: { id: "nhavanhoa", name: "Nhà văn hoá khu phố", staff: "Chú Lộc", desk: "Quản lý nhà văn hoá", x: 1672, land: 1310, who: [250, 794], door: [622, 390, 662, 565],
    signs: [["NHÀ VĂN HOÁ KHU PHỐ", 1475, 272, 412, 84, 31, "#9c2f22"]], glass: [[792, 424, 357, 492], [1504, 420, 338, 302]], open: { text: "Mỗi ngày · 07:00–21:00", shifts: [[420, 1260]] },
    hello: "Vào chơi đi con! Khu phố mình vui lắm.", offices: ["truong"] },
  nhakhoa: { id: "nhakhoa", name: "Nha khoa Nụ Cười", staff: "Bác sĩ Khánh", desk: "Bàn tiếp nhận", x: 1900, land: 1530, who: [240, 774], door: [940, 395, 696, 560],
    signs: [["NHA KHOA NỤ CƯỜI", 995, 180, 586, 84, 50, "#2468a4"]], glass: [[602, 316, 1376, 578]], open: { text: "Mỗi ngày · 08:00–20:00", shifts: [[480, 1200]] },
    hello: "Chào bạn, mình xem răng cho bạn nhé.", offices: [] },
};
/** Cơ quan → phòng. Chưa có trong bảng này thì vẫn làm việc ở bảng Cơ quan phường. */
export const INDOOR: Partial<Record<OfficeId, RoomId>> = Object.fromEntries(Object.values(ROOMS).flatMap((r) => r.offices.map((o) => [o, r.id])));
