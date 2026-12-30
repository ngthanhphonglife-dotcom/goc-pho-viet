import { CART_DY } from "./stall";
import type { Container } from "pixi.js";
import { WALK_LOOK, Character, type Anim, type CharInfo, type CharTextures, type Rig } from "./Character";
import type { NavGrid, Pt } from "./Nav";
import type { Minds } from "./Minds";
import { CLASSES, pickClass, type PeopleClass } from "../data/classes";
import { CROWD_MAX, ROUTINES, SHELTER, crowdTarget, isNightForWalkers, isRain, slotAt, type Slot, type Wx } from "../data/schedules";

/**
 * Đời sống trên phố.
 * Phase 3: người đứng tại chỗ theo kịch bản lặp, người đi bộ qua lại trên vỉa hè.
 * Phase 14: lịch sinh hoạt theo giờ (đi làm, nghỉ trưa, về nhà), tìm đường khi đổi chỗ, người qua đường tránh vật cản,
 * đám đông theo giờ cao điểm, trời mưa thì che ô / vào mái hiên trú.
 */

const CX = 1080; // phần giữa phố bắt đầu từ đây (xem tools/art/world.py)

interface Stationed { id: string; x: number; y: number; dir: 1 | -1; script: [Anim, number][]; tappable?: boolean }
interface Walker { id: string; x: number; y: number; dir: 1 | -1; speed: number }

const STATIONED: Stationed[] = [
  // chủ quầy đứng sau xe cà phê (chạm vào thì tính là chạm xe cà phê)
  { id: "player", x: CX + 662, y: 1395 + CART_DY, dir: 1, tappable: false, script: [["idle", 4], ["brew", 3.2], ["idle", 2], ["serve", 1.6]] },
  { id: "chutu", x: CX + 180, y: 1436, dir: 1, script: [["fix", 6], ["sit", 2.2], ["fix", 5], ["talk", 2.4], ["wave", 1.4]] },
  { id: "coba", x: CX + 960, y: 1325, dir: -1, script: [["idle", 4], ["wave", 1.8], ["idle", 3], ["talk", 2.6], ["idle", 3], ["wave", 1.6]] },
  { id: "mai", x: CX + 10, y: 1606, dir: 1, script: [["idle", 6], ["talk", 2.2], ["idle", 5], ["wave", 1.4]] },
  // Phase 19: người ở các khu mới (lịch theo giờ trong data/schedules.ts)
  { id: "cosau", x: 4825, y: 1332, dir: 1, script: [["idle", 4], ["wave", 1.8], ["idle", 3], ["talk", 2.4]] },
  { id: "chunam", x: 5090, y: 1332, dir: -1, script: [["idle", 4], ["talk", 2.4], ["idle", 3], ["wave", 1.6]] },
  // 0.101.27: 3 người bán hàng rong mới (chibi)
  { id: "conam", x: 3370, y: 1345, dir: 1, script: [["idle", 4], ["serve", 2.5], ["idle", 3], ["talk", 2.4], ["wave", 1.6]] },
  { id: "chutam", x: 4390, y: 1345, dir: -1, script: [["idle", 4], ["serve", 2.5], ["idle", 3], ["talk", 2.4], ["wave", 1.6]] },
  { id: "comuoi", x: 5360, y: 1340, dir: -1, script: [["idle", 4], ["wave", 1.8], ["idle", 3], ["talk", 2.4], ["serve", 2.5]] },
  { id: "ongbay", x: 6290, y: 1452, dir: 1, script: [["sit", 7], ["talk", 2.6], ["sit", 5]] },
  { id: "bena", x: 6480, y: 1500, dir: -1, script: [["idle", 2.5], ["wave", 1.6], ["idle", 2], ["talk", 2.2]] },
  { id: "anhphong", x: 7900, y: 1316, dir: 1, script: [["idle", 4], ["talk", 2.4], ["idle", 3], ["wave", 1.4]] },
  // 0.35: chú Bảy xe ôm ngồi chờ khách sát lề
  { id: "xeom", x: 428, y: 1782, dir: 1, script: [["idle", 5], ["wave", 1.8], ["idle", 4], ["talk", 2.4]] },
];

/** 0.101.10: mỗi người đứng tại chỗ có câu nói riêng, bật ra khi tới bước "nói" hay "vẫy" trong kịch bản. */
const MURMURS: Record<string, { talk?: string[]; wave?: string[]; fix?: string[] }> = {
  chutu: { talk: ["Xe nào cũng như người, chăm nó nó thương mình.", "Con nhỏ giọng, bác Sáu ngủ trưa.", "Lốp xẹp hả? Cứ đưa chú."], wave: ["Ghé ngồi chơi con!"], fix: ["Cái ốc này lì thiệt…"] },
  coba: { talk: ["Rau cải mới hái sáng nay nè!", "Hôm nay cô để dành ổ bánh mì cho con.", "Trời nóng nhớ uống nước nghen."], wave: ["Ra đây cô gửi trái ổi!", "Ê, ghé tạp hoá cô nè!"] },
  mai: { talk: ["Bản vẽ này mai phải nộp rồi…", "Chị chủ quán ơi, ly mới ngon quá!"], wave: ["Chào chị nè!"] },
  cosau: { talk: ["Gánh rau của má, tươi lắm nghen!", "Chợ hôm nay đông hơn hôm qua."], wave: ["Mời cô chú ghé chợ!"] },
  chunam: { talk: ["Trái cây tươi, ngọt lắm nghen!", "Xoài này chín cây, không ép."], wave: ["Chào buổi sáng!"] },
  conam: { talk: ["Bánh mới ra lò, còn nóng đây!", "Bánh bò, bánh da lợn, cô làm sáng nay."], wave: ["Cô Năm đây, ghé mua bánh nghen!"] },
  chutam: { talk: ["Trà nóng pha sẵn, uống cho ấm bụng.", "Trà này chú nấu từ sáng sớm."], wave: ["Ghé uống ly trà chú Tám nè!"] },
  comuoi: { talk: ["Rau trái hôm nay tươi rói nghen!", "Mua nhiều cô bớt cho."], wave: ["Ghé cô Mười lựa trái cây!"] },
  ongbay: { talk: ["Phố này ngày xưa toàn xe đạp…", "Ván cờ này chắc tui thắng."] },
  bena: { talk: ["Cá hôm nay cắn câu liền à!", "Sông chiều nay êm ghê."], wave: ["Chú ơi, coi nè!"] },
  anhphong: { talk: ["Ánh sáng chiều này đẹp quá.", "Đứng yên, cho tui chụp tấm này."], wave: ["Chào! Ghé coi ảnh nha."] },
  xeom: { talk: ["Đi đâu anh chở, giá phải chăng!", "Trưa nắng, ngồi quán cà phê sướng nhất."], wave: ["Anh ơi, xe ôm không?"] },
};

