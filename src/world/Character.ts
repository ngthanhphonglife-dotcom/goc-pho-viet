import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";

/** Ảnh mới chưa có dáng ngồi: cắt nửa thân trên của khung đứng để ngồi (không phải vẽ lại hình vector cũ). Cache theo texture. */
const SEAT_CROP = new WeakMap<Texture, Texture>();
const SEAT_KEEP = 0.62;
const SHIN_CROP = new Map<Texture, Map<number, Texture>>();
/** Phần dưới (cẳng chân + giày) của khung đứng, dùng cho dáng ngồi. */
function sitShinTexture(t: Texture, frac: number): Texture {
  let m = SHIN_CROP.get(t);
  if (!m) { m = new Map(); SHIN_CROP.set(t, m); }
  let c = m.get(frac);
  if (!c) { const f = t.frame, h = Math.round(f.height * frac); c = new Texture({ source: t.source, frame: new Rectangle(f.x, f.y + f.height - h, f.width, h) }); m.set(frac, c); }
  return c;
}
function seatTexture(t: Texture): Texture {
  let c = SEAT_CROP.get(t);
  if (!c) { const f = t.frame; c = new Texture({ source: t.source, frame: new Rectangle(f.x, f.y, f.width, Math.round(f.height * SEAT_KEEP)) }); SEAT_CROP.set(t, c); }
  return c;
}

/**
 * Nhân vật có khớp (Phase 3): ghép từ các bộ phận vector, chuyển động bằng xương — không dùng ảnh từng khung,
 * nên mượt ở mọi tốc độ khung hình và sắc nét ở mọi màn hình.
 */

export interface PartCell { x: number; y: number; w: number; h: number; px: number; py: number }
export interface Rig { hipX: number; hipY: number; knee: number; torsoY: number; shoulderX: number; shoulderY: number; headY: number; hand: number; height: number }
export interface CharInfo { id: string; name: string; role: string; file: string; w: number; h: number; scale: number; parts: Record<string, PartCell> }
export interface CharTextures { parts: Record<string, Texture>; faces: Record<string, Texture>; faceCells: Record<string, PartCell>; rs: number }

/** Đi bộ nhìn ngang bằng ảnh AI (Phase 87): dải 6 khung; body = chiều cao thân trong khung (px). */
export interface WalkSheet { frames: Texture[]; body: number; h: number; /** đầu nhân vật ở từng khung: [lệch ngang so với giữa khung, y đỉnh đầu] */ head?: [number, number][]; /** khung chân khép nhất: dùng làm dáng đứng khi đứng yên / nói chuyện */ stand: number; /** dáng riêng (nói, vẫy, ngồi, bưng ly, sửa xe) cùng tỉ lệ với khung đi bộ */ poses?: Record<string, Texture>; /** màu đùi / cẳng chân / giày lấy từ khung đứng (vẽ chân gập khi ngồi) */ legs?: { thigh: number; shin: number; shoe: number } }
/** 0.115.0: dù cầm tay cùng nét với nhân vật (tools/art/umbrella.py): sáu màu tán, cán, tay cầm (tay trần / áo dài tay). Đơn vị là px của khung đi bộ. */
export interface BrollyArt { canopies: Texture[]; shaft: Texture; bare: Texture; sleeve: Texture }
/** Nón lá, mũ bảo hiểm, hoặc tay đang bận (đẩy xe, bưng hàng, chống gậy, cầm bóng bay) thì không cầm dù. */
const NO_BROLLY = new Set(["chunam", "cosau", "fruit", "csgt", "dienluc", "pccc", "shipper", "shipper_o", "shipper_b", "worker", "worker_b", "xeom", "granny", "bena"]);
const LONG_SLEEVE = new Set(["office", "office_b", "doctor"]);
/** Nhân vật (id) → bảng đi bộ ảnh. */
export const WALK_LOOK: Record<string, string> = {
  tam: "tam", hanh: "hanh", player: "ban_nam", player_f: "ban_nu", mai: "mai", khang: "khang", xeom: "xeom", cosau: "cosau", ongbay: "ongbay", bena: "bena", anhphong: "anhphong", dienluc: "dienluc", pccc: "pccc", kh_dl1: "dulich", chunam: "chunam", dongnat: "dongnat", chutu: "chutu", coba: "coba", cn1: "worker", cn2: "worker_b", nam: "boy", kh_hs1: "boy_b", lan: "girl", kh_hs2: "girl_b", sv1: "boy_b", sv2: "girl_b",
  minh: "shipper", kh_ship1: "shipper_o", kh_ship2: "shipper_b", hoang: "office", kh_vp1: "office_b", kh_vp2: "office", doanhnhan: "office_b", dichin: "fruit",
  kh_dl2: "chutu_b", csgt: "csgt", congan: "police", tratu: "inspector", qltt: "inspector", yte: "doctor", banxoi: "granny", kh_dl3: "mother", chutam: "chutam", comuoi: "comuoi", conam: "conam",
};

