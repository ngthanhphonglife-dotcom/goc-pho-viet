import { CART_DY, ROAD } from "./stall";
import { Minds } from "./Minds";
import { brandLines } from "../core/Story";
import { itemSrc } from "../data/itemIcons";
import { Perf } from "../core/Perf";
import { Vfx } from "./Vfx";
import { Application, Container, Graphics, Rectangle, Sprite, Text, Texture, Ticker } from "pixi.js";
import { Character, type CharInfo, type CharTextures, type PartCell, type Rig } from "./Character";
import { StreetLife } from "./StreetLife";
import { NavGrid, type Box } from "./Nav";
import { PlayerController } from "./Player";
import { Atmosphere, type Light } from "./Atmosphere";
import { Customers, type Customer } from "./Customers";
import { Traffic, type VehicleMeta } from "./Traffic";
import { Patrol } from "./Patrol";
import { StaffView, STALL_K, STALL_DY, type StaffShown } from "./StaffView";
import { PASTRY } from "../core/Cafe";
import { Waiter } from "./Waiter";
import { StreetLaw } from "./StreetLaw";
import { CROSSING, Crossing, JUNCTION, Signals } from "./Signals";
import { Crossers } from "./Crossers";
import { FRUIT_SPOT } from "../data/schedules";
import { RECIPES } from "../data/items";
import { loadImage, type LoadTask } from "../core/preload";

/**
 * World Area (tách khỏi UI): phố Hiên Nhà vẽ vector, dài 3 màn hình, nhiều lớp parallax.
 *
 * - Mỗi lớp/đạo cụ là SVG, được raster đúng độ phân giải màn hình thật (kích thước hiển thị × devicePixelRatio)
 *   nên không mờ; đổi kích thước màn hình thì raster lại. Lớp rộng được chia ô ≤ 1080 đơn vị để texture ≤ 4096.
 * - Camera trượt ngang: kéo/lướt có quán tính, chặn ở hai đầu phố.
 * - Đạo cụ (xe cà phê, ghế, cột…) là sprite riêng, xếp trước/sau theo vị trí chân (để nhân vật đi xen giữa ở phase sau).
 */

/** Một khúc của lớp phố chính (Phase 19): file riêng cho từng khu, khu chưa mở thì chưa tải. */
interface Chunk { file: string; x0: number; x1: number; zone: [number, number] }
/** Phase 86: mảnh ảnh AI (nhà, vỉa hè, đường) vẽ dưới các khúc SVG của lớp phố chính. */
interface SpriteInfo { id?: string; file: string; x: number; y: number; w: number; h: number; flip?: boolean; /** vẽ đè lên khúc SVG (cây, cổng, đài phun nước...) thay vì dưới */ top?: boolean }
interface LayerInfo { name: string; width: number; parallax: number; bbox: [number, number, number, number]; chunks?: Chunk[]; sprites?: SpriteInfo[]; near?: string; nearTop?: string; nearRow?: number }
interface PropInfo { id: string; /** ảnh PNG (vẽ bằng AI) thay cho props/<id>.svg */ file?: string; x: number; y: number; w: number; h: number; foot: number; solid: [number, number] | null; group?: string; lv?: number; stall?: boolean; boxes?: [number, number, number, number][] }
export interface Hotspot { id: string; name: string; rect: [number, number, number, number]; stand: [number, number]; action?: string; stall?: boolean }
export type Nearby = { kind: "char"; c: Character; name: string } | { kind: "hotspot"; h: Hotspot; name: string };
/** Món trang trí đang đặt trên phố (Phase 13). */
export interface DecorItem { uid: number; id: string; x: number; y: number; flip: boolean }
interface DecorMeta { w: number; h: number; ax: number; ay: number }
const DECOR_BASE = import.meta.env.BASE_URL + "art/decor/";
const VEH_BASE = import.meta.env.BASE_URL + "art/vehicles/";
const WALK_BASE = import.meta.env.BASE_URL + "art/walk/";
const HUD_BASE = import.meta.env.BASE_URL + "art/hud/";
const SYNC_BASE = import.meta.env.BASE_URL + "art/sync/";
/** 0.101.95: ảnh chibi đồ trên phố (bảng hiệu, gian hội chợ, xe bánh mì, bằng lăng). */
const SYNC_STREET = ["sign_sb", "sign_mb", "stall_red", "stall_teal", "bm_stand", "lilac0", "lilac1", "lilac2", "xm_string", "xm_wreath", "str_flags", "str_lanterns", "str_tet", "flower_cart", "scaff_a", "scaff_b", "shop_open", "pastry", "stage"];   // 0.101.93: tranh chibi vẽ tay (ki-ốt quán đối diện...)

interface NearItem { file: string; kind: string; x: number; foot: number; w: number; h: number }
interface WorldMeta { near?: NearItem[]; width: number; height: number; focusY: number; layers: LayerInfo[]; props: PropInfo[]; hotspots: Hotspot[]; solids: [number, number, number, number][]; walk: [number, number, number, number]; lights: Light[]; stallBrand?: { dx: number; y: number; w: number; h: number; top: number; cx: number }[] }

interface CharMeta { rig: Rig; faces: { file: string; w: number; h: number; parts: Record<string, PartCell> }; chars: CharInfo[] }

const BASE = import.meta.env.BASE_URL + "art/world/";
const CHARS = import.meta.env.BASE_URL + "art/chars/";
const STREET2D = import.meta.env.BASE_URL + "art/street2d/";
/** 0.102.1: số khung hình mỗi giây khi phố bị bảng che, khi ở trong quán, hoặc lâu không ai chạm (dt của tick tối đa 0,05 giây nên không thấp hơn 20). */
const REST_FPS = 20;
const IDLE_MS = 40_000;
const MAX_TEX = 4096;
/** Trần tổng số điểm ảnh của lớp phố chính (thế giới dài 8820 đơn vị — giữ bộ nhớ ngang bản một phố). */
const MAX_MAIN_PX = 18e6;
/** Tâm phố Hiên Nhà (xe cà phê) — camera về đây khi "về quầy". */
const HOME_X = 1620;
const TILE = 1080;
/** Vị trí điểm nhìn (xe cà phê) trên màn hình, tính theo chiều cao. */
const FOCUS_SCREEN = 0.62;
/** Chơi ngang: tỉ lệ rộng/cao từ mức này trở lên; chiều cao phố nhìn thấy; vị trí đường chân nhân vật trên màn hình. */
const LANDSCAPE_RATIO = 1.2;
const LAND_VIEW_H = 1650;
/** Chơi dọc: bề ngang phố nhìn thấy (trước là 1080 — mọi thứ to, thấy ít nhà). */
const VIEW_W = 1600;
/** Dải vỉa hè bên này đường vẽ thêm dưới mép phố, để lùi camera ra mà không hở nền. */
const EXT = 1500;
/** Chơi dọc: chiều cao phố nhìn thấy tối thiểu (từ đỉnh trời tới 200 đơn vị dưới mép đường) — màn hình dài phóng to vừa đủ, không còn dải vỉa hè trống phía dưới. */
const PORTRAIT_SPAN = 3100;
const LAND_FOCUS = 0.45;   // 0.101.103: xe cà phê đứng thấp hơn nên khung nhìn hạ xuống, nút Bán hàng không che chân khách
/** Lớp đạo cụ nằm ngay sau lớp này. */
const ACTORS_AFTER = "main";

export interface WorldStats {
  cssWidth: number;
  cssHeight: number;
  backingWidth: number;
  backingHeight: number;
  scale: number;
  rasterScale: number;
  textures: { name: string; width: number; height: number }[];
}

/** Vẻ ngoài theo mùa / sự kiện (Phase 20). */
/** Đồ trang trí có đèn: quầng sáng nằm ở tỉ lệ `at` chiều cao tính từ trên xuống, bán kính r. */
const DECOR_LIGHTS: Record<string, { at: number; r: number }> = { lantern_stand: { at: 0.3, r: 170 }, light_pole: { at: 0.22, r: 230 }, star_lantern: { at: 0.35, r: 180 }, mini_stage: { at: 0.2, r: 240 } };
export interface SeasonLook { tint: number; alpha: number; petals: number | null; deco: "flags" | "lanterns" | "tet" | "xmas" | null }

/** Phase 42: xe thứ hai là bản đơn giản của xe gốc: thân xe, mái che, máy pha, bảng phấn. */
/** Hàng ảnh (đơn vị thiết kế) nơi mái vải kết thúc ở mỗi kiểu mái xe canopy_0..3; z của mái vải: sau lưng người bán đứng ở y~1395. */
const CANOPY_CUT = [94, 96, 98, 122];
const CANOPY_TOP_Z = 1380 + CART_DY;
/** Mép sau chỗ người bán đứng: người khác đi sau xe phải ở trên mức này (dải đi sau xe 1424–1484). */
const SELLER_Y0 = 1370 + CART_DY;
/** 0.101.102: ảnh xe theo kiểu quầy (tools/art/cart_styles.py): canopy_<cấp>_s<kiểu>. */
const CART_STYLES = ["canopy_0_s1", "canopy_0_s2", "canopy_1_s0", "canopy_1_s1", "canopy_1_s2", "canopy_2_s0", "canopy_2_s1", "canopy_2_s2", "canopy_3_s0", "canopy_3_s2"];
const CART2_PROPS = ["cart", "canopy_0", "machine_0", "chalkboard"];
/** Phase 46: hình ly của món riêng (theo nền). */
const SPECIAL_ICONS = ["drink_rieng_cf", "drink_rieng_sua", "drink_rieng_tra"];

export class World {
  readonly app = new Application();
  private meta!: WorldMeta;
  private images = new Map<string, HTMLImageElement>();
  private stage = new Container();
  private layerBoxes = new Map<string, Container>();
  private actors = new Container();
  private propSprites: Sprite[] = [];
  /** Phần mái vải của xe (chỉ phần trên của canopy_N): xếp lớp sau lưng người bán để mái không che đầu họ. */
  private canopyTops: { top: Sprite; main: Sprite }[] = [];
  private decorDrag: { uid: number; dx: number; dy: number } | null = null;
  /** Mức đang hiện của từng nhóm đạo cụ nâng cấp được (Phase 12): { canopy, machine, menu, seats, stall }. */
  private variants: Record<string, number> = { canopy: 0, machine: 0, menu: 0, seats: 0, stall: 1, style: 0 };

  // ---------------- đồ trang trí (Phase 13)
  private decorMeta: Record<string, DecorMeta> = {};
  private vehMeta: Record<string, VehicleMeta> = {};
  private walkMeta: Record<string, { file: string; n: number; w: number; h: number; body: number; stand?: number; wh?: number; head?: [number, number][]; legs?: [number, number, number]; poses?: { file: string; n: number; w: number; h: number; order: string[] } }> = {};
  /** Xe cộ trên đường + lực lượng tuần tra (Phase 18). */
  traffic!: Traffic;
  patrol!: Patrol;
  /** Phase 41: người phụ quán đứng cạnh xe; Boot cập nhật danh sách đang trong ca. */
  staffView!: StaffView;
  staffShown: StaffShown[] = [];
  /** Phase 42: xe cà phê thứ hai — lệch bao nhiêu so với chỗ quầy gốc (null = chưa có xe), người trông đứng sau xe. */
  private cart2Off: number | null = null;
  private cart2Sprites: Sprite[] = [];
  cart2View!: StaffView;
  cart2Shown: StaffShown[] = [];
  /** Phase 44: shipper đứng chờ lấy đơn giao hàng trước quầy. */
  pickupView!: StaffView;
  pickupShown: StaffShown[] = [];
  law!: StreetLaw;
  signals!: Signals;
  crossing!: Crossing;
  crossers!: Crossers;
  private decorTex = new Map<string, Texture>();
  private decorSprites = new Map<number, Sprite>();
  private decorItems: DecorItem[] = [];
  private decorSel = new Graphics();
  /** Đang ở chế độ sắp xếp: chạm chọn món, kéo hoặc chạm vỉa hè để dời; không đi lại, không tương tác. */
  editMode = false;
  selectedDecor: number | null = null;
  /** Giới hạn chỗ đặt (Boot cung cấp). */
  decorClamp: (x: number, y: number) => { x: number; y: number } = (x, y) => ({ x, y });
  onDecorSelect: (uid: number | null) => void = () => {};
  onDecorMove: (uid: number, x: number, y: number) => void = () => {};

  /** Cập nhật danh sách đồ đang đặt. */
  setDecor(items: DecorItem[]): void {
    this.decorItems = items.map((i) => ({ ...i }));
    if (this.selectedDecor !== null && !items.some((i) => i.uid === this.selectedDecor)) this.selectedDecor = null;
    this.buildDecor();
  }
  selectDecor(uid: number | null): void {
    this.selectedDecor = uid;
    this.drawDecorSel();
    this.onDecorSelect(uid);
  }
  /** Bật / tắt chế độ sắp xếp. */
  setEditMode(on: boolean): void {
    this.editMode = on;
    if (on) { this.player.stop(); this.follow = false; } else this.selectedDecor = null;
    this.drawDecorSel();
  }
  /** Trạng thái đồ trang trí trên phố (cho test). */
  get decorSnapshot() {
    return this.decorItems.map((i) => { const sp = this.decorSprites.get(i.uid); return { ...i, shown: !!sp?.visible, flipped: (sp?.scale.x ?? 1) < 0, z: sp?.zIndex ?? 0 }; });
  }
  /** Món đồ tại toạ độ phố (món đứng trước được ưu tiên). */
  decorAt(wx: number, wy: number): DecorItem | null {
    let best: DecorItem | null = null;
    for (const i of this.decorItems) {
      const m = this.decorMeta[i.id];
      if (!m) continue;
      const ax = i.flip ? 1 - m.ax : m.ax;
      const x0 = i.x - m.w * ax, y0 = i.y - m.h * m.ay;
      if (wx >= x0 - 12 && wx <= x0 + m.w + 12 && wy >= y0 - 12 && wy <= y0 + m.h + 12 && (!best || i.y > best.y)) best = i;
    }
    return best;
  }
  /** Quầng sáng ban đêm: đèn trang trí người chơi đặt và dây đèn ngày lễ. */
  private lightGlows(): void {
    const at = this.decorItems.filter((i) => DECOR_LIGHTS[i.id] && this.decorMeta[i.id]).map((i) => {
      const m = this.decorMeta[i.id], L = DECOR_LIGHTS[i.id];
      return { x: i.x + (i.flip ? -1 : 1) * (0.5 - m.ax) * m.w, y: i.y - m.h * m.ay + m.h * L.at, r: L.r };
    });
    if (this.seasonLook.deco && this.seasonLook.deco !== "flags") for (const [x, y, w] of this.xmasStrings) for (const dx of [-0.3, 0, 0.3]) at.push({ x: x + dx * w, y: y + w * (dx ? 0.13 : 0.19), r: w * 0.3 });
    if (this.shopStage === "open") at.push({ x: World.SHOP_OPEN.door.x, y: World.SHOP_OPEN.door.y, r: 230 });   // 0.101.108: quán mở thì tối có ánh đèn trong cửa
    this.vfx.setGlows(at);
  }
  private buildDecor(): void {
    this.refreshNav();
    // đèn trang trí phát sáng ban đêm: tâm quầng sáng nằm ở phần trên của món đồ
    this.lightGlows();
    for (const sp of this.decorSprites.values()) { this.actors.removeChild(sp); sp.destroy(); }
    this.decorSprites.clear();
    const rs = this.rasterScale;
    if (!rs) return;
    for (const i of this.decorItems) {
      const m = this.decorMeta[i.id], img = this.images.get("decor:" + i.id);
      if (!m || !img) continue;
      let tex = this.decorTex.get(i.id);
      if (!tex) {
        const pw = Math.ceil(m.w * rs), ph = Math.ceil(m.h * rs);
        tex = this.makeTexture("decor:" + i.id, pw, ph, (ctx) => ctx.drawImage(img, 0, 0, pw, ph));
        this.decorTex.set(i.id, tex);
      }
      const sp = new Sprite(tex);
      sp.label = "decor:" + i.uid;
      sp.anchor.set(m.ax, m.ay);
      sp.scale.x = i.flip ? -1 : 1;
      sp.position.set(Math.round(i.x * rs), Math.round(i.y * rs));
      sp.zIndex = i.y;
      this.actors.addChild(sp);
      this.decorSprites.set(i.uid, sp);
    }
    this.drawDecorSel();
  }
  private drawDecorSel(): void {
    const g = this.decorSel, rs = this.rasterScale;
    g.clear();
    const i = this.editMode ? this.decorItems.find((d) => d.uid === this.selectedDecor) : undefined;
    if (i && rs) {
      const m = this.decorMeta[i.id];
      g.ellipse(i.x * rs, i.y * rs, (m.w / 2 + 24) * rs, 26 * rs).fill({ color: 0xffffff, alpha: 0.55 }).stroke({ width: 5 * rs, color: 0x2f7d3a, alpha: 0.95 });
      g.zIndex = i.y - 0.5;
    }
    this.dirty = true;
  }
  private dragDecor(uid: number, x: number, y: number): void {
    const i = this.decorItems.find((d) => d.uid === uid);
    if (!i) return;
    const p = this.decorClamp(x, y);
    i.x = p.x; i.y = p.y;
    const sp = this.decorSprites.get(uid);
    if (sp) { sp.position.set(Math.round(i.x * this.rasterScale), Math.round(i.y * this.rasterScale)); sp.zIndex = i.y; }
    this.drawDecorSel();
  }