const WALKERS: Walker[] = [
  { id: "hoang", x: 1250, y: 1762, dir: 1, speed: 112 },
  { id: "lan", x: 2060, y: 1742, dir: -1, speed: 96 },
  { id: "nam", x: 2150, y: 1754, dir: -1, speed: 96 },
  { id: "minh", x: 320, y: 1772, dir: 1, speed: 150 },
];
/** Hình dùng cho người qua đường không tên. */
const CROWD_LOOKS = ["kh_vp1", "kh_vp2", "kh_hs1", "kh_hs2", "kh_ship1", "kh_ship2", "kh_dl1", "kh_dl2", "kh_dl3"];
const MARGIN = 220;
const MOVE_SPEED = 108;

export interface Agent {
  c: Character;
  script?: [Anim, number][];
  step: number;
  left: number;
  speed: number;
  /** nghỉ ở đầu phố trước khi quay lại */
  rest: number;
  /** true = tạm ngưng kịch bản (người chơi đang điều khiển) */
  hold?: () => boolean;
  /** làn đi của người qua đường (y gốc) */
  lane?: number;
  /** Phase 14 — lịch sinh hoạt: khoá ô lịch đang theo, đường đang đi, đích tới, có mặt hay không */
  key?: string;
  path?: Pt[];
  goal?: { x: number; y: number; dir: 1 | -1; script: [Anim, number][]; away: boolean };
  away?: boolean;
  what?: string;
}
interface Passer {
  c: Character; lane: number; speed: number;
  /** 0.42.1: đang dừng lại nghe hát; heard = đã dừng nghe một lần rồi */
  listen?: number; heard?: boolean;
  /** 0.35: tầng lớp và thói quen; t = đếm giờ tới lần làm thói quen kế tiếp; pause = đang dừng lại bao lâu */
  cls?: PeopleClass; t: number; pause: number; buddy?: Passer;
}

export class StreetLife {
  readonly agents: Agent[] = [];
  /** Người qua đường không tên (đám đông theo giờ). */
  readonly crowd: Passer[] = [];
  /** Bật / tắt đám đông (test các phase cũ tắt để kết quả ổn định). */
  crowdEnabled = true;
  /** Phố dài hơn thì người qua đường nhiều hơn tương ứng (Phase 19). */
  crowdScale = 1;
  /** 0.34: độ đông của người qua đường (1 = như các bản trước). */
  calm = 1;
  /** Phase 61: chế độ nhẹ — bớt người qua đường. */
  thin = 1;
  /** Quầy đang lệch bao nhiêu so với chỗ gốc; khách quen ngồi ở quầy đi theo. */
  stallDX = 0;
  setStall(dx: number): void {
    if (dx === this.stallDX) return;
    this.stallDX = dx;
    if (this.synced) this.setClock(this.minute, this.kind, true);
  }
  nav: NavGrid | null = null;
  /** 0.35: bộ óc của cư dân (World gắn). */
  minds: Minds | null = null;
  /** 0.35: người qua đường thuộc các tầng lớp, mỗi nhóm một thói quen (bài kiểm tra cũ tắt đi: hình như cũ). */
  classesOn = true;
  /** 0.35: người đang đứng trên vỉa hè (khách xếp hàng, người đang trò chuyện) — người đi qua phải lách (World cung cấp). */
  obstacles: () => Pt[] = () => [];
  /** 0.101.65: dải đệm phía trước (phía nam) bàn ghế / đồ đặt dưới phố: người qua đường giữ cách xa thêm, không lướt sát chân bàn ghế trông như đi xuyên. */
  pad: { x0: number; y0: number; x1: number; y1: number }[] = [];
  /** Người khác trên vỉa hè (khách đang tới / rời quầy) — để tránh, không đi xuyên (0.37.1). */
  others: () => Character[] = () => [];
  private passerId = 0;
  private minute = 9 * 60;
  private kind: Wx = "sunny";
  private synced = false;
  private crowdTimer = 2;
  private tex: Map<string, CharTextures> | null = null;
  private byId: Map<string, CharInfo>;

