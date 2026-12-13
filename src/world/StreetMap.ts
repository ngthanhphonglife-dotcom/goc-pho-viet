/**
 * Phase 75 — Bản đồ phố nhìn chéo nối liền với quán (dữ liệu thuần, không phụ thuộc ảnh).
 * Quán nằm ở gx 0..7, gy 0..7. Phố chạy dọc trục gy:
 *   gx  8..11  sân trước nhà (nhà phố dựng mặt tiền ở gx = FACADE), vỉa hè gx 11..12
 *   gx 12..17  lòng đường hai làn (làn 13,25 đi xuống +gy; làn 15,75 đi lên -gy; vạch giữa gx 14)
 *   gx 17..18  vỉa hè bên kia; gx 18..21 công viên; gx 21..22 bờ kè; gx 22..27 sông; gx 27+ bờ xa. (Mọi toạ độ phía đông cộng EAST.)
 */
export const STREET = { y0: -22, y1: 33 };
export const FACADE = 8;
/** Phase 83: lòng đường rộng 5 ô (trước 3 ô); mọi thứ phía công viên / sông dời sang phải EAST = 2 ô. */
export const EAST = 2;
export const ROAD = { x0: 12, x1: 15 + EAST, laneDown: 13.25, laneUp: 15.75 };
export const RIVER = { bank: 19 + EAST, x0: 20 + EAST, x1: 25 + EAST };
export const GATE_Y = 9.5;
export const CROSS_Y = 12.5;
export const BUS_STOP_Y = 15.2;

/** Nhà phố: tên ảnh, bề ngang mặt tiền `a` (theo gy) và bề sâu `b` (theo gx), đo từ ảnh. */
export const BLD_DIM: Record<string, [number, number]> = {
  nha1: [2.85, 3.34], nha2: [2.84, 3.36], nha3: [2.64, 3.55], nha4: [2.67, 3.52], nha5: [2.55, 3.64], nha6: [2.74, 3.45],
  ubnd: [6.88, 3.36], yte: [5.42, 3.86], congan: [4.23, 3.86], nganhang: [5.72, 3.33], suaxe: [4.01, 2.18], taphoa: [3.3, 3.37], chothue: [3.71, 2.48], cho: [7.71, 4.19],
};
export interface Bld { name: string; gy0: number; gy1: number; b: number }
const chain = (names: string[], from: number, dir: 1 | -1): Bld[] => {
  const out: Bld[] = [];
  let y = from;
  for (const n of names) {
    const [a, b] = BLD_DIM[n];
    if (dir > 0) { out.push({ name: n, gy0: y, gy1: y + a, b }); y += a; } else { out.push({ name: n, gy0: y - a, gy1: y, b }); y -= a; }
  }
  return out;
};
/** Phía sau quán (gy < 0) và phía trước (gy > 10, sau khoảnh vườn của quán). */
export const BUILDINGS: Bld[] = [...chain(["chothue", "congan", "yte", "cho"], 0, -1), ...chain(["nha1", "suaxe", "taphoa", "ubnd", "nganhang"], 10, 1)];
const bld = (n: string) => BUILDINGS.find((b) => b.name === n)!;
const mid = (n: string) => (bld(n).gy0 + bld(n).gy1) / 2;