export type Anim = "idle" | "walk" | "brew" | "serve" | "sit" | "fix" | "wave" | "talk";
export type Expression = "normal" | "happy" | "surprised" | "talk" | "sad";

/** Tỉ lệ chung của nhân vật so với phố (cân lại sau Phase 8: nhỏ hơn để không che xe cà phê). */
export const CHAR_SCALE = 0.78;

export class Character extends Container {
  /** Bảng đi bộ ảnh theo tên bảng (World nạp lại mỗi lần raster). */
  static walkSheets = new Map<string, WalkSheet>();
  private walkS = new Sprite();
  /** 0.101.91: chân gập (đùi ngang, cẳng chân thẳng xuống, giày) vẽ dưới nửa thân trên khi ngồi. */
  private sitLegs = new Graphics();
  private sitKey = "";
  private sitShin = new Sprite();
  /** 0.101.11: ô và ly cầm tay vẽ đè lên ảnh đi bộ (trước đây có ô / ly là đổi sang hình cũ → nhấp nháy cũ-mới). */
  private overHolder = new Container();
  private cupHolder = new Container();
  /** Bước dặm chân tại chỗ khi đứng chờ (visual): x lệch, thời gian còn lại, hướng nhìn tạm. */
  private fid = { t: 0, dur: 0.9, from: 0, to: 0, face: 1 as 1 | -1, hold: 0, x: 0 };
  private fidgetIn = 2 + Math.random() * 4;
  readonly info: CharInfo;
  /** Tỉ lệ thật trên phố (học sinh nhỏ hơn người lớn). */
  get size(): number { return this.info.scale * CHAR_SCALE; }
  /** Đứng trong xe cà phê: thu nhỏ chút (kVis) và hạ xuống (dyVis, đơn vị thiết kế) để đầu nằm gọn dưới mái vải, không đè lên mái. */
  kVis = 1;
  dyVis = 0;
  /** 0.101.102: xa thì nhỏ, gần thì to (sát chân nhà 0,92 → mép đường 1,06). Người đứng trong xe / ki-ốt (kVis 0,8) giữ nguyên cỡ. */
  get depthK(): number {
    const y = Math.max(1320, Math.min(1800, this.wy)), d = y < 1560 ? 0.92 + (y - 1320) / 240 * 0.08 : 1 + (y - 1560) / 240 * 0.06;
    return 1 + (d - 1) * Math.max(0, Math.min(1, (this.kVis - 0.8) / 0.2));
  }
  /** Vị trí chân trên phố (đơn vị thiết kế). */
  wx = 0;
  wy = 0;
  /** 1 = nhìn phải, -1 = nhìn trái. */
  dir: 1 | -1 = 1;
  anim: Anim = "idle";
  expression: Expression = "normal";
  tappable = true;
  /** Đang trò chuyện với người chơi: "speak" = đang nói (động tác nói), "listen" = đứng nghe. null = bình thường. */
  talkMode: "speak" | "listen" | null = null;
  /** Thời gian còn lại của phản ứng khi được chạm (vẫy tay, vui). */
  reacting = 0;
  /** Góc hiện tại của các khớp (rad) — cho test. */
  pose = { thighF: 0, thighB: 0, shinF: 0, shinB: 0, armF: 0, armB: 0, lean: 0, bob: 0, drop: 0 };