  constructor(chars: CharInfo[], private rig: Rig, private layer: Container, public worldWidth: number) {
    const byId = (this.byId = new Map(chars.map((c) => [c.id, c])));
    for (const s of STATIONED) {
      const c = new Character(byId.get(s.id)!, rig);
      c.wx = s.x; c.wy = s.y; c.dir = s.dir;
      c.tappable = s.tappable !== false;
      c.play(s.script[0][0]);
      this.agents.push({ c, script: s.script, step: 0, left: s.script[0][1], speed: 0, rest: 0 });
      layer.addChild(c);
    }
    for (const w of WALKERS) {
      const c = new Character(byId.get(w.id)!, rig);
      c.wx = w.x; c.wy = w.y; c.dir = w.dir;
      c.play("walk");
      this.agents.push({ c, step: 0, left: 0, speed: w.speed, rest: 0, lane: w.y });
      layer.addChild(c);
    }
  }

  setTextures(tex: Map<string, CharTextures>): void {
    this.tex = tex;
    for (const a of this.agents) a.c.setTextures(tex.get(a.c.info.id)!);
    this.applyPlayerLook();
    for (const p of this.crowd) p.c.setTextures(tex.get(p.c.info.id)!);
  }

  /** Người đi dọc vỉa hè phải dừng chờ ở x này không (đèn ở miệng đường nhánh — World cung cấp). */
  gate: ((x: number, dir: 1 | -1) => boolean) | null = null;

  get raining(): boolean { return isRain(this.kind); }

  // ------------------------------------------------------------------ lịch sinh hoạt (Phase 14)

  /**
   * Báo giờ + thời tiết hiện tại. Đổi ô lịch → nhân vật tự đi tới chỗ mới.
   * Giờ nhảy cóc (vào game, sang ngày, test) hoặc snap = true → đặt thẳng vào chỗ, không đi bộ.
   */
  setClock(minute: number, kind: Wx, snap = false): void {
    const jump = !this.synced || Math.abs(minute - this.minute) > 3;
    this.minute = minute;
    this.kind = kind;
    this.synced = true;
    const rain = isRain(kind), night = isNightForWalkers(minute);
    for (const a of this.agents) {
      const id = a.c.info.id;
      const slot = slotAt(id, minute);
      if (slot) {
        const sheltering = rain && !!slot.shelter && !slot.away;
        const key = slot.from + (sheltering ? ":s" : "") + (slot.away ? ":a" : "") + (slot.stall ? ":" + this.stallDX : "");
        if (key !== a.key) { a.key = key; this.assign(a, slot, sheltering, snap || jump); }
      } else if (!a.script) {
        // người qua đường có tên: che ô khi mưa; đêm thì về nhà (đi hết phố rồi ở lại ngoài khung)
        a.c.umbrella = rain;
        if ((snap || jump) && night) { a.c.wx = a.c.dir === 1 ? this.worldWidth + MARGIN + 40 : -MARGIN - 40; a.rest = 3; }
      }
    }
    if ((snap || jump) && !this.crowdEnabled) this.clearCrowd();
  }

  private assign(a: Agent, slot: Slot, sheltering: boolean, snap: boolean): void {
    const id = a.c.info.id, door = ROUTINES[id].door;
    const spot = sheltering ? slot.shelter! : slot;
    const off = slot.stall ? this.stallDX : 0;
    const goal = { x: spot.x + off, y: spot.y, dir: spot.dir, script: sheltering ? SHELTER : slot.script, away: !!slot.away };
    a.what = slot.away ? slot.what : sheltering ? "Trú mưa" : slot.what;
    if (snap || !this.nav) { a.path = undefined; a.goal = undefined; this.arrive(a, goal); return; }
    const c = a.c;
    if (a.away) { c.wx = door.x; c.wy = door.y; this.show(a, true); } // từ nhà bước ra
    const to = goal.away ? door : goal;
    const from = this.nav.free({ x: c.wx, y: c.wy });
    const path = this.nav.findPath(from, this.nav.free(to));
    a.path = [from, ...path, { x: to.x, y: to.y }]; // bước ra chỗ trống trước, rồi mới theo đường đã tìm
    a.goal = goal;
    c.umbrella = this.raining;
  }

  private show(a: Agent, on: boolean): void {
    a.away = !on;
    a.c.visible = on;
    a.c.tappable = on;
  }

  private arrive(a: Agent, g: NonNullable<Agent["goal"]>): void {
    const c = a.c;
    a.path = undefined;
    a.goal = undefined;
    c.umbrella = false;
    if (g.away) { this.show(a, false); return; }
    this.show(a, true);
    c.wx = g.x; c.wy = g.y; c.dir = g.dir;
    a.script = g.script;
    a.step = 0;
    a.left = g.script[0][1];
    c.play(g.script[0][0]);
  }

  /** Đi theo đường đã tìm. Trả về true khi tới nơi. */
  private follow(a: Agent, dt: number): boolean {
    const c = a.c, path = a.path!;
    let move = MOVE_SPEED * c.info.scale * (this.raining ? 1.25 : 1) * dt;
    while (path.length && move > 0) {
      const p = path[0], d = Math.hypot(p.x - c.wx, p.y - c.wy);
      if (d <= move) { c.wx = p.x; c.wy = p.y; move -= d; path.shift(); continue; }
      if (Math.abs(p.x - c.wx) > 2) c.dir = p.x > c.wx ? 1 : -1;
      if (!this.moveTo(c, c.wx + ((p.x - c.wx) / d) * move, c.wy + ((p.y - c.wy) / d) * move)) {
        // 0.37.1: có người chắn: thử bước tránh sang bên một chút, không được thì đứng chờ
        // 0.41.0: bước né không được bước vào vật cản cố định (bàn ghế, quầy, cột…); né xong thì tìm lại đường tới đích
        const ux = (p.x - c.wx) / d, uy = (p.y - c.wy) / d;
        const sx = c.wx + (-uy * 0.8 + ux * 0.3) * move, sy = c.wy + (ux * 0.8 + uy * 0.3) * move;
        const nav = this.nav, wall = (x: number, y: number) => !!nav && nav.blocked(x, y) && !nav.blocked(c.wx, c.wy);
        if (!wall(sx, sy) && !wall(sx + (sx - c.wx) * 6, sy + (sy - c.wy) * 6) && this.moveTo(c, sx, sy)) {
          const goal = path[path.length - 1], np = nav?.findPath({ x: c.wx, y: c.wy }, goal);
          if (np?.length) { path.length = 0; path.push(...np); }
        } else c.play("idle");
      }
      move = 0;
    }
    return path.length === 0;
  }

