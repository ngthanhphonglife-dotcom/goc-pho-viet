import { STAND_SPOTS } from "../world/stall";
import { Roles } from "../core/Roles";
import { Brand } from "../core/Brand";
import { BrandPanel } from "../screens/BrandPanel";
import { RolesPanel } from "../screens/RolesPanel";
import { CARTS, MOTIVES, Story, brandLabel, type CartChoice, type Gender } from "../core/Story";
import { Prologue } from "../screens/Prologue";
import { PROJECT_REP, Plans } from "../core/Plans";
import { itemSrc } from "../data/itemIcons";
import { portraitFile } from "../data/portraitIds";
import { SHIFTS, SKILL_NAMES, STAFF_ORDER_LV, STAFF_SHOP_KEEP, STAFF_SHOP_LV, STAFF_SHOP_TRIPS, STAFF_STOCK_LV, STAFF_USUAL_LV, Staff, staffDef, type ShiftId } from "../core/Staff";
import { StaffPanel } from "../screens/StaffPanel";
import { Mentor, LESSON_MIN, CLASS_MIN } from "../core/Mentor";
import { MentorPanel } from "../screens/MentorPanel";
import { BRANCH, Cart2, CART2 } from "../core/Cart2";
import { APP, Delivery } from "../core/Delivery";
import { REGULARS, Regulars, TIER_NAME, regular } from "../core/Regulars";
import { RegularsPanel } from "../screens/RegularsPanel";
import { Specials } from "../core/Specials";
import { BIG, BIG_INFO, BigWeather, WET_ITEMS, type BigKind } from "../core/BigWeather";
import { FAIR, Fair } from "../core/Fair";
import { HEALTH, Health, ROOM_ITEMS } from "../core/Health";
import { RoomPanel } from "../screens/RoomPanel";
import { DREAM, DREAM_COST, Dream } from "../core/Dream";
import { DreamPanel } from "../screens/DreamPanel";
import { COUNTER, Counter, WAITER_ID, type Visit } from "../core/Counter";
import { CounterPanel, SINGER_FACE, type CounterEvent } from "../screens/CounterPanel";
import { RIVAL, Rival } from "../core/Rival";
import { RivalPanel } from "../screens/RivalPanel";
import { CH2, Chapter2, PATH_NAME, endingLines, type Path } from "../core/Chapter2";
import { Chapter2Panel } from "../screens/Chapter2Panel";
import { Chill, CHILL_BY_ID, type ChillId } from "../core/Chill";
import { ChillPanel } from "../screens/ChillPanel";
import { SpecialGuests, SPECIAL_BY_ID, isSpecialId, type NeedCtx, type SpecialId } from "../core/SpecialGuests";
import { Album, MOMENTS, SHOTS_MAX as SHOTS_MAX_UI, type MomentKind } from "../core/Album";
import { AlbumPanel, renderAlbum } from "../screens/AlbumPanel";
import { Growth } from "../core/Growth";
import { Wholesale } from "../core/Wholesale";
import { WholesalePanel } from "../screens/WholesalePanel";
import { Roast } from "../core/Roast";
import { RoastPanel } from "../screens/RoastPanel";
import type { Customer, Seat } from "../world/Customers";
import { FairPanel } from "../screens/FairPanel";
import { SpecialsPanel } from "../screens/SpecialsPanel";
import { Cart2Panel } from "../screens/Cart2Panel";
import { Debt, FAMILY, HELP, RENT, YARD, isDueDay, type LoanKind } from "../core/Debt";
import { Events } from "../core/Events";
import { FORCES, FORCE_ROUNDS, type ForceId } from "../core/Forces";
import type { SceneAsk } from "../world/StreetLaw";
import { CROSSING, JUNCTION } from "../world/Signals";
import { FORCE_NAME, LAW, LAW_RULES, Law, PEOPLE, person, resultText, type LawKind } from "../core/Law";
import { LawPanel } from "../screens/LawPanel";
import { tr } from "../i18n";
import { EVENTS } from "../data/events";
import { EventPanel, modLines } from "../screens/EventPanel";
import { INGREDIENTS, slotAt, slotsOn, unitOf, type Recipe as ItemRecipe } from "../data/items";
import { DebtPanel, PART } from "../screens/DebtPanel";
import { PlansPanel } from "../screens/PlansPanel";
import { advise, lowerQuality, slowBelow, type Quality } from "../core/Perf";
import { PerfPanel, type BenchResult } from "../screens/PerfPanel";
import { Fx } from "../ui/Fx";
import { CHAIN, Chain, site as chainSite, type SiteId } from "../core/Chain";
import { ChainPanel } from "../screens/ChainPanel";
import { RATE_MAX, REP_SALES_DAILY, finalRate } from "../data/economy";
import { GameState, newGameState, type GameStateData } from "../core/GameState";
import { AssetLoader, loadImage, type LoadTask } from "../core/preload";
import { SaveService } from "../core/save";
import { HUD_SCALE, SAVER_ON, saverOn, TEXT_SCALE, SettingsService, type HudSize } from "../core/settings";
import { SafeBoot } from "../core/SafeBoot";
import { ICONS, UI_ART } from "../screens/dom";
import { Fader, LoadingScreen, MainMenu, Modal, NewGamePanel, SettingsPanel, SplashScreen } from "../screens/screens";
import { MasterUI, fitTexts } from "../ui/MasterUI";
import { Controls } from "../ui/Controls";
import { TimeSystem } from "../core/TimeSystem";
import { weekdayOf } from "../core/GameState";
import { WeatherPanel } from "../screens/WeatherPanel";
import { QuestSystem, type QuestDef } from "../core/QuestSystem";
import { Dialogue } from "../ui/Dialogue";
import { dialogueFor } from "../data/dialogues";
import { QuestDonePanel, QuestLogPanel, QuestOfferPanel } from "../screens/QuestPanels";
import type { Character } from "../world/Character";
import type { Hotspot } from "../world/World";
import { Business, QUICK_QUALITY, SKILL_NEED } from "../core/Business";
import { BrewPanel, IngredientsPanel, StallPanel } from "../screens/StallPanels";
import { QUALITY, type Recipe } from "../data/items";
import { OrdersPanel } from "../screens/OrdersPanel";
import { ShopPanel } from "../screens/ShopPanel";
import { PACKS, SHOP_CLOSE, SHOP_OPEN } from "../data/items";
import { Cafe, MUSIC, PARTY, PASTRY, SEAT_ONLY, WAITER, type CafeItemId } from "../core/Cafe";
import { CafePanel, type CafeAct } from "../screens/CafePanel";
import { singer } from "../core/Singer";
import { sfx } from "../core/Sfx";
import { music } from "../core/Music";
import { voice, VOICE_ENABLED } from "../core/Voice";
import { isNight } from "../core/weather";
import { HISTORY_MAX, ensureToday, summarize } from "../core/DayStats";
import { DAY_END, SECONDS_PER_MINUTE } from "../core/TimeSystem";
import { DaySummaryPanel } from "../screens/DaySummaryPanel";
import { LOST_REPUTATION, customerRate, settle, type Sale } from "../core/Sales";
import { formatMoney } from "../core/GameState";
import type { CustomerType } from "../world/Customers";
import { SEAT_RULES, TYPES } from "../world/Customers";
import { World } from "../world/World";
import type { ActionId } from "../core/actions";
import { VERSION } from "../version";
import { Daily } from "../core/Daily";
import { Goals } from "../core/Goal";
import { CheckIn, checkInDue } from "../core/CheckIn";
import { EventQuests } from "../core/EventQuests";
import { currentLevel, customerTypes, levelOf, tipBonus } from "../core/Reputation";
import { LevelUpPanel, ReputationPanel } from "../screens/ReputationPanels";
import { STALL_NAMES, Upgrades, type UpgradeId } from "../core/Upgrades";
import { UpgradePanel } from "../screens/UpgradePanel";
import { Decor } from "../core/Decor";
import { DecoratePanel, EditBar } from "../screens/DecoratePanel";
import { OWN_MAX, STYLES } from "../data/decor";
import { Relations, TASTE_TEXT } from "../core/Relations";
import { ArcsPanel, GiftPanel, JournalPanel } from "../screens/FriendPanels";
import { Arcs, type ArcPending } from "../core/Arcs";
import { BEST_FRIEND, FRIENDS, HEART_MAX, friend, storyScript } from "../data/stories";
import type { Effect, Script } from "../data/dialogues";
import type { Profile } from "../core/Achievements";
import { Tutorial, firstSaleScript, introScript, type TutEvent } from "../core/Tutorial";
import { Achievements } from "../core/Achievements";
import { BagPanel } from "../screens/BagPanel";
import { Papers } from "../core/Papers";
import { OfficesPanel, QuizPanel } from "../screens/OfficePanels";
import { InsidePanel, type OfficeAct } from "../screens/InsidePanel";
import { ROOMS, type RoomId } from "../data/rooms";
import { roomJobs } from "../screens/roomJobs";
import { QUIZ_PASS, office, paper, type OfficeId, type PaperId } from "../data/papers";
import { Areas } from "../core/Areas";
import { Seasons } from "../core/Seasons";
import { SavesPanel } from "../screens/SavesPanel";
import { ambience } from "../core/Ambience";
import type { WeatherKind } from "../core/weather";
import { trafficRate } from "../world/Traffic";
import { seasonsOn } from "../data/seasons";
import { SeasonPanel } from "../screens/SeasonPanel";
import { XMAS_GIFT, claimXmas, xmasOn } from "../core/Xmas";
import { TET_GIFT, claimTet, tetOn } from "../core/TetReal";
import { MapPanel } from "../screens/MapPanel";
import { MOVE_MINUTES, SUNSET_REP, zone, zoneAt, type ZoneId } from "../data/zones";
import { Inspections, OFFICER, type InspectKind, type Outcome } from "../core/Inspections";

const ICON_NAMES = ["icon_bag", "icon_calendar", "icon_check", "icon_decor", "icon_ingredients", "icon_map", "icon_money", "icon_quest",
  "icon_quest_scroll", "icon_sell", "icon_settings", "icon_shop", "icon_stall", "icon_star", "icon_upgrade", "icon_weather_rain", "icon_weather_sun", "icon_weather_cloud", "icon_weather_moon"];

const AUTOSAVE_MS = 30_000;
/** 0.42.1: giờ Lan hát trên sân khấu nhỏ và lượng khách tăng thêm khi đang hát. */
const STAGE_HOURS = [19 * 60, 21 * 60], STAGE_RATE = 1.1;

export type ScreenName = "splash" | "loading" | "menu" | "game";

/**
 * Phase 1 — điều phối luồng mở game:
 * Splash → Loading (tiến độ thật) → Main Menu → Chơi mới / Tiếp tục → Game (Master UI Phase 0).
 */
export class Boot {
  readonly state = new GameState(newGameState());
  readonly saves = new SaveService();
  readonly settings = new SettingsService();
  readonly world = new World();
  readonly time = new TimeSystem(this.state);
  weatherPanel!: WeatherPanel;
  readonly quests = new QuestSystem(this.state);
  dialogue!: Dialogue;
  questOffer!: QuestOfferPanel;
  questDone!: QuestDonePanel;
  questLog!: QuestLogPanel;
  readonly biz = new Business(this.state);
  /** Phase 46: món của riêng quán. */
  readonly specials = new Specials(this.state);
  /** Phase 47: thời tiết lớn (bão, ngập, nắng nóng). */
  readonly big = new BigWeather(this.state);
  /** Phase 48: hội chợ cuối tuần. */
  readonly fair = new Fair(this.state);
  /** Phase 49: sức khoẻ, phòng trọ. */
  readonly health = new Health(this.state);
  /** Phase 50: giấc mơ có mặt bằng. */
  readonly dream = new Dream(this.state);
  /** 0.101.100: dịch vụ quán ngoài phố (phục vụ bàn, tủ bánh, bếp gas mini, đêm nhạc, tiệc sinh nhật). */
  readonly cafe = new Cafe(this.state);
  /** Phase 70: khách đặc biệt kể chuyện (ghé xe từ 0.101.99). */
  readonly vips = new SpecialGuests(this.state);
  /** Phase 71: hoạt động chill ngoài giờ. */
  readonly chill = new Chill(this.state);
  chillPanel!: ChillPanel;
  private specialTelling = false;
  cafePanel!: CafePanel;
  private waiterT = 0;
  /** Ngày phục vụ bàn nghỉ vì quán không đủ tiền trả công. */
  private waiterOff = 0;
  private lostToastDay = 0;
  /** Phase 56: quán đối diện */
  readonly rival = new Rival(this.state);
  rivalPanel!: RivalPanel;
  /** Phase 57: chương 2 của câu chuyện */
  readonly ch2 = new Chapter2(this.state);
  ch2Panel!: Chapter2Panel;
  /** Phase 58: sổ ảnh kỷ niệm */
  readonly album = new Album(this.state);
  albumPanel!: AlbumPanel;
  private albumT = 0;
  /** lần dò đầu tiên sau khi vào ván: dán lặng lẽ những khoảnh khắc đã qua, không báo dồn dập */
  private albumPrimed = false;
  /** Phase 59: phố đổi thay theo năm tháng */
  readonly growth = new Growth(this.state);
  /** Phase 53: chợ đầu mối sáng sớm */
  readonly wholesale = new Wholesale(this.state);
  wholesalePanel!: WholesalePanel;
  readonly roast = new Roast(this.state);
  roastPanel!: RoastPanel;
  private growthPrimed = false;
  /** Phase 51: khách ngồi lại bàn (tắt được cho test cũ). */
  seatsOn = true;
  dreamPanel!: DreamPanel;
  /** Phase 98: bán trong quán, đứng sau quầy. */
  readonly counter = new Counter();
  counterPanel!: CounterPanel;
  roomPanel!: RoomPanel;
  private healthAt = { day: 0, minute: 0 };
  private healthTier = "fit";
  fairPanel!: FairPanel;
  private trafficDensity: number | null = null;
  private fairStarted = 0;
  specialsPanel!: SpecialsPanel;
  readonly daily = new Daily(this.state);
  readonly upgrades = new Upgrades(this.state);
  upgradePanel!: UpgradePanel;
  readonly decor = new Decor(this.state);
  readonly relations = new Relations(this.state);
  readonly achievements = new Achievements(this.state);
  readonly tutorial = new Tutorial(this.state);
  readonly plans = new Plans(this.state);
  /** Phase 41: người phụ quán. */
  readonly staff = new Staff(this.state);
  staffPanel!: StaffPanel;
  readonly mentor = new Mentor(this.state, this.staff);
  mentorPanel!: MentorPanel;
  /** Phase 42: xe cà phê thứ hai. */
  readonly cart2 = new Cart2(this.state);
  cart2Panel!: Cart2Panel;
  /** Phase 108: chuỗi quán. */
  readonly chain = new Chain(this.state);
  chainPanel!: ChainPanel;
  /** Phút (tuyệt đối) xe hai đã tính tới; số khách dồn lại; vừa bán xong (để người trông làm động tác đưa ly). */
  private cart2Last = -1;
  private cart2Acc = 0;
  private cart2SellT = 0;
  /** Phase 44: đơn giao hàng qua ứng dụng ĂnNgay. */
  readonly delivery = new Delivery(this.state);
  /** Phase 45: khách quen nói "như mọi khi". */
  readonly regulars = new Regulars(this.state);
  regularsPanel!: RegularsPanel;
  private deliveryLast = -1;
  /** Người phụ đang làm gì: đợi giao ly, ly đang pha (còn mấy giây), vừa đưa ly. */
  staffRun: Record<string, { t: number; brewing: string | null; left: number; serveT: number; chore?: number }> = {};
  /** Phase 64: số chuyến người phụ đã đi chợ giùm trong ngày. */
  staffTrips = { day: -1, n: 0 };
  /** Món người chơi đang pha cho khách đầu hàng (người phụ không pha trùng). */
  private brewingFor: string | null = null;
  readonly story = new Story(this.state);
  prologue!: Prologue;
  /** Màn mở đầu cốt truyện (test các phase cũ tắt). */
  prologueOn = (() => { try { return sessionStorage.getItem("gpv.test.noprologue") !== "1"; } catch { return true; } })();
  plansPanel!: PlansPanel;
  readonly debt = new Debt(this.state);
  debtPanel!: DebtPanel;
  readonly events = new Events(this.state, EVENTS, this.debt, this.relations);
  /** Phase 34: những người có vai trò với việc làm ăn */
  readonly roles = new Roles(this.state);
  rolesPanel!: RolesPanel;
  eventPanel!: EventPanel;
  readonly law = new Law(this.state);
  lawPanel!: LawPanel;
  /** Vụ đang dựng cảnh trên phố, và phút (game) sẽ có vụ tự phát kế tiếp. */
  private lawNow: { who: string; kind: LawKind; held?: number } | null = null;
  /** Phase 33: các lực lượng có xe riêng và lịch ra phố riêng. */
  forcesOn = true;
  /** Số lần còi xe ưu tiên đã hú (cho test). */
  sirens = 0;
  /** Lượt ra phố đang chờ tới lượt (mỗi lúc phố chỉ diễn một cảnh). */
  serviceQueue: (SceneAsk & { toast?: string })[] = [];
  private forceMinute = -1;
  private forceDay = -1;
  /** Chiếc xe vượt đèn gần nhất đã bị xử lý (cho test). */
  lastRunner: { who: string; uid: number } | null = null;
  lawNext = -1;
  /** Cho các vụ tự phát xảy ra theo giờ (bài kiểm tra tắt đi để tự điều khiển). */
  lawAuto = true;
  /** 0.35: lời đồn về quán trong ngày */
  private gossip = { day: 0, n: 0, told: false };
  lawRng: () => number = Math.random;
  private eventTimer = 0;
  /** Vì sao chuyện đang chờ chưa hiện (để chẩn đoán). */
  eventWait = "";
  // ---- Phase 27: hiệu năng ----
  perfPanel!: PerfPanel;
  private fpsBadge!: HTMLElement;
  /** Tự hạ chất lượng hình khi giật (test tắt: máy test vẽ rất chậm). */
  autoPerf = (() => { try { return sessionStorage.getItem("gpv.test.noauto") !== "1"; } catch { return true; } })();
  private perfCool = 0;
  private benching = false;
  /** Hiệu ứng trên giao diện (Phase 26). */
  fx!: Fx;
  private tutBar: HTMLElement | null = null;
  private tutTimer = 0;
  private tutPaint = 0;
  readonly papers = new Papers(this.state);
  /** Phase 37: thương hiệu quán. */
  readonly brand = new Brand(this.state);
  readonly arcs = new Arcs(this.state);   // Phase 38: tuyến truyện dài
  arcsPanel!: ArcsPanel;
  brandPanel!: BrandPanel;
  readonly inspections = new Inspections(this.state, this.papers);
  readonly areas = new Areas(this.state);
  readonly seasons = new Seasons(this.state);
  /** Phase 63: điểm danh hằng ngày + nhiệm vụ sự kiện / mùa. */
  readonly checkin = new CheckIn(this.state);
  goals!: Goals;
  readonly eventq = new EventQuests(this.state, this.seasons, () => currentLevel(this.state.value));
  seasonPanel!: SeasonPanel;
  savesPanel!: SavesPanel;
  mapPanel!: MapPanel;
  /** Test các phase cũ giữ phố ở bề rộng ban đầu (qua sessionStorage). */
  private streetOnly = (() => { try { return sessionStorage.getItem("gpv.test.street") === "1"; } catch { return false; } })();
  private inspecting = false;
  officesPanel!: OfficesPanel;
  /** Phase 103: bên trong UBND, ngân hàng. */
  insidePanel!: InsidePanel;
  quizPanel!: QuizPanel;
  bagPanel!: BagPanel;
  private achTimer = 0;
  /** Tự xét thành tựu mỗi giây. Test các phase cũ tắt đi (qua sessionStorage) để số tiền không bị cộng thưởng ngoài dự tính. */
  achievementsAuto = (() => { try { return sessionStorage.getItem("gpv.test.noach") !== "1"; } catch { return true; } })();
  private paperNotes: string[] = [];
  journalPanel!: JournalPanel;
  giftPanel!: GiftPanel;
  decoratePanel!: DecoratePanel;
  editBar!: EditBar;
  reputationPanel!: ReputationPanel;
  levelUpPanel!: LevelUpPanel;
  private progressing = false;
  ingredientsPanel!: IngredientsPanel;
  stallPanel!: StallPanel;
  brewPanel!: BrewPanel;
  /** 0.101.74: cận cảnh khách ở quầy (gọi món / đưa ly). */
  /** Đang chạy cảnh cận cảnh quầy (chặn chạm khách khác). */
  ordersPanel!: OrdersPanel;
  shopPanel!: ShopPanel;
  summaryPanel!: DaySummaryPanel;
  private summarizing = false;
  /** Kết quả trả tiền trọ / trả góp tối qua (hiện kèm lời chào buổi sáng). */
  private weekNote = "";
  private badge!: HTMLElement;
  private talking = false;
  private abortTalk = false;
  ui!: MasterUI;
  controls!: Controls;
  menu!: MainMenu;
  loading!: LoadingScreen;
  newGamePanel!: NewGamePanel;
  settingsPanel!: SettingsPanel;
  screen: ScreenName = "splash";
  private fader!: Fader;
  private autosaveTimer = 0;
  private corruptSave = false;

  constructor(private hosts: { world: HTMLElement; ui: HTMLElement; screens: HTMLElement; app: HTMLElement; controls: HTMLElement }) {}

  private safeBoot = new SafeBoot();
  private rescued = false;

