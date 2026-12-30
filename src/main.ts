import { FORCE_NAME, LAW, PEOPLE, resultText } from "./core/Law";
import { FORCES, FORCE_ROUNDS } from "./core/Forces";
import { CROSSING, JUNCTION } from "./world/Signals";
import { brandLabel, brandLines } from "./core/Story";
import { Perf, advise, lowerQuality, slowBelow } from "./core/Perf";
import { BONUS_MAX, MONEY_MAX, RATE_MAX, REP_SALES_DAILY, UPKEEP, bonusOf, cleanMoney, costOf, finalRate, priceTable, upkeepOf } from "./data/economy";
import { simulate } from "./sim/economy";
import { fallbacks, getLang, initI18n, tr, untranslated } from "./i18n";
import { fitTexts } from "./ui/MasterUI";
import { checksum } from "./core/save";
import { ambience, chances, mix } from "./core/Ambience";
import { brewSound } from "./core/Sfx";
import { forecast } from "./core/weather";
import "./ui/style.css";
import "./screens/screens.css";
import { Boot } from "./app/Boot";
import { sfx } from "./core/Sfx";
import { SPECIAL_BY_ID } from "./core/SpecialGuests";
import { music } from "./core/Music";
import { singer } from "./core/Singer";
import { clipKey, voice, VOICE_ENABLED } from "./core/Voice";
import { dialogueFor } from "./data/dialogues";
import { DEMO_STATE } from "./core/GameState";
import * as rep from "./core/Reputation";
import { makeDaily } from "./core/Daily";
import * as schedules from "./data/schedules";
import { trafficRate } from "./world/Traffic";
import { installViewportFallback, installViewportSettle } from "./ui/viewport";

const $ = (id: string) => document.getElementById(id)!;
// Phase 23: ngôn ngữ phải biết trước khi dựng giao diện
const dictReady = initI18n(() => fitTexts(document.body));
installViewportFallback();
installViewportSettle();
let boot: Boot;

// cổng kiểm tra cho test tự động (không ảnh hưởng người chơi)
const hook = {
  get boot() { return boot; },
  get state() { return boot.state; },
  get ui() { return boot.ui; },
  get world() { return boot.world; },
  get time() { return boot.time; },
  sfx,
  music,
  singer,
  voice,
  clipKey,
  specials: SPECIAL_BY_ID,
  rep,
  trafficRate,
  get inspections() { return boot.inspections; },
  get papers() { return boot.papers; },
  get areas() { return boot.areas; },
  get seasons() { return boot.seasons; },
  get saves() { return boot.saves; },
  economy: { priceTable, costOf, finalRate, bonusOf, cleanMoney, upkeepOf, simulate, RATE_MAX, BONUS_MAX, REP_SALES_DAILY, MONEY_MAX, UPKEEP },
  forecast, checksum, tr, getLang, untranslated, fallbacks,
  ambience, mix, chances, brewSound,
  get achievements() { return boot.achievements; },
  get tutorial() { return boot.tutorial; },
  get fx() { return boot.fx; },
  get plans() { return boot.plans; },
  get debt() { return boot.debt; },
  get events() { return boot.events; },
  get law() { return boot.law; },
  /** Mọi chữ của phần luật chung (tên lỗi, người, tầng lớp, lời kết) — cho bài kiểm tra bản dịch. */
  get lawData() { return [...Object.values(LAW).map((l) => l.name), ...PEOPLE.flatMap((p) => [p.name, p.cls]), ...Object.values(FORCE_NAME), ...(["warn", "school"] as const).map((r) => resultText({ result: r, fine: 0 })), ...Object.values(FORCES).flatMap((f) => [f.name, f.rideName, f.duty, f.schedule, ...f.tasks]), ...FORCE_ROUNDS.flatMap((r) => (r.label ? [r.label] : []))]; },
  FORCES, JUNCTION, CROSSING,
  get story() { return boot.story; },
  get prologue() { return boot.prologue; },
  brandLabel, brandLines,
  get perf() { return boot.world.perf; },
  perfTools: { advise, lowerQuality, slowBelow, Perf },
  get vfx() { return boot.world.vfx; },
  get relations() { return boot.relations; },
  schedules,
  get decor() { return boot.decor; },
  get upgrades() { return boot.upgrades; },
  makeDaily,
  voiceEnabled: VOICE_ENABLED,
  dialogueFor,
  get dialogue() { return boot.dialogue; },
  get quests() { return boot.quests; },
  get screen() { return boot.screen; },
  get loadingHistory() { return boot.loading?.history ?? []; },
  ready: false,
  /** test: vào thẳng game với dữ liệu demo của Phase 0 */
  async demo() {
    boot.saves.save(DEMO_STATE);
    await boot.continueGame();
  },
};
(window as unknown as { __gpv: typeof hook }).__gpv = hook;

function start(): void {
  boot = new Boot({ app: $("app"), world: $("world"), ui: $("ui"), screens: $("screens"), controls: $("controls") });
  boot.start().then(() => { hook.ready = true; }).catch((e) => console.error(e));
}
// Phase 109: tiếng Nhật, Hàn, Pháp, Đức tải tệp dịch trước rồi mới dựng game; tiếng Việt và tiếng Anh dựng ngay
if (dictReady) void dictReady.then(start); else start();

// PWA: service worker (chỉ bản build, tránh cache khi đang phát triển)
if ("serviceWorker" in navigator && import.meta.env.PROD && import.meta.env.MODE !== "app") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js").catch((e) => console.warn("SW:", e));
  });
}

// 0.101.90: chơi lại được cả màn dọc (0.101.72–0.101.89 chỉ chơi ngang và nhắc xoay máy); lớp "need-land" không còn được đặt