  /** Bước ngang dx; không bao giờ bước vào trong vật cản cố định (đang ở trong thì được bước ra). Trả về false nếu bị chặn. */
  stepX(c: Character, dx: number): boolean {
    const nav = this.nav, nx = c.wx + dx;
    if (nav && nx > nav.area.x0 && nx < Math.min(nav.area.x1, nav.maxX) && c.wy >= nav.area.y0 && c.wy <= nav.area.y1
      && nav.blocked(nx, c.wy) && !nav.blocked(c.wx, c.wy)) return false;
    if (!this.canStep(c, nx, c.wy)) return false;
    c.wx = nx;
    return true;
  }

  /**
   * 0.37.1: chốt chặn cuối — không bước vào chỗ một người khác đang đứng (bước làm hai người sát lại gần hơn khi đã chạm nhau).
   * Bị chặn liên tục quá 6 giây thì cho qua để không kẹt mãi.
   */
  canStep(c: Character, nx: number, ny: number): boolean {
    const B = c as unknown as { _blk?: number; _blkF?: number };
    for (const b of this.bodies()) {
      if (b.c === c) continue;
      const ax = Math.abs(b.x - nx), ay = Math.abs(b.y - ny);
      if (ax >= 26 || ay >= 13) continue;
      const before = Math.hypot((b.x - c.wx) / 26, (b.y - c.wy) / 13), after = Math.hypot((b.x - nx) / 26, (b.y - ny) / 13);
      if (after >= before) continue;                                  // đang tách ra / đi song song thì được
      if (B._blkF !== this.frame) { B._blk = (B._blk ?? 0) + this.lastDt; B._blkF = this.frame; }
      if ((B._blk ?? 0) > 6) return true;
      return false;
    }
    B._blk = 0;                                                       // 0.39.0: bước được (kể cả bước né sang bên) thì đếm lại từ đầu
    return true;
  }
  /** Đặt chỗ đứng mới (nếu không đè lên người khác). */
  moveTo(c: Character, nx: number, ny: number): boolean {
    if (!this.canStep(c, nx, ny)) return false;
    c.wx = nx; c.wy = ny;
    return true;
  }
  private frame = 0;
  private lastDt = 0.016;

  /** Người đang đi / đứng trên vỉa hè (để người khác tránh, không đi xuyên qua nhau). */
  bodies(): { c: Character; x: number; y: number; dir: number; moving: boolean }[] {
    // vị trí lấy trực tiếp (không lưu đệm) để người vừa bước trong khung này cũng được tính
    const out: { c: Character; x: number; y: number; dir: number; moving: boolean }[] = [];
    for (const p of this.crowd) if (p.c.visible) out.push({ c: p.c, x: p.c.wx, y: p.c.wy, dir: p.c.dir, moving: p.c.anim === "walk" });
    for (const a of this.agents) if (a.lane !== undefined && !a.away && a.c.visible) out.push({ c: a.c, x: a.c.wx, y: a.c.wy, dir: a.c.dir, moving: a.c.anim === "walk" });
    for (const c of this.others()) out.push({ c, x: c.wx, y: c.wy, dir: c.dir, moving: c.anim === "walk" });
    return out;
  }

