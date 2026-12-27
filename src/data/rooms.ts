import type { OfficeId } from "./papers";

/** Phase 103: những toà nhà bước vào bên trong được. Toạ độ theo tranh phòng (rộng 2395, cao 1104). */
export type RoomId = "ubnd" | "nganhang";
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
  /** Chữ trên biển trong phòng [chữ, trái, trên, rộng, cao, cỡ chữ]. */
  signs: [string, number, number, number, number, number][];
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
};
/** Cơ quan → phòng. Chưa có trong bảng này thì vẫn làm việc ở bảng Cơ quan phường. */
export const INDOOR: Partial<Record<OfficeId, RoomId>> = Object.fromEntries(Object.values(ROOMS).flatMap((r) => r.offices.map((o) => [o, r.id])));
