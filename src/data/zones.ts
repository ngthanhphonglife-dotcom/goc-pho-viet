/** Các khu trên bản đồ (Phase 19) — nối tiếp nhau về bên phải phố Hoa Sữa. Toạ độ khớp tools/art/world.py. */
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
}

export const STREET_W = 3240;

export const ZONES: ZoneDef[] = [
  { id: "hoasua", name: "Phố Hoa Sữa", x0: 0, x1: 3240, level: 1, spot: null,
    blurb: "Quầy cà phê của bạn, tiệm Chú Tư, tạp hoá Cô Ba.", perk: "Nơi bán hàng mỗi ngày." },
  { id: "admin", name: "Khu hành chính", x0: 3240, x1: 4500, level: 1, spot: { x: 3580, y: 1380 },
    blurb: "UBND phường, trạm y tế, công an phường.", perk: "Làm giấy tờ, nộp thuế (trong giờ làm việc)." },
  { id: "cho", name: "Chợ Hoa Sữa", x0: 4500, x1: 5940, level: 2, spot: { x: 4945, y: 1380 },
    blurb: "Chợ sáng đông vui, hàng tươi mỗi ngày.", perk: "Sạp sỉ bán nguyên liệu rẻ hơn 15% (06:00–11:00)." },
  { id: "congvien", name: "Công viên Hoa Sữa", x0: 5940, x1: 7380, level: 3, spot: { x: 6600, y: 1400 },
    blurb: "Bãi cỏ, đài phun nước, người đi dạo.", perk: "Khách ghé quầy +10%. Dán tờ rơi: hôm đó thêm +15% khách." },
  { id: "bosong", name: "Bờ sông", x0: 7380, x1: 8820, level: 4, spot: { x: 7990, y: 1380 },
    blurb: "Lan can đá, thuyền qua lại, gió mát.", perk: "Buổi chiều tối khách +10%. Ngắm hoàng hôn: +2 uy tín mỗi ngày." },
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