  /**
   * Người đi dọc phố: gặp vật cản hoặc người phía trước thì lách sang làn trống gần nhất, qua rồi về làn cũ;
   * không còn làn nào trống thì đi chậm theo sau / đứng chờ chứ không đi xuyên (0.37.1).
   * Trả về hệ số tốc độ (0 = đứng chờ, 1 = đi bình thường).
   */
  /** 0.101.103: xe cà phê đứng sát đường nên người qua lại đi vòng phía sau xe và hàng chờ (dải trống trước cửa các tiệm). */
  static readonly DETOUR = { left: 820, right: 1000, y0: 1410, y1: 1490 };
  private behindCart(x: number): boolean { const s = CX + 662 + this.stallDX; return x > s - StreetLife.DETOUR.left && x < s + StreetLife.DETOUR.right; }
  steer(c: Character, lane: number, dt: number): number {
    const nav = this.nav;
    if (!nav) return 1;
    const back = this.behindCart(c.wx), D = StreetLife.DETOUR;
    if (back) lane = D.y0 + (Math.max(0, Math.min(82, lane - 1690)) / 82) * (D.y1 - D.y0);
    const look = 84, ahead = c.wx + c.dir * look;
    const y0 = back || c.wy < 1684 ? Math.max(nav.area.y0, D.y0 - 30) : 1684;   // không lấn vào sát cửa nhà
    const y1 = back && c.wy < 1560 ? D.y1 + 22 : nav.area.y1;                    // 0.110.1: đã ở dải sau xe thì né trong dải đó, không tràn ra lối trước xe của khách
    const inside = (x: number) => x > nav.area.x0 && x < Math.min(nav.area.x1, nav.maxX);
    const obs = this.obstacles().filter((o) => Math.abs(o.x - c.wx) > 0.5 || Math.abs(o.y - c.wy) > 0.5), bodies = this.bodies();   // bỏ chính mình (người đang đi mua đồ cũng nằm trong danh sách)
    // người đứng yên (khách xếp hàng, người trò chuyện) chỉ chắn khi ở phía trước mặt; người đứng sát bên / phía sau không làm mình kẹt (0.37.1)
    const padHit = (x: number, y: number) => this.pad.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1);
    const wall = (x: number, y: number) => (inside(x) && (nav.blocked(x, y) || padHit(x, y))) || obs.some((o) => (o.x - c.wx) * c.dir > 12 && Math.abs(o.x - x) < 44 && Math.abs(o.y - y) < 24);
    // người phía trước trên cùng làn (trong khoảng nhìn tới)
    const person = (y: number, from: number, to: number) => bodies.find((b) => b.c !== c && Math.abs(b.y - y) < 20 && (b.x - c.wx) * c.dir > from && (b.x - c.wx) * c.dir < to);
    const blockedAt = (x: number, y: number) => wall(x, y) || !!person(y, 4, look + 10);
    const free = (y: number) => y >= y0 && y <= y1 && !wall(ahead, y) && !wall(c.wx, y) && !person(y, -30, look + 30);
    let want = lane, speed = 1;
    const W = c as unknown as { _wait?: number; _px?: number; _pt?: number; _side?: number };
    // 0.37.1: đứng mãi một chỗ (hai người đối mặt, kẹt giữa vật cản và người) quá 4 giây thì đổi ý quay lại, không đứng chôn chân
    if (W._px === undefined || Math.abs(c.wx - W._px) > 10) { W._px = c.wx; W._pt = 0; }
    else if ((W._pt = (W._pt ?? 0) + dt) > 4) { c.dir = c.dir === 1 ? -1 : 1; W._pt = 0; W._wait = 0; W._px = c.wx; return 1; }
    const navHit = (x: number, y: number) => inside(x) && y >= nav.area.y0 && y <= nav.area.y1 && (nav.blocked(x, y) || padHit(x, y));
    if (navHit(c.wx, c.wy)) {                                                 // lỡ đứng lẫn trong vật cản: bước ra làn trống gần nhất
      W._wait = 0;
      for (let k = 1; k <= 6; k++) for (const y of [c.wy + k * 26, c.wy - k * 26]) if (y >= y0 && y <= y1 && !navHit(c.wx, y)) { c.wy += Math.sign(y - c.wy) * Math.min(Math.abs(y - c.wy), 90 * dt); return 0; }
      return 1;
    }
    // lỡ chồng lên người khác (người kia vừa bước sang làn mình…): tách ra theo chiều dọc; người kia ở phía trước thì đứng chờ
    const over = bodies.find((b) => b.c !== c && Math.abs(b.x - c.wx) < 22 && Math.abs(b.y - c.wy) < 12);
    if (over) {
      const sy = Math.abs(c.wy - over.y) < 0.5 ? (c.dir === 1 ? 1 : -1) : Math.sign(c.wy - over.y);
      const ny = c.wy + sy * 70 * dt;
      if (ny >= y0 && ny <= y1 && !navHit(c.wx, ny)) c.wy = ny;
      if ((over.x - c.wx) * c.dir >= 0) return 0;
    }
    if (blockedAt(ahead, c.wy) || blockedAt(c.wx + c.dir * 24, c.wy)) {
      want = c.wy;
      let found = false;
      const side = back && c.wy > D.y1 ? -1 : c.dir === 1 ? 1 : -1;   // (đang lên dải sau xe thì né lên trước) hai người đi ngược chiều né về hai phía khác nhau, không cùng né một bên rồi lại đụng
      for (let k = 1; k <= 5 && !found; k++) for (const y of [c.wy + side * k * 26, c.wy - side * k * 26]) if (free(y)) { want = y; found = true; break; }
      if (found) { W._wait = 0; W._side = want; }   // nhớ làn đã chọn để bước hẳn sang, không lướt sát mép vật cản
      else {
        const p = person(c.wy, 4, look + 10), gap = p ? Math.abs(p.x - c.wx) : 999;
        const w = (W._wait ?? 0) + dt;
        W._wait = w;
        if (!p || wall(ahead, c.wy) || wall(c.wx + c.dir * 24, c.wy)) {
          speed = 0;                                                           // vật cản cố định: đứng chờ có làn trống, lâu quá thì quay lại
          if (w > 8) { c.dir = c.dir === 1 ? -1 : 1; W._wait = 0; }
        } else if (p.moving && p.dir === c.dir) speed = gap < 44 ? 0 : 0.6;   // cùng chiều: đi chậm theo sau, không chồng lên
        else if (w < 3) speed = 0;                                             // người đứng / đi ngược chiều: đứng chờ
        else {                                                                 // chờ lâu: bước sang làn bên cạnh (kể cả đang có người ở xa)
          for (const y of [c.wy + side * 26, c.wy - side * 26]) if (y >= y0 && y <= y1 && !wall(ahead, y) && !wall(c.wx, y) && !person(y, -20, 40)) { want = y; break; }
          speed = want !== c.wy ? 0.5 : 0;
        }
      }
    } else {
      W._wait = 0;
      if (wall(ahead, lane) || wall(c.wx, lane) || wall(c.wx - c.dir * 45, lane) || person(lane, -30, look + 30)) want = W._side !== undefined && free(W._side) ? W._side : c.wy; // còn đi ngang vật cản → giữ làn đã chọn
      else W._side = undefined;
    }
    const dy = want - c.wy;
    if (Math.abs(dy) > 0.5) { const ny = c.wy + Math.sign(dy) * Math.min(Math.abs(dy), 90 * dt); if (!navHit(c.wx, ny) && this.canStep(c, c.wx, ny)) c.wy = ny; }
    // đang né vật cản cố định ngay trước mặt: bước ngang trước, gần như không tiến tới (không lướt qua góc vật cản)
    if (want !== c.wy && wall(c.wx + c.dir * 34, c.wy)) speed = Math.min(speed, 0.1);
    return speed;
  }

  // ------------------------------------------------------------------ đám đông

  private clearCrowd(): void {
    for (const p of this.crowd) { this.minds?.remove(p.c); this.layer.removeChild(p.c); p.c.destroy({ children: true }); }
    this.crowd.length = 0;
  }

  /** Thêm một người qua đường ở đầu phố (test có thể gọi trực tiếp). */
  spawnPasser(fromLeft = Math.random() < 0.5, clsId?: string, buddyOf?: Passer): Passer | null {
    if (!this.tex || (!buddyOf && this.crowd.length >= Math.round(CROWD_MAX * this.crowdScale * this.calm * this.thin))) return null;
    const cls = this.classesOn ? (buddyOf?.cls ?? (clsId ? CLASSES.find((k) => k.id === clsId) : undefined) ?? pickClass(this.minute)) : undefined;
    const pool = cls ? cls.looks : CROWD_LOOKS;
    // 0.101.1: tránh hai người cùng một hình đang có mặt trên phố (cùng bảng ảnh đi bộ cũng tính là trùng)
    const same = (a: string, b: string) => a === b || (WALK_LOOK[a] !== undefined && WALK_LOOK[a] === WALK_LOOK[b]);
    let look = pool[Math.floor(Math.random() * pool.length)];
    // 0.101.11: tránh trùng cả với dân có tên / khách xếp hàng đang hiện trên cùng lớp (không chỉ người qua đường)
    // 0.101.91: chọn thẳng trong các hình chưa có mặt (không bốc ngẫu nhiên 10 lần); cặp đi chung cũng phải khác hình nhau; hết hình khác thì không thêm người
    const seen: Character[] = [];
    for (const ch of this.layer.children) if (ch instanceof Character && ch.visible) seen.push(ch);
    const fresh = pool.filter((l) => !seen.some((o) => same(o.info.id, l)) && !(buddyOf && same(buddyOf.c.info.id, l)));
    if (fresh.length) look = fresh[Math.floor(Math.random() * fresh.length)];
    else if (!clsId) return null;   // người được gọi đích danh (khách du lịch, đồng nát…) vẫn được sinh dù hết hình khác
    const c = new Character(this.byId.get(look)!, this.rig);
    c.tappable = false;
    c.dir = fromLeft ? 1 : -1;
    c.wx = fromLeft ? -MARGIN + 40 : this.worldWidth + MARGIN - 40;
    let lane = 1690 + Math.floor(Math.random() * 4) * 26;
    // 0.101.29: đi cặp cách nhau 96 (trước 46: hai bé chồng đầu lên nhau)
    if (buddyOf) { lane = buddyOf.lane >= 1742 ? buddyOf.lane - 26 : buddyOf.lane + 26; c.wx = buddyOf.c.wx - buddyOf.c.dir * 96; c.dir = buddyOf.c.dir; }
    c.wy = lane;
    // 0.37.1: không xuất hiện chồng lên người vừa vào phố trước đó (lùi ra ngoài thêm một chút)
    if (!buddyOf) for (let k = 0; k < 8 && this.crowd.some((o) => Math.abs(o.c.wx - c.wx) < 40 && Math.abs(o.c.wy - c.wy) < 14); k++) c.wx += fromLeft ? -50 : 50;
    c.setTextures(this.tex.get(look)!);
    c.play("walk");
    c.umbrella = this.raining;
    this.layer.addChild(c);
    const speed = buddyOf ? buddyOf.speed : cls ? cls.speed[0] + Math.random() * (cls.speed[1] - cls.speed[0]) : 92 + Math.random() * 40;
    const p: Passer = { c, lane, speed, cls, t: 6 + Math.random() * 14, pause: 0 };
    this.crowd.push(p);
    const m = this.minds?.add("p" + ++this.passerId, c, false);
    // người vội (đi ca, giao hàng) và người đang nghe điện thoại thì không dừng lại tán gẫu; người đi rao thì lo việc của mình
    if (m && cls && cls.habit !== "group" && cls.habit !== "stroll" && cls.habit !== "photo") { m.needs.social = 0; m.cool = 9999; }
    if (buddyOf) { p.buddy = buddyOf; buddyOf.buddy = p; }
    else if (cls?.habit === "group" && Math.random() < 0.55) this.spawnPasser(fromLeft, undefined, p); // đi thành cặp
    return p;
  }

  /** Thói quen của từng tầng lớp. Trả về true nếu người này đang dừng lại làm việc riêng. */
  private habit(p: Passer, dt: number): boolean {
    const cls = p.cls, c = p.c;
    if (!cls) return false;
    if (p.pause > 0) { p.pause -= dt; return true; }
    if (p.buddy && !this.crowd.includes(p.buddy)) p.buddy = undefined;
    // đi cặp: người đi sau chờ bạn mình khi bạn dừng lại
    if (p.buddy && p.buddy.pause > 0) { c.play("idle"); return true; }
    p.t -= dt;
    if (p.t > 0) return false;
    const say = (s: string, sec: number) => { const m = this.minds?.of(c); if (m && this.minds) this.minds.speak(m, s, sec); };
    const onScreen = c.wx > 0 && c.wx < this.worldWidth;
    if (cls.habit === "photo") { p.t = 18 + Math.random() * 20; if (onScreen) { p.pause = 3; c.play("idle"); say("Chụp một tấm làm kỷ niệm!", 2.6); return true; } }
    else if (cls.habit === "call") { p.t = 10 + Math.random() * 8; if (onScreen) { say(cls.lines![Math.floor(Math.random() * cls.lines!.length)], 2.8); if (Math.random() < 0.35) { p.pause = 2.5; c.play("idle"); return true; } } }
    else if (cls.habit === "sell") {
      p.t = 9 + Math.random() * 8;
      if (onScreen) {
        // gặp người thì dừng lại mời
        const near = [...this.crowd.map((q) => q.c), ...this.agents.filter((a) => !a.away && a.c.visible).map((a) => a.c)].find((o) => o !== c && Math.abs(o.wx - c.wx) < 110 && Math.abs(o.wy - c.wy) < 90);
        if (near) { p.pause = 3; c.dir = near.wx > c.wx ? 1 : -1; c.play("talk"); say("Mua xôi ăn sáng không con?", 2.8); return true; }
        say(cls.lines![Math.floor(Math.random() * cls.lines!.length)], 2.6);
      }
    } else if (cls.habit === "phone") { p.t = 14 + Math.random() * 14; if (onScreen && cls.lines && Math.random() < 0.6) say(cls.lines[Math.floor(Math.random() * cls.lines.length)], 2.4); }
    else p.t = 30;
    return false;
  }

  /** Bỏ một người qua đường (đã lên xe ôm…). */
  dropPasser(p: Passer): void {
    const i = this.crowd.indexOf(p);
    if (i < 0) return;
    if (p.buddy) p.buddy.buddy = undefined;
    this.layer.removeChild(p.c); p.c.destroy({ children: true }); this.crowd.splice(i, 1);
  }

  private updateCrowd(dt: number): void {
    if (!this.crowdEnabled) { if (this.crowd.length) this.clearCrowd(); return; }
    this.crowdTimer -= dt;
    if (this.crowdTimer <= 0) {
      this.crowdTimer = 1.5 + Math.random() * 2.5;
      if (this.crowd.length < Math.round(crowdTarget(this.minute, this.kind) * this.crowdScale * this.calm * this.thin)) this.spawnPasser();
    }
    const rain = this.raining;
    for (let i = this.crowd.length - 1; i >= 0; i--) {
      const p = this.crowd[i], c = p.c;
      c.umbrella = rain;
      // 0.42.1: đi ngang sân khấu lúc đang hát thì nhiều người dừng lại nghe một lúc
      if (p.listen && p.listen > 0) { p.listen -= dt; c.play("idle"); c.update(dt); continue; }
      const pf = this.performer;
      if (pf && !p.heard && Math.abs(c.wx - pf.x) < 240 && Math.abs(c.wy - pf.y) < 260) {
        p.heard = true;
        if (Math.random() < 0.6) { p.listen = 4 + Math.random() * 4; c.dir = pf.x > c.wx ? 1 : -1; c.play("idle"); c.update(dt); continue; }
      }
      if (this.minds?.drive(c, dt, p.lane)) { c.update(dt); continue; }
      if (this.habit(p, dt)) { c.update(dt); continue; }
      if (this.gate?.(c.wx, c.dir)) { c.play("idle"); c.update(dt); continue; }
      const f = this.steer(c, p.lane, dt);
      c.play(f > 0 ? "walk" : "idle");
      if (!this.stepX(c, c.dir * p.speed * c.info.scale * (rain ? 1.25 : 1) * dt * f)) c.play("idle");
      c.update(dt);
      if ((c.dir === 1 && c.wx > this.worldWidth + MARGIN) || (c.dir === -1 && c.wx < -MARGIN)) {
        if (p.buddy) p.buddy.buddy = undefined;
        this.minds?.remove(c);
        this.layer.removeChild(c);
        c.destroy({ children: true });
        this.crowd.splice(i, 1);
      }
    }
  }

  // ------------------------------------------------------------------ mỗi khung hình

  /** 0.42.1: người đang biểu diễn trên sân khấu nhỏ (Lan hát buổi tối) — đứng yên tại chỗ, bỏ qua lịch sinh hoạt. */
  performer: { id: string; x: number; y: number } | null = null;
  private performing = new Set<Agent>();
  /** Phase 41: cư dân đang phụ quán (đứng ở xe cà phê). */
  hidden = new Set<string>();
  private hiding = new Set<Agent>();

  update(dt: number): void {
    this.frame++; this.lastDt = dt;
    const night = isNightForWalkers(this.minute), rain = this.raining;
    for (const a of this.agents) {
      const c = a.c;
      if (this.performer && c.info.id === this.performer.id && !c.talkMode) {
        this.performing.add(a);
        c.visible = true; c.tappable = true; c.umbrella = false;
        c.wx = this.performer.x; c.wy = this.performer.y; c.dir = 1;
        c.play("talk"); c.update(dt);
        continue;
      }
      // Phase 41: người có tên đang đứng quầy phụ bán (Mai) thì ẩn khỏi lịch sinh hoạt, hiện ở cạnh xe
      if (this.hidden.has(c.info.id) && !c.talkMode) { this.hiding.add(a); c.visible = false; c.tappable = false; continue; }
      if (this.hiding.has(a)) { this.hiding.delete(a); c.visible = !a.away; c.tappable = !a.away; }
      if (this.performing.has(a)) {
        this.performing.delete(a); c.visible = !a.away; c.tappable = !a.away; c.play("idle");
        // hát xong: đang dở đường thì tìm lại đường từ sân khấu (không đi thẳng xuyên vật cản)
        if (a.path && a.goal && this.nav) { const from = this.nav.free({ x: c.wx, y: c.wy }); a.path = [from, ...this.nav.findPath(from, this.nav.free(a.goal))]; }
      }
      if (a.away) continue;
      if (c.talkMode) {
        // đang trò chuyện với người chơi: đứng lại, ngưng kịch bản
        if (!a.script || a.path) c.play("idle");
        else if (c.anim === "wave" || c.anim === "talk" || c.anim === "serve" || c.anim === "brew") c.play("idle");
      } else if (a.path && a.goal) {
        // đang đổi chỗ theo lịch
        if (c.reacting > 0) c.play("idle");
        else { c.play("walk"); if (this.follow(a, dt)) this.arrive(a, a.goal); }
      } else if (a.script && a.hold?.()) {
        // người chơi đang điều khiển nhân vật này
      } else if (a.script) {
        a.left -= dt;
        if (a.left <= 0) {
          a.step = (a.step + 1) % a.script.length;
          a.left = a.script[a.step][1];
          c.play(a.script[a.step][0]);
          const lines = MURMURS[c.info.id]?.[a.script[a.step][0] as "talk" | "wave" | "fix"];
          const mm = this.minds?.of(c);
          if (lines && mm && this.minds && c.visible && Math.random() < 0.8) this.minds.speak(mm, lines[Math.floor(Math.random() * lines.length)], Math.min(2.6, a.left + 0.8));
        }
      } else if (c.reacting > 0) {
        c.play("idle");                       // dừng lại chào khi được chạm
      } else if (a.rest > 0) {
        if (!night) { a.rest -= dt; if (a.rest <= 0) c.dir = c.dir === 1 ? -1 : 1; } // đêm: ở nhà, sáng mới ra
      } else {
        if (this.minds?.drive(c, dt, a.lane ?? c.wy)) { c.update(dt); continue; } // 0.35: đang trò chuyện / đi mua đồ / ghé quầy
        if (this.gate?.(c.wx, c.dir)) { c.play("idle"); c.update(dt); continue; } // chờ đèn ở miệng đường nhánh
        const f = a.lane !== undefined ? this.steer(c, a.lane, dt) : 1;
        c.play(f > 0 ? "walk" : "idle");
        if (!this.stepX(c, c.dir * a.speed * c.info.scale * (rain ? 1.25 : 1) * dt * f)) c.play("idle");
        if ((c.dir === 1 && c.wx > this.worldWidth + MARGIN) || (c.dir === -1 && c.wx < -MARGIN)) a.rest = 2 + Math.random() * 4;
      }
      c.update(dt);
    }
    this.updateCrowd(dt);
  }

  /** Nhân vật tại toạ độ phố (ưu tiên người đứng gần camera hơn). */
  characterAt(wx: number, wy: number): Character | null {
    let best: Character | null = null;
    for (const { c } of this.agents) {
      if (!c.tappable) continue;
      const s = c.size;
      const top = c.wy - (c.anim === "sit" || c.anim === "fix" ? 270 : 315) * s;
      if (Math.abs(wx - c.wx) <= 62 * s && wy <= c.wy + 6 && wy >= top && (!best || c.wy > best.wy)) best = c;
    }
    return best;
  }

  agent(id: string): Agent | undefined {
    if (id === "player") return this.agents[0]; // chủ quầy luôn là người đầu tiên (hình có thể là player hoặc player_f)
    return this.agents.find((a) => a.c.info.id === id);
  }

  /** Bộ hình của chủ quầy: "player" (nam) hoặc "player_f" (nữ). */
  playerLook = "player";
  setPlayerLook(id: string): void { this.playerLook = this.byId.has(id) ? id : "player"; this.applyPlayerLook(); }
  private applyPlayerLook(): void {
    const me = this.agents[0]?.c, info = this.byId.get(this.playerLook), t = this.tex?.get(this.playerLook);
    if (me && info && t && (me.info.id !== this.playerLook || true)) me.setLook(info, t);
  }

  /** Người đứng tại chỗ (trừ chủ quầy) — là vật cản trên vỉa hè. */
  stationedSpots(): { x: number; y: number }[] {
    return this.agents.filter((a, i) => a.script && i !== 0).map((a) => ({ x: a.c.wx, y: a.c.wy }));
  }

  get(id: string): Character | undefined {
    return this.agents.find((a) => a.c.info.id === id)?.c;
  }

  /** Ảnh chụp trạng thái — cho test. */
  snapshot() {
    return this.agents.map(({ c, script, away, what, path }) => ({
      id: c.info.id, name: c.info.name, x: c.wx, y: c.wy, dir: c.dir, anim: c.anim, face: c.faceShown, z: c.zIndex,
      stationed: !!script, reacting: c.reacting > 0, pose: { ...c.pose }, parts: Object.keys(c.info.parts).length, inLayer: c.parent === this.layer,
      away: !!away, what: what ?? "", moving: !!path, umbrella: c.umbrellaShown, brolly: c.usesUmbrella,
    }));
  }

  crowdSnapshot() {
    return this.crowd.map(({ c, lane, cls, pause, buddy }) => ({ id: c.info.id, x: c.wx, y: c.wy, lane, dir: c.dir, umbrella: c.umbrellaShown, brolly: c.usesUmbrella, cls: cls?.id ?? null, habit: cls?.habit ?? null, paused: pause > 0, buddy: !!buddy }));
  }
}