  private t = Math.random() * 10;
  private seatedMem = false;
  private blinkIn = 1 + Math.random() * 3;
  private blink = 0;
  private body = new Container();
  private upperBack = new Container();
  private upperFront = new Container();
  private legF = new Container();
  private legB = new Container();
  private shinF = new Container();
  private shinB = new Container();
  private armF = new Container();
  private armB = new Container();
  private headC = new Container();
  private face = new Sprite();
  private shadow = new Graphics();
  /** Dù: cán và tay cầm nằm sau người, tán nằm trước. */
  static brollyArt: BrollyArt | null = null;
  private brollyBack = new Container();
  private brollyShaft = new Sprite();
  private brollyArm = new Sprite();
  private brollyTop = new Sprite();
  private brollyHue = Math.floor(Math.random() * 6);
  /** Đang che ô (trời mưa — Phase 14). */
  umbrella = false;
  /** Cộng thêm vào lớp vẽ (khách ngồi ghế phải nằm trên ghế/bàn phía sau họ). */
  zBias = 0;
  /** Lớp vẽ tối thiểu (khách ngồi: nằm trước ghế/bàn họ ngồi). 0 = không dùng. */
  zFloor = 0;
  /** Hạ thêm người ngồi xuống mặt ghế (đơn vị nhân vật) — hông chạm đúng mặt ghế. */
  seatLower = 0;
  /** 0.42: ly cầm trên tay — 0 không, 1 ly thường, 2 ly in tên quán. */
  cup = 0;
  private cupG = new Graphics();
  private cupKind = 0;
  private sprites: { s: Sprite; part: string }[] = [];
  /** Phase 68: đi thẳng ra / vào màn hình (quay mặt ra trước): hai chân dạng hai bên, bước nhấc chân, tay đánh nhẹ. */
  front = false;
  /** Phase 68: đi ngược vào trong (quay lưng): hiện đầu nhìn từ sau, ẩn mặt và kính. */
  back = false;
  private headFront: Sprite | null = null;
  private headBack: Sprite | null = null;
  private glassesS: Sprite | null = null;
  private torsoFront: Sprite | null = null;
  private torsoBack: Sprite | null = null;
  private packBack: Sprite | null = null;
  private packFront: Sprite | null = null;
  private tex: CharTextures | null = null;

  constructor(info: CharInfo, private rig: Rig) {
    super();
    this.info = info;
    this.label = "char:" + info.id;
    const r = rig;
    const mk = (part: string, parent: Container) => {
      const s = new Sprite();
      this.sprites.push({ s, part });
      parent.addChild(s);
      return s;
    };
    this.shadow.ellipse(0, 0, 60, 11).fill({ color: 0x000000, alpha: 0.16 });
    this.addChild(this.shadow, this.body);
    this.walkS.visible = false;
    this.addChild(this.brollyBack, this.sitShin, this.sitLegs, this.walkS);
    this.sitLegs.visible = false; this.sitShin.visible = false;
    this.addChild(this.overHolder, this.cupHolder);
    // thứ tự vẽ: đồ đeo lưng, tay sau → chân sau, chân trước → thân, đầu, mặt, kính → tay trước (+ đồ cầm)
    this.body.addChild(this.upperBack, this.legB, this.legF, this.upperFront);
    if (info.parts.back) this.packBack = mk("back", this.upperBack), this.packBack.position.set(0, r.torsoY);
    this.upperBack.addChild(this.armB);
    mk("arm", this.armB);
    for (const [leg, shin] of [[this.legB, this.shinB], [this.legF, this.shinF]] as const) {
      mk("thigh", leg);
      leg.addChild(shin);
      shin.position.set(0, r.knee);
      mk("shin", shin);
    }
    this.torsoFront = mk("torso", this.upperFront);
    this.torsoFront.position.set(0, r.torsoY);
    if (info.parts.torsoback) { this.torsoBack = mk("torsoback", this.upperFront); this.torsoBack.position.set(0, r.torsoY); this.torsoBack.visible = false; }
    // quay lưng: ba lô / đồ đeo lưng hiện phía trước thân
    if (info.parts.back) { this.packFront = mk("back", this.upperFront); this.packFront.position.set(0, r.torsoY); this.packFront.visible = false; }
    this.upperFront.addChild(this.headC);
    this.headFront = mk("head", this.headC);
    if (info.parts.headback) { this.headBack = mk("headback", this.headC); this.headBack.visible = false; }
    this.headC.addChild(this.face);
    if (info.parts.glasses) this.glassesS = mk("glasses", this.headC);
    this.upperFront.addChild(this.armF);
    mk("arm", this.armF);
    if (info.parts.hand) mk("hand", this.armF).position.set(0, r.hand);
    // khớp: thân trên xoay quanh hông
    this.upperBack.pivot.set(0, r.torsoY);
    this.upperFront.pivot.set(0, r.torsoY);
    this.armB.position.set(-r.shoulderX, r.shoulderY);
    this.armF.position.set(r.shoulderX, r.shoulderY);
    this.headC.position.set(0, r.headY);
    // dù che mưa: chỉ hiện khi umbrella = true (đặt vị trí ở placeBrolly)
    this.brollyShaft.anchor.set(24 / 60, 318 / 420);
    this.brollyArm.anchor.set(0.5, 130 / 420);
    this.brollyTop.anchor.set(0.5, 124 / 142);
    this.brollyBack.addChild(this.brollyShaft, this.brollyArm);
    this.overHolder.addChild(this.brollyTop);
    this.brollyBack.visible = this.brollyTop.visible = false;
    this.applyPose(0);
  }

