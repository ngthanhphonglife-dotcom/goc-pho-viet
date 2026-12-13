import { ACHIEVEMENTS } from "../core/Achievements";
import { makeDaily } from "../core/Daily";
import { QUESTS } from "../core/QuestSystem";
import { customerTypes, levelOf, tipBonus } from "../core/Reputation";
import { customerRate, LOST_REPUTATION, settle } from "../core/Sales";
import { UPGRADES, type UpgradeId } from "../core/Upgrades";
import { forecast, slotOf } from "../core/weather";
import { DECOR, CHARM_MAX, OWN_MAX, PLACED_MAX, STYLES } from "../data/decor";
import { BONUS_MAX, RATE_MAX, REP_SALES_DAILY, costOf, finalRate, upkeepOf } from "../data/economy";
import { RECIPES, slotAt, slotsOn, type Slot } from "../data/items";
import { RIVAL } from "../core/Rival";
import { CH2 } from "../core/Chapter2";
import { PAPERS, POWER_BILL, QR_BONUS, TAX_FREE_UNDER, TAX_RATE, TRUST_BONUS } from "../data/papers";
import { BRAND, SIGNS } from "../core/Brand";
import { ARCS } from "../data/arcs";
import { eventOf, seasonOf, yearOf } from "../data/seasons";
import { FLYER_RATE, MARKET_MUL, PARK_RATE, RIVER_HOURS, RIVER_RATE, SUNSET_REP, ZONES } from "../data/zones";
import { TYPES } from "../world/customerTypes";
import { RENT } from "../core/Debt";
import { HELPER, PROJECTS, PROJECT_RATE, PROJECT_REP } from "../core/Plans";
import { APP } from "../core/Delivery";
import { DREAM, DREAM_COST } from "../core/Dream";
import { CAFE_AGAIN, CAFE_ITEMS, MUSIC, PARTY, PASTRY, WAITER } from "../core/Cafe";
import { FLOOR } from "../core/ShopFloor";
import { FAIR } from "../core/Fair";
import { HEALTH } from "../core/Health";

/**
 * Mô phỏng kinh tế (Phase 24): chạy N ngày bằng đúng các bảng số của game, không cần mở game.
 * Đây là ước lượng trung bình (không gieo xúc xắc), dùng để so nhịp tiến trình giữa các kiểu chơi.
 */
export type Style = "casual" | "steady" | "expert";
export interface StyleDef { name: string; /** phần thời gian trong ngày thật sự đứng bán */ attend: number; /** số khách phục vụ được mỗi phút thật */ speed: number; q3: number; q1: number; dailies: number; smart: boolean }
export const STYLES_OF_PLAY: Record<Style, StyleDef> = {
  casual: { name: "Chơi thong thả", attend: 0.45, speed: 3, q3: 0.12, q1: 0.25, dailies: 1, smart: false },
  steady: { name: "Chơi đều tay", attend: 0.7, speed: 4.5, q3: 0.32, q1: 0.1, dailies: 2, smart: true },
  expert: { name: "Chơi rất giỏi", attend: 0.95, speed: 6, q3: 0.62, q1: 0.03, dailies: 3, smart: true },
};
export interface Tuning { rateMax: number; bonusMax: number; repDaily: number; startMoney: number; /** tính cả chuyện đời sống (Phase 31–32) */ events?: boolean; /** tính cả ngân hàng, thương hiệu, tuyến truyện (Phase 36–38) */ modern?: boolean;
  /** Phase 52: thử giá mặt bằng khác */ dreamCost?: number;
  /** Phase 52: tính cả lộ trình 4 — đơn giao hàng, hội chợ, ăn uống, mặt bằng (thuê khi đủ tiền, đông khách hơn, trả tiền thuê) */ r4?: boolean;
  /** Phase 62: tính cả lộ trình 5 — quán đối diện kéo bớt khách vãng lai, chương 2 (con đường sau khai trương) */ r5?: boolean;
  /** Phase 62: thử phần khách bị kéo khác (nhân với bảng RIVAL.pull) */ pullMul?: number;
  /** Phase 62: con đường chương 2 (mặc định: đều tay chọn mở chuỗi, thong thả chọn sống chậm) */ ch2?: "chain" | "slow" | "home";
  /** Phase 62: đủ uy tín thuê mặt bằng thì để dành tiền (không mua công trình, kiểu quầy, bảng hiệu lớn) */ save?: boolean;
  /** Phase 67: tính cả lộ trình 7 — bán trong quán một phần ngày, mua đồ cho quán, phục vụ bàn, đêm nhạc, tiệc sinh nhật */ r7?: boolean }
