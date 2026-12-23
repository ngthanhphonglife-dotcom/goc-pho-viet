/** Các khu trên bản đồ (Phase 19) — nối tiếp nhau về bên phải phố Hiên Nhà. Toạ độ khớp tools/art/world.py. */
export type ZoneId = "hoasua" | "admin" | "cho" | "congvien" | "bosong";

export interface ZoneDef {
  id: ZoneId;
  name: string;
  /** Khoảng x của khu trên phố (đơn vị thiết kế). */
  x0: number;
  x1: number;
  /** Cấp uy tín cần để mở. */
  level: number;
  /** Chỗ chủ quầy đứng khi đi tới bằng bản đồ; null = về sau quầy. */
  spot: { x: number; y: number } | null;
  blurb: string;
  /** Lợi ích của khu. */
  perk: string;
  /** Dời quầy tới đây được: quầy lệch bao nhiêu so với chỗ gốc + khách đông / vắng theo giờ. Không ghi = không bán ở khu này. */
  stall?: { dx: number; note: string; rate: (minute: number) => number };
}

export const STREET_W = 3240;
const H = (h: number) => h * 60;
/** Dời quầy mất bấy nhiêu phút trong game. */
export const MOVE_MINUTES = 30;

export const ZONES: ZoneDef[] = [
  { id: "hoasua", name: "Phố Hiên Nhà", x0: 0, x1: 3240, level: 1, spot: null,
    blurb: "Quầy cà phê của bạn, tiệm Chú Tư, tạp hoá Cô Ba.", perk: "Gần tạp hoá Cô Ba, khách đều cả ngày.",
    stall: { dx: 0, note: "Khách đều cả ngày", rate: () => 1 } },
  { id: "admin", name: "Khu hành chính", x0: 3240, x1: 4500, level: 1, spot: { x: 3580, y: 1380 },
    blurb: "UBND phường, trạm y tế, công an phường.", perk: "Làm giấy tờ, nộp thuế (trong giờ làm việc)." },
  { id: "cho", name: "Chợ Hiên Nhà", x0: 4500, x1: 5940, level: 2, spot: { x: 4945, y: 1380 },
    blurb: "Chợ sáng đông vui, hàng tươi mỗi ngày.", perk: "Sạp sỉ bán nguyên liệu rẻ hơn 15% (06:00–11:00).",
    stall: { dx: 3640, note: "Bán ở đây: sáng rất đông (+35%), sau 11:00 vắng (−20%)", rate: (m) => (m >= H(6) && m < H(11) ? 1.35 : 0.8) } },
  { id: "congvien", name: "Công viên Hiên Nhà", x0: 5940, x1: 7380, level: 3, spot: { x: 6400, y: 1470 },
    blurb: "Bảng thông báo mái ngói, hàng bằng lăng, người đi dạo.", perk: "Khách ghé quầy +10%. Dán tờ rơi: hôm đó thêm +15% khách.",
    stall: { dx: 5060, note: "Bán ở đây: chiều 15:00–19:00 đông (+30%), sáng sớm +15%, giờ khác vắng (−10%)", rate: (m) => (m >= H(15) && m < H(19) ? 1.3 : m >= H(6) && m < H(8) ? 1.15 : 0.9) } },
  { id: "bosong", name: "Bờ sông", x0: 7380, x1: 8820, level: 4, spot: { x: 7760, y: 1470 },
    blurb: "Đèn phố đôi, ghế gỗ dưới tán bằng lăng, gió mát.", perk: "Buổi chiều tối khách +10%. Ngắm hoàng hôn: +2 uy tín mỗi ngày.",
    stall: { dx: 6510, note: "Bán ở đây: 17:00–21:00 rất đông (+40%), ban ngày vắng (−25%)", rate: (m) => (m >= H(17) && m < H(21) ? 1.4 : 0.75) } },
];

export const zone = (id: ZoneId): ZoneDef => ZONES.find((z) => z.id === id)!;
export const zoneAt = (x: number): ZoneDef => ZONES.find((z) => x < z.x1) ?? ZONES[ZONES.length - 1];

/** Giảm giá ở sạp sỉ chợ. */
export const MARKET_MUL = 0.85;
export const MARKET_HOURS: [number, number] = [6 * 60, 11 * 60];
export const PARK_RATE = 1.1;
export const FLYER_RATE = 1.15;
export const RIVER_RATE = 1.1;
export const RIVER_HOURS: [number, number] = [17 * 60, 21 * 60];
export const SUNSET_HOURS: [number, number] = [17 * 60, 18 * 60 + 30];
export const SUNSET_REP = 2;