  /** 0.42: vẽ ly cầm tay (gắn vào tay trước nên đung đưa theo bước đi). */
  private drawCup(): void {
    this.cupKind = this.cup;
    const g = this.cupG, y = this.rig.hand + 6;
    g.clear();
    if (!this.cup) return;
    if (!g.parent) this.armF.addChild(g);
    g.moveTo(-15, y - 30).lineTo(15, y - 30).lineTo(11, y + 12).lineTo(-11, y + 12).closePath().fill(0xfffaf0).stroke({ width: 5, color: 0x4b2e2e, join: "round" });
    g.rect(-13, y - 14, 26, 12).fill(this.cup === 2 ? 0xa6192e : 0xb5793f);
    g.roundRect(-18, y - 38, 36, 10, 4).fill(0x6b4a3a).stroke({ width: 4, color: 0x4b2e2e });
    if (this.cup === 2) g.circle(0, y - 8, 3.5).fill(0xffe08a);
  }
  get cupShown(): number { return this.cupG.visible ? this.cup : 0; }

  /** Ô có đang hiện không (cho test). */
  get umbrellaShown(): boolean { return this.brollyTop.visible; }
  /** Đang che dù thì bong bóng trên đầu phải nằm cao hơn tán dù (đơn vị phố). */
  get brollyLift(): number { return this.umbrellaShown ? 114 * this.size : 0; }
  /** Đội nón lá, mũ bảo hiểm hay tay đang bận thì đi mưa không cầm dù. */
  get usesUmbrella(): boolean { return !NO_BROLLY.has(WALK_LOOK[this.info.id] ?? ""); }
  /** Đặt dù theo đầu ở khung đang hiện; mọi số là px của khung đi bộ, đã tính theo hướng nhìn (scale.x âm khi quay trái). */
  private placeBrolly(ws: WalkSheet, frame: number, k: number, face: number, t: number): void {
    const art = Character.brollyArt, look = WALK_LOOK[this.info.id] ?? "";
    if (!art) return;
    const heads = ws.head, hx = heads ? heads.reduce((n, h) => n + h[0], 0) / heads.length : 0, top = -ws.h + (heads?.[frame]?.[1] ?? 0);
    const long = LONG_SLEEVE.has(look), arm = long ? art.sleeve : art.bare, fist = long ? [57, -32] : [53, -36];
    const handX = hx + 74, handY = -214 + (heads?.[frame]?.[1] ?? 0), tipX = hx + 14 + 3 * Math.sin(t * 1.7), tipY = top - 120;
    const lean = Math.atan2(handX - tipX, handY - tipY);
    this.brollyShaft.texture = art.shaft; this.brollyArm.texture = arm; this.brollyTop.texture = art.canopies[this.brollyHue % art.canopies.length];
    this.brollyShaft.position.set(handX, handY); this.brollyShaft.rotation = -lean;
    this.brollyArm.position.set(handX - fist[0], handY - fist[1]);
    this.brollyTop.position.set(tipX, top - 22); this.brollyTop.rotation = -lean * 0.5;
    for (const c of [this.brollyBack, this.overHolder]) { c.position.copyFrom(this.walkS.position); c.scale.set(k * face, this.walkS.scale.y); c.rotation = this.walkS.rotation; }
  }

