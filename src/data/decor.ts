import type { EventId } from "./seasons";
/** Đồ trang trí và kiểu quầy (Phase 13). Giá cân bằng ở Phase 24: khoảng 100.000đ cho mỗi điểm sức hút. */
export interface DecorDef { id: string; name: string; kind: "Cây" | "Đèn" | "Bảng" | "Đồ ngồi" | "Quà"; price: number; charm: number;
  /** 0.42: quà từ kết của tuyến truyện dài — không bán, chỉ nhận khi đạt kết. */
  story?: boolean;
  /** Đồ giới hạn (Phase 20): chỉ bán trong sự kiện này; mua rồi thì giữ mãi. */
  event?: EventId }
export const DECOR: DecorDef[] = [
  { id: "pot_small", name: "Chậu cây nhỏ", kind: "Cây", price: 60_000, charm: 1 },
  { id: "pot_flower", name: "Chậu hoa", kind: "Cây", price: 140_000, charm: 2 },
  { id: "tree_pot", name: "Cây cảnh lớn", kind: "Cây", price: 320_000, charm: 3 },
  { id: "lantern_stand", name: "Đèn lồng", kind: "Đèn", price: 300_000, charm: 3 },
  { id: "light_pole", name: "Dây đèn", kind: "Đèn", price: 450_000, charm: 4 },
  { id: "sign_open", name: "Bảng Mở cửa", kind: "Bảng", price: 160_000, charm: 2 },
  { id: "sign_welcome", name: "Biển Xin chào", kind: "Bảng", price: 200_000, charm: 2 },
  { id: "bench_wood", name: "Ghế băng gỗ", kind: "Đồ ngồi", price: 330_000, charm: 3 },
  { id: "bike_flower", name: "Xe đạp hoa", kind: "Đồ ngồi", price: 600_000, charm: 5 },
  { id: "fest_flag", name: "Cờ hội Hiên Nhà", kind: "Bảng", price: 180_000, charm: 3, event: "hoasua" },
  { id: "star_lantern", name: "Đèn ông sao", kind: "Đèn", price: 250_000, charm: 4, event: "trungthu" },
  { id: "peach_branch", name: "Cành đào Tết", kind: "Cây", price: 400_000, charm: 5, event: "tet" },
  // 0.42: quà từ tuyến truyện dài
  { id: "book_shelf", name: "Kệ sách của anh Hoàng", kind: "Quà", price: 0, charm: 5, story: true },
  { id: "book_sign", name: "Bảng Tiệm sách Hiên Nhà", kind: "Quà", price: 0, charm: 3, story: true },
  { id: "book_crate", name: "Thùng sách cuối tuần", kind: "Quà", price: 0, charm: 2, story: true },
  { id: "mini_stage", name: "Sân khấu nhỏ của Lan", kind: "Quà", price: 0, charm: 5, story: true },
  { id: "photo_board", name: "Ảnh đội văn nghệ", kind: "Quà", price: 0, charm: 2, story: true },
  { id: "easel_art", name: "Giá tranh của Mai", kind: "Quà", price: 0, charm: 5, story: true },
  { id: "frame_art", name: "Tranh xe cà phê", kind: "Quà", price: 0, charm: 3, story: true },
  { id: "tool_box", name: "Hộp đồ nghề của Chú Tư", kind: "Quà", price: 0, charm: 3, story: true },
  { id: "rice_stall", name: "Gánh xôi sáng của Cô Ba", kind: "Quà", price: 0, charm: 4, story: true },
  { id: "rest_stop", name: "Trạm nghỉ shipper", kind: "Quà", price: 0, charm: 4, story: true },
];
/** Mỗi món sở hữu tối đa bấy nhiêu cái; trên phố đặt tối đa PLACED_MAX món. */
export const OWN_MAX = 3;
export const PLACED_MAX = 12;
/** 0.109.0: quanh xe thứ hai đặt tối đa bấy nhiêu món. */
export const PLACED2_MAX = 8;
/** Sức hút tối đa được tính (mỗi điểm = +1% khách). */
export const CHARM_MAX = 25;

export interface StyleDef { id: number; name: string; price: number; color: string }
export const STYLES: StyleDef[] = [
  { id: 0, name: "Gỗ vàng mộc", price: 0, color: "#E7B866" },
  { id: 1, name: "Xanh bạc hà", price: 120_000, color: "#9ED8C6" },
  { id: 2, name: "Đỏ gạch hoài cổ", price: 120_000, color: "#C8553B" },
];

/** Vùng vỉa hè được đặt đồ. */
export const DECOR_AREA = { x0: 80, y0: 1330, x1: 3160, y1: 1800 };
/** Chỗ đặt mặc định (bên phải xe cà phê), lệch dần để các món mới không chồng khít lên nhau. */
export const DECOR_SPAWN = { x: 1080 - 60, y: 1545 };   // 0.101.103: chừa chỗ xe cà phê và khách đứng uống