  async start(): Promise<void> {
    const { screens, ui, app } = this.hosts;
    ui.classList.add("hidden");
    this.fader = new Fader(app);
    this.loading = new LoadingScreen(screens);
    const splash = new SplashScreen(screens);
    const splashDone = splash.play().then(() => { this.screen = "loading"; });

    // rung nhẹ khi bấm bất kỳ nút nào (nếu bật trong Cài đặt)
    // cỡ nút (Cài đặt › Cỡ nút). Test các phase cũ ép cỡ "lớn" = bố cục gốc của Master UI.
    const forcedHud = (() => { try { return sessionStorage.getItem("gpv.test.hud"); } catch { return null; } })();
    this.settings.subscribe((s) => {
      const root = document.documentElement;
      // Phase 23: cỡ chữ, tương phản, giảm chuyển động, mù màu
      root.style.setProperty("--text", String(TEXT_SCALE[s.text] ?? 1));
      root.dataset.contrast = s.contrast ? "high" : "";
      root.dataset.motion = s.reduceMotion ? "reduce" : "";
      root.dataset.cb = s.colorblind ? "1" : "";
      document.documentElement.style.setProperty("--hud", String(HUD_SCALE[(forcedHud as HudSize) || s.hud] ?? 1));
      if (this.ui) requestAnimationFrame(() => fitTexts(this.ui.root));
    });
    sfx.volume = () => this.settings.value.sfx / 100;
    music.volume = () => this.settings.value.music / 100 * (singer.singing ? 0.35 : 1);   // 0.43: Lan hát thì nhạc nền nhỏ lại
    singer.volume = () => this.settings.value.music / 100;
    singer.onSongEnd = () => { if ((this.stageOn || this.indoors) && this.stageLevel > 0.3) sfx.play("clap"); };
    ambience.volume = () => this.settings.value.ambience / 100;
    voice.volume = () => this.settings.value.sfx / 100;
    // chọn "Tiếng Việt" mà máy không có giọng đọc tiếng Việt → tự dùng giọng líu lo
    voice.mode = () => (VOICE_ENABLED ? this.settings.value.voice : "off"); // "Tiếng Việt" luôn là tiếng nói thật (giọng máy hoặc file có sẵn), không tự rơi về líu lo
    const unlock = () => { sfx.unlock(); music.start(); voice.prime(); };
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("touchend", unlock, true);
    // 0.33.1: thoát đa nhiệm rồi vào lại → gọi âm thanh dậy (iOS đưa AudioContext về "interrupted"); lần chạm kế tiếp sẽ tạo lại nếu vẫn chưa kêu
    sfx.onRebuild.push(() => { music.reset(); ambience.reset(); });
    const wake = () => { if (document.visibilityState !== "hidden") sfx.wake(false); };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pageshow", wake);
    window.addEventListener("focus", wake);
    document.addEventListener("keydown", unlock, true);
    document.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest?.(".btn, .dlg-choice, .interact")) { this.settings.haptic(); sfx.play("tap"); } }, true);

    // 0.102.1: lần trước bị máy tắt giữa chừng (thiếu bộ nhớ) → bật Tiết kiệm pin trước khi dựng phố
    this.rescued = this.safeBoot.crashes > 0 && !saverOn(this.settings.value);
    if (this.rescued) this.settings.set(SAVER_ON);
    await this.world.init(this.hosts.world, this.settings.value.quality);
    await this.loadWithRetry();
    await splashDone;
    await this.loading.finish();

    this.buildUi();
    await this.fader.run(() => {
      this.loading.el.remove();
      this.showMenu();
    });
  }

  // ---------------------------------------------------------------- tải

  private async tasks(): Promise<LoadTask[]> {
    const fonts: LoadTask[] = ["700", "500"].map((w) => ({
      name: "font/" + w,
      run: () => document.fonts.load(`${w} 32px "Be Vietnam Pro"`, "Góc Phố Việt ỹữự").then((f) => {
        if (!f.length) throw new Error("Không tải được font " + w);
      }),
    }));
    const art: LoadTask[] = [
      { name: "ui/logo", run: () => loadImage(UI_ART + "logo.png") },
      ...ICON_NAMES.map((n) => ({ name: "icon/" + n, run: () => loadImage(ICONS + n + ".svg") })),
    ];
    const worldTasks = await this.world.loadTasks();
    const build: LoadTask = { name: "world/build", weight: 3, run: async () => this.world.build() };
    // dựng khu phố phải chạy sau khi tải xong các lớp → tách 2 đợt
    return [...fonts, ...art, ...worldTasks, build];
  }

  private async loadWithRetry(): Promise<void> {
    for (;;) {
      try {
        const loader = new AssetLoader((p) => this.loading.set(p * 0.999));
        const all = await this.tasks();
        const build = all.pop()!;
        const total = all.reduce((s, t) => s + (t.weight ?? 1), 0) + (build.weight ?? 1);
        await loader.run(all);
        // đợt 2: dựng khu phố (tính tiếp vào cùng thanh tiến độ)
        await build.run();
        this.loading.set(total / total);
        return;
      } catch (e) {
        console.warn("[Boot] Lỗi tải:", e);
        await new Promise<void>((resolve) => this.loading.showError(resolve));
      }
    }
  }

  // ---------------------------------------------------------------- UI

  private buildUi(): void {
    const { ui, screens } = this.hosts;
    this.ui = new MasterUI(ui, this.state);
    this.ui.needDaily = () => { void this.daily.items; };
    // Phase 63: chỉ đọc trạng thái đã lưu (không tạo nhiệm vụ mới ngoài ý muốn như khi gọi daily.items)
    this.ui.hasReward = () => {
      const s = this.state.value, d = s.daily;
      const ready = (q: { current: number; target: number; claimed: boolean }) => q.current >= q.target && !q.claimed;
      return !!(d && d.day === s.day && d.items.some(ready)) || Object.values(s.eventq ?? {}).some((items) => items.some(ready));
    };
    window.addEventListener("resize", () => fitTexts(this.ui.root));
    this.ui.onAction((id) => {
      if (id === "settings") {
        this.settingsPanel.show(() => void this.backToMenu(), () => this.saveManually());
        return true;
      }
      if (id === "shop" || id === "addMoney") {
        this.openShop();
        return true;
      }
      if (id === "sell") {
        this.openOrders();
        return true;
      }
      if (id === "ingredients") {
        this.ingredientsPanel.show();
        return true;
      }
      if (id === "stall") {
        this.stallPanel.show();
        return true;
      }
      if (id === "inventory") {
        this.bagPanel.show("bag");
        return true;
      }
      if (id === "decorate") {
        this.decoratePanel.two = false;
        this.decoratePanel.show();
        return true;
      }
      if (id === "upgrade") {
        this.upgradePanel.show();
        return true;
      }
      if (id === "quests") {
        this.questLog.show();
        return true;
      }
      if (id === "map") {
        this.mapPanel.show();
        return true;
      }
      if (id === "weather") {
        const d = this.state.value.day;
        this.weatherPanel.show(this.state.value, this.time.kind, [0, 1, 2].map((i) => this.time.kindOf(d, i)));
        return true;
      }
      return false;
    });

    // Phase 2: chạm điểm tương tác trên phố
    this.world.onHotspot((h) => void this.visit(h));

    // Phase 9: tạp hoá Cô Ba
    this.shopPanel = new ShopPanel(this.hosts.app, this.state, this.biz, (total) => {
      sfx.play("buy");
      this.ui.toast(`Đã mua hàng: −${formatMoney(total)}`);
      this.saveNow();
      this.tutorialEvent("bought");
    });
    // Phase 53: chợ đầu mối
    this.biz.wholesale = this.wholesale;
    this.wholesale.costMul = () => this.biz.costMul();
    this.wholesale.gate = () => this.areas.unlocked("cho");
    try { if (sessionStorage.getItem("gpv.test.nowholesale") === "1") this.wholesale.enabled = false; } catch { /* bỏ qua */ }
    this.wholesalePanel = new WholesalePanel(this.hosts.app, this.state, this.wholesale, (total) => {
      sfx.play("buy");
      this.ui.toast(`Đã mua hàng ở chợ: −${formatMoney(total)}`);
      this.saveNow();
    });

    // Phase 54: rang xay tại quán (mở từ uy tín Lv.3)
    this.roast.costMul = () => this.biz.costMul();
    this.roast.gate = () => (this.state.value.repLevel ?? 1) >= 3;
    try { if (sessionStorage.getItem("gpv.test.noroast") === "1") this.roast.enabled = false; } catch { /* bỏ qua */ }
    this.roastPanel = new RoastPanel(this.hosts.app, this.state, this.roast, () => {
      sfx.play("buy");
      this.saveNow();
    });

    // Phase 8: khách hàng + đơn hàng
    const cs = this.world.customers;
    this.ordersPanel = new OrdersPanel(this.hosts.app, cs, this.biz, {
      ready: (uid) => this.serveReady(uid),
      brew: (uid) => void this.brewFor(uid),
      quick: (uid) => { const c = cs.waitingBy(uid); if (c && (!c.usual || c.guessed)) void this.quickBrew(this.biz.recipe(c.recipe), { uid }); },
      dismiss: (uid) => { if (cs.dismiss(uid)) this.ui.toast("Đã báo khách hết món."); this.ordersPanel.render(); },
    });
    this.ordersPanel.delivery = { delivery: this.delivery, now: () => this.state.value.day * 1440 + this.state.value.minuteOfDay, text: (items) => this.deliveryText(items),
      join: () => this.joinDelivery(), accept: (id) => this.acceptDelivery(id), decline: (id) => this.declineDelivery(id) };
    // Phase 45: khách quen
    this.regularsPanel = new RegularsPanel(this.hosts.app, this.regulars, (id) => { const r = this.biz.recipe(id); return { name: r.name, icon: r.icon, open: this.biz.openRecipes.some((o) => o.id === id) }; });
    this.ordersPanel.regulars = { name: (id) => regular(id)?.name ?? id, tier: (id) => TIER_NAME[this.regulars.tier(id)], guess: (uid, r) => this.guessUsual(uid, r), notebook: () => this.regularsPanel.show() };
    cs.pickRegular = () => {
      if (this.tutorial.active) return null;
      const day = this.state.value.day;
      const d = this.regulars.pick(day, (id) => this.biz.openRecipes.some((o) => o.id === id), [...cs.queue.flatMap((c) => c.reg ? [c.reg] : []), ...this.growth.moved], false, cs.types());   // Phase 59: khách quen đã chuyển đi thì không ghé nữa   // chỉ loại khách đang ghé quán ở cấp uy tín này
      if (!d) return null;
      this.regulars.arrived(d.id, day);
      return { id: d.id, look: d.look, type: d.type, recipe: d.fav, usual: this.regulars.known(d.id) };
    };
    // 0.112.0: danh sách sống của trình duyệt, không phải dò cả trang mỗi khung hình
    const openBoards = document.getElementsByClassName("overlay open"), openTalks = document.getElementsByClassName("dialogue open");
    this.world.isPaused = () => this.fader.busy || this.world.editMode || openBoards.length > 0 || openTalks.length > 0;
    cs.rate = () => this.guestRate(this.time.kind);
    cs.patienceMul = () => this.upgrades.patienceMul * this.dream.patienceMul * this.ch2.patienceMul();   // Phase 50: quán có chỗ ngồi, khách chờ được lâu hơn
    cs.drainMul = () => this.staff.calmMul(this.state.value.minuteOfDay) * this.big.drainMul(this.state.value.day, this.state.value.minuteOfDay);
    cs.pick = (type) => this.pickRecipe(type);
    cs.iconOf = (id) => this.biz.recipe(id).icon;
    cs.types = () => customerTypes(this.biz.level);
    cs.onLost = (c) => this.guestLost(c.reg);
    const sell = this.hosts.ui.querySelector<HTMLElement>('[data-action="sell"]')!;
    this.badge = document.createElement("span");
    this.badge.className = "sell-badge";
    this.badge.hidden = true;
    sell.appendChild(this.badge);
    let lastFront = 0;
    cs.onChange = () => {
      const n = cs.queue.length;
      const f = cs.front?.uid ?? 0;
      if (f && f !== lastFront) {
        // khách mới tới trước quầy: chuông + gọi món bằng giọng của mình
        sfx.play("arrive");
        const c = cs.front!;
        voice.say(c.look, c.usual && !c.guessed ? "Như mọi khi nha!" : `Cho ${c.type === "student" ? "em" : "tôi"} một ly ${this.biz.recipe(c.recipe).name} nha!`);
      }
      lastFront = f;
      this.badge.hidden = n === 0;
      this.badge.textContent = String(n);
      if (this.ordersPanel.isOpen) this.ordersPanel.render();
    };
    this.world.onCustomer((c) => {
      if (c.state === "leaving") return;
      this.openOrders();   // 0.109.0: khách nào cũng phục vụ được, không phải đợi tới lượt
    });
    this.summaryPanel = new DaySummaryPanel(this.hosts.app);
    this.summaryPanel.brand = () => this.achievements.profile.shop;
    this.summaryPanel.recipeOf = (id) => this.biz.recipe(id);
    // Phase 112: mục tiêu ngày mai
    this.goals = new Goals(this.state, this.biz, this.upgrades);
    try { if (sessionStorage.getItem("gpv.test.nogoal") === "1") this.goals.enabled = false; } catch { /* bỏ qua */ }
    this.goals.dueTomorrow = () => (this.debt.enabled && isDueDay(this.state.value.day + 1) ? this.debt.dues().reduce((n, x) => n + x.amount, 0) : 0);
    this.summaryPanel.goals = () => (this.goals.enabled ? { today: this.goals.now, offers: this.goals.offers(summarize(this.state.value)) } : { today: null, offers: [] });
    this.ui.goal = () => this.goals.now;
    this.summaryPanel.market = () => this.wholesale.available();
    this.summaryPanel.roast = () => this.roast.available();
    this.fx = new Fx(this.hosts.app);
    this.buildTutorialBar();
    this.time.onDayEnd(() => void this.daySummary(false));

    // Phase 7: kho, thực đơn, pha chế
    this.ingredientsPanel = new IngredientsPanel(this.hosts.app, this.biz, () => this.ui.invoke("shop"));
    this.stallPanel = new StallPanel(this.hosts.app, this.biz, (r) => void this.brew(r), () => void this.daySummary(true));
    this.stallPanel.onQuick = (r) => void this.quickBrew(r);
    // Phase 46: món của riêng quán
    this.biz.specials = this.specials;
    this.specialsPanel = new SpecialsPanel(this.hosts.app, this.specials, { tryBrew: (id) => void this.trySpecial(id), changed: () => this.specialsChanged(), toast: (t) => this.ui.toast(t, 3200) });
    this.stallPanel.onSpecials = () => this.specialsPanel.show();
    this.brewPanel = new BrewPanel(this.hosts.app);
    this.brewPanel.fxOn = () => this.fx.on;
    this.brewPanel.scene = () => {   // 0.102: nền phố theo giờ và thời tiết
      const v = this.state.value, h = v.minuteOfDay / 60, k = v.weather.kind ?? "sunny";
      return { time: h >= 6 && h < 16.5 ? "day" : h >= 16.5 && h < 19 ? "eve" : "night", rain: k === "lightRain" || k === "heavyRain" };
    };
    this.brewPanel.ease = () => this.upgrades.brewEase * this.health.easeMul;   // Phase 49: mệt thì khó canh vạch
    const noBeginner = (() => { try { return sessionStorage.getItem("gpv.test.nobeginner") === "1"; } catch { return false; } })();
    this.brewPanel.beginner = () => !noBeginner && this.screen === "game" && (this.state.value.lifetime?.cups ?? 0) < 10;   // Bản 0.67: 10 ly đầu khách dễ tính hơn

    // Phase 13: trang trí + chế độ sắp xếp
    this.decoratePanel = new DecoratePanel(this.hosts.app, this.decor, () => this.state.value.money, {
      buy: (id) => this.buyDecor(id), place: (id) => this.placeDecor(id), style: (id) => this.pickStyle(id), arrange: () => this.startEdit(null),
      permit: () => { this.decoratePanel.close(); this.goOffices(); },
    }, () => { const n = this.papers.decorNeeds(); return n && (this.papers.status("sidewalk") === "expired" ? "Giấy phép vỉa hè đã hết hạn, gia hạn mới đặt thêm đồ được" : "Cần Giấy phép vỉa hè mới đặt được đồ ra phố"); });
    this.editBar = new EditBar(this.hosts.app, {
      flip: () => { const u = this.world.selectedDecor; if (u !== null) { this.decor.flip(u); this.showDecor(); } },
      store: () => { const u = this.world.selectedDecor; if (u !== null && this.decor.store(u)) { this.world.selectDecor(null); this.showDecor(); this.ui.toast("Đã cất vào kho."); } },
      done: () => this.endEdit(),
    });
    const twoOf = (uid: number | null) => !!this.decor.placed.find((q) => q.uid === uid)?.two;
    this.decoratePanel.has2 = () => this.cart2.owned;
    this.decoratePanel.style2 = () => this.cart2.style;
    this.decor.ownMax = () => (this.cart2.owned ? OWN_MAX * 2 : OWN_MAX);
    this.world.decorClamp = (x, y) => { const two = twoOf(this.world.selectedDecor); return this.decorToWorld({ ...Decor.clamp(x - this.decorDX(two), y), two }); };
    this.world.onDecorSelect = (uid) => { const p = this.decor.placed.find((q) => q.uid === uid); this.editBar.select(p ? this.decor.def(p.id).name : null); };
    this.world.onDecorMove = (uid, x, y) => { this.decor.move(uid, x - this.decorDX(twoOf(uid)), y); this.showDecor(); };

    // Phase 12: nâng cấp quầy
    this.upgradePanel = new UpgradePanel(this.hosts.app, this.upgrades, () => this.state.value.money, (id) => this.buyUpgrade(id), () => this.plansPanel.show(), () => this.cafePanel.show());
    this.plans.stallLevel = () => this.upgrades.stallLevel;
    this.staff.stallLevel = () => this.upgrades.stallLevel;
    this.staff.onCart2 = (id) => this.cart2.owned && this.cart2.helpers.includes(id);
    this.cart2.mainZone = () => this.areas.stall.id;
    this.cart2.unlocked = (id) => this.areas.unlocked(id);
    this.cart2.cafeOpen = () => this.dream.open;
    try { if (sessionStorage.getItem("gpv.test.norent") === "1") this.debt.enabled = false; } catch { /* bỏ qua */ }
    this.debtPanel = new DebtPanel(this.hosts.app, this.debt, () => this.state.value.money, () => this.canBrewAny(), {
      borrow: (kind, amount) => this.borrowMoney(kind, amount), repay: (kind, all) => this.repayDebt(kind, all), help: () => this.askHelp(), shop: () => this.openShop(), roles: () => this.openRoles(),
    });
    // Phase 34: mức tin cậy của từng người tác động tới tiền trọ, phí vay, giá nhập, lượng khách, tiền tip
    try { if (sessionStorage.getItem("gpv.test.noroles") === "1") this.roles.enabled = false; } catch { /* bỏ qua */ }
    this.rolesPanel = new RolesPanel(this.hosts.app, this.roles);
    this.events.roles = this.roles;
    this.debt.rentMul = () => this.roles.rentMul;
    this.debt.feeMul = () => this.roles.interestMul;
    this.ui.onWallet = () => this.openDebt();
    // Phase 31: chuyện đời sống
    try { if (sessionStorage.getItem("gpv.test.noevents") === "1") this.events.enabled = false; } catch { /* bỏ qua */ }
    this.events.kind = () => this.time.kind;
    this.events.canopy = () => this.upgrades.levels.canopy ?? 0;
    this.events.skipTo = (m) => { if (this.state.value.minuteOfDay < m) this.time.set(this.state.value.day, m); };
    this.events.itemName = (id) => INGREDIENTS.find((x) => x.id === id)?.name ?? id;
    this.events.whoName = (id) => friend(id)?.name ?? id;
    this.eventPanel = new EventPanel(this.hosts.app, this.events, () => { this.saveNow(); });
    this.biz.costMul = () => this.events.costMul * this.roles.costMul;
    // Phase 32: luật chung cho mọi người
    try { if (sessionStorage.getItem("gpv.test.nolaw") === "1") { this.law.enabled = false; this.world.law.enabled = false; } } catch { /* bỏ qua */ }
    this.lawPanel = new LawPanel(this.hosts.app, this.law, () => this.state.value.day);
    this.events.onLaw = (who, kind) => this.stageLaw(who, kind);
    // Phase 33: đèn giao thông, xe của các lực lượng
    try {
      if (sessionStorage.getItem("gpv.test.crossing") === "1") this.world.crossingOn = true;
      this.world.setSignals(sessionStorage.getItem("gpv.test.lights") === "1");   // 0.37: bỏ ngã ba nên mặc định không còn đèn; bài kiểm tra cũ vẫn bật lại được
      // 0.34: phố thoáng hơn (bớt xe, bớt người qua đường); người / xe vi phạm đi tới rồi đi khuất chứ không tự hiện ra
      if (sessionStorage.getItem("gpv.test.dense") === "1") this.world.law.walkIn = false; else { this.world.traffic.density = 0.6; this.world.life.calm = 0.67; }
      if (sessionStorage.getItem("gpv.test.noforces") === "1") this.forcesOn = false;
      if (sessionStorage.getItem("gpv.test.noarcs") === "1") this.arcs.enabled = false;   // Phase 38
      if (sessionStorage.getItem("gpv.test.nominds") === "1") this.world.minds.enabled = false;
      if (sessionStorage.getItem("gpv.test.noclasses") === "1") { this.world.life.classesOn = false; this.world.xeomOn = false; }
    } catch { /* bỏ qua */ }
    {
      // 0.35: cư dân tự ghé quầy khi quầy đang bán và hàng chưa quá dài; lời khen / chê lan trên phố đổi uy tín (tối đa 3 điểm mỗi ngày)
      const M = this.world.minds;
      M.tr = tr;
      this.world.customers.tr = tr;
      M.onChange = () => { if (this.screen === "game") this.state.patchQuiet({ minds: M.save() }); };
      M.shop = () => this.state.value.profile?.shop || "quán";
      M.stallOpen = () => this.screen === "game" && !this.tutorial.active && this.world.customers.autoSpawn && this.world.customers.rate() > 0 && this.world.customers.queue.length < 4;
      M.onGossip = (sign) => {
        const s = this.state.value, day = s.day;
        if (this.gossip.day !== day) this.gossip = { day, n: 0, told: false };
        if (this.gossip.n >= 3) return;
        this.gossip.n++;
        this.state.update((d) => { d.reputation = Math.max(0, d.reputation + sign); d.minds = M.save(); });
        if (!this.gossip.told && this.screen === "game") { this.gossip.told = true; this.ui.toast(sign > 0 ? "Có người khen quán bạn với hàng xóm: +1 uy tín" : "Có người chê quán bạn với hàng xóm: −1 uy tín"); }
      };
      this.world.customers.onMood = (cu) => {
        if (!cu.who) return;
        M.served(cu.who, cu.mood);
        this.state.patchQuiet({ minds: M.save() });
        // 0.101.99: khách đặc biệt nhận món ở xe rồi kể chuyện (không kể nếu bỏ về vì chờ lâu)
        if (isSpecialId(cu.who) && cu.mood !== "angry") void this.specialStory(cu.who);
      };
      M.recipeFor = (id) => (isSpecialId(id) && this.specialDue().includes(id) ? SPECIAL_BY_ID[id].recipe : undefined);
      // tới giờ quen thì mời khách đặc biệt ghé xe (mỗi 4 giây thật xét một lần)
      let invT = 0;
      this.world.onTick((dt) => {
        invT += dt;
        if (invT < 4) return;
        invT = 0;
        for (const id of this.specialDue()) {
          if (this.world.customers.list.some((c) => c.who === id)) continue;
          M.invite(id, this.state.value.minuteOfDay);
        }
      });
    }
    this.lawPanel.showForces = () => this.forcesOn;
    this.events.onService = (force, label, stay, extra) => this.callForce(force, label, undefined, stay, extra);
    // 0.33.1: xe công vụ dừng đèn đỏ; khói, nốt nhạc, còi xe ưu tiên
    this.world.law.stops = () => this.world.playerStops.concat(this.world.signals.enabled ? [{ x: JUNCTION.stopNear, red: this.world.signals.main !== "green" }, ...(this.world.crossing.enabled ? [{ x: CROSSING.stopNear, red: this.world.crossing.main !== "green" }] : [])] : []);
    this.world.onKerb = () => { if (this.screen === "game") this.ui.toast("Muốn sang bên kia thì đi ở vạch kẻ trắng nhé.", 2200); };
    this.world.law.onFx = (kind, x, y) => this.world.vfx.emit(kind, x, y, kind === "smoke" ? 2 : 5);
    this.world.law.onSiren = () => { this.sirens++; if (this.screen === "game") sfx.play("siren"); };
    this.world.traffic.onRunner = (v) => this.caughtRunner(v.uid, v.id);
    this.world.law.onLeave = () => this.releaseHeld();
    this.world.law.onHandle = (who) => { const k = this.lawNow; this.lawNow = null; return k && k.who === who ? this.settleLaw(k.who, k.kind) : { text: "", fine: false }; };
    this.debtPanel.mods = () => (this.events.enabled ? modLines(this.events.mods, this.state.value.day) : []);
    this.summaryPanel.dues = () => (this.debt.enabled && isDueDay(this.state.value.day) ? this.debt.dues() : []);
    this.plansPanel = new PlansPanel(this.hosts.app, this.plans, () => this.state.value.money, { helper: (on) => this.setHelper(on), fund: (id) => this.fundProject(id), staff: () => { this.plansPanel.close(); this.staffPanel.show(); }, cart2: () => { this.plansPanel.close(); this.cart2Panel.show(); }, dream: () => { this.plansPanel.close(); this.dreamPanel.show(); }, dreamOn: () => this.dream.enabled, chain: () => { this.plansPanel.close(); this.chainPanel.show(); }, chainLine: () => (this.chain.owned.length ? `Đang có ${this.chain.owned.length} quán. Chọn quản lý, món chủ lực, ghé thăm.` : this.chain.level < 6 ? `Mở thêm quán ở nơi khác. Cần uy tín Lv.6.` : "Mở thêm quán ở nơi khác, giao quản lý trông.") });
    // Phase 55: dạy nghề
    this.staff.lessonGood = (id) => this.mentor.goodBonus(id);
    this.staff.lessonFast = (id) => this.mentor.fastMul(id);
    try { if (sessionStorage.getItem("gpv.test.nomentor") === "1") this.mentor.enabled = false; } catch { /* bỏ qua */ }
    this.mentorPanel = new MentorPanel(this.hosts.app, this.mentor, this.staff, { teach: (id) => this.teachStaff(id), holdClass: () => this.holdMentorClass() });
    this.staffPanel = new StaffPanel(this.hosts.app, this.staff, () => this.state.value.minuteOfDay, { shift: (id, sh) => this.setStaffShift(id, sh), mentor: () => this.mentor.available(), openMentor: () => { this.staffPanel.close(); this.mentorPanel.show(); } });
    this.cart2Panel = new Cart2Panel(this.hosts.app, this.cart2, this.staff, () => this.state.value, { buy: (z) => this.buyCart2(z), zone: (z) => this.setCart2Zone(z), helper: (id) => this.setCart2Helper(id), shift: (id, sh) => this.setCart2Shift(id, sh), decorate: () => { this.cart2Panel.close(); this.decoratePanel.two = true; this.decoratePanel.show(); }, branch: () => this.upgradeBranch(), staff: () => { this.cart2Panel.close(); this.staffPanel.show(); } });
    this.cart2Panel.charm = () => this.decor.charm2;
    this.chain.cafeOpen = () => this.dream.open;
    this.chain.raining = () => this.time.kind === "lightRain" || this.time.kind === "heavyRain";
    this.chainPanel = new ChainPanel(this.hosts.app, this.chain, () => this.state.value.money, {
      open: (id) => this.chainDo(id, () => this.chain.openSite(id), `${chainSite(id).name} đã khai trương!`, true),
      up: (id) => this.chainDo(id, () => this.chain.upgrade(id), `${chainSite(id).name} rộng rãi hơn rồi.`, true),
      visit: (id) => this.visitSite(id),
      mgr: (id, m) => { sfx.play("tap"); this.chain.setManager(id, m); this.chainPanel.show(id); },
      dish: (id, d) => { sfx.play("tap"); this.chain.setDish(id, d); this.chainPanel.show(id); },
      answer: (p) => { const r = this.chain.answer(p); if (typeof r === "string") { sfx.play("error"); this.ui.toast(r); } else { sfx.play(p === "a" ? "done" : "tap"); this.saveNow(); } this.chainPanel.show(); },
    });

    // Phase 6: hội thoại + nhiệm vụ
    this.dialogue = new Dialogue(this.hosts.app, import.meta.env.BASE_URL + "art/chars/");
    this.questOffer = new QuestOfferPanel(this.hosts.app);
    this.questDone = new QuestDonePanel(this.hosts.app);
    this.questLog = new QuestLogPanel(this.hosts.app, this.quests, (id) => this.state.value.quests.find((q) => q.id === id)?.current ?? 0,
      this.daily, () => this.state.value.day, (id) => this.claimDaily(id), () => this.journalPanel.show(),
      { checkin: this.checkin, events: this.eventq, onCheckIn: () => this.claimCheckIn(), onClaimEvent: (id) => this.claimEventQuest(id) });
    this.questLog.goal = () => this.goals.now;

    // Phase 16: túi đồ + hồ sơ + thành tựu
    this.bagPanel = new BagPanel(this.hosts.app, this.biz, this.decor, this.achievements, () => { this.applyLook(); this.saveNow(); }, this.papers, () => this.goOffices());
    this.bagPanel.playerLook = () => this.story.look;
    this.bagPanel.motive = () => (this.story.motive ? MOTIVES[this.story.motive].name : "");
    this.prologue = new Prologue(this.hosts.app);

    // Phase 18: người kiểm tra tới trước quầy → hội thoại + kết quả, xong thì họ rời đi
    this.world.patrol.onInspect = (id) => void this.inspect(id === "tratu" ? "sidewalk" : "food").finally(() => this.world.patrol.release(id));

    // Phase 19: bản đồ + các khu mới
    this.mapPanel = new MapPanel(this.hosts.app, this.areas, {
      here: () => zoneAt(this.world.player.pos.x).id,
      quest: () => this.questGuide(),
      cart2: () => this.cart2.zone?.id ?? null,
      changes: () => this.growth.log,
      chill: () => this.chillPanel.show(),
    }, (id) => void this.travel(id), (id) => void this.moveStall(id));
    this.chillPanel = new ChillPanel(this.hosts.app, this.chill, { why: (id) => this.chillWhy(id), play: (id) => void this.playChill(id), best: (id) => this.chill.best(id) });
    this.world.onEdge = () => { const n = this.areas.next; if (n && this.screen === "game") this.ui.toast(`Phía trước là ${n.name} — mở khi uy tín đạt Lv.${n.level}`, 2600); };

    // Phase 17: giấy tờ, cơ quan, thuế
    this.upgrades.needPaper = (id, next) => this.papers.upgradeNeeds(id, next);
    this.officesPanel = new OfficesPanel(this.hosts.app, this.papers, () => ({ day: this.state.value.day, minute: this.state.value.minuteOfDay, money: this.state.value.money }), {
      apply: (id) => this.applyPaper(id), quiz: () => void this.takeQuiz(),
      go: (room) => this.goRoom(room),
      ...(this.law.enabled ? { law: () => { this.officesPanel.close(); this.openLaw(); } } : {}),
    });
    this.quizPanel = new QuizPanel(this.hosts.app, this.papers);
    this.insidePanel = new InsidePanel(this.hosts.app, this.papers, {
      top: () => ({ minute: this.state.value.minuteOfDay, money: this.state.value.money, rain: this.brewPanel.scene()?.rain ?? false }),
      act: (kind, arg) => this.officeAct(kind, arg),
      shopName: () => this.achievements.profile.shop || "Chủ quán",
      leave: () => this.leaveRoom(),
      more: (room, who) => roomJobs(room, { papers: this.papers, health: this.health, debt: this.debt, day: this.state.value.day, minute: this.state.value.minuteOfDay, money: this.state.value.money, law: this.law.enabled, fair: this.fair.enabled, who }),
      open: (id) => this.openFromRoom(id),
    });

    // Phase 15: nhật ký hàng xóm + tặng nước
    this.journalPanel = new JournalPanel(this.hosts.app, this.relations, (id) => this.biz.recipe(id).name, () => { this.journalPanel.close(); this.openArcs(); });
    this.arcsPanel = new ArcsPanel(this.hosts.app, this.arcs, () => currentLevel(this.state.value), () => this.state.value.day);
    this.giftPanel = new GiftPanel(this.hosts.app, this.biz, this.relations);

    // Phase 11: cấp uy tín — chạm ô ngôi sao trên HUD để xem
    this.reputationPanel = new ReputationPanel(this.hosts.app, () => { this.reputationPanel.close(); this.openBrand(); });
    this.brandPanel = new BrandPanel(this.hosts.app, this.brand, () => ({ shop: this.achievements.profile.shop, level: currentLevel(this.state.value), money: this.state.value.money }),
      { sign: () => this.buyBrandSign(), cups: () => this.buyBrandCups() });
    this.levelUpPanel = new LevelUpPanel(this.hosts.app);
    // Phase 20: mùa & sự kiện — chạm tờ lịch trên HUD để xem Lịch mùa
    this.decor.eventActive = (id) => this.seasons.eventActive(id);
    this.seasonPanel = new SeasonPanel(this.hosts.app, this.seasons, () => this.claimEventGift());
    const cal = this.hosts.ui.querySelector<HTMLElement>('[data-name="CalendarPanel"]')!;
    cal.style.cursor = "pointer";
    cal.style.pointerEvents = "auto";
    cal.addEventListener("click", () => { if (this.screen === "game") { sfx.play("tap"); this.seasonPanel.show(); } });
    const repPill = this.hosts.ui.querySelector<HTMLElement>('[data-name="ReputationPanel"]')!;
    repPill.style.cursor = "pointer";
    repPill.style.pointerEvents = "auto"; // các ô HUD mặc định không nhận chạm
    repPill.addEventListener("click", () => { if (this.screen === "game") { sfx.play("tap"); this.reputationPanel.show(this.state.value); } });

    // Phase 5: đồng hồ chạy khi đang trong game và không mở bảng nào; ánh sáng + thời tiết theo trạng thái
    this.weatherPanel = new WeatherPanel(this.hosts.app);
    // Phase 47: thời tiết lớn — bản tin, chuẩn bị, đổi thời tiết của buổi
    try { if (sessionStorage.getItem("gpv.test.nobigwx") === "1") this.big.enabled = false; } catch { /* bỏ qua */ }
    this.time.big = { kindAt: (d, sl) => this.big.kindAt(d, sl), decorate: (w, d, m) => this.big.decorate(w, d, m) };
    this.weatherPanel.big = {
      upcoming: () => this.big.upcoming(this.state.value.day),
      prepped: (d, id) => this.big.prepped(d, id),
      prepare: (d, id) => this.prepareBig(d, id),
      dayLabel: (d) => this.bigDayLabel(d),
      hot: (k) => (k === "nong" ? 6 : 0),
      active: (slot) => { const d = this.state.value.day, k = this.big.on(d); if (!k) return null; return k === "bao" ? (slot > 0 ? k : null) : k === "ngap" ? (slot === 0 ? k : null) : (slot < 2 ? k : null); },
    };
    this.world.onTick(() => this.bigTick());
    // Phase 48: hội chợ cuối tuần
    try { if (sessionStorage.getItem("gpv.test.nofair") === "1") this.fair.enabled = false; } catch { /* bỏ qua */ }
    this.fair.stormy = (d) => this.big.on(d) === "bao";
    this.fairPanel = new FairPanel(this.hosts.app, this.fair, {
      today: () => ({ day: this.state.value.day, minute: this.state.value.minuteOfDay }),
      register: (d) => this.registerFair(d),
      quiz: () => this.biz.openRecipes.filter((r) => !r.custom && r.kind !== "food").map((r) => ({ name: r.name, icon: r.icon, parts: Object.keys(r.needs).filter((id) => id !== "cup").map((id) => INGREDIENTS.find((i) => i.id === id)?.name ?? id) })),
      played: (g, score) => { const t = this.fair.played(this.state.value.day, g, score); if (t) sfx.play("coin"); this.saveNow(); return t; },
    });
    if (this.fair.enabled) this.stallPanel.onFair = () => this.fairPanel.show();
    this.world.onTick(() => this.fairTick());
    // Phase 49: sức khoẻ và phòng trọ
    try { if (sessionStorage.getItem("gpv.test.nohealth") === "1") this.health.enabled = false; } catch { /* bỏ qua */ }
    this.roomPanel = new RoomPanel(this.hosts.app, this.health, {
      today: () => ({ day: this.state.value.day, minute: this.state.value.minuteOfDay, money: this.state.value.money }),
      nap: () => this.napRoom(), meal: () => this.mealRoom(), buy: (id) => this.buyRoom(id),
    });
    this.ui.onEnergy = () => { if (this.screen === "game" && this.health.enabled) { sfx.play("tap"); this.roomPanel.show(); } };
    this.brewPanel.speed = () => this.health.speed;
    this.world.onTick(() => this.healthTick());
    // Phase 50: giấc mơ có mặt bằng
    try { if (sessionStorage.getItem("gpv.test.nodream") === "1") this.dream.enabled = false; } catch { /* bỏ qua */ }
    this.dream.hasPaper = () => this.papers.valid(DREAM.paper);
    this.dreamPanel = new DreamPanel(this.hosts.app, this.dream, {
      day: () => this.state.value.day, money: () => this.state.value.money,
      brand: () => this.achievements.profile.shop,
      motive: () => this.story.motive,
      stats: () => { const s = this.state.value, l = s.lifetime; return { days: s.day, cups: l?.cups ?? 0, revenue: l?.revenue ?? 0, happy: l?.happy ?? 0, friends: FRIENDS.filter((f) => this.relations.hearts(f.id) >= 3).length, regulars: this.regulars.knownCount, specials: this.specials.list.length }; },
      wishes: () => this.dreamWishes(),
      sign: () => this.signDream(), open: () => this.openDream(), enter: () => void this.enterCafe(),
      ch2: () => (this.ch2.started ? { progress: this.ch2.progress, path: this.ch2.path ? PATH_NAME[this.ch2.path] : null } : null),
      ch2End: () => { this.dreamPanel.close(); this.ch2Ending(false); },
      continued: () => { this.dream.markEnded(); this.saveNow(); this.ui.toast("Câu chuyện khép lại, nhưng góc phố vẫn thức dậy mỗi sáng. Chơi tiếp thôi!", 3600); },
    });
    // Phase 51: bàn ghế — khách ngồi lại, gọi thêm, mang ra bàn, dọn bàn
    try { if (sessionStorage.getItem("gpv.test.noseat") === "1") this.seatsOn = false; } catch { /* bỏ qua */ }
    this.world.customers.seats = () => this.seatList();
    this.world.customers.sitChance = () => (this.seatsOn && !this.cafe.partySoon(this.state.value.day, this.state.value.minuteOfDay) ? 0.45 : 0);   // 0.101.100: sắp có tiệc thì chừa bàn
    this.world.customers.onSit = () => this.tableStat((t) => { t.sat++; });
    this.ordersPanel.tables = { seats: () => this.seatList(), serve: (uid) => this.serveTable(uid), brew: (uid) => void this.brewTable(uid),
      quick: (uid) => { const c = this.world.customers.seated.find((x) => x.uid === uid); if (c?.more) void this.quickBrew(this.biz.recipe(c.more), { seat: uid }); } };
    this.world.onTick(() => { if (this.screen === "game" && this.dream.enabled) this.world.setShop(this.dream.stage, this.achievements.profile.shop); });
    this.setupCafe();
    this.setupCounter();
    // Phase 56: quán đối diện — ki-ốt bên kia đường kéo bớt khách vãng lai
    try { if (sessionStorage.getItem("gpv.test.norival") === "1") this.rival.enabled = false; } catch { /* bỏ qua */ }
    this.rival.regulars = () => this.regulars.knownCount;
    this.rivalPanel = new RivalPanel(this.hosts.app, this.rival, {
      day: () => this.state.value.day, money: () => this.state.value.money,
      repLevel: () => currentLevel(this.state.value), regulars: () => this.regulars.knownCount,
      buyCard: () => this.rivalCard(), cookie: () => this.rivalCookie(),
    });
    this.world.customers.toRival = () => this.screen === "game" && Math.random() < this.rival.pull(this.state.value.day);
    this.world.customers.onRival = () => { const d = this.state.value.day; this.rival.lose(d); this.state.update((s) => { const t = this.today(s); t.rival = (t.rival ?? 0) + 1; }); };
    this.world.onTick(() => this.rivalTick());
    // Phase 57: chương 2 — sau khai trương
    try { if (sessionStorage.getItem("gpv.test.noch2") === "1") this.ch2.enabled = false; } catch { /* bỏ qua */ }
    this.ch2.opened = () => (this.dream.open ? this.dream.openedDay : null);
    this.ch2Panel = new Chapter2Panel(this.hosts.app);
    this.world.onTick(() => this.ch2Tick());
    // Phase 58: sổ ảnh kỷ niệm (trong Túi đồ)
    try { if (sessionStorage.getItem("gpv.test.noalbum") === "1") this.album.enabled = false; } catch { /* bỏ qua */ }
    try { if (sessionStorage.getItem("gpv.test.novips") === "1") this.vips.enabled = false; } catch { /* bỏ qua */ }
    const albumHooks = {
      brand: () => this.achievements.profile.shop, gender: () => this.story.gender,
      url: (id: string) => this.saves.photos()[id],
      shoot: () => this.shootPhoto(),
      note: (id: string, t: string) => { this.album.setNote(id, t); this.saveNow(); },
      remove: (id: string) => { if (this.album.remove(id)) { this.saves.setPhoto(id, null); this.saveNow(); this.ui.toast("Đã bỏ ảnh khỏi sổ.", 1800); } },
    };
    this.albumPanel = new AlbumPanel(this.hosts.app, this.album, albumHooks);
    this.albumPanel.onBack = () => { if (this.screen === "game") this.bagPanel.show("album"); };
    if (this.album.enabled) this.bagPanel.album = (page) => renderAlbum(page, this.album, { ...albumHooks, open: (id) => { this.bagPanel.close(); this.albumPanel.show(id); } });
    this.world.onTick((dt) => { this.albumT -= dt; if (this.albumT <= 0) { this.albumT = 1; this.albumTick(); } });
    // Phase 59: phố đổi thay theo năm tháng
    try { if (sessionStorage.getItem("gpv.test.nogrowth") === "1") this.growth.enabled = false; } catch { /* bỏ qua */ }
    this.regularsPanel.news = (id) => this.growth.regularNews(id);
    this.world.onTick(() => this.growthTick());
    // 0.101.24: bỏ tấm giấy "BUỔI SÁNG – món…" treo cạnh xe (quá to che người); thực đơn theo buổi xem trong màn bán
    this.world.setSlotMenu(null);
    this.world.onTick((dt) => this.staffTick(dt));
    this.world.onTick(() => this.deliveryTick());
    this.world.onTick((dt) => {
      sfx.setRain(this.screen === "game" ? this.world.atmo.rain : 0);
      // không khí nhạc theo buổi và thời tiết
      const m = this.state.value.minuteOfDay;
      // Phase 14: lịch sinh hoạt + đám đông + che ô theo giờ và thời tiết (menu = 9 giờ sáng đẹp trời)
      const inGame = this.screen === "game";
      const kind = inGame ? this.time.kind : "sunny";
      this.world.life.setClock(inGame ? m : 9 * 60, kind);
      this.world.clockMinute = inGame ? m : 9 * 60;
      if (inGame) this.world.minds.tick(m);
      this.world.traffic.setClock(inGame ? m : 9 * 60, kind);
      this.world.patrol.setClock(inGame ? m : 12 * 60, inGame ? this.state.value.day : 1, kind); // menu: giữa trưa, không có lượt tuần tra nào
      if (inGame && !this.fader.busy && !this.summarizing) { if (this.lawAuto && !this.world.covered) { this.lawTick(m); this.forceTick(m, this.state.value.day); } if (!this.tutorial.active && this.events.tick(m)) this.showEvent(0); }
      const wet = kind === "lightRain" || kind === "heavyRain";
      this.world.customers.raining = wet;
      this.world.player.c.umbrella = wet && !this.world.player.atHome;
      this.stageTick(dt, inGame ? m : 9 * 60, kind);   // 0.42.1: Lan hát trên sân khấu nhỏ buổi tối
      // Phase 16: thành tựu — mỗi giây xét một lần khi đang chơi và không mở bảng nào
      this.achTimer -= dt;
      if (this.achTimer <= 0) { this.achTimer = 1; if (inGame && !this.fader.busy) this.checkGoal(); if (this.achievementsAuto && inGame && !this.fader.busy && !document.querySelector(".overlay.open, .dialogue.open")) this.checkAchievements(); }
      music.mood = this.screen !== "game" ? "day" : this.world.atmo.rain > 0.3 ? "rain" : isNight(m) ? "night" : this.seasons.event || tetOn() ? "festival"
        : m >= 17 * 60 ? "evening" : m >= 5 * 60 + 30 && m < 8 * 60 + 30 ? "morning" : "day";
      this.soundscape(dt, inGame ? m : 9 * 60, kind, inGame);
      if (this.screen !== "game" || !this.world.lifeEnabled || this.fader.busy || this.world.editMode || document.querySelector(".overlay.open, .dialogue.open")) return;
      this.time.update(dt);
    });
    this.state.subscribe((s) => { if (this.screen === "game") this.world.atmo.set(s.minuteOfDay, this.time.kind); this.world.vfx.open = this.screen !== "game" || (s.minuteOfDay >= 6 * 60 && s.minuteOfDay < 22 * 60); });
    this.time.onNewDay((day) => {
      this.paperNotes = [...this.papers.onNewDay(day), ...this.brand.onNewDay(day), ...this.arcs.onNewDay(currentLevel(this.state.value), (id) => friend(id)?.name ?? id), ...this.seasons.notes(day), ...(this.weekNote ? [this.weekNote.replace(/\.$/, "")] : []), ...this.debt.reminders(day)];
      // Phase 53: hàng tươi mua ở chợ đầu mối quá hạn thì hỏng
      for (const b of this.wholesale.spoil(day)) this.paperNotes.push(`Hàng tươi quá hạn, phải bỏ ${b.n} ${b.unit} ${b.name.toLowerCase()}`);
      this.weekNote = "";
      // Phase 31: khất tiền trọ từ 3 tuần → mất chỗ gửi xe trong sân, mở quầy trễ; rồi xét chuyện của hôm nay
      if (this.debt.yardLost) { this.time.set(day, YARD.open); this.paperNotes.push(`Xe gửi ngoài bãi xa, ${YARD.open / 60} giờ mới mở quầy được`); }
      this.paperNotes.push(...this.events.notes(day));
      const news = this.chain.onNewDay(day);   // Phase 108
      if (news) this.paperNotes.push(news);
      const goal = this.goals.now; if (goal) this.paperNotes.unshift(`Mục tiêu hôm nay: ${goal.title}`);
      // Phase 50: tiền thuê mặt bằng (sáng thứ Hai), sửa sang xong
      if (this.dream.enabled) {
        const r = this.dream.rentDue(day, this.state.value.money);
        if (r) { this.state.update((d) => { d.money -= r.paid; }); this.paperNotes.push(`Đã trả tiền thuê mặt bằng ${formatMoney(r.paid)}` + (r.owed ? `, còn nợ ${formatMoney(r.owed)}` : "")); }
        if (this.dream.stage === "signed" && this.dream.daysLeft(day) === 0) this.paperNotes.push("Thợ đã sửa sang xong mặt bằng. Khai trương được rồi");
      }
      // Phase 57: tiền gửi về hằng tuần theo con đường đã chọn ở chương 2
      const wk = this.ch2.weekly(day);
      if (wk) { this.state.update((d) => { d.money += wk.amount; }); this.paperNotes.push(`${wk.note}: +${formatMoney(wk.amount)}`); }
      // Phase 59: phố đổi thay — những đổi thay không có chuyện kể thì lên báo buổi sáng
      for (const c of this.growth.due(day)) if (!c.event) { this.growth.mark(c.id, day); this.paperNotes.push(c.note); }
      // Phase 56: quán đối diện khai trương
      if (this.rival.maybeOpen(day)) this.paperNotes.push(`Hôm nay ${RIVAL.name} bên kia đường khai trương`);
      else if (this.rival.stage === "coming") this.paperNotes.push(`${RIVAL.name} bên kia đường còn ${this.rival.daysLeft(day)} ngày nữa khai trương`);
      // Phase 49: ngủ dậy — sức khoẻ theo độ tiện nghi của phòng
      if (this.health.enabled && this.state.value.health) { const e = this.health.wake(day); this.healthAt = { day, minute: this.state.value.minuteOfDay }; this.paperNotes.push(`Ngủ dậy, sức khoẻ ${e}/100`); }
      // Phase 48: hội chợ cuối tuần — báo trước, trao giải còn sót (đóng quầy sớm)
      if (this.fair.enabled) {
        const left = this.fair.award(day - 1);
        if (left?.rep) this.state.update((d) => { d.reputation += left.rep; });
        if (this.fair.isFairDay(day)) this.paperNotes.push("Tối nay có hội chợ cuối tuần 16:00–22:00. Đăng ký gian ở Quầy hàng");
        else if (this.fair.isFairDay(day + 1)) this.paperNotes.push("Tối mai có hội chợ cuối tuần. Đăng ký gian ở Quầy hàng");
        else if (this.fair.postponed(day)) this.paperNotes.push("Hội chợ tối nay hoãn vì bão");
      }
      this.clearStreet();
      if (!this.tutorial.active && this.events.roll(day)) this.showEvent(2600);
      if (this.debt.enabled && this.state.value.money < HELP.moneyUnder && !this.canBrewAny() && !this.debt.helpBlocked(false)) this.paperNotes.push("Cạn vốn rồi? Chạm vào số tiền để mở Sổ thu chi, Cô Ba cho mua chịu");
      this.applySeason();
      this.saves.backupDaily(this.state.value);   // Phase 22: mỗi sáng giữ một bản sao lưu
      sfx.play("newday");
      this.world.placePlayer();
      this.saveNow(true);
      void this.fader.run(() => {}).then(() => { if (this.screen === "game") this.fx.dayCard(`Ngày ${day} · ${weekdayOf(day)}`, `${this.seasons.season.name} · chào buổi sáng!`); });
      void this.fader.run(() => {}).then(() => this.ui.toast(`Ngày ${day} · ${weekdayOf(day)} — chào buổi sáng!` + (this.paperNotes.length ? " " + this.paperNotes.join(". ") + "." : ""), this.paperNotes.length ? 4200 : 1800));
    });

    // Phase 4: joystick + nút tương tác
    this.controls = new Controls(this.hosts.controls);
    this.controls.onVector((x, y) => { this.world.player.stick = { x, y }; });
    this.controls.onInteract(() => { this.world.interactNearby(); });
    this.world.onNearby((n) => this.controls.setInteract(n ? n.name : null));

    // Phase 3: chạm nhân vật → chào
    this.world.onCharacter((c) => void this.talk(c));

    this.menu = new MainMenu(screens, {
      newGame: () => this.newGamePanel.show(this.saves.hasSave() && !this.corruptSave, (p) => void this.startNewGame(p)),
      continueGame: () => void this.continueGame(),
      settings: () => this.settingsPanel.show(null),
      saves: () => this.savesPanel.show(),
    }, VERSION);
    // Phase 22: quản lý ván đã lưu (3 ô, xuất / nhập file, sao lưu, xoá)
    this.savesPanel = new SavesPanel(this.hosts.app, this.saves, {
      play: (slot) => { this.saves.slot = slot; void this.continueGame(); },
      newGame: (slot) => { this.saves.slot = slot; this.refreshMenu(); this.newGamePanel.show(false, (p) => void this.startNewGame(p)); },
      changed: () => this.refreshMenu(),
    });
    this.menu.el.hidden = true;
    this.newGamePanel = new NewGamePanel(this.hosts.app);
    this.settingsPanel = new SettingsPanel(this.hosts.app, this.settings);
    this.settingsPanel.onReplay = () => this.replayTutorial();
    this.settingsPanel.onBench = () => void this.benchmark();
    this.perfPanel = new PerfPanel(this.hosts.app, (q, fps) => { this.settings.set({ quality: q, fps, autoQuality: false }); this.ui.toast("Đã đổi cài đặt hình."); });
    this.fpsBadge = document.createElement("div");
    this.fpsBadge.className = "fps-badge";
    this.fpsBadge.dataset.name = "FpsBadge";
    this.fpsBadge.dataset.notr = "1";
    this.fpsBadge.hidden = true;
    this.hosts.app.appendChild(this.fpsBadge);
    window.setInterval(() => this.perfTick(), 1000);
    // Phase 23: đổi ngôn ngữ → lưu rồi tải lại trang (chữ được dịch lúc đưa lên màn hình)
    this.settingsPanel.onLang = (lang) => {
      if (this.screen === "game") this.saveNow(true);
      this.settings.set({ lang });
      window.setTimeout(() => location.reload(), 60);
    };
    // đồ hoạ & trợ năng tác động lên phố (gắn sau khi phố dựng xong)
    this.settings.subscribe((s) => {
      this.world.fps = s.fps;
      this.world.setQuality(s.quality);
      this.world.setReduceMotion(s.reduceMotion);
      this.world.setLite(s.lite);   // Phase 61: chế độ nhẹ
      this.fx.reduce = s.reduceMotion;
      this.world.customers.colorblind = s.colorblind;
      this.fader.instant = s.reduceMotion;
    });

    const save = () => { if (this.screen === "game") this.saveNow(); };
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") save(); });
    window.addEventListener("pagehide", save);
  }

  private refreshMenu(): void {
    const r = this.saves.load();
    this.corruptSave = r.status === "corrupt";
    this.menu.setSave(r.status === "ok" ? r.file.state : null, this.corruptSave, this.saves.slot);
  }

  private showMenu(): void {
    this.refreshMenu();
    this.menu.el.hidden = false;
    this.hosts.ui.classList.add("hidden");
    this.screen = "menu";
    this.prologue?.abort();
    window.clearTimeout(this.eventTimer);
    this.eventPanel?.abort();
    if (this.world.law) this.clearStreet();
    this.paintTutorial();
    this.world.interactive = false;
    this.hosts.controls.classList.add("hidden");
    this.controls.reset();
    this.world.atmo.set(9 * 60, "sunny", true); // menu luôn là buổi sáng đẹp trời
    this.world.setSeason({ tint: 0xffffff, alpha: 0, petals: null, deco: null });
    this.world.placePlayer();
  }

  // ---------------------------------------------------------------- game

  private enterGame(data: GameStateData): Promise<void> {
    return this.fader.run(async () => {
      this.state.replace(data);
      this.menu.el.hidden = true;
      this.hosts.ui.classList.remove("hidden");
      fitTexts(this.ui.root);
      this.screen = "game";
      this.biz.ensure();
      this.areas.ensure();
      this.applyZones();
      this.applySeason();
      // save cũ chưa có cấp uy tín → lấy theo điểm hiện có, không hiện bảng lên cấp dồn
      if (this.state.value.repLevel === undefined) this.state.patchQuiet({ repLevel: levelOf(this.state.value.reputation) });
      // 0.113.0: người đã bán nhiều ly Tuyệt hảo trước bản này thì quen tay sẵn hai món đầu
      if (!this.state.value.skills) this.state.patchQuiet({ skills: (this.state.value.lifetime?.perfect ?? 0) >= 20 ? { den: SKILL_NEED, sua: SKILL_NEED } : {} });
      this.quests.resume();   // 0.110.0: save cũ đã xong chuỗi nhiệm vụ chính thì nhận tiếp
      this.quests.setCount("rep", this.state.value.reputation);
      const seatBack = this.upgrades.refundSeats();   // 0.101.103: bỏ bàn ghế quanh xe, hoàn tiền đã mua
      if (seatBack) window.setTimeout(() => this.ui.toast(`Quán không kê bàn ghế quanh xe nữa: hoàn lại ${formatMoney(seatBack)} tiền bàn ghế đã mua.`, 4600), 1800);
      this.clearCartSpot();
      this.showStall();
      this.showDecor();
      this.applyLook();
      this.world.minds.load(this.state.value.minds);
      this.paintTutorial();
      this.abortTalk = false;
      this.time.ended = false;
      this.summarizing = false;
      this.time.forced = null;
      this.world.atmo.set(data.minuteOfDay, data.weather.kind ?? "sunny", true);
      this.world.placePlayer(data.player);
      this.world.interactive = true;
      this.hosts.controls.classList.remove("hidden");
      window.clearInterval(this.autosaveTimer);
      this.autosaveTimer = window.setInterval(() => this.saveNow(), AUTOSAVE_MS);
      return this.world.loadChunks();   // khu đã mở mà chưa có hình thì tải xong mới hiện
    }, 350, tr("Đang tải phố…")).then(() => {
      window.setTimeout(() => { if (this.screen === "game") this.safeBoot.settle(); }, 20_000);
      if (this.rescued) { this.rescued = false; window.setTimeout(() => this.ui.toast("Lần trước game bị máy tắt giữa chừng nên đã bật Tiết kiệm pin. Tắt lại trong Cài đặt.", 5200), 1200); }
      // save dừng ở 23:59 (thoát khi đang xem tổng kết) → hiện lại bảng tổng kết
      if (this.screen === "game" && this.state.value.minuteOfDay >= DAY_END - 1) this.time.endDay();
      // Phase 63: nhắc nhẹ một lần khi vào game nếu hôm nay chưa điểm danh (chỉ là dòng chữ, không thông báo đẩy)
      window.setTimeout(() => { if (this.screen === "game" && !this.tutorial.active && checkInDue(this.state.value)) this.ui.toast("Chưa điểm danh hôm nay, mở Nhiệm vụ nhé!", 3200); }, 3500);
    });
  }

  /** Phase 29: hình chủ quầy theo giới tính + tên thương hiệu trên thân xe (màu chữ theo kiểu quầy). */
  applyLook(): void {
    this.world.setPlayerLook(this.story.look);
    this.dialogue.playerLook = this.story.look;
    this.world.setBrand(brandLabel(this.achievements.profile.shop), [0x4a2e22, 0x1f5c4a, 0x8c2a1c][this.decor.style] ?? 0x4a2e22);
    this.world.setBrandSign(this.brand.data.sign);   // Phase 37
  }

  async startNewGame(profile?: Partial<Profile> & { gender?: Gender }): Promise<void> {
    const data = newGameState();
    this.saves.save(data); // lưu ngay khi bắt đầu ván
    this.corruptSave = false;
    await this.enterGame(data);
    if (profile) this.achievements.rename({ name: profile.name, shop: profile.shop }); // tên trống thì giữ tên mặc định
    this.story.set({ gender: profile?.gender === "f" ? "f" : "m" });
    this.applyLook();
    this.debt.firstNotice();
    const guided = this.tutorial.start();
    this.saveNow(true); // có ảnh thu nhỏ ngay từ đầu
    // Phase 29: ván mới mở bằng đoạn truyện (nghỉ việc → mua xe → tìm chỗ → đặt tên thương hiệu), rồi mới tới Chú Tư
    if (guided && this.prologueOn && !this.story.data.prologue) await this.runPrologue();
    if (this.screen !== "game") return;
    if (guided) void this.tutorialIntro();
    else this.ui.toast("Chạm vỉa hè để đi dạo");
  }

  // ---------------------------------------------------------------- kế hoạch lớn

  setHelper(on: boolean): void {
    if (!this.plans.setHelper(on)) { sfx.play("error"); this.ui.toast(this.plans.helperBlocked ?? "Chưa nhờ được."); return; }
    sfx.play(on ? "quest" : "close");
    this.ui.toast(on ? "Mai nhận lời phụ bán! Cứ pha sẵn lên khay, Mai giao cho khách." : "Mai nghỉ phụ bán. Hôm nào cần cứ gọi.");
    this.saveNow();
    this.plansPanel.show();
  }

  fundProject(id: string): void {
    const p = this.plans.fund(id);
    if (!p) { sfx.play("error"); this.ui.toast(this.plans.blockedText(id) || "Chưa góp được."); return; }
    sfx.play("quest");
    this.settings.haptic(30);
    this.fx.confetti();
    this.ui.toast(`Cả phố cảm ơn bạn: ${p.name}! +${PROJECT_REP} uy tín`, 3200);
    this.saveNow();
    this.plansPanel.show();
    void this.progress();
  }

  /** Phase 55: kèm người phụ một bài (mất LESSON_MIN phút). */
  teachStaff(id: string): void {
    const d = staffDef(id)!, l = this.mentor.teach(id);
    if (!l) { sfx.play("error"); const why = this.mentor.whyNot(id); if (why) this.ui.toast(why, 3000); this.mentorPanel.show(); return; }
    this.time.advance(LESSON_MIN);
    sfx.play("quest");
    this.ui.toast(`${d.name} học xong bài: ${l.name}. Pha nhanh hơn, ly ngon hơn.`, 3200);
    this.saveNow();
    this.mentorPanel.show();
  }

  /** Phase 55: mở lớp pha cà phê cho người trong phố: uy tín tăng, mất CLASS_MIN phút và một ít hạt. */
  holdMentorClass(): void {
    const rep = this.mentor.holdClass();
    if (!rep) { sfx.play("error"); const why = this.mentor.classWhyNot(); if (why) this.ui.toast(why, 3000); this.mentorPanel.show(); return; }
    this.time.advance(CLASS_MIN);
    sfx.play("quest");
    this.ui.toast(`Lớp pha cà phê vui lắm: bà con quý bạn hơn, +${rep} uy tín.`, 3200);
    void this.progress();
    this.saveNow();
    this.mentorPanel.show();
  }

  /** Phase 41: xếp ca cho người phụ. */
  setStaffShift(id: string, sh: ShiftId): void {
    const why = this.staff.setShift(id, sh), d = staffDef(id)!;
    if (why) { sfx.play("error"); this.ui.toast(why, 3000); }
    else {
      sfx.play(sh === "off" ? "close" : "quest");
      this.ui.toast(sh === "off" ? `${d.name} nghỉ. Hôm nào cần cứ gọi.` : `${d.name} nhận ${SHIFTS[sh].name.toLowerCase()}. Cứ bán, ${d.name} pha phụ và giao ly cho khách.`);
      this.saveNow();
    }
    this.staffPanel.show();
  }

  /**
   * Phase 41: người phụ trong ca — giao ly trên khay cho khách đầu hàng (Mai giao nhanh nhất),
   * rảnh thì tự pha món khách đang chờ mà khay chưa có (theo tay nghề), đứng cạnh xe trên phố.
   */
  private staffTick(dt: number): void {
    const minute = this.state.value.minuteOfDay;
    const duty = this.screen === "game" ? this.staff.onDuty(minute) : [];
    for (const id of Object.keys(this.staffRun)) if (!duty.some((d) => d.id === id)) delete this.staffRun[id];   // hết ca / nghỉ: bỏ ly đang pha dở
    this.world.staffShown = duty.map((d) => { const r = this.staffRun[d.id]; return { look: d.look, anim: r?.brewing ? "brew" : r && r.serveT > 0 ? "serve" : "idle" }; });
    const c2 = this.cart2Tick(dt, minute);
    this.world.setSpecials(this.specials.onMenu.map((r) => ({ name: r.name, price: r.price })));   // Phase 46: tấm giấy món của quán trên bảng phấn
    const hidden = this.world.life?.hidden;
    if (hidden) { hidden.clear(); if (duty.some((d) => d.id === "mai") || c2.includes("mai")) hidden.add("mai"); }   // Mai đang phụ quán (ẩn hẳn, không lúc ẩn lúc hiện)
    if (!duty.length || this.summarizing || this.talking) return;
    // 0.103.0: đang bán trong quán thì người phụ đứng quầy cùng chủ (làm mâm ở Counter), rảnh thì vẫn làm việc vặt
    if (this.counterPanel.isOpen) {
      for (const d of duty) {
        const run = (this.staffRun[d.id] ??= { t: 0, brewing: null, left: 0, serveT: 0 });
        run.brewing = null;
        if (this.counter.crew.some((c) => c.id === d.id && c.slot !== null)) { run.chore = 0; continue; }
        run.chore = (run.chore ?? 0) + dt;
        if (run.chore >= 6) { run.chore = 0; this.staffChores(d.id, minute); }
      }
      return;
    }
    const cs = this.world.customers;
    for (const d of duty) {
      const run = (this.staffRun[d.id] ??= { t: 0, brewing: null, left: 0, serveT: 0 });
      run.serveT = Math.max(0, run.serveT - dt);
      if (run.brewing) {
        run.left -= dt;
        if (run.left > 0) continue;
        const r = this.biz.recipe(run.brewing);
        run.brewing = null;
        if (this.biz.finishBrew(r, this.staff.roll(d.id))) { this.staffWorked(d.id, 1); this.ordersPanel.render(); }
        continue;
      }
      run.t += dt;
      // Phase 63: người phụ lành nghề nhớ món "như mọi khi" của khách quen, khỏi nhờ chủ đoán
      const wait = cs.queue.filter((c) => c.state === "waiting"), vague = wait.find((c) => c.usual && !c.guessed && c.reg);
      if (vague && this.staff.level(d.id) >= STAFF_USUAL_LV) { this.guessUsual(vague.uid, regular(vague.reg!)!.fav, d.id); continue; }
      // 0.109.0: khay có ly của ai thì đưa người đó (ai tới trước được đưa trước)
      const next = wait.find((c) => !(c.usual && !c.guessed) && this.biz.ready.some((x) => x.recipe === c.recipe));
      if (next) {
        if (run.t < this.staff.deliverEvery(d.id)) continue;   // có ly chờ đưa thì đưa đã, chưa pha ly khác
        run.t = 0; run.serveT = 0.8;
        this.staffWorked(d.id, 0.5);
        this.serveReady(next.uid);
        continue;
      }
      // Phase 51: người phụ mang món ra bàn, dọn bàn bẩn (đã thuê phục vụ bàn thì để cậu ấy làm)
      if (!this.world.waiter.shown && run.t >= this.staff.deliverEvery(d.id)) {
        const ask = cs.seated.find((c) => c.more && (c.more === PASTRY.id || this.biz.ready.some((x) => x.recipe === c.more)));
        if (ask) { run.t = 0; run.serveT = 0.8; this.staffWorked(d.id, 0.5); this.serveTable(ask.uid, true); continue; }
      }
      const want = this.staffNeed() ?? this.staffStock(d.id);   // Phase 63: không có đơn thì pha sẵn món bán chạy
      if (want) { run.brewing = want.id; run.left = this.staff.brewTime(d.id, this.upgrades.brewEase); continue; }
      // Phase 64: rảnh tay thì làm thêm việc của chủ (nhận đơn giao hàng, đi chợ mua bù hàng)
      run.chore = (run.chore ?? 0) + dt;
      if (run.chore >= 6) { run.chore = 0; this.staffChores(d.id, minute); }
    }
  }

  /**
   * Phase 64: người phụ rảnh làm thay chủ hai việc vặt.
   * Tay nghề 3: nhận đơn giao hàng nếu món nào cũng làm được, nguyên liệu đủ và chưa nhận quá 2 đơn (đơn khó vẫn để chủ quyết).
   * Tay nghề 4: chạy qua tạp hoá Cô Ba mua một gói thứ món bán chạy sắp hết (chừa lại tiền cho chủ, tối đa 3 chuyến một ngày).
   */
  private staffChores(id: string, minute: number): void {
    const lv = this.staff.level(id), name = staffDef(id)!.name;
    if (lv >= STAFF_ORDER_LV && this.delivery.on) {
      const open = this.delivery.open;
      if (open.filter((o) => o.state === "accepted" || o.state === "waiting").length < 2) {
        const o = open.find((x) => x.state === "offer" && this.deliveryDoable(x.items));
        if (o) { this.delivery.accept(o.id); this.staffWorked(id, 0.5); sfx.play("quest"); this.ui.toast(`${name} nhận giúp đơn #${o.id}: ${this.deliveryText(o.items)}.`, 3000); this.saveNow(); this.ordersPanel.render(); return; }
      }
    }
    if (lv >= STAFF_SHOP_LV && minute >= SHOP_OPEN && minute < SHOP_CLOSE) {
      const day = this.state.value.day;
      if (this.staffTrips.day !== day) this.staffTrips = { day, n: 0 };
      if (this.staffTrips.n >= STAFF_SHOP_TRIPS) return;
      const by = this.state.value.today?.byRecipe ?? {};
      for (const r of this.biz.openRecipes.filter((x) => (by[x.id] ?? 0) > 0 && this.slotOk(x)).sort((a, b) => (by[b.id] ?? 0) - (by[a.id] ?? 0))) {
        const lack = Object.entries(r.needs).find(([ing, n]) => Math.floor(this.biz.stock(ing) / n) < 3 && PACKS.some((p) => p.id === ing));
        if (!lack) continue;
        const pack = PACKS.find((p) => p.id === lack[0])!, mul = this.biz.priceMul;
        this.biz.priceMul = 1;   // tạp hoá Cô Ba: giá gốc trong ngày
        const cost = this.biz.price(pack.id);
        const paid = this.state.value.money - cost >= STAFF_SHOP_KEEP ? this.biz.buy({ [pack.id]: 1 }) : 0;
        this.biz.priceMul = mul;
        if (!paid) return;
        this.staffTrips.n++;
        this.staffWorked(id, 0.5);
        sfx.play("buy");
        this.ui.toast(`${name} đã mua ${INGREDIENTS.find((i) => i.id === pack.id)?.name.toLowerCase() ?? "nguyên liệu"} cho quán: −${formatMoney(paid)}.`, 3000);
        this.saveNow();
        return;
      }
    }
  }

  /** Đơn giao hàng này người phụ làm nổi: món nào cũng đã mở, đúng buổi, và đủ nguyên liệu cho cả đơn. */
  private deliveryDoable(items: string[]): boolean {
    const need: Record<string, number> = {};
    for (const rid of items) {
      const r = this.biz.recipe(rid);
      if (this.biz.isLocked(r) || !this.slotOk(r)) return false;
      for (const [ing, n] of Object.entries(r.needs)) need[ing] = (need[ing] ?? 0) + n;
    }
    return Object.entries(need).every(([ing, n]) => this.biz.stock(ing) >= n);
  }

  // ---------------------------------------------------------------- xe thứ hai (Phase 42)

  /** Đặt xe hai trên phố, cho người trông đứng sau xe, và bán theo từng phút game. Trả về id người trông đang trong ca (nếu có). */
  private cart2Tick(dt: number, minute: number): string[] {
    const z = this.cart2.zone;
    this.world.setCart2(z?.stall ? z.stall.dx : null, this.cart2.style);
    const on = z && this.screen === "game" ? this.cart2.helpers.filter((id) => this.staff.working(id, minute)) : [];
    this.cart2SellT = Math.max(0, this.cart2SellT - dt);
    this.world.cart2Shown = on.map((id, i) => ({ look: this.staff.lookOf(id), anim: i === 0 && this.cart2SellT > 0 ? "serve" as const : "brew" as const }));
    const now = this.state.value.day * 1440 + minute;
    if (this.cart2Last < 0 || now < this.cart2Last || now - this.cart2Last > 120) this.cart2Last = now;
    if (!on.length || this.summarizing) { this.cart2Last = now; return on; }
    while (this.cart2Last < now) { this.cart2Last++; this.cart2Minute(this.cart2Last % 1440); }
    return on;
  }

  /** Một phút game ở xe hai: khách ghé theo khu, giờ và đồ trang trí; những người đang trong ca pha kịp bao nhiêu thì bán bấy nhiêu. */
  cart2Minute(m: number): void {
    const on = this.cart2.owned ? this.cart2.helpers.filter((id) => this.staff.working(id, m)) : [];
    if (!on.length) return;
    const per = SECONDS_PER_MINUTE / 60;
    const demand = customerRate(m, this.time.kind, this.state.value.reputation, this.upgrades.shelter) * this.cart2.zoneRate(m) * (1 + this.decor.charm2 / 100) * per;
    const cap = on.reduce((a, id) => a + SECONDS_PER_MINUTE / this.staff.brewTime(id, this.upgrades.brewEase), 0) * (this.cart2.branch ? BRANCH.cap : 1);
    this.cart2Acc += Math.min(demand, cap);
    while (this.cart2Acc >= 1) { this.cart2Acc -= 1; this.cart2Sell(on[this.cart2Turn++ % on.length]); }
  }
  private cart2Turn = 0;

  private cart2Sell(id: string): void {
    const open = this.biz.openRecipes.filter((r) => this.biz.canMake(r) >= 1 && this.slotOk(r));
    if (!open.length) {
      const first = !(this.state.value.today?.cart2?.out);
      this.state.update((s) => { const c = (this.today(s).cart2 ??= { cups: 0, revenue: 0, tips: 0 }); c.out = (c.out ?? 0) + 1; });
      if (first) this.ui.toast("Xe thứ hai hết nguyên liệu, mua thêm nhé", 3200);
      return;
    }
    const r = open[Math.floor(this.staff.rng() * open.length) % open.length];
    const sale = settle(r, this.biz.use(r, this.staff.roll(id)) ?? 1, 0.8, tipBonus(this.biz.level));
    this.state.update((s) => {
      const c = (this.today(s).cart2 ??= { cups: 0, revenue: 0, tips: 0 });
      c.cups++; c.revenue += sale.price; c.tips += sale.tip;
      s.money += sale.price + sale.tip;
    });
    this.cart2SellT = 1.2;
    this.staffWorked(id, 1);
  }

  buyCart2(z: ZoneId): void {
    const why = this.cart2.buy(z);
    if (why) { sfx.play("error"); this.ui.toast(why); }
    else { sfx.play("quest"); this.settings.haptic(30); this.fx.confetti(); this.ui.toast(`Đã đặt xe thứ hai ở ${zone(z).name}! Chọn người trông nhé.`, 3200); this.saveNow(); }
    this.cart2Panel.show();
  }
  /** Phase 74: nâng xe hai thành chi nhánh. */
  /** Phase 108: mở quán, nâng quán trong chuỗi. */
  private chainDo(id: SiteId, run: () => string | null, ok: string, party = false): void {
    const why = run();
    if (why) { sfx.play("error"); this.ui.toast(why); return; }
    sfx.play("quest"); if (party) { this.settings.haptic(30); this.fx.confetti(); }
    this.ui.toast(ok, 3000); this.saveNow(); this.chainPanel.show(id);
  }
  /** Ghé thăm một quán: tốn thời gian, nề nếp đầy lại. */
  visitSite(id: SiteId): void {
    const why = this.chain.visit(id);
    if (why) { sfx.play("error"); this.ui.toast(why); return; }
    sfx.play("done");
    this.time.set(this.state.value.day, this.state.value.minuteOfDay + CHAIN.visit);
    this.healthAt = { day: this.state.value.day, minute: this.state.value.minuteOfDay };
    this.ui.toast(`Bạn ghé ${chainSite(id).name.toLowerCase()}, dặn dò mọi người. Nề nếp đầy lại.`, 3000);
    this.saveNow(); this.chainPanel.show(id);
  }
  /** Tiến độ nhiệm vụ của chuỗi quán. */
  private chainQuests(): void { this.quests.setCount("skills", this.biz.masteredCount); this.quests.setCount("regulars", this.regulars.knownCount); this.quests.setCount("stall", this.upgrades.stallLevel); this.quests.setCount("chain-sites", this.chain.owned.length); this.quests.setCount("chain-level", this.chain.topLevel); }

  upgradeBranch(): void {
    const why = this.cart2.upgradeBranch();
    if (why) { sfx.play("error"); this.ui.toast(why); }
    else { sfx.play("quest"); this.settings.haptic(30); this.fx.confetti(); this.ui.toast(`Chi nhánh đã khai trương ở ${this.cart2.zone!.name}!`, 3400); this.saveNow(); }
    this.cart2Panel.show();
  }
  setCart2Zone(z: ZoneId): void {
    const why = this.cart2.setZone(z);
    if (why) { sfx.play("error"); this.ui.toast(why); } else { sfx.play("open"); this.ui.toast(`Xe thứ hai dời tới ${zone(z).name}.`); this.showDecor(); this.saveNow(); }
    this.cart2Panel.show();
  }
  /**
   * Giao xe hai cho người phụ `id`, hoặc cho người đang trông nghỉ (null = cất xe, không ai trông).
   * 0.109.0: tối đa hai người. Người mới chưa có ca thì làm cả ngày; người kia đang làm cả ngày thì tự chia: một người sáng, một người chiều tối.
   */
  setCart2Helper(id: string | null): void {
    const C = this.cart2, on = C.helpers;
    if (id && !on.includes(id)) {
      const why = this.staff.blocked(id) ?? (on.length >= CART2.helpers ? `Xe thứ hai đứng được ${CART2.helpers} người. Cho một người nghỉ trước nhé.` : null);
      if (why) { sfx.play("error"); this.ui.toast(why); return; }
      C.setHelpers([...on, id]);
      const mate = on[0];
      if (mate && this.staff.shiftOf(mate) === "ca") { this.staff.setShift(mate, "sang"); this.staff.setShift(id, "chieu"); }
      else if (mate) this.staff.setShift(id, this.staff.shiftOf(mate) === "sang" ? "chieu" : "sang");
      else if (this.staff.get(id).shift === "off") this.staff.setShift(id, "ca");
      const name = (x: string) => `${staffDef(x)!.name} (${SHIFTS[this.staff.shiftOf(x)].name.toLowerCase()})`;
      this.ui.toast(mate ? `Xe thứ hai: ${name(mate)}, ${name(id)}.` : `${staffDef(id)!.name} trông xe thứ hai (${SHIFTS[this.staff.shiftOf(id)].name.toLowerCase()}).`);
    } else {
      const gone = id ? [id] : on;
      C.setHelpers(on.filter((x) => !gone.includes(x)));
      for (const x of gone) this.staff.setShift(x, "off");
      this.ui.toast(C.helpers.length ? `${staffDef(gone[0])!.name} nghỉ trông xe.` : "Xe thứ hai tạm nghỉ, chưa ai trông.");
    }
    sfx.play("quest");
    this.saveNow();
    this.cart2Panel.show();
  }
  /** 0.109.0: đổi ca người trông xe hai ngay trong bảng của xe. */
  setCart2Shift(id: string, shift: ShiftId): void {
    const why = this.staff.setShift(id, shift);
    if (why) { sfx.play("error"); this.ui.toast(why); } else { sfx.play("tap"); this.saveNow(); }
    this.cart2Panel.show();
  }

  // ---------------------------------------------------------------- đơn giao hàng (Phase 44)

  /** Mỗi khung hình: tính từng phút game cho đơn giao hàng; shipper đứng chờ ở quầy khi có đơn tới giờ lấy. */
  private deliveryTick(): void {
    const now = this.state.value.day * 1440 + this.state.value.minuteOfDay;
    if (this.deliveryLast < 0 || now < this.deliveryLast || now - this.deliveryLast > 120) this.deliveryLast = now;
    if (this.screen === "game" && !this.summarizing) while (this.deliveryLast < now) { this.deliveryLast++; this.deliveryMinute(this.deliveryLast); }
    else this.deliveryLast = now;
    this.world.pickupShown = this.screen === "game" && this.delivery.open.some((o) => o.state === "waiting") ? [{ look: "kh_ship2", anim: "idle" }] : [];
  }

  /** Một phút game: có đơn mới, đơn chưa nhận hết hạn, shipper tới lấy, lấy được thì trả tiền và chấm sao, chờ lâu quá thì huỷ. */
  deliveryMinute(now: number): void {
    const D = this.delivery;
    if (!D.on) return;
    const m = now % 1440;
    for (const o of D.open) {
      if (o.state === "offer" && now - o.offerAt > APP.offer) D.set(o.id, "expired");
      else if (o.state === "accepted" && now >= o.pickup) { D.set(o.id, "waiting"); sfx.play("tap"); this.ui.toast(`Shipper tới lấy đơn #${o.id}, món phải có trên khay`, 2600); }
    }
    for (const o of D.open.filter((x) => x.state === "waiting")) this.deliveryPickup(o.id, now);
    // đơn mới: giờ bán của ứng dụng, chưa quá số đơn đang mở
    if (m < APP.hours[0] || m >= APP.hours[1] || D.open.length >= APP.maxActive) return;
    const p = (APP.perHour / 60) * D.demandMul * (this.time.kind === "heavyRain" || this.time.kind === "lightRain" ? 1.6 : 1);   // mưa thì người ta đặt giao nhiều hơn
    if (D.rng() >= p) return;
    const open = this.biz.openRecipes.filter((r) => this.slotOk(r));   // Phase 60: món theo buổi chỉ đặt đúng buổi
    if (!open.length) return;
    const n = 1 + Math.floor(D.rng() * 3);
    const items = Array.from({ length: n }, () => open[Math.floor(D.rng() * open.length) % open.length].id);
    const o = D.offer(items, now);
    sfx.play("quest");
    this.ui.toast(`Ting! ${APP.name} có đơn mới #${o.id}: ${this.deliveryText(items)}. Mở Bán hàng để nhận.`, 3600);
    this.ordersPanel.render();
  }

  /** Tên các món của đơn: "2 Cà phê sữa, 1 Bánh mì chả". */
  deliveryText(items: string[]): string {
    const c = new Map<string, number>();
    for (const id of items) c.set(id, (c.get(id) ?? 0) + 1);
    return [...c].map(([id, n]) => `${n} ${this.biz.recipe(id).name}`).join(", ");
  }

  /** Shipper đang chờ: khay có đủ món thì lấy, trả tiền (trừ phí ứng dụng), chấm sao; chờ quá lâu thì huỷ đơn. */
  private deliveryPickup(id: number, now: number): void {
    const D = this.delivery, o = D.get(id);
    if (!o) return;
    const need = new Map<string, number>(), have = new Map<string, number>();
    for (const r of o.items) need.set(r, (need.get(r) ?? 0) + 1);
    for (const c of this.biz.ready) have.set(c.recipe, (have.get(c.recipe) ?? 0) + 1);
    const ok = [...need].every(([r, n]) => (have.get(r) ?? 0) >= n);
    const waited = now - o.pickup;
    if (ok) {
      const qs = o.items.map((r) => this.biz.takeReady(r) ?? 2);
      const gross = o.items.reduce((s, r) => s + this.biz.recipe(r).price, 0);
      const paid = Math.round((gross * (1 - APP.fee)) / 1000) * 1000;
      const stars = Delivery.stars(qs, waited);
      D.set(id, "done", { stars, paid });
      D.rate(stars);
      this.state.update((s) => {
        s.money += paid;
        const t = (this.today(s).delivery ??= { orders: 0, paid: 0, fee: 0, failed: 0 });
        t.orders++; t.paid += paid; t.fee += gross - paid;
      });
      sfx.play(stars >= 4 ? "perfect" : "good");
      this.ui.toast(`Shipper đã lấy đơn #${id}: +${formatMoney(paid)} (đã trừ phí ${Math.round(APP.fee * 100)}%) · ${"★".repeat(stars)}`, 3200);
      this.ordersPanel.render();
      return;
    }
    if (waited > APP.wait) {
      D.set(id, "failed", { stars: 1 });
      D.rate(1);
      this.state.update((s) => { const t = (this.today(s).delivery ??= { orders: 0, paid: 0, fee: 0, failed: 0 }); t.failed++; s.reputation = Math.max(0, s.reputation - 2); });
      sfx.play("lost");
      this.ui.toast(`Shipper huỷ đơn #${id} vì chờ lâu: uy tín −2`, 3600);
      this.ordersPanel.render();
    }
  }
  acceptDelivery(id: number): void { if (this.delivery.accept(id)) { sfx.play("quest"); this.saveNow(); } this.ordersPanel.render(); }
  declineDelivery(id: number): void { if (this.delivery.decline(id)) sfx.play("close"); this.ordersPanel.render(); }
  joinDelivery(): void {
    const why = this.delivery.join();
    if (why) { sfx.play("error"); this.ui.toast(why); }
    else { sfx.play("quest"); this.ui.toast(`Đã mở bán trên ${APP.name}! Có đơn mới sẽ báo "Ting!".`, 3000); this.saveNow(); }
    this.ordersPanel.render();
  }

  /** Món khách đang xếp hàng cần mà khay chưa có (đã trừ ly người chơi và người phụ khác đang pha). */
  private staffNeed(): Recipe | null {
    if (this.biz.readyFull) return null;
    const have = new Map<string, number>();
    const add = (id: string) => have.set(id, (have.get(id) ?? 0) + 1);
    for (const c of this.biz.ready) add(c.recipe);
    for (const r of Object.values(this.staffRun)) if (r.brewing) add(r.brewing);
    if (this.brewingFor) add(this.brewingFor);
    // Phase 44: món của đơn giao hàng đã nhận, shipper sắp tới (trong 30 phút) cũng cần pha sẵn
    const now = this.state.value.day * 1440 + this.state.value.minuteOfDay;
    const soon = this.delivery.open.filter((o) => (o.state === "accepted" && o.pickup - now <= 30) || o.state === "waiting").flatMap((o) => o.items.map((recipe) => ({ recipe })));
    const tables = this.world.customers.seated.filter((c) => c.more && c.more !== PASTRY.id).map((c) => ({ recipe: c.more! }));   // Phase 51: khách ngồi bàn gọi thêm
    const knows = this.staff.knowsUsual(this.state.value.minuteOfDay);   // Phase 63
    for (const cu of [...soon, ...this.world.customers.queue.filter((c) => !(c.usual && !c.guessed) || knows), ...tables]) {   // Phase 45: món "như mọi khi" người phụ không biết
      const n = have.get(cu.recipe) ?? 0;
      if (n > 0) { have.set(cu.recipe, n - 1); continue; }
      const r = this.biz.recipe(cu.recipe);
      if (!this.biz.isLocked(r) && this.biz.canMake(r) >= 1) return r;
    }
    return null;
  }

  /**
   * Phase 63: rảnh thì người phụ (tay nghề từ 2) tự pha sẵn món bán chạy hôm nay lên khay, để khách tới là có ly ngay.
   * Chỉ pha khi còn dư nguyên liệu cho ít nhất 3 ly (chừa phần cho chủ), mỗi món không quá 2 ly trên khay.
   */
  private staffStock(id: string): Recipe | null {
    const target = this.staff.stockTarget(id);
    if (!target || this.biz.readyFull) return null;
    let n = this.biz.ready.length;
    for (const r of Object.values(this.staffRun)) if (r.brewing) n++;
    if (this.brewingFor) n++;
    if (n >= target) return null;
    const by = this.state.value.today?.byRecipe ?? {};
    const have = (rid: string) => this.biz.ready.filter((c) => c.recipe === rid).length + Object.values(this.staffRun).filter((r) => r.brewing === rid).length;
    const best = this.biz.openRecipes
      .filter((r) => (by[r.id] ?? 0) > 0 && this.slotOk(r) && this.biz.canMake(r) >= 3 && have(r.id) < 2)
      .sort((a, b) => (by[b.id] ?? 0) - (by[a.id] ?? 0))[0];
    return best ?? null;
  }

  /** Người phụ vừa làm việc: ghi tiền công hôm nay (một lần), cộng kinh nghiệm, báo khi lên tay nghề. */
  private staffWorked(id: string, xp: number): void {
    const pay = this.staff.pay(id);
    this.state.update((s) => { const t = this.today(s); t.staffPay ??= {}; if (t.staffPay[id] === undefined) t.staffPay[id] = pay; if (id === "mai") t.helperUsed = true; });
    const up = this.staff.addXp(id, xp);
    if (up) { sfx.play("quest"); this.ui.toast(`${staffDef(id)!.name} lên tay nghề: ${SKILL_NAMES[up]}! Pha nhanh và ngon hơn.` + (up === STAFF_STOCK_LV ? ` Giờ rảnh là ${staffDef(id)!.name} tự pha sẵn món bán chạy.` : up === STAFF_ORDER_LV ? ` Giờ ${staffDef(id)!.name} tự nhận đơn giao hàng làm được.` : up === STAFF_USUAL_LV ? ` Giờ ${staffDef(id)!.name} nhớ cả món "như mọi khi" của khách quen và chạy qua tạp hoá mua bù hàng sắp hết.` : ""), 3600); }
  }

  // ---------------------------------------------------------------- hiệu năng (Phase 27)

  /** Mỗi giây: cập nhật ô số khung hình; nếu giật kéo dài thì hạ chất lượng hình một bậc. */
  perfTick(): void {
    const st = this.world.perf.stats, s = this.settings.value;
    this.fpsBadge.hidden = !s.showFps || this.screen !== "game";
    if (!this.fpsBadge.hidden) this.fpsBadge.textContent = `${Math.round(st.fps)} FPS · ${st.updateMs + st.renderMs < 10 ? (st.updateMs + st.renderMs).toFixed(1) : Math.round(st.updateMs + st.renderMs)} ms`;
    if (this.perfCool > 0) this.perfCool--;
    if (this.autoPerf && !this.benching) this.autoQualityCheck();
  }

  /** Hạ một bậc nếu đủ số liệu (≥ 3 giây) và số khung hình dưới 70% mức tối đa đang chọn. Trả về mức mới hoặc null. */
  autoQualityCheck(): Quality | null {
    const s = this.settings.value, st = this.world.perf.stats;
    if (!s.autoQuality || this.screen !== "game" || document.hidden || this.perfCool > 0 || this.fader.busy) return null;
    if (st.samples < 90 || st.fps >= slowBelow(s.fps)) return null;
    const next = lowerQuality(s.quality);
    this.world.perf.reset();
    this.perfCool = 8;
    // Phase 61: đã ở mức thấp nhất mà vẫn giật → 30 khung hình, rồi chế độ nhẹ (bớt người, bớt xe)
    if (!next) {
      if (s.fps === 60) { this.settings.set({ fps: 30 }); this.ui.toast("Đã chuyển sang 30 khung hình cho máy chạy mượt", 3200); return "low"; }
      if (!s.lite) { this.settings.set({ lite: true }); this.ui.toast("Đã bật chế độ nhẹ cho máy chạy mượt", 3600); return "low"; }
      return null;
    }
    this.settings.set({ quality: next });
    this.ui.toast("Đã hạ chất lượng hình cho máy chạy mượt", 3200);
    return next;
  }

  /** Cài đặt › Đo hiệu năng: đo vài giây với cảnh đang chơi + hiệu ứng dày, rồi hiện kết quả và lời khuyên. */
  async benchmark(seconds = 5): Promise<BenchResult | null> {
    if (this.screen !== "game" || this.benching) return null;
    this.benching = true;
    this.ui.toast("Đang đo hiệu năng… cứ để yên vài giây", seconds * 1000);
    const w = this.world, home = w.player.home;
    w.perf.reset();
    const t0 = performance.now();
    await new Promise<void>((done) => {
      const id = window.setInterval(() => {
        // tải nặng có kiểm soát: hiệu ứng bắn liên tục quanh quầy
        w.vfx.emit("spark", home.x, home.y - 300, 8); w.vfx.emit("heart", home.x + 120, home.y - 320, 3); w.vfx.emit("steam", home.x - 96, home.y - 286, 4);
        if (performance.now() - t0 >= seconds * 1000 || this.screen !== "game") { window.clearInterval(id); done(); }
      }, 120);
    });
    this.benching = false;
    if (this.screen !== "game") return null;
    const stats = w.perf.stats, s = this.settings.value, adv = advise(stats, s.quality, s.fps), cv = w.canvasSize;
    const result: BenchResult = { stats, verdict: adv.verdict, text: adv.text, quality: adv.quality, fps: adv.fps, current: { quality: s.quality, fps: s.fps },
      device: { screen: `${window.innerWidth}×${window.innerHeight}`, ratio: Math.round((window.devicePixelRatio || 1) * 100) / 100, canvas: `${cv.w}×${cv.h}` }, drawn: { ...w.cullStats }, lite: s.lite };
    this.perfCool = 8;
    this.perfPanel.show(result);
    return result;
  }

  // ---------------------------------------------------------------- hướng dẫn ngày đầu (Phase 25)

  /** Chạy màn mở đầu rồi áp các lựa chọn: chiếc xe đã mua quyết định tiền mặt và nguyên liệu ban đầu. */
  async runPrologue(): Promise<void> {
    const p = this.achievements.profile;
    const r = await this.prologue.run(p.name, p.shop, this.story.gender);
    if (this.screen !== "game") return;
    const cart: CartChoice = r.cart ?? "old";
    if (r.shop !== undefined) this.achievements.rename({ shop: r.shop });
    this.state.update((s) => {
      s.story = { ...(s.story ?? { gender: "m" }), motive: r.motive, cart, prologue: true };
      s.money = CARTS[cart].left;
      if (CARTS[cart].stockMul !== 1 && s.stock) for (const k of Object.keys(s.stock)) s.stock[k] = Math.round(s.stock[k] * CARTS[cart].stockMul);
    });
    // lý do nghỉ việc cho một món khởi đầu nhỏ (bỏ qua mở đầu thì không có)
    const m = r.motive ? MOTIVES[r.motive] : null;
    if (m) {
      this.state.update((s) => { if (m.money) s.money += m.money; if (m.beans && s.stock) s.stock.beans = (s.stock.beans ?? 0) + m.beans; });
      if (m.friends) for (const id of ["chutu", "coba"]) this.relations.boost(id, m.friends);
      this.ui.toast(m.gift, 3600);
    }
    this.applyLook();
    this.saveNow(true);
  }

  /** Vẽ lại bảng hướng dẫn và vòng sáng quanh nút cần bấm. */
  paintTutorial(): void {
    if (!this.tutBar) return;
    const info = this.screen === "game" ? this.tutorial.info : null;
    this.tutBar.hidden = !info;
    if (!info) { for (const b of document.querySelectorAll(".tut-target")) b.classList.remove("tut-target"); window.clearTimeout(this.tutPaint); return; }
    this.tutBar.dataset.step = info.id;
    this.tutBar.querySelector(".tut-step")!.textContent = `Hướng dẫn ${this.tutorial.progress}`;
    this.tutBar.querySelector(".tut-title")!.textContent = info.title;
    this.tutBar.querySelector(".tut-text")!.textContent = info.text;
    // vòng sáng: nút trên màn hình, và khi bảng đang mở thì chỉ tiếp vào nút cần bấm bên trong bảng
    const inside: Record<string, string[]> = {
      buy: ['[data-name="Shop"].open [data-panel="buy"]:not(:disabled)', '[data-name="Shop"].open [data-pack="ice"] [data-qty="plus"]'],
      brew: ['[data-name="Stall"].open [data-brew]:not(:disabled)'],
      sell: ['[data-name="Orders"].open [data-serve="ready"]:not(:disabled)', '[data-name="Orders"].open [data-serve="brew"]:not(:disabled)'],
    };
    let target: Element | null = null;
    for (const sel of inside[info.id] ?? []) { target = document.querySelector(sel); if (target) break; }
    if (!target && info.target && !document.querySelector(".overlay.open")) target = this.hosts.ui.querySelector(`[data-action="${info.target}"]`);
    for (const b of document.querySelectorAll(".tut-target")) if (b !== target) b.classList.remove("tut-target");
    target?.classList.add("tut-target");
    window.clearTimeout(this.tutPaint);
    this.tutPaint = window.setTimeout(() => this.paintTutorial(), 350); // bảng mở/đóng, giỏ hàng đổi → vẽ lại
  }

  /** Cài đặt › Xem lại hướng dẫn. */
  replayTutorial(): void {
    if (this.screen !== "game") return;
    this.tutorial.restart();
    this.saveNow();
    void this.tutorialIntro();
  }

  private buildTutorialBar(): void {
    const bar = document.createElement("div");
    bar.className = "tut";
    bar.dataset.name = "Tutorial";
    bar.hidden = true;
    const head = document.createElement("div");
    head.className = "tut-head";
    for (const cls of ["tut-step", "tut-title"]) { const e = document.createElement("span"); e.className = cls; head.appendChild(e); }
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "tut-skip";
    skip.dataset.tut = "skip";
    skip.textContent = "Bỏ qua";
    skip.addEventListener("click", () => this.skipTutorial());
    head.appendChild(skip);
    const text = document.createElement("p");
    text.className = "tut-text";
    bar.append(head, text);
    // Phase 61: chạm tên bước để thu gọn / mở lại khung hướng dẫn (đỡ che màn hình)
    head.querySelector(".tut-title")!.addEventListener("click", () => { bar.classList.toggle("min"); bar.dataset.min = bar.classList.contains("min") ? "1" : "0"; });
    this.ui.root.appendChild(bar);
    this.tutBar = bar;
    this.tutorial.onChange = () => this.paintTutorial();
    Modal.tip = (name) => (this.screen === "game" ? this.tutorial.tip(name) : null);
  }

  /** Chú Tư nói một đoạn (chờ lúc màn hình rảnh). */
  private async chuTuSays(script: Script): Promise<Effect[]> {
    if (!(await this.whenFree())) return [];
    this.talking = true;
    this.abortTalk = false;
    this.controls.reset();
    try { return await this.dialogue.run({ id: "chutu", name: "Chú Tư" }, script); }
    finally { this.talking = false; }
  }

  /** Mở đầu: Chú Tư chào và dặn ba việc đầu tiên. */
  async tutorialIntro(): Promise<void> {
    if (this.tutorial.step !== "intro") return;
    const p = this.achievements.profile;
    const effects = await this.chuTuSays(introScript(p.name, p.shop, this.story.motive ? MOTIVES[this.story.motive].hello : ""));
    if (this.screen !== "game" || this.abortTalk) return;
    if (effects.some((e) => e.type === "action" && e.id === "tutorial-skip")) { this.skipTutorial(); return; }
    this.tutorial.event("intro");
    sfx.play("quest");
    this.saveNow();
    // đã nghe Chú Tư nói rồi thì nhiệm vụ "Nói chuyện với chú Tư" coi như xong (không phải đi tìm chú lần nữa)
    if (this.quests.isActive("talk-chu-tu")) {
      this.relations.talk("chutu");
      await this.reward([this.quests.def("talk-chu-tu")]);
    }
  }

  skipTutorial(): void {
    this.tutorial.skip();
    this.saveNow();
    this.ui.toast("Đã bỏ qua hướng dẫn. Chúc bạn buôn may bán đắt!");
  }

  /** Báo cho hướng dẫn một việc vừa xong. */
  private tutorialEvent(e: TutEvent): void {
    if (!this.tutorial.event(e)) return;
    sfx.play("quest");
    this.saveNow();
    if (e === "brewed") this.tutorialCustomer();
    else if (e === "sold") void this.chuTuSays(firstSaleScript());
    else if (e === "newDay") window.setTimeout(() => { if (this.screen === "game") { this.fx.confetti(); this.ui.toast("Xong hướng dẫn! Từ giờ quán là của bạn.", 2600); } }, 2400); // sau lời chào ngày mới
  }

  /** Vị khách đầu tiên: gọi đúng món đang có trên khay, chờ rất lâu. */
  tutorialCustomer(): void {
    if (this.tutorial.step !== "sell" || this.screen !== "game") return;
    if (!this.world.customers.queue.length) {
      const recipe = this.biz.ready[0]?.recipe ?? "sua";
      const c = this.world.customers.spawn("casual", recipe, false);
      if (c) c.patience = c.max = 9999;
    }
    // còn ở bước này thì luôn giữ một vị khách trước quầy (lỡ báo hết món hay khách chưa kịp tới)
    window.clearTimeout(this.tutTimer);
    this.tutTimer = window.setTimeout(() => this.tutorialCustomer(), 1500);
  }

  async continueGame(): Promise<void> {
    const r = this.saves.load();
    if (r.status !== "ok") {
      this.refreshMenu();
      return;
    }
    await this.enterGame(r.file.state);
    // Phase 30: ván cũ lần đầu gặp tiền trọ → báo một lần
    if (this.debt.firstNotice()) window.setTimeout(() => { if (this.screen === "game") this.ui.toast(`Tối Chủ Nhật trả ${formatMoney(RENT.weekly)} tiền trọ. Chạm số tiền để xem.`, 5200); }, 2600);
    if (r.fromBackup) this.ui.toast("Đã khôi phục từ bản lưu dự phòng");
    if (this.events.pending) this.showEvent(1500); // chuyện chưa trả lời từ lần chơi trước
    // đang học dở thì làm tiếp: chưa nghe Chú Tư → nghe lại; đang chờ khách đầu tiên → gọi khách tới
    if (this.tutorial.active) {
      if (this.tutorial.step === "intro") { if (this.prologueOn && this.state.value.story && !this.story.data.prologue) await this.runPrologue(); if (this.screen === "game") void this.tutorialIntro(); }
      else this.tutorialCustomer();
    }
  }

  // ---------------------------------------------------------------- bán hàng (Phase 8)

  private today(s: GameStateData) {
    return ensureToday(s);
  }

  // ---------------------------------------------------------------- kết thúc ngày (Phase 10)

  /**
   * Hiện bảng Tổng kết ngày. early = người chơi tự kết thúc sớm (có nút "Bán tiếp").
   * "Sang ngày mới": ghi lịch sử, xoá số liệu ngày, dọn khách, chuyển ngày.
   */
  async daySummary(early: boolean): Promise<void> {
    if (this.summarizing || this.screen !== "game" || this.eventPanel.isOpen) return;
    this.summarizing = true;
    this.closeCounter();   // Phase 98: hết ngày thì quán trong nhà cũng đóng
    this.closeRoom();
    this.controls.reset();
    for (const p of [this.ordersPanel, this.stallPanel, this.ingredientsPanel, this.shopPanel, this.wholesalePanel, this.roastPanel, this.mentorPanel, this.weatherPanel, this.questLog, this.reputationPanel, this.upgradePanel, this.decoratePanel, this.journalPanel, this.arcsPanel, this.giftPanel, this.bagPanel, this.officesPanel, this.quizPanel, this.debtPanel, this.chainPanel]) p.close();
    this.endEdit();
    this.ui.closePlaceholder();
    this.checkGoal();
    const book = this.chain.settle();   // Phase 108: chốt sổ chuỗi quán
    if (book) this.state.update((s) => { this.today(s).chain = book; });
    this.saveNow();
    const choice = await this.summaryPanel.show(this.state.value, early);
    this.summarizing = false;
    if (this.abortTalk || this.screen !== "game") return; // về menu khi bảng đang mở → vào lại sẽ hiện lại
    if (choice === "stay") { if (!early) this.time.endDay(); return; }
    const rec = summarize(this.state.value);
    // Phase 24: chi phí cố định của ngày có mở bán — trừ một lần khi sang ngày mới, không bao giờ làm tiền âm
    const upkeep = Math.min((rec.upkeep ?? 0) + (rec.cart2?.upkeep ?? 0), this.state.value.money);   // Phase 42: cộng phí giữ xe hai
    const wage = Math.min(rec.wage ?? 0, this.state.value.money - upkeep); // tiền công Mai (nếu hôm nay có phụ)
    const chain = this.state.value.today?.chain;
    this.state.patchQuiet({
      money: Math.max(0, this.state.value.money - upkeep - wage + (chain?.net ?? 0)),
      reputation: Math.max(0, this.state.value.reputation + (chain?.rep ?? 0)),
      history: [...(this.state.value.history ?? []), { day: rec.day, revenue: rec.revenue, tips: rec.tips, cost: rec.cost, profit: rec.profit, cups: rec.cups, upkeep, ...(wage ? { wage } : {}), ...(rec.cart2 ? { cart2: rec.cart2 } : {}), ...(rec.chain ? { chain: rec.chain } : {}), ...(rec.delivery ? { delivery: rec.delivery } : {}) }].slice(-HISTORY_MAX),
      today: undefined,
    });
    if (chain) { this.chain.closeDay(chain); this.quests.count("chain-cups", chain.cups); }
    this.delivery.clearOpen();   // Phase 44: đơn còn dở cuối ngày thì ứng dụng tự huỷ
    // Phase 30: tối Chủ Nhật trả tiền trọ và kỳ góp
    this.weekNote = "";
    this.events.mark("_lost3", rec.lost >= 3);
    if (this.debt.enabled && isDueDay(rec.day)) {
      const hadBank = !!this.debt.loan("bank");
      const w = this.debt.settleWeek();
      // Phase 34: đóng đúng hẹn thì bà chủ trọ / Quỹ tín dụng tin hơn, thiếu thì kém tin
      const tr1 = this.roles.change("landlord", w.rentShort > 0 ? -1 : 1, w.rentShort > 0 ? "Thiếu tiền trọ" : "Đóng tiền trọ đúng hẹn");
      const tr2 = hadBank ? this.roles.change("lender", w.bankShort > 0 ? -1 : !this.debt.loan("bank") ? 1 : 0, w.bankShort > 0 ? "Trễ kỳ trả góp" : "Trả xong khoản vay đúng hẹn") : 0;
      if (tr1) w.notes.push(tr1 > 0 ? `Bà Tám tin bạn hơn (${this.roles.effect("landlord")}).` : `Bà Tám kém tin bạn (${this.roles.effect("landlord")}).`);
      if (tr2) w.notes.push(tr2 > 0 ? "Quỹ tín dụng ghi nhận bạn trả nợ đúng hẹn." : "Quỹ tín dụng ghi nhận bạn trễ hẹn.");
      // bà chủ trọ / quỹ tín dụng sẽ tìm tới vào sáng mai
      if (w.rentShort > 0) this.events.queue(this.debt.lateWeeks === YARD.weeks ? "rent-yard" : "rent-late", rec.day + 1);
      if (w.bankShort > 0) this.events.queue("bank-late", rec.day + (w.rentShort > 0 ? 2 : 1));
      this.weekNote = w.notes.join(" ") + (w.repLost ? ` −${w.repLost} uy tín.` : "");
    }
    this.world.customers.clear();
    this.goals.choose(this.goals.enabled ? this.summaryPanel.picked : null);
    this.time.ended = false;
    this.time.startNewDay();
    this.tutorialEvent("newDay");
    if (choice === "market") void this.goWholesale();
    if (choice === "roast") void this.goRoast();
  }

  /** Phase 53: sáng sớm đi chợ đầu mối: mở bảng chợ, về tới quán thì đồng hồ chạy thêm số phút đã mất. */
  async goWholesale(): Promise<void> {
    // chờ các bảng buổi sáng (báo, chuyện đời sống) đóng rồi mới mở chợ
    for (let i = 0; i < 40 && document.querySelector(".overlay.open"); i++) await new Promise((r) => setTimeout(r, 150));
    if (this.screen !== "game" || this.time.ended) return;
    const mins = await this.wholesalePanel.show();
    if (this.screen !== "game") return;
    this.time.advance(mins);
    this.ui.toast(`Về tới quán lúc ${String(Math.floor(this.state.value.minuteOfDay / 60)).padStart(2, "0")}:${String(this.state.value.minuteOfDay % 60).padStart(2, "0")}. Hàng chợ đã vào kho.`, 3200);
    this.saveNow();
  }

  /** Phase 54: sáng sớm rang cà phê tại quán: mở bảng rang, về quán thì đồng hồ chạy thêm số phút đã rang. */
  async goRoast(): Promise<void> {
    for (let i = 0; i < 40 && document.querySelector(".overlay.open"); i++) await new Promise((r) => setTimeout(r, 150));
    if (this.screen !== "game" || this.time.ended) return;
    const mins = await this.roastPanel.show();
    if (this.screen !== "game") return;
    if (mins > 0) this.time.advance(mins);
    const m = this.state.value.minuteOfDay;
    this.ui.toast(mins > 0 ? `Rang xong lúc ${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}. Hạt rang đã vào kho.` : "Hôm nay không rang mẻ nào.", 3200);
    this.saveNow();
  }

  // ---------------------------------------------------------------- luật chung cho mọi người (Phase 32)

  /** Dựng cảnh xử lý một vụ trên phố; không dựng được (đang có cảnh khác, phố chưa sẵn sàng) thì xử lý ngay. */
  stageLaw(who: string, kind: LawKind): boolean {
    const p = person(who);
    if (!this.law.enabled || !p || !LAW[kind]) return false;
    const agent = who === "player" ? this.world.player.c : p.agent ? this.world.life.get(p.agent) ?? null : null;
    const f = FORCES[LAW[kind].by];
    const ok = this.world.lifeEnabled && this.world.law.start({ who, kind, label: tr(LAW[kind].name), officer: f.look, look: p.look, veh: p.veh, agent, ...(this.forcesOn ? { ride: f.ride, beacon: f.beacon } : {}) });
    if (ok) this.lawNow = { who, kind }; else this.settleLaw(who, kind);
    return ok;
  }

  // ---------------------------------------------------------------- các lực lượng và phương tiện (Phase 33)

  /** Thả chiếc xe đang bị yêu cầu dừng (xử lý xong, hoặc cảnh bị dọn giữa chừng). */
  private releaseHeld(): void { const h = this.lawNow?.held ?? this.heldUid; if (h !== undefined && h !== null) this.world.traffic.release(h); this.heldUid = null; }
  private heldUid: number | null = null;
  /** Dọn mọi cảnh trên phố (về menu, sang ngày mới). */
  clearStreet(): void { this.releaseHeld(); this.world.law?.clear(); this.lawNow = null; this.lawNext = -1; this.serviceQueue.length = 0; this.forceMinute = -1; }

  /** Một xe vừa vượt đèn đỏ: cảnh sát giao thông đi mô tô đuổi theo, yêu cầu tấp vào lề, xử lý như mọi người. */
  caughtRunner(uid: number, vehId: string): boolean {
    const who = ({ car_white: "quan", car_blue: "bachu", taxi: "taxi", moto_red: "minh", moto_grey: "canbo", moto_blue: "sinhvien" } as Record<string, string>)[vehId];
    const t = this.world.traffic, v = t.get(uid);
    if (!this.law.enabled || !who || !v) return false;
    const f = FORCES.csgt, stopX = v.x + 460;
    if (!this.world.lifeEnabled || this.world.law.busy || stopX > this.world.law.worldWidth - 260) { this.settleLaw(who, "redlight"); return false; }
    t.hold(uid, stopX);
    const ok = this.world.law.start({ who, kind: "redlight", emergency: true, label: tr(LAW.redlight.name), officer: f.look, ...(this.forcesOn ? { ride: f.ride, beacon: f.beacon } : {}),
      live: { x: () => t.get(uid)?.x ?? null, y: () => t.get(uid)?.y ?? 1960, stopped: () => (t.get(uid)?.speed ?? 0) < 3 } });
    if (!ok) { t.release(uid); this.settleLaw(who, "redlight"); return false; }
    this.lawNow = { who, kind: "redlight", held: uid };
    this.heldUid = uid;
    this.lastRunner = { who, uid };
    return true;
  }

  /** Gọi xe của một lực lượng tới làm việc tại chỗ x (không ghi = chỗ trống gần quầy); đang có cảnh khác thì xếp hàng. */
  callForce(force: ForceId, label: string, x?: number, stay = 7, extra: { patient?: string; fx?: "smoke" } = {}): void {
    if (!this.forcesOn || !this.world.lifeEnabled) return;
    const f = FORCES[force];
    // cấp cứu và chữa cháy theo cuộc gọi là việc khẩn cấp: có còi, không dừng đèn đỏ; diễn tập, bảo trì thì đi như xe thường
    const emergency = (force === "yte" || force === "pccc") && !!(extra.patient || extra.fx);
    this.serviceQueue.push({ who: "force:" + force, mode: "work", officer: f.look, ride: f.ride, beacon: f.beacon, label: tr(label), stay, emergency, patient: extra.patient, fx: extra.fx, x: x ?? Math.max(700, this.world.player.home.x - 520), toast: `${f.rideName} của ${f.name} tới: ${label}.` });
  }
  /** Xe tuần tra của một lực lượng chạy chậm dọc phố. */
  patrolForce(force: ForceId): void {
    if (!this.forcesOn || !this.world.lifeEnabled) return;
    const f = FORCES[force];
    this.serviceQueue.push({ who: "force:" + force, mode: "patrol", officer: f.look, ride: f.ride, label: "" });
  }
  /** Quản lý thị trường kiểm tra một điểm bán: tiệm Cô Ba, xe trái cây Dì Chín hoặc quầy của người chơi — ai cũng được kiểm tra như nhau. */
  marketCheck(pick = this.lawRng()): string | null {
    if (!this.forcesOn || !this.law.enabled) return null;
    const targets = ["coba", "player"].filter((id) => id === "player" || !this.world.life.agent(id)?.away);
    const who = targets[Math.min(targets.length - 1, Math.floor(pick * targets.length))];
    if (who === "player" && this.papers.valid("price")) {
      // Phase 36: đã đăng ký niêm yết giá & sổ nguồn gốc còn hạn → đội chỉ xem qua sổ, ghi nhận chấp hành tốt
      this.state.update((s) => { s.reputation += 2; });
      if (this.screen === "game") this.ui.toast("Quản lý thị trường kiểm tra: đủ giấy tờ, +2 uy tín", 3600);
      return who;
    }
    if (who === "player") { if (this.events.enabled && !this.events.pending && !this.tutorial.active && this.events.start("law-qltt")) this.showEvent(0); else return null; }
    else this.stageLaw(who, "price");
    return who;
  }
  /** Mỗi nhịp đồng hồ: tới giờ thì các lực lượng ra phố theo lịch; phố rảnh thì cho lượt đang chờ diễn ra. */
  forceTick(minute: number, day: number): void {
    if (!this.forcesOn || !this.world.lifeEnabled) return;
    const jump = this.forceMinute < 0 || day !== this.forceDay || Math.abs(minute - this.forceMinute) > 3;
    if (!jump) for (const r of FORCE_ROUNDS) if (this.forceMinute < r.at && minute >= r.at && (!r.day || r.day(day))) {
      if (r.kind === "patrol") this.patrolForce(r.force); else if (r.kind === "work") this.callForce(r.force, r.label ?? "", r.x, r.stay); else this.marketCheck();
    }
    this.forceMinute = minute; this.forceDay = day;
    if (this.serviceQueue.length && !this.world.law.busy) {
      const { toast, ...ask } = this.serviceQueue.shift()!;
      if (this.world.law.start(ask) && toast && this.screen === "game") this.ui.toast(toast, 3600);
    }
  }
  /** Lực lượng đã tới nơi: xử lý theo luật chung, ghi sổ, báo cho người chơi. */
  private settleLaw(who: string, kind: LawKind): { text: string; fine: boolean } {
    const c = this.law.handle(who, kind);
    if (!c) return { text: "", fine: false };
    if (who === "chutu" && c.fine) this.events.mark("chutu-fined", true);
    const res = resultText(c);
    if (this.screen === "game") {
      // 0.101.109: chuyện của người khác chỉ ghi vào Sổ trật tự, không báo giữa màn hình nữa
      if (who === "player") { sfx.play(c.fine ? "error" : "lost"); this.ui.toast(`${FORCE_NAME[LAW[kind].by]} xử lý quầy của bạn: ${LAW[kind].name}. ${res}.`, 4200); }
    }
    this.saveNow();
    return { text: tr(res), fine: c.fine > 0 };
  }
  /** Mỗi nhịp đồng hồ: tới giờ thì có một người / xe trên phố tự phạm lỗi và bị xử lý. */
  lawTick(minute: number): void {
    if (!this.law.enabled || !this.world.lifeEnabled) return;
    const [a, b] = LAW_RULES.gap, next = () => minute + a + this.lawRng() * (b - a);
    if (this.lawNext < 0 || this.lawNext - minute > b + 5) this.lawNext = Math.max(minute, LAW_RULES.from) + this.lawRng() * a;
    if (minute < this.lawNext || minute < LAW_RULES.from || minute > LAW_RULES.to || this.world.law.busy) return;
    this.lawNext = next();
    const late = minute >= 21 * 60;
    // ai cũng có thể vi phạm: chọn đều trong mọi tầng lớp (trừ người chơi — lỗi của người chơi do người chơi tự chọn)
    const pool = PEOPLE.filter((p) => p.id !== "player" && (!p.agent || !this.world.life.agent(p.agent)?.away)).flatMap((p) => p.kinds.filter((k) => k !== "redlight" && k !== "price" && (k === "noise") === late).map((kind) => ({ who: p.id, kind })));
    if (!pool.length) return;
    const pick = pool[Math.min(pool.length - 1, Math.floor(this.lawRng() * pool.length))];
    this.stageLaw(pick.who, pick.kind);
  }
  openRoles(): void { if (this.roles.enabled && this.screen === "game") { sfx.play("tap"); this.rolesPanel.show(); } }
  openLaw(): void { if (this.law.enabled && this.screen === "game") { sfx.play("tap"); this.lawPanel.show(); } }

  // ---------------------------------------------------------------- chuyện đời sống (Phase 31)

  /** Hiện chuyện đang chờ trả lời, đợi tới khi màn hình rảnh (không mở bảng, không đang nói chuyện, không chuyển cảnh). */
  showEvent(delay = 600): void {
    window.clearTimeout(this.eventTimer);
    const tick = () => {
      const e = this.events.pending;
      this.eventWait = !e ? "none" : this.screen !== "game" ? "screen" : this.eventPanel.isOpen ? "open" : "";
      if (this.eventWait) return;
      const o = document.querySelector<HTMLElement>(".overlay.open, .dialogue.open");
      this.eventWait = this.summarizing ? "summary" : this.talking ? "talk" : this.fader.busy ? "fade" : this.prologue.open ? "prologue" : this.tutorial.active ? "tutorial" : o ? "overlay:" + (o.dataset.name ?? o.className) : "";
      if (this.eventWait) { this.eventTimer = window.setTimeout(tick, 500); return; }
      this.controls.reset();
      sfx.play("open");
      void this.eventPanel.show(e!).then(() => { this.saveNow(); });
    };
    this.eventTimer = window.setTimeout(tick, delay);
  }

  // ---------------------------------------------------------------- tiền trọ, vay nợ, làm lại (Phase 30)

  /** Còn pha được ít nhất một món (hoặc còn ly pha sẵn trên khay). */
  canBrewAny(): boolean { return (this.state.value.ready?.length ?? 0) > 0 || this.biz.openRecipes.some((r) => this.biz.canMake(r) >= 1); }

  openDebt(): void {
    if (!this.debt.enabled || this.screen !== "game" || this.summarizing || this.talking) return;
    sfx.play("tap");
    this.debtPanel.show();
  }
  borrowMoney(kind: "family" | "bank", amount: number): void {
    const l = this.debt.borrow(kind, amount);
    if (!l) { sfx.play("error"); this.ui.toast(this.debt.blocked(kind) ?? "Chưa vay được."); return; }
    sfx.play("coin");
    this.ui.toast(kind === "family" ? `Mẹ đưa ${formatMoney(amount)}: “Cầm lấy mà xoay, con. Nhớ giữ sức khoẻ.” Hẹn trả trong ${FAMILY.days} ngày.` : `Đã nhận ${formatMoney(amount)}. Mỗi tối Chủ Nhật trả ${formatMoney(l.weekly ?? 0)}, tổng ${formatMoney(l.left)}.`, 4200);
    this.saveNow();
    this.debtPanel.show();
  }
  repayDebt(kind: LoanKind | "rent", all: boolean): void {
    const paid = kind === "rent" ? this.debt.repayRent(all ? Infinity : PART) : this.debt.repay(kind, all ? Infinity : PART);
    if (!paid) { sfx.play("error"); this.ui.toast("Chưa đủ tiền để trả."); return; }
    sfx.play("coin");
    const done = kind === "rent" ? !this.debt.arrears : !this.debt.loan(kind);
    this.ui.toast(done ? "Đã trả xong khoản này. Nhẹ cả người!" : `Đã trả ${formatMoney(paid)}.`);
    this.saveNow();
    this.debtPanel.show();
  }
  askHelp(): void {
    if (!this.debt.help(this.canBrewAny())) { sfx.play("error"); this.ui.toast(this.debt.helpBlocked(this.canBrewAny()) ?? "Chưa xin được."); return; }
    sfx.play("quest");
    this.ui.toast(`Cô Ba: “Cầm đi con, bán được rồi trả cô.” Ghi sổ ${formatMoney(HELP.owe)}.`, 4200);
    this.saveNow();
    this.debtPanel.show();
  }

  /** Số khách mỗi phút theo giờ, thời tiết, uy tín và các ưu đãi. */
  guestRate(kind: WeatherKind): number {
    return this.tutorial.holdCustomers ? 0 : Math.min(RATE_MAX, finalRate(customerRate(this.state.value.minuteOfDay, kind, this.state.value.reputation, this.upgrades.shelter), this.rateParts()) * this.big.rateMul(this.state.value.day, this.state.value.minuteOfDay) * this.fair.rateMul(this.state.value.day, this.state.value.minuteOfDay) * (this.musicNow ? MUSIC.rateMul : 1) * this.dream.rateMul(this.state.value.day) * this.ch2.rateMul());   // Phase 57: mở chuỗi thì cái tên quán được biết nhiều hơn   // Phase 47 / 48: hội chợ đông khách; Phase 47: bão, ngập vắng khách; nắng gắt có dù quạt thì đông hơn
  }

  /** Khách bỏ về vì chờ lâu. */
  private guestLost(reg?: string): void {
    if (reg) this.regulars.lost(reg);
    this.state.update((s) => { this.today(s).lost++; s.reputation = Math.max(0, s.reputation - LOST_REPUTATION); }); // ghi số liệu trước để nhớ uy tín đầu ngày
    this.brand.onLost();   // Phase 37: khách bỏ về thì người ta chê
    this.achievements.bump({ lost: 1 });
    { const dd = this.state.value.day; if (this.lostToastDay !== dd) { this.lostToastDay = dd; this.ui.toast("Một khách bỏ đi vì chờ lâu…"); } }   // Phase 85: chỉ báo lần đầu mỗi ngày (số khách bỏ đi có trong tổng kết)
    sfx.play("lost");
  }

  /** Các ưu đãi "khách đông hơn" đang có; nhân lại và chặn trần trong finalRate() (Phase 24). */
  rateParts(): number[] {
    return [this.upgrades.rateMul, this.decor.rateMul, this.papers.trustMul, this.areas.rateMul(), this.areas.stallRate(), this.seasons.rateMul(), this.plans.rateMul, this.events.rateMul, this.roles.rateMul, this.brand.rateMul, this.arcs.rateMul * (this.stageOn ? STAGE_RATE : 1), this.regulars.rateMul];
  }

  /** Khách chọn món: sở thích loại khách × thời tiết, chỉ trong các món đã mở. */
  pickRecipe(type: CustomerType, seated = false): string {
    const kind = this.time.kind;
    const hot = kind === "sunny" && this.state.value.weather.temperatureC >= 31;
    const rain = kind === "lightRain" || kind === "heavyRain";
    const open = this.biz.openRecipes.filter((r) => this.slotOk(r) && (seated || r.id !== SEAT_ONLY));   // Phase 60: món theo buổi chỉ gọi đúng buổi; 0.101.100: bánh mì chảo chỉ khách ngồi bàn gọi
    // món của mùa (Phase 20) được chuộng hơn hẳn
    const morning = this.state.value.minuteOfDay < 10 * 60;   // Phase 43: bánh mì bán chạy buổi sáng
    const w = open.map((r) => r.custom ? 1.5 * this.specials.demand(r.id) : (TYPES[type].likes[r.id] ?? 1) * (r.season ? 2.5 : 1) * (rain && r.id !== "tratac" ? 1.5 : 1) * (hot && r.id === "tratac" ? 1.6 : 1) * (r.cafe ? (this.isMealTime() ? 2.2 : 1.1) : r.kind === "food" ? (morning ? 1.6 : 0.6) : 1) * this.slotMul(r) * this.big.pickMul(this.state.value.day, this.state.value.minuteOfDay, (r.needs.ice ?? 0) > 0, r.kind === "food"));
    let x = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < open.length; i++) { x -= w[i]; if (x <= 0) return open[i].id; }
    return open[0].id;
  }

  /** Phase 69: giờ ăn sáng / trưa / tối — khách hay gọi món của bếp. */
  private isMealTime(): boolean { const m = this.state.value.minuteOfDay; return (m >= 6 * 60 && m < 9 * 60) || (m >= 11 * 60 && m < 13 * 60) || (m >= 17 * 60 + 30 && m < 19 * 60 + 30); }

  /** Phase 60: món theo buổi bán đúng buổi của nó. */
  slotOk(r: ItemRecipe): boolean { return !r.slot || (slotsOn() && r.slot === slotAt(this.state.value.minuteOfDay)); }
  /** Phase 60: mỗi buổi khách chuộng món khác nhau (sáng cà phê, trưa trà và nước, tối đồ mát, đồ ngọt). */
  slotMul(r: ItemRecipe): number {
    if (!slotsOn()) return 1;
    if (r.slot) return 1.4;
    const s = slotAt(this.state.value.minuteOfDay), coffee = (r.needs.beans ?? 0) > 0, tea = (r.needs.tea ?? 0) > 0;
    if (s === "sang") return coffee ? 1.3 : tea ? 0.8 : 1;
    if (s === "trua") return tea ? 1.4 : coffee ? 0.9 : 1;
    return coffee ? 0.8 : tea ? 1.1 : 1;
  }
  /** Tiệm Cô Ba mở 06:00–21:00. */
  get shopIsOpen(): boolean {
    const m = this.state.value.minuteOfDay;
    return m >= SHOP_OPEN && m < SHOP_CLOSE;
  }

  /** Mở bảng mua hàng ngay (chủ quầy đang đứng ở tiệm). */
  showShop(): void {
    if (this.screen !== "game") return;
    if (!this.shopIsOpen) { sfx.play("error"); this.ui.toast("Tạp hoá Cô Ba đóng cửa rồi (mở 06:00–21:00)."); return; }
    this.shopPanel.show();
  }

  /** Đi tới tiệm Cô Ba rồi mở bảng mua hàng. */
  openShop(): void {
    if (this.screen !== "game") return;
    if (!this.shopIsOpen) { this.showShop(); return; }
    this.world.walkToHotspot("coba", () => this.showShop());
  }

  /** Mở bảng Đơn hàng (đang ở xa thì đi về quầy trước). */
  openOrders(): void {
    if (this.screen !== "game") return;
    if (!this.world.player.atHome && this.world.lifeEnabled) this.ui.toast("Về quầy để bán hàng…");
    this.world.goHome(() => { if (this.screen === "game") this.ordersPanel.show(); });
  }

  /** Giao ly cho khách uid với chất lượng q: nhận tiền, tip, uy tín, tính nhiệm vụ. */
  private async finishSale(uid: number, r: Recipe, q: number): Promise<void> {
    const cs = this.world.customers;
    const front = cs.waitingBy(uid);
    if (!front) {
      // khách đã bỏ đi trong lúc pha → để ly lên khay
      this.ui.toast(this.biz.addReady(r.id, q) ? "Khách đi mất rồi — ly để lên khay." : "Khách đi mất rồi, khay cũng đầy…");
      return;
    }
    const sale = this.makeSale(r, q, front.patience / front.max, front.reg);
    const regInfo = front.reg ? { id: front.reg, right: !front.usual || !!front.right } : null;
    // Phase 26: tiền bay về ví, số tiền nổi lên, tim / sao quanh khách
    const at = { x: front.c.wx, y: front.c.wy - 300 * front.c.size };
    const scr = this.world.toScreen(at.x, at.y), host = this.hosts.app.getBoundingClientRect();
    this.fx.coins(host.left + scr.x, host.top + scr.y, this.hosts.ui.querySelector<HTMLElement>('[data-name="MoneyPanel"]'), sale.tip ? 5 : 3);
    this.fx.float(host.left + scr.x, host.top + scr.y - 40, "+" + formatMoney(sale.price + sale.tip));
    if (sale.mood === "happy") this.world.vfx.emit("heart", at.x, at.y - 60, 3);
    if (q === 3) this.world.vfx.emit("spark", at.x, at.y + 60, 10);
    cs.serve(uid, sale.mood);
    front.c.cup = this.brand.onSale(sale.mood) ? 2 : 1;   // 0.42: khách cầm ly đi (ly in tên quán nếu còn);   // Phase 37: độ nhận biết, tiếng tăm, ly in tên
    await this.bookSale(r, q, sale, regInfo);
  }

  /** Tính tiền một ly: giá, tiền boa (chuyện đời sống, người phụ, khách quen, đêm nhạc), tâm trạng khách. */
  private makeSale(r: Recipe, q: number, patience: number, reg?: string): Sale {
    const sale = settle(r, q, patience, tipBonus(this.biz.level) + this.ch2.tipBonus());   // Phase 62: sống chậm thì khách tip thêm
    if (sale.tip && this.events.tipMul * this.roles.tipMul !== 1) sale.tip = Math.round((sale.tip * this.events.tipMul * this.roles.tipMul) / 1000) * 1000; // Phase 32: chuyện đời sống làm khách boa nhiều / ít hơn
    const staffTip = this.staff.tipMul(this.state.value.minuteOfDay);   // Phase 41: Mai trong ca, khách vui boa thêm
    if (sale.tip && staffTip !== 1) sale.tip = Math.round((sale.tip * staffTip) / 1000) * 1000;
    const regTip = reg ? this.regulars.tipMul(reg) : 1;   // Phase 45: khách quen thân boa nhiều hơn
    if (sale.tip && regTip !== 1) sale.tip = Math.round((sale.tip * regTip) / 1000) * 1000;
    // Phase 46: món riêng lạ miệng hoặc quá đắt thì khách uống xong không vui lắm
    if (r.custom) {
      if (this.specials.moodDown(r.id) && sale.mood === "happy") { sale.mood = "ok"; sale.reputation = 1; sale.tip = 0; }
      this.specials.sold(r.id);
    }
    if (sale.tip && this.musicNow) sale.tip = Math.round((sale.tip * MUSIC.tipMul) / 1000) * 1000;   // 0.101.100: đêm nhạc, khách boa nhiều hơn
    return sale;
  }

  /** Ghi một lần bán vào sổ: tiền, uy tín, số liệu ngày, nhiệm vụ, khách quen, lên cấp. */
  private async bookSale(r: Recipe, q: number, sale: Sale, regInfo: { id: string; right: boolean } | null): Promise<void> {
    let capped = false;
    this.state.update((s) => {
      const t = this.today(s); // tạo số liệu ngày trước khi cộng uy tín (để nhớ uy tín đầu ngày)
      s.money += sale.price + sale.tip;
      // Phase 24: uy tín từ bán hàng có mức tối đa mỗi ngày
      const got = t.repSales ?? 0;
      const add = Math.max(0, Math.min(sale.reputation, REP_SALES_DAILY - got));
      s.reputation += add;
      t.repSales = got + add;
      capped = sale.reputation > 0 && got < REP_SALES_DAILY && got + add >= REP_SALES_DAILY;
      t.cups++; t.revenue += sale.price; t.tips += sale.tip;
      (t.byRecipe ??= {})[r.id] = (t.byRecipe[r.id] ?? 0) + 1;
      const hour = Math.min(17, Math.max(0, Math.floor(s.minuteOfDay / 60) - 6));
      (t.byHour ??= [])[hour] = (t.byHour[hour] ?? 0) + 1;
      if (sale.mood === "happy") t.happy++; else t.okay++;
    });
    this.achievements.bump({ cups: 1, revenue: sale.price, tips: sale.tip, happy: sale.mood === "happy" ? 1 : 0, perfect: q === 3 ? 1 : 0 });
    this.settings.haptic(20);
    sfx.play("coin");
    // Phase 85: không báo từng ly (tiếng xu và số tiền trên đầu màn hình đã đủ); chỉ báo khi có tip hoặc ly Tuyệt hảo
    if (sale.tip > 0 || q === 3) this.ui.toast(`+${formatMoney(sale.price)}${sale.tip ? ` (tip +${formatMoney(sale.tip)})` : ""} · ${QUALITY[q]}`);
    this.saveNow();
    // nhiệm vụ: chính/phụ đếm theo món, khách hài lòng; hằng ngày đếm thêm tổng ly và doanh thu
    if (r.id === "den" || r.id === "sua") this.quests.count("sell-coffee");
    this.quests.count("sell:" + r.id);
    if (sale.mood === "happy") this.quests.count("happy");
    const daily = [...this.daily.count("sell-any"), ...this.daily.count("sell:" + r.id), ...this.daily.count("revenue", sale.price), ...(sale.mood === "happy" ? this.daily.count("happy") : [])];
    for (const d of daily) this.ui.toast(`✓ ${d.title} · mở Nhiệm vụ nhận thưởng`);
    // Phase 63: nhiệm vụ sự kiện / mùa đếm cùng các khoá, thêm "bán buổi tối" (từ 17:00)
    const ev = [...this.eventq.count("sell-any"), ...this.eventq.count("sell:" + r.id), ...this.eventq.count("revenue", sale.price), ...(sale.mood === "happy" ? this.eventq.count("happy") : []), ...(this.state.value.minuteOfDay >= 17 * 60 ? this.eventq.count("sell-evening") : [])];
    for (const d of ev) this.ui.toast(`✓ ${d.title} · mở Nhiệm vụ nhận thưởng`);
    if (capped) this.ui.toast(`Hôm nay đã đủ uy tín từ bán hàng (+${REP_SALES_DAILY})`);
    if (this.fair.active(this.state.value.day, this.state.value.minuteOfDay)) this.fair.sale(this.state.value.day, sale.mood === "happy");   // Phase 48
    if (regInfo) this.regularServed(regInfo.id, sale.mood, q, regInfo.right);   // Phase 45: báo sau cùng để không bị lời nhắc khác che
    if (this.hasProgress) { this.ordersPanel.close(); await this.progress(); }
    if (this.tutorial.step === "brew") this.tutorial.event("brewed"); // pha thẳng cho khách cũng tính là đã pha
    if (this.tutorial.step === "sell") { this.ordersPanel.close(); this.tutorialEvent("sold"); }
  }

  // ---------------------------------------------------------------- uy tín & tiến trình (Phase 11)

  /** Có bảng lên cấp / nhận thưởng đang chờ hiện không. */
  get hasProgress(): boolean {
    const s = this.state.value;
    this.quests.setCount("rep", s.reputation);
    this.chainQuests();
    return levelOf(s.reputation) > (s.repLevel ?? 1) || this.quests.ready.length > 0;
  }

  /** Hiện lần lượt: bảng lên cấp uy tín, rồi thưởng các nhiệm vụ đếm số đã đủ (nhiệm vụ kế tiếp trong chuỗi tự nhận). */
  async progress(): Promise<void> {
    if (this.progressing || this.screen !== "game") return;
    this.progressing = true;
    try {
      for (let guard = 0; guard < 20 && this.screen === "game" && !this.abortTalk; guard++) {
        const s = this.state.value;
        const lv = levelOf(s.reputation);
        if (lv > (s.repLevel ?? 1)) {
          const next = (s.repLevel ?? 1) + 1;
          this.state.update({ repLevel: next });
          sfx.play("quest");
          this.fx.confetti();
          await this.levelUpPanel.show(next);
          this.applyZones(true);
          this.saveNow();
          continue;
        }
        this.quests.setCount("rep", s.reputation);
        this.chainQuests();
        const ready = this.quests.ready;
        if (!ready.length) break;
        await this.reward(ready);
      }
    } finally { this.progressing = false; }
  }

  // ---------------------------------------------------------------- nâng cấp quầy (Phase 12)

  /** 0.101.103: xe cà phê dời xuống gần đường: đồ trang trí đang đặt đúng chỗ đó (hoặc chỗ khách đứng uống) thì dạt sang hai bên. */
  private clearCartSpot(): void {
    let side = 0;
    for (const p of this.decor.placed.filter((q) => !q.two && q.y > 1530 && q.x > 1230 && q.x < 1990)) {
      const left = p.x < 1610;
      this.decor.move(p.uid, left ? 1010 - (side % 3) * 90 : 2230 + (side % 4) * 100, left ? 1600 : 1600);
      side++;
    }
  }

  /** Đổi hình quầy trên phố theo mức nâng cấp hiện có. */
  showStall(): void {
    const l = this.upgrades.levels;
    this.world.setVariants({ canopy: l.canopy, machine: l.machine, menu: l.menu, stall: this.upgrades.stallLevel, style: this.decor.style });
  }

  // ---------------------------------------------------------------- trang trí (Phase 13)

  /** Vẽ lại đồ trang trí trên phố theo save. */
  /** Đồ trang trí lưu theo toạ độ phố Hiên Nhà; quầy dời đi đâu thì đồ theo tới đó, gom trong phạm vi khu ấy (Phase 19). */
  private decorToWorld<T extends { x: number; y: number; two?: boolean }>(p: T): T {
    const dx = this.decorDX(p.two);
    if (!dx) return p;
    const z = p.two ? this.cart2.zone! : this.areas.stall;
    return { ...p, x: Math.min(z.x1 - 80, Math.max(z.x0 + 80, p.x + dx)) };
  }
  /** Xe mà món đồ đi theo đang lệch bao nhiêu so với chỗ gốc (0.109.0: đồ của xe thứ hai đi theo xe thứ hai). */
  private decorDX(two?: boolean): number { return two ? this.cart2.zone?.stall?.dx ?? 0 : this.world.stallDX; }
  showDecor(): void {
    const two = !!this.cart2.zone?.stall;
    this.world.setDecor(this.decor.placed.filter((p) => two || !p.two).map((p) => this.decorToWorld(p)));
  }

  buyDecor(id: string): void {
    if (!this.decor.buy(id)) { sfx.play("error"); this.ui.toast("Chưa mua được (thiếu tiền hoặc đã đủ số lượng)."); return; }
    sfx.play("buy");
    this.ui.toast(`Đã mua ${this.decor.def(id).name} — bấm "Đặt" để đưa ra phố`);
    this.saveNow();
    this.decoratePanel.show();
  }

  /** Lấy món trong kho đặt ra phố rồi vào chế độ sắp xếp với món đó được chọn sẵn. */
  placeDecor(id: string): void {
    const need = this.papers.decorNeeds();
    if (need) { sfx.play("error"); this.ui.toast(need + " — bấm Đi xin giấy ở đầu bảng.", 3600); return; }
    const item = this.decor.place(id, undefined, this.decoratePanel.two);
    if (!item) { sfx.play("error"); this.ui.toast("Chưa đặt được (hết trong kho hoặc phố đã đủ đồ)."); return; }
    this.showDecor();
    this.saveNow();
    this.startEdit(item.uid);
  }

  pickStyle(id: number): void {
    const had = this.decor.hasStyle(id);
    const two = this.decoratePanel.two;
    if (!(two ? this.decor.buyStyle(id) : this.decor.pickStyle(id))) { sfx.play("error"); this.ui.toast("Chưa đủ tiền."); return; }
    if (two) { this.cart2.setStyle(id); this.world.setCart2(this.cart2.zone?.stall?.dx ?? null, id); }
    this.applyLook();
    sfx.play(had ? "tap" : "buy");
    this.showStall();
    this.ui.toast((two ? "Xe thứ hai: " : "Kiểu quầy: ") + STYLES[id].name);
    this.saveNow();
    this.decoratePanel.show();
  }

  /** Vào chế độ sắp xếp: đóng bảng, dừng đồng hồ, ẩn cần điều khiển, nhìn về quầy. */
  startEdit(select: number | null): void {
    if (this.screen !== "game") return;
    this.decoratePanel.close();
    this.controls.reset();
    this.hosts.controls.classList.add("hidden");
    this.world.setEditMode(true);
    this.editBar.show();
    const p = this.decor.placed.find((q) => q.uid === select) ?? this.decor.placedAt(this.decoratePanel.two)[0];
    if (p) this.world.centerOn(this.decorToWorld(p).x, false);
    this.world.selectDecor(select);
  }

  endEdit(): void {
    if (!this.world.editMode) return;
    this.world.setEditMode(false);
    this.editBar.hide();
    if (this.screen === "game") this.hosts.controls.classList.remove("hidden");
    this.saveNow();
  }

  /** Mua một mức nâng cấp: trừ tiền, đổi hình quầy, báo khi quầy lên cấp. */
  buyUpgrade(id: UpgradeId): void {
    const before = this.upgrades.stallLevel;
    const tier = this.upgrades.buy(id);
    if (!tier) { sfx.play("error"); this.ui.toast(this.upgrades.blockedText(id) || "Chưa nâng cấp được."); return; }
    const d = this.upgrades.def(id);
    sfx.play("buy");
    this.settings.haptic(30);
    this.showStall();
    const after = this.upgrades.stallLevel;
    if (after > before) { sfx.play("quest"); this.ui.toast(`Quầy lên Lv.${after} — ${STALL_NAMES[after]}!`); }
    else this.ui.toast(`${d.name}: ${d.tiers[tier]} — ${d.effect(tier)}`);
    this.saveNow();
    this.upgradePanel.show();
  }

  // ---------------------------------------------------------------- giấy tờ & cơ quan (Phase 17)

  /** Đi bộ sang khu hành chính (bên phải phố Hiên Nhà) rồi mở bảng các cơ quan. */
  goOffices(): void {
    if (this.screen !== "game") return;
    this.world.walkToHotspot("ubnd", () => { if (this.screen === "game") this.officesPanel.show(); });
  }

  // ---------------------------------------------------------------- âm thanh & không khí (Phase 21)

  private passSide = new Map<number, number>();
  private stepT = 0;
  /** Cập nhật âm môi trường theo hoàn cảnh: nơi đang nhìn, giờ, thời tiết, mùa, người và xe trên phố. */
  private soundscape(dt: number, minute: number, kind: WeatherKind, inGame: boolean): void {
    const w = this.world, cam = w.camera, t = w.traffic;
    ambience.update(dt, {
      minute, kind, inGame, place: zoneAt(cam.center).id,
      crowd: w.lifeEnabled ? w.life.crowd.length + w.customers.queue.length : 0,
      traffic: t.enabled && w.lifeEnabled ? trafficRate(minute, kind) : 0,
      season: this.seasons.season.id, festive: !!this.seasons.event,
    });
    if (!inGame || !w.lifeEnabled) { this.passSide.clear(); return; }
    // xe chạy ngang giữa khung nhìn → tiếng lướt qua, đi từ bên xe tới sang bên xe đi
    const seen = new Set<number>();
    for (const v of t.vehicles) {
      seen.add(v.uid);
      const side = Math.sign(v.x - cam.center) || 1, was = this.passSide.get(v.uid);
      if (was !== undefined && was !== side && Math.abs(v.speed) > 40) ambience.play(v.id === "bus" ? "bus" : "pass", v.dir === 1 ? -0.85 : 0.85);
      this.passSide.set(v.uid, side);
    }
    for (const id of this.passSide.keys()) if (!seen.has(id)) this.passSide.delete(id);
    // bước chân của chủ quầy
    if (w.player.moving) { this.stepT -= dt; if (this.stepT <= 0) { this.stepT = 0.3; sfx.play("step"); } } else this.stepT = 0;
  }

  // ---------------------------------------------------------------- mùa & sự kiện (Phase 20)

  /** Đổi vẻ ngoài của phố theo mùa và sự kiện hôm nay. */
  applySeason(): void {
    const s = this.seasons.season;
    const xmas = xmasOn();   // ngày thật 20/12 → 01/01: đèn dây + tuyết (sự kiện của mùa trong game được ưu tiên về trang trí)
    this.world.setSeason({ tint: s.tint[0], alpha: s.tint[1], petals: xmas ? 0xffffff : tetOn() ? 0xf7a8bd : seasonsOn() ? s.petals : null, deco: this.festNow() });
    if (xmas && !this.tutorial.active && claimXmas(this.state)) {
      sfx.play("quest");
      this.ui.toast(`Giáng sinh vui vẻ! Nhận ${XMAS_GIFT.text}`, 3400);
      this.saveNow();
    }
    if (!this.tutorial.active && claimTet(this.state)) {
      sfx.play("quest");
      this.ui.toast(`Chúc mừng năm mới! Nhận ${TET_GIFT.text}`, 3400);
      this.saveNow();
    }
  }

  /** Phố và quán đang trang trí gì: sự kiện trong game trước, rồi Giáng sinh, Tết theo ngày thật. */
  festNow(): "flags" | "lanterns" | "tet" | "xmas" | null { return this.seasons.event?.deco ?? (xmasOn() ? "xmas" : tetOn() ? "tet" : null); }

  /** Nhận quà của sự kiện đang diễn ra (mỗi năm một lần). */
  claimEventGift(): void {
    const e = this.seasons.claimGift((id) => this.decor.grant(id));
    if (!e) return;
    sfx.play("quest");
    this.ui.toast(`${e.name}: nhận ${e.gift.text}!` + (e.gift.decor ? " Vào Trang trí để đặt ra phố." : ""), 3000);
    this.saveNow();
    this.seasonPanel.render();
    void this.progress();
  }

  // ---------------------------------------------------------------- bản đồ & các khu (Phase 19)

  /** Mã điểm "ghé thăm" chưa làm của nhiệm vụ đang theo dõi (null nếu không có). */
  questVisitId(): string | null {
    const d = this.quests.active[0];
    if (!d) return null;
    const done = this.quests.flags(d.id);
    return d.steps.find((st) => st.kind === "visit" && !done.includes("visit:" + st.id))?.id ?? null;
  }

  /** Nhiệm vụ đang theo dõi nằm ở khu nào (việc "ghé thăm" chưa làm → khu có điểm đó; còn lại là ở quầy). */
  questGuide(): { title: string; zone: ZoneId } | null {
    const d = this.quests.active[0];
    if (!d) return null;
    const done = this.quests.flags(d.id);
    const step = d.steps.find((st) => st.kind === "visit" && !done.includes("visit:" + st.id));
    const x = step ? this.world.hotspotX(step.id) : null;
    return { title: d.title, zone: x === null ? "hoasua" : zoneAt(x).id };
  }

  /** Nới phố theo các khu đã mở; announce = báo khu vừa mở. */
  applyZones(announce = false): void {
    this.world.setLimit(this.streetOnly ? 3240 : this.areas.limitX);
    this.world.setStall(this.streetOnly ? 0 : this.areas.stallDX);
    const fresh = this.areas.takeFresh();
    if (announce && fresh.length) this.ui.toast(`Bản đồ: mở khu ${fresh.map((z) => z.name).join(", ")}!`, 3200);
  }

  /** Đi tới một khu bằng bản đồ (màn hình mờ đi rồi hiện ở nơi mới). */
  async travel(id: ZoneId): Promise<void> {
    if (this.screen !== "game" || !this.areas.unlocked(id)) return;
    const z = zone(id);
    sfx.play("open");
    // 0.101.64: Phố Hiên Nhà không có điểm đến riêng (spot null) nên trước đây "đi tới" = về sau quầy; dời quầy sang công viên rồi bấm về phố thì quầy ở đó nên không nhúc nhích. Nay đứng trước chỗ đặt quầy gốc.
    const dx = this.areas.stallDX, home = this.world.player.home;
    const spot = z.spot ?? (dx ? { x: home.x - dx + 60, y: home.y + 170 } : undefined);
    await this.fader.run(() => { this.world.placePlayer(spot); });
    this.ui.toast(z.name, 1600);
    this.saveNow();
  }

  /** Dời quầy sang khu khác: mất MOVE_MINUTES phút, khách đang chờ phải phục vụ xong đã. */
  async moveStall(id: ZoneId): Promise<void> {
    if (this.screen !== "game" || this.fader.busy) return;
    const z = zone(id), s = this.state.value;
    if (!z.stall || !this.areas.unlocked(id) || this.areas.stall.id === id) return;
    if (this.cart2.zone?.id === id) { sfx.play("error"); this.ui.toast("Xe thứ hai đang bán ở đây. Dời xe hai sang khu khác trước nhé."); return; }
    if (this.world.customers.queue.length) { sfx.play("error"); this.ui.toast("Còn khách đang chờ — phục vụ xong rồi hãy dời quầy."); return; }
    if (s.minuteOfDay + MOVE_MINUTES >= DAY_END - 1) { sfx.play("error"); this.ui.toast("Trễ rồi, để mai hãy dời quầy."); return; }
    sfx.play("open");
    await this.fader.run(async () => {
      this.endEdit();
      this.world.customers.clear();
      this.areas.moveStall(id);
      this.world.setStall(this.areas.stallDX);
      this.showDecor();
      this.time.set(s.day, s.minuteOfDay + MOVE_MINUTES);
      this.world.placePlayer();
      await this.world.loadChunks();
    });
    this.ui.toast(`Đã dời quầy tới ${z.name} (mất ${MOVE_MINUTES} phút). ${z.stall.note}.`, 3600);
    this.saveNow();
  }

  /** Sạp sỉ ở chợ: giá rẻ hơn, chỉ bán buổi sáng. */
  showMarket(): void {
    if (this.screen !== "game") return;
    if (!this.areas.marketOpen()) { sfx.play("error"); this.ui.toast("Sạp sỉ chỉ bán buổi sáng (06:00–11:00)."); return; }
    this.shopPanel.show(true);
  }

  /** Mua trái cây ở xe của Dì Chín (chỉ khi dì đang bán). */
  showFruit(): void {
    if (this.screen !== "game") return;
    if (!this.world.fruitCart.visible || this.world.fruitCart.pushed) { sfx.play("error"); this.ui.toast("Dì Chín chưa ra bán (6:00–18:30)."); return; }
    this.shopPanel.show("fruit");
  }

  /** Dán tờ rơi ở bảng thông báo công viên. */
  /** Phase 37: bảng Thương hiệu quán. */
  openBrand(): void { if (this.screen === "game") { sfx.play("open"); this.brandPanel.show(); } }
  buyBrandSign(): void {
    const lv = currentLevel(this.state.value), why = this.brand.signBlocked(lv), n = this.brand.nextSign();
    if (why || !n || !this.brand.buySign(lv)) { sfx.play("error"); this.ui.toast(why ?? "Chưa mua được."); return; }
    sfx.play("buy");
    this.ui.toast(`Xong rồi: ${n.name}. Người đi ngang nhớ tên quán hơn`, 2800);
    this.world.setBrandSign(this.brand.data.sign);
    this.saveNow();
    this.brandPanel.show();
  }
  buyBrandCups(): void {
    const why = this.brand.cupsBlocked();
    if (why || !this.brand.buyCups()) { sfx.play("error"); this.ui.toast(why ?? "Chưa đặt được."); return; }
    sfx.play("buy");
    this.ui.toast(`Đã nhận ${this.brand.data.cups} ly in tên quán`, 2400);
    this.saveNow();
    this.brandPanel.show();
  }

  postFlyer(): void {
    if (this.areas.flyer()) { this.brand.onFlyer(); sfx.play("quest"); this.ui.toast("Đã dán tờ rơi: hôm nay khách +15%", 2800); this.saveNow(); }
    else this.ui.toast("Hôm nay bạn đã dán tờ rơi rồi. Mai quay lại nhé.");
  }

  /** Ngắm hoàng hôn ở bờ sông. */
  async watchSunset(): Promise<void> {
    const got = this.areas.sunset();
    if (got) { sfx.play("perfect"); this.ui.toast(`Hoàng hôn trên sông đẹp quá… lòng nhẹ hẳn. +${SUNSET_REP} uy tín`, 3000); this.saveNow(); await this.progress(); }
    else this.ui.toast(this.areas.sunsetToday ? "Hôm nay bạn đã ngắm hoàng hôn rồi." : "Gió sông mát rượi. Hoàng hôn đẹp nhất lúc 17:00–18:30.");
  }

  /** Đi bộ tới UBND / ngân hàng rồi bước vào trong. */
  goRoom(room: RoomId): void {
    if (this.screen !== "game") return;
    this.officesPanel.close();
    this.world.walkToHotspot(room, () => { if (this.screen === "game") void this.enterRoom(room); });
  }
  /** Phase 103: bước vào trong. Hết giờ làm việc thì cửa đóng, báo giờ mở. */
  async enterRoom(room: RoomId): Promise<void> {
    if (this.screen !== "game" || this.summarizing || this.talking || this.fader.busy || this.insidePanel.isOpen) return;
    const own = ROOMS[room].open, m = this.state.value.minuteOfDay;   // cơ quan theo giờ hành chính; nhà trọ, nhà văn hoá, nha khoa có giờ riêng
    if (own ? !own.shifts.some(([a, b]) => m >= a && m < b) : !this.papers.isOpen(room as OfficeId)) { sfx.play("error"); this.ui.toast(`${ROOMS[room].name} đang đóng cửa. Giờ làm việc: ${own?.text ?? office(room as OfficeId).hours}`, 3600); return; }
    await InsidePanel.load(room);
    if (this.screen !== "game" || this.fader.busy) return;
    sfx.play("open");
    await this.fader.run(() => { this.controls.reset(); this.world.covered = true; this.insidePanel.open(room); }, 220);
  }
  leaveRoom(): void {
    if (!this.insidePanel.isOpen || this.fader.busy) return;
    sfx.play("close");
    void this.fader.run(() => this.closeRoom(), 220);
  }
  private closeRoom(): void {
    if (!this.insidePanel?.isOpen) return;
    this.insidePanel.close(); this.world.covered = false;
  }
  /** Lời báo sau khi làm việc: ở trong phòng thì người trực nói, ngoài bảng Cơ quan phường thì hiện dòng báo. */
  private officeNote = "";
  private officeSay(text: string, voice: string): void { if (this.insidePanel.isOpen) this.officeNote = voice; else this.ui.toast(text, 2600); }
  private officeBack(): void { if (!this.insidePanel.isOpen) this.officesPanel.show(); }
  private officeAct(kind: OfficeAct, arg: string | number): string | null {
    this.officeNote = "";
    const ok = kind === "paper" ? this.applyPaper(arg as PaperId) : kind === "tax" ? this.payTax() : kind === "deposit" ? this.bankDeposit(arg as number) : kind === "withdraw" ? this.bankWithdraw()
      : kind === "rent" ? this.payRentDesk() : kind === "nap" ? this.napRoom() : kind === "meal" ? this.mealRoom() : kind === "donate" ? this.donateSchool() : this.dentist(kind);
    return ok ? this.officeNote || "Xong rồi nhé!" : null;
  }

  /** Phase 104: từ trong phòng mở bảng khác, đóng lại thì vẫn ở quầy. */
  private async openFromRoom(id: string): Promise<string | void> {
    if (id === "quiz") return (await this.takeQuiz()) ?? undefined;
    if (id === "law") this.lawPanel.show();
    else if (id === "room") this.roomPanel.show();
    else if (id === "plans") this.plansPanel.show();
    else if (id === "fair") this.fairPanel.show();
    else if (id === "board") this.ui.invoke("quests");
  }
  /** Phase 105: trả tiền trọ còn thiếu tận tay Bà Tám. */
  private payRentDesk(): boolean {
    const paid = this.debt.repayRent(Infinity);
    if (!paid) { sfx.play("error"); return false; }
    sfx.play("buy");
    this.officeNote = this.debt.arrears ? `Bà nhận ${formatMoney(paid)}. Còn thiếu ${formatMoney(this.debt.arrears)}, thong thả trả sau nghe con.` : "Đủ rồi, cảm ơn con. Buôn bán đắt hàng nha!";
    this.saveNow();
    return true;
  }
  /** Phase 105: khám răng, lấy cao răng. */
  private dentist(kind: "dental" | "clean"): boolean {
    if (!this.health.dentist(kind)) { sfx.play("error"); return false; }
    sfx.play("buy");
    this.healthTier = this.health.tier;
    this.officeNote = kind === "dental" ? `Răng bạn tốt lắm. Hẹn ${HEALTH.dental.days} ngày nữa khám lại nhé.` : "Sạch rồi nhé! Nhớ đánh răng ngày hai lần.";
    this.saveNow();
    return true;
  }

  applyPaper(id: PaperId): boolean {
    const why = this.papers.blocked(id);
    if (why || !this.papers.apply(id)) { sfx.play("error"); this.ui.toast(why ?? "Chưa làm được."); return false; }
    const p = paper(id);
    sfx.play("buy");
    this.officeSay(p.wait ? `Đã nộp hồ sơ ${p.name} — ${p.wait} ngày nữa có kết quả` : `${p.name}: ${this.papers.statusText(id)}`,
      p.wait ? `Hồ sơ đủ rồi. ${p.wait} ngày nữa bạn có kết quả nhé.` : p.valid ? `Xong rồi nhé! ${this.papers.statusText(id)}.` : "Xong rồi, dùng được ngay nhé!");
    this.saveNow();
    this.officeBack();
    return true;
  }

  /** Trả về lời người trực khi làm bài ngay trong trạm y tế. */
  async takeQuiz(): Promise<string | void> {
    const why = this.papers.blocked("food");
    if (why) { sfx.play("error"); this.ui.toast(why); return; }
    this.officesPanel.close();
    const right = await this.quizPanel.show();
    if (this.abortTalk || this.screen !== "game") return;
    if (right !== null) {
      const ok = right >= QUIZ_PASS;
      sfx.play(ok ? "quest" : "error");
      this.saveNow();
      if (this.insidePanel.isOpen) return ok ? `Đúng ${right}/3, đạt rồi! Bạn đã ký cam kết an toàn thực phẩm.` : `Đúng ${right}/3, chưa đạt. Bạn xem lại rồi làm lại nhé.`;
      this.ui.toast(ok ? `Đúng ${right}/3 — đạt! Đã ký cam kết an toàn thực phẩm.` : `Đúng ${right}/3 — chưa đạt, làm lại nhé.`, 2600);
    }
    this.officeBack();
  }

  /** Phase 36: gửi tiết kiệm. */
  bankDeposit(n: number): boolean {
    const why = this.papers.bankBlocked("in", n);
    if (why || !this.papers.deposit(n)) { sfx.play("error"); this.ui.toast(why ?? "Chưa gửi được."); return false; }
    sfx.play("buy");
    this.officeSay(`Đã gửi tiết kiệm ${formatMoney(n)} · đang gửi ${formatMoney(this.papers.savings)}`, `Đã nhận tiền. Bạn đang gửi ${formatMoney(this.papers.savings)}.`);
    this.saveNow();
    this.officeBack();
    return true;
  }
  /** Phase 36: rút hết tiền gửi. */
  bankWithdraw(): boolean {
    const n = this.papers.savings, why = this.papers.bankBlocked("out", n);
    if (why || !this.papers.withdraw(n)) { sfx.play("error"); this.ui.toast(why ?? "Chưa rút được."); return false; }
    sfx.play("coin");
    this.officeSay(`Đã rút ${formatMoney(n)} tiền gửi`, `Gửi bạn đủ ${formatMoney(n)}. Bạn đếm lại giúp nhé.`);
    this.saveNow();
    this.officeBack();
    return true;
  }
  /** Phase 36: ủng hộ quỹ khuyến học. */
  donateSchool(): boolean {
    const why = this.papers.donateBlocked();
    if (why || !this.papers.donate()) { sfx.play("error"); this.ui.toast(why ?? "Chưa ủng hộ được."); return false; }
    sfx.play("quest");
    this.officeSay("Cảm ơn quán đã ủng hộ quỹ khuyến học! Uy tín +2", "Cảm ơn quán! Mấy đứa nhỏ có thêm sách vở. Uy tín +2.");
    this.saveNow();
    this.officeBack();
    return true;
  }

  payTax(): boolean {
    const why = this.papers.taxBlocked();
    const paid = why ? 0 : this.papers.payTax();
    if (!paid) { sfx.play("error"); this.ui.toast(why ?? "Chưa nộp được."); return false; }
    sfx.play("buy");
    this.officeSay(`Đã nộp thuế ${formatMoney(paid)}`, `Đã thu đủ ${formatMoney(paid)}. Cảm ơn bạn đã nộp thuế!`);
    this.saveNow();
    this.officeBack();
    return true;
  }

  // ---------------------------------------------------------------- kiểm tra & xử phạt (Phase 18)

  /** Chờ tới khi không còn bảng / hội thoại nào đang mở (tối đa `seconds` giây thật). */
  private async whenFree(seconds = 40, inside = false): Promise<boolean> {
    // inside: chuyện xảy ra ngay trong quán, màn đứng quầy không tính là đang bận
    const busy = inside ? ".overlay.open:not(.counter), .dialogue.open" : ".overlay.open, .dialogue.open";
    for (let i = 0; i < seconds * 4; i++) {
      if (this.screen !== "game") return false;
      if (!this.talking && !this.fader.busy && !this.world.editMode && !document.querySelector(busy)) return true;
      await new Promise((r) => window.setTimeout(r, 250));
    }
    return false;
  }

  /**
   * Một lượt kiểm tra: người kiểm tra nói kết quả (hội thoại), rồi ghi nhắc nhở / phạt / cộng uy tín.
   * Đang bận (mở bảng, nói chuyện) thì họ chờ; chờ quá lâu thì hẹn lượt sau.
   */
  async inspect(kind: InspectKind): Promise<Outcome | null> {
    if (this.inspecting || this.screen !== "game" || !(await this.whenFree())) return null;
    this.inspecting = true;
    this.talking = true;
    this.abortTalk = false;
    try {
      this.controls.reset();
      const out = this.inspections.run(kind);
      const who = OFFICER[kind];
      const reply = out.result === "ok" || out.result === "clean" ? "Dạ, cảm ơn anh chị." : "Dạ, tôi sẽ đi làm ngay.";
      const nodes: Script["nodes"] = {};
      out.lines.forEach((text, i) => { nodes["n" + i] = i < out.lines.length - 1 ? { who: "npc", text, goto: "n" + (i + 1) } : { who: "npc", text, choices: [{ text: reply }] }; });
      sfx.play(out.result === "fine" ? "error" : out.result === "warn" ? "lost" : "quest");
      await this.dialogue.run(who, { start: "n0", nodes });
      if (this.screen !== "game") return out;
      // Phase 32: người chơi cũng nằm trong cùng một cuốn sổ với mọi người trên phố
      if (kind === "sidewalk" && (out.result === "fine" || out.result === "warn")) this.law.note("player", "sidewalk", out.result, out.result === "fine" ? out.fine : 0);
      this.ui.toast(out.result === "fine" ? `Bị phạt ${formatMoney(out.fine)} · uy tín ${out.reputation}` : out.result === "warn" ? "Bị nhắc nhở — xem Túi đồ › Giấy tờ để biết cần làm gì" : out.reputation ? `Kiểm tra đạt · +${out.reputation} uy tín` : "Kiểm tra đạt", 3000);
      this.saveNow();
      return out;
    } finally {
      this.talking = false;
      this.inspecting = false;
      if (this.screen === "game") void this.progress();
    }
  }

  /** Mở thành tựu vừa đủ điều kiện: trao thưởng, báo, lưu. */
  checkAchievements(): string[] {
    if (this.screen !== "game") return [];
    const fresh = this.achievements.check();
    if (fresh.length) {
      sfx.play("quest");
      const a = fresh[0];
      this.ui.toast(`🏆 Thành tựu: ${a.title}` + (fresh.length > 1 ? ` (+${fresh.length - 1} thành tựu khác)` : "") + ` · +${formatMoney(fresh.reduce((n, x) => n + x.reward, 0))}`, 3000);
      this.saveNow();
    }
    return fresh.map((a) => a.id);
  }

  /** Phase 112: đạt mục tiêu hôm nay thì nhận thưởng liền. */
  checkGoal(): void {
    const g = this.goals.check();
    if (!g) return;
    sfx.play("coin");
    this.ui.toast(`✓ Đạt mục tiêu hôm nay: +${formatMoney(g.money)}, +${g.reputation} uy tín`, 3200);
    this.saveNow();
  }

  /** Phase 63: điểm danh hôm nay. */
  claimCheckIn(): void {
    const r = this.checkin.claim();
    if (!r) return;
    sfx.play("coin");
    this.fx.confetti();
    this.ui.toast(`Điểm danh ngày ${r.day}: ${r.reward.text}!` + (r.run > 1 ? ` Chuỗi ${r.run} ngày.` : "") + (r.reward.big ? " Hết một vòng 7 ngày, mai quà lại bắt đầu." : ""), 3200);
    this.saveNow();
    if (this.hasProgress) { this.questLog.close(); void this.progress(); }
  }

  /** Phase 63: nhận thưởng nhiệm vụ sự kiện / mùa. */
  claimEventQuest(id: string): void {
    const q = this.eventq.claim(id);
    if (!q) return;
    sfx.play("coin");
    this.ui.toast(`+${formatMoney(q.money)} · +${q.reputation} uy tín`);
    this.saveNow();
    if (this.hasProgress) { this.questLog.close(); void this.progress(); }
  }

  /** Nhận thưởng một nhiệm vụ hằng ngày. */
  claimDaily(id: string): void {
    const q = this.daily.claim(id);
    if (!q) return;
    this.achievements.bump({ dailies: 1 });
    sfx.play("coin");
    this.ui.toast(`+${formatMoney(q.money)} · +${q.reputation} uy tín`);
    this.saveNow();
    if (this.hasProgress) { this.questLog.close(); void this.progress(); }
  }

  /** Phase 45: chọn món cho khách quen nói "như mọi khi". */
  guessUsual(uid: number, recipe: string, by?: string): void {
    const cs = this.world.customers;
    const cu = cs.queue.find((c) => c.uid === uid);
    if (!cu || !cu.reg || !cu.usual || cu.guessed) return;
    const d = regular(cu.reg)!;
    const ok = this.regulars.guess(cu.reg, recipe);
    cu.guessed = true;
    cu.right = ok;
    cs.refresh(uid);
    if (ok && by) { sfx.play("quest"); cu.c.react(1.2); this.ui.toast(`${staffDef(by)!.name} nhớ ngay món quen của ${d.name}: "Nhớ hay ghê!"`, 2600); }
    else if (ok) { sfx.play("quest"); cu.c.react(1.2); this.ui.toast(`Đúng rồi! ${d.name} cười tít mắt: "Nhớ hay ghê!"`, 2600); }
    else { sfx.play("error"); this.ui.toast(`${d.name}: "Không phải đâu, mình hay uống ${this.biz.recipe(d.fav).name.toLowerCase()} mà!"`, 3200); }
    voice.say(cu.look, ok ? "Nhớ hay ghê!" : "Không phải đâu!");
    this.saveNow();
    this.ordersPanel.render();
  }

  /** Phase 45: đã phục vụ khách quen — thành khách quen, lên mốc thân, dẫn bạn tới. */
  private regularServed(id: string, mood: "happy" | "ok" | "meh", q: number, right: boolean): void {
    const d = regular(id)!;
    const res = this.regulars.served(id, mood, q, right);
    if (res.becameKnown) { sfx.play("quest"); this.ui.toast(`${d.name} giờ là khách quen! Món ruột đã ghi vào sổ tay.`, 4200); }
    if (res.tierUp === "close") this.ui.toast(`${d.name} giờ thân với quán: boa nhiều hơn, rủ thêm người quen ghé.`, 3600);
    if (res.tierUp === "dear") this.ui.toast(`${d.name} giờ là khách ruột của quán!`, 3600);
    if (res.brings) {
      const f = res.brings;
      this.ui.toast(`${d.name} dẫn ${f.name} tới quán: "Quán này pha ngon lắm, thử đi!"`, 4200);
      if (this.biz.openRecipes.some((o) => o.id === f.fav) && this.world.customers.spawnRegular({ id: f.id, look: f.look, type: f.type, recipe: f.fav, usual: false })) this.regulars.arrived(f.id, this.state.value.day);
    }
    this.saveNow();
  }

  serveReady(uid: number): void {
    const front = this.world.customers.waitingBy(uid);
    if (!front || (front.usual && !front.guessed)) return;
    const q = this.biz.takeReady(front.recipe);
    if (q === null) return;
    void this.finishSale(uid, this.biz.recipe(front.recipe), q).then(() => this.ordersPanel.render());
  }

  async brewFor(uid: number): Promise<void> {
    const front = this.world.customers.waitingBy(uid);
    if (!front || (front.usual && !front.guessed)) return;
    const r = this.biz.recipe(front.recipe);
    if (this.biz.canMake(r) < 1) return;
    this.ordersPanel.close();
    const me = this.world.player.c;
    me.play("brew");
    this.world.vfx.brewing = true;
    this.brewingFor = r.id;
    const reg = front.reg ? regular(front.reg) : undefined;
    const q = await this.brewPanel.show(r, { look: front.look, name: reg?.name ?? TYPES[front.type].name, ...(front.usual ? { say: "Như mọi khi nha!" } : {}) });
    this.brewingFor = null;
    this.world.vfx.brewing = false;
    me.play("idle");
    if (this.abortTalk || this.screen !== "game") return;
    const q2 = q === null ? null : this.biz.use(r, q);   // Phase 53: nguyên liệu chợ đầu mối thì ly lên hạng
    if (q2 !== null) {
      this.practiced(r, q!);
      this.healthBrewed();
      me.play("serve");
      await this.finishSale(uid, r, q2);
    }
    if (this.screen === "game" && !document.querySelector(".overlay.open") && this.world.customers.queue.length) this.ordersPanel.show();
  }

  /** 0.113.0: ghi một ly tự tay pha; vừa đủ thì báo quen tay. */
  private practiced(r: Recipe, q: number): void {
    if (!this.biz.practice(r.id, q)) return;
    sfx.play("quest");
    window.setTimeout(() => this.ui.toast(`Quen tay món ${r.name}: từ giờ có nút Pha nhanh.`, 3600), 1200);
    this.saveNow();
  }
  private quicking = false;
  /** 0.113.0: pha nhanh một chạm món đã quen tay (ly Ngon). uid = pha cho khách đang chờ ở xe, seat = khách đứng uống; không ghi = đặt lên khay. */
  async quickBrew(r: Recipe, to: { uid?: number; seat?: number } = {}): Promise<void> {
    if (this.quicking || !this.biz.mastered(r.id) || this.biz.canMake(r) < 1) return;
    if (to.uid === undefined && to.seat === undefined && this.biz.readyFull) return;
    this.quicking = true;
    const me = this.world.player.c;
    try {
      if (this.world.player.atHome) me.play("brew");
      sfx.play(r.kind === "food" ? "tap" : "pour");
      await new Promise((done) => window.setTimeout(done, 700));
      if (this.abortTalk || this.screen !== "game") return;
      if (to.uid === undefined && to.seat === undefined) {
        if (!this.biz.finishBrew(r, QUICK_QUALITY)) return;
        this.healthBrewed();
        sfx.play("done");
        this.tutorialEvent("brewed");
        this.saveNow();
        return;
      }
      const cu = to.seat === undefined ? null : this.world.customers.seated.find((c) => c.uid === to.seat);
      if (to.seat !== undefined && cu?.more !== r.id) return;
      const q = this.biz.use(r, QUICK_QUALITY);
      if (q === null) return;
      this.healthBrewed();
      if (cu) this.tableSale(cu, q, false);
      else { me.play("serve"); await this.finishSale(to.uid!, r, q); }
    } finally {
      this.quicking = false;
      if (this.world.player.atHome) me.play("idle");
      if (this.screen === "game" && this.ordersPanel.isOpen) this.ordersPanel.render();
      if (this.screen === "game" && this.stallPanel.isOpen) this.stallPanel.show();
    }
  }

  /** Pha một ly (minigame). Xong thì trừ nguyên liệu, đặt ly lên khay rồi quay lại thực đơn. */
  // ---------------------------------------------------------------- bán trong quán (Phase 98)

  /** Mặt khách ghé quán theo loại (tranh nhìn thẳng ở public/art/counter; "" = chân dung sẵn có). */
  private static FACES: Record<CustomerType, string[]> = { office: ["k2", "k16", "k7"], student: ["k12", "k13", "k9"], shipper: ["kh_ship2", "k10"], casual: ["k8", "k14", "k15", "kh_dl1"] };
  /** Hàng xóm thỉnh thoảng ghé (mỗi người một lần mỗi ngày). */
  private static NEIGHBORS: [string, CustomerType, string][] = [["mai", "casual", "mai"], ["hoang", "office", "hoang"], ["lan", "student", "lan"], ["minh", "shipper", "minh"], ["nam", "student", "nam"], ["ongbay", "casual", "ongbay"], ["chutu", "casual", "chutu"], ["coba", "casual", "coba"], ["cosau", "casual", "cosau"], ["anhphong", "casual", "anhphong"]];
  private dropped = { day: 0, ids: new Set<string>() };
  /** Khách đặc biệt vừa bỏ về trong quán: tới lúc nào (phút tính từ ngày 0) mới ghé lại. */
  private specialAway: Partial<Record<SpecialId, number>> = {};

  private setupCounter(): void {
    const C = this.counter, cs = this.world.customers;
    C.recipe = (id) => this.biz.recipe(id);
    C.rate = () => { const k = this.time.kind; return this.guestRate(k === "lightRain" || k === "heavyRain" ? "cloudy" : k); };   // trong nhà mưa không mất khách
    C.patienceMul = () => cs.patienceMul();
    C.drainMul = () => this.staff.calmMul(this.state.value.minuteOfDay);
    C.ease = () => this.upgrades.brewEase * this.health.speed;
    C.next = () => this.nextVisit();
    C.onLost = (g) => { this.guestLost(g.reg); if (isSpecialId(g.special)) this.specialAway[g.special] = this.nowMin + 60; if (g.party) this.partyFail("Một bạn trong nhóm tiệc sinh nhật bỏ về vì chờ lâu… tiệc không trọn vẹn."); this.maybeLeaveCafe(); };
    C.onArrive = () => sfx.play("arrive");
    C.onCrewServe = (slot, id) => { this.staffWorked(id, 1.5); void this.serveCounter(slot); };
    C.hasReady = (id) => this.biz.ready.some((c) => c.recipe === id);
    C.hireWaiter = () => this.waiterCome();
    C.onWaiterServe = (slot, how) => { if (how === "done") void this.serveCounter(slot); else this.serveReadyInside(slot); };
    C.onReady = () => { sfx.play("done"); this.settings.haptic(10); };
    this.counterPanel = new CounterPanel(this.hosts.app, C, {
      recipe: (id) => this.biz.recipe(id),
      menu: () => this.biz.openRecipes.filter((r) => this.slotOk(r)),
      cake: () => this.cafe.pastry,
      top: () => { const s = this.state.value; return { day: s.day, minute: s.minuteOfDay, money: formatMoney(s.money), rep: s.reputation }; },
      look: () => ({ ...(this.brewPanel.scene() ?? { time: "day" as const, rain: false }), fest: this.counter.partyLeft ? "party" as const : this.festNow(), music: this.musicNow }),
      events: () => {
        const s = this.state.value, K = this.cafe, offer = K.partyOffer(s.day, s.minuteOfDay), p = K.party, out: CounterEvent[] = [];
        const at = (m: number) => `${Math.floor(m / 60)}:00`;
        if (offer) out.push({ id: "offer", icon: itemSrc("food_banhngot"), title: `Tiệc ${PARTY.size} người`, sub: `Lúc ${at(offer.minute)}`, act: "Nhận tiệc" });
        else if (p && p.day === s.day && p.accepted && !p.done) out.push({ id: "party", icon: itemSrc("food_banhngot"), title: "Tiệc sinh nhật", sub: p.started ? `Đã phục vụ ${p.served ?? 0}/${PARTY.size}` : `Lúc ${at(p.minute)}` });
        if (this.musicNow) out.push({ id: "music", icon: import.meta.env.BASE_URL + "art/sync/stage.png", title: "Đêm nhạc", sub: `Tới ${at(MUSIC.to)}` });
        return out;
      },
      eventAct: (id) => { if (id === "offer") this.cafeAct("party"); },
      crew: (id) => { const d = id === WAITER_ID ? WAITER : staffDef(id)!; return { name: d.name, face: import.meta.env.BASE_URL + "art/chars/" + portraitFile(d.look) }; },
      money: (n) => formatMoney(n),
      serve: (slot) => void this.serveCounter(slot),
      ready: (id) => this.biz.ready.some((c) => c.recipe === id),
      serveReady: (slot) => this.serveReadyInside(slot),
      leave: (force) => this.leaveCafe(force),
      settings: () => this.settingsPanel.show(() => void this.backToMenu(), () => this.saveManually()),
      idle: () => {
        if (C.closing) return { text: "Đang đóng quầy…", shop: false };
        const h = this.state.value.minuteOfDay / 60;
        if (h < 6 || h >= 22) return { text: "Khuya rồi, chưa có khách.", shop: false };
        return this.counterMenu().length ? { text: "Quầy đã sẵn sàng. Khách sắp vào.", shop: false } : { text: "Hết nguyên liệu, chưa bán được món nào.", shop: true };
      },
      shop: () => this.showShop(),
      discard: () => {
        if (!C.discard()) return;
        sfx.play("lost");
        if (this.biz.stock("cup") > 0) this.state.update((s) => { s.stock!.cup -= 1; });   // đổ ly thì mất cái ly
        this.ui.toast("Đã đổ ly, làm lại từ đầu.", 1400);
      },
      miss: (why, _slot, st) => {
        sfx.play("error");
        const text = why === "empty" ? "Chưa có khách nào gọi món." : why === "cup" ? "Lấy ly trước đã." : why === "early" ? "Bỏ đủ đồ rồi mới lắc." : why === "busy" ? "Máy pha đang bận cả hai ly." : st === "cake" ? "Khách này không gọi bánh." : "Món này không cần thứ đó.";
        this.ui.toast(text, 1300);
      },
    });
    this.world.onTick((dt) => {
      const P = this.counterPanel;
      if (!P.isOpen) return;
      const held = this.screen !== "game" || this.fader.busy || this.summarizing || document.querySelectorAll(".overlay.open").length > 1 || !!document.querySelector(".dialogue.open");
      const step = held ? 0 : Math.min(dt, 0.1);
      if (step) {
        this.time.update(step);
        C.setCrew(this.staff.onDuty(this.state.value.minuteOfDay).map((d) => ({ id: d.id, brew: this.staff.brewTime(d.id, this.upgrades.brewEase), serve: this.staff.deliverEvery(d.id) })));
        C.setWaiter(this.waiterHere);
        C.update(step);
        if (!this.tutorial.active) this.partyTick();
      }
      P.tick(step);
    });
  }

  private get nowMin(): number { const s = this.state.value; return s.day * 1440 + s.minuteOfDay; }
  private serveReadyInside(slot: number): void {
    const g = this.counter.guests[slot], q = g && g.state !== "leave" ? this.biz.takeReady(g.recipe) : null;
    if (g && q !== null) void this.counterSale(slot, this.biz.recipe(g.recipe), q);
  }
  /** 0.105.0: khách đặc biệt tới giờ quen, đủ việc nhờ thì vào quán gọi món ruột rồi kể chuyện (mỗi lúc một người). */
  private specialVisit(ok: Set<string>): Visit | null {
    if (this.specialTelling || this.counter.guests.some((g) => g?.special)) return null;
    const id = this.specialDue().find((x) => ok.has(SPECIAL_BY_ID[x].recipe) && (this.specialAway[x] ?? 0) <= this.nowMin);
    if (!id) return null;
    const sp = SPECIAL_BY_ID[id];
    this.ui.toast(`${sp.name} ghé quán, có chuyện muốn kể.`, 2600);
    return { type: "casual", face: sp.look, name: sp.name, recipe: sp.recipe, special: id };
  }

  /** Các món đang bán được sau khi trừ phần nguyên liệu đã hứa cho khách đứng trước. */
  private counterMenu(): Recipe[] {
    const used: Record<string, number> = {};
    for (const id of this.counter.pending) for (const [k, n] of Object.entries(this.biz.recipe(id).needs)) used[k] = (used[k] ?? 0) + n;
    return this.biz.openRecipes.filter((r) => this.slotOk(r) && Object.entries(r.needs).every(([k, n]) => this.biz.stock(k) - (used[k] ?? 0) >= n));
  }
  /** Khách kế tiếp bước vào quán: khách quen, hàng xóm hoặc khách ghé. */
  private nextVisit(): Visit | null {
    const cs = this.world.customers, C = this.counter, day = this.state.value.day, menu = this.counterMenu(), ok = new Set(menu.map((r) => r.id));
    if (!menu.length) return null;
    const sp = this.specialVisit(ok);
    if (sp) return sp;
    if (cs.toRival()) return null;
    const order = (type: CustomerType) => {
      if (this.cafe.pastry && Math.random() < COUNTER.pastry) return PASTRY.id;
      for (let i = 0; i < 8; i++) { const id = this.pickRecipe(type, true); if (ok.has(id)) return id; }
      return menu[Math.floor(Math.random() * menu.length)].id;
    };
    const here = C.waiting, reg = this.regulars.pick(day, (id) => ok.has(id), [...here.flatMap((g) => (g.reg ? [g.reg] : [])), ...this.growth.moved], false, cs.types());
    if (reg) { this.regulars.arrived(reg.id, day); return { type: reg.type, face: reg.look, name: reg.name, recipe: reg.fav, reg: reg.id }; }
    if (this.dropped.day !== day) this.dropped = { day, ids: new Set() };
    if (Math.random() < 0.16) {
      const free = Boot.NEIGHBORS.filter(([id, t]) => !this.dropped.ids.has(id) && !(isSpecialId(id) && (this.vips.next(id) && this.specialDue().includes(id) || C.guests.some((g) => g?.special === id))) && !this.growth.moved.includes(id) && (t === "casual" || cs.types().includes(t)));
      const n = free[Math.floor(Math.random() * free.length)];
      if (n) { this.dropped.ids.add(n[0]); return { type: n[1], face: n[2], name: friend(n[0])?.name ?? (isSpecialId(n[0]) ? SPECIAL_BY_ID[n[0]].name : ""), recipe: order(n[1]) }; }
    }
    const types = cs.types(), type = types[Math.floor(Math.random() * types.length)];
    return { type, face: this.freeFace(type), name: "", recipe: order(type) };
  }
  private freeFace(type: CustomerType): string {
    const all = Boot.FACES[type].filter((f) => !this.musicNow || f !== SINGER_FACE), here = this.counter.guests.map((g) => g?.face), free = all.filter((f) => !here.includes(f));
    return (free.length ? free : all)[Math.floor(Math.random() * (free.length || all.length))];
  }

  /** Vào quán: xe ngoài phố tạm nghỉ, khách đang đứng ở xe theo vào trong. */
  async enterCafe(): Promise<void> {
    if (!this.dream.open || this.screen !== "game" || this.summarizing || this.talking || this.tutorial.active || this.counterPanel.isOpen || this.fader.busy) return;
    this.dreamPanel.close();
    const cs = this.world.customers;
    const pic = new Image(); pic.src = import.meta.env.BASE_URL + "art/counter/nen.webp";
    await Promise.race([pic.decode().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
    if (this.screen !== "game") return;
    await this.fader.run(() => {
      const carry = cs.queue.filter((c) => c.state === "waiting" || c.state === "arriving").slice(0, COUNTER.slots).map((c) => ({ type: c.type, recipe: c.recipe, reg: c.reg, max: c.max, patience: c.patience, who: c.who }));
      const due = this.specialDue();
      cs.clear();
      this.controls.reset();
      this.world.covered = true;
      this.counter.start();
      for (const c of carry) {
        const d = c.reg ? regular(c.reg) : undefined, nb = d ? undefined : Boot.NEIGHBORS.find(([id]) => id === c.who), n = nb ? friend(nb[0]) : undefined;   // người quen theo vào thì vẫn là người đó
        const sp = !!nb && isSpecialId(c.who) && due.includes(c.who);
        const v = this.counter.spawn({ type: c.type, recipe: c.recipe, name: d?.name ?? n?.name ?? (nb && isSpecialId(nb[0]) ? SPECIAL_BY_ID[nb[0]].name : ""), face: d ? d.look : nb ? nb[2] : this.freeFace(c.type), ...(c.reg ? { reg: c.reg } : {}), ...(sp ? { special: c.who } : {}) });
        if (v) v.patience = v.max * Math.max(0.5, c.patience / c.max);
      }
      this.counterPanel.open();
    });
    const tip = Modal.tip?.("Counter");
    if (tip) this.counterPanel.tip(tip);
  }
  /** Ra phố: còn khách thì phục vụ nốt; chạm lần nữa thì ra luôn (khách bỏ về). */
  leaveCafe(force = false): void {
    const C = this.counter, n = C.waiting.length + C.waitlist.length;
    if (!this.counterPanel.isOpen || this.fader.busy) return;
    if (n && !force) { C.closing = true; C.onChange(); sfx.play("tap"); this.ui.toast(`Còn ${n} khách. Phục vụ nốt rồi ra phố, chạm lần nữa để ra luôn.`, 2800); return; }
    for (const g of C.waiting) if (!g.party) this.guestLost(g.reg);   // nhóm tiệc thì ra xe ngồi tiếp
    void this.fader.run(() => { this.closeCounter(); });
  }
  private maybeLeaveCafe(): void { if (this.counter.closing && !this.counter.guests.some((g) => g?.stay) && !this.counter.waiting.length && !this.counter.waitlist.length) window.setTimeout(() => { if (this.counter.closing && !this.counter.waiting.length && !this.counter.guests.some((g) => g?.stay)) this.leaveCafe(true); }, 1100); }
  private closeCounter(): void {
    if (!this.counterPanel?.isOpen) return;
    this.counter.stop(); this.counterPanel.close(); this.world.covered = false;
    this.saveNow();
  }
  /** Đưa ly đã đủ bước cho khách. */
  async serveCounter(slot: number): Promise<void> {
    const C = this.counter, g = C.guests[slot];
    if (!g || g.state === "leave" || !C.done(slot)) return;
    const r = this.biz.recipe(g.recipe), cake = r.id === PASTRY.id;
    const by = C.trays[slot]?.by;   // 0.103.0: người phụ làm thì ly ngon theo tay nghề của họ
    const q = cake ? 2 : this.biz.use(r, by && by !== WAITER_ID ? this.staff.roll(by) : C.quality(slot));
    if (q === null) { sfx.play("error"); this.ui.toast("Thiếu nguyên liệu cho món này.", 2000); C.serve(slot, "meh"); this.guestLost(g.reg); this.maybeLeaveCafe(); return; }
    if (!cake) { this.healthBrewed(); if (!by || by === WAITER_ID) this.practiced(r, C.quality(slot)); }
    await this.counterSale(slot, r, q);
  }
  private async counterSale(slot: number, r: Recipe, q: number): Promise<void> {
    const C = this.counter, g = C.guests[slot];
    if (!g || g.state === "leave") return;
    const sale = this.makeSale(r, q, g.patience / g.max, g.reg), at = this.counterPanel.spot(slot);
    this.fx.coins(at.x, at.y, this.counterPanel.moneyEl, sale.tip ? 5 : 3);
    this.fx.float(at.x, at.y - 50, "+" + formatMoney(sale.price + sale.tip));
    C.serve(slot, sale.mood);
    if (g.party) this.partyServed();
    if (isSpecialId(g.special)) { const uid = g.uid; C.stay(uid, true); void this.specialStory(g.special).finally(() => { C.stay(uid, false); this.maybeLeaveCafe(); }); }
    this.brand.onSale(sale.mood);
    await this.bookSale(r, q, sale, g.reg ? { id: g.reg, right: true } : null);
    this.maybeLeaveCafe();
  }

  // ---------------------------------------------------------------- dịch vụ quán ngoài phố (0.101.100)

  /** Nối Dịch vụ quán với khách, bàn ghế và phố. */
  private setupCafe(): void {
    const cs = this.world.customers, C = this.cafe;
    C.seats = () => this.seatList().length;
    this.biz.kitchen = () => C.kitchen;
    cs.pickMore = (type) => (C.pastry && Math.random() < PASTRY.share ? PASTRY.id : this.pickRecipe(type, true));
    cs.moreChance = () => SEAT_RULES.more + (C.pastry ? PASTRY.more : 0);
    cs.onGiveUp = (cu) => { if (cu.party) this.partyFail("Một bạn trong nhóm tiệc sinh nhật bỏ về vì chờ lâu… tiệc không trọn vẹn."); };
    this.ordersPanel.party = { offer: () => C.partyOffer(this.state.value.day, this.state.value.minuteOfDay), accept: () => this.cafeAct("party") };
    this.cafePanel = new CafePanel(this.hosts.app, C, { buy: (id) => this.buyCafe(id), act: (a) => this.cafeAct(a), day: () => this.state.value.day, minute: () => this.state.value.minuteOfDay, money: () => this.state.value.money, back: () => this.upgradePanel.show(), specials: this.vips });
    this.world.onTick((dt) => {
      const game = this.screen === "game";
      this.world.setExtras(game && C.pastry, game && C.musicOn(this.state.value.day, this.state.value.minuteOfDay));
      this.world.waiter.show(game && this.waiterHere);
      if (!game || this.summarizing || this.tutorial.active) return;
      this.musicTick();
      if (this.world.isPaused()) return;
      this.partyTick();
      this.waiterTick(dt);
    });
  }

  /** Đang đứng bán trong quán. */
  get indoors(): boolean { return !!this.counterPanel?.isOpen; }
  /** Đang có đêm nhạc hát thật (đúng giờ, không mưa hoặc đang ở trong quán). */
  get musicNow(): boolean {
    const s = this.state.value, k = this.time.kind;
    return this.screen === "game" && this.cafe.musicOn(s.day, s.minuteOfDay) && (this.indoors || (k !== "lightRain" && k !== "heavyRain"));   // 0.104.0: trong quán thì mưa vẫn hát
  }
  private musicTick(): void {
    const s = this.state.value;
    if (this.musicNow) this.cafe.playedMusic();
    const back = this.cafe.refundMusic(s.day, s.minuteOfDay);
    if (back) { this.serviceCost(-back); this.ui.toast(`Mưa cả tối, đêm nhạc trả lại tiền: +${formatMoney(back)}`, 3600); this.saveNow(); }
  }

  /** Đầu ngày có thể có nhóm khách hỏi đặt tiệc; tới giờ thì cả nhóm ra ngồi bàn cạnh xe. */
  private partyTick(): void {
    const C = this.cafe, cs = this.world.customers, s = this.state.value, day = s.day, m = s.minuteOfDay;
    if (C.party?.day !== day) {
      const p = C.offerParty(day, m, Math.random);
      if (p) { sfx.play("quest"); this.ui.toast(`Có tiệc ${PARTY.size} người lúc ${Math.floor(p.minute / 60)}:00. Mở Bán hàng để nhận.`, 4200); }
      return;
    }
    const p = C.party!;
    if (!p.accepted || p.done || m < p.minute) return;
    const late = m >= p.minute + PARTY.wait;
    if (this.indoors) { this.partyInside(!!p.started, late); return; }
    if (p.started) {
      if (cs.party.length) return;
      // khách đã bị dọn (đi chơi, tải lại game) mà tiệc chưa xong: còn trong giờ hẹn thì nhóm tới lại
      if (late) this.partyFail("Nhóm tiệc sinh nhật không thấy ai phục vụ nên đi nơi khác rồi.");
      else C.patchParty((q) => { q.started = false; q.served = 0; });
      return;
    }
    if (late) { this.partyFail("Quanh xe không còn đủ chỗ đứng, nhóm tiệc sinh nhật đi nơi khác rồi."); return; }
    const guests = cs.spawnParty(PARTY.size);
    if (!guests) return;
    C.patchParty((q) => { q.started = true; q.served = 0; });
    sfx.play("quest");
    this.ui.toast("Nhóm tiệc sinh nhật đến rồi!", 3200);
  }
  /** 0.104.0: tới giờ tiệc mà chủ đang ở trong quán: cả nhóm vào quầy, chờ tới lượt nếu hết chỗ. */
  private partyInside(started: boolean, late: boolean): void {
    const C = this.counter;
    if (C.partyLeft) return;
    if (late) { this.partyFail("Nhóm tiệc sinh nhật không thấy ai phục vụ nên đi nơi khác rồi."); return; }
    if (C.closing) return;
    if (started) this.world.customers.endParty();
    const visit = (face: string) => (): Visit | null => {
      const menu = this.counterMenu();
      if (!menu.length) return null;
      const id = this.cafe.pastry && Math.random() < PASTRY.share ? PASTRY.id : menu[Math.floor(Math.random() * menu.length)].id;
      const max = TYPES.student.patience * this.world.customers.patienceMul() * COUNTER.patience * SEAT_RULES.party;
      return { type: "student", face, name: "", recipe: id, party: true, max };
    };
    C.waitlist = Boot.PARTY_FACES.slice(0, PARTY.size).map(visit);
    this.cafe.patchParty((q) => { q.started = true; q.served = 0; });
    sfx.play("quest");
    this.ui.toast("Nhóm tiệc sinh nhật đến rồi!", 3200);
  }
  private static PARTY_FACES = ["k9", "k12", "k13", "k7"];
  private partyFail(text: string): void {
    const p = this.cafe.party;
    if (!p || p.done) return;
    this.cafe.patchParty((q) => { q.done = "fail"; });
    this.world.customers.endParty();
    this.ui.toast(text, 3200);
    this.saveNow();
  }
  /** Một bạn trong nhóm tiệc vừa có món: đủ cả nhóm thì tiệc trọn vẹn. */
  private partyServed(): void {
    const C = this.cafe, p = C.party;
    if (!p?.started) return;
    if (p.done) { this.world.customers.endParty(); return; }
    C.patchParty((q) => { q.served = (q.served ?? 0) + 1; });
    if ((C.party!.served ?? 0) < PARTY.size) return;
    C.patchParty((q) => { q.done = "ok"; });
    this.state.update((s) => { s.money += PARTY.bonus; s.reputation += PARTY.reputation; });
    for (const g of this.world.customers.party) this.world.vfx.emit("heart", g.c.wx, g.c.wy - 300, 3);
    this.world.customers.endParty();
    sfx.play("quest");
    this.fx.confetti();
    this.ui.toast(`Tiệc trọn vẹn! +${formatMoney(PARTY.bonus)}, +${PARTY.reputation} uy tín`, 3500);
    this.saveNow();
    void this.progress();
  }

  /** Phục vụ bàn có mặt: đã thuê, có bàn ghế, trong giờ làm, hôm nay không nghỉ vì thiếu tiền công. */
  private get waiterHere(): boolean {
    const s = this.state.value;
    return this.cafe.waiter && (this.indoors || this.seatsOn) && s.minuteOfDay >= WAITER.from && s.minuteOfDay < WAITER.to && this.waiterOff !== s.day;
  }
  /** Trả công phục vụ lúc nhận việc đầu tiên trong ngày; không đủ tiền thì hôm nay cậu ấy nghỉ. */
  private waiterCome(): boolean {
    const day = this.state.value.day, paid = this.cafe.payWaiter(day);
    if (paid < 0) { this.waiterOff = day; this.ui.toast(`Không đủ tiền trả công ${WAITER.name} hôm nay, cậu ấy nghỉ.`, 3000); return false; }
    if (paid) { this.serviceCost(paid); this.ui.toast(`${WAITER.name} phục vụ đến làm: trả công hôm nay −${formatMoney(paid)}.`, 2600); this.saveNow(); }
    return true;
  }
  /** Phục vụ bàn: đi mang bánh, mang ly có sẵn trên khay ra bàn, dọn bàn bẩn. Không pha. Trả công lúc nhận việc đầu tiên trong ngày. */
  private waiterTick(dt: number): void {
    const W = this.world.waiter, cs = this.world.customers;
    if (!W.shown || W.busy) return;
    this.waiterT += dt;
    if (this.waiterT < WAITER.every) return;
    const ask = cs.seated.find((c) => c.state === "seated" && c.more && (c.more === PASTRY.id || this.biz.ready.some((x) => x.recipe === c.more)));
    if (!ask) return;
    this.waiterT = 0;
    if (!this.waiterCome()) return;
    const at = (i: number) => { const s = cs.seats()[i]; return { x: s.x + (s.dir === 1 ? -58 : 58), y: s.y + 14 }; };
    W.go(at(ask.seat ?? 0), () => this.serveTable(ask.uid, true), ask.more !== PASTRY.id);
  }

  /** Phase 71: lý do chưa đi chơi được (null = được). */
  chillWhy(id: ChillId): string | null {
    const s = this.state.value;
    return this.chill.blocked(id, { day: s.day, minute: s.minuteOfDay, zoneOpen: (z) => this.areas.unlocked(z as ZoneId), inside: false });
  }
  /** Phase 71: chơi một trò ngoài giờ: mini-game → quà (tiền, nguyên liệu, đồ trang trí, uy tín), hồi sức, đồng hồ chạy thêm. */
  async playChill(id: ChillId): Promise<void> {
    const why = this.chillWhy(id);
    if (why) { sfx.play("error"); this.ui.toast(why); return; }
    const score = await this.chillPanel.play(id);
    if (!score || this.screen !== "game") return;
    const c = CHILL_BY_ID[id], day = this.state.value.day;
    const res = this.chill.reward(id, score);
    const n = id === "fish" ? (score.fish?.length ?? 0) : id === "ring" ? (score.hits ?? 0) : (score.kicks ?? 0);
    this.chill.finish(id, day, res, n);
    for (const d of res.decor) this.decor.grant(d);
    this.health.add(c.energy, day);
    this.healthTier = this.health.tier;
    this.world.customers.clear();   // xe tạm đóng trong lúc đi chơi
    this.time.advance(c.minutes);
    const m = this.state.value.minuteOfDay, hm = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    const gain = [res.money ? `+${formatMoney(res.money)}` : "", res.reputation ? `+${res.reputation} uy tín` : "", `+${c.energy} sức khoẻ`].filter(Boolean).join(", ");
    sfx.play(res.decor.length ? "quest" : "done");
    this.ui.toast(`${res.lines.join(" ")} Về tới quán lúc ${hm} (${gain}).`, 4200);
    if (res.decor.length) this.ui.toast("Quà trang trí đã vào kho: mở Trang trí để đặt ra phố.", 3200);
    this.saveNow();
  }

  /** Phase 70: điều kiện để khách đặc biệt ghé (việc nhờ đã xong chưa). */
  specialCtx(): NeedCtx {
    const s = this.state.value;
    return { day: s.day, minute: s.minuteOfDay, sold: (r) => s.today?.byRecipe?.[r] ?? 0, rep: s.reputation };
  }

  /** 0.101.99: khách đặc biệt nào đang tới giờ ghé xe (đủ việc nhờ, hôm nay chưa kể, đúng giờ quen). */
  private specialDue(): SpecialId[] {
    const s = this.state.value;
    if (this.screen !== "game" || this.tutorial.active || s.day < 3) return [];
    return this.vips.due(this.specialCtx()).map((x) => x.id);
  }

  /** Phase 70: khách đặc biệt nhận món rồi kể một chương; xong cả ba chương thì có kỷ niệm trong Sổ ảnh. */
  async specialStory(id: SpecialId): Promise<void> {
    if (this.specialTelling) return;
    const chapter = this.vips.next(id);
    if (!chapter || !this.specialDue().includes(id)) return;
    this.specialTelling = true;
    try {
      await new Promise((r) => window.setTimeout(r, 900));
      const inside = this.indoors;
      if (!(await this.whenFree(40, inside))) return;
      const sp = SPECIAL_BY_ID[id], c = this.vips.ch(id), last = c >= 2;
      const nodes: Script["nodes"] = {};
      chapter.lines.map((text, i) => (inside && chapter.indoor?.[i]) || text).forEach((text, i) => { nodes["n" + i] = i < chapter.lines.length - 1 ? { who: "npc", text, goto: "n" + (i + 1) } : { who: "npc", text, choices: [{ text: last ? "Dạ, con cảm ơn nhiều." : "Dạ, để con lo." }] }; });
      this.talking = true;
      try { await this.dialogue.run({ id: sp.look, name: sp.name }, { start: "n0", nodes }); } finally { this.talking = false; }
      if (this.screen !== "game") return;
      const s = this.state.value, res = this.vips.advance(id, s.day);
      if (!res) return;
      sfx.play("quest");
      this.ui.toast(`${sp.name}: xong chuyện ${res.index + 1}/3 · +${formatMoney(res.chapter.reward.money)}, +${res.chapter.reward.reputation} uy tín`, 3200);
      if (res.last) {
        if (this.album.add(sp.moment, s.day, s.minuteOfDay, { look: sp.look })) this.ui.toast(`📷 Dán vào Sổ ảnh: ${MOMENTS[sp.moment].title}`, 3000);
      } else {
        const nx = this.vips.next(id);
        if (nx) this.ui.toast(nx.hint, 4200);
      }
      this.saveNow();
    } finally { this.specialTelling = false; }
  }

  /** 0.101.100: thuê / cho nghỉ phục vụ bàn, đặt đêm nhạc, nhận tiệc. */
  cafeAct(a: CafeAct): void {
    const s = this.state.value;
    if (a === "hire") {
      if (!this.cafe.setWaiter(true)) { sfx.play("error"); this.ui.toast(this.cafe.waiterBlocked ?? "Chưa thuê được."); return; }
      this.waiterOff = 0;
      this.ui.toast(`Đã thuê ${WAITER.name} phục vụ: ${formatMoney(WAITER.wage)} mỗi ngày có làm.`);
    } else if (a === "fire") { this.cafe.setWaiter(false); this.ui.toast(`${WAITER.name} nghỉ làm từ hôm nay.`); }
    else if (a === "music") {
      if (!this.cafe.bookMusic(s.day, s.minuteOfDay)) { sfx.play("error"); this.ui.toast(this.cafe.musicBlocked(s.day, s.minuteOfDay) ?? "Chưa đặt được."); return; }
      this.serviceCost(MUSIC.cost);
      this.ui.toast(`Đã đặt đêm nhạc 18:00–21:00 (−${formatMoney(MUSIC.cost)})`, 3200);
    } else {
      if (!this.cafe.partyOffer(s.day, s.minuteOfDay)) return;
      this.cafe.acceptParty();
      this.ui.toast(`Đã nhận tiệc lúc ${Math.floor(this.cafe.party!.minute / 60)}:00, nhớ pha sẵn nhé`, 3200);
    }
    sfx.play("buy");
    this.saveNow();
    if (this.cafePanel.isOpen) this.cafePanel.show();
    if (this.ordersPanel.isOpen) this.ordersPanel.render();
  }

  /** Tiền thuê phục vụ bàn, đêm nhạc hôm nay (để Tổng kết ngày tính vào lợi nhuận). */
  private serviceCost(n: number): void { this.state.update((s) => { const t = this.today(s); t.service = (t.service ?? 0) + n; }); }

  /** 0.101.100: mua tủ bánh, bếp gas mini. */
  buyCafe(id: CafeItemId): void {
    const it = this.cafe.buy(id);
    if (!it) { sfx.play("error"); this.ui.toast(this.cafe.blocked(id) ?? "Chưa mua được."); return; }
    sfx.play("buy");
    this.ui.toast(`Đã mua ${it.name.toLowerCase()} cho quán: −${formatMoney(it.cost)}.`, 3000);
    this.saveNow();
    if (this.cafePanel.isOpen) this.cafePanel.show();
  }
  /** Bánh ngọt trong tủ mang ra bàn: thu tiền ngay, không tính ly, không tốn nguyên liệu. */
  private pastrySale(cu: Customer, byStaff: boolean): void {
    const party = cu.party;
    if (!this.world.customers.serveSeat(cu.uid)) return;
    const price = PASTRY.price;
    this.state.update((s) => { const t = this.today(s); s.money += price; t.revenue += price; t.cakes = (t.cakes ?? 0) + 1; });
    this.achievements.bump({ revenue: price });
    sfx.play("coin");
    this.ui.toast(`${byStaff ? "Người phụ đưa bánh" : "Đưa bánh"}: +${formatMoney(price)}`, 2000);
    for (const d of this.daily.count("revenue", price)) this.ui.toast(`✓ ${d.title} · mở Nhiệm vụ nhận thưởng`);
    for (const d of this.eventq.count("revenue", price)) this.ui.toast(`✓ ${d.title} · mở Nhiệm vụ nhận thưởng`);
    if (party) this.partyServed();
    this.saveNow();
    this.ordersPanel.render();
  }

  /** 0.101.103: bốn chỗ khách đứng lại uống cạnh xe (trước là bàn ghế — Phase 51). */
  seatList(): Seat[] {
    if (!this.seatsOn) return [];
    const dx = this.world.customers.dx;
    return STAND_SPOTS.map((q) => { const p = this.world.nav.free({ x: q.x + dx, y: q.y }); return { x: p.x, y: p.y, dir: q.dir, tx: p.x, ty: p.y }; });   // 0.101.107: người chơi đặt đồ trúng chỗ đứng thì đứng sát bên cạnh
  }
  private tableStat(fn: (t: { sat: number; served: number; cleaned: number }) => void): void {
    this.state.update((s) => { const d = this.today(s); fn((d.tables ??= { sat: 0, served: 0, cleaned: 0 })); });
  }
  /** Phase 51: mang ly gọi thêm ra bàn (từ khay pha sẵn). byStaff = người phụ mang ra. */
  serveTable(uid: number, byStaff = false): void {
    const cs = this.world.customers, cu = cs.seated.find((c) => c.uid === uid);
    if (!cu?.more) return;
    if (cu.more === PASTRY.id) { this.pastrySale(cu, byStaff); return; }
    const q = this.biz.takeReady(cu.more);
    if (q === null) { if (!byStaff) { sfx.play("error"); this.ui.toast("Khay chưa có ly này. Pha ly này trước nhé."); } return; }
    this.tableSale(cu, q, byStaff);
  }
  /** Phase 51: pha ngay cho khách ngồi bàn. */
  async brewTable(uid: number): Promise<void> {
    const cs = this.world.customers, cu = cs.seated.find((c) => c.uid === uid);
    if (!cu?.more || cu.more === PASTRY.id) return;
    const r = this.biz.recipe(cu.more);
    if (this.biz.canMake(r) < 1) return;
    this.ordersPanel.close();
    const q = await this.brewPanel.show(r, { look: cu.look, name: "Khách đứng uống", say: `Cho thêm một ${unitOf(r)} ${r.name.toLowerCase()} nha!` });
    if (this.abortTalk || this.screen !== "game") return;
    const q2 = q === null ? null : this.biz.use(r, q);
    if (q2 !== null) {
      this.practiced(r, q!);
      this.healthBrewed();
      if (cu.more === r.id && cu.state === "seated") this.tableSale(cu, q2, false);
      else this.ui.toast(this.biz.addReady(r.id, q2) ? "Khách đi mất rồi — ly để lên khay." : "Khách đi mất rồi, khay cũng đầy…");
    }
    if (this.screen === "game" && !document.querySelector(".overlay.open")) this.ordersPanel.show();
  }
  private tableSale(cu: Customer, q: number, byStaff: boolean): void {
    const r = this.biz.recipe(cu.more!);
    const sale = settle(r, q, cu.patience / Math.max(1, cu.max), tipBonus(this.biz.level) + this.ch2.tipBonus());
    if (sale.tip && this.musicNow) sale.tip = Math.round((sale.tip * MUSIC.tipMul) / 1000) * 1000;
    if (!this.world.customers.serveSeat(cu.uid)) { this.biz.addReady(r.id, q); return; }
    this.state.update((s) => {
      const t = this.today(s);
      s.money += sale.price + sale.tip;
      const got = t.repSales ?? 0, add = Math.max(0, Math.min(sale.reputation, REP_SALES_DAILY - got));
      s.reputation += add; t.repSales = got + add;
      t.cups++; t.revenue += sale.price; t.tips += sale.tip;
      (t.byRecipe ??= {})[r.id] = (t.byRecipe[r.id] ?? 0) + 1;
      if (sale.mood === "happy") t.happy++; else t.okay++;
    });
    this.tableStat((t) => { t.served++; });
    this.achievements.bump({ cups: 1, revenue: sale.price, tips: sale.tip, happy: sale.mood === "happy" ? 1 : 0, perfect: q === 3 ? 1 : 0 });
    sfx.play("coin");
    this.ui.toast(`${byStaff ? "Người phụ đưa thêm ly" : "Đưa thêm ly"}: +${formatMoney(sale.price)}${sale.tip ? ` (tip +${formatMoney(sale.tip)})` : ""}`, 2200);
    if (cu.party) this.partyServed();
    this.saveNow();
    this.ordersPanel.render();
  }
  /** Phase 59: vẽ phố theo năm tháng; tới ngày thì kể chuyện người quen hoặc báo đổi thay. */
  growthTick(): void {
    const inGame = this.screen === "game", s = this.state.value, day = s.day, G = this.growth;
    const bakery = G.has("bakery") ? (this.events.flag("c2-vy-quit") ? "Tiệm bánh chị Vy" : "Tiệm bánh Hiên Nhà") : null;
    this.world.setGrowth(inGame && G.enabled ? { trees: G.treeStage(day), coba: G.cobaShop, baby: G.has("baby"), chutu: G.has("chutu-paint"), flowers: G.has("flowers"), bakery } : { trees: 0, coba: "old", baby: false, chutu: false, flowers: false, bakery: null });
    if (!inGame) { this.growthPrimed = false; return; }
    if (!G.enabled || this.fader.busy || this.summarizing) return;
    const due = G.due(day);
    if (!due.length) { this.growthPrimed = true; return; }
    // vào ván: những đổi thay của những ngày trước ghi lặng lẽ, không kể dồn
    if (!this.growthPrimed) { this.growthPrimed = true; let n = 0; for (const c of due) if (c.day < day) { G.mark(c.id, c.day); n++; } if (n) { this.saveNow(); return; } }
    const c = due[0];
    if (c.event && this.events.enabled) {
      if (this.events.pending || this.talking || this.tutorial.active || document.querySelector(".overlay.open, .dialogue.open")) return;
      if (s.minuteOfDay < (c.at ?? 7 * 60) || s.minuteOfDay >= 22 * 60) return;
      G.mark(c.id, day);
      if (this.events.start(c.event)) this.showEvent(400);
    } else {
      G.mark(c.id, day);
      this.ui.toast(`Phố đổi thay: ${c.note}.`, 3600);
    }
    this.saveNow();
  }

  /** Phase 58: dò khoảnh khắc đáng nhớ để dán vào sổ ảnh (mỗi loại một lần). */
  albumTick(): void {
    if (this.screen !== "game" || !this.album.enabled || this.fader.busy) { if (this.screen !== "game") this.albumPrimed = false; return; }
    const s = this.state.value, A = this.album;
    const found: [MomentKind, { x?: string; look?: string }][] = [];
    const cups = s.lifetime?.cups ?? 0;
    if (cups >= 1) found.push(["ly-dau", {}]);
    if (cups >= 100) found.push(["ly-100", {}]);
    if (cups >= 1000) found.push(["ly-1000", {}]);
    if (!A.has("khach-quen")) { const r = REGULARS.find((d) => this.regulars.known(d.id)); if (r) found.push(["khach-quen", { x: r.name, look: r.look }]); }
    const lv = currentLevel(s);
    if (lv >= 3) found.push(["lv3", {}]);
    if (lv >= 5) found.push(["lv5", {}]);
    if (Object.values(s.fair?.days ?? {}).some((d) => d.reg && d.done)) found.push(["hoi-cho", {}]);
    const hit = Object.keys(s.bigwx?.hit ?? {});
    for (const k of ["bao", "ngap", "nong"] as const) if (hit.some((h) => h.endsWith(":" + k))) found.push([k, {}]);
    if (this.dream.open) found.push(["khai-truong", { x: this.achievements.profile.shop }]);
    if (this.rival.stage === "friends") found.push(["ban-hang-xom", {}]);
    if (this.ch2.told("c2-mom")) found.push(["me-tham", {}]);
    if (this.ch2.path) found.push(["nga-re", { x: PATH_NAME[this.ch2.path] }]);
    if (this.growth.treeStage(s.day) >= 3) found.push(["cay-lon", {}]);
    if (this.growth.has("vy-move")) found.push(["chia-tay", {}]);
    const quiet = !this.albumPrimed;
    this.albumPrimed = true;
    let added = 0;
    for (const [k, ex] of found) {
      if (A.has(k)) continue;
      const p = A.add(k, s.day, s.minuteOfDay, ex);
      if (!p) continue;
      added++;
      if (!quiet) this.ui.toast(`📷 Dán vào Sổ ảnh: ${MOMENTS[k].title}`, 2600);
    }
    if (added) this.saveNow();
  }
  /** Phase 58: chụp góc phố lúc này (ảnh lưu trên máy). */
  shootPhoto(): void {
    if (this.album.shots >= SHOTS_MAX_UI) { sfx.play("error"); this.ui.toast("Sổ đã đủ ảnh tự chụp. Bỏ bớt một tấm để chụp thêm.", 3000); return; }
    const url = this.world.thumbnail(360, 270);
    if (!url) { sfx.play("error"); this.ui.toast("Máy chưa chụp được góc phố lúc này.", 2600); return; }
    const s = this.state.value, p = this.album.add("chup", s.day, s.minuteOfDay);
    if (!p) return;
    if (!this.saves.setPhoto(p.id, url)) { this.album.remove(p.id); sfx.play("error"); this.ui.toast("Bộ nhớ trên máy đầy, chưa lưu được ảnh.", 3000); return; }
    sfx.play("perfect");
    this.ui.toast("📷 Tách! Đã dán ảnh vào Sổ ảnh.", 2200);
    this.saveNow();
    if (this.bagPanel.isOpen) this.bagPanel.show("album");
  }

  /** Phase 57: chương 2 — kể chuyện theo thứ tự sau khai trương; chọn xong ngã rẽ thì hiện màn kết. */
  private ch2Tick(): void {
    if (this.screen !== "game" || !this.ch2.enabled || this.fader.busy || this.summarizing) return;
    const s = this.state.value, day = s.day;
    if (!this.ch2.path) {
      const p: Path | null = this.events.flag("c2-chain") ? "chain" : this.events.flag("c2-slow") ? "slow" : this.events.flag("c2-home") ? "home" : null;
      if (p && !this.events.pending && !document.querySelector(".overlay.open")) {
        this.ch2.choose(p, day);
        this.saveNow();
        this.ch2Ending(true);
        return;
      }
    }
    if (!this.events.enabled || this.events.pending || this.talking || this.tutorial.active || document.querySelector(".overlay.open, .dialogue.open")) return;
    const id = this.ch2.next(day, s.minuteOfDay);
    if (!id) return;
    this.ch2.markTold(id, day);
    if (this.events.start(id)) this.showEvent(400);
    this.saveNow();
  }
  /** Phase 57: màn kết chương 2 (first = vừa chọn xong). */
  ch2Ending(first: boolean): void {
    const p = this.ch2.path;
    if (!p) return;
    const f = (id: string) => this.events.flag(id);
    const lines = endingLines(p, {
      shop: this.achievements.profile.shop, days: this.state.value.day, regulars: this.regulars.knownCount, motive: this.story.motive,
      mom: f("c2-mom-tour") ? "tour" : f("c2-mom-stay") ? "stay" : f("c2-mom-sorry") ? "sorry" : null,
      vy: f("c2-vy-join") ? "join" : f("c2-vy-quit") ? "quit" : null,
      khang: this.rival.stage === "friends" ? "friends" : this.rival.stage === "open" ? "open" : null,
    });
    const effect = p === "chain" ? `Từ nay: khách đông hơn ${Math.round((CH2.chain.rate - 1) * 100)}% nhờ cái tên quán được biết nhiều, sáng thứ Hai nhận ${formatMoney(CH2.chain.weekly)} tiền thương hiệu từ các quán nhượng quyền.`
      : p === "slow" ? `Từ nay: quán thong thả, khách chờ được lâu hơn ${Math.round((CH2.slow.patience - 1) * 100)}%, ly ngon được khách tip thêm ${formatMoney(CH2.slow.tip)}.`
      : `Từ nay: sáng thứ Hai, quán nhỏ dưới quê mẹ trông gửi lên ${formatMoney(CH2.home.weekly)}.`;
    if (first) sfx.play("quest");
    this.ch2Panel.ending(p, this.achievements.profile.shop, lines, effect, first, first ? () => { this.ch2.markSeen(); this.saveNow(); this.ui.toast(`Chương 2 khép lại: ${PATH_NAME[p]}. Chơi tiếp thôi!`, 3600); } : undefined);
  }

  /** Phase 56: quán đối diện — vẽ ki-ốt, có người tới dựng, kể chuyện theo thứ tự, bắt tay. */
  private rivalTick(): void {
    const inGame = this.screen === "game";
    const s = this.state.value, day = s.day, m = s.minuteOfDay;
    this.world.setRival(inGame ? this.rival.stage : "none", inGame ? this.rival.promo(day) ?? "" : "");
    if (!inGame || !this.rival.enabled || this.fader.busy || this.summarizing) return;
    if (this.rival.shouldAnnounce(day) && m >= 6 * 60 + 30) {
      this.rival.announce(day);
      this.world.setRival(this.rival.stage, "");
      this.saveNow();
      if (!this.events.enabled) this.ui.toast(`Bên kia đường sắp mở “${RIVAL.name}”, còn ${RIVAL.buildDays} ngày.`, 4200);
    }
    // bắt tay (chọn trong chuyện với anh Khang)
    if (this.rival.stage === "open" && this.events.flag("rival-friends")) {
      this.rival.makeFriends(day);
      sfx.play("quest");
      this.ui.toast(`Hai quán đã bắt tay: ${RIVAL.name} bán trà sữa, quán mình giữ gu cà phê phin.`, 4200);
      this.saveNow();
    }
    if (!this.events.enabled || this.events.pending || this.talking || this.tutorial.active || document.querySelector(".overlay.open, .dialogue.open")) return;
    const solo = this.events.flag("rival-solo") ? this.rival.toldDay("rival-peace") : null;
    const id = this.rival.nextStory(day, this.events.flag("rival-helped"), this.events.flag("rival-talk"), solo);
    if (!id) return;
    const at: Record<string, number> = { "rival-coming": 6 * 60 + 40, "rival-open": 9 * 60, "rival-price": 7 * 60, "rival-trouble": 14 * 60, "rival-peace": 7 * 60 + 30, "rival-peace2": 10 * 60 };
    if (m < (at[id] ?? 7 * 60) || m >= 21 * 60) return;
    this.rival.markTold(id, day);
    if (id === "rival-price") this.rival.startWar(day);
    if (this.events.start(id)) this.showEvent(400);
    this.saveNow();
  }
  rivalCard(): void {
    if (this.rival.hasCard || this.rival.stage !== "open") return;
    if (this.state.value.money < RIVAL.card.cost) { sfx.play("error"); this.ui.toast("Chưa đủ tiền in thẻ.", 2400); return; }
    this.state.update((d) => { d.money -= RIVAL.card.cost; });
    this.rival.buyCard();
    sfx.play("coin");
    this.ui.toast(`Đã in thẻ tích điểm (−${formatMoney(RIVAL.card.cost)})`, 3600);
    this.saveNow();
    if (this.rivalPanel.isOpen) this.rivalPanel.render();
  }
  rivalCookie(): void {
    const day = this.state.value.day;
    if (this.rival.cookieToday(day) || this.rival.stage !== "open") return;
    if (this.state.value.money < RIVAL.cookie.cost) { sfx.play("error"); this.ui.toast("Chưa đủ tiền mua bánh quy.", 2400); return; }
    this.state.update((d) => { d.money -= RIVAL.cookie.cost; });
    this.rival.giveCookie(day);
    sfx.play("coin");
    this.ui.toast(`Hôm nay tặng kèm bánh quy (−${formatMoney(RIVAL.cookie.cost)})`, 3200);
    this.saveNow();
    if (this.rivalPanel.isOpen) this.rivalPanel.render();
  }

  /** Phase 50: ký hợp đồng thuê mặt bằng. */
  signDream(): void {
    const why = this.dream.signBlocked;
    if (why) { sfx.play("error"); this.ui.toast(why, 3000); return; }
    this.state.update((d) => { d.money -= DREAM_COST; });
    this.dream.sign(this.state.value.day);
    sfx.play("quest");
    this.ui.toast(`Đã ký hợp đồng thuê mặt bằng (−${formatMoney(DREAM_COST)}). ${DREAM.buildDays} ngày nữa khai trương!`, 4200);
    this.world.setShop(this.dream.stage, this.achievements.profile.shop);
    this.saveNow();
    if (this.dreamPanel.isOpen) this.dreamPanel.render();
  }
  /** Phase 50: khai trương quán — lời chúc, rồi màn kết. */
  openDream(): void {
    const why = this.dream.openBlocked;
    if (why) { sfx.play("error"); this.ui.toast(why, 3000); return; }
    this.dream.openShop(this.state.value.day);
    this.state.update((d) => { d.reputation += 10; });
    sfx.play("quest");
    this.world.setShop("open", this.achievements.profile.shop);
    this.saveNow();
    this.dreamPanel.opening();
  }
  /** Lời chúc ngày khai trương: hàng xóm, người phụ, khách quen. */
  private dreamWishes(): [string, string][] {
    const out: [string, string][] = [
      ["Chú Tư", "Từ cái xe cà phê ọp ẹp tới cái quán đàng hoàng. Chú biết con làm được mà!"],
      ["Cô Ba", "Khai trương hồng phát nghen con! Thiếu gì cứ qua tiệm cô lấy."],
    ];
    if (this.staff.anyHired) out.push(["Người phụ quán", "Chủ ơi, quán mới đẹp quá, tụi em làm hăng lắm luôn!"]);
    if (this.regulars.knownCount) out.push(["Khách quen", "Vẫn như mọi khi nha, mà giờ được ngồi lại lâu hơn rồi!"]);
    out.push(["Mẹ (gọi điện)", "Mẹ mừng lắm. Nhớ giữ sức khoẻ, đừng làm quá sức nghe con."]);
    return out;
  }

  /** Phase 49: mỗi khung hình — sức khoẻ hao theo giờ (nắng gắt mau mệt), báo khi mệt, kiệt sức thì ngồi nghỉ. */
  private healthTick(): void {
    if (!this.health.enabled || this.screen !== "game") return;
    const s = this.state.value, day = s.day, m = s.minuteOfDay;
    if (!s.health) { this.health.set(100); this.healthAt = { day, minute: m }; return; }
    const at = this.healthAt;
    const d = at.day === day ? m - at.minute : 0;
    this.healthAt = { day, minute: m };
    if (d <= 0 || d > 5 || this.summarizing) return;   // nhảy giờ (chợp mắt, chuyện đời sống) thì không tính hao
    const fainted = this.health.tick(d, this.big.active(day, m) === "nong" ? 1.5 : 1, day);
    this.healthNotice(fainted);
  }
  private healthBrewed(): void { if (this.health.enabled && this.state.value.health) this.healthNotice(this.health.brewed(this.state.value.day)); }
  /** Báo khi chuyển sang mệt / kiệt sức; kiệt sức hẳn thì ngồi nghỉ (mỗi ngày một lần). */
  private healthNotice(fainted: boolean): void {
    const t = this.health.tier;
    if (t !== this.healthTier) {
      if (t === "tired") this.ui.toast("Hơi mệt rồi, chạm thanh sức khoẻ để nghỉ", 3600);
      if (t === "exhausted") { sfx.play("error"); this.ui.toast("Mệt lả rồi! Chạm thanh sức khoẻ để nghỉ", 3600); }
      this.healthTier = t;
    }
    const s = this.state.value;
    if (fainted && !this.health.faintedToday(s.day)) {
      this.health.markFainted(s.day);
      this.health.add(HEALTH.nap.gain, s.day);
      this.time.set(s.day, Math.min(24 * 60 - 1, s.minuteOfDay + HEALTH.faint));
      this.healthAt = { day: s.day, minute: this.state.value.minuteOfDay };
      sfx.play("error");
      this.ui.toast(`Bạn kiệt sức, phải nghỉ ${HEALTH.faint} phút`, 4200);
      this.saveNow();
    }
  }
  /** Đang ở quầy Bà Tám thì bà nói, đang mở bảng Phòng trọ thì hiện dòng báo. */
  private roomSay(text: string, voice: string): void { if (this.insidePanel.isOpen && !this.roomPanel.isOpen) this.officeNote = voice; else this.ui.toast(text, 2800); }
  /** Chợp mắt ở phòng trọ. */
  napRoom(): boolean {
    const s = this.state.value, why = this.health.napBlocked(s.day, s.minuteOfDay);
    if (why) { sfx.play("error"); this.ui.toast(why); return false; }
    this.health.nap(s.day);
    this.time.set(s.day, s.minuteOfDay + HEALTH.nap.minutes);
    this.healthAt = { day: s.day, minute: this.state.value.minuteOfDay };
    this.healthTier = this.health.tier;
    sfx.play("done");
    this.roomSay(`Khoẻ hơn hẳn! Sức khoẻ ${Math.round(this.health.energy)}/100`, `Dậy rồi hả con? Trông khoẻ hẳn ra. Sức khoẻ ${Math.round(this.health.energy)}/100.`);
    this.saveNow();
    if (this.roomPanel.isOpen) this.roomPanel.render();
    return true;
  }
  /** Ăn một bữa cơm bình dân. */
  mealRoom(): boolean {
    const s = this.state.value, why = this.health.mealBlocked(s.day, s.minuteOfDay, s.money);
    if (why) { sfx.play("error"); this.ui.toast(why); return false; }
    this.health.meal(s.day, s.minuteOfDay);
    this.state.update((x) => { x.money -= HEALTH.meal.cost; });
    this.healthTier = this.health.tier;
    sfx.play("coin");
    this.roomSay(`Lại sức rồi! Sức khoẻ ${Math.round(this.health.energy)}/100`, `Ăn no mới có sức mà bán. Sức khoẻ ${Math.round(this.health.energy)}/100.`);
    this.saveNow();
    if (this.roomPanel.isOpen) this.roomPanel.render();
    return true;
  }
  /** Sắm đồ cho phòng trọ. */
  buyRoom(id: string): void {
    const s = this.state.value, why = this.health.buyBlocked(id, s.money);
    if (why) { sfx.play("error"); this.ui.toast(why); return; }
    const it = ROOM_ITEMS.find((x) => x.id === id)!;
    this.state.update((x) => { x.money -= it.price; });
    this.health.buy(id);
    sfx.play("buy");
    this.ui.toast(`Đã sắm ${it.name.toLowerCase()} (−${formatMoney(it.price)})`, 2800);
    this.saveNow();
    if (this.roomPanel.isOpen) this.roomPanel.render();
  }

  /** Phase 48: đăng ký gian hàng ở hội chợ ngày d. */
  registerFair(d: number): void {
    const s = this.state.value;
    const why = this.fair.registerBlocked(d, s.day, s.minuteOfDay, s.money);
    if (why) { sfx.play("error"); this.ui.toast(why); return; }
    this.state.update((x) => { x.money -= FAIR.fee; });
    this.fair.register(d);
    sfx.play("buy");
    this.ui.toast(`Đã có gian hội chợ ngày ${d} (−${formatMoney(FAIR.fee)})`, 2800);
    this.saveNow();
  }

  /** Phase 48: mỗi khung hình — dựng gian, phố đi bộ, báo hội chợ bắt đầu, trao giải lúc 22:00. */
  private fairTick(): void {
    const inGame = this.screen === "game";
    const s = this.state.value, day = s.day, m = s.minuteOfDay;
    const on = inGame && this.fair.active(day, m);
    this.world.setFair(on, on && this.fair.registered(day));
    // phố đi bộ: xe cộ tạm tránh trong giờ hội chợ
    if (on && this.trafficDensity === null) { this.trafficDensity = this.world.traffic.density; this.world.traffic.density = 0; }
    else if (!on && this.trafficDensity !== null) { this.world.traffic.density = this.trafficDensity; this.trafficDensity = null; }
    if (!inGame || this.fader.busy || this.summarizing) return;
    if (on && this.fairStarted !== day) {
      this.fairStarted = day;
      sfx.play("quest");
      this.ui.toast(this.fair.registered(day) ? "Hội chợ cuối tuần bắt đầu! Gian của quán đã treo cờ, khách sắp đông." : "Hội chợ cuối tuần bắt đầu! Ghé gian trò chơi bên phải quầy để chơi miễn phí.", 4200);
    }
    if (this.fair.over(day, m) && !this.fair.day(day).done && !document.querySelector(".overlay.open, .dialogue.open") && !this.talking) {
      const r = this.fair.award(day);
      if (!r) return;
      if (r.rep) this.state.update((d) => { d.reputation += r.rep; });
      if (r.fav || r.skill) sfx.play("quest");
      if (r.reg || r.tickets) this.fairPanel.showResult(r);
      this.saveNow();
    }
  }

  /** Phase 47: "Hôm nay", "Ngày mai", "Ngày N". */
  bigDayLabel(d: number): string { const t = this.state.value.day; return d === t ? "hôm nay" : d === t + 1 ? "ngày mai" : `ngày ${d}`; }

  /** Phase 47: chuẩn bị cho thời tiết lớn (trừ tiền; đặt thêm đá thì cộng vào kho). */
  prepareBig(day: number, id: string): void {
    const s = this.state.value, k = this.big.on(day);
    const why = this.big.prepare(day, id, s.day, s.money);
    if (why) { sfx.play("error"); this.ui.toast(why); return; }
    const p = BIG_INFO[k!].preps.find((x) => x.id === id)!;
    this.state.update((d) => { d.money -= p.cost; if (id === "da" && d.stock) d.stock.ice = (d.stock.ice ?? 0) + 160; });
    sfx.play("buy");
    this.ui.toast(`Đã chuẩn bị: ${p.label} (−${formatMoney(p.cost)}).`, 2600);
    this.saveNow();
  }

  /** Phase 47: mỗi khung hình — bản tin báo trước, hiệu ứng trên phố, hậu quả đúng giờ, hàng xóm nhờ giúp. */
  private bigTick(): void {
    const inGame = this.screen === "game";
    const s = this.state.value, day = s.day, m = s.minuteOfDay;
    this.world.atmo.big = inGame ? this.big.active(day, m) : null;
    if (!inGame || !this.big.enabled || this.fader.busy || this.summarizing || this.tutorial.active) return;
    for (const u of this.big.upcoming(day)) {
      if (this.big.warned(u.day)) continue;
      this.big.markWarned(u.day);
      sfx.play("quest");
      this.ui.toast(`${BIG_INFO[u.kind].title} ${this.bigDayLabel(u.day)}. Chạm ô thời tiết để xem.`, 4600);
      this.time.sync();
      return;
    }
    const k = this.big.on(day);
    if (!k) return;
    const at: Record<BigKind, number> = { bao: 13 * 60, ngap: 6 * 60 + 30, nong: 10 * 60 };
    if (m >= at[k] && !this.big.hit(day, k)) { this.bigHit(day, k); return; }
    // hàng xóm nhờ giúp (chuyện đời sống), mỗi lần thời tiết lớn một chuyện
    const help: Record<BigKind, [number, string]> = { bao: [14 * 60, "bao-coba"], ngap: [7 * 60 + 30, "ngap-chutu"], nong: [12 * 60, "nong-tra-da"] };
    const [hm, ev] = help[k];
    if (m >= hm && m < hm + 120 && !this.big.hit(day, "help") && this.events.enabled && !this.events.pending && !this.talking) {
      this.big.markHit(day, "help", ev);
      if (this.events.start(ev)) this.showEvent(400);
    }
  }

  /** Phase 47: thời tiết lớn ập tới — thiệt hại nếu chưa chuẩn bị. */
  private bigHit(day: number, k: BigKind): void {
    let text = "", bad = false;
    if (k === "bao") {
      if (this.big.prepped(day, "chang")) text = "Gió giật mạnh, nhưng mái che đã chằng chắc, ly trên khay vẫn yên.";
      else {
        const s = this.state.value, cost = Math.min(s.money, BIG.repair), lost = s.ready?.length ?? 0;
        this.state.update((d) => { d.money -= cost; d.ready = []; });
        text = lost ? `Gió lật mái che! Sửa mái −${formatMoney(cost)}, ${lost} ly trên khay đổ hết.` : `Gió lật mái che! Sửa mái −${formatMoney(cost)}.`;
        bad = true;
      }
    } else if (k === "ngap") {
      if (this.big.prepped(day, "ke")) text = "Nước ngập đường, nhưng hàng đã kê cao, không ướt gì.";
      else {
        const gone: string[] = [];
        this.state.update((d) => { for (const id of WET_ITEMS) { const n = d.stock?.[id] ?? 0, x = Math.floor(n * BIG.wet); if (x > 0 && d.stock) { d.stock[id] = n - x; gone.push(id); } } });
        bad = gone.length > 0;
        text = gone.length ? `Nước ngập vào gầm xe, hàng để thấp bị ướt: mất khoảng ${Math.round(BIG.wet * 100)}% ${gone.map((id) => (INGREDIENTS.find((i) => i.id === id)?.name ?? id).toLowerCase()).join(", ")}.` : "Nước ngập đường.";
      }
    } else {
      bad = !this.big.prepped(day, "du");
      text = bad ? "Nắng gắt rồi! Khách thèm đồ uống đá, đứng chờ dưới nắng mau mệt." : "Nắng gắt rồi! Dù lớn, quạt phun sương mát rượi, khách ghé tránh nắng.";
    }
    this.big.markHit(day, k, text);
    sfx.play(bad ? "error" : "quest");
    this.ui.toast(text, 4200);
    this.saveNow();
    if (this.stallPanel.isOpen) this.stallPanel.show();
  }

  /** Phase 46: pha thử một ly món riêng (lên khay). Xong thì ghi lên bảng phấn được. */
  async trySpecial(id: string): Promise<void> {
    const r = this.biz.recipe(id);
    if (this.biz.readyFull) { this.ui.toast("Khay đầy rồi, bán bớt rồi pha thử nhé."); this.specialsPanel.show(); return; }
    if (this.biz.canMake(r) < 1) { this.ui.toast("Thiếu nguyên liệu để pha thử món này."); this.specialsPanel.show(); return; }
    const q = await this.brew(r, () => {});
    if (q !== null && this.specials.get(id)) {
      this.specials.markTried(id);
      this.ui.toast(`${r.name}: ${QUALITY[q]}! Giờ ghi lên bảng phấn được rồi.`, 3600);
      this.saveNow();
    }
    if (this.screen === "game") this.specialsPanel.show();
  }

  /** Phase 46: món riêng vừa đổi — vẽ lại tấm giấy trên bảng phấn, lưu. */
  specialsChanged(): void {
    this.world.setSpecials(this.specials.onMenu.map((r) => ({ name: r.name, price: r.price })));
    this.saveNow();
  }

  async brew(r: Recipe, back?: () => void): Promise<number | null> {
    const me = this.world.player.c;
    if (this.world.player.atHome) me.play("brew");
    this.world.vfx.brewing = true;
    const q = await this.brewPanel.show(r);
    this.world.vfx.brewing = false;
    if (q === 3) this.world.player.c.react(1.4);
    if (this.world.player.atHome) me.play("idle");
    if (this.abortTalk || this.screen !== "game") return null;
    let done: number | null = null;
    if (q !== null && this.biz.finishBrew(r, q)) {
      this.practiced(r, q);
      const lifted = this.biz.lastQuality;   // Phase 53: nguyên liệu chợ đầu mối thì ly lên hạng
      this.healthBrewed();
      this.ui.toast(`${r.name} — ${QUALITY[lifted]}!${lifted > q ? " (nhờ nguyên liệu ngon)" : ""} Đã đặt lên khay.`);
      this.saveNow();
      this.tutorialEvent("brewed");
      done = lifted;
    }
    if (back) back(); else this.stallPanel.show();
    return done;
  }

  // ---------------------------------------------------------------- hội thoại & nhiệm vụ (Phase 6)

  /** Trao thưởng lần lượt cho các nhiệm vụ vừa hoàn thành. */
  private async reward(ready: QuestDef[]): Promise<void> {
    for (const d of ready) {
      if (!this.quests.isActive(d.id)) continue;
      sfx.play("quest");
      await this.questDone.show(d);
      this.quests.claim(d.id);
      this.saveNow();
    }
  }

  /** Nói chuyện với nhân vật c (chủ quầy đã đứng gần). */
  async talk(c: Character): Promise<void> {
    if (this.talking || this.screen !== "game") return;
    this.talking = true;
    this.abortTalk = false;
    this.controls.reset();
    c.react(1.2);
    c.talkMode = "listen";
    this.dialogue.onSpeaking = (sp) => { c.talkMode = sp ? "speak" : "listen"; };
    const s = this.state.value;
    const id = c.info.id;
    // Phase 15: đủ tim mà chưa nghe chuyện → lần này kể chuyện; không thì hội thoại thường (có thêm lựa chọn tặng nước)
    const story = this.relations.pendingStory(id);
    const base = story ? null : dialogueFor(id, this.quests, s.day * 31 + s.minuteOfDay);
    // Phase 38: chưa có chuyện riêng, không vướng nhiệm vụ / hướng dẫn → nghe chương kế của tuyến truyện dài (nếu tới lượt người này)
    const arc: ArcPending | null = !story && base && !this.tutorial.active && !Object.values(base.nodes).some((n) => n.effects?.some((e) => e.type !== "action"))
      ? this.arcs.pendingFor(id, currentLevel(s)) : null;
    let script = story ? storyScript(story.chapter) : arc ? this.arcs.script(arc) : this.withGift(id, base!);
    // 0.35: người có "bộ óc" nói luôn điều họ đang nghĩ trước khi vào chuyện
    const mind = this.world.minds.enabled && !story && !arc && !["chutu", "coba", "mai"].includes(id) ? this.world.minds.get(id) : undefined; // 3 người này đã có hội thoại dẫn việc riêng
    if (mind) script = { start: "_think", nodes: { ...script.nodes, _think: { who: "npc", text: this.world.minds.thought(mind), goto: script.start } } };
    const effects = await this.dialogue.run({ id, name: c.info.name }, script);
    c.talkMode = null;
    if (this.abortTalk || this.screen !== "game") { this.talking = false; return; } // rời game giữa chừng → không tính
    if (story) {
      this.relations.markSeen(id, story.index);
      sfx.play("quest");
      this.ui.toast(`Đã ghi vào Nhật ký: "${story.chapter.title}"`);
    }
    if (arc) this.arcDone(arc, effects);
    this.heartsChanged(id, this.relations.talk(id));
    const ready = this.quests.event("talk", c.info.id);
    for (const e of effects) if (e.type === "complete" && this.quests.isActive(e.quest) && !ready.some((d) => d.id === e.quest)) ready.push(this.quests.def(e.quest));
    await this.reward(ready);
    await this.progress();
    for (const e of effects) {
      if (e.type === "offer" && this.quests.isNew(e.quest)) {
        if (await this.questOffer.show(this.quests.def(e.quest))) {
          this.quests.accept(e.quest);
          this.ui.toast("Đã nhận nhiệm vụ: " + this.quests.def(e.quest).title);
          this.saveNow();
        }
      } else if (e.type === "action" && e.id === "gift") await this.giveGift(c);
      else if (e.type === "action" && e.id === "shop") this.showShop();
      else if (e.type === "action" && !e.id.startsWith("arc:")) this.ui.invoke(e.id as ActionId);
    }
    this.talking = false;
  }

  // ---------------------------------------------------------------- quan hệ hàng xóm (Phase 15)

  /** Thêm lựa chọn "Tặng một ly nước" vào câu mở đầu (chỉ khi khay có ly, hôm nay chưa tặng, và không phải hội thoại nhiệm vụ). */
  private withGift(id: string, script: Script): Script {
    if (!this.relations.isFriend(id) || this.relations.giftedToday(id) || !this.biz.ready.length) return script;
    if (Object.values(script.nodes).some((n) => n.effects?.some((e) => e.type !== "action"))) return script;
    const start = script.nodes[script.start];
    const gift = { text: "🎁 Tặng một ly nước", effects: [{ type: "action" as const, id: "gift" }] };
    const choices = start.choices?.length ? [...start.choices.slice(0, -1), gift, start.choices[start.choices.length - 1]] : [gift, { text: "Chào nha!" }];
    return { ...script, nodes: { ...script.nodes, [script.start]: { ...start, goto: undefined, choices } } };
  }

  /** Phase 38: nghe xong một chương của tuyến truyện dài — ghi lựa chọn, hoặc nhận kết và phần thưởng. */
  private arcDone(n: ArcPending, effects: Effect[]): void {
    const r = this.arcs.finish(n, effects);
    if (!r) { if (effects.some((e) => e.type === "action" && e.id.startsWith("arc:"))) this.ui.toast("Chưa đủ tiền — để hôm khác nói tiếp", 2200); return; }
    sfx.play("quest");
    const hearts: [string, number][] = r.ending ? [...(r.ending.reward.hearts ?? [])] : r.choice?.hearts ? [r.choice.hearts] : [];
    for (const [who, pts] of hearts) this.relations.boost(who, pts);
    if (r.ending) {
      const w = r.ending.reward, bits = [`+${w.rep ?? 0} uy tín`];
      if (w.aw) { this.brand.addAw(w.aw); bits.push(`+${w.aw} độ nhận biết`); }
      if (w.rate) bits.push(`khách đông hơn ${Math.round((w.rate - 1) * 100)}%`);
      // 0.42: quà của kết hiện ra trên phố, tự đặt cạnh quầy (dời được ở Trang trí)
      if (w.gift && this.decor.grant(w.gift)) {
        const p = this.decor.place(w.gift, { x: this.world.player.home.x + 620 + (this.arcs.done % 4) * 110, y: 1600 });
        if (p) this.showDecor();
        const gn = this.decor.def(w.gift).name;
        bits.push(p ? `quà: ${gn} (đặt cạnh quầy)` : `quà: ${gn} (trong kho Trang trí)`);
      }
      if ((w.money ?? 0) + r.refund > 0) bits.push(`+${formatMoney((w.money ?? 0) + r.refund)}`);
      this.ui.toast(`Kết “${r.ending.title}” (${n.arc.title}): ${bits.join(", ")}`, 4200);
    } else this.ui.toast(`Đã ghi vào tuyến “${n.arc.title}”: chương ${n.index + 1}. Chương sau mở từ ngày mai`, 3000);
    this.saveNow();
  }

  /** 0.42.1: đạt kết "Đêm nhạc góc phố" và sân khấu nhỏ đang đặt trên phố → 19:00–21:00 trời không mưa, Lan lên hát; khách ghé đông hơn 10%. */
  private noteT = 0;
  get stageShow(): { x: number; y: number } | null {
    if (this.arcs.get("vannghe").ending !== "demnhac") return null;
    const p = this.decor.placed.find((d) => d.id === "mini_stage" && !d.two);
    return p ? { x: p.x + (p.flip ? -20 : 20), y: p.y - 44 } : null;
  }
  stageOn = false;
  stageLevel = 0;
  private stageTick(dt: number, m: number, kind: string): void {
    const at = this.screen === "game" && this.world.lifeEnabled && m >= STAGE_HOURS[0] && m < STAGE_HOURS[1] && kind !== "heavyRain" && kind !== "lightRain" && !this.musicNow ? this.stageShow : null;   // 0.101.100: tối có đêm nhạc thì Lan nghỉ hát
    this.stageOn = !!at;
    this.world.life.performer = at ? { id: "lan", x: at.x, y: at.y } : null;
    const guest = this.musicNow ? this.world.singerSpot : null;
    this.world.guestSinger = guest ? this.singerLook() : null;
    // 0.43: tiếng hát to nhỏ theo khoảng cách từ giữa khung nhìn tới sân khấu
    const spot = at ?? guest;
    this.stageLevel = this.indoors ? (this.musicNow ? 0.85 : 0) : spot ? Math.max(0, 1 - Math.abs(this.world.camera.center - spot.x) / 1100) : 0;
    singer.update(this.stageLevel);
    if (!spot || this.indoors) return;
    this.noteT -= dt;
    if (this.noteT <= 0) { this.noteT = 0.7 + Math.random() * 0.5; this.world.vfx.emit("note", spot.x, spot.y - 230); }
  }
  /** Người hát đêm nhạc: chọn một dáng chưa đứng quầy phụ (giữ nguyên cả tối). */
  private singerId = { day: 0, look: "" };
  private singerLook(): string {
    const day = this.state.value.day;
    if (this.singerId.day !== day || !this.singerId.look) {
      const busy = this.staff.onDuty(this.state.value.minuteOfDay).map((d) => d.look);
      this.singerId = { day, look: ["sv2", "sv1", "kh_vp1"].find((l) => !busy.includes(l)) ?? "sv2" };
    }
    return this.singerId.look;
  }

  openArcs(): void { if (this.screen === "game") { sfx.play("open"); this.arcsPanel.show(); } }

  /** Báo khi lên tim; đạt 5 tim thì nhận quà bạn thân. */
  private heartsChanged(id: string, r: { before: number; after: number }): void {
    if (r.after <= r.before) return;
    const f = friend(id)!;
    sfx.play("quest");
    if (r.after >= HEART_MAX && this.relations.claimBestFriend(id)) this.ui.toast(`${f.name} coi bạn là bạn thân! +${formatMoney(BEST_FRIEND.money)}, +${BEST_FRIEND.reputation} uy tín`, 3200);
    else this.ui.toast(`♥ Thân thiết với ${f.name}: ${r.after} tim` + (this.relations.pendingStory(id) ? " — có chuyện mới để nghe!" : ""), 2600);
  }

  /** Mở bảng chọn ly để tặng nhân vật c. */
  async giveGift(c: Character): Promise<void> {
    const id = c.info.id;
    if (!this.relations.isFriend(id) || this.relations.giftedToday(id) || !this.biz.ready.length) return;
    const i = await this.giftPanel.show(id);
    if (i === null || this.abortTalk || this.screen !== "game") return;
    const cup = this.biz.takeReadyAt(i);
    if (!cup) return;
    const res = this.relations.gift(id, cup.recipe, cup.quality);
    if (!res) return;
    this.achievements.bump({ gifts: 1 });
    c.react(1.8);
    sfx.play(res.taste === "dislike" ? "good" : "perfect");
    this.ui.toast(`${friend(id)!.name} ${TASTE_TEXT[res.taste]} ${this.biz.recipe(cup.recipe).name}! +${res.gained} thân thiết`, 2400);
    this.heartsChanged(id, res);
    this.saveNow();
    await this.progress();
  }

  /** Tới một điểm trên phố. */
  async visit(h: Hotspot): Promise<void> {
    if (this.screen !== "game") return;
    await this.reward(this.quests.event("visit", h.id));
    await this.progress();
    if (h.id === "home" && this.health.enabled) { await this.enterRoom("home"); return; }   // Phase 105: vào nhà trọ gặp Bà Tám
    if (h.id === "forrent" && this.dream.enabled) { this.dreamPanel.show(); return; }   // Phase 50: mặt bằng cho thuê
    if (h.id === "rival") { this.rivalPanel.show(); return; }   // Phase 56: quán đối diện
    if (h.action === "shop") this.showShop(); // đã đứng ở tiệm
    else if (h.id !== "home" && h.id in ROOMS) await this.enterRoom(h.id as RoomId);   // Phase 103: vào bên trong
    else if (h.action === "offices") this.officesPanel.show(h.id);   // Phase 36: cuộn tới đúng cơ quan vừa chạm
    else if (h.action === "market") this.showMarket();
    else if (h.action === "fruit") this.showFruit();
    else if (h.action === "flyer") this.postFlyer();
    else if (h.action === "sunset") await this.watchSunset();
    else if (h.action === "fair") this.fairPanel.show();   // Phase 48: gian trò chơi ở hội chợ
    else if (h.action) this.ui.invoke(h.action as ActionId);
    else this.ui.toast(h.name);
  }

  /** Người chơi bấm "Lưu game" trong Cài đặt. */
  saveManually(): void {
    const ok = this.saveNow(true);
    sfx.play(ok ? "done" : "error");
    this.ui.toast(ok ? `Đã lưu vào ô ${this.saves.slot}` : "Không lưu được — bộ nhớ trình duyệt đầy hoặc đang bị chặn (chế độ riêng tư).", ok ? 1800 : 4200);
  }

  private saveWarned = false;
  /** Lưu ván vào ô đang chơi. thumb = chụp lại ảnh thu nhỏ của ô. */
  saveNow(thumb = false): boolean {
    if (this.screen === "game") {
      const p = this.world.player;
      this.state.patchQuiet({ player: p.atHome ? undefined : { x: Math.round(p.pos.x), y: Math.round(p.pos.y) } });
    }
    const ok = this.saves.save(this.state.value, thumb && this.screen === "game" ? this.world.thumbnail() : undefined);
    // tự lưu hỏng: báo một lần (không báo dồn mỗi phút)
    if (!ok && !this.saveWarned && this.screen === "game") { this.saveWarned = true; this.ui.toast("Game không tự lưu được — bộ nhớ trình duyệt đầy hoặc đang bị chặn.", 4200); }
    if (ok) this.saveWarned = false;
    return ok;
  }

  async backToMenu(): Promise<void> {
    this.abortTalk = true;
    this.closeCounter();
    this.closeRoom();
    this.dialogue.close();
    this.brewPanel.close();
    this.ordersPanel.close();
    this.shopPanel.close();
    this.summaryPanel.close();
    this.levelUpPanel.close();
    this.questDone.close();
    this.upgradePanel.close();
    this.decoratePanel.close();
    this.journalPanel.close();
    this.giftPanel.close();
    this.bagPanel.close();
    this.officesPanel.close();
    this.quizPanel.close();
    this.mapPanel.close();
    this.seasonPanel.close();
    this.endEdit();
    this.world.customers.clear();
    this.saveNow(true);
    window.clearInterval(this.autosaveTimer);
    await this.fader.run(() => this.showMenu());
  }
}