  /** Đổi bộ hình (vd. chủ quầy nam ↔ nữ — Phase 29): cùng bộ khớp, khác atlas. */
  setLook(info: CharInfo, tex: CharTextures): void {
    (this as { info: CharInfo }).info = info;
    this.setTextures(tex);
  }

  /** Gắn texture (gọi lại mỗi lần raster theo độ phân giải mới). */
  setTextures(tex: CharTextures): void {
    this.tex = tex;
    this.walkS.texture = Texture.EMPTY;   // khung đi bộ cũ đã bị huỷ cùng đợt raster trước
    const inv = 1 / tex.rs;
    for (const { s, part } of this.sprites) {
      const c = this.info.parts[part];
      s.texture = tex.parts[part] ?? Texture.EMPTY;   // 0.102.1: hình khớp vector cũ không còn nạp
      s.anchor.set(c.px / c.w, c.py / c.h);
      s.scale.set(inv);
    }
    this.face.scale.set(inv);
    const shown = this.faceName || "normal";
    this.faceName = ""; // texture cũ đã bị huỷ khi raster lại → buộc gắn lại mặt đang hiện
    this.setFace(shown);
    this.scale.set(tex.rs * this.size);
    this.applyPose(this.t);
    this.place();
  }

  private faceName = "";
  private setFace(name: string): void {
    if (!this.tex || this.faceName === name) return;
    const c = this.tex.faceCells[name];
    this.face.texture = this.tex.faces[name] ?? Texture.EMPTY;
    this.face.anchor.set(c.px / c.w, c.py / c.h);
    this.faceName = name;
  }

  get faceShown(): string {
    return this.faceName;
  }

  play(anim: Anim, expression?: Expression): void {
    this.anim = anim;
    if (expression) this.expression = expression;
  }

  /** Phản ứng khi người chơi chạm: vui + vẫy tay. */
  react(seconds = 1.6): void {
    this.reacting = seconds;
  }

  place(): void {
    if (!this.tex) return;
    this.position.set(this.wx * this.tex.rs, (this.wy + this.dyVis) * this.tex.rs);
    const k = this.tex.rs * this.size * this.kVis * this.depthK;
    if (this.scale.x !== k) this.scale.set(k);
    this.zIndex = Math.max(this.wy + this.zBias, this.zFloor);
  }

  update(dt: number): void {
    this.t += dt;
    if (this.reacting > 0) this.reacting = Math.max(0, this.reacting - dt);
    // chớp mắt
    this.blinkIn -= dt;
    if (this.blinkIn <= 0) { this.blink = 0.12; this.blinkIn = 2.2 + Math.random() * 3; }
    if (this.blink > 0) this.blink -= dt;
    this.fidgetStep(dt);
    this.brollyTop.visible = this.brollyBack.visible = this.umbrella && this.usesUmbrella && this.anim !== "sit" && this.anim !== "fix";
    if (this.cup !== this.cupKind) this.drawCup();
    this.cupG.visible = this.cup > 0 && !this.brollyTop.visible && this.anim !== "sit" && this.anim !== "fix";
    this.applyPose(this.t);
    this.place();
  }

  /** Đứng chờ không đứng hình: thỉnh thoảng dặm chân một bước, đổi hướng nhìn. */
  private fidgetStep(dt: number): void {
    const f = this.fid;
    if (f.t > 0) { f.t = Math.max(0, f.t - dt); const u = 1 - f.t / f.dur; f.x = f.from + (f.to - f.from) * (u * u * (3 - 2 * u)); if (f.t === 0) f.hold = 0.7; }
    else if (f.hold > 0) f.hold -= dt;
    const calm = this.anim === "idle" && !this.talkMode && this.reacting <= 0 && !this.front && !this.back;
    if (!calm) { if (f.t > 0) { f.t = 0; f.hold = 0; } return; }
    this.fidgetIn -= dt;
    if (this.fidgetIn <= 0 && f.t <= 0) {
      this.fidgetIn = 3.5 + Math.random() * 5;
      const sgn = f.x > 8 ? -1 : f.x < -8 ? 1 : (Math.random() < 0.5 ? 1 : -1);
      f.from = f.x; f.to = Math.max(-24, Math.min(24, f.x + sgn * (12 + Math.random() * 10))); f.face = sgn as 1 | -1; f.t = f.dur;
    }
  }

