import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 63 — Điểm danh hằng ngày, nhiệm vụ sự kiện / mùa, người phụ tự pha sẵn và nhớ "như mọi khi".

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, SF = b.staff, biz = b.biz, cs = w.customers, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

test("Phase 63: điểm danh 7 ngày — chuỗi, bỏ lỡ một ngày vẫn giữ, bỏ hai ngày thì về ngày 1", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, checkin: true } as any);
  await newGame(page);
  const D = (iso: string) => `b.checkin.now = () => new Date(${JSON.stringify(iso)} + "T09:00:00")`;
  await G(page, `(${D("2026-12-01")}, st.update((d) => { d.money = 0; d.reputation = 0; d.stock = {}; }), 0)`);
  // chưa điểm danh: có chấm đỏ + mở sổ thấy dải 7 ngày
  expect(await G(page, "b.checkin.status.canClaim")).toBe(true);
  await page.locator('[data-action="quests"]').tap();
  const log = page.locator('[data-name="QuestLog"]');
  await expect(log.locator(".ci-cell")).toHaveCount(7);
  await expect(log.locator('[data-ci-day="1"]')).toHaveClass(/today/);
  await page.screenshot({ path: shot(info, "diem_danh_1") });
  await log.locator('[data-claim="checkin"]').tap();
  expect(await G(page, "[s.money, b.checkin.status.claimedToday, b.checkin.status.day, b.checkin.status.run]")).toEqual([30_000, true, 1, 1]);
  await expect(log.locator('[data-claim="checkin"]')).toBeDisabled();
  await expect(log.locator('[data-ci-day="1"]')).toHaveClass(/got/);
  // cùng ngày: không nhận lại; đồng hồ máy lùi cũng không
  expect(await G(page, "b.checkin.claim()")).toBeNull();
  await G(page, `(${D("2026-11-20")}, 0)`);
  expect(await G(page, "b.checkin.status.canClaim")).toBe(false);
  // ngày 2 (nguyên liệu), bỏ lỡ một ngày (ngày 3 không vào) → ngày 4 vẫn nhận ngày 3, chuỗi giữ
  await G(page, `(${D("2026-12-02")}, 0)`);
  expect((await G(page, "b.checkin.claim()")).day).toBe(2);
  expect(await G(page, "[s.stock.beans, s.stock.condensed]")).toEqual([200, 150]);
  await G(page, `(${D("2026-12-04")}, 0)`);
  const r3 = await G(page, "b.checkin.claim()");
  expect([r3.day, r3.broken]).toEqual([3, false]);
  expect(await G(page, "s.reputation")).toBe(2);
  // bỏ lỡ hai ngày liền → về ngày 1
  await G(page, `(${D("2026-12-08")}, 0)`);
  const st = await G(page, "b.checkin.status");
  expect([st.canClaim, st.day, st.broken, st.run]).toEqual([true, 1, true, 0]);
  const r1 = await G(page, "b.checkin.claim()");
  expect([r1.day, r1.run, r1.broken]).toEqual([1, 1, true]);
  // đủ 7 ngày: ngày 7 là phần lớn nhất, xong thì vòng sau lại ngày 1
  let day = 9;
  for (let i = 2; i <= 7; i++, day++) { await G(page, `(${D("2026-12-" + String(day).padStart(2, "0"))}, 0)`); expect((await G(page, "b.checkin.claim()")).day).toBe(i); }
  expect(await G(page, "[s.checkin.total, s.checkin.best]")).toEqual([10, 7]);
  await G(page, `(${D("2026-12-16")}, 0)`);
  expect((await G(page, "b.checkin.status")).day).toBe(1);
  await page.screenshot({ path: shot(info, "diem_danh_2") });
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 63: nhiệm vụ sự kiện — Lễ hội Hiên Nhà (ngày 5), đếm, nhận thưởng, hết sự kiện thì mất; nhiệm vụ mùa", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, seasons: true } as any);
  await newGame(page);
  await G(page, "(st.update((d) => { d.day = 5; d.money = 0; d.reputation = 0; }), 0)");
  const groups = await G(page, "b.eventq.groups.map((x) => [x.kind, x.name, x.items.length])");
  expect(groups).toEqual([["event", "Lễ hội Hiên Nhà", 3], ["season", "Mùa thu", 2]]);
  // đếm: bán 10 ly → xong "bán ly" (Lv.1: 10 ly)
  await G(page, "(b.eventq.count('sell-any', 9), 0)");
  expect(await G(page, "b.eventq.claimable")).toBe(0);
  const done = await G(page, "b.eventq.count('sell-any', 1).map((q) => q.id)");
  expect(done).toEqual(["e-hoasua-1:cups"]);
  await page.locator('[data-action="quests"]').tap();
  const log = page.locator('[data-name="QuestLog"]');
  await expect(log.locator(".q-section", { hasText: "Sự kiện: Lễ hội Hiên Nhà" })).toBeVisible();
  await expect(log.locator(".q-section", { hasText: "Theo mùa: Mùa thu" })).toBeVisible();
  await expect(log.locator('[data-eventq="e-hoasua-1:cups"]')).toHaveClass(/full/);
  await page.screenshot({ path: shot(info, "nhiem_vu_su_kien") });
  await log.locator('[data-claim="e-hoasua-1:cups"]').tap();
  expect(await G(page, "[s.money, s.reputation]")).toEqual([60_000, 2]);
  await expect(log.locator('[data-eventq="e-hoasua-1:cups"]')).toHaveClass(/claimed/);
  expect(await G(page, "b.eventq.claim('e-hoasua-1:cups')")).toBeNull();   // không nhận hai lần
  // bán thật một ly: đếm cho cả việc sự kiện và nhiệm vụ mùa (món mùa thu: cà phê cốm)
  await G(page, "(biz.addReady('com', 3), 0)");
  await G(page, `(() => { const c = cs.spawn("casual", "com", false); c.patience = c.max = 999; for (let i = 0; i < 200 && c.state !== "waiting"; i++) w.step(0.25); b.serveReady(c.uid); })()`);
  await page.waitForTimeout(600);
  expect(await G(page, "b.eventq.items.find((q) => q.id === 's-thu-1:special').current")).toBe(1);
  // sang ngày 8: hết lễ hội, nhóm sự kiện biến mất; sang ngày 8 vẫn là mùa thu? (ngày 8 = mùa đông)
  await G(page, "(st.update((d) => { d.day = 8; }), 0)");
  expect(await G(page, "b.eventq.groups.map((x) => x.name)")).toEqual(["Mùa đông"]);
  expect(await G(page, "Object.keys(s.eventq)")).toEqual(["s-dong-1"]);
  // Tết (ngày 15): 3 việc, mục tiêu theo cấp uy tín
  await G(page, "(st.update((d) => { d.day = 15; d.reputation = 40; d.repLevel = 2; }), 0)");
  expect(await G(page, "b.eventq.groups[0].items.map((q) => q.target)")).toEqual([23, 13, 550_000]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 63: người phụ tay nghề 2 tự pha sẵn món bán chạy; tay nghề 4 nhớ món quen của khách quen", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await newGame(page);
  await G(page, "(st.update((d) => { d.reputation = 40; d.repLevel = 2; d.money = 2_000_000; }), t.set(1, H(9)), 0)");
  await G(page, "(SF.setShift('tu', 'ca'), 0)");
  // tay nghề 1: rảnh không pha sẵn
  await G(page, "(st.update((d) => { d.today = { cups: 5, revenue: 0, tips: 0, happy: 0, okay: 0, lost: 0, byRecipe: { den: 4, sua: 1 } }; }), biz.ready.length = 0, 0)");
  await G(page, "(st.update((d) => { d.ready = []; d.stock.beans = 2000; d.stock.sugar = 2000; d.stock.ice = 200; d.stock.cup = 200; d.stock.condensed = 2000; }), 0)");
  expect(await G(page, "SF.stockTarget('tu')")).toBe(0);
  await G(page, "(() => { for (let i = 0; i < 400; i++) w.step(0.1); })()");
  expect(await G(page, "biz.ready.length")).toBe(0);
  // lên tay nghề 2 (10 điểm): rảnh là pha sẵn món bán chạy nhất (cà phê đen), tối đa 2 ly mỗi món và theo mục tiêu 2 ly
  await G(page, "(SF.addXp('tu', 10), 0)");
  expect(await G(page, "[SF.level('tu'), SF.stockTarget('tu')]")).toEqual([2, 2]);
  await G(page, "(() => { for (let i = 0; i < 600 && biz.ready.length < 2; i++) w.step(0.1); })()");
  expect(await G(page, "biz.ready.map((c) => c.recipe)")).toEqual(["den", "den"]);
  // đủ mục tiêu thì ngừng (không pha dư)
  await G(page, "(() => { for (let i = 0; i < 300; i++) w.step(0.1); })()");
  expect(await G(page, "biz.ready.length")).toBe(2);
  // khách quen nói "như mọi khi": tay nghề 2 chưa biết → khách đứng chờ chủ đoán
  const spawnUsual = () => G(page, `(() => { const c = cs.spawnRegular({ id: "thu", look: "cn2", type: "casual", recipe: "sua", usual: true }, true); c.patience = c.max = 999; return c.uid; })()`);
  expect(await G(page, "SF.knowsUsual(H(9))")).toBe(false);
  const u1 = await spawnUsual();
  await G(page, "(() => { for (let i = 0; i < 400; i++) w.step(0.1); })()");
  expect(await G(page, `cs.queue.some((c) => c.uid === ${u1} && c.usual && !c.guessed)`)).toBe(true);
  await G(page, "(cs.clear(), 0)");
  // tay nghề 4: tự nhớ món quen, pha và giao, khách thành khách quen
  await G(page, "(SF.addXp('tu', 40), 0)");
  expect(await G(page, "[SF.level('tu'), SF.knowsUsual(H(9))]")).toEqual([4, true]);
  const cups0 = await G(page, "s.today.cups");
  const u2 = await spawnUsual();
  await G(page, `(() => { for (let i = 0; i < 2500 && cs.queue.some((c) => c.uid === ${u2}); i++) w.step(0.1); })()`);
  expect(await G(page, `cs.queue.some((c) => c.uid === ${u2})`)).toBe(false);
  expect(await G(page, "s.today.cups")).toBe(cups0 + 1);   // đã bán đúng một ly, không cần chủ động tay
  expect(errors, errors.join("\n")).toEqual([]);
});
