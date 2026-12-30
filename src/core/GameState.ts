import type { RolesState } from "./Roles";
import type { LawState } from "./Law";
import type { EventsState } from "./Events";
import type { DebtState } from "./Debt";
import type { StoryState } from "./Story";
import type { PlansState } from "./Plans";
import type { TutorialState } from "./Tutorial";
import type { SeasonsState } from "./Seasons";
import { cleanMoney, cleanReputation } from "../data/economy";
import type { AreasState } from "./Areas";
import type { DayRecord, DayStats } from "./DayStats";
import type { DailyState } from "./Daily";
import { deepClone } from "./clone";
import type { DecorState } from "./Decor";
import type { Relation } from "./Relations";
import type { Lifetime, Profile } from "./Achievements";
import type { PapersState } from "./Papers";
// Trạng thái game hiển thị trên Master UI. Phase 0 dùng dữ liệu mẫu đúng ảnh Master;
// các phase sau (lịch, thời tiết, kinh tế, nhiệm vụ) sẽ cập nhật qua update().

export interface Quest {
  id: string;
  title: string;
  current: number;
  /** 0 = nhiệm vụ không đếm (chỉ có ô tick). */
  target: number;
  done: boolean;
  /** Đang theo dõi (ô xanh có dấu tick như ảnh Master). */
  tracked: boolean;
}

export interface Weather {
  label: string;
  temperatureC: number;
  icon: "sun" | "rain" | "cloud" | "moon";
  /** Loại thời tiết (Phase 5). */
  kind?: "sunny" | "cloudy" | "lightRain" | "heavyRain";
  /** Phase 47: có bản tin thời tiết lớn trong 2 ngày tới (HUD hiện dấu "!"). */
  alert?: boolean;
}