export const TUNING: Tuning = { rateMax: RATE_MAX, bonusMax: BONUS_MAX, repDaily: REP_SALES_DAILY, startMoney: 1_000_000 };

export interface SimDay { day: number; money: number; reputation: number; repLevel: number; stallLevel: number; cups: number; lost: number; revenue: number; tips: number; cost: number; rewards: number; spent: number; profit: number; charm: number }
export interface SimResult {
  style: Style; days: SimDay[];
  /** Ngày đạt từng mốc (null = chưa đạt trong thời gian mô phỏng). */
  milestones: { rep2: number | null; rep3: number | null; rep4: number | null; rep5: number | null; stall2: number | null; stall3: number | null; stall4: number | null; decorFull: number | null; allBought: number | null; projects: number | null; dream?: number | null; rival?: number | null; friends?: number | null; ch2?: number | null; cafeFull?: number | null };
  totals: { revenue: number; tips: number; cost: number; rewards: number; spent: number; cups: number; lost: number; tax: number; upkeep: number; rent: number; rival?: number };
  final: { money: number; reputation: number };
  /** Thu nhập ròng trung bình mỗi ngày ở 7 ngày cuối. */
  lateIncome: number;
  /** Phase 37: độ nhận biết cuối kỳ, số tin đồn tốt. */
  brand?: { aw: number; rumors: number; mul: number };
}

const STEP = 10; // phút game mỗi bước
const REAL_MIN = (STEP * 0.8) / 60; // số phút thật của một bước