/** Điểm tương tác trong phố: đứng gần thì hiện nút; `hot` = mã điểm nóng của phố cũ (mở đúng bảng cũ), `chill` = trò chill ngoài giờ. */
export interface Poi { id: string; gx: number; gy: number; r: number; label: string; icon: string; hot?: string; chill?: "fish" | "ring" | "kick"; night?: boolean; need?: "rival" | "fruit" }
export const POIS: Poi[] = [
  { id: "ubnd", gx: 9.4, gy: mid("ubnd"), r: 1.7, label: "UBND phường", icon: "🏛️", hot: "ubnd" },
  { id: "nganhang", gx: 9.4, gy: mid("nganhang"), r: 1.7, label: "Ngân hàng", icon: "🏦", hot: "nganhang" },
  { id: "yte", gx: 9.4, gy: mid("yte"), r: 1.7, label: "Trạm y tế", icon: "🩺", hot: "yte" },
  { id: "congan", gx: 9.4, gy: mid("congan"), r: 1.7, label: "Công an phường", icon: "🚓", hot: "congan" },
  { id: "qltt", gx: 9.4, gy: mid("nha1"), r: 1.5, label: "Quản lý thị trường", icon: "⚖️", hot: "qltt" },
  { id: "sapcho", gx: 9.4, gy: bld("cho").gy1 - 1.4, r: 1.5, label: "Sạp chợ sỉ", icon: "🛒", hot: "sapcho" },
  { id: "chutu", gx: 9.4, gy: mid("suaxe"), r: 1.6, label: "Tiệm Chú Tư", icon: "🔧", hot: "chutu" },
  { id: "coba", gx: 9.4, gy: mid("taphoa"), r: 1.6, label: "Tạp hoá Cô Ba", icon: "🛍️", hot: "coba" },
  { id: "board", gx: 11.4, gy: 10.0, r: 1.4, label: "Bảng tin khu phố", icon: "📋", hot: "board" },
  { id: "map", gx: 15.5 + EAST, gy: 14.2, r: 1.4, label: "Xem bản đồ", icon: "🗺️", hot: "river" },
  { id: "flyer", gx: 16.9 + EAST, gy: 5.2, r: 1.4, label: "Dán tờ rơi", icon: "📌", hot: "flyer" },
  { id: "sunset", gx: 19.0 + EAST, gy: 9.8, r: 1.3, label: "Ngắm hoàng hôn", icon: "🌇", hot: "sunset" },
  { id: "fish", gx: 19.0 + EAST, gy: 7.0, r: 1.3, label: "Câu cá", icon: "🎣", chill: "fish" },
  { id: "ring", gx: 9.6, gy: bld("cho").gy0 + 1.4, r: 1.3, label: "Ném vòng chợ đêm", icon: "🎯", chill: "ring", night: true },
  { id: "kick", gx: 17.6 + EAST, gy: 12.6, r: 1.3, label: "Đá cầu", icon: "🏸", chill: "kick" },
  { id: "rival", gx: 15.7 + EAST, gy: 11.65, r: 1.3, label: "Phố Mới Coffee (quán đối diện)", icon: "🏪", hot: "rival", need: "rival" },
  { id: "fruit", gx: 11.2, gy: 19.8, r: 1.3, label: "Xe trái cây Dì Chín", icon: "🍉", hot: "fruit", need: "fruit" },
];

export type Box = [number, number, number, number];
/** Hộp cấm cho chủ quán: nhà phố, thân cây, cột đèn, đài phun nước, sông (chừa bờ kè). */
export const STREET_BOXES: Box[] = [
  ...BUILDINGS.map((b): Box => [0, b.gy0, FACADE, b.gy1]),   // cả khối nhà tới tận phía sau (chủ quán không lách ra sau dãy nhà)
  [RIVER.bank + 0.55, STREET.y0 - 2, 30, STREET.y1 + 2],
];

/**
 * Phase 76: xe cà phê chính của chủ quán đặt ở sân hiên trước quán (màn "Ra phố"): chủ quán đứng phía bắc xe, khách xếp hàng dọc vỉa hè,
 * khách ngồi ghế nhựa ở sân, người phụ đứng hai bên xe. Khách đến / về đi dọc vỉa hè từ hai đầu phố.
 */
export const CART = { gx: 10.5, gy: 6.4 };
export const CART_HERO = { gx: 10.5, gy: 5.4 };
export const CART_QUEUE = (k: number) => ({ gx: 11.75, gy: 6.5 + 0.8 * k });
export const CART_STOOLS = [{ gx: 10.0, gy: 7.2, dir: 1 }, { gx: 11.0, gy: 7.2, dir: -1 }, { gx: 9.3, gy: 6.6, dir: 1 }, { gx: 9.3, gy: 7.3, dir: 1 }] as const;
export const CART_STAFF = [{ gx: 11.15, gy: 5.5 }, { gx: 9.9, gy: 6.4 }];
export const CART_SPAWN = [{ gx: 11.95, gy: -3 }, { gx: 11.95, gy: 22 }];