  /** 0.101.91: chân gập khi ngồi: đùi ngang (màu quần lấy từ khung đứng) ra phía bàn, cẳng chân + giày cắt từ chính khung đứng đặt thẳng xuống đất. */
  private drawSitLegs(ws: WalkSheet, fh: number, hipY: number, face: number, k: number): void {
    const g = this.sitLegs, sp = this.sitShin;
    const legs = ws.legs, src = ws.frames[ws.stand];
    if (!legs) { g.visible = false; sp.visible = false; return; }
    const f = face < 0 ? -1 : 1, ground = 3, line = 0x3b2a28, lw = Math.max(1.6, fh * 0.011);
    const H = Math.max(fh * 0.14, ground - hipY);
    const frac = Math.round(Math.max(0.16, Math.min(0.3, H / fh)) * 50) / 50;   // phần dưới của khung dùng làm cẳng chân + giày
    sp.texture = sitShinTexture(src, frac);
    sp.anchor.set(0.5, 1);
    const x0 = -fh * 0.05 * f, x1 = fh * 0.19 * f;
    sp.position.set(x1, ground); sp.scale.set(k * f, k);
    sp.visible = true;
    const th = Math.min(fh * 0.115, H * 0.38);
    const key = `${legs.thigh}|${Math.round(fh)}|${Math.round(hipY)}|${f}`;
    g.visible = true;
    if (key === this.sitKey) return;
    this.sitKey = key;
    g.clear();
    g.roundRect(Math.min(x0, x1 + fh * 0.05 * f), hipY - fh * 0.012, Math.abs(x1 + fh * 0.05 * f - x0), th + fh * 0.012, th * 0.4).fill(legs.thigh).stroke({ color: line, width: lw * 0.7 });
  }