export function simulate(daysCount: number, style: Style, tune: Partial<Tuning> = {}): SimResult {
  const T = { ...TUNING, ...tune };
  const P = STYLES_OF_PLAY[style];
  let money = T.startMoney, rep = 0, repLevel = 1;
  const tier: Record<UpgradeId, number> = { canopy: 0, machine: 0, menu: 0, seats: 0 };
  const owned: Record<string, number> = {};
  const styles = new Set<number>([0]);
  const paper = { biz: 0 /* ngày có hiệu lực, 0 = chưa có */, sidewalkUntil: 0, healthUntil: 0, food: false, fire: false, power: false };
  const life = { cups: 0, revenue: 0, tips: 0, happy: 0, lost: 0, perfect: 0, dailies: 0, quests: 0 };
  const done = new Set<string>();
  const gifts = new Set<string>();
  const chain = ["sell-20-coffee", "rep-30", "sell-bacxiu-10", "rep-80", "sell-tradao-10", "happy-50", "rep-160", "rep-280"];
  let chainAt = 0, chainCount = 0, projects = 0, dreamDay = 0;
  const cafe = new Set<string>();   // Phase 67: đồ đã mua cho quán
  let cafeMul = 1, cafeExtra = 0, cafeCap = 1, cafeFrac = 0;
  // Phase 62: quán đối diện (ngày khai trương, ngày bắt tay) và con đường của chương 2
  let rivalOpen = 0, rivalFriends = 0, rivalCard = false, ch2Path: "chain" | "slow" | "home" | null = null, ch2Day = 0, rivalLost = 0;
  const weekRevenue: number[] = [];
  const out: SimDay[] = [];
  const ms: SimResult["milestones"] = { rival: null, friends: null, ch2: null, rep2: null, rep3: null, rep4: null, rep5: null, stall2: null, stall3: null, stall4: null, decorFull: null, allBought: null, projects: null };
  const totals: SimResult["totals"] = { revenue: 0, tips: 0, cost: 0, rewards: 0, spent: 0, cups: 0, lost: 0, tax: 0, upkeep: 0, rent: 0 };

  const stallLevel = () => 1 + Math.min(...UPGRADES.map((u) => tier[u.id]));
  const placedList = () => {
    const all: number[] = [];
    for (const d of DECOR) for (let i = 0; i < (owned[d.id] ?? 0); i++) all.push(d.charm);
    return all.sort((a, b) => b - a).slice(0, PLACED_MAX);
  };
  const charm = (day: number) => (paper.sidewalkUntil >= day ? Math.min(CHARM_MAX, placedList().reduce((a, b) => a + b, 0)) : 0);
  const unlocked = (lv: number) => repLevel >= lv;

  // Phase 31–32: chuyện đời sống — mô phỏng bằng một vòng lặp cố định các kết cục thường gặp (cứ 3 ngày một chuyện, từ ngày 3)
  const EVENT_SIM: { rate: number; days: number; money: number }[] = P.smart
    ? [{ rate: 1.1, days: 5, money: 0 }, { rate: 1, days: 0, money: -50_000 }, { rate: 1.15, days: 3, money: 0 }, { rate: 1, days: 0, money: 400_000 }, { rate: 0.96, days: 1, money: -25_000 }, { rate: 1.08, days: 4, money: 0 }, { rate: 1, days: 0, money: -40_000 }]
    : [{ rate: 1, days: 0, money: 0 }, { rate: 0.85, days: 2, money: 0 }, { rate: 1.07, days: 2, money: 0 }, { rate: 0.9, days: 2, money: 0 }, { rate: 0.88, days: 3, money: 0 }, { rate: 1.05, days: 3, money: 0 }, { rate: 1, days: 0, money: -30_000 }];
  let evRate = 1, evUntil = 0;
  // Phase 36–38: tài khoản ngân hàng (khách quét mã), thương hiệu (độ nhận biết, tiếng tăm, bảng hiệu), kết tốt của tuyến truyện
  const brand = { aw: 0, buzz: 0, sign: 0, rumors: 0, lastRumor: -99 };
  let arcMul = 1;
  const brandMul = () => 1 + (Math.min(100, brand.aw) / 100) * BRAND.awMax + (Math.max(-50, Math.min(50, brand.buzz)) / 50) * BRAND.buzzMax;
  // người chơi "đều tay" trở lên đi hết tuyến và chọn kết tốt nhất; mỗi tuyến xong sau khoảng 4 ngày kể từ lúc mở
  const arcPlan = ARCS.map((a) => ({ a, done: false, cost: a.chapters.reduce((m, c) => m + Math.max(0, ...c.choices.map((x) => (x.refund ? 0 : x.cost ?? 0))), 0), end: a.endings[0] }));

  for (let day = 1; day <= daysCount; day++) {
    let spent = 0, rewards = 0;
    const pay = (n: number) => { money -= n; spent += n; };
    const gain = (n: number) => { money += n; rewards += n; };

    // ---- sáng: giấy tờ, thuế, mua sắm ----
    if (day === 1 && P.smart) { for (const id of ["talk-chu-tu", "meet-neighbors", "walk-street"]) { gain(QUESTS[id].reward.money); rep += QUESTS[id].reward.reputation; life.quests++; } }
    if (day === 3 && !P.smart) { for (const id of ["talk-chu-tu", "meet-neighbors"]) { gain(QUESTS[id].reward.money); rep += QUESTS[id].reward.reputation; life.quests++; } }
    if (day > 1 && (day - 1) % 7 === 0 && paper.biz && paper.biz <= day) {
      const wk = weekRevenue.slice(-7).reduce((a, b) => a + b, 0);
      if (wk >= TAX_FREE_UNDER) { const tax = Math.round((wk * TAX_RATE) / 1000) * 1000; if (money >= tax) { pay(tax); totals.tax += tax; } }
    }
    if (T.events === true && day >= 3 && day % 3 === 0) {
      const e = EVENT_SIM[Math.floor(day / 3) % EVENT_SIM.length];
      if (e.days) { evRate = e.rate; evUntil = day + e.days - 1; }
      if (e.money > 0) gain(e.money); else if (e.money < 0 && money >= -e.money) pay(-e.money);
    }
    const evMul = day <= evUntil ? evRate : 1;
    if (T.modern) {
      const sign = SIGNS.find((x) => x.tier === brand.sign);
      brand.aw = Math.max(0, Math.min(100, brand.aw * (1 - BRAND.fade) + (sign?.perDay ?? 0)));
      if (brand.buzz >= BRAND.goodAt && day - brand.lastRumor >= BRAND.rumorGap) { brand.aw = Math.min(100, brand.aw + BRAND.goodAw * 0.6); brand.buzz *= 0.6; brand.rumors++; brand.lastRumor = day; }
      brand.buzz *= 1 - BRAND.buzzCool;
      if (P.smart) for (const x of arcPlan) if (!x.done && day >= x.a.startDay + 3 && repLevel >= x.a.needRep && money >= x.cost + 150_000) {
        x.done = true; pay(x.cost); rep += (x.end.reward.rep ?? 0) + x.a.chapters.length; arcMul *= x.end.reward.rate ?? 1; brand.aw = Math.min(100, brand.aw + (x.end.reward.aw ?? 0)); gain(x.end.reward.money ?? 0);
      }
      const ns = SIGNS.find((x) => x.tier === brand.sign + 1);
      if (P.smart && ns && repLevel >= ns.needRep && money >= ns.price + 400_000 && !(T.save && T.r4 && !dreamDay && repLevel >= DREAM.needRep && ns.price > 300_000)) { pay(ns.price); brand.sign = ns.tier; brand.aw = Math.min(100, brand.aw + 5); }
    }
    // Phase 52: mặt bằng — thuê khi đủ uy tín, quầy tối đa và dư tiền (giữ lại một khoản), sửa sang 2 ngày rồi mở
    if (T.r4 && !dreamDay && repLevel >= DREAM.needRep && money >= (T.dreamCost ?? DREAM_COST) + 500_000 && paper.biz && paper.biz <= day) { pay(T.dreamCost ?? DREAM_COST); dreamDay = day + DREAM.buildDays; }
    if (T.r4 && dreamDay && day > dreamDay && day % 7 === 1) pay(Math.min(DREAM.rent, Math.max(0, money)));
    if (T.r4 && P.smart) pay(Math.min(HEALTH.meal.cost, Math.max(0, money - 100_000)));   // một bữa cơm mỗi ngày
    // Phase 62: quán đối diện — dựng ki-ốt khi quán đủ Lv.3 từ ngày 10, mở sau 2 ngày; người chơi đều tay mua thẻ tích điểm,
    // tặng bánh quy mấy ngày đầu và giúp anh Khang lúc khó nên làm hoà sớm; con đường chương 2 chọn sau khai trương 14 ngày
    let pullNow = 0;
    if (T.r5) {
      if (!rivalOpen && day >= RIVAL.fromDay && repLevel >= RIVAL.needRep) rivalOpen = day + RIVAL.buildDays;
      if (rivalOpen && day >= rivalOpen) {
        const since = day - rivalOpen;
        if (!rivalFriends && since >= (P.smart ? RIVAL.peaceAt : RIVAL.peaceLate)) rivalFriends = day;
        if (P.smart && !rivalCard && money >= RIVAL.card.cost + 200_000) { pay(RIVAL.card.cost); rivalCard = true; }
        const promo = rivalFriends ? "friends" : since < RIVAL.openingDays ? "opening" : since >= RIVAL.priceAt && since < RIVAL.priceAt + RIVAL.warDays ? "war" : "normal";
        const cookie = P.smart && (promo === "opening" || promo === "war") && money >= RIVAL.cookie.cost + 200_000;
        if (cookie) pay(RIVAL.cookie.cost);
        const regs = 1 - Math.min(RIVAL.regMax, RIVAL.regStep * Math.min(10, Math.max(0, day - 5) / (P.smart ? 3 : 6)));
        pullNow = RIVAL.pull[promo] * (T.pullMul ?? 1) * Math.max(0.4, 1 - RIVAL.repStep * Math.max(0, repLevel - RIVAL.needRep)) * regs * (rivalCard ? RIVAL.card.mul : 1) * (cookie ? RIVAL.cookie.mul : 1);
      }
      if (T.r4 && dreamDay && !ch2Path && day >= dreamDay + CH2.steps[CH2.steps.length - 1].after + 1) { ch2Path = T.ch2 ?? (P.smart ? "chain" : "slow"); ch2Day = day; }
      if (ch2Path && ch2Path !== "slow" && day > ch2Day && day % 7 === 1) gain(ch2Path === "chain" ? CH2.chain.weekly : CH2.home.weekly);
    }
    // Phase 67: quán trong nhà — người chơi bán trong quán một phần ngày (đều tay 60%, thong thả 30%), đánh giá giả định 4★ / 3,4★
    cafeMul = 1; cafeExtra = 0; cafeCap = 1; cafeFrac = 0;
    if (T.r7 && dreamDay && day >= dreamDay) {
      for (const it of [...CAFE_ITEMS].sort((a, b) => a.cost - b.cost)) if (!cafe.has(it.id) && (!it.needs || cafe.has(it.needs)) && (!it.rep || repLevel >= it.rep) && money >= it.cost + 600_000 && (P.smart || it.cost <= 500_000)) { pay(it.cost); cafe.add(it.id); }
      const frac = P.smart ? 0.6 : 0.3, stars = P.smart ? 4 : 3.4;
      cafeFrac = frac;
      const music = P.smart && day % 7 === 5 && money >= MUSIC.cost + 300_000;
      if (music) pay(MUSIC.cost);
      const waiter = P.smart && cafe.has("table4");
      if (waiter) pay(Math.min(WAITER.wage, Math.max(0, money)));
      const inMul = FLOOR.rateMul * (0.85 + 0.06 * stars) * (cafe.has("denlong") ? 1.1 : 1) * (cafe.has("mo1") ? 1.12 : 1) * (cafe.has("mo2") ? 1.12 : 1) * (cafe.has("mo3") ? 1.1 : 1) * (1 + 0.04 * ((cafe.has("table4") ? 1 : 0) + (cafe.has("table5") ? 1 : 0))) * (music ? 1 + (MUSIC.rateMul - 1) * 3 / 16 : 1);
      cafeMul = 1 + frac * (inMul - 1);
      // trong quán: phục vụ bàn lo mang ly và dọn bàn → chủ quán pha được nhiều hơn; thêm bàn thì ít khách bỏ đi vì hết chỗ
      cafeCap = 1 + frac * ((waiter ? 0.2 : 0) + 0.05 * ((cafe.has("table4") ? 1 : 0) + (cafe.has("table5") ? 1 : 0)));
      cafeExtra = frac * ((CAFE_AGAIN.base + (cafe.has("pastry") ? CAFE_AGAIN.pastry : 0)) * (cafe.has("pastry") ? 0.6 * PASTRY.price : 0));   // tiền bánh mỗi khách trong quán
      if (P.smart && stars >= PARTY.minRating) { gain(Math.round(PARTY.chance * 0.7 * PARTY.bonus)); rep += PARTY.chance * 0.7 * PARTY.reputation; }
      if (cafe.size === CAFE_ITEMS.length) ms.cafeFull ??= day;
    }
    // khách vãng lai khoảng 3/4 lượng khách; khách quen không sang bên kia
    const rivalMul = 1 - pullNow * 0.75;
    const ch2Mul = ch2Path === "chain" ? CH2.chain.rate : 1;
    const r4Mul = T.r4 ? (dreamDay && day >= dreamDay ? DREAM.rate : 1) * (day >= FAIR.firstDay && day % 7 === 0 ? 1 + (FAIR.rateReg - 1) * 6 / 16 : 1) : 1;
    const modernMul = (T.r4 ? r4Mul : 1) * ch2Mul * cafeMul * (T.modern ? brandMul() * arcMul * (P.smart ? 1 + QR_BONUS : 1) : 1);
    const fee = (id: string) => PAPERS.find((p) => p.id === id)!.fee;
    const wantDecor = Object.keys(owned).length > 0 || tier.seats > 0;
    if (wantDecor && paper.sidewalkUntil < day && money >= fee("sidewalk")) { pay(fee("sidewalk")); paper.sidewalkUntil = day + 6; }
    if (P.smart && paper.healthUntil && paper.healthUntil < day && money >= fee("health")) { pay(fee("health")); paper.healthUntil = day + 29; }

    // mua nâng cấp / giấy tờ / trang trí theo thứ tự "rẻ nhất trước", luôn giữ lại một khoản mua nguyên liệu
    const reserve = 150_000;
    for (let guard = 0; guard < 40; guard++) {
      const options: { cost: number; run: () => void }[] = [];
      for (const u of UPGRADES) {
        const t = tier[u.id];
        if (t >= 3 || repLevel < t + 1) continue;
        let extra = 0; const pre: (() => void)[] = [];
        if (t + 1 >= 2 && !paper.biz) { extra += fee("biz"); pre.push(() => { paper.biz = day + 1; }); }
        if (u.id === "machine" && t + 1 >= 2 && !paper.fire) { extra += fee("fire"); pre.push(() => { paper.fire = true; }); }
        if (u.id === "machine" && t + 1 >= 2 && !paper.power) { extra += fee("power"); pre.push(() => { paper.power = true; }); }   // Phase 36
        if (u.id === "seats" && paper.sidewalkUntil < day) { extra += fee("sidewalk"); pre.push(() => { paper.sidewalkUntil = day + 6; }); }
        if (t + 1 >= 2 && paper.biz > day) continue; // hồ sơ đang chờ trả kết quả
        options.push({ cost: u.cost[t] + extra, run: () => { for (const f of pre) f(); tier[u.id] = t + 1; } });
      }
      if (P.smart && !paper.healthUntil) options.push({ cost: fee("health"), run: () => { paper.healthUntil = day + 29; paper.food = true; } });
      if (charm(day) < CHARM_MAX || paper.sidewalkUntil < day) {
        const placed = placedList();
        if (placed.length < PLACED_MAX || placed[placed.length - 1] < 5) {
          const best = DECOR.filter((d) => !d.event && (owned[d.id] ?? 0) < OWN_MAX).sort((a, b) => a.price / a.charm - b.price / b.charm)[0];
          if (best && placed.reduce((a, b) => a + b, 0) < CHARM_MAX) options.push({ cost: best.price + (paper.sidewalkUntil < day ? fee("sidewalk") : 0), run: () => { if (paper.sidewalkUntil < day) paper.sidewalkUntil = day + 6; owned[best.id] = (owned[best.id] ?? 0) + 1; } });
        }
      }
      const upgradesDone = UPGRADES.every((u) => tier[u.id] >= 3);
      // Phase 62: đủ uy tín thuê mặt bằng thì để dành tiền, chưa mua công trình và kiểu quầy (đỡ lệch ngày khai trương vì thứ tự mua)
      const saving = !!T.save && T.r4 && !dreamDay && repLevel >= DREAM.needRep;
      // công trình cho phố: làm lần lượt, sau khi quầy đã tối đa
      const proj = PROJECTS[projects];
      if (upgradesDone && !saving && proj && repLevel >= proj.needRep) options.push({ cost: proj.cost, run: () => { projects++; rep += PROJECT_REP; } });
      if (upgradesDone && !saving) for (const s of STYLES) if (!styles.has(s.id)) options.push({ cost: s.price, run: () => { styles.add(s.id); } });
      options.sort((a, b) => a.cost - b.cost);
      const pick = options[0];
      if (!pick || money < pick.cost + reserve) break;
      pay(pick.cost); pick.run();
    }

    // ---- trong ngày: bán hàng ----
    const kinds = forecast(day);
    const season = seasonOf(day), event = eventOf(day);
    const open = RECIPES.filter((r) => !r.cafe && (r.level ?? 1) <= repLevel && (!r.season || r.season === season.id) && (!r.slot || slotsOn()));
    const types = customerTypes(repLevel);
    const like = (r: (typeof open)[number]) => types.reduce((s, t) => s + (TYPES[t].likes[r.id] ?? 1), 0) * (r.season ? 2.5 : 1);
    // Phase 62: món theo buổi chỉ bán đúng buổi, mỗi buổi khách chuộng món khác (đúng như Boot.slotMul)
    const slotW = (r: (typeof open)[number], sl: Slot) => {
      if (!slotsOn()) return 1;
      if (r.slot) return r.slot === sl ? 1.4 : 0;
      const coffee = (r.needs.beans ?? 0) > 0, tea = (r.needs.tea ?? 0) > 0;
      return sl === "sang" ? (coffee ? 1.3 : tea ? 0.8 : 1) : sl === "trua" ? (tea ? 1.4 : coffee ? 0.9 : 1) : (coffee ? 0.8 : tea ? 1.1 : 1);
    };
    const bySlot = {} as Record<Slot, { price: number; cost: number }>;
    for (const sl of ["sang", "trua", "toi"] as Slot[]) {
      const w = open.map((r) => like(r) * slotW(r, sl)), ws = w.reduce((a, b) => a + b, 0);
      bySlot[sl] = { price: open.reduce((s, r, i) => s + r.price * w[i], 0) / ws, cost: open.reduce((s, r, i) => s + costOf(r) * w[i], 0) / ws };
    }
    const weights = open.map((r) => like(r) * (r.slot ? 1.4 / 3 : 1));
    const wsum = weights.reduce((a, b) => a + b, 0);
    const avgPrice = open.reduce((s, r, i) => s + r.price * weights[i], 0) / wsum;
    const avgCost = open.reduce((s, r, i) => s + costOf(r) * weights[i], 0) / wsum;
    const flyer = P.smart && unlocked(3);
    const trust = paper.healthUntil >= day && paper.food ? 1 + TRUST_BONUS : 1;
    const ease = 1 + tier.machine * 0.2;
    const q3 = Math.min(0.92, P.q3 * ease), q1 = Math.max(0, P.q1 / ease), q2 = 1 - q3 - q1;
    const bonus = tipBonus(repLevel);
    const sample = open[0];
    // tip trung bình: lấy đúng công thức settle() với món đại diện, đổi theo giá trung bình
    const tip3 = settle({ ...sample, price: Math.round(avgPrice / 1000) * 1000 }, 3, 0.8, bonus).tip;
    const tip2 = (settle(sample, 2, 0.8, bonus).tip + settle(sample, 2, 0.5, bonus).tip) / 2;
    // chọn chỗ đặt quầy tốt nhất trong ngày (người chơi "đều tay" trở lên mới dời quầy)
    // Mai phụ bán: người chơi "đều tay" trở lên nhờ khi đủ điều kiện → phục vụ nhanh hơn 25%, trả công theo ngày
    const helper = P.smart && repLevel >= HELPER.needRep && stallLevel() >= HELPER.needStall;
    const zones = ZONES.filter((z) => z.stall && unlocked(z.level));
    const dayOf = (z: (typeof zones)[number]) => {
      let cups = 0, lost = 0, rev = 0, cst = 0, gone = 0;
      for (let m = 360; m < 1320; m += STEP) {
        const base = customerRate(m, kinds[slotOf(m)], rep, tier.canopy * 0.25);
        const parts = [1 + tier.menu * 0.08, 1 + charm(day) / 100, trust, unlocked(3) ? PARK_RATE * (flyer ? FLYER_RATE : 1) : 1,
          unlocked(4) && m >= RIVER_HOURS[0] && m < RIVER_HOURS[1] ? RIVER_RATE : 1, z.stall!.rate(m), season.rate, event ? event.rate(m) : 1, 1 + PROJECT_RATE * projects, evMul, modernMul];
        const arrive = finalRate(base, parts, T.rateMax, T.bonusMax) * rivalMul * REAL_MIN * P.attend;   // khách sang quán đối diện sau khi đã tới phố
        const cap = P.speed * (helper ? 1.25 : 1) * cafeCap * REAL_MIN * P.attend;
        const served = Math.min(arrive, cap);
        cups += served;
        const sl = bySlot[slotAt(m)]; rev += served * sl.price; cst += served * sl.cost;
        gone += rivalMul < 1 ? arrive / rivalMul - arrive : 0;
        lost += Math.max(0, arrive - cap) * 0.3 / (1 + tier.seats * 0.15); // hàng đầy thì khách mới không vào; một phần khách chờ lâu bỏ đi
      }
      return { cups, lost, rev, cst, gone };
    };
    let best = dayOf(zones[0]);
    if (P.smart) for (const z of zones.slice(1)) { const r = dayOf(z); if (r.cups > best.cups) best = r; }
    const cups = Math.round(best.cups), lost = Math.round(best.lost);
    // Phase 69: bếp nhỏ — khoảng 20% khách trong quán gọi món của bếp thay cho đồ uống (lãi mỗi phần cao hơn)
    const kitchenR = RECIPES.filter((r) => r.cafe);
    const kitchenNet = T.r7 && cafe.has("kitchen") && kitchenR.length ? cafeFrac * 0.2 * ((kitchenR.reduce((a, r) => a + r.price - costOf(r), 0) / kitchenR.length) - (avgPrice - avgCost)) : 0;
    const revenue = Math.round((best.rev + best.cups * (cafeExtra + kitchenNet)) / 1000) * 1000;
    rivalLost += best.gone;
    const tips = Math.round((cups * (q3 * tip3 + q2 * tip2 + (ch2Path === "slow" ? (q3 + q2) * CH2.slow.tip : 0))) / 1000) * 1000;
    const market = P.smart && unlocked(2) ? (1 + MARKET_MUL) / 2 : 1; // mua một nửa ở sạp sỉ
    const cost = Math.round((best.cst * market * 1.05) / 500) * 500; // +5% hao hụt, ly pha hỏng
    const happy = Math.round(cups * (q3 + q2 * 0.85)), okay = cups - happy;
    const upkeep = Math.min(upkeepOf(stallLevel(), cups) + (helper && cups > 0 ? HELPER.wage : 0), Math.max(0, money + revenue + tips - cost));
    money += revenue + tips - cost - upkeep;
    // Phase 52: đơn giao hàng (từ uy tín Lv.2, người chơi đều tay trở lên): số đơn mỗi ngày × số món × giá, trừ phí ứng dụng và vốn
    if (T.r4 && P.smart && repLevel >= APP.needRep) { const orders = (APP.perHour * 14) * P.attend, items = orders * 1.9; money += Math.round(items * (avgPrice * (1 - APP.fee) - avgCost * market) / 1000) * 1000; }
    totals.upkeep += upkeep;
    if (day % 7 === 0) { const rent = Math.min(RENT.weekly, Math.max(0, money)); money -= rent; totals.rent += rent; } // Phase 30: tiền trọ tối Chủ Nhật
    if (day % 7 === 0 && paper.power) { const bill = Math.min(POWER_BILL[Math.min(POWER_BILL.length - 1, tier.machine)] ?? 0, Math.max(0, money)); money -= bill; } // Phase 36: tiền điện mỗi tuần
    if (T.modern) {
      brand.aw = Math.min(100, brand.aw + happy * BRAND.happy + okay * BRAND.okay);
      brand.buzz = Math.max(-50, Math.min(50, brand.buzz + happy * BRAND.buzzHappy + okay * BRAND.buzzOkay + lost * BRAND.buzzLost));
    }
    const repSales = Math.min(T.repDaily, happy * 2 + Math.round(okay * 0.6));
    rep = Math.max(0, rep + repSales - lost * LOST_REPUTATION);
    if (P.smart && unlocked(4)) rep += SUNSET_REP;
    life.cups += cups; life.revenue += revenue; life.tips += tips; life.happy += happy; life.lost += lost; life.perfect += Math.round(cups * q3);
    weekRevenue.push(revenue);

    // ---- thưởng: việc hằng ngày, nhiệm vụ chính, thành tựu, quà sự kiện ----
    const byRecipe = (id: string) => { const i = open.findIndex((r) => r.id === id); return i < 0 ? 0 : (cups * weights[i]) / wsum; };
    let claimed = 0;
    for (const q of makeDaily(day, repLevel)) {
      if (claimed >= P.dailies) break;
      const cur = q.key === "sell-any" ? cups : q.key === "happy" ? happy : q.key === "revenue" ? revenue : byRecipe(q.key.slice(5));
      if (cur >= q.target) { gain(q.money); rep += q.reputation; life.dailies++; claimed++; }
    }
    for (let guard = 0; guard < 4 && chainAt < chain.length; guard++) {
      const q = QUESTS[chain[chainAt]], key = q.count!.key;
      chainCount = key === "rep" ? rep : chainCount + (guard ? 0 : key === "sell-coffee" ? byRecipe("den") + byRecipe("sua") : key === "happy" ? happy : byRecipe(key.slice(5)));
      if (chainCount < q.count!.target) break;
      gain(q.reward.money); rep += q.reward.reputation; life.quests++; chainAt++; chainCount = 0;
    }
    if (event && !gifts.has(event.id + yearOf(day))) { gifts.add(event.id + yearOf(day)); gain(event.gift.money ?? 0); rep += event.gift.reputation ?? 0; if (event.gift.decor) owned[event.gift.decor] = Math.min(OWN_MAX, (owned[event.gift.decor] ?? 0) + 1); }
    repLevel = Math.max(repLevel, levelOf(rep));
    const m: Record<string, number> = { ...life, days: day + 1, repLevel, stallLevel: stallLevel(), decor: paper.sidewalkUntil >= day ? placedList().length : 0 };
    for (const a of ACHIEVEMENTS) if (!done.has(a.id) && (m[a.key] ?? 0) >= a.target) { done.add(a.id); gain(a.reward); }

    totals.revenue += revenue; totals.tips += tips; totals.cost += cost; totals.rewards += rewards; totals.spent += spent; totals.cups += cups; totals.lost += lost;
    const sl = stallLevel();
    if (repLevel >= 2) ms.rep2 ??= day; if (repLevel >= 3) ms.rep3 ??= day; if (repLevel >= 4) ms.rep4 ??= day; if (repLevel >= 5) ms.rep5 ??= day;
    if (sl >= 2) ms.stall2 ??= day; if (sl >= 3) ms.stall3 ??= day; if (sl >= 4) ms.stall4 ??= day;
    if (charm(day) >= CHARM_MAX) ms.decorFull ??= day;
    if (sl >= 4 && charm(day) >= CHARM_MAX && styles.size === STYLES.length) ms.allBought ??= day;
    if (projects >= PROJECTS.length) ms.projects ??= day;
    if (T.r4) ms.dream = dreamDay ? (ms.dream ?? dreamDay) : null;
    if (T.r5) { ms.rival = rivalOpen && day >= rivalOpen ? rivalOpen : null; ms.friends = rivalFriends || null; ms.ch2 = ch2Day || null; totals.rival = Math.round(rivalLost); }
    out.push({ day, money, reputation: rep, repLevel, stallLevel: sl, cups, lost, revenue, tips, cost, rewards, spent, profit: revenue + tips - cost - upkeep, charm: charm(day) });
  }
  const tail = out.slice(-7);
  return { style, days: out, milestones: ms, totals, final: { money, reputation: rep }, lateIncome: Math.round(tail.reduce((s, d) => s + d.profit, 0) / Math.max(1, tail.length)), brand: T.modern ? { aw: Math.round(brand.aw), rumors: brand.rumors, mul: Math.round(brandMul() * 100) / 100 } : undefined };
}