export interface Prop { k: string; gx: number; gy: number; h?: number; w?: number; flip?: boolean; sway?: number; solid?: [number, number]; lamp?: boolean; z?: number; night?: boolean; shuttle?: boolean; cart?: boolean }
const P: Prop[] = [];
const add = (k: string, gx: number, gy: number, o: Partial<Prop> = {}) => P.push({ k, gx, gy, ...o });
// ---- sân trước nhà và vỉa hè phía quán
for (const gy of [-21.6, -17, -12.4, -7.8, -3.2, 10.8, 15.4, 20, 24.6, 29.2]) add("den", 11.5, gy, { lamp: true, solid: [0.2, 0.2] });
for (const gy of [-19, -9.5, 13.5, 27.5]) add("coted", 11.75, gy, { solid: [0.2, 0.2] });
add("cay_sua", 9.4, -5.6, { sway: 1, solid: [0.35, 0.35] }); add("cay_phuong", 9.5, -11.8, { sway: 1, solid: [0.4, 0.4] }); add("cay_sua", 9.3, 14.6, { sway: 1, solid: [0.35, 0.35] });
add("chuoi", 9.0, 18.2, { sway: 1.4, solid: [0.3, 0.3] }); add("cay_da", 9.8, 24.0, { sway: 0.7, solid: [0.5, 0.5] }); add("cay_phuong", 9.5, 30.6, { sway: 1, solid: [0.4, 0.4] });
add("tramxe", 11.55, BUS_STOP_Y, { solid: [0.2, 0.2] });
add("thungrac", 11.75, 8.7, { solid: [0.2, 0.2] }); add("thungrac", 11.75, 20.6, { solid: [0.2, 0.2] }); add("ghe", 11.7, 18.0, { solid: [0.3, 0.7] });
add("hopthu", 11.8, -2.0, { solid: [0.2, 0.2] });
add("xemay", 9.2, -8.8, { flip: true, solid: [0.35, 0.5] }); add("xemay", 9.6, 21.6, { solid: [0.35, 0.5] }); add("xedap", 10.0, -4.2, { solid: [0.3, 0.45] });
add("xehang", 10.4, 26.4, { solid: [0.7, 0.8], cart: true });
add("xehang", CART.gx, CART.gy, { solid: [0.5, 0.5], cart: true }); add("banxanh", 9.5, 27.6, { solid: [0.4, 0.4] }); add("ghenhua", 9.0, 27.2); add("ghenhua", 10.1, 28.2);
add("chau1", 8.4, 27.4); add("chau2", 8.3, 31.8); add("chau1", 8.3, -1.4);
add("meo", 8.8, 11.4, { z: 1 });
add("bien", 11.9, 10.4, { solid: [0.15, 0.15] }); add("bien", 15.9 + EAST, 14.6, { solid: [0.15, 0.15] });
add("ringtable", 9.6, bld("cho").gy0 + 2.2, { night: true }); add("shuttle", 17.6 + EAST, 12.6, { shuttle: true });
// ---- phía công viên
for (const gy of [-20, -12, -4, 4, 12, 20, 28]) add("den2", 15.5 + EAST, gy, { lamp: true, solid: [0.2, 0.2] });
add("cong", 16.1 + EAST, GATE_Y, {});
add("phunnuoc", 18.0 + EAST, GATE_Y, { solid: [0.9, 0.9] });
add("bangtin", 16.6 + EAST, 5.2, { solid: [0.3, 0.45] });
for (const [gx, gy, f] of [[16.9, 3.2, 0], [16.9, 15.8, 0], [17.4, -9.5, 1], [17.4, 23.5, 1], [17.4, 30.4, 0]] as const) add("ghe", gx + EAST, gy, { flip: !!f, solid: [0.3, 0.6] });
const TREES = ["cay_phuong", "cay_sua", "cay_da", "chuoi", "cay_sua", "cay_phuong", "chuoi"];
let ti = 0;
for (let gy = -20.5; gy < 33; gy += 3.1) {
  if (gy > 2.5 && gy < 17) { if (gy > 5.8 && gy < 14.6) continue; }
  const k = TREES[ti++ % TREES.length], gx = 16.7 + EAST + ((ti * 37) % 10) / 10 * 1.6;
  add(k, gx, gy, { sway: 0.8 + (ti % 3) * 0.3, solid: [k === "cay_da" ? 0.5 : 0.35, k === "cay_da" ? 0.5 : 0.35] });
}
for (const gy of [-20, -14, -9, -2, 3, 17, 22, 31]) add("chau2", 15.7 + EAST, gy + 0.2);
for (const gy of [-20.5, -16.5, -12.5, -8.5, -4.5, -0.5, 1.5, 5.5, 11.5, 15.5, 19.5, 25.5, 30.5]) add("lancan", RIVER.bank + 0.45, gy, {});
add("sen", 20.8 + EAST, 2.4, { sway: 1.2 }); add("sen", 20.6 + EAST, 16.6, { sway: 1.2 }); add("sen", 21.1 + EAST, 24.4, { sway: 1.2 }); add("sen", 20.7 + EAST, -8.2, { sway: 1.2 }); add("sen", 20.9 + EAST, -16.4, { sway: 1.2 }); add("sen", 20.6 + EAST, -20.8, { sway: 1.2 }); add("sen", 21.0 + EAST, 30.2, { sway: 1.2 });
add("bacthem", 19.9 + EAST, 13.1, {});
add("cauta", 21.9 + EAST, 7.0, {});
// ---- bờ bên kia sông
for (let gy = -31; gy < 43; gy += 2.8) add(TREES[(ti++ + 2) % TREES.length], 25.6 + EAST + ((ti * 13) % 7) / 7 * 1.4, gy, { sway: 0.7 + (ti % 3) * 0.3 });
// ---- Phase 82: hàng cây sau lưng dãy nhà (kéo camera ra mép thấy vườn cây, không thấy nền trống)
for (let gy = -31; gy < 43; gy += 3.4) add(TREES[(ti++ + 4) % TREES.length], -1.9 + ((ti * 17) % 9) / 9 * 1.3, gy, { sway: 0.6 + (ti % 3) * 0.3 });
export const PROPS: Prop[] = P;
export const PROP_BOXES: Box[] = P.filter((p) => p.solid).map((p): Box => [p.gx - p.solid![0], p.gy - p.solid![1], p.gx + p.solid![0], p.gy + p.solid![1]]);