export interface GameStateData {
  /** Vị trí chủ quầy trên phố (Phase 4); chưa có = đứng sau quầy. */
  player?: { x: number; y: number };
  day: number;
  /** Phút trong ngày (06:45 = 405). */
  minuteOfDay: number;
  weather: Weather;
  money: number;
  reputation: number;
  quests: Quest[];
  /** Nhiệm vụ đã xong (Phase 6). */
  completed?: string[];
  /** Các việc đã làm của từng nhiệm vụ đang nhận: { questId: ["talk:coba", …] }. */
  questFlags?: Record<string, string[]>;
  /** 0.113.0: số ly Ngon trở lên đã tự tay pha của từng món; đủ SKILL_NEED thì quen tay, pha nhanh được. */
  skills?: Record<string, number>;
  /** Kho nguyên liệu (Phase 7): { id: số lượng }. */
  stock?: Record<string, number>;
  /** Khay ly pha sẵn: món + chất lượng 1–3. */
  ready?: { recipe: string; quality: number }[];
  /** Số liệu bán hàng trong ngày (Phase 8). */
  today?: DayStats;
  /** Kết quả các ngày đã qua (tối đa 7 ngày gần nhất). */
  history?: DayRecord[];
  /** Cấp uy tín cao nhất đã đạt (Phase 11). */
  repLevel?: number;
  /** Nhiệm vụ hằng ngày của hôm nay. */
  daily?: DailyState;
  /** Phase 63: điểm danh hằng ngày (ngày thật), chuỗi, tổng số ngày. */
  checkin?: import("./CheckIn").CheckInState;
  /** Phase 63: nhiệm vụ của sự kiện / mùa đang mở. */
  eventq?: import("./EventQuests").EQState;
  /** Phase 112: mục tiêu đã chọn cho một ngày. */
  goal?: import("./Goal").GoalState;
  /** Mức nâng cấp quầy (Phase 12): { canopy, machine, menu, seats } mỗi cái 0–3. */
  /** Đồ trang trí + kiểu quầy (Phase 13). */
  decor?: DecorState;
  /** Thân thiết với hàng xóm (Phase 15): { id: điểm, ngày đã nói/tặng, chương đã nghe, sở thích đã biết }. */
  relations?: Record<string, Relation>;
  /** Số liệu cả đời chơi, thành tựu đã mở, hồ sơ (Phase 16). */
  lifetime?: Lifetime;
  achievements?: string[];
  profile?: Profile;
  /** Giấy tờ & thuế (Phase 17). */
  papers?: PapersState;
  /** Các khu trên bản đồ (Phase 19). */
  areas?: AreasState;
  /** Thương hiệu quán (Phase 37). */
  brand?: import("./Brand").BrandState;
  /** Phase 38: tiến độ các tuyến truyện dài. */
  arcs?: import("./Arcs").ArcsState;
  /** Hướng dẫn ngày đầu (Phase 25). Không có = không chạy hướng dẫn (save cũ). */
  tutorial?: TutorialState;
  /** Cốt truyện: giới tính nhân vật, lý do nghỉ việc, chiếc xe đã mua (Phase 29). */
  story?: StoryState;
  /** Kế hoạch lớn: Mai phụ bán, công trình đã góp. */
  plans?: PlansState;
  /** Phase 41: người phụ quán — ca làm và kinh nghiệm từng người. */
  staff?: import("./Staff").StaffState;
  /** Phase 42: xe cà phê thứ hai (khu đặt xe, người trông). */
  cart2?: import("./Cart2").Cart2State;
  /** Phase 108: chuỗi quán (Lv.6–10). */
  chain?: import("./Chain").ChainState;
  /** Phase 44: đơn giao hàng qua ứng dụng. */
  delivery?: import("./Delivery").DeliveryState;
  /** Phase 45: khách quen (số lần ghé, độ thân, đã thành khách quen chưa). */
  regulars?: Record<string, import("./Regulars").RegState>;
  /** Phase 46: món của riêng quán (tự phối, đặt tên, định giá). */
  specials?: import("./Specials").SpecialDef[];
  /** Phase 47: thời tiết lớn (đã chuẩn bị gì, đã báo trước, thiệt hại đã tính). */
  bigwx?: import("./BigWeather").BigState;
  /** Phase 48: hội chợ cuối tuần (gian đã đăng ký, lượt chơi, vé, ly bán, giải). */
  fair?: import("./Fair").FairState;
  /** Phase 49: sức khoẻ người bán, đồ trong phòng trọ. */
  health?: import("./Health").HealthState;
  /** Phase 50: giấc mơ có mặt bằng (đã ký thuê, khai trương, màn kết, tiền thuê). */
  dream?: import("./Dream").DreamState;
  /** Phase 66: đồ đã mua cho quán trong nhà (bàn, tủ bánh, trang trí). */
  cafe?: import("./Cafe").CafeState;
  /** Phase 56: quán đối diện (ki-ốt bên kia đường, chương trình khuyến mãi, khách bị kéo qua, đã bắt tay chưa). */
  rival?: import("./Rival").RivalState;
  /** Phase 57: chương 2 của câu chuyện (chuyện đã kể, con đường đã chọn, tiền gửi về hằng tuần). */
  ch2?: import("./Chapter2").Ch2State;
  /** Phase 58: sổ ảnh kỷ niệm (khoảnh khắc tự dán, ảnh tự chụp, ghi chú). Ảnh tự chụp lưu riêng trên máy. */
  album?: import("./Album").Photo[];
  /** Phase 70: khách đặc biệt kể chuyện trong quán (số chương đã kể, ngày kể gần nhất). */
  vips?: Record<string, import("./SpecialGuests").SpecialState>;
  /** Phase 71: hoạt động chill ngoài giờ (trò đã chơi hôm nay, kỷ lục, quà đã nhận). */
  chill?: import("./Chill").ChillState;
  /** Phase 59: phố đổi thay theo năm tháng (đổi thay nào đã tới, ngày nào). */
  growth?: import("./Growth").GrowthState;
  /** Phase 53: chợ đầu mối (lô hàng ngon / tươi còn trong kho, số chuyến đã đi). */
  wholesale?: import("./Wholesale").WholesaleState;
  /** Phase 54: số mẻ đã rang, số mẻ hoàn hảo, kiểu rang lần trước. */
  /** Phase 55: bài đã học của người phụ, ngày kèm gần nhất, lớp dạy pha cà phê. */
  mentor?: import("./Mentor").MentorState;
  roast?: { batches: number; perfect: number; level: "light" | "dark" };
  /** Tiền trọ, các khoản vay, mua chịu (Phase 30). */
  debt?: DebtState;
  /** Các chuyện đời sống (Phase 31): chuyện đang chờ trả lời, hậu quả còn hiệu lực, chuyện đã hẹn. */
  events?: EventsState;
  /** Phase 34: mức tin cậy của những người có vai trò */
  roles?: RolesState;
  /** 0.35: cảm nhận về quán và bạn bè của cư dân có tên */
  minds?: Record<string, { op?: number; fr?: Record<string, number> }>;
  /** Sổ trật tự khu phố (Phase 32): các vụ vi phạm đã bị xử lý, của mọi người trên phố và của người chơi. */
  law?: LawState;
  /** Mẹo lần đầu đã xem (tên bảng). */
  tips?: string[];
  /** Quà sự kiện đã nhận (Phase 20). */
  seasons?: SeasonsState;
  upgrades?: Partial<Record<"canopy" | "machine" | "menu" | "seats", number>>;
}

