import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.101.100 — Dịch vụ quán ngoài phố: phục vụ bàn đi mang món, tủ bánh ngọt, bếp gas mini, đêm nhạc cạnh xe, tiệc sinh nhật ở bàn ghế vỉa hè.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, biz = b.biz, t = g.time, st = g.state, s = g.state.value, C = b.cafe; const H = (h, m = 0) => h * 60 + m;
  const run = (sec, until) => { for (let i = 0; i < sec * 10; i++) { if (until && until()) return true; w.step(0.1); } return !until; };
  return ${fn}; })()`) as Promise<any>;

async function start(page: Page, info: any, rep = 200, en = false) {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ seats: true } as object) });
  if (en) {
    await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
    await page.evaluate(() => localStorage.setItem("gpv.settings", JSON.stringify({ ...JSON.parse(localStorage.getItem("gpv.settings") ?? "{}"), lang: "en" })));
    await page.reload();
    await page.waitForFunction(() => (window as any).__gpv?.screen === "menu", undefined, { timeout: 60_000 });
  }
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, `(cs.autoSpawn = false, cs.clear(), t.set(12, H(9)), st.update((d) => { d.reputation = ${rep}; d.repLevel = 4; d.money = 10_000_000; d.upgrades = { canopy: 1, machine: 1, menu: 1, seats: 3 }; d.cafe = { owned: [], party: { day: 12, minute: 0, accepted: false, done: 'none' } }; for (const k of Object.keys(d.stock ?? {})) d.stock[k] = 500; }), 0)`);
  return errors;
}

test("Dịch vụ quán: mở từ Nâng cấp, thuê phục vụ bàn, tủ bánh, bếp gas mini", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await start(page, info);
  // mở từ bảng Nâng cấp quầy
  await G(page, "(b.upgradePanel.show(), 0)");
  await page.locator('[data-name="Upgrade"] [data-panel="cafe"]').tap();
  const p = page.locator('[data-name="Cafe"]');
  await expect(p).toBeVisible();
  for (const id of ["waiter", "music", "pastry", "kitchen", "sp-ongbay"]) await expect(p.locator(`[data-cafe="${id}"]`)).toBeVisible();
  // những món không hợp phố đã bỏ
  for (const id of ["table4", "table5", "tranh", "denlong", "caycanh", "mo1", "mo2", "mo3", "rating"]) await expect(p.locator(`[data-cafe="${id}"]`)).toHaveCount(0);
  // uy tín thấp thì khoá
  await G(page, "(st.update((d) => { d.reputation = 0; d.repLevel = 1; }), b.cafePanel.show(), 0)");
  await expect(p.locator('[data-act="hire"]')).toBeDisabled();
  await expect(p.locator('[data-buy="kitchen"]')).toBeDisabled();
  await G(page, "(st.update((d) => { d.reputation = 200; d.repLevel = 4; }), b.cafePanel.show(), 0)");
  await p.locator('[data-buy="pastry"]').tap();
  await p.locator('[data-buy="kitchen"]').tap();
  await p.locator('[data-act="hire"]').tap();
  expect(await G(page, "[s.money, C.pastry, C.kitchen, C.waiter]")).toEqual([6_500_000, true, true, true]);
  await p.locator('[data-panel="close"]').tap();
  await G(page, "run(0.5)");
  expect(await G(page, "[w.extrasShown.pastry, w.extrasShown.sprites, !!w.extrasShown.waiter]")).toEqual([true, 1, true]);
  // bếp gas mini: thực đơn có hai món; khách xếp hàng không gọi bánh mì chảo, khách ngồi bàn thì có
  expect(await G(page, "biz.menu.filter((r) => r.cafe).map((r) => r.id)")).toEqual(["banhmichao", "banhmithapcam"]);
  const picks = await G(page, "(() => { const a = new Set(), c = new Set(); for (let i = 0; i < 600; i++) { a.add(b.pickRecipe('casual')); c.add(cs.pickMore('casual')); } return { queue: [...a], seat: [...c] }; })()");
  expect(picks.queue).toContain("banhmithapcam");
  expect(picks.queue).not.toContain("banhmichao");
  expect(picks.seat).toContain("banhmichao");
  expect(picks.seat).toContain("banh");
  // khách ngồi bàn gọi bánh → Tâm đi ra tận bàn, thu tiền bánh, trả công một lần
  await G(page, "(cs.sitChance = () => 1, cs.moreChance = () => 0, 0)");
  const uid = await G(page, "cs.spawn('casual', 'sua', false, { x: 1720 + cs.dx, y: 1592 }).uid");
  expect(await G(page, `run(60, () => cs.front?.uid === ${uid})`)).toBe(true);
  await G(page, `(biz.addReady('sua', 3), b.serveReady(${uid}), 0)`);
  expect(await G(page, "run(60, () => cs.seated[0]?.state === 'seated')")).toBe(true);
  const m0 = await G(page, "s.money");
  await G(page, "(() => { const c = cs.seated[0]; c.sitT = 60; c.more = 'banh'; c.recipe = 'banh'; c.mood = null; c.asked = true; c.max = c.patience = 60; cs.refresh(c.uid); })()");
  expect(await G(page, "run(3, () => w.extrasShown.waiter.busy)")).toBe(true);
  expect(await G(page, "run(20, () => !cs.seated[0].more)")).toBe(true);
  const near = await G(page, "Math.hypot(w.waiter.c.wx - cs.seated[0].c.wx, w.waiter.c.wy - cs.seated[0].c.wy)");
  expect(near).toBeLessThan(130);
  expect(await G(page, `[s.money - ${m0}, s.today.cakes, s.today.service, C.payWaiter(12)]`)).toEqual([18_000 - 80_000, 1, 80_000, 0]);
  // xong việc thì về chỗ đứng cạnh xe
  expect(await G(page, "run(20, () => !w.waiter.busy && Math.hypot(w.waiter.c.wx - w.waiter.home.x, w.waiter.c.wy - w.waiter.home.y) < 60)")).toBe(true);
  // 0.101.103: không còn bàn nên uống xong khách cầm ly đi, không có ly bẩn phải dọn
  await G(page, "(cs.seated[0].sitT = 0.05, 0)");
  expect(await G(page, "run(5, () => cs.seated.length === 0) && cs.dirty.size === 0")).toBe(true);
  // tổng kết ngày có tiền phục vụ bàn và bánh
  await G(page, "(cs.clear(), t.set(12, 23 * 60 + 58), w.step(4))");
  const sum = page.locator('[data-name="DaySummary"]');
  await expect(sum.locator('[data-sum="service"]')).toContainText("80.000đ");
  await expect(sum.locator('[data-sum="cakes"]')).toContainText("1 phần");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Tiệc sinh nhật: nhận ở bảng Đơn hàng, bốn người ra ngồi bàn, đủ món thì có thưởng; chờ lâu thì hỏng", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await start(page, info);
  // mời đặt tiệc: đủ ghế và uy tín mới có, giờ hẹn cách hiện tại ít nhất một tiếng
  expect(await G(page, "(st.update((d) => { d.cafe.party = undefined; d.repLevel = 1; d.reputation = 5; }), C.offerParty(12, H(9), () => 0))")).toBeNull();
  const offer = await G(page, "(st.update((d) => { d.cafe.party = undefined; d.repLevel = 5; d.reputation = 400; }), C.offerParty(12, H(14, 30), () => 0))");
  expect(offer.minute).toBe(16 * 60);
  await G(page, "(t.set(12, H(15)), b.ordersPanel.show(), 0)");
  await page.locator('[data-party="accept"]').tap();
  await expect(page.locator('[data-party="offer"]')).toHaveCount(0);
  expect(await G(page, "C.party.accepted")).toBe(true);
  await G(page, "(b.ordersPanel.close(), 0)");
  // sắp tới giờ: không cho khách khác ngồi
  expect(await G(page, "(t.set(12, H(15, 40)), cs.sitChance())")).toBe(0);
  await G(page, "(t.set(12, H(16)), 0)");
  expect(await G(page, "run(3, () => cs.party.length === 4)")).toBe(true);
  expect(await G(page, "new Set(cs.party.map((c) => c.look)).size")).toBe(4);
  expect(await G(page, "run(60, () => cs.party.every((c) => c.state === 'seated' && c.more))")).toBe(true);
  const [m0, r0] = await G(page, "[s.money, s.reputation]");
  await G(page, "(() => { for (const c of cs.party) { biz.addReady(c.more, 3); b.serveTable(c.uid); } })()");
  expect(await G(page, "C.party.done")).toBe("ok");
  expect(await G(page, `s.money - ${m0} >= 150000 && s.reputation - ${r0} >= 3`)).toBe(true);
  // đứng chơi thêm một lúc rồi cả nhóm về
  expect(await G(page, "run(40, () => cs.party.length === 0)")).toBe(true);
  expect(await G(page, "cs.dirty.size")).toBe(0);
  // ngày khác: chờ lâu quá thì tiệc hỏng, không thưởng
  await G(page, "(cs.clear(), t.set(13, H(14)), st.update((d) => { d.cafe.party = { day: 13, minute: H(14), accepted: true }; }), 0)");
  expect(await G(page, "run(60, () => cs.party.length === 4 && cs.party.every((c) => c.state === 'seated'))")).toBe(true);
  await G(page, "(cs.party[0].patience = 0.05, run(0.5), 0)");
  expect(await G(page, "C.party.done")).toBe("fail");
  // tải lại game giữa tiệc (khách mất): còn trong giờ hẹn thì nhóm tới lại
  await G(page, "(cs.clear(), st.update((d) => { d.cafe.party = { day: 13, minute: s.minuteOfDay - 5, accepted: true, started: true, served: 2 }; }), 0)");
  expect(await G(page, "run(3, () => cs.party.length === 4)")).toBe(true);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Đêm nhạc cạnh xe: bục hát, khách đông hơn, mưa thì nghỉ và trả lại tiền", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await start(page, info);
  await G(page, "(b.cafePanel.show(), 0)");
  await page.locator('[data-name="Cafe"] [data-act="music"]').tap();
  await expect(page.locator('[data-cafe="music"]')).toContainText("Đã đặt tối nay");
  expect(await G(page, "[s.money, s.today.service]")).toEqual([9_700_000, 300_000]);
  await page.locator('[data-name="Cafe"] [data-panel="close"]').tap();
  const sky = (k: string) => G(page, `(t.big = { kindAt: () => '${k}', decorate: (x) => x }, 0)`);
  await sky("sunny");
  await G(page, "(t.set(12, H(17, 50)), run(0.3), 0)");
  expect(await G(page, "[b.musicNow, w.extrasShown.stage]")).toEqual([false, false]);
  const quiet = await G(page, "cs.rate()");
  await G(page, "(t.set(12, H(18, 1)), run(0.5), 0)");
  expect(await G(page, "[b.musicNow, w.extrasShown.stage, w.extrasShown.singer.length]")).toEqual([true, true, 1]);
  expect(await G(page, "cs.rate()")).toBeGreaterThan(quiet);
  // hát rồi thì hết giờ không trả lại tiền
  await G(page, "(t.set(12, H(21, 5)), run(0.5), 0)");
  expect(await G(page, "[w.extrasShown.stage, s.money]")).toEqual([false, 9_700_000]);
  // hôm sau mưa cả tối: không hát, trả lại tiền
  await sky("lightRain");
  await G(page, "(t.set(13, H(10)), b.cafeAct('music'), t.set(13, H(19)), run(0.5), 0)");
  expect(await G(page, "[b.musicNow, w.extrasShown.singer.length, s.money]")).toEqual([false, 0, 9_400_000]);
  await G(page, "(t.set(13, H(21, 5)), run(0.5), 0)");
  expect(await G(page, "s.money")).toBe(9_700_000);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Dịch vụ quán: tiếng Anh đủ chữ; save cũ có đồ quán trong nhà vẫn mở được", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await start(page, info, 200, true);
  await G(page, "(st.update((d) => { d.cafe = { owned: ['table4', 'table5', 'tranh', 'mo1', 'pastry'], rating: 4.2, ratingDays: 5, waiter: true, party: { day: 12, minute: H(15), accepted: false } }; }), 0)");
  expect(await G(page, "g.getLang()")).toBe("en");
  await G(page, "(g.untranslated.clear(), b.cafePanel.show(), 0)");
  await page.waitForTimeout(400);
  await expect(page.locator('[data-name="Cafe"]')).toContainText("Pastry case");
  await G(page, "(b.cafePanel.close(), b.upgradePanel.show(), 0)");
  await page.waitForTimeout(200);
  await G(page, "(b.upgradePanel.close(), b.ordersPanel.show(), 0)");
  await page.waitForTimeout(400);
  await expect(page.locator('[data-party="offer"]')).toContainText("Birthday party");
  expect(await G(page, "[...g.untranslated]")).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Khách đặc biệt: mọi câu kể và câu nhắc đều có tiếng Anh", async ({ page }, info) => {
  test.setTimeout(240_000);
  await start(page, info, 200, true);
  const left = await G(page, "(() => { const S = Object.values(b.vips.constructor && g.specials ? g.specials : {}); return S.flatMap((p) => p.chapters.flatMap((c) => [c.hint, ...c.lines, ...Object.values(c.indoor ?? {})])).filter((x) => g.tr(x) === x); })()");
  expect(left).toEqual([]);
  expect(await G(page, "Object.keys(g.specials).length")).toBe(3);
});