  /** Đổi hình quầy theo mức nâng cấp. */
  setVariants(v: Record<string, number>): void {
    const style = this.variants.style;
    this.variants = { ...this.variants, ...v };
    if (style !== this.variants.style) this.paintCarts();
    this.applyVariants();
    this.placeBrand();
  }
  /** 0.101.102: kiểu quầy (Trang trí): ảnh xe theo màu đang chọn, cấp nào không có ảnh riêng thì dùng ảnh gốc. */
  private cartImage(id: string): HTMLImageElement { return this.images.get(`prop:${id}_s${this.variants.style}`) ?? this.images.get("prop:" + id)!; }
  /** Vẽ lại ảnh xe (thân và mái vải) khi đổi kiểu quầy, không dựng lại cả phố. */
  private paintCarts(): void {
    const rs = this.rasterScale;
    if (!rs) return;
    this.meta.props.forEach((p, i) => {
      const cm = /^canopy_(\d)$/.exec(p.id), sp = this.propSprites[i];
      if (!cm || !sp) return;
      const img = this.cartImage(p.id), pw = Math.ceil(p.w * rs), ph = Math.ceil(p.h * rs), cut = Math.round(CANOPY_CUT[Number(cm[1])] * rs);
      const top = this.canopyTops.find((c) => c.main === sp)?.top;
      const swap = (s: Sprite, tex: Texture) => { const old = s.texture; s.texture = tex; this.textures = this.textures.filter((t) => t !== old); this.freeTexture(old); };
      swap(sp, this.makeTexture("prop:" + p.id + ":low", pw, ph, (ctx) => { ctx.drawImage(img, 0, 0, pw, ph); ctx.clearRect(0, 0, pw, cut); }));
      if (top) swap(top, this.makeTexture("prop:" + p.id + ":top", pw, cut, (ctx) => ctx.drawImage(img, 0, 0, pw, ph)));
    });
    this.dirty = true;
  }
  /** Ảnh xe đang dùng (cho test): tên tệp theo cấp mái và kiểu. */
  get cartShown(): string { return this.cartImage("canopy_" + Math.min(3, this.variants.canopy)).src.split("/").pop()!; }
  private applyVariants(): void {
    this.meta.props.forEach((p, i) => { const sp = this.propSprites[i]; if (sp && p.group) sp.visible = this.variants[p.group] === p.lv; });
    for (const c of this.canopyTops) c.top.visible = c.main.visible;   // mái đổi cùng lúc với thân xe
    this.refreshNav();
    this.dirty = true;
  }
  /** Tính lại vật cản cho người đi (khi đổi bàn ghế, đặt / dời đồ trang trí). */
  private refreshNav(): void { this.syncNav(); }
  // ---------------- 0.101.103: người chơi qua đường ở vạch kẻ, đi được trên vỉa hè bên này
  /** Lưới đi lại riêng của người chơi: vỉa hè trên + các vạch qua đường + vỉa hè dưới (người qua đường, khách, cư dân vẫn dùng `nav`). */
  walkNav!: NavGrid;
  /** Các vạch qua đường (mép trái, mép phải). */
  get zebras(): { x0: number; x1: number }[] { return (this.zebraList ??= (this.meta.layers.find((l) => l.name === "main")?.sprites ?? []).filter((q) => q.file === "zebra.png").map((q) => ({ x0: q.x, x1: q.x + q.w })).sort((p, q) => p.x0 - q.x0)); }
  private zebraList: { x0: number; x1: number }[] | null = null;
  private syncNav(): void {
    if (!this.nav) return;
    this.nav.setObstacles(this.navBoxes(true));
    const base = this.navBoxes();
    if (!this.walkNav) return;
    let x = -200;
    for (const z of [...this.zebras, { x0: this.meta.width + 400, x1: 0 }]) { base.push({ x0: x, y0: ROAD.y0 + 4, x1: z.x0, y1: ROAD.y1 - 4 }); x = z.x1; }   // lòng đường ngoài vạch: không đi được
    if (this.rivalStage !== "none") base.push({ x0: World.RIVAL.x - 160, y0: World.RIVAL.base - 40, x1: World.RIVAL.x + 170, y1: World.RIVAL.base + 6 });
    const v = this.growthView;
    if (v.trees) for (const t of World.TREES) base.push({ x0: t - 24, y0: 2622, x1: t + 24, y1: 2654 });
    if (v.flowers) base.push({ x0: World.FLOWER_X - 94, y0: 2612, x1: World.FLOWER_X + 94, y1: 2644 });
    if (v.bakery) base.push({ x0: 838, y0: 2606, x1: 1122, y1: 2646 });
    this.walkNav.setObstacles(base);
  }
  /** Vạch mà người chơi đang qua hoặc sắp bước xuống (-1 = không): xe hai chiều dừng trước vạch đó. */
  private crossAt = -1;
  get playerCrossing(): number { return this.crossAt; }
  /** Chỗ dừng cho xe của các lực lượng khi người chơi qua đường. */
  get playerStops(): { x: number; red: boolean }[] { return this.zebras.map((z, i) => ({ x: z.x0 - 20, red: i === this.crossAt })); }
  onKerb: () => void = () => {};
  private kerbT = 0;
  private watchCrossing(dt: number): void {
    const p = this.player, x = p.c.wx, y = p.c.wy, road = y > ROAD.y0 && y < ROAD.y1;
    const nx = p.next, vy = nx ? nx.y - y : (p.stick.y + p.keys.y) * 100;
    const at = this.zebras.findIndex((z) => x > z.x0 - 40 && x < z.x1 + 40);
    const near = (y > ROAD.y0 - 90 && y <= ROAD.y0 && vy > 20) || (y < ROAD.y1 + 90 && y >= ROAD.y1 && vy < -20);
    this.crossAt = at >= 0 && (road || near) ? at : -1;
    // đẩy cần xuống ở mép đường mà không phải chỗ có vạch: nhắc một câu
    if (p.bumpY && Math.abs(y - (p.bumpY > 0 ? ROAD.y0 : ROAD.y1)) < 40) { this.kerbT += dt; if (this.kerbT > 0.5) { this.kerbT = -9; this.onKerb(); } } else if (this.kerbT > 0) this.kerbT = 0;
    if (this.kerbT < 0) this.kerbT = Math.min(0, this.kerbT + dt);
  }
  /** Bước xuống (x, y) có bị xe đang chạy đụng không. */
  private carNear(x: number, y: number): boolean {
    if (y <= ROAD.y0 + 6 || y >= ROAD.y1 - 6) return false;
    const hit = (vx: number, vy: number, len: number, dir: number, speed: number) => {
      if (speed < 14 || y < vy - 150 || y > vy + 70) return false;          // xe đã dừng thì đi qua được
      const d = (x - vx) * dir;                                              // > 0: người ở phía trước đầu xe
      return d > -len / 2 - 40 && d < len / 2 + 60 + speed * 0.7;
    };
    // đang đứng giữa đường mà xe tới sát thì cứ đi tiếp cho thoát, không đứng chôn chân
    if (this.traffic.vehicles.some((v) => hit(v.x, v.y, v.len, v.dir, v.speed) && !hit(this.player.c.wx, this.player.c.wy, v.len, v.dir, v.speed) ? true : false)) return true;
    const m = this.law.moving;
    return !!m && hit(m.x, m.y, m.len, 1, 200);
  }
  /** Đạo cụ đang hiện của các nhóm nâng cấp (cho test). */
  get shownVariants(): string[] { return this.meta.props.filter((p, i) => p.group && this.propSprites[i]?.visible).map((p) => p.id); }
  private charMeta!: CharMeta;
  private charHandlers: ((c: Character) => void)[] = [];
  life!: StreetLife;
  nav!: NavGrid;
  atmo!: Atmosphere;
  customers!: Customers;
  minds!: Minds;
  /** 0.35: chú Bảy xe ôm — chiếc xe máy đậu bên cạnh, thỉnh thoảng chở khách đi rồi quay lại. */
  xeomOn = true;
  xeom = { riding: 0, rides: 0, next: 50 };
  private xeomBike: Sprite | null = null;
  /** Đang mở bảng/hội thoại (Boot cung cấp): khách không mất kiên nhẫn. */
  isPaused: () => boolean = () => false;
  /** Phase 98: đang đứng trong quán, phố bị che kín: ngừng chạy và ngừng vẽ phố cho mát máy. */
  private _covered = false;
  get covered(): boolean { return this._covered; }
  set covered(v: boolean) {
    const was = this._covered; this._covered = v;
    if (was && !v) { window.clearTimeout(this.resizeTimer); this.layout(true); }   // 0.107.3: máy đã xoay lúc ở trong nhà thì dựng lại phố một lần, đúng cỡ màn hình bây giờ
    if (!v) this.dirty = true;
  }
  private customerHandlers: ((c: Customer) => void)[] = [];
  private tickHandlers: ((dt: number) => void)[] = [];
  player!: PlayerController;
  /** Camera đang bám theo người chơi (tắt khi người chơi kéo phố để xem tự do). */
  private follow = false;
  private nearbyHandlers: ((n: Nearby | null) => void)[] = [];
  private nearbyKey = "";
  nearby: Nearby | null = null;
  private keysDown = new Set<string>();
  /** Bật/tắt chuyển động nhân vật (tắt thì chỉ vẽ lại khi camera đổi). */
  lifeEnabled = true;
  private fx = new Graphics();
  /** Hiệu ứng trên phố (Phase 26). */
  readonly vfx = new Vfx();
  // ---- Phase 29: tên thương hiệu viết trên thân xe + bộ hình chủ quầy ----
  private brandText: Text | null = null;
  private brand = { label: "GÓC PHỐ", color: 0x4a2e22 };
  /** Viết tên thương hiệu lên thân xe (dòng thứ hai, dưới chữ CÀ PHÊ). */
  setBrand(label: string, color = 0x4a2e22): void { this.brand = { label, color }; this.placeBrand(); this.dirty = true; }
  get brandShown() { const t = this.brandText; return { label: this.brand.label, x: t ? t.x / (this.rasterScale || 1) : 0, y: t ? t.y / (this.rasterScale || 1) : 0, width: t ? t.width / (this.rasterScale || 1) : 0, visible: !!t?.visible }; }
  private placeBrand(): void {
    const rs = this.rasterScale;
    if (!rs || !this.player) return;
    if (!this.brandText) {
      this.brandText = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 48, fill: 0x4a2e22, align: "center", lineHeight: 52 } });
      this.brandText.anchor.set(0.5);
      this.brandText.label = "brand";
      this.actors.addChild(this.brandText);
    }
    const t = this.brandText;
    t.text = brandLines(this.brand.label).join("\n");
    t.style.fill = this.brand.color;
    t.style.stroke = this.signTier ? { color: 0xfff6df, width: 9, join: "round" } : { color: 0xfff6df, width: 0 };
    t.style.dropShadow = this.signTier >= 2 ? { color: 0xffc94a, alpha: 0.95, blur: 12, distance: 0, angle: 0 } : false;
    t.scale.set(1);
    const k = Math.min(1, 226 / Math.max(1, t.width), 88 / Math.max(1, t.height)); // vừa khung trên thân xe: rộng 226, cao 88 (chừa chỗ cho nhành lá bên trái)
    t.scale.set(k * rs);
    const sb = this.meta.stallBrand?.[Math.min(3, this.variants.canopy)];     // 0.101.11: biển tên quán trên xe chibi
    if (sb) {
      t.scale.set(1);
      const k2 = Math.min(1, (sb.w - 26) / Math.max(1, t.width), (sb.h - 18) / Math.max(1, t.height));
      t.scale.set(k2 * rs);
      t.position.set((this.player.home.x + sb.dx) * rs, sb.y * rs);
    } else t.position.set((this.player.home.x - 28) * rs, (1421 + CART_DY) * rs);
    t.zIndex = 1535 + CART_DY;                                           // ngay trên thân xe (xe xếp lớp ở y 1534), dưới khách đứng trước xe
    this.placeBrand2();
  }
  /** 0.109.0: tên quán trên biển của xe thứ hai. */
  private brand2: Text | null = null;
  private placeBrand2(): void {
    const rs = this.rasterScale, sb = this.meta.stallBrand?.[0], dx = this.cart2Off;
    if (!rs || !this.brandText || !sb) return;
    const t = (this.brand2 ??= (() => { const q = new Text({ text: "", style: this.brandText!.style.clone() }); q.anchor.set(0.5); q.label = "brand2"; this.actors.addChild(q); return q; })());
    t.visible = dx !== null;
    if (dx === null) return;
    t.text = this.brandText.text;
    t.style.fill = [0x4a2e22, 0x1f5c4a, 0x8c2a1c][this.cart2Style] ?? 0x4a2e22;
    t.scale.set(1);
    t.scale.set(Math.min(1, (sb.w - 26) / Math.max(1, t.width), (sb.h - 18) / Math.max(1, t.height)) * rs);
    t.position.set((this.homeBase + dx + sb.dx) * rs, sb.y * rs);
    t.zIndex = 1535 + CART_DY;
  }
  /** Phase 37: bảng hiệu tên quán. 0.101.103: không treo thêm tấm nào trên mái nữa (thân xe đã có biển tên), chỉ làm chữ trên biển đó nổi hơn: 1 viền kem, 2 thêm đèn rọi. */
  private signTier = 0;
  setBrandSign(tier: number): void { this.signTier = tier; this.placeBrand(); this.dirty = true; }
  get brandSignShown() { return { tier: this.signTier, visible: this.signTier > 0 && !!this.brandText?.visible, label: this.brandText?.text ?? "" }; }
  /** Phase 50: mặt bằng cho thuê — giàn giáo khi đang sửa, quán có bảng hiệu và bàn ghế khi đã khai trương. */
  private shopStage: "dream" | "signed" | "open" = "dream";
  private shopBrand = "";
  private shopFx: { g: Graphics; front: Graphics; texts: Text[] } | null = null;
  private shopSpr: Sprite[] = [];
  setShop(stage: "dream" | "signed" | "open", brand: string): void {
    if (stage === this.shopStage && brand === this.shopBrand) return;
    const swap = (stage === "open") !== (this.shopStage === "open");
    this.shopStage = stage; this.shopBrand = brand;
    this.nameShop();
    if (swap && this.rasterScale && this.meta) { this.rasterScale = 0; this.layout(true); }   // 0.101.108: căn nhà nằm sẵn trong tranh phố → vẽ lại phố với mặt tiền mới (rasterize gọi luôn placeShop)
    else this.placeShop();
    this.drawDeco();
    this.dirty = true;
  }
  get shopShown() { return { stage: this.shopStage, visible: !!this.shopFx?.g.visible, texts: this.shopFx?.texts.map((t) => t.text) ?? [] }; }
  /** 0.101.108: mặt tiền quán đã khai trương thay hẳn căn nhà "CHO THUÊ" (trước đây mở xong nhà vẫn đóng cửa cuốn, treo bảng cho thuê). */
  static readonly SCAFF = { x: 3053, foot: 1300, w: 560 };
  static readonly SHOP_OPEN = { x: 2769, y: 479, w: 580, h: 861, sign: { x: 3056, y: 920, w: 262 }, door: { x: 3050, y: 1190 } };
  /** Chỗ chạm trước nhà đổi tên theo giai đoạn. */
  private nameShop(): void {
    const h = this.meta.hotspots.find((q) => q.id === "forrent");
    if (h) h.name = this.shopStage === "open" ? "Quán của bạn" : this.shopStage === "signed" ? "Đang sửa sang" : "Mặt bằng cho thuê";
  }
  private placeShop(): void {
    const rs = this.rasterScale;
    if (!rs) return;
    if (!this.shopFx) {
      const g = new Graphics(), front = new Graphics();
      g.label = "shop"; g.zIndex = 1270;          // mặt tiền: sau lưng người đi vỉa hè
      front.label = "shop-front"; front.zIndex = 1318;
      this.actors.addChild(g, front);
      this.shopFx = { g, front, texts: [] };
    }
    const { g, front } = this.shopFx;
    for (const t of this.shopFx.texts) t.destroy();
    this.shopFx.texts = [];
    for (const sp of this.shopSpr) sp.destroy();
    this.shopSpr = [];
    g.clear(); front.clear();
    g.visible = front.visible = this.shopStage !== "dream";
    if (this.shopStage === "dream") return;
    const R = (n: number) => n * rs, O = 0x4b2e2e;
    const label = (text: string, x: number, y: number, w: number, size: number, fill: number, z: number) => {
      const t = new Text({ text, style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: size, fill } });
      t.anchor.set(0.5); t.zIndex = z;
      t.scale.set(Math.min(1, w / Math.max(1, t.width)) * rs);
      t.position.set(R(x), R(y));
      this.actors.addChild(t);
      this.shopFx!.texts.push(t);
    };
    if (this.shopStage === "signed") {
      const sc = this.syncSprite("scaff_a", World.SCAFF.x, World.SCAFF.foot, World.SCAFF.w, 1271, "shop-scaff");   // 0.106.0: giàn giáo phủ hết mặt tiền, tranh có sẵn mảng cửa cuốn che bảng "CHO THUÊ" (tools/art/scaff_front.py)
      if (sc) { this.shopSpr.push(sc); return; }
      for (const x of [2886, 2966, 3046, 3126, 3198]) g.rect(R(x), R(880), R(10), R(392)).fill(0xc8a46a).stroke({ width: R(2), color: O });
      for (const y of [960, 1060, 1160]) g.rect(R(2876), R(y), R(334), R(12)).fill(0xb98a5e).stroke({ width: R(2), color: O });
      g.roundRect(R(2936), R(935), R(220), R(56), R(8)).fill(0xe0a21b).stroke({ width: R(4), color: O });
      label("ĐANG SỬA SANG", 3046, 963, 200, 30, 0x4b2e2e, 1271);
      return;
    }
    // quán đã mở: mặt tiền chibi vẽ thẳng vào tranh phố (xem SHOP_OPEN trong rasterize), ở đây chỉ chèn tên quán lên bảng gỗ trống
    g.visible = front.visible = false;
    const S = World.SHOP_OPEN.sign;
    label(this.shopBrand.toUpperCase(), S.x, S.y, S.w, 34, 0xfff3e0, 2);
  }

  /** Phase 59: phố đổi thay theo năm tháng — hàng cây bên kia đường lớn dần, tạp hoá Cô Ba sửa sang, xe nôi, bảng hiệu mới
   *  của Chú Tư, xe hoa, tiệm bánh. Vẽ thêm bằng mã trên nền phố có sẵn. */
  /** 0.108.0: bằng lăng bên này đường, tránh các vạch qua đường; xen giữa là ghế và xe hàng (khớp tools/art/street_layout107.py). */
  static readonly TREES = [380, 1330, 2660, 3500, 4460, 5640, 6070, 7060, 7490, 8480];
  static readonly FLOWER_X = 2970;
  private growthKey = "";
  private growthFx: { g: Graphics; texts: Text[] } | null = null;
  growthView: { trees: number; coba: "old" | "fixing" | "new"; baby: boolean; chutu: boolean; flowers: boolean; bakery: string | null } = { trees: 0, coba: "old", baby: false, chutu: false, flowers: false, bakery: null };
  setGrowth(v: World["growthView"]): void {
    const key = JSON.stringify(v);
    if (key === this.growthKey) return;
    this.growthKey = key;
    this.growthView = v;
    this.placeGrowth();
    this.syncNav();
    this.dirty = true;
  }
  get growthShown() { return { ...this.growthView, visible: !!this.growthFx?.g.visible, texts: this.growthFx?.texts.map((t) => t.text) ?? [] }; }
  /** 0.101.103: chậu cây, ghế gỗ chibi trên vỉa hè bên này (thay bụi hoa vẽ bằng mã). */
  private nearSpr: Sprite[] = [];
  private placeNear(): void {
    const rs = this.rasterScale, tex = new Map<string, Texture>();
    for (const q of this.nearSpr) { this.actors.removeChild(q); q.destroy(); }
    this.nearSpr = [];
    for (const n of this.meta.near ?? []) {
      const img = this.images.get("spr:" + n.file), key = n.file + n.w;
      if (!img) continue;
      let t = tex.get(key);
      if (!t) { t = this.makeTexture("near:" + key, Math.ceil(n.w * rs), Math.ceil(n.h * rs), (ctx) => ctx.drawImage(img, 0, 0, n.w * rs, n.h * rs)); tex.set(key, t); }
      const q = new Sprite(t);
      q.anchor.set(0.5, 1); q.position.set(n.x * rs, n.foot * rs); q.zIndex = n.foot; q.label = "near:" + n.kind;
      this.actors.addChild(q); this.nearSpr.push(q);
    }
  }
  private placeGrowth(): void {
    const rs = this.rasterScale;
    if (!rs) return;
    if (!this.growthFx) this.growthFx = { g: new Graphics(), texts: [] };
    const fx = this.growthFx;
    // mỗi món một lớp Graphics riêng để xếp trước / sau người đúng chỗ
    for (const t of fx.texts) t.destroy();
    fx.texts = [];
    for (const ch of this.actors.children.filter((c) => c.label === "growth")) { this.actors.removeChild(ch); ch.destroy(); }
    const v = this.growthView, R = (n: number) => n * rs, O = 0x4b2e2e;
    fx.g.visible = v.trees > 0 || v.coba !== "old" || v.baby || v.chutu || v.flowers || !!v.bakery;
    const layer = (z: number) => { const g = new Graphics(); g.label = "growth"; g.zIndex = z; this.actors.addChild(g); return g; };
    const label = (text: string, x: number, y: number, w: number, size: number, fill: number, z: number) => {
      const t = new Text({ text, style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: size, fill } });
      t.anchor.set(0.5); t.zIndex = z; t.label = "growth";
      t.scale.set(Math.min(1, w / Math.max(1, t.width)) * rs);
      t.position.set(R(x), R(y));
      this.actors.addChild(t);
      fx.texts.push(t);
    };
    // hàng cây bên kia đường
    if (v.trees) for (const x of World.TREES) {
      const b = 2650, g = layer(b);
      g.ellipse(R(x), R(b + 4), R(v.trees === 3 ? 120 : v.trees === 2 ? 70 : 30), R(12)).fill({ color: 0x2b1a12, alpha: 0.16 });
      // 0.101.95: bằng lăng chibi theo độ lớn (cây con → vừa → nở hoa)
      if (this.syncSprite(["lilac1", "lilac2", "lilac2"][v.trees - 1], x, b + 6, [165, 236, 330][v.trees - 1], b, "growth")) continue;   // 0.101.103: bỏ cây con ốm trong chậu, năm đầu đã là cây có hoa
      if (v.trees === 1) {
        g.rect(R(x - 4), R(b - 96), R(8), R(96)).fill(0x8a5a33).stroke({ width: R(2), color: O });
        for (const [dx, dy, r] of [[-14, -100, 16], [12, -108, 18], [0, -122, 16]]) g.circle(R(x + dx), R(b + dy), R(r)).fill(0x7fbf6a).stroke({ width: R(2), color: O });
        for (const dx of [-26, 26]) g.moveTo(R(x + dx), R(b)).lineTo(R(x), R(b - 70)).stroke({ width: R(4), color: 0xc8a46a });
      } else {
        const big = v.trees === 3, h = big ? 240 : 170, w = big ? 22 : 14;
        g.rect(R(x - w / 2), R(b - h), R(w), R(h)).fill(0x7a4b2e).stroke({ width: R(3), color: O });
        const blobs: [number, number, number, number][] = big
          ? [[-80, -250, 80, 62], [70, -258, 84, 64], [0, -310, 104, 74], [-30, -228, 74, 50], [40, -222, 70, 48]]
          : [[-40, -186, 52, 44], [36, -192, 54, 44], [0, -224, 62, 50]];
        for (const [dx, dy, rx, ry] of blobs) g.ellipse(R(x + dx), R(b + dy), R(rx), R(ry)).fill(0x4f9d5b).stroke({ width: R(3), color: O });
        for (const [dx, dy, rx, ry] of blobs) g.ellipse(R(x + dx - rx * 0.25), R(b + dy - ry * 0.3), R(rx * 0.45), R(ry * 0.35)).fill(0x7fbf6a);
        g.circle(R(x), R(b - 6), R(big ? 30 : 22)).stroke({ width: R(3), color: 0x9c9282 });   // gốc cây có ô đất
      }
    }
    // tạp hoá Cô Ba: giàn giáo khi đang sửa; mái hiên mới, đèn dây, chậu hoa khi đã sửa
    if (v.coba === "fixing" && this.syncSprite("scaff_b", 2085, 1294, 520, 1286, "growth")) {
      /* 0.101.97: giàn giáo chibi thay hình vẽ bằng mã */
    } else if (v.coba === "fixing") {
      const g = layer(1286);
      for (const x of [1880, 1955, 2030, 2105, 2180]) g.rect(R(x - 4), R(800), R(8), R(485)).fill(0xc8a46a).stroke({ width: R(2), color: O });
      for (const y of [905, 1010, 1120, 1225]) g.rect(R(1870), R(y), R(320), R(10)).fill(0xb98a5e).stroke({ width: R(2), color: O });
      g.rect(R(1876), R(1012), R(308), R(106)).fill({ color: 0x3d9a5b, alpha: 0.35 });
      g.roundRect(R(1940), R(948), R(180), R(46), R(6)).fill(0xe0a21b).stroke({ width: R(3), color: O });
      label("ĐANG SỬA SANG", 2030, 971, 166, 26, 0x4b2e2e, 1287);
    } else if (v.coba === "new") {
      const g = layer(1000);
      for (let i = 0; i < 10; i++) g.rect(R(1872 + i * 31.4), R(946), R(31.4), R(44)).fill(i % 2 ? 0xfffaf1 : 0x3d9a5b);
      g.rect(R(1872), R(946), R(314), R(44)).stroke({ width: R(3), color: O });
      for (let i = 0; i < 10; i++) { const cx = 1887.7 + i * 31.4; g.moveTo(R(cx + 15.7), R(990)).arc(R(cx), R(990), R(15.7), 0, Math.PI).closePath().fill(i % 2 ? 0xfffaf1 : 0x3d9a5b); }
      g.moveTo(R(1872), R(940)).quadraticCurveTo(R(2029), R(960), R(2186), R(940)).stroke({ width: R(2), color: O });
      for (let i = 0; i < 9; i++) { const x = 1890 + i * 35, y = 940 + Math.sin((i / 8) * Math.PI) * 10; g.circle(R(x), R(y + 6), R(5)).fill(0xffe08a).stroke({ width: R(1.5), color: O }); }
      const pots = layer(1284);
      for (const x of [2100]) {
        pots.roundRect(R(x - 22), R(1250), R(44), R(34), R(5)).fill(0xc9643b).stroke({ width: R(3), color: O });
        for (const [dx, dy, c] of [[-12, 1238, 0xe57b8a], [10, 1232, 0xf2c14e], [0, 1222, 0xe2483d], [-2, 1244, 0x4f9d5b]] as [number, number, number][]) pots.circle(R(x + dx), R(dy), R(10)).fill(c).stroke({ width: R(1.5), color: O });
      }
    }
    // xe nôi cháu Cô Ba
    if (v.baby) {
      const g = layer(1296), x = 2180, b = 1296;
      g.ellipse(R(x), R(b + 2), R(44), R(7)).fill({ color: 0x2b1a12, alpha: 0.18 });
      g.roundRect(R(x - 34), R(b - 62), R(68), R(36), R(14)).fill(0x8ec5e8).stroke({ width: R(3), color: O });
      g.moveTo(R(x - 34), R(b - 44)).arc(R(x - 10), R(b - 48), R(26), Math.PI, Math.PI * 1.75).lineTo(R(x - 10), R(b - 48)).closePath().fill(0x5aa0d0).stroke({ width: R(3), color: O });
      g.moveTo(R(x + 32), R(b - 56)).lineTo(R(x + 50), R(b - 82)).stroke({ width: R(4), color: O });
      for (const dx of [-22, 22]) g.circle(R(x + dx), R(b - 14), R(11)).fill(0x3a2c28).stroke({ width: R(2), color: O });
    }
    // bảng hiệu mới của Chú Tư (thêm rửa xe), viền đèn
    if (v.chutu) {
      const g = layer(960);
      g.roundRect(R(1448), R(856), R(300), R(140), R(10)).fill(0xfdfaf2).stroke({ width: R(6), color: 0x2b4a6b });
      g.roundRect(R(1460), R(868), R(276), R(116), R(6)).stroke({ width: R(2), color: 0xe0a21b });
      for (let i = 0; i < 12; i++) g.circle(R(1463 + i * 24.5), R(996), R(5)).fill(0xffe08a).stroke({ width: R(1.5), color: O });
      label("SỬA XE", 1598, 898, 240, 46, 0xc8362e, 961);
      label("Chú Tư", 1598, 940, 200, 32, 0x2b4a6b, 961);
      label("THAY NHỚT · VÁ XE · RỬA XE", 1598, 972, 260, 18, 0x4b2e2e, 961);
    }
    // xe hoa chị Hồng bên kia đường
    if (v.flowers) {
      const x = World.FLOWER_X, b = 2640;
      this.syncSprite("flower_cart", x, b + 4, 310, 2640, "growth");   // 0.101.104: xe hoa chibi vẽ tay thay hình vẽ bằng mã
      label("HOA TƯƠI", x - 14, b - 84, 62, 20, 0xfff3e0, 2641);
    }
    // tiệm bánh bên kia đường
    if (v.bakery) {
      const g = layer(2640), x = 980, b = 2640;
      g.ellipse(R(x), R(b + 6), R(150), R(14)).fill({ color: 0x2b1a12, alpha: 0.18 });
      // 0.101.95: xe bánh mì chibi có tủ kính; chưa nạp ảnh thì vẽ kiểu cũ
      const bm = this.syncSprite("bm_stand", x, b + 4, 290, 2640, "growth");
      if (bm) { label(v.bakery.toUpperCase(), x - 6, b + 4 - bm.height / rs + 24, 150, 26, 0x4b2e2e, 2641); }
      else {
      g.rect(R(x - 120), R(b - 250), R(240), R(250)).fill(0xfbe3d3).stroke({ width: R(4), color: O });
      for (let i = 0; i < 8; i++) g.rect(R(x - 130 + i * 32.5), R(b - 256), R(32.5), R(36)).fill(i % 2 ? 0xfffaf1 : 0xe57b8a);
      g.rect(R(x - 130), R(b - 256), R(260), R(36)).stroke({ width: R(3), color: O });
      g.roundRect(R(x - 100), R(b - 330), R(200), R(64), R(10)).fill(0x7a4b2e).stroke({ width: R(4), color: O });
      g.roundRect(R(x - 96), R(b - 200), R(192), R(100), R(6)).fill(0xcfe6f2).stroke({ width: R(3), color: O });
      for (let i = 0; i < 5; i++) g.ellipse(R(x - 72 + i * 36), R(b - 130), R(15), R(10)).fill(0xd99a4e).stroke({ width: R(2), color: O });
      for (let i = 0; i < 4; i++) g.circle(R(x - 54 + i * 36), R(b - 166), R(11)).fill(0xf2c14e).stroke({ width: R(2), color: O });
      g.rect(R(x - 110), R(b - 92), R(220), R(92)).fill(0xe8c39e).stroke({ width: R(3), color: O });
      label(v.bakery.toUpperCase(), x, b - 298, 184, 30, 0xfff3e0, 2641);
      }
    }
  }

  /** Phase 56: quán đối diện — ki-ốt "Phố Mới Coffee" trên vỉa hè bên kia đường (bên này khung nhìn), anh Khang đứng quầy. */
  static readonly RIVAL = { x: 2330, base: 2640, spot: { x: 2485, y: 2690 } };   // 0.108.0: sang bên phải vạch qua đường (trước đứng chắn một phần ba vạch)
  private rivalStage: "none" | "coming" | "open" | "friends" = "none";
  private rivalPromo = "";
  private rivalFx: { g: Graphics; front: Graphics; texts: Text[]; spr: Sprite[] } | null = null;
  private rivalTex = new Map<string, Texture>();
  /** 0.101.95: texture ảnh chibi đồ trên phố theo cỡ hiển thị (huỷ cùng this.textures khi dựng lại phố, nên phải xoá bản nhớ). */
  private syncTexMap = new Map<string, Texture>();
  /** Sprite ảnh chibi đặt giữa-đáy tại (cx, foot), rộng w (toạ độ phố). Chưa nạp ảnh thì trả null để vẽ kiểu cũ. */
  private syncSprite(name: string, cx: number, foot: number, w: number, z: number, label = ""): Sprite | null {
    const rs = this.rasterScale, img = this.images.get("sync:" + name);
    if (!rs || !img) return null;
    const h = w * img.height / img.width, key = name + "@" + Math.round(w);
    let tex = this.syncTexMap.get(key);
    if (!tex) { tex = this.makeTexture("sync:" + key, Math.ceil(w * rs), Math.ceil(h * rs), (ctx) => ctx.drawImage(img, 0, 0, w * rs, h * rs)); this.syncTexMap.set(key, tex); }
    const sp = new Sprite(tex);
    sp.anchor.set(0.5, 1); sp.position.set(cx * rs, foot * rs); sp.zIndex = z; if (label) sp.label = label;
    this.actors.addChild(sp);
    return sp;
  }
  // ---------------- 0.101.100: Dịch vụ quán ngoài phố: tủ bánh cạnh xe, bục hát đêm nhạc, phục vụ bàn
  /** Chỗ đặt so với chỗ người bán: tủ bánh sát đầu xe bên phải, bục hát kế đó (sau lưng hàng chờ), phục vụ bàn đứng bên trái xe, gần bàn ghế. */
  static readonly EXTRAS = { pastry: { dx: 318, foot: 1462 + CART_DY, w: 160 }, stage: { dx: 548, foot: 1512 + CART_DY, w: 200 }, waiter: { dx: -292, y: 1580 } };
  private extrasOn = { pastry: false, stage: false };
  private extrasSpr: Sprite[] = [];
  waiter!: Waiter;
  /** Người hát đêm nhạc (id hình nhân vật), null = không có. */
  guestSinger: string | null = null;
  private singerView!: StaffView;
  setExtras(pastry: boolean, stage: boolean): void {
    if (pastry === this.extrasOn.pastry && stage === this.extrasOn.stage) return;
    this.extrasOn = { pastry, stage };
    this.placeExtras();
    this.syncNav();
    this.dirty = true;
  }
  get extrasShown() { return { ...this.extrasOn, sprites: this.extrasSpr.length, singer: this.singerView.shown, waiter: this.waiter.shown ? { x: this.waiter.c.wx, y: this.waiter.c.wy, anim: this.waiter.c.anim, busy: this.waiter.busy } : null }; }
  /** Chỗ người hát đứng (để thả nốt nhạc và tính tiếng to nhỏ). */
  get singerSpot(): { x: number; y: number } { const S = World.EXTRAS.stage; return { x: this.player.home.x + S.dx + 44, y: S.foot - 32 }; }
  private placeExtras(): void {
    for (const s of this.extrasSpr) { this.actors.removeChild(s); s.destroy(); }
    this.extrasSpr = [];
    if (!this.rasterScale || !this.player) return;
    const hx = this.player.home.x;
    for (const k of ["pastry", "stage"] as const) {
      if (!this.extrasOn[k]) continue;
      const e = World.EXTRAS[k], s = this.syncSprite(k, hx + e.dx, e.foot, e.w, k === "stage" ? e.foot - 60 : e.foot, "extra-" + k);
      if (s) this.extrasSpr.push(s);
    }
  }
  /** anh Khang đang pha (giây) — có khách tới mua thì pha một lúc */
  rivalBusy = 0;
  rivalKhang: StaffView | null = null;
  setRival(stage: "none" | "coming" | "open" | "friends", promo: string): void {
    if (stage === this.rivalStage && promo === this.rivalPromo) return;
    this.rivalStage = stage; this.rivalPromo = promo;
    this.placeRival();
    this.syncNav();
    this.dirty = true;
  }
  get rivalShown() { return { stage: this.rivalStage, promo: this.rivalPromo, visible: !!this.rivalFx?.g.visible, texts: this.rivalFx?.texts.map((t) => t.text) ?? [], hotspot: this.meta.hotspots.some((h) => h.id === "rival"), khang: this.rivalKhang?.shown ?? [] }; }
  /** Lối băng qua đường và chỗ đứng mua ở ki-ốt (cho khách sang bên kia). */
  get rivalWay() { return this.rivalStage === "open" || this.rivalStage === "friends" ? { top: { x: CROSSING.top.x, y: CROSSING.top.y - 30 }, bottom: CROSSING.bottom, spot: World.RIVAL.spot } : null; }
  private placeRival(): void {
    this.meta.hotspots = this.meta.hotspots.filter((h) => h.id !== "rival");
    const K = World.RIVAL;
    if (this.rivalStage !== "none") this.meta.hotspots.push({ id: "rival", name: "Phố Mới Coffee — quán đối diện", rect: [K.x - 150, K.base - 430, K.x + 170, K.base + 20], stand: [K.x - 40, 2690] });   // 0.101.103: đi xuống tận nơi
    const rs = this.rasterScale;
    if (!rs) return;
    if (!this.rivalFx) {
      const g = new Graphics(), front = new Graphics();
      g.label = "rival"; g.zIndex = K.base - 120;          // thân ki-ốt: sau lưng anh Khang
      front.label = "rival-front"; front.zIndex = K.base + 5;   // mặt quầy: trước anh Khang, sau lưng khách đứng mua
      this.actors.addChild(g, front);
      this.rivalFx = { g, front, texts: [], spr: [] };
    }
    const { g, front } = this.rivalFx;
    for (const t of this.rivalFx.texts) t.destroy();
    this.rivalFx.texts = [];
    for (const sp of this.rivalFx.spr) { this.actors.removeChild(sp); sp.destroy(); }
    this.rivalFx.spr = [];
    g.clear(); front.clear();
    g.visible = front.visible = this.rivalStage !== "none";
    if (this.rivalStage === "none") return;
    const R = (n: number) => n * rs, O = 0x4b2e2e, b = K.base;
    const label = (text: string, x: number, y: number, w: number, size: number, fill: number, z: number) => {
      const t = new Text({ text, style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: size, fill } });
      t.anchor.set(0.5); t.zIndex = z;
      t.scale.set(Math.min(1, w / Math.max(1, t.width)) * rs);
      t.position.set(R(x), R(y));
      this.actors.addChild(t);
      this.rivalFx!.texts.push(t);
    };
    g.ellipse(R(K.x), R(b + 6), R(170), R(16)).fill({ color: 0x2b1a12, alpha: 0.18 });
    // 0.101.93: ki-ốt là tranh chibi vẽ tay (đã có chữ "SẮP MỞ CỬA", "PHỐ MỚI COFFEE" trên tranh): thân ở sau anh Khang, mặt quầy trở xuống ở trước anh
    const KS = 0.856, KW = 397, KH = 437, KBASE = 405, KCOUNTER = 288;   // tỉ lệ, cỡ ảnh gốc, hàng chân thân, hàng mặt quầy trên ảnh
    const key = "rival:" + this.rivalStage, img = this.images.get(key);
    if (img) {
      const tex = this.rivalTex.get(key) ?? this.makeTexture(key, Math.ceil(KW * KS * rs), Math.ceil(KH * KS * rs), (ctx) => ctx.drawImage(img, 0, 0, KW * KS * rs, KH * KS * rs));
      this.rivalTex.set(key, tex);
      const topY = b - KBASE * KS, cutY = KCOUNTER * KS;
      const back = new Sprite(tex); back.label = "rival-art"; back.zIndex = K.base - 119;
      back.anchor.set(0.5, 0); back.position.set(R(K.x), R(topY)); back.width = R(KW * KS); back.height = R(KH * KS);
      const frTex = this.rivalTex.get(key + ":front") ?? new Texture({ source: tex.source, frame: new Rectangle(0, Math.floor(cutY * rs), tex.width, tex.height - Math.floor(cutY * rs)) });
      this.rivalTex.set(key + ":front", frTex);
      const fr = new Sprite(frTex);
      fr.label = "rival-art-front"; fr.zIndex = K.base + 5;
      fr.anchor.set(0.5, 0); fr.position.set(R(K.x), R(topY + cutY)); fr.width = R(KW * KS); fr.height = R(KH * KS - cutY);
      this.actors.addChild(back, fr);
      this.rivalFx.spr.push(back, fr);
    }
    if (this.rivalStage === "coming") return;
    // băng-rôn chương trình trên mặt quầy (trước anh Khang)
    const teal = 0x2a9d8f;
    const banner = this.rivalStage === "friends" ? "TRÀ SỮA NHÀ LÀM" : this.rivalPromo === "opening" ? "KHAI TRƯƠNG · MUA 1 TẶNG 1" : this.rivalPromo === "war" ? "ĐỒNG GIÁ 15K" : "";
    if (banner) {
      front.roundRect(R(K.x - 100), R(b - 70), R(200), R(44), R(6)).fill(this.rivalStage === "friends" ? 0xfffaf1 : 0xf2c14e).stroke({ width: R(3), color: O });
      label(banner, K.x, b - 48, 184, 24, this.rivalStage === "friends" ? teal : 0xb5473f, K.base + 6);
    }
  }

  /** Phase 48: hội chợ cuối tuần — gian hàng dưới lòng đường (phố đi bộ), dây cờ, gian trò chơi chạm được. */
  private fairOn = false;
  private fairReg = false;
  private fairFx: { g: Graphics; cart: Graphics; texts: Text[]; spr: Sprite[] } | null = null;
  static readonly FAIR_TENTS = [
    { dx: -1150, name: "ĐỒ KHÔ CÔ BA", color: 0xd9463b },
    { dx: -700, name: "TRÁI CÂY", color: 0x3d9a5b },
    { dx: 620, name: "TRÒ CHƠI", color: 0xe0a21b, game: true },
    { dx: 1080, name: "XÔI NÓNG", color: 0x3d7fb3 },
    { dx: 1500, name: "ĐỒ THỦ CÔNG", color: 0x9b59b6 },
  ];
  setFair(on: boolean, reg: boolean): void {
    if (on === this.fairOn && reg === this.fairReg) return;
    this.fairOn = on; this.fairReg = reg;
    this.placeFair();
    this.dirty = true;
  }
  get fairShown() { return { on: this.fairOn, reg: this.fairReg, tents: this.fairFx?.texts.filter((t) => t.visible).map((t) => t.text) ?? [], hotspot: this.meta.hotspots.some((h) => h.id === "fairgames") }; }
  private placeFair(): void {
    // điểm chạm "Gian trò chơi": thêm / bỏ theo hội chợ
    this.meta.hotspots = this.meta.hotspots.filter((h) => h.id !== "fairgames");
    const rs = this.rasterScale;
    if (this.fairOn) {
      const gx = this.player.home.x + 620;
      this.meta.hotspots.push({ id: "fairgames", name: "Gian trò chơi", rect: [gx - 150, 1640, gx + 150, 1935], stand: [gx, 1765], action: "fair" });
    }
    if (!rs || !this.player) return;
    if (!this.fairFx) {
      const g = new Graphics(), cart = new Graphics();
      g.label = "fair"; g.zIndex = 1925;
      cart.label = "fair-cart"; cart.zIndex = 1541 + CART_DY;   // đồ trang trí trên quầy mình: ngay trước xe, sau lưng khách
      this.actors.addChild(g, cart);
      this.fairFx = { g, cart, texts: [], spr: [] };
    }
    const { g, cart } = this.fairFx;
    for (const t of this.fairFx.texts) t.destroy();
    this.fairFx.texts = [];
    for (const sp of this.fairFx.spr) { this.actors.removeChild(sp); sp.destroy(); }
    this.fairFx.spr = [];
    g.clear(); cart.clear();
    g.visible = cart.visible = this.fairOn;
    if (!this.fairOn) return;
    const foot = 1925, home = this.player.home.x;
    const R = (n: number) => n * rs;
    const tops: [number, number][] = [];
    for (const tdef of World.FAIR_TENTS) {
      const x = home + tdef.dx, w = 300;
      // 0.101.95: gian chibi (đỏ / xanh ngọc xen kẽ); chưa nạp ảnh thì vẽ kiểu cũ
      const sp = this.syncSprite(World.FAIR_TENTS.indexOf(tdef) % 2 ? "stall_teal" : "stall_red", x, foot, 320, 1925, "fair-stall");
      const top = sp ? foot - sp.height / rs : foot - 250;
      if (sp) { this.fairFx.spr.push(sp); g.ellipse(R(x), R(foot), R(170), R(18)).fill({ color: 0x2b1a12, alpha: 0.25 }); }
      else {
      // bóng đổ, cột, mặt bàn
      g.ellipse(R(x), R(foot), R(170), R(18)).fill({ color: 0x2b1a12, alpha: 0.25 });
      for (const px of [x - 135, x + 129]) g.rect(R(px), R(top + 20), R(6), R(foot - top - 20)).fill(0x5a3b2a);
      g.roundRect(R(x - 120), R(foot - 92), R(240), R(22), R(4)).fill(0xc8a46a).stroke({ width: R(3), color: 0x4b2e2e });
      g.rect(R(x - 112), R(foot - 70), R(224), R(60)).fill({ color: 0xfff3e0, alpha: 0.9 });
      // hàng hoá / đồ chơi trên bàn
      if (tdef.game) {
        for (let i = 0; i < 5; i++) g.roundRect(R(x - 90 + i * 40), R(foot - 140), R(16), R(48), R(6)).fill([0x3d9a5b, 0xd9463b, 0x3d7fb3, 0xe0a21b, 0x9b59b6][i]).stroke({ width: R(2), color: 0x4b2e2e });
        for (let i = 0; i < 3; i++) g.ellipse(R(x - 60 + i * 60), R(foot - 40), R(22), R(8)).stroke({ width: R(5), color: [0xd9463b, 0x3d7fb3, 0xe0a21b][i] });
      } else for (let i = 0; i < 6; i++) g.circle(R(x - 95 + i * 38), R(foot - 104), R(14)).fill([0xf2b544, 0xd9463b, 0x7fb24a, 0xf0865a, 0xfff3c4, 0xb98a5e][(i + tdef.dx / 10) % 6 | 0]).stroke({ width: R(2), color: 0x4b2e2e });
      // mái sọc
      const stripes = 6;
      for (let i = 0; i < stripes; i++) {
        const x0 = x - w / 2 + (w / stripes) * i, x1 = x0 + w / stripes;
        g.poly([R(x0 + 18), R(top), R(x1 + 18 - 36 / stripes), R(top), R(x1), R(top + 60), R(x0), R(top + 60)]).fill(i % 2 ? 0xfffaf1 : tdef.color);
      }
      g.poly([R(x - w / 2 + 18), R(top), R(x + w / 2 - 18), R(top), R(x + w / 2), R(top + 60), R(x - w / 2), R(top + 60)]).stroke({ width: R(4), color: 0x4b2e2e });
      for (let i = 0; i < 10; i++) { const cx = x - w / 2 + 15 + i * 30; g.moveTo(R(cx + 15), R(top + 60)).arc(R(cx), R(top + 60), R(15), 0, Math.PI).closePath().fill(i % 2 ? 0xfffaf1 : tdef.color); }   // diềm mái (bắt đầu đường mới, không nối từ điểm trước)
      // bảng tên
      g.roundRect(R(x - 100), R(top - 46), R(200), R(40), R(8)).fill(0x2f4a3a).stroke({ width: R(3), color: 0x4b2e2e });
      }
      const t = new Text({ text: tdef.name, style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 26, fill: 0xfff3e0 } });
      t.anchor.set(0.5);
      t.zIndex = 1926;
      t.scale.set(1);
      if (sp) t.style.fill = 0x4b2e2e;   // chữ trên bảng kem của gian chibi
      t.scale.set(Math.min(1, (sp ? 150 : 180) / Math.max(1, t.width)) * rs);
      t.position.set(R(x), sp ? R(top + (sp.height / rs) * 0.1) : R(top - 26));
      this.actors.addChild(t);
      this.fairFx.texts.push(t);
      tops.push([x, sp ? top + 10 : top - 50]);
    }
    // dây cờ đuôi nheo nối các gian
    tops.sort((a, b) => a[0] - b[0]);
    const flag = [0xd9463b, 0xf2b544, 0x3d9a5b, 0x3d7fb3, 0xfff3e0];
    for (let i = 0; i + 1 < tops.length; i++) {
      const [ax, ay] = tops[i], [bx, by] = tops[i + 1];
      if (bx - ax > 700) continue;   // khoảng có quầy mình ở giữa thì treo dây trên quầy riêng
      const n = Math.max(4, Math.round((bx - ax) / 60));
      const pt = (k: number): [number, number] => { const u = k / n; return [ax + (bx - ax) * u, ay + (by - ay) * u + Math.sin(u * Math.PI) * 50]; };
      for (let k = 0; k < n; k++) { const [x0, y0] = pt(k), [x1, y1] = pt(k + 1); g.moveTo(R(x0), R(y0)).lineTo(R(x1), R(y1)).stroke({ width: R(2), color: 0x4b2e2e }); g.poly([R(x0 + 6), R(y0 + 2), R(x1 - 6), R(y1 + 2), R((x0 + x1) / 2), R((y0 + y1) / 2 + 30)]).fill(flag[k % flag.length]); }
    }
    // quầy mình có gian riêng: dây cờ trước mái che và tấm bảng "GIAN HỘI CHỢ"
    if (this.fairReg) {
      const ax = home - 230, bx = home + 160, y = 1150 + CART_DY, n = 7;
      for (let k = 0; k < n; k++) {
        const x0 = ax + ((bx - ax) * k) / n, x1 = ax + ((bx - ax) * (k + 1)) / n, y0 = y + Math.sin((k / n) * Math.PI) * 26, y1 = y + Math.sin(((k + 1) / n) * Math.PI) * 26;
        cart.moveTo(R(x0), R(y0)).lineTo(R(x1), R(y1)).stroke({ width: R(2), color: 0x4b2e2e });
        cart.poly([R(x0 + 5), R(y0 + 2), R(x1 - 5), R(y1 + 2), R((x0 + x1) / 2), R((y0 + y1) / 2 + 28)]).fill(flag[k % flag.length]);
      }
      // biển "GIAN HỘI CHỢ" cắm cạnh xe
      cart.rect(R(home - 314), R(1478 + CART_DY), R(6), R(57)).fill(0x5a3b2a);
      cart.roundRect(R(home - 381), R(1436 + CART_DY), R(140), R(44), R(8)).fill(0xd9463b).stroke({ width: R(3), color: 0x4b2e2e });
      const t = new Text({ text: "GIAN HỘI CHỢ", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 24, fill: 0xfff3e0 } });
      t.anchor.set(0.5); t.zIndex = 1542 + CART_DY;
      t.scale.set(Math.min(1, 124 / Math.max(1, t.width)) * rs);
      t.position.set(R(home - 311), R(1458 + CART_DY));
      this.actors.addChild(t);
      this.fairFx.texts.push(t);
    }
  }

  /** Phase 46: tấm giấy "Món của quán" treo trên đầu bảng phấn (tên + giá các món riêng đang bán). */
  private specials: { name: string; price: number }[] = [];
  private specialBoard: { g: Graphics; t: Text } | null = null;
  setSpecials(list: { name: string; price: number }[]): void {
    const key = JSON.stringify(list);
    if (key === JSON.stringify(this.specials)) return;
    this.specials = list.map((x) => ({ ...x }));
    this.placeSpecialBoard();
    this.dirty = true;
  }
  get specialBoardShown() { return { visible: !!this.specialBoard?.g.visible, text: this.specialBoard?.t.text ?? "" }; }
  /** Phase 60: thực đơn theo buổi viết thêm trên tấm giấy (tên buổi + món của buổi). */
  private slotMenu: { title: string; items: { name: string; price: number }[] } | null = null;
  setSlotMenu(m: { title: string; items: { name: string; price: number }[] } | null): void {
    const v = m && m.items.length ? m : null;
    if (JSON.stringify(v) === JSON.stringify(this.slotMenu)) return;
    this.slotMenu = v ? { title: v.title, items: v.items.map((x) => ({ ...x })) } : null;
    this.placeSpecialBoard();
    this.dirty = true;
  }
  private placeSpecialBoard(): void {
    const rs = this.rasterScale;
    if (!rs || !this.player) return;
    if (!this.specialBoard) {
      const g = new Graphics(), t = new Text({ text: "", style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontWeight: "700", fontSize: 30, fill: 0x4b2e2e, align: "center", lineHeight: 36 } });
      g.label = "special-board"; t.anchor.set(0.5);
      g.zIndex = t.zIndex = 1701;   // ngay trước bảng phấn (chân 1700)
      this.actors.addChild(g, t);
      this.specialBoard = { g, t };
    }
    const { g, t } = this.specialBoard, sm = this.slotMenu, on = this.specials.length > 0 || !!sm;
    g.visible = t.visible = on;
    if (!on) return;
    const k = (n: number) => (n >= 1000 ? Math.round(n / 1000) + "K" : String(n));
    const lines = this.specials.length ? ["★ MÓN CỦA QUÁN ★", ...this.specials.map((x) => `${x.name.toUpperCase()}  ${k(x.price)}`)] : [];
    if (sm) lines.push(`— ${sm.title.toUpperCase()} —`, ...sm.items.map((x) => `${x.name.toUpperCase()}  ${k(x.price)}`));   // Phase 60
    t.text = lines.join("\n");
    t.scale.set(1);
    const w = 270, h = 40 + 38 * (lines.length - 1);
    const cx = 2108 + this.stallOff, top = 1427 - h;   // 0.101.15: dời sang phải mái xe (x ≥ 1975) và nâng lên, hết che xe và biển tên quán
    g.clear();
    g.moveTo((cx - 70) * rs, (top + 6) * rs).lineTo((cx - 40) * rs, 1435 * rs).moveTo((cx + 70) * rs, (top + 6) * rs).lineTo((cx + 40) * rs, 1435 * rs).stroke({ width: 3 * rs, color: 0x4b2e2e });   // dây treo
    g.roundRect((cx - w / 2 + 6) * rs, (top + 6) * rs, w * rs, h * rs, 8 * rs).fill({ color: 0x2b1a12, alpha: 0.25 });
    g.roundRect((cx - w / 2) * rs, top * rs, w * rs, h * rs, 8 * rs).fill(0xfff3c4).stroke({ width: 4 * rs, color: 0x4b2e2e });
    g.circle((cx - 70) * rs, (top + 10) * rs, 6 * rs).circle((cx + 70) * rs, (top + 10) * rs, 6 * rs).fill(0xd9463b);
    const s = Math.min(1, (w - 20) / Math.max(1, t.width), (h - 10) / Math.max(1, t.height));
    t.scale.set(s * rs);
    t.position.set(cx * rs, (top + h / 2) * rs);
  }
  /** Chủ quầy nam ("player") hay nữ ("player_f"). */
  setPlayerLook(id: string): void { this.life.setPlayerLook(id); this.dirty = true; }

  /** Kích thước khung vẽ thật (điểm ảnh). */
  get canvasSize() { return { w: this.app.canvas.width, h: this.app.canvas.height }; }
  /** Đo khung hình (Phase 27). */
  readonly perf = new Perf();
  private exhaustT = 0;
  private sprayT = 0;
  private textures: Texture[] = [];
  private rasterScale = 0;
  private rasterFail = 0;
  private drawFail = 0;
  private resizeTimer = 0;
  private scale = 1;
  private stageY = 0;
  private host!: HTMLElement;
  stats: WorldStats | null = null;

  // camera (đơn vị thiết kế; x = mép trái khung nhìn)
  private camX = NaN;
  private viewW = 1080;
  private vel = 0;
  private target: number | null = null;
  private drag: { id: number; startX: number; startY: number; lastX: number; lastY?: number; lastT: number; t0: number; moved: boolean } | null = null;
  private ring: { x: number; y: number; t: number } | null = null;
  private hotspotHandlers: ((h: Hotspot) => void)[] = [];
  /** Chỉ cho kéo camera/chạm điểm tương tác khi đang trong game. */
  interactive = false;

  /** Tạo canvas PixiJS (chưa tải art). */
  async init(host: HTMLElement, quality: "low" | "med" | "high" = "med"): Promise<void> {
    this.host = host;
    this.quality = this.vfx.quality = quality;
    await this.app.init({
      resizeTo: host,
      backgroundColor: 0xcfe8f3,
      antialias: (window.devicePixelRatio || 1) < 2,   // 0.101.64: màn nét (≥2x) không cần khử răng cưa: đỡ nóng máy
      autoDensity: true,
      resolution: World.resolutionFor(quality),   // 0.102.1: đúng mức đang chọn ngay từ đầu, khỏi dựng phố hai lần
      preference: "webgl",
      autoStart: false,
    });
    Ticker.system.autoStart = false; Ticker.system.stop();   // 0.102.1: đồng hồ riêng của PixiJS chạy 60 lần mỗi giây không để làm gì
    this.app.ticker.stop(); // tự vẽ khi có thay đổi (tiết kiệm pin) — xem loop()
    host.appendChild(this.app.canvas);
    this.app.stage.addChild(this.stage);
    // 0.107.3: iPhone thu hồi bộ nhớ vẽ (xoay máy nhiều lần, chuyển app) rồi trả lại: dựng lại phố, không để nền trống
    this.app.canvas.addEventListener("webglcontextrestored", () => { if (this.meta) this.scheduleRebuild(60); });
  }

  /** Việc tải cho màn Loading: layers.json rồi từng lớp + đạo cụ SVG (mỗi file = 1 bước tiến độ). */
  async loadTasks(): Promise<LoadTask[]> {
    this.meta = await (await fetch(BASE + "layers.json")).json();
    this.charMeta = await (await fetch(CHARS + "characters.json")).json();
    this.decorMeta = await (await fetch(DECOR_BASE + "decor.json")).json();
    this.vehMeta = await (await fetch(VEH_BASE + "vehicles.json")).json();
    this.walkMeta = await (await fetch(WALK_BASE + "walk.json")).json();
    this.baseHotspots = this.meta.hotspots.map((h) => ({ ...h, rect: [...h.rect] as Hotspot["rect"], stand: [...h.stand] as Hotspot["stand"] }));
    for (const l of this.meta.lights) l.bx = l.x;
    // lớp chia khúc: lúc đầu chỉ tải phố Hiên Nhà + khu hành chính (luôn mở); các khu khác tải khi mở tới
    const layerFiles = this.meta.layers.flatMap((l) => l.chunks ? l.chunks.slice(0, 2).map((c) => [l.name + "#" + c.file, BASE + c.file + ".svg"]) : [[l.name, BASE + l.name + ".svg"]]);
    const sprFiles = [...new Set(this.meta.layers.flatMap((l) => [...(l.sprites ?? []).map((sp) => sp.file), ...(l.near ? [l.near] : []), ...(l.nearTop ? [l.nearTop] : [])]).concat((this.meta.near ?? []).map((q) => q.file)))].map((f) => ["spr:" + f, STREET2D + f]);
    const files = [...layerFiles, ...sprFiles, ...CART_STYLES.map((k) => ["prop:" + k, BASE + "props/" + k + ".png"]), ...this.meta.props.map((p) => ["prop:" + p.id, BASE + (p.file ?? "props/" + p.id + ".svg")]),
      ...RECIPES.map((r) => ["item:" + r.id, itemSrc(r.icon)]),
      ["item:" + PASTRY.id, itemSrc(PASTRY.icon)],
      ...SPECIAL_ICONS.map((ic) => ["item:" + ic, itemSrc(ic)]),   // Phase 46: món của riêng quán
      ...Object.keys(this.decorMeta).map((id) => ["decor:" + id, DECOR_BASE + id + ".png"]),
      ...Object.keys(this.vehMeta).map((id) => ["veh:" + id, VEH_BASE + (this.vehMeta[id].file ?? id + ".svg")]),
      ...Object.entries(this.vehMeta).flatMap(([id, m]) => (m.wheels ?? []).flatMap((w, i) => [["veh:" + id + ":w" + i, VEH_BASE + w.file], ...(w.over ? [["veh:" + id + ":o" + i, VEH_BASE + w.over]] : [])])),   // 0.101: bánh xe tròn để quay
      ["walk:umbrella", WALK_BASE + "umbrella.png"],   // 0.115.0: dù cầm tay
      ...Object.entries(this.walkMeta).flatMap(([id, m]) => [["walk:" + id, WALK_BASE + m.file], ...(m.poses ? [["walkp:" + id, WALK_BASE + m.poses.file]] : [])]),   // 0.102: bảng dáng (nói, vẫy, ngồi, bưng ly, sửa xe)
      ["ui:bub0", HUD_BASE + "bub_cream.png"], ["ui:bub1", HUD_BASE + "bub_yellow.png"],
      ...["coming", "open", "friends"].map((k) => ["rival:" + k, SYNC_BASE + "kiosk_" + k + ".png"]),
      ...SYNC_STREET.map((k) => ["sync:" + k, SYNC_BASE + k + ".png"]),   // 0.101.95: đồ trên phố vẽ chibi
    ];   // 0.102.1: không nạp hình khớp vector cũ của nhân vật nữa (ai cũng có bảng đi bộ chibi)
    return files.map(([key, url]) => ({
      name: "world/" + key,
      run: async () => { this.images.set(key, await loadImage(url)); },
    }));
  }

  /** Dựng khu phố (raster các lớp) — gọi sau khi tải xong. */
  build(): void {
    for (const l of this.meta.layers) {
      const c = new Container();
      c.label = l.name;
      this.layerBoxes.set(l.name, c);
      this.stage.addChild(c);
      if (l.name === ACTORS_AFTER) {
        this.actors.label = "actors";
        this.actors.sortableChildren = true;
        this.stage.addChild(this.actors);
        this.stage.addChild(this.fx);
        this.stage.addChild(this.vfx.glowLayer, this.vfx.layer);
      }
    }
    // Phase 5: ánh sáng, đèn, mưa
    this.atmo = new Atmosphere(this.layerBoxes, this.actors, this.meta.width, this.meta.height, this.meta.lights);
    this.stage.addChildAt(this.atmo.lights, this.stage.getChildIndex(this.fx));
    this.app.stage.addChild(this.seasonFx, this.petalFx);
    this.app.stage.addChild(this.atmo.rainFx);
    this.actors.addChild(this.decorSel);
    this.life = new StreetLife(this.charMeta.chars, this.charMeta.rig, this.actors, this.meta.width);
    // Phase 4: vỉa hè đi được + vật cản quanh chân đạo cụ, gốc cây, người đang đứng
    const [wx0, wy0, wx1, wy1] = this.meta.walk;
    this.nav = new NavGrid({ x0: wx0, y0: wy0, x1: wx1, y1: wy1 }, this.navBoxes(true));
    this.life.nav = this.nav;
    this.traffic = new Traffic(this.actors, this.meta.width);
    this.patrol = new Patrol(this.charMeta.chars, this.charMeta.rig, this.actors, this.meta.width);
    this.patrol.nav = this.nav;
    this.staffView = new StaffView(this.charMeta.chars, this.charMeta.rig, this.actors);
    this.pickupView = new StaffView(this.charMeta.chars, this.charMeta.rig, this.actors, [{ dx: 330, dy: 60, dir: -1 }]);
    this.cart2View = new StaffView(this.charMeta.chars, this.charMeta.rig, this.actors, [{ dx: 0, dy: 0, dir: 1 }, { dx: 92, dy: 6, dir: -1 }]);
    this.rivalKhang = new StaffView(this.charMeta.chars, this.charMeta.rig, this.actors, [{ dx: 0, dy: 0, dir: 1 }, { dx: 92, dy: 6, dir: -1 }]);   // Phase 56: anh Khang đứng quầy bên kia
    this.singerView = new StaffView(this.charMeta.chars, this.charMeta.rig, this.actors, [{ dx: 0, dy: 0, dir: -1 }], 0.94, 0);
    this.waiter = new Waiter(this.charMeta.chars.find((c) => c.id === "tam")!, this.charMeta.rig, this.actors, this.nav);
    this.waiter.canStep = (c, x, y) => this.life.canStep(c, x, y);
    this.law = new StreetLaw(this.charMeta.chars, this.charMeta.rig, this.actors, this.meta.width);
    this.law.inView = (x) => x > this.camX - 160 && x < this.camX + this.viewW + 160;
    this.law.nav = this.nav;
    this.signals = new Signals(this.actors);
    this.traffic.signals = this.signals;
    this.crossing = new Crossing(this.actors);
    this.crossers = new Crossers(this.charMeta.chars, this.charMeta.rig, this.actors);
    this.applyStops();
    // người đi dọc vỉa hè chờ ở miệng đường nhánh khi xe trong đó đang được đi
    this.life.gate = (x, dir) => this.signals.enabled && this.signals.side !== "red" && (dir === 1 ? x > JUNCTION.x0 - 70 && x < JUNCTION.x0 - 14 : x < JUNCTION.x1 + 70 && x > JUNCTION.x1 + 14);
    this.signals.onRed = () => { this.traffic.pickRunner(); };
    const me = this.life.agent("player")!;
    this.walkNav = new NavGrid({ x0: wx0, y0: wy0, x1: wx1, y1: ROAD.nearY1 }, []);
    this.syncNav();
    this.player = new PlayerController(me.c, this.walkNav, { x: me.c.wx, y: me.c.wy });
    this.homeBase = me.c.wx;
    this.player.wait = (x, y) => this.carNear(x, y);
    me.hold = () => !this.player.idleAtHome;
    this.customers = new Customers(this.charMeta.chars, this.charMeta.rig, this.actors, this.nav, this.meta.width);
    this.customers.rivalWay = () => this.rivalWay;   // Phase 56
    this.customers.canCross = () => !this.crossing.enabled || this.crossing.walk;
    this.customers.onRivalBuy = () => { this.rivalBusy = 3; };
    // 0.35: bộ óc của cư dân — người có tên đi dạo trên phố tự ghé quầy, đi mua đồ, dừng lại trò chuyện
    this.minds = new Minds(this.actors);
    { const a = this.images.get("ui:bub0"), b = this.images.get("ui:bub1"); if (a && b) this.minds.setArt([Texture.from(a), Texture.from(b)]); }
    this.minds.worldWidth = this.meta.width;
    this.life.minds = this.minds;
    this.minds.steer = (c, lane, dt) => this.life.steer(c, lane, dt);
    this.minds.stepX = (c, dx) => this.life.stepX(c, dx);
    this.minds.moveTo = (c, x, y) => this.life.moveTo(c, x, y);                       // 0.37.1: tự đi thì cũng lách, không đi xuyên
    this.minds.blocked = (x, y) => x > this.nav.area.x0 && x < this.nav.area.x1 && this.nav.blocked(x, y);
    for (const id of ["hoang", "lan", "nam", "minh"]) { const a = this.life.agent(id); if (a) this.minds.add(id, a.c, true); }
    // người đứng làm việc tại chỗ: có nhu cầu, có suy nghĩ, nhớ quán, nhưng không tự bỏ chỗ đi
    for (const id of ["chutu", "coba", "mai", "cosau", "chunam", "ongbay", "bena", "anhphong", "xeom"]) { const a = this.life.agent(id); if (a) this.minds.add(id, a.c, true, undefined, () => a.what ?? ""); }
    this.minds.grocery = () => { const a = this.life.agent("coba"); return a && !a.away ? a.c.wx : null; };
    this.minds.order = (m) => !!this.customers.spawn("casual", this.minds.recipeFor(m.id), false, { look: m.id, x: m.c.wx, y: m.c.wy, who: m.id });
    this.customers.onMood = (cu) => { if (cu.who) this.minds.served(cu.who, cu.mood); };
    this.life.obstacles = () => [...this.customers.list.filter((c) => c.state !== "leaving").map((c) => ({ x: c.c.wx, y: c.c.wy })), ...this.minds.list.filter((m) => m.plan?.kind === "chat" || m.plan?.kind === "errand").map((m) => ({ x: m.c.wx, y: m.c.wy }))];
    this.life.others = () => [...this.customers.list.filter((c) => c.c.visible).map((c) => c.c), ...(this.waiter.shown ? [this.waiter.c] : [])];
    this.customers.personAt = (self, x, y) => this.life.bodies().some((b) => b.c !== self && Math.abs(b.x - x) < 22 && Math.abs(b.y - y) < 14 && !this.customers.list.some((o) => o.c === b.c && o.state === "waiting"));
    this.customers.canStep = (self, x, y) => this.life.canStep(self, x, y);
    this.customers.occupied = (x, y) => this.life.bodies().some((b) => Math.abs(b.x - x) < 44 && Math.abs(b.y - y) < 18);
    this.customers.onRelease = (cu) => { if (cu.who) this.minds.release(cu.who, cu.c.wx, cu.c.wy, cu.c.dir); };
    this.limit = this.meta.width;
    this.setLimit(3240);   // Boot nới ra theo các khu đã mở
    if (!this.rasterScale) this.layout(true);
    window.addEventListener("resize", () => this.scheduleLayout());
    window.visualViewport?.addEventListener("resize", () => this.scheduleLayout());
    this.bindInput();
    for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => { this.lastTouch = performance.now(); }, { capture: true, passive: true });
    let last = performance.now();
    const loop = (now: number) => {
      // Phase 23: giới hạn 30 khung hình/giây thì bỏ qua khung đến quá sớm
      const rest = this.resting(now), cap = rest || this.covered || this.idle(now) ? Math.min(REST_FPS, this.fps) : this.fps;
      const again = () => {
        // phố đang nghỉ: hẹn giờ thay vì gọi mỗi khung hình, để máy được ngủ giữa hai nhịp
        if (cap === REST_FPS && (rest || this.covered)) window.setTimeout(() => requestAnimationFrame(loop), 1000 / REST_FPS - 14); else requestAnimationFrame(loop);
      };
      if (cap < 60 && now - last < 1000 / cap - 4) { requestAnimationFrame(loop); return; }
      const t0 = performance.now();
      const dt = now - last;
      const moved = this.tick(dt / 1000);
      last = now;
      const t1 = performance.now();
      // 0.102.1: bảng đang mở che phố thì phố đứng hình (chỉ vẽ khi có gì đổi thật); trong quán thì không vẽ
      if ((this.dirty || (moved && !rest)) && !this.covered) {
        this.dirty = false;
        try {
          this.cullView();   // Phase 61: không vẽ những thứ nằm ngoài khung nhìn
          this.app.renderer.render(this.app.stage);
          this.drawn++; this.drawFail = 0;
        } catch (e) {   // 0.107.3: một khung hình lỗi không được làm đứng cả phố: dựng lại rồi vẽ tiếp
          const n = this.dropDead();   // 0.112.0: hình nào giữ ảnh đã huỷ thì bỏ riêng hình đó, phố vẫn hiện
          if (n) this.dirty = true;
          if (this.drawFail++ < 3) { console.warn("vẽ phố lỗi, dựng lại", n, e); this.scheduleRebuild(300); }
        }
      }
      if (!document.hidden && cap === this.fps) this.perf.frame(dt, t1 - t0, performance.now() - t1);   // lúc chủ động chạy chậm thì không tính là máy giật
      if (now - this.houseAt > 1000) { this.houseAt = now; Ticker.system.update(now); }   // PixiJS dọn texture lâu không dùng: mỗi giây một lần là đủ
      again();
    };
    requestAnimationFrame(loop);
  }

  /** Gỡ ảnh đã huỷ khỏi mọi hình trên phố (thay bằng ảnh rỗng); trả về số hình đã gỡ. */
  private dropDead(): number {
    let n = 0;
    const go = (c: Container): void => {
      if (c instanceof Sprite) { const t = c.texture; if (t.destroyed || !t.source || t.source.destroyed) { c.texture = Texture.EMPTY; n++; } }
      for (const ch of c.children) go(ch as Container);
    };
    go(this.app.stage);
    // Lỗi giữa chừng để lại danh sách hình dở dang trong bộ gom lệnh vẽ của PixiJS 8: không dọn thì khung nào sau đó cũng lỗi y vậy, phố trống mãi
    const sets = (this.app.renderer.renderPipes.batch as unknown as { _batchersByInstructionSet: Record<string, Record<string, { _elements: unknown[] }>> })._batchersByInstructionSet;
    for (const set of Object.values(sets ?? {})) for (const b of Object.values(set)) if (b._elements) b._elements.length = 0;
    return n;
  }

  // ------------------------------------------------------------------ đỡ nóng máy, đỡ hao pin (0.102.1)

  /** Số lần đã vẽ phố (cho test và đo). */
  drawn = 0;
  /** Lần chạm / bấm phím gần nhất. */
  private lastTouch = performance.now();
  private houseAt = 0;
  private restAt = -1e9;
  private restMem = false;
  /** Có bảng đang mở che phố (dò mỗi 0,1 giây). Đang sắp đồ trang trí hay trò chuyện thì phố vẫn chạy. */
  private openBoards = document.getElementsByClassName("overlay open");
  private resting(now: number): boolean {
    if (now - this.restAt > 100) { this.restAt = now; this.restMem = this.openBoards.length > 0; }
    return this.restMem && !this.editMode;
  }
  /** Không ai chạm máy 40 giây: phố chạy chậm lại một chút, chạm vào là trở lại ngay. */
  private idle(now: number): boolean { return this.idleSlow && now - this.lastTouch > IDLE_MS; }
  idleSlow = true;
  /** Nhịp hiện tại — cho test. */
  get power() { const now = performance.now(); return { resting: this.resting(now), idle: this.idle(now), covered: this.covered }; }

  /** Đang ở bố cục ngang. */
  landscape = false;
  private frontDrop = 0;
  /** 0.101.103: khung nhìn trượt xuống khi người chơi sang vỉa hè bên này (đơn vị phố). */
  private camY = 0;
  private stageY0 = 0;
  private followY(dt: number): boolean {
    const h = this.app.renderer.screen.height, bar = this.landscape ? 112 : 150, wy = this.player.c.wy;
    const want = wy > ROAD.y0 - 40 ? Math.max(0, Math.min(1100, wy + 60 - (h - bar - this.stageY0) / this.scale)) : 0;
    if (Math.abs(want - this.camY) < 0.5) { if (this.camY === want) return false; this.camY = want; } else this.camY += (want - this.camY) * Math.min(1, dt * 4);
    this.stageY = this.stageY0 - this.camY * this.scale;
    this.stage.position.y = this.stageY;
    return true;
  }
  private nearSide = new Graphics();
  /** Cần vẽ lại ở khung hình tới. */
  private dirty = true;

  // ------------------------------------------------------------------ camera

  get camera() {
    return { x: this.camX, min: 0, max: this.camMax, viewWidth: this.viewW, center: this.camX + this.viewW / 2, worldWidth: this.limit, fullWidth: this.meta.width };
  }

  /** Mép phải của phần phố đã mở (Phase 19) — camera, người chơi, người qua đường, xe cộ đều dừng ở đây. */
  private limit = 0;
  get limitX(): number { return this.limit; }
  /** Người chơi đi tới sát mép khu chưa mở. */
  onEdge: () => void = () => {};
  private edgeCool = 0;

  setLimit(x: number): void {
    x = Math.min(this.meta.width, Math.max(1080, x));
    if (x === this.limit) return;
    this.limit = x;
    this.nav.maxX = x - 40;
    if (this.walkNav) this.walkNav.maxX = x - 40;
    this.life.worldWidth = x;
    this.life.crowdScale = x / 3240;
    this.traffic.worldWidth = x;
    this.patrol.worldWidth = x;
    this.law.worldWidth = x;
    this.customers.worldW = x;
    this.layout(true);
    this.dirty = true;
    void this.loadChunks();
  }

  /** Tải các khúc phố của khu vừa mở rồi vẽ lại; trả về khi hình đã sẵn sàng. */
  loadChunks(): Promise<void> {
    const need: [string, string][] = [];
    for (const l of this.meta.layers) for (const c of l.chunks ?? []) {
      const key = l.name + "#" + c.file;
      if (c.zone[0] < this.limit && !this.images.has(key) && !this.chunkLoads.has(key)) need.push([key, BASE + c.file + ".svg"]);
    }
    for (const [key, url] of need) {
      this.chunkLoads.set(key, loadImage(url).then((img) => { this.images.set(key, img); this.chunksFresh = true; })
        .catch((e) => { console.warn("[World] Không tải được " + key, e); })
        .then(() => { this.chunkLoads.delete(key); }));
    }
    // 0.102.1: chờ đủ các khúc rồi mới dựng lại phố MỘT lần (trước đây mỗi khúc tải xong là dựng lại cả phố)
    return Promise.all(this.chunkLoads.values()).then(() => {
      if (this.chunkLoads.size || !this.chunksFresh) return;
      this.chunksFresh = false;
      this.rasterScale = 0;
      this.layout(true);
      this.dirty = true;
    });
  }
  private chunksFresh = false;
  private chunkLoads = new Map<string, Promise<void>>();
  /** Các khúc phố đã có hình (cho test). */
  get chunksLoaded(): string[] { return [...this.images.keys()].filter((k) => k.includes("#")).map((k) => k.split("#")[1]).sort(); }
  /** Bề rộng phần phố đã có hình (cho giới hạn điểm ảnh). */
  private get loadedWidth(): number {
    let w = 0;
    for (const l of this.meta.layers) for (const c of l.chunks ?? []) if (this.images.has(l.name + "#" + c.file)) w = Math.max(w, c.zone[1]);
    return w || this.meta.width;
  }

  /** Ảnh thu nhỏ của cảnh quanh quầy (data URL JPEG, 3:4) cho ô lưu — Phase 22. null nếu máy không chụp được. */
  thumbnail(w = 150, h = 200): string | null {
    try {
      const r = this.app.renderer, src = this.app.canvas as HTMLCanvasElement;
      this.cullView();
      r.render(this.app.stage);                                   // vẽ rồi chụp ngay trong cùng một lượt (WebGL không giữ khung hình cũ)
      const k = src.width / r.screen.width;
      const p = this.toScreen(this.player.home.x, this.player.home.y);
      const sh = Math.min(r.screen.height, Math.max(r.screen.height * 0.5, r.screen.width * (h / w) * 0.9)), sw = Math.min(r.screen.width, (sh * w) / h);
      const sx = Math.min(r.screen.width - sw, Math.max(0, p.x - sw / 2)), sy = Math.min(r.screen.height - sh, Math.max(0, p.y - sh * 0.62));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#cfe8f3";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(src, sx * k, sy * k, sw * k, sh * k, 0, 0, w, h);
      const url = c.toDataURL("image/jpeg", 0.72);
      return url.length > 200 && url.length < 60_000 ? url : null;
    } catch {
      return null;
    }
  }

  // ------------------------------------------------------------------ đồ hoạ & trợ năng (Phase 23)

  /** Số khung hình mỗi giây tối đa (30 hoặc 60). */
  fps = 60;
  /** Giảm chuyển động: camera nhảy thẳng tới nơi, không có cánh hoa bay. */
  reduceMotion = false;
  private quality: "low" | "med" | "high" = "high";
  get graphics() { return { quality: this.quality, resolution: this.app.renderer.resolution, fps: this.fps, reduceMotion: this.reduceMotion, petals: this.petals.length }; }

  /** 0.105.2: iPhone 12 trở lên (màn 3x, cạnh ngắn từ 390; 414 là XS Max / 11 Pro Max nên trừ ra): đủ bộ nhớ và sức vẽ để phố nét hơn. */
  static sharpPhone(): boolean {
    const side = Math.min(window.screen?.width || innerWidth, window.screen?.height || innerHeight);
    return /iPhone/.test(navigator.userAgent) && (window.devicePixelRatio || 1) >= 3 && side >= 390 && side !== 414;
  }
  /** Chất lượng hình: thấp = tối đa 1,5 điểm ảnh thật mỗi điểm màn hình, vừa = 2 (iPhone 12 trở lên 2,5), cao = 3 (máy có bao nhiêu dùng bấy nhiêu). */
  static resolutionFor(q: "low" | "med" | "high"): number { return Math.min(window.devicePixelRatio || 1, q === "low" ? 1.5 : q === "high" ? 3 : World.sharpPhone() ? 2.5 : 2); }
  setQuality(q: "low" | "med" | "high"): void {
    const want = World.resolutionFor(q);
    const r = this.app.renderer;
    const changed = Math.abs(r.resolution - want) > 0.01;
    this.quality = q;
    this.vfx.quality = q;
    if (changed) { r.resolution = want; this.rasterScale = 0; this.layout(true); }
    this.refillPetals();
    this.dirty = true;
  }
  /** Phase 61: chế độ nhẹ — bớt người, bớt xe, không có cánh hoa bay, hiệu ứng ít hơn. */
  lite = false;
  setLite(on: boolean): void {
    this.lite = on;
    this.life.thin = on ? 0.5 : 1;
    this.traffic.thin = on ? 0.5 : 1;
    this.vfx.quality = on ? "low" : this.quality;
    this.refillPetals();
    this.dirty = true;
  }
  /** Phase 61: bật / tắt việc bỏ qua những thứ ngoài khung nhìn khi vẽ (để đo so sánh). */
  culling = true;
  /** Số hình đang vẽ / tổng số (lần vẽ gần nhất). */
  readonly cullStats = { drawn: 0, total: 0 };
  /** Phase 61: những thứ nằm ngoài khung nhìn (người, xe, đồ vật, ô nền phố) thì không vẽ. Đồ vẽ theo toạ độ tuyệt đối (x = 0) luôn vẽ. */
  cullView(): void {
    const rs = this.rasterScale;
    let drawn = 0, total = 0;
    if (!rs) return;
    const W = this.viewW * rs, M = 700 * rs;
    const sweep = (box: Container, wide: (c: Container) => number) => {
      const k = box.scale.x || 1, lx0 = (-box.x - M) / k, lx1 = (-box.x + W + M) / k;
      for (const c of box.children) {
        total++;
        if (!this.culling || c.x === 0) { c.renderable = true; drawn++; continue; }
        const on = c.x + wide(c) >= lx0 && c.x <= lx1;
        c.renderable = on;
        if (on) drawn++;
      }
    };
    sweep(this.actors, () => 0);
    for (const box of this.layerBoxes.values()) sweep(box, (c) => (c instanceof Sprite ? c.width : 0));
    this.cullStats.drawn = drawn;
    this.cullStats.total = total;
  }
  setReduceMotion(on: boolean): void {
    this.reduceMotion = on;
    this.vfx.reduce = on;
    this.refillPetals();
    this.dirty = true;
  }
  private refillPetals(): void {
    const n = this.seasonLook.petals === null || this.reduceMotion || this.lite ? 0 : this.quality === "low" ? 10 : this.quality === "med" ? 18 : 26;
    this.petals = [];
    for (let i = 0; i < n; i++) this.petals.push(this.newPetal(Math.random()));
    this.drawPetals();
  }

  // ------------------------------------------------------------------ mùa & sự kiện (Phase 20)

  private seasonLook: SeasonLook = { tint: 0xffffff, alpha: 0, petals: null, deco: null };
  private seasonFx = new Graphics();
  private petalFx = new Graphics();
  private decoSpr: Sprite[] = [];
  private petals: { x: number; y: number; vx: number; vy: number; r: number; a: number; w: number }[] = [];
  get season(): SeasonLook { return { ...this.seasonLook }; }

  /** Đổi vẻ ngoài theo mùa / sự kiện: lớp màu phủ, cánh hoa bay, dây cờ hay đèn lồng treo dọc phố. */
  setSeason(look: SeasonLook): void {
    const s = this.seasonLook;
    if (s.tint === look.tint && s.alpha === look.alpha && s.petals === look.petals && s.deco === look.deco) return;
    this.seasonLook = { ...look };
    this.refillPetals();
    this.drawSeason();
    if (this.rasterScale) { this.drawDeco(); this.refreshNav(); }
    this.dirty = true;
  }

  private newPetal(y: number): { x: number; y: number; vx: number; vy: number; r: number; a: number; w: number } {
    return { x: Math.random() * 1.1 - 0.05, y, vx: 0.01 + Math.random() * 0.03, vy: 0.035 + Math.random() * 0.05, r: 3 + Math.random() * 3, a: Math.random() * 6.28, w: 0.8 + Math.random() * 1.6 };
  }

  private drawSeason(): void {
    const r = this.app.renderer.screen;
    this.seasonFx.clear();
    if (this.seasonLook.alpha > 0) this.seasonFx.rect(0, 0, r.width, r.height).fill({ color: this.seasonLook.tint, alpha: this.seasonLook.alpha });
  }

  private drawPetals(): void {
    const g = this.petalFx.clear(), col = this.seasonLook.petals;
    if (col === null) return;
    const r = this.app.renderer.screen, k = Math.max(0.6, r.height / 844);
    if (this.seasonLook.deco === "xmas") {               // bông tuyết: chấm tròn mềm, mờ dần ra mép (không phải mảng trắng dẹt)
      for (const p of this.petals) for (const [m, a] of [[1, 0.16], [0.72, 0.28], [0.44, 0.75]]) g.circle(p.x * r.width, p.y * r.height, p.r * k * 0.62 * m).fill({ color: col, alpha: a });
      return;
    }
    // 0.115.0: chiếc lá / cánh hoa hai đầu nhọn, xoay và lật khi rơi, có gân (trước đây là chấm tròn dẹt)
    const dark = ((((col >> 16) & 255) * 0.62) << 16) | ((((col >> 8) & 255) * 0.55) << 8) | ((col & 255) * 0.5);
    for (const p of this.petals) {
      const x = p.x * r.width, y = p.y * r.height, th = p.a * 0.55 + p.w, L = p.r * k * 1.25, wd = p.r * k * (0.35 + 0.75 * Math.abs(Math.cos(p.a)));
      const cx = Math.cos(th), sx = Math.sin(th), ax = x - cx * L, ay = y - sx * L, bx = x + cx * L, by = y + sx * L;
      g.moveTo(ax, ay).quadraticCurveTo(x - sx * wd * 1.5, y + cx * wd * 1.5, bx, by).quadraticCurveTo(x + sx * wd * 1.5, y - cx * wd * 1.5, ax, ay).fill({ color: col, alpha: 0.95 }).stroke({ width: 0.7 * k, color: dark, alpha: 0.75 });
      g.moveTo(ax - cx * L * 0.35, ay - sx * L * 0.35).lineTo(x + cx * L * 0.55, y + sx * L * 0.55).stroke({ width: 0.6 * k, color: dark, alpha: 0.7 });
    }
  }

  /** 0.101.104: dây cờ, dây lồng đèn ngày lễ là tranh vẽ tay có hai cột gỗ đứng trên vỉa hè (trước đây dây vẽ bằng mã, treo lơ lửng). Một bộ ôm ngay sau xe cà phê. */
  /** Bề ngang dây so với dây Noel cùng chỗ (lồng đèn cao hơn nên thu nhỏ cho khỏi che bảng hiệu). */
  static readonly STR = { flags: 0.95, lanterns: 0.8, tet: 1.12 };
  /**
   * 0.101.107: Giáng sinh trang trí nhẹ ngay trên mặt nhà (bỏ hẳn các cặp cột đứng trên vỉa hè vì nhìn rối): mỗi nhà một dây đèn dưới mái hoặc
   * trên cửa, vài nhà có vòng thông. [giữa dây, chỗ buộc dây, bề ngang], chọn tay để không đè bảng hiệu.
   */
  static readonly XMAS_STRINGS: [x: number, y: number, w: number][] = [
    [172, 720, 270], [664, 990, 390], [1130, 1012, 330], [1606, 724, 420], [2070, 748, 380], [2625, 1054, 280], [3056, 1018, 320],
    [3612, 748, 400], [4200, 1072, 340], [4745, 1010, 270], [5632, 878, 310],
  ];
  static readonly XMAS_WREATHS: [x: number, y: number, w: number][] = [[110, 1163, 84], [5157, 930, 84]];
  /** Quán đã khai trương có mái hiên và đèn sẵn: dây Noel dời lên lan can. */
  private get xmasStrings(): [number, number, number][] { return World.XMAS_STRINGS.filter((q) => q[0] !== 3056 || this.shopStage !== "signed").map((q) => (q[0] === 3056 && this.shopStage === "open" ? [3040, 742, 400] : q)); }   // đang sửa thì chưa treo đèn
  private drawDeco(): void {
    for (const sp of this.decoSpr) sp.destroy();
    this.decoSpr = [];
    const kind = this.seasonLook.deco;
    if (kind === "xmas") {
      const img = this.images.get("sync:xm_string"), wr = this.images.get("sync:xm_wreath");
      if (img) for (const [x, y, sw] of this.xmasStrings) { const sp = this.syncSprite("xm_string", x, y + sw * img.height / img.width * 0.9, sw, 2, "deco-xmas"); if (sp) this.decoSpr.push(sp); }
      if (wr) for (const [x, y, sw] of World.XMAS_WREATHS) { const sp = this.syncSprite("xm_wreath", x, y + sw * wr.height / wr.width / 2, sw, 2, "deco-xmas"); if (sp) this.decoSpr.push(sp); }
    }
    // 0.103.0: Tết, Trung thu, lễ hội cũng treo trên mặt nhà như Noel, bỏ hẳn cột đứng trên vỉa hè
    else if (kind) {
      const name = "str_" + kind, img = this.images.get("sync:" + name);
      if (img) for (const [x, y, sw0] of this.xmasStrings) { const sw = sw0 * World.STR[kind], h = sw * img.height / img.width, sp = this.syncSprite(name, x, y - 8 + h * (kind === "tet" ? 0.86 : 1), sw, 2, "deco-" + kind); if (sp) this.decoSpr.push(sp); }
    }
    this.lightGlows();
    this.dirty = true;
  }

  // ------------------------------------------------------------------ dời quầy (Phase 19)

  private baseHotspots: Hotspot[] = [];
  private homeBase = 0;
  private stallOff = 0;
  /** Quầy đang lệch bao nhiêu (đơn vị thiết kế) so với chỗ gốc ở phố Hiên Nhà. */
  get stallDX(): number { return this.stallOff; }

  /** Vật cản trên vỉa hè: gốc cây, cột, chân đạo cụ (đạo cụ của quầy tính theo chỗ quầy đang đứng), người đứng tại chỗ. */
  /** `others`: lưới của mọi người trừ người chơi. Chỗ người bán đứng (giữa thân xe và mái) cũng là vật cản, không ai đi ngang lòng xe (0.110.1). */
  private navBoxes(others = false): Box[] {
    const boxes: Box[] = this.meta.solids.map(([x0, y0, x1, y1]) => ({ x0, y0, x1, y1 }));
    const seller = (id: string, y0: number) => (others && id === "cart" ? Math.min(y0, SELLER_Y0) : y0);
    this.meta.props.forEach((p, i) => {
      const d = p.stall ? this.stallOff : 0;
      if (p.group && this.propSprites[i] && !this.propSprites[i].visible) return;     // 0.37.1: đồ nâng cấp đang ẩn thì không chắn đường
      if (p.boxes) for (const [x0, y0, x1, y1] of p.boxes) boxes.push({ x0: x0 + d, y0: y0 < 1690 ? seller(p.id, y0) : y0, x1: x1 + d, y1 });
      else if (p.solid) boxes.push({ x0: p.solid[0] + d, y0: p.foot - 30, x1: p.solid[1] + d, y1: p.foot + 6 });
    });
    // 0.37.1: đồ trang trí người chơi đặt trên vỉa hè cũng là vật cản (trước đây người đi xuyên qua)
    for (const it of this.decorItems) {
      const m = this.decorMeta[it.id];
      if (!m) continue;
      const half = Math.max(18, m.w * 0.3);
      boxes.push({ x0: it.x - half, y0: it.y - 22, x1: it.x + half, y1: it.y + 6 });
    }
    // chân cột dây trang trí ngày lễ
    if (this.cart2Off !== null) for (const p of this.meta.props) {
      if (!CART2_PROPS.includes(p.id)) continue;
      const d = this.cart2Off;
      if (p.boxes) for (const [x0, y0, x1, y1] of p.boxes) boxes.push({ x0: x0 + d, y0: y0 < 1690 ? seller(p.id, y0) : y0, x1: x1 + d, y1 });
      else if (p.solid) boxes.push({ x0: p.solid[0] + d, y0: p.foot - 30, x1: p.solid[1] + d, y1: p.foot + 6 });
    }
    if (this.player) for (const k of ["pastry", "stage"] as const) if (this.extrasOn[k]) { const e = World.EXTRAS[k], x = this.player.home.x + e.dx; boxes.push({ x0: x - e.w / 2, y0: e.foot - 40, x1: x + e.w / 2, y1: e.foot + 4 }); }
    const seatAt = this.customers?.seats() ?? [];
    for (const s of this.life.stationedSpots()) {
      if (seatAt.some((q) => Math.abs(q.x - s.x) < 70 && Math.abs(q.y - s.y) < 60)) continue;   // NPC ngồi sẵn ở ghế khách (Mai): khách vẫn đi tới được ghế, Mai nhường chỗ (ẩn đi)
      boxes.push({ x0: s.x - 40, y0: s.y - 22, x1: s.x + 40, y1: s.y + 8 });
    }
    // 0.101.65: bàn ghế / đồ ở sát làn đi bộ: người qua đường chừa thêm một dải phía trước chân chúng (không lướt sát như đi xuyên)
    if (this.life) this.life.pad = boxes.filter((b) => b.y1 > 1640 && b.y1 < 1720 && b.y0 > 1500).map((b) => ({ x0: b.x0 - 30, x1: b.x1 + 30, y0: b.y1, y1: b.y1 + 38 }));
    return boxes;
  }

  /** Dời cả quầy (xe, mái, máy, bảng menu, bàn ghế, đèn, chỗ khách xếp hàng, chỗ chủ quầy đứng) sang lệch dx. */
  setStall(dx: number): void {
    if (dx === this.stallOff) return;
    this.stallOff = dx;
    this.meta.hotspots = this.baseHotspots.map((h) => !h.stall ? h : { ...h, rect: [h.rect[0] + dx, h.rect[1], h.rect[2] + dx, h.rect[3]], stand: [h.stand[0] + dx, h.stand[1]] });
    for (const l of this.meta.lights) if (l.stall) l.x = (l.bx ?? l.x) + dx;
    this.player.home.x = this.homeBase + dx;
    this.placeBrand();
   
    this.placeSpecialBoard();
    this.placeFair();
    this.placeRival();
    this.customers.dx = dx;
    this.patrol.stallDX = dx;
    this.placeExtras();
    this.life.setStall(dx);
    this.syncNav();
    this.placeProps();
    if (this.rasterScale) this.atmo.rebuild(this.rasterScale);
    this.dirty = true;
  }

  /** Phase 42: đặt (hoặc cất) xe thứ hai ở chỗ lệch dx so với quầy gốc. */
  setCart2(dx: number | null, style = 0): void {
    if (style !== this.cart2Style) { this.cart2Style = style; this.paintCart2(); this.placeBrand2(); }
    if (dx === this.cart2Off) return;
    this.cart2Off = dx;
    this.placeCart2();
    this.placeBrand2();
    this.syncNav();
    this.dirty = true;
  }
  get cart2DX(): number | null { return this.cart2Off; }
  /** 0.109.0: xe thứ hai có kiểu sơn riêng. */
  private cart2Style = 0;
  private cart2Image(id: string): HTMLImageElement { return this.images.get(`prop:${id}_s${this.cart2Style}`) ?? this.images.get("prop:" + id)!; }
  private paintCart2(): void {
    const rs = this.rasterScale;
    if (!rs) return;
    this.meta.props.filter((p) => CART2_PROPS.includes(p.id)).forEach((p, i) => {
      const sp = this.cart2Sprites[i];
      if (!sp || !p.id.startsWith("canopy_")) return;
      const pw = Math.ceil(p.w * rs), ph = Math.ceil(p.h * rs), old = sp.texture;
      sp.texture = this.makeTexture("cart2:" + p.id, pw, ph, (ctx) => ctx.drawImage(this.cart2Image(p.id), 0, 0, pw, ph));
      if (this.textures.includes(old) && !this.propSprites.some((q) => q.texture === old)) { this.textures = this.textures.filter((t) => t !== old); this.freeTexture(old); }
    });
    this.dirty = true;
  }
  private placeCart2(): void {
    const rs = this.rasterScale, props = this.meta.props.filter((p) => CART2_PROPS.includes(p.id));
    this.cart2Sprites.forEach((sp, i) => {
      const p = props[i];
      sp.visible = this.cart2Off !== null;
      if (p && this.cart2Off !== null) sp.position.set(Math.round((p.x + this.cart2Off) * rs), Math.round(p.y * rs));
    });
  }

  private placeProps(): void {
    const rs = this.rasterScale;
    this.meta.props.forEach((p, i) => { const sp = this.propSprites[i]; if (sp) sp.position.set(Math.round((p.x + (p.stall ? this.stallOff : 0)) * rs), Math.round(p.y * rs)); });
  }

  private get camMax(): number {
    return Math.max(0, this.limit - this.viewW);
  }
  /** Khoảng trượt của camera trên cả thế giới — neo vị trí các lớp xa (không đổi khi mở thêm khu). */
  private get fullCamMax(): number {
    return Math.max(0, this.meta.width - this.viewW);
  }

  private clamp(x: number): number {
    return Math.min(this.camMax, Math.max(0, x));
  }

  /** Đặt camera ngay lập tức (x = mép trái khung nhìn). */
  setCamera(x: number): void {
    this.target = null;
    this.follow = false;
    this.vel = 0;
    this.camX = this.clamp(x);
    this.applyCamera();
  }

  /** Đưa tâm khung nhìn tới toạ độ x của phố; animate = trượt mượt. */
  centerOn(worldX: number, animate = true): void {
    const x = this.clamp(worldX - this.viewW / 2);
    if (animate && !this.reduceMotion) { this.target = x; this.vel = 0; } else this.setCamera(x);
  }

  /** Về giữa phố (xe cà phê). */
  centerHome(animate = false): void {
    this.centerOn(HOME_X + this.stallOff, animate);
  }

  /** Gọi mỗi khung hình (đồng hồ game…). */
  onTick(fn: (dt: number) => void): void {
    this.tickHandlers.push(fn);
  }

  private tick(dt: number): boolean {
    dt = Math.min(dt, 0.05);
    let moved = false;
    if (!document.hidden) for (const fn of this.tickHandlers) fn(dt);
    if (this.atmo.update(dt, this.app.renderer.screen.width, this.app.renderer.screen.height)) moved = true;
    if (this.target !== null) {
      const d = this.target - this.camX;
      if (Math.abs(d) < 0.5) { this.camX = this.target; this.target = null; } else this.camX += d * Math.min(1, dt * 7);
      moved = true;
    } else if (!this.drag && Math.abs(this.vel) > 4) {
      this.camX = this.camX + this.vel * dt;
      this.vel *= Math.exp(-dt * 3.2);
      if (this.camX <= 0 || this.camX >= this.camMax) this.vel = 0;
      this.camX = this.clamp(this.camX);
      moved = true;
    }
    if (moved) this.applyCamera();
    if (this.petals.length && this.lifeEnabled && !document.hidden) {
      for (const p of this.petals) {
        p.a += dt * p.w;
        p.x += (p.vx + Math.sin(p.a) * 0.02) * dt;
        p.y += p.vy * dt;
        if (p.y > 1.03 || p.x > 1.08) Object.assign(p, this.newPetal(-0.03));
      }
      this.drawPetals();
      moved = true;
    }
    if (this.ring) {
      this.ring.t += dt;
      const k = this.ring.t / 0.45;
      this.fx.clear();
      if (k >= 1) this.ring = null;
      else this.fx.circle(this.ring.x * this.rasterScale, this.ring.y * this.rasterScale, (30 + 70 * k) * this.rasterScale)
        .stroke({ width: 8 * this.rasterScale * (1 - k) + 1, color: 0xffffff, alpha: 0.9 * (1 - k) });
      moved = true;
    }
    if (this.lifeEnabled && !document.hidden && !this.covered) {
      if (this.interactive && !this.editMode) {
        this.watchCrossing(dt);
        if (this.player.update(dt)) this.follow = true;
        if (this.followY(dt)) moved = true;
        this.edgeCool -= dt;
        if (this.edgeCool <= 0 && this.limit < this.meta.width && this.player.c.wx > this.limit - 150) { this.edgeCool = 8; this.onEdge(); }
        if (this.follow && !this.drag && this.target === null) {
          const want = this.clamp(this.player.c.wx - this.viewW / 2);
          if (Math.abs(want - this.camX) > 0.5) { this.camX += (want - this.camX) * Math.min(1, dt * 5); this.vel = 0; this.applyCamera(); }
        }
        this.updateNearby();
      }
      this.life.update(dt);
      this.updatePets(dt);
      this.minds.update(dt);
      this.updateXeom(dt);
      this.signals.update(dt);
      this.crossing.update(dt);
      this.crossers.update(dt, this.crossing.walk, this.clockMinute >= 6 * 60 && this.clockMinute < 22 * 60);
      this.traffic.update(dt);
      this.patrol.update(dt);
      for (const c of this.canopyTops) { c.top.visible = c.main.visible; c.top.position.copyFrom(c.main.position); }
      { // chủ quán: đứng sau quầy thì nhỏ lại và hạ xuống như người phụ; rời quầy thì trở về cỡ thường
        const pc = this.player.c, t = Math.max(0, Math.min(1, 1 - Math.hypot(pc.wx - this.player.home.x, pc.wy - this.player.home.y) / 90));
        pc.kVis = 1 - (1 - STALL_K) * t; pc.dyVis = STALL_DY * t;
      }
      this.staffView.update(this.staffShown, this.player.home, dt);
      this.pickupView.update(this.pickupShown, this.player.home, dt);
      this.singerView.update(this.guestSinger ? [{ look: this.guestSinger, anim: "talk" }] : [], this.singerSpot, dt);
      this.waiter.home = { x: this.player.home.x + World.EXTRAS.waiter.dx, y: World.EXTRAS.waiter.y };
      this.waiter.update(dt, this.customers.raining);
      if (this.cart2Off !== null) this.cart2View.update(this.cart2Shown, { x: this.homeBase + this.cart2Off, y: this.player.home.y }, dt);
      else this.cart2View.update([], this.player.home, dt);
      this.rivalKhang?.update(this.rivalStage === "open" || this.rivalStage === "friends" ? [{ look: "khang", anim: this.rivalBusy > 0 ? "brew" : "idle" }] : [], { x: World.RIVAL.x - 20, y: World.RIVAL.base - 2 }, dt);
      this.rivalBusy = Math.max(0, this.rivalBusy - dt);
      this.updateFruitCart();
      this.law.stallX = this.player.home.x;
      this.law.update(dt);
      this.customers.update(dt, !this.interactive || this.isPaused());
      // Phase 26: khói ở quầy, lá rơi, quầng sáng đèn trang trí theo độ tối
      this.vfx.stall.x = this.player.home.x - 96;
      this.vfx.stall.y = 1078 + CART_DY;   // cố định theo mái che (0.37: chỗ đứng người bán dời ra trước)
      this.vfx.night = this.atmo.lights.visible ? Math.min(1, this.atmo.lights.alpha / 0.55) : 0;
      // Phase 27: mưa — vòng nước loang trong khung nhìn, nước nhỏ giọt ở mép mái che, xe chạy làm nước bắn lên
      this.vfx.view.x0 = this.camX; this.vfx.view.x1 = this.camX + this.viewW;
      this.vfx.rain = this.atmo.rain;
      this.vfx.eave.x0 = this.player.home.x - 330; this.vfx.eave.x1 = this.player.home.x + 80; this.vfx.eave.y = 1113 + CART_DY;
      this.exhaustT -= dt;
      if (this.exhaustT <= 0) {
        this.exhaustT = this.vfx.quality === "low" ? 0.34 : 0.17;
        for (const v of this.traffic.vehicles) {
          if (v.id === "cyclo" || v.x < this.camX - 200 || v.x > this.camX + this.viewW + 200) continue;
          const e = this.traffic.exhaust(v);
          if (v.speed > 25 || Math.random() < 0.4) this.vfx.emit("exhaust", e.x, e.y, 1, v.dir);   // đang chạy: khói đều; đang chờ đèn: nhả thưa
        }
      }
      this.sprayT -= dt;
      if (this.atmo.rain > 0.05 && this.sprayT <= 0) {
        this.sprayT = 0.12;
        for (const v of this.traffic.vehicles) if (v.speed > 120 && v.x > this.camX - 200 && v.x < this.camX + this.viewW + 200) this.vfx.emit("spray", v.x - v.dir * v.len * 0.4, v.y, 1);
      }
      this.vfx.update(dt, this.rasterScale);
      moved = true;
    }
    return moved;
  }

  /** Vị trí x (đơn vị thiết kế, trên màn hình) của gốc một lớp ở camera hiện tại. */
  private layerX(l: LayerInfo): number {
    const camC = this.fullCamMax / 2;
    return this.viewW / 2 - (l.width * this.layerStretch(l)) / 2 - (this.camX - camC) * l.parallax;
  }

  /** Lớp xa hẹp hơn khung nhìn (khi lùi camera) thì giãn ngang cho vừa, không hở nền. */
  private layerStretch(l: LayerInfo): number {
    if (l.parallax >= 1) return 1;
    return Math.max(1, (this.viewW + this.fullCamMax * l.parallax + 4) / l.width);
  }

  private applyCamera(): void {
    const rs = this.rasterScale;
    for (const l of this.meta.layers) {
      const box = this.layerBoxes.get(l.name)!;
      box.scale.x = this.layerStretch(l);
      box.x = Math.round(this.layerX(l) * rs);
      if (l.name === "front") box.y = Math.round(this.frontDrop * rs);
    }
    const mainX = Math.round(-this.camX * rs);
    this.actors.x = mainX;
    this.fx.x = mainX;
    this.vfx.layer.x = this.vfx.glowLayer.x = mainX;
    this.atmo.lights.x = mainX;
    this.dirty = true;
  }

  /** Độ lệch từng lớp (đơn vị thiết kế) — cho test parallax. */
  layerOffsets(): Record<string, number> {
    const o: Record<string, number> = {};
    for (const l of this.meta.layers) o[l.name] = this.layerX(l);
    return o;
  }

  /** Chạy mô phỏng thêm `seconds` giây ngay lập tức (test / tua nhanh). */
  step(seconds: number): void {
    for (let t = 0; t < seconds; t += 1 / 30) this.tick(1 / 30);
    this.dirty = true;
  }

  // ------------------------------------------------------------------ người chơi & tương tác

  /** Đặt chủ quầy tại (x, y); không truyền = về sau quầy. Camera nhìn theo nếu ở xa giữa phố. */
  placePlayer(pos?: { x: number; y: number }): void {
    const p = pos ?? this.player.home;
    if (pos) this.player.setPos(p.x, p.y);
    else { this.player.c.wx = p.x; this.player.c.wy = p.y; this.player.stop(); this.player.c.place(); }
    this.follow = false;
    if (this.player.atHome) this.centerHome();
    else this.centerOn(this.player.c.wx, false);
    this.dirty = true;
  }

  /** Phase 76: chạm khách ở xe trong phố nhìn chéo. */
  tapCustomer(uid: number): void { const c = this.customers.list.find((x) => x.uid === uid); if (c) for (const fn of this.customerHandlers) fn(c); }
  onCustomer(fn: (c: Customer) => void): void {
    this.customerHandlers.push(fn);
  }

  /** Chủ quầy đi về sau quầy rồi gọi cb (không có chuyển động / đã ở quầy thì gọi ngay). */
  goHome(cb: () => void): void {
    if (!this.lifeEnabled || this.player.atHome) { cb(); return; }
    this.follow = true;
    this.player.goTo(this.player.home.x, this.player.home.y, () => { this.player.c.dir = 1; cb(); });
  }

  /** Toạ độ x của một điểm tương tác (null = không có). */
  hotspotX(id: string): number | null {
    const h = this.meta.hotspots.find((x) => x.id === id);
    return h ? (h.rect[0] + h.rect[2]) / 2 : null;
  }

  /** Chủ quầy đi tới chỗ đứng của một điểm trên phố rồi gọi cb (không có chuyển động / đã ở đó thì gọi ngay). */
  walkToHotspot(id: string, cb: () => void): void {
    const h = this.meta.hotspots.find((x) => x.id === id);
    if (!h || !this.lifeEnabled || Math.hypot(h.stand[0] - this.player.c.wx, h.stand[1] - this.player.c.wy) < 110) { cb(); return; }
    this.follow = true;
    this.player.goTo(h.stand[0], h.stand[1], () => { this.player.faceTo((h.rect[0] + h.rect[2]) / 2); cb(); });
  }

  onNearby(fn: (n: Nearby | null) => void): void {
    this.nearbyHandlers.push(fn);
  }

  private shortName(h: Hotspot): string {
    return h.name.split(/ — |:/)[0];
  }

  private updateNearby(): void {
    const p = this.player.pos;
    let best: Nearby | null = null;
    let bd = 150;
    for (const { c } of this.life.agents) {
      if (!c.tappable) continue;
      const d = Math.hypot(c.wx - p.x, (c.wy - p.y) * 1.6) * 0.6; // ưu tiên người hơn đồ vật
      if (d < bd) { bd = d; best = { kind: "char", c, name: c.info.name }; }
    }
    for (const h of this.meta.hotspots) {
      const d = Math.hypot(h.stand[0] - p.x, (h.stand[1] - p.y) * 1.6);
      if (d < bd && !(h.id === "cart" && this.player.atHome)) { bd = d; best = { kind: "hotspot", h, name: this.shortName(h) }; }
    }
    const key = best ? (best.kind === "char" ? "c:" + best.c.info.id : "h:" + best.h.id) : "";
    this.nearby = best;
    if (key !== this.nearbyKey) {
      this.nearbyKey = key;
      for (const fn of this.nearbyHandlers) fn(best);
    }
  }

  /** Thực hiện tương tác (đã đứng gần): quay mặt về phía đối tượng rồi báo cho game. */
  private fire(n: Nearby): void {
    if (n.kind === "char") {
      this.player.faceTo(n.c.wx);
      if (n.c.anim !== "walk" && n.c.anim !== "fix" && n.c.anim !== "sit") n.c.dir = this.player.c.wx > n.c.wx ? 1 : -1;
      for (const fn of this.charHandlers) fn(n.c);
    } else {
      if (n.h.id !== "cart") this.player.faceTo((n.h.rect[0] + n.h.rect[2]) / 2);
      else this.player.c.dir = 1;
      for (const fn of this.hotspotHandlers) fn(n.h);
    }
  }

  /** Người chơi muốn tương tác với n: đi tới gần rồi mới tương tác (không có chuyển động thì tương tác ngay). */
  interact(n: Nearby): void {
    if (!this.lifeEnabled) { this.fire(n); return; }
    let x: number, y: number;
    if (n.kind === "char") {
      const side = this.player.c.wx >= n.c.wx ? 1 : -1;
      const gap = n.c.anim === "sit" || n.c.anim === "fix" ? 140 : 105; // người đang ngồi chiếm chỗ rộng hơn
      const a = this.walkNav.free({ x: n.c.wx + side * gap, y: n.c.wy + 10 });
      const b = this.walkNav.free({ x: n.c.wx - side * gap, y: n.c.wy + 10 });
      const far = (q: { x: number; y: number }) => Math.hypot(q.x - n.c.wx, q.y - n.c.wy);
      ({ x, y } = far(a) <= far(b) + 40 ? a : b);
    } else [x, y] = n.h.stand;
    if (Math.hypot(x - this.player.c.wx, y - this.player.c.wy) < 14) { this.player.stop(); this.fire(n); return; }
    this.follow = true;
    this.player.goTo(x, y, () => this.fire(n));
  }

  /** Bấm nút tương tác: tương tác với đối tượng đang ở gần. */
  interactNearby(): void {
    if (this.nearby) this.interact(this.nearby);
  }

  // ------------------------------------------------------------------ nhập liệu

  onCharacter(fn: (c: Character) => void): void {
    this.charHandlers.push(fn);
  }

  onHotspot(fn: (h: Hotspot) => void): void {
    this.hotspotHandlers.push(fn);
  }

  get hotspots(): Hotspot[] {
    return this.meta.hotspots;
  }

  /** Toạ độ màn hình (CSS px) → toạ độ phố. */
  toWorld(px: number, py: number): { x: number; y: number } {
    return { x: this.camX + px / this.scale, y: (py - this.stageY) / this.scale };
  }

  /** Toạ độ phố → màn hình (CSS px). */
  toScreen(wx: number, wy: number): { x: number; y: number } {
    return { x: (wx - this.camX) * this.scale, y: wy * this.scale + this.stageY };
  }

  /** Bật / tắt đèn giao thông ở ngã ba (tắt = phố như trước Phase 33). */
  /** Đèn và người băng qua ở vạch trước quầy (mặc định tắt từ 0.34; bài kiểm tra cũ bật lại). */
  crossingOn = false;
  setSignals(on: boolean): void {
    this.signals.enabled = on; this.traffic.signals = on ? this.signals : null; this.signals.update(0);
    // 0.34: bỏ đèn và người băng qua ở vạch trước quầy (bên kia đường không có vỉa hè nên người sang đường đi khuất rất vô lý); chỉ còn cụm đèn ở ngã ba
    const cross = on && this.crossingOn;
    this.crossing.enabled = cross; this.crossing.update(0); this.crossers.enabled = cross; if (!cross) this.crossers.clear();
    this.applyStops();
    this.dirty = true;
  }
  /** Các chỗ xe phải dừng đèn đỏ trên phố chính: ngã ba và vạch người đi bộ. */
  private applyStops(): void {
    const lights = this.signals.enabled ? [{ near: JUNCTION.stopNear, far: JUNCTION.stopFar, light: () => this.signals.main }, ...(this.crossing.enabled ? [{ near: CROSSING.stopNear, far: CROSSING.stopFar, light: () => this.crossing.main }] : [])] : [];
    this.traffic.stops = [...lights, ...this.zebras.map((z, i) => ({ near: z.x0 - 30, far: z.x1 + 30, light: () => (i === this.crossAt ? "red" as const : "green" as const) }))];
  }
  /** Chú Bảy xe ôm: xe đậu sát lề bên phải chú; có khách thì chú đứng dậy, chở khách chạy đi theo làn xe, 70 giây sau quay lại. */
  private updateXeom(dt: number): void {
    const a = this.life.agent("xeom");
    if (!a) return;
    const tex = this.traffic.texture("moto_park"), rs = this.rasterScale || 1;
    if (!this.xeomOn) { a.c.visible = false; a.c.tappable = false; if (this.xeomBike) this.xeomBike.visible = false; return; }
    if (!this.xeomBike && tex) {
      this.xeomBike = new Sprite(tex);
      this.xeomBike.label = "xeom:bike";
      this.actors.addChild(this.xeomBike);
    }
    const bike = this.xeomBike;
    const working = !a.away && !a.path && this.xeom.riding <= 0;
    if (this.xeom.riding > 0) {
      this.xeom.riding -= dt;
      a.c.visible = false; a.c.tappable = false;
      if (this.xeom.riding <= 0) { a.c.visible = true; a.c.tappable = true; a.c.react(1.2); }
    } else if (working && this.lifeEnabled) {
      this.xeom.next -= dt;
      // có người qua đường tới gần → chở khách đi
      const rider = this.life.crowd.find((p) => Math.abs(p.c.wx - a.c.wx) < 140 && p.c.visible);
      if (this.xeom.next <= 0 && rider) this.xeomRide(rider.c);
    }
    if (bike && tex) {
      const m = this.traffic.vehMeta("moto_park");
      bike.texture = tex;
      bike.visible = !a.away && this.xeom.riding <= 0 && this.lifeEnabled;
      if (m) bike.anchor.set(m.ax, m.ay);
      bike.scale.set(0.86);
      bike.position.set((a.c.wx + 118) * rs, 1794 * rs);   // 0.108.0: đầu dãy xe đậu sát lề
      bike.zIndex = 1786;
    }
  }
  /** Chở một khách (test gọi trực tiếp được): khách lên xe, xe chạy vào làn gần rồi đi khuất. */
  xeomRide(rider?: Character): boolean {
    const a = this.life.agent("xeom");
    if (!a || a.away || this.xeom.riding > 0) return false;
    if (rider) { const p = this.life.crowd.find((q) => q.c === rider); if (p) { this.minds.remove(rider); this.life.dropPasser(p); } }
    const v = this.traffic.spawn("moto_xeom", 0, true);
    if (v) { v.x = a.c.wx + 118; v.speed = 60; }
    this.xeom.riding = 70; this.xeom.rides++; this.xeom.next = 80 + Math.random() * 120;
    a.c.visible = false; a.c.tappable = false;
    return true;
  }

  /** Giờ trong game (phút) — Boot báo qua setClock của phố. */
  clockMinute = 9 * 60;

  /** 0.101.13: mèo và chó dùng ảnh chibi thật (đi 6 khung + 5 dáng): mèo ngồi / liếm chân / ngủ / vươn vai / nhảy / dạo trên ghế; chó ngồi / vẫy đuôi / nằm / ngủ / đánh hơi / chạy lon ton quanh chỗ. */
  private pets: Record<string, { t: number; st: string; until: number; x: number; tx: number; dir: 1 | -1; a: number }> = {};
  private updatePets(dt: number): void {
    const rs = this.rasterScale;
    for (const id of ["cat", "dog"]) {
      const i = this.meta.props.findIndex((p) => p.id === id), sp = this.propSprites[i];
      const sheet = Character.walkSheets.get("pet_" + id), wm = this.walkMeta["pet_" + id];
      if (i < 0 || !sp || !sheet?.poses || !wm) continue;
      const p = this.meta.props[i];
      const m = (this.pets[id] ??= { t: Math.random() * 10, st: "sit", until: 2 + Math.random() * 3, x: 0, tx: 0, dir: 1, a: 0 });
      m.t += dt; m.a += dt;
      const cat = id === "cat", range = cat ? 45 : 110, speed = cat ? 38 : 80;
      let dy = 0, rot = 0, sx = 1, sy = 1 + 0.012 * Math.sin(m.t * 2.2);
      let tex = sheet.poses[m.st] ?? sheet.poses.sit;
      const pick = () => {
        const r = Math.random(), opts = cat ? [["lick", 0.25], ["sleep", 0.2], ["stretch", 0.15], ["jump", 0.1], ["walk", 0.3]] : [["wag", 0.25], ["lie", 0.2], ["sleep", 0.1], ["sniff", 0.15], ["walk", 0.3]];
        let acc = 0;
        for (const [k, w] of opts as [string, number][]) { acc += w; if (r < acc) return k; }
        return "walk";
      };
      const next = (st: string) => {
        m.st = st; m.a = 0;
        if (st === "walk") { m.tx = Math.max(-range, Math.min(range, m.x + (Math.random() < 0.5 ? -1 : 1) * (35 + Math.random() * range))); if (Math.abs(m.tx - m.x) < 12) m.tx = m.x > 0 ? m.x - 40 : m.x + 40; m.dir = m.tx > m.x ? 1 : -1; }
        if (st === "jump") m.dir = m.dir === 1 ? -1 : 1;
        m.until = st === "sleep" ? 6 + Math.random() * 6 : st === "stretch" ? 1.6 : st === "jump" ? 0.55 : st === "sniff" ? 2.2 : st === "lick" ? 3.5 : 3 + Math.random() * 4;
      };
      if (m.st === "walk") {
        const d = m.tx - m.x, step = speed * dt;
        m.x += Math.sign(d) * Math.min(step, Math.abs(d));
        tex = sheet.frames[Math.floor(m.t * (cat ? 7 : 10)) % sheet.frames.length];
        if (Math.abs(m.tx - m.x) < 1) next("sit");
      } else if (m.st === "jump") {
        dy = -Math.sin(Math.PI * Math.min(1, m.a / m.until)) * p.h * 0.22;
        if (m.a > m.until) next("sit");
      } else {
        if (m.st === "wag") rot = 0.03 * Math.sin(m.t * 11);
        if (m.a > m.until) next(m.st === "sit" || m.st === "wag" ? pick() : "sit");
      }
      sp.texture = tex;
      sp.anchor.set(0.5, 1);
      const k = (wm.wh ?? p.h) / wm.body * rs;
      sp.scale.set(sx * k * m.dir, sy * k);
      sp.rotation = rot;
      sp.position.set(Math.round((p.x + p.w / 2 + m.x) * rs), Math.round((p.y + p.h + dy) * rs));
    }
  }

  /** Xe trái cây đi theo Dì Chín: dì đứng bán thì xe đứng yên, dì đẩy xe ra / về thì xe đi trước dì, dì về rồi thì không còn xe. */
  fruitCart = { x: 0, visible: true, pushed: false };
  private updateFruitCart(): void {
    const i = this.meta.props.findIndex((p) => p.id === "fruit_cart"), sp = this.propSprites[i], a = this.life.agent("dichin");
    if (i < 0 || !sp || !a) return;
    const p = this.meta.props[i], far = Math.abs(a.c.wx - FRUIT_SPOT.x) > 6;
    const x = far ? (a.c.dir === 1 ? a.c.wx + 34 : a.c.wx - 34 - p.w) : p.x, visible = !a.away && a.c.visible; // đang đẩy: xe đi ngay trước mặt dì
    if (x === this.fruitCart.x && visible === this.fruitCart.visible) return;
    this.fruitCart = { x, visible, pushed: far && visible };
    sp.visible = visible;
    sp.position.x = Math.round(x * this.rasterScale);
  }

  /** Điểm tương tác tại toạ độ phố (ưu tiên vùng nhỏ nhất). */
  hotspotAt(wx: number, wy: number): Hotspot | null {
    let best: Hotspot | null = null;
    let area = Infinity;
    for (const h of this.meta.hotspots) {
      if (h.id === "fruit" && (!this.fruitCart.visible || this.fruitCart.pushed)) continue; // xe không có ở đó thì không chạm được
      const [x0, y0, x1, y1] = h.rect;
      if (wx < x0 || wx > x1 || wy < y0 || wy > y1) continue;
      const a = (x1 - x0) * (y1 - y0);
      if (a < area) { area = a; best = h; }
    }
    return best;
  }

  private bindInput(): void {
    const el = this.host;
    el.style.touchAction = "none";
    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    el.addEventListener("pointerdown", (e) => {
      if (!this.interactive || this.drag || (e.pointerType === "mouse" && e.button !== 0)) return;
      const p = local(e);
      this.drag = { id: e.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastT: performance.now(), t0: performance.now(), moved: false };
      this.decorDrag = null;
      if (this.editMode) {
        const w = this.toWorld(p.x, p.y);
        const hit = this.decorAt(w.x, w.y);
        if (hit) { this.selectDecor(hit.uid); this.decorDrag = { uid: hit.uid, dx: hit.x - w.x, dy: hit.y - w.y }; }
      }
      this.vel = 0;
      this.target = null;
      try { el.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ }
    });
    el.addEventListener("pointermove", (e) => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      const p = local(e);
      if (!d.moved && Math.hypot(p.x - d.startX, p.y - d.startY) > 8) d.moved = true;
      if (d.moved && this.decorDrag) {
        const w = this.toWorld(p.x, p.y);
        this.dragDecor(this.decorDrag.uid, w.x + this.decorDrag.dx, w.y + this.decorDrag.dy);
        d.lastX = p.x;
        return;
      }
      if (d.moved) {
        this.follow = false; // kéo phố = xem tự do
        const now = performance.now();
        const dx = (p.x - d.lastX) / this.scale;
        const dt = Math.max(1, now - d.lastT) / 1000;
        this.vel = this.vel * 0.4 + (-dx / dt) * 0.6;
        this.camX = this.clamp(this.camX - dx);
        this.applyCamera();
        d.lastT = now;
      }
      d.lastX = p.x;
    });
    const end = (e: PointerEvent, cancelled: boolean) => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      this.drag = null;
      const now = performance.now();
      if (this.editMode) {
        // chế độ sắp xếp: thả món đang kéo, hoặc chạm vỉa hè để dời món đang chọn tới đó
        const dd = this.decorDrag;
        this.decorDrag = null;
        this.vel = dd ? 0 : this.vel;
        if (cancelled) return;
        if (dd) { const it = this.decorItems.find((i) => i.uid === dd.uid); if (it && d.moved) this.onDecorMove(it.uid, it.x, it.y); return; }
        if (!d.moved && this.selectedDecor !== null) {
          const q = local(e), w = this.toWorld(q.x, q.y);
          this.dragDecor(this.selectedDecor, w.x, w.y);
          const it = this.decorItems.find((i) => i.uid === this.selectedDecor)!;
          this.onDecorMove(it.uid, it.x, it.y);
        }
        return;
      }
      if (now - d.lastT > 90) this.vel = 0;                      // dừng tay rồi mới thả → không trôi
      this.vel = Math.max(-6000, Math.min(6000, this.vel));
      if (cancelled || d.moved || !this.interactive || now - d.t0 > 450) return;
      this.vel = 0;
      const p = local(e);
      const w = this.toWorld(p.x, p.y);
      const cu = this.customers.at(w.x, w.y);
      if (cu) {
        this.ring = { x: w.x, y: w.y, t: 0 };
        for (const fn of this.customerHandlers) fn(cu);
        return;
      }
      const c = this.life.characterAt(w.x, w.y);
      const h = c ? null : this.hotspotAt(w.x, w.y);
      const [, wy0, , wy1] = this.meta.walk;
      if (c) this.interact({ kind: "char", c, name: c.info.name });
      else if (h) this.interact({ kind: "hotspot", h, name: this.shortName(h) });
      else if (this.lifeEnabled && w.y > wy0 - 60 && w.y < Math.max(wy1 + 90, ROAD.nearY1 + 60)) { this.follow = true; this.player.goTo(w.x, w.y); }   // chạm vỉa hè → đi tới
      else return;
      this.ring = { x: w.x, y: w.y, t: 0 };
    };
    el.addEventListener("pointerup", (e) => end(e, false));
    el.addEventListener("pointercancel", (e) => end(e, true));
    el.addEventListener("wheel", (e) => {
      if (!this.interactive) return;
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      this.follow = false;
      this.setCamera(this.camX + d / this.scale);
    }, { passive: false });
    // bàn phím: WASD / mũi tên điều khiển chủ quầy
    const KEYS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
    const sync = () => {
      let x = 0, y = 0;
      for (const k of this.keysDown) { x += KEYS[k][0]; y += KEYS[k][1]; }
      this.player.keys = { x: Math.sign(x), y: Math.sign(y) };
    };
    window.addEventListener("keydown", (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (!KEYS[k] || !this.interactive) return;
      if ((e.target as HTMLElement | null)?.closest?.("input, textarea, select") || document.querySelector(".overlay:not([hidden]), .dialogue:not([hidden])")) return;
      e.preventDefault();
      this.keysDown.add(k);
      sync();
    });
    window.addEventListener("keyup", (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (this.keysDown.delete(k)) sync();
    });
    window.addEventListener("blur", () => { this.keysDown.clear(); sync(); });
  }

  // ------------------------------------------------------------------ bố cục + raster

  /** Dựng lại toàn bộ tranh phố sau `ms` (mất ngữ cảnh vẽ, khung hình lỗi). */
  private scheduleRebuild(ms: number): void {
    window.clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(() => { this.rasterScale = 0; this.layout(true); }, ms);
  }

  private scheduleLayout(): void {
    window.clearTimeout(this.resizeTimer);
    // vị trí cập nhật ngay; raster lại (tốn hơn) sau khi người dùng ngừng đổi kích thước
    this.layout(false);
    this.resizeTimer = window.setTimeout(() => this.layout(true), 240);
  }

  private layout(rasterize: boolean): void {
    const r = this.app.renderer;
    const hostW = this.host.clientWidth, hostH = this.host.clientHeight;
    if (hostW < 2 || hostH < 2) return;   // màn hình đang xoay dở, chưa có số đo
    r.resize(hostW, hostH);
    this.dirty = true;                    // đổi cỡ khung là hình cũ bị xoá: phải vẽ lại
    const cssW = r.screen.width;
    const cssH = r.screen.height;
    const { height: H, focusY } = this.meta;
    // Dọc: khung nhìn rộng 1080 đơn vị (một "màn hình" phố), cao phủ kín.
    // Ngang: nhìn một dải cao LAND_VIEW_H đơn vị (từ biển hiệu tới mép đường) → thấy gần hết chiều dài phố.
    const landscape = cssW / cssH >= LANDSCAPE_RATIO;
    this.landscape = landscape;
    const scale = landscape ? Math.max(cssH / LAND_VIEW_H, cssW / this.limit) : Math.max(cssW / VIEW_W, cssH / PORTRAIT_SPAN);
    const center = Number.isNaN(this.camX) ? HOME_X : this.camX + this.viewW / 2;
    this.scale = scale;
    this.viewW = cssW / scale;
    this.camX = this.clamp(center - this.viewW / 2);
    this.stageY0 = Math.min(0, Math.max(cssH - (H + EXT) * scale, cssH * (landscape ? LAND_FOCUS : FOCUS_SCREEN) - focusY * scale));
    this.stageY = this.stageY0 - this.camY * scale;
    this.stage.position.set(0, this.stageY);
    this.drawSeason();
    // phần nhìn thấy bên dưới mép phố (đơn vị thiết kế) → đẩy cụm hoa tiền cảnh xuống sát đáy màn hình
    this.frontDrop = Math.max(0, (cssH - this.stageY) / scale - H);

    const dpr = r.resolution;
    const rs = Math.min(scale * dpr, MAX_TEX / H, Math.sqrt(MAX_MAIN_PX / (this.loadedWidth * H))); // giới hạn texture
    // 0.107.3: đang ở trong nhà thì khoan dựng lại phố. Xoay máy vài lần liền là dựng vài lần, tốn cả trăm MB cho hình không ai thấy,
    // iPhone có thể thu hồi bộ nhớ vẽ và ra phố chỉ còn nền xanh.
    if (rasterize && Math.abs(rs - this.rasterScale) > 0.01 && !(this._covered && this.rasterScale)) {
      try { this.rasterize(rs); this.rasterFail = 0; }
      catch (e) {   // máy thiếu bộ nhớ giữa chừng: thử lại sau, đừng để phố trống
        this.rasterScale = rs;
        if (this.rasterFail++ < 5) { console.warn("dựng phố chưa xong, thử lại", e); window.clearTimeout(this.resizeTimer); this.resizeTimer = window.setTimeout(() => { this.rasterScale = 0; this.layout(true); }, 500); }
      }
    }
    this.stage.scale.set(scale / this.rasterScale);
    this.applyCamera();

    this.stats = {
      cssWidth: cssW, cssHeight: cssH,
      backingWidth: r.canvas.width, backingHeight: r.canvas.height,
      scale, rasterScale: this.rasterScale,
      textures: this.textures.map((t) => ({ name: t.label ?? "", width: t.width, height: t.height })),
    };
  }

  /** 0.102.1: huỷ texture và trả bộ nhớ của canvas ngay (iOS chỉ dọn canvas bỏ đi khi rảnh; dựng phố liên tiếp thì dồn tới cả GB, máy 4 GB như iPhone XS bị tắt game). */
  private freeTexture(t: Texture): void {
    const cv = t.source?.resource as unknown;
    t.destroy(true);
    if (cv instanceof HTMLCanvasElement) { cv.width = 0; cv.height = 0; }
  }

  private makeTexture(name: string, cw: number, ch: number, draw: (ctx: CanvasRenderingContext2D) => void): Texture {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, cw);
    canvas.height = Math.max(1, ch);
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    draw(ctx);
    const tex = Texture.from(canvas);
    tex.label = name;
    this.textures.push(tex);
    return tex;
  }

  /** Bó vỉa + vỉa hè bên này đường, nối tiếp dưới mép phố (cùng màu với vỉa hè bên kia). */
  private drawNearSide(rs: number): void {
    const g = this.nearSide, W = this.meta.width, y0 = this.meta.height;
    g.clear();
    const main = this.meta.layers.find((l) => l.name === "main");
    const brick = main?.near ? this.images.get("spr:" + main.near) : undefined;
    const sidewalk = (main?.sprites ?? []).filter((sp) => sp.file === "sidewalk.jpg");
    if (brick && sidewalk.length) {
      // Phase 86: vỉa hè bên này đường cũng là ảnh AI — bó vỉa ở mép trên, rồi gạch kéo dài (lật gương nối liền)
      const tilePx = Math.round(TILE * rs), end = Math.ceil(this.meta.width * rs), top = sidewalk[0].h, bh = main?.nearRow ?? Math.round(top * 294 / 368);
      const nImg = main?.nearTop ? this.images.get("spr:" + main.nearTop) : undefined, sImg = nImg ?? this.images.get("spr:sidewalk.jpg")!;   // 0.101.102: vỉa hè bên này có ảnh riêng (gạch gần mắt nên to)
      for (let px = 0; px < end; px += tilePx) {
        const pw = Math.min(tilePx, end - px), ph = Math.ceil(EXT * rs);
        const tex = this.makeTexture("nearside", pw, ph, (ctx) => {
          for (const sp of sidewalk) {
            const sx0 = Math.floor(sp.x * rs) - px, sx1 = Math.ceil((sp.x + sp.w) * rs) - px;
            if (sx1 <= 0 || sx0 >= pw) continue;
            const w = sx1 - sx0;
            const draw = (img: HTMLImageElement, y: number, h: number, flipY: boolean) => {
              ctx.save();
              ctx.translate(sp.flip ? sx1 : sx0, flipY ? y + h : y);
              ctx.scale(sp.flip ? -1 : 1, flipY ? -1 : 1);
              ctx.drawImage(img, 0, 0, w, h);
              ctx.restore();
            };
            draw(sImg, 0, Math.ceil(top * rs), !nImg);                       // bó vỉa ở trên (lật dọc)
            for (let k = 0, y = Math.floor(top * rs); y < ph; k++, y += Math.ceil(bh * rs)) draw(brick, y, Math.ceil(bh * rs), k % 2 === 0);
          }
        });
        const sp = new Sprite(tex);
        sp.label = "nearside";
        sp.position.set(px, Math.round((y0 - 1) * rs));
        this.layerBoxes.get("main")!.addChild(sp);
      }
      return;
    }
    g.rect(0, (y0 - 1) * rs, W * rs, 50 * rs).fill(0xbdb3a2).stroke({ width: 3 * rs, color: 0x4b2e2e });
    for (let x = 30; x < W; x += 84) g.moveTo(x * rs, (y0 + 2) * rs).lineTo(x * rs, (y0 + 46) * rs);
    g.stroke({ width: 3 * rs, color: 0x9c9282 });
    g.rect(0, (y0 + 49) * rs, W * rs, (EXT - 49) * rs).fill(0xd8c6a5);
    for (let y = y0 + 110; y < y0 + EXT; y += 62) g.moveTo(0, y * rs).lineTo(W * rs, y * rs);
    for (let x = -400; x < W + 400; x += 84) g.moveTo(x * rs, (y0 + 49) * rs).lineTo((x - 150) * rs, (y0 + EXT) * rs);
    g.stroke({ width: 3 * rs, color: 0xbfaa86 });
    // bồn cây dọc vỉa hè bên này cho đỡ trống
    for (let x = 200; x < W; x += 520) {
      const cy = y0 + 330;
      g.roundRect((x - 95) * rs, (cy - 20) * rs, 190 * rs, 90 * rs, 14 * rs).fill(0xa9805a).stroke({ width: 3 * rs, color: 0x4b2e2e });
      g.ellipse(x * rs, (cy - 40) * rs, 120 * rs, 70 * rs).fill(0x6fa35a).stroke({ width: 3 * rs, color: 0x4b2e2e });
      g.ellipse((x - 50) * rs, (cy - 75) * rs, 70 * rs, 48 * rs).fill(0x8cbf6e);
      g.ellipse((x + 55) * rs, (cy - 62) * rs, 60 * rs, 42 * rs).fill(0x8cbf6e);
      // 0.37.1: hoa giấy hồng – cam thay cho hoa trắng
      const cols = [0xe5508f, 0xf06ba8, 0xe86a4a, 0xf4a6c6, 0xe5508f];
      [[-60, -80], [10, -95], [70, -60], [-20, -45], [40, -30]].forEach(([dx, dy], i) => g.circle((x + dx) * rs, (cy + dy) * rs, 11 * rs).fill(cols[i]));
    }
    this.layerBoxes.get("main")!.addChild(g);
  }

  /**
   * Đi bộ nhìn ngang: dải 6 khung mỗi bảng → texture con (giữ độ phân giải gốc).
   * 0.102.1: dựng đúng một lần, dùng thẳng ảnh đã tải (không chép ra canvas), GPU chỉ giữ người đang hiện trên phố.
   * Trước đây mỗi lần dựng lại phố chép lại cả 58 bảng, khoảng 124 MB một lần.
   */
  private buildWalkSheets(): void {
    if (Character.walkSheets.size) return;
    const strip = (key: string, im: HTMLImageElement) => { const t = Texture.from(im); t.label = key; return t.source; };
    for (const [id, m] of Object.entries(this.walkMeta)) {
      const im = this.images.get("walk:" + id);
      if (!im) continue;
      const source = strip("walk:" + id, im);
      const frames = Array.from({ length: m.n }, (_, i) => new Texture({ source, frame: new Rectangle(i * m.w, 0, m.w, m.h) }));
      let poses: Record<string, Texture> | undefined;
      const pm = m.poses, pim = this.images.get("walkp:" + id);
      if (pm && pim) {
        const ps = strip("walkp:" + id, pim);
        poses = {};
        pm.order.forEach((k, i) => { poses![k] = new Texture({ source: ps, frame: new Rectangle(i * pm.w, 0, pm.w, pm.h) }); });
      }
      // 0.101.91: màu đùi / cẳng chân / giày của khung đứng (vẽ chân gập khi ngồi); tính sẵn bằng tools/art/legs.mjs
      const l = m.legs;
      Character.walkSheets.set(id, { frames, body: m.body, h: m.h, head: m.head, stand: m.stand ?? 0, poses, legs: l ? { thigh: l[0], shin: l[1], shoe: l[2] } : undefined });
    }
    const um = this.images.get("walk:umbrella");
    if (um) {
      const source = strip("walk:umbrella", um), cut = (x: number, w: number, h = 420) => new Texture({ source, frame: new Rectangle(x, 0, w, h) });
      const CW = 316;
      Character.brollyArt = { canopies: Array.from({ length: 6 }, (_, i) => cut(i * CW, CW, 142)), shaft: cut(6 * CW, 60), bare: cut(6 * CW + 60, 260), sleeve: cut(6 * CW + 320, 260) };
    }
  }

  /** Vẽ các lớp SVG ra canvas ở tỉ lệ rs (pixel thật / đơn vị thiết kế). */
  private rasterize(rs: number): void {
    for (const c of this.layerBoxes.values()) for (const ch of [...c.children]) if (ch instanceof Sprite) { c.removeChild(ch); ch.destroy(); }
    for (const sp of [...this.propSprites, ...this.cart2Sprites, ...this.canopyTops.map((c) => c.top)]) { this.actors.removeChild(sp); sp.destroy(); }
    this.propSprites = [];
    this.canopyTops = [];
    this.cart2Sprites = [];
    // 0.101.94: ảnh ki-ốt nằm trong this.textures nên bị huỷ cùng lúc → bỏ bản nhớ cũ, placeRival dựng lại (trước đây còn giữ texture đã huỷ → lỗi vẽ, phố trống)
    for (const [k, t] of this.rivalTex) if (k.endsWith(":front")) t.destroy(false);
    this.rivalTex.clear();
    this.syncTexMap.clear();
    for (const t of this.textures) this.freeTexture(t);
    this.textures = [];
    this.rasterScale = rs;
    const H = this.meta.height;

    for (const l of this.meta.layers) {
      const box = this.layerBoxes.get(l.name)!;
      const [x0, y0, x1, y1] = l.bbox;
      const tilePx = Math.round(TILE * rs);
      const py0 = Math.floor(y0 * rs);
      const ph = Math.ceil(y1 * rs) - py0;
      if (l.chunks) {
        // lớp chia khúc: mỗi ô vẽ từ (các) khúc nằm trong nó; mỗi khúc cắt đúng khoảng của mình theo pixel nguyên → ghép khít
        const loaded = l.chunks.filter((c) => this.images.has(l.name + "#" + c.file));
        const end = Math.ceil(Math.max(0, ...loaded.map((c) => c.zone[1])) * rs);
        for (let px = 0; px < end; px += tilePx) {
          const pw = Math.min(tilePx, end - px);
          const tex = this.makeTexture(l.name, pw, ph, (ctx) => {
            for (const sp0 of (l.sprites ?? []).filter((q) => !q.top)) {
              // ảnh AI (nhà, vỉa hè, đường): vẽ dưới khúc SVG; toạ độ nguyên → các mảnh khít nhau
              const own = sp0.id === "h6" && this.shopStage === "open" ? this.images.get("sync:shop_open") : undefined;
              const sp = own ? { ...sp0, ...World.SHOP_OPEN } : sp0;
              const sx0 = Math.floor(sp.x * rs) - px, sx1 = Math.ceil((sp.x + sp.w) * rs) - px;
              if (sx1 <= 0 || sx0 >= pw) continue;
              const img = own ?? this.images.get("spr:" + sp.file);
              if (!img) continue;
              const sy0 = Math.floor(sp.y * rs) - py0, sh = Math.ceil((sp.y + sp.h) * rs) - Math.floor(sp.y * rs);
              ctx.save();
              if (sp.flip) { ctx.translate(sx0 + (sx1 - sx0), 0); ctx.scale(-1, 1); ctx.drawImage(img, 0, sy0, sx1 - sx0, sh); }
              else ctx.drawImage(img, sx0, sy0, sx1 - sx0, sh);
              ctx.restore();
            }
            for (const c of loaded) {
              const cx0 = Math.floor(c.zone[0] * rs), cx1 = Math.ceil(c.zone[1] * rs);
              if (cx1 <= px || cx0 >= px + pw) continue;
              ctx.save();
              ctx.beginPath();
              ctx.rect(cx0 - px, 0, cx1 - cx0, ph);
              ctx.clip();
              ctx.drawImage(this.images.get(l.name + "#" + c.file)!, c.x0 * rs - px, -py0, (c.x1 - c.x0) * rs, H * rs);
              ctx.restore();
            }
            for (const sp of (l.sprites ?? []).filter((q) => q.top)) {
              // ảnh AI (nhà, vỉa hè, đường): vẽ trên khúc SVG; toạ độ nguyên → các mảnh khít nhau
              const sx0 = Math.floor(sp.x * rs) - px, sx1 = Math.ceil((sp.x + sp.w) * rs) - px;
              if (sx1 <= 0 || sx0 >= pw) continue;
              const img = this.images.get("spr:" + sp.file);
              if (!img) continue;
              const sy0 = Math.floor(sp.y * rs) - py0, sh = Math.ceil((sp.y + sp.h) * rs) - Math.floor(sp.y * rs);
              ctx.save();
              if (sp.flip) { ctx.translate(sx0 + (sx1 - sx0), 0); ctx.scale(-1, 1); ctx.drawImage(img, 0, sy0, sx1 - sx0, sh); }
              else ctx.drawImage(img, sx0, sy0, sx1 - sx0, sh);
              ctx.restore();
            }
          });
          const sp = new Sprite(tex);
          sp.label = l.name;
          sp.position.set(px, py0);
          box.addChild(sp);
        }
        continue;
      }
      const img = this.images.get(l.name)!;
      // ô theo pixel nguyên → các ô khít nhau, không hở đường nối
      for (let px = Math.floor(x0 * rs); px < Math.ceil(x1 * rs); px += tilePx) {
        const pw = Math.min(tilePx, Math.ceil(x1 * rs) - px);
        const tex = this.makeTexture(l.name, pw, ph, (ctx) => {
          // 0.102: nhà nền chibi AI của lớp xa / sau (ảnh đã làm mờ sương); biển hiệu vector vẽ đè lên
          for (const sp of l.sprites ?? []) {
            const sx0 = Math.floor(sp.x * rs) - px, sx1 = Math.ceil((sp.x + sp.w) * rs) - px;
            if (sx1 <= 0 || sx0 >= pw) continue;
            const im = this.images.get("spr:" + sp.file);
            if (!im) continue;
            const sy0 = Math.floor(sp.y * rs) - py0, sh = Math.ceil((sp.y + sp.h) * rs) - Math.floor(sp.y * rs);
            ctx.save();
            if (sp.flip) { ctx.translate(sx0 + (sx1 - sx0), 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, sy0, sx1 - sx0, sh); }
            else ctx.drawImage(im, sx0, sy0, sx1 - sx0, sh);
            ctx.restore();
          }
          ctx.drawImage(img, -px, -py0, l.width * rs, H * rs);
        });
        const sp = new Sprite(tex);
        sp.label = l.name;
        sp.position.set(px, py0);
        box.addChild(sp);
      }
    }
    this.drawNearSide(rs);
    this.drawDeco();
    for (const p of this.meta.props) {
      const img = this.images.get("prop:" + p.id)!;
      const pw = Math.ceil(p.w * rs), ph = Math.ceil(p.h * rs);
      const cm = /^canopy_(\d)$/.exec(p.id), cutPx = cm ? Math.round(CANOPY_CUT[Number(cm[1])] * rs) : 0;
      const fullTex = this.makeTexture("prop:" + p.id, pw, ph, (ctx) => ctx.drawImage(img, 0, 0, pw, ph));
      // xe cà phê: mái vải tách riêng, xếp sau lưng người bán (thân quầy + cột vẫn che chân họ)
      const cImg = cm ? this.cartImage(p.id) : img;
      const tex = cutPx ? this.makeTexture("prop:" + p.id + ":low", pw, ph, (ctx) => { ctx.drawImage(cImg, 0, 0, pw, ph); ctx.clearRect(0, 0, pw, cutPx); }) : fullTex;
      const sp = new Sprite(tex);
      sp.label = p.id;
      sp.position.set(Math.round((p.x + (p.stall ? this.stallOff : 0)) * rs), Math.round(p.y * rs));
      sp.zIndex = p.foot;
      this.actors.addChild(sp);
      this.propSprites.push(sp);
      if (cutPx) {
        const top = new Sprite(this.makeTexture("prop:" + p.id + ":top", pw, cutPx, (ctx) => ctx.drawImage(cImg, 0, 0, pw, ph)));
        top.label = p.id + ":top"; top.zIndex = CANOPY_TOP_Z;
        top.position.copyFrom(sp.position); top.visible = sp.visible;
        this.actors.addChild(top);
        this.canopyTops.push({ top, main: sp });
      }
      if (CART2_PROPS.includes(p.id)) {
        const c2 = new Sprite(fullTex);
        c2.label = "cart2:" + p.id;
        c2.zIndex = p.foot;
        this.actors.addChild(c2);
        this.cart2Sprites.push(c2);
      }
    }
    this.placeCart2();
    if (this.cart2Style) this.paintCart2();
    this.applyVariants();
    this.decorTex.clear(); // texture cũ đã huỷ cùng đợt raster trước
    this.buildDecor();

    // nhân vật: chỉ dùng bảng đi bộ chibi; hình khớp vector cũ không nạp nữa
    const f = this.charMeta.faces;
    const tex = new Map<string, CharTextures>();
    for (const c of this.charMeta.chars) tex.set(c.id, { parts: {}, faces: {}, faceCells: f.parts, rs });
    this.buildWalkSheets();
    this.life.setTextures(tex);
    this.placeBrand();
   
    this.placeSpecialBoard();
    this.placeFair();
    this.placeShop();
    this.placeRival();
    this.placeGrowth();
    this.placeNear();
    this.syncNav();
    this.placeExtras();
    this.waiter?.setTextures(tex);
    this.singerView?.setTextures(tex);
    this.rivalKhang?.setTextures(tex);
    this.patrol.setTextures(tex);
    this.staffView.setTextures(tex);
    this.cart2View.setTextures(tex);
    this.pickupView.setTextures(tex);
    const veh = new Map<string, Texture>();
    for (const [id, m] of Object.entries(this.vehMeta)) {
      const im = this.images.get("veh:" + id)!;
      const pw = Math.ceil(m.w * 0.86 * rs), ph = Math.ceil(m.h * 0.86 * rs);
      veh.set(id, this.makeTexture("veh:" + id, pw, ph, (ctx) => ctx.drawImage(im, 0, 0, pw, ph)));
      (m.wheels ?? []).forEach((w, i) => {
        const d = Math.max(4, Math.ceil(2 * w.r / (m.pw ?? m.w) * m.w * 0.86 * rs)), wi = this.images.get("veh:" + id + ":w" + i)!;
        veh.set(id + ":w" + i, this.makeTexture("veh:" + id + ":w" + i, d, d, (ctx) => ctx.drawImage(wi, 0, 0, d, d)));
        const oi = w.over ? this.images.get("veh:" + id + ":o" + i) : undefined;
        if (oi) veh.set(id + ":o" + i, this.makeTexture("veh:" + id + ":o" + i, d, d, (ctx) => ctx.drawImage(oi, 0, 0, d, d)));
      });
    }
    this.traffic.setTextures(veh, this.vehMeta, rs);
    if (this.xeomBike) this.xeomBike.texture = veh.get("moto_park") ?? Texture.EMPTY;   // 0.112.0: ảnh cũ vừa bị huỷ; để lại thì khung hình sau lỗi, phố trống
    this.law.setTextures(tex, veh, this.vehMeta, rs);
    this.signals.setScale(rs);
    this.minds.setScale(rs);
    this.crossing.setScale(rs);
    this.crossers.setTextures(tex);
    const items = new Map<string, Texture>();
    for (const id of [...RECIPES.map((r) => r.id), PASTRY.id, ...SPECIAL_ICONS]) {
      const im = this.images.get("item:" + id)!;
      const px = Math.max(64, Math.ceil(80 * rs));
      items.set(id, this.makeTexture("item:" + id, px, px, (ctx) => ctx.drawImage(im, 0, 0, px, px)));
    }
    this.customers.setTextures(tex, items, rs);
    this.atmo.rebuild(rs);
    this.dirty = true;
  }

  /** Màu điểm ảnh thật trên canvas tại (x, y) CSS px — cho test (kiểm tra không hở nền). */
  samplePixel(x: number, y: number): [number, number, number, number] {
    const r = this.app.renderer as unknown as { gl: WebGL2RenderingContext };
    this.cullView();
    this.app.renderer.render(this.app.stage);
    const gl = r.gl;
    const res = this.app.renderer.resolution;
    const out = new Uint8Array(4);
    gl.readPixels(Math.round(x * res), Math.round(this.app.canvas.height - y * res - 1), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out);
    return [out[0], out[1], out[2], out[3]];
  }
}