const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

/** Ngày 1 là Thứ Hai (theo thiết kế Phase 1 bản Unity). */
export function weekdayOf(day: number): string {
  return WEEKDAYS[day % 7];
}

export function formatClock(minuteOfDay: number): string {
  const h = Math.floor(minuteOfDay / 60) % 24;
  const m = minuteOfDay % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

/** 1250000 → "1.250.000đ" (dấu chấm ngăn nghìn theo cách viết Việt Nam). */
export function formatMoney(vnd: number): string {
  const sign = vnd < 0 ? "-" : "";
  const s = Math.abs(Math.round(vnd)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return sign + s + "đ";
}

export const DEMO_STATE: GameStateData = {
  day: 3,
  minuteOfDay: 6 * 60 + 45,
  weather: { label: "Nắng nhẹ", temperatureC: 28, icon: "sun" },
  money: 1_250_000,
  reputation: 35,
  quests: [
    { id: "sell-20-coffee", title: "Bán 20 ly cà phê", current: 8, target: 20, done: false, tracked: true },
    { id: "talk-chu-tu", title: "Nói chuyện với chú Tư sửa xe", current: 0, target: 0, done: false, tracked: false },
  ],
};

/** Ván mới (Phase 1): Ngày 1 · Thứ Hai · 06:00 · 1.000.000đ · Uy tín 0. */
export function newGameState(): GameStateData {
  return {
    day: 1,
    minuteOfDay: 6 * 60,
    weather: { label: "Nắng nhẹ", temperatureC: 27, icon: "sun" },
    money: 1_000_000,
    reputation: 0,
    quests: [
      { id: "sell-20-coffee", title: "Bán 20 ly cà phê", current: 0, target: 20, done: false, tracked: true },
      { id: "talk-chu-tu", title: "Nói chuyện với chú Tư sửa xe", current: 0, target: 0, done: false, tracked: false },
    ],
  };
}

type Listener = (s: Readonly<GameStateData>) => void;

export class GameState {
  private data: GameStateData;
  private listeners = new Set<Listener>();

  constructor(initial: GameStateData) {
    this.data = deepClone(initial);
  }

  get value(): Readonly<GameStateData> {
    return this.data;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.data);
    return () => this.listeners.delete(fn);
  }

  /** Thay toàn bộ trạng thái (Chơi mới / Tiếp tục). */
  replace(data: GameStateData): void {
    this.data = deepClone(data);
    for (const fn of this.listeners) fn(this.data);
  }

  /** Ghi dữ liệu mà không vẽ lại giao diện (vd. vị trí nhân vật). */
  patchQuiet(patch: Partial<GameStateData>): void {
    const m = this.data.money, r = this.data.reputation;
    Object.assign(this.data, patch);
    this.clean(m, r);
  }

  /** Phase 24: tiền và uy tín luôn là số nguyên trong khoảng cho phép; số hỏng (NaN…) thì giữ số trước đó. */
  private clean(money: number, reputation: number): void {
    this.data.money = cleanMoney(this.data.money, money);
    this.data.reputation = cleanReputation(this.data.reputation, reputation);
  }

  update(patch: Partial<GameStateData> | ((d: GameStateData) => void)): void {
    const m = this.data.money, r = this.data.reputation;
    if (typeof patch === "function") patch(this.data);
    else Object.assign(this.data, patch);
    this.clean(m, r);
    for (const fn of this.listeners) fn(this.data);
  }
}