/** Tên trong street.json của một đồ vật (đồ đường phố p_, công viên k_, hoặc tên nguyên). */
export function propKey(meta: Record<string, unknown>, k: string): string | null {
  for (const c of ["p_" + k, "k_" + k, k]) if (meta[c]) return c;
  return null;
}
export const VEHICLES = ["moto", "ship", "xedap", "taxi", "buyt", "xeom", "congan", "csgt", "cuuthuong"];
export const PED_SETS = ["granny", "boy", "office", "vendor", "worker", "mother"];
/**
 * Phase 79–81: nhân vật có tên của phố (vẽ riêng, không lẫn vào người đi đường). Mỗi điểm dừng [gx, gy, giây đứng, nhìn về gx, nhìn về gy].
 * `home`: lúc rảnh (loanh quanh trước cửa nơi làm việc). `duty`: lúc làm nhiệm vụ theo lịch tuần tra của phố cũ (Patrol): `officer` là mã người trong Patrol,
 * `on` là các chế độ Patrol coi là đang làm nhiệm vụ (CSGT đứng chốt giờ cao điểm, công an đi tuần 9:00 / 20:00, trật tự đô thị / y tế ghé kiểm tra xe cà phê).
 */
/** [gx, gy, giây đứng, nhìn về gx, nhìn về gy, động tác lúc đứng ("work" làm việc / "talk" nói chuyện; cần bảng động tác, không có thì đứng thở)]. */
export type NpcStop = [number, number, number, number?, number?, ("work" | "talk")?];
export interface NpcRoute { id: string; speed: number; home: NpcStop[]; officer?: string; on?: string[]; duty?: NpcStop[]; dutySpeed?: number }
const nmid = (n: string) => mid(n);
/** Chỗ người kiểm tra đứng trước xe cà phê (nhìn về chủ quán). */
export const CART_INSPECT: NpcStop = [11.5, 4.5, 9999, 10.5, 5.4];
export const NPC_ROUTES: NpcRoute[] = [
  { id: "chutu", speed: 0.5, home: [[9.2, nmid("suaxe") + 1.3, 10, 10.2, nmid("suaxe") + 1.6, "work"], [9.9, nmid("suaxe") + 0.7, 5, 11.5, nmid("suaxe") + 0.7], [9.3, nmid("suaxe") + 0.2, 4, 12, nmid("suaxe"), "talk"]] },
  { id: "coba", speed: 0.45, home: [[9.3, nmid("taphoa") + 0.4, 7], [9.8, nmid("taphoa") - 0.6, 5]] },
  { id: "bacsi", speed: 0.55, home: [[9.4, nmid("yte") + 0.3, 8], [10.4, nmid("yte") - 0.8, 4], [9.4, nmid("yte") - 0.3, 5]],
    officer: "yte", on: ["toStall", "inspect"], duty: [[11.5, nmid("yte"), 0], CART_INSPECT], dutySpeed: 1.3 },
  { id: "congan", speed: 0.6, home: [[9.4, nmid("congan") + 0.5, 8], [10.3, nmid("congan") - 0.5, 5]],
    officer: "congan", on: ["pass", "pause"], duty: [[11.5, nmid("congan"), 0], [11.5, 3.4, 4, 10.5, 5.4], [11.5, 13.5, 3], [11.5, nmid("congan") + 2, 2]], dutySpeed: 1.0 },
  { id: "qltt", speed: 0.6, home: [[9.4, nmid("nha1") + 0.3, 8], [10.3, nmid("nha1") - 0.5, 5]],
    officer: "tratu", on: ["toStall", "inspect"], duty: [[11.5, nmid("nha1"), 0], CART_INSPECT], dutySpeed: 1.2 },
  { id: "csgt", speed: 0.5, home: [[10.1, nmid("congan") + 1.4, 10], [10.6, nmid("congan") + 0.6, 6]],
    officer: "csgt", on: ["toPost", "post"], duty: [[12.15, CROSS_Y - 0.9, 9, 14, CROSS_Y], [12.15, CROSS_Y + 0.9, 6, 14, CROSS_Y]], dutySpeed: 1.1 },
];
/** Phase 81: ki-ốt "Phố Mới Coffee" của anh Khang (quán đối diện) trên vỉa hè công viên, gần vạch qua đường. */
export const RIVAL_K = { gx: 16.3 + EAST, gy: 10.6, w: 1.15, d: 2.1 };
/** Phase 81: xe trái cây của Dì Chín trên sân trước tiệm, cạnh trạm xe buýt. */
export const FRUIT_K = { gx: 10.4, gy: 19.4 };
export const NPC_SETS = NPC_ROUTES.map((r) => r.id);
/** Phase 82: tên khung của một bộ người (đi 12 khung + bảng động tác nếu có: đứng thở, nói, làm việc, mỗi thứ 4 khung). */
export const PED_FRAMES = [...["walkF", "walkB"].flatMap((d) => [0, 1, 2, 3, 4, 5].map((i) => d + i)), ...["idle", "talk", "work"].flatMap((d) => [0, 1, 2, 3].map((i) => d + i))];
export const TILE_NAMES = ["gach", "gachvang", "lat", "bovia", "nhua", "nhua2", "nhuavach", "vachsang", "nap", "co", "co2", "cohoa", "gachbong", "bosong", "nuoc", "nuocsen"];
/** Ảnh cần nạp cho phố (bỏ các nhà chưa dùng, xe chỉ nạp hai hướng chạy dọc phố). */
export function streetAssets(meta: Record<string, unknown>): string[] {
  const names = new Set<string>();
  for (const b of BUILDINGS) names.add(b.name);
  for (const p of PROPS) { const k = propKey(meta, p.k); if (k) names.add(k); }
  for (const k of VEHICLES) for (const d of ["dl", "ur"]) names.add(`v_${k}_${d}`);
  for (const t of TILE_NAMES) names.add("t_" + t);
  names.add("q_open"); names.add("q_rent");   // Phase 80: mặt tiền quán vẽ bằng AI
  for (const k of ["thuyen", "thuyenmai"]) names.add("k_" + k);
  for (let i = 0; i < 4; i++) names.add("k_cat" + i);
  for (const id of [...PED_SETS, ...NPC_SETS]) for (const f of PED_FRAMES) names.add(`c_${id}_${f}`);
  for (const d of ["vendor_F", "vendor_B", "qltt_F", "qltt_B", "bacsi_F", "bacsi_B"]) names.add("d_" + d);   // Phase 83: tài xế
  return [...names].filter((n) => meta[n]);
}