  private applyPose(t: number): void {
    const r = this.rig;
    const reacting = this.reacting > 0;
    const anim = this.anim;
    const seated = anim === "sit" || anim === "fix";
    const br = Math.sin(t * 2.1);
    let thighF = 0, thighB = 0, shinF = 0, shinB = 0, armF = 0.1 + 0.03 * br, armB = -0.1 - 0.03 * br, lean = 0, bob = br * 1.2, drop = 0, head = 0.02 * Math.sin(t * 1.3);

    if (anim === "walk" && this.front) {
      const p = t * 8.2;
      shinF = 0; shinB = 0; thighF = 0.06; thighB = -0.06;
      armF = 0.18 + 0.16 * Math.sin(p);
      armB = -0.18 + 0.16 * Math.sin(p);
      bob = -3.6 * Math.abs(Math.sin(p));
    } else if (anim === "walk") {
      const p = t * 8.2;
      thighF = -0.5 * Math.sin(p);
      thighB = 0.5 * Math.sin(p);
      shinF = 0.6 * Math.max(0, Math.sin(p + 2.3));
      shinB = 0.6 * Math.max(0, Math.sin(p + 2.3 + Math.PI));
      armF = 0.45 * Math.sin(p);
      armB = -0.45 * Math.sin(p);
      bob = -3.2 * Math.abs(Math.cos(p));
      lean = 0.05;
    } else if (anim === "brew") {
      armF = -1.25 + 0.22 * Math.sin(t * 9);
      armB = -0.9 + 0.12 * Math.sin(t * 9 + 1.2);
      lean = 0.07;
      head = 0.08;
    } else if (anim === "serve") {
      armF = -1.5 + 0.05 * br;
      armB = -0.25;
      lean = 0.04;
    } else if (seated) {
      thighF = -1.2; thighB = -1.12;
      shinF = 1.2; shinB = 1.12;
      drop = 24;
      armF = -0.45 + 0.04 * br; armB = -0.35;
      if (anim === "fix") {
        lean = 0.2;
        head = 0.1;
        armF = -1.15 + 0.3 * Math.sin(t * 6.5);
        armB = -0.95 + 0.12 * Math.sin(t * 6.5 + 1);
      }
    } else if (anim === "talk") {
      armF = -0.55 + 0.25 * Math.sin(t * 4.2);
    }
    const speaking = this.talkMode === "speak";
    if (speaking && anim !== "fix") armF = (seated ? -0.9 : -0.55) + 0.25 * Math.sin(t * 4.2);
    if ((anim === "wave" || reacting) && !this.brollyTop.visible) {
      armF = -2.65 + 0.35 * Math.sin(t * 11);
      if (!seated && anim !== "walk") lean = -0.03;
    }

    this.pose = { thighF, thighB, shinF, shinB, armF, armB, lean, bob, drop };
    const bk = this.back && !!this.headBack && anim === "walk";
    if (this.headBack) { this.headBack.visible = bk; if (this.headFront) this.headFront.visible = !bk; this.face.visible = !bk; if (this.glassesS) this.glassesS.visible = !bk; }
    if (this.torsoBack) { this.torsoBack.visible = bk; if (this.torsoFront) this.torsoFront.visible = !bk; }
    if (this.packFront) { this.packFront.visible = bk; if (this.packBack) this.packBack.visible = !bk; }
    // đi bộ nhìn ngang: dùng khung ảnh AI (không dùng khi che ô / cầm ly / đang nói chuyện / đi quay mặt ra - vào)
    const ws = Character.walkSheets.get(WALK_LOOK[this.info.id] ?? "");
    // đứng yên / nói chuyện cũng dùng ảnh mới (khung đứng) để nhân vật không đổi hình khi dừng lại; vẫy tay, ngồi, pha, bưng, sửa xe vẫn dùng hình dựng sẵn
    const standing = anim === "idle" || anim === "talk" || anim === "brew";   // 0.101.62: pha chế luôn dùng khung đứng chibi mới (không còn hiện hình cũ khi người phụ pha)   // chủ quầy pha cà phê: đứng khung đứng
    // 0.102: nếu bảng có dáng riêng (chủ quầy) thì vẫy / ngồi / bưng ly / sửa xe / nói cũng dùng ảnh
    // đang ngồi (kể cả khi vẫy / nói chuyện giữa chừng) thì dùng dáng ngồi; đứng dậy / đi / pha / bưng thì hết ngồi
    if (anim === "sit" || anim === "fix") this.seatedMem = true;
    else if (anim === "walk" || anim === "idle" || anim === "brew" || anim === "serve") this.seatedMem = false;
    const firstPose = (keys: string[]): string => (ws?.poses ? keys.find((k) => !!ws.poses![k]) ?? "" : "");
    const sm = this.seatedMem;
    const poseKey = !ws?.poses ? ""
      : (anim === "wave" || reacting) ? firstPose(sm ? ["sit_wave", "sit_talk", "wave", "sit"] : ["wave"])
      : anim === "sit" ? firstPose(["sit"]) : anim === "serve" ? firstPose(["serve"]) : anim === "fix" ? firstPose(["fix"])
      : (anim === "talk" || (speaking && anim !== "walk")) ? firstPose(sm ? ["sit_talk", "talk"] : ["talk"]) : "";
    const poseTex = poseKey && !this.brollyTop.visible ? ws?.poses?.[poseKey] : undefined;
    // 0.101.11: có ảnh mới thì LUÔN dùng ảnh mới (vẫy tay, phản ứng, che ô, cầm ly, vừa đi vừa nói chuyện) — hình cũ chỉ còn cho ngồi / pha / sửa xe không có dáng riêng
    const waving = (anim === "wave" || !!reacting) && !sm && !poseTex;
    // ngồi / sửa xe / vẫy khi đang ngồi mà không có dáng riêng → nửa thân trên ảnh mới; bưng ly không có dáng riêng → khung đứng
    const seatCrop = !!ws && !poseTex && sm && anim !== "walk" && anim !== "idle" && anim !== "brew" && anim !== "serve";
    const useWalk = !!ws && (!!poseTex || anim === "walk" || standing || waving || seatCrop || anim === "serve" || anim === "fix") && !this.front && !this.back;
    this.body.visible = !useWalk;
    this.walkS.visible = useWalk;
    if (!(useWalk && seatCrop)) { this.sitLegs.visible = false; this.sitShin.visible = false; }
    if (useWalk && ws) {
      const k = r.height / ws.body;
      const fidgeting = this.fid.t > 0 && anim === "idle";
      const fi = anim === "walk" || fidgeting ? Math.floor(t * 8) % ws.frames.length : ws.stand;
      this.walkS.texture = poseTex ?? (seatCrop ? seatTexture(ws.frames[ws.stand]) : ws.frames[fi]);
      this.walkS.anchor.set(0.5, 1);
      const face = fidgeting || (this.fid.hold > 0 && anim === "idle") ? this.fid.face : this.dir;
      this.walkS.scale.set(k * face, k);
      this.walkS.position.set(0, 3);
      if (seatCrop) {   // hông chạm ghế: hạ xuống bằng mức ngồi của hình cũ
        const fh = ws.frames[ws.stand].frame.height * k;
        this.walkS.anchor.set(0.5, 1);
        this.walkS.position.set(0, 3 - fh * (1 - SEAT_KEEP) + drop + (anim === "fix" ? 4 : this.seatLower));
        this.walkS.scale.y = k * (1 + 0.012 * br);
        this.walkS.rotation = anim === "fix" ? this.dir * 0.08 : 0;
        this.drawSitLegs(ws, fh, this.walkS.y, face, k);
      } else
      if (anim === "walk") this.walkS.rotation = 0;
      else {
        const talky = anim === "talk" || speaking;
        const working = anim === "brew" && !poseTex;   // người phụ pha: nhún nhẹ theo nhịp tay
        const hop = talky ? Math.max(0, Math.sin(t * 6.4)) : waving ? Math.abs(Math.sin(t * 9)) : working ? Math.abs(Math.sin(t * 7)) * 0.6 : 0;
        this.walkS.position.set(anim === "idle" ? this.fid.x : 0, 3 - hop * r.height * (waving ? 0.035 : 0.014));
        this.walkS.scale.y = k * (1 + (talky ? 0.03 * Math.sin(t * 6.4) : 0.016 * br));
        this.walkS.rotation = this.dir * (0.018 * Math.sin(t * 1.15) + (talky ? 0.045 * Math.sin(t * 3.1) + 0.02 : 0) + (waving ? 0.07 * Math.sin(t * 9) : 0) + (working ? 0.035 * Math.sin(t * 7) : 0)) + (anim === "idle" && !fidgeting ? 0.012 * Math.sin(t * 0.7) : 0);
      }
      // ô / ly cầm tay vẽ đè lên ảnh mới
      this.cupHolder.position.set(this.walkS.x + face * r.height * 0.16, r.shoulderY + this.walkS.y - 3);
      this.cupHolder.scale.x = face;
      if (this.brollyTop.visible) this.placeBrolly(ws, fi, k, face, t);
      if (this.cupG.parent !== this.cupHolder) this.cupHolder.addChild(this.cupG);
    } else {
      this.brollyTop.visible = this.brollyBack.visible = false;
      this.cupHolder.position.set(0, 0);
      if (this.cupG.parent && this.cupG.parent !== this.armF) this.armF.addChild(this.cupG);
    }
    this.body.scale.x = this.dir;
    this.body.y = drop + bob;
    const fw = anim === "walk" && this.front, step = fw ? Math.sin(t * 8.2) : 0;
    this.legF.position.set(fw ? r.hipX + 16 : r.hipX, r.hipY - (fw ? 12 * Math.max(0, step) : 0));
    this.legB.position.set(fw ? -r.hipX - 16 : -r.hipX, r.hipY - (fw ? 12 * Math.max(0, -step) : 0));
    this.legF.rotation = thighF;
    this.legB.rotation = thighB;
    this.shinF.rotation = shinF;
    this.shinB.rotation = shinB;
    for (const u of [this.upperBack, this.upperFront]) {
      u.position.set(0, r.torsoY);
      u.rotation = lean;
      u.scale.y = 1 + 0.012 * br;
    }
    this.armF.rotation = armF;
    this.armB.rotation = armB;
    this.headC.rotation = head;

    // mặt
    let face: string = this.expression;
    if (reacting) face = "happy";
    else if (speaking || (anim === "talk" && !this.talkMode)) face = Math.floor(t / 0.18) % 2 ? "talk" : "normal";
    else if (anim === "serve" || anim === "wave") face = "happy";
    if (this.expression === "sad") face = "sad"; // khách không vui thì không cười dù đang vẫy / nhận ly
    if (this.blink > 0 && face === "normal") face = "blink";
    this.setFace(face);
  }
}
