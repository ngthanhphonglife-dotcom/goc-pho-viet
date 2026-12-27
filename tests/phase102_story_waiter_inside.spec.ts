import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 102 (0.105.0) — khách đặc biệt kể chuyện và phục vụ Tâm ở trong quán.
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, C = b.counter, K = b.cafe, st = g.state, s = g.state.value, t = g.time; return ${fn}; })()`) as Promise<any>;
async function start(page: Page, safe: Safe, cafe = "{ owned: ['pastry'] }", en = false) {
  const errors = await boot(page, safe, { dream: true, vips: true } as any);
  if (en) {
    await page.evaluate(() => { sessionStorage.setItem("gpv.test.keep", "1"); localStorage.setItem("gpv.settings", JSON.stringify({ ...JSON.parse(localStorage.getItem("gpv.settings") ?? "{}"), lang: "en" })); });
    await page.reload();
    await page.waitForFunction(() => (window as any).__gpv?.screen === "menu", undefined, { timeout: 60_000 });
  }
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, `(() => { st.update((d) => { d.money = 2_000_000; d.reputation = 100; d.repLevel = 3; d.upgrades = { canopy: 2, machine: 2, menu: 2, seats: 2 }; d.tips = ["Counter"]; d.cafe = ${cafe};
    d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; for (const k of Object.keys(d.stock)) d.stock[k] = 600; }); b.vips.enabled = true; C.rate = () => 0; t.forced = "sunny"; t.set(5, 9 * 60); })()`);
  return errors;
}
const enter = async (page: Page) => { await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy); await G(page, "(void b.enterCafe(), 0)"); await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return b.counterPanel.isOpen && !b.fader.busy; }); await G(page, "(C.guests.forEach((x, i) => { C.guests[i] = null; C.trays[i] = null; }), C.onChange(), 0)"); };
const finish = (page: Page, slot: number) => G(page, `(C.trays[${slot}].steps.forEach((x) => { delete x.left; x.done = true; }), C.onChange(), 0)`);
const settled = (page: Page) => expect.poll(() => G(page, "C.waiting.length > 0 && C.waiting.every((x) => x.state === 'wait')"), { timeout: 15_000 }).toBe(true);
async function talk(page: Page) {
  const d = page.locator(".dialogue.open");
  await expect(d).toBeVisible({ timeout: 20_000 });
  let said = "";
  for (let i = 0; i < 30 && await d.isVisible(); i++) {
    said += (await d.textContent()) ?? "";
    const choice = page.locator(".dialogue.open button:visible").first();
    if (await choice.count()) await choice.tap({ timeout: 2000 }).catch(() => {}); else await d.tap({ position: { x: 30, y: 120 }, timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  await expect(page.locator(".dialogue.open")).toHaveCount(0);
  return said;
}

test("Phase 102: Ông Bảy vào quán gọi món ruột, nhận ly rồi nán lại kể chuyện, có thưởng, kể xong mới về", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  await enter(page);
  const v = await G(page, "(() => { const v = C.next(); C.spawn(v); return v; })()");
  expect([v.special, v.face, v.recipe]).toEqual(["ongbay", "ongbay", "den"]);
  await expect(page.locator(".ct-ticket.story")).toContainText("Ông Bảy");
  expect(await G(page, "C.next()?.special ?? null"), "mỗi lúc một người").toBeNull();
  await settled(page);
  const m0 = await G(page, "s.money"), r0 = await G(page, "s.reputation");
  await finish(page, 1);
  await G(page, "(void b.serveCounter(1), 0)");
  await expect(page.locator('.ct-guest[data-state="stay"]')).toHaveCount(1);
  const said = await talk(page);
  expect(said).toContain("Quán của con");   // trong quán thì không nhắc xe cà phê
  await expect.poll(() => G(page, "b.vips.ch('ongbay')")).toBe(1);
  expect(await G(page, "s.money")).toBeGreaterThanOrEqual(m0 + 50_000);
  expect(await G(page, "s.reputation")).toBeGreaterThanOrEqual(r0 + 2);
  await expect.poll(() => G(page, "C.guests.filter(Boolean).length"), { timeout: 15_000 }).toBe(0);
  expect(await G(page, "[b.counterPanel.isOpen, C.next()?.special ?? null]"), "hôm nay kể rồi").toEqual([true, null]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 102: bấm Ra phố lúc khách đang kể thì chờ kể xong; khách đặc biệt bỏ về thì chưa ghé lại ngay", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  await enter(page);
  await G(page, "(C.spawn(C.next()), 0)");
  await settled(page);
  await G(page, "(C.guests[1].patience = 0.01, 0)");
  await expect.poll(() => G(page, "C.guests.filter(Boolean).length"), { timeout: 15_000 }).toBe(0);
  expect(await G(page, "[b.vips.ch('ongbay'), C.next()?.special ?? null]")).toEqual([0, null]);
  await G(page, "(b.specialAway = {}, C.spawn(C.next()), 0)");
  await settled(page);
  await page.locator('[data-ct="out"]').tap();
  expect(await G(page, "C.closing")).toBe(true);
  await finish(page, 1);
  await G(page, "(void b.serveCounter(1), 0)");
  await talk(page);
  await expect.poll(() => G(page, "b.vips.ch('ongbay')")).toBe(1);
  await expect.poll(() => G(page, "b.counterPanel.isOpen"), { timeout: 15_000 }).toBe(false);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 102: Tâm mang ly vừa pha xong, ly pha sẵn và bánh; không pha; trả công một lần mỗi ngày", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe, "{ owned: ['pastry'], waiter: true }");
  await G(page, "(b.vips.enabled = false, 0)");
  await enter(page);
  await expect(page.locator('.ct-mate[data-mate="tam"]')).toContainText("Tâm");
  await expect(page.locator(".ct-waiter")).toBeAttached();
  await G(page, "(C.spawn({ type: 'student', face: 'k9', name: '', recipe: 'sua' }), 0)");
  await settled(page);
  await page.waitForTimeout(2500);
  expect(await G(page, "[C.waiter.phase, C.trays[1].steps.filter((x) => x.done).length, s.cafe.waiterPaid ?? 0]"), "chưa pha thì đứng chờ").toEqual(["idle", 0, 0]);
  const m0 = await G(page, "s.money");
  await finish(page, 1);
  await expect.poll(() => G(page, "C.guests[1] === null || C.guests[1].state === 'leave'"), { timeout: 15_000 }).toBe(true);
  expect(await G(page, "s.cafe.waiterPaid")).toBe(5);
  expect(await G(page, "s.money")).toBeLessThan(m0 - 80_000 + 60_000);
  // bánh: tự lấy trong tủ; ly pha sẵn: lấy trên khay
  await expect.poll(() => G(page, "C.guests.filter(Boolean).length"), { timeout: 15_000 }).toBe(0);
  const m1 = await G(page, "s.money");
  await G(page, "(st.update((d) => { d.ready = [{ recipe: 'den', quality: 3 }]; }), C.spawn({ type: 'student', face: 'k9', name: '', recipe: 'banh' }), C.spawn({ type: 'office', face: 'k7', name: '', recipe: 'den' }), 0)");
  const ready = await G(page, "b.biz.ready.length");
  await expect.poll(() => G(page, "C.trays[1] === null"), { timeout: 20_000 }).toBe(true);
  if (ready) { await expect.poll(() => G(page, "C.trays[0] === null"), { timeout: 20_000 }).toBe(true); expect(await G(page, "b.biz.ready.length")).toBe(ready - 1); }
  expect(ready).toBeGreaterThan(0);
  expect(await G(page, "s.money")).toBeGreaterThan(m1 + 18_000);   // không trả công lần hai
  // cho nghỉ thì biến mất
  await G(page, "(K.setWaiter(false), 0)");
  await expect(page.locator('.ct-mate[data-mate="tam"]')).toHaveCount(0);
  await expect(page.locator(".ct-waiter")).toBeHidden();
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 102: không đủ tiền công thì Tâm nghỉ hôm đó, quầy vẫn bán bình thường", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe, "{ owned: ['pastry'], waiter: true }");
  await G(page, "(b.vips.enabled = false, st.update((d) => { d.money = 10_000; }), 0)");
  await enter(page);
  await G(page, "(C.spawn({ type: 'student', face: 'k9', name: '', recipe: 'sua' }), 0)");
  await settled(page);
  await finish(page, 1);
  await expect.poll(() => G(page, "C.waiter"), { timeout: 15_000 }).toBeNull();
  expect(await G(page, "[C.guests[1].state, s.money]")).toEqual(["wait", 10_000]);
  await page.locator(".ct-tray").nth(1).tap();
  await expect.poll(() => G(page, "s.money")).toBeGreaterThan(10_000);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 102: chữ trong quán có đủ tiếng Anh", async ({ page }, info) => {
  await start(page, info.project.metadata?.safe as Safe, "{ owned: ['pastry'], waiter: true }", true);
  await enter(page);
  await G(page, "(C.spawn(C.next()), C.spawn({ type: 'student', face: 'k9', name: '', recipe: 'banh' }), 0)");
  await expect(page.locator('.ct-mate[data-mate="tam"]')).toContainText("Bringing", { timeout: 15_000 });
  await settled(page);
  expect(await G(page, "[...g.untranslated].filter((x) => x !== 'Tâm')"), "tên riêng thì giữ nguyên").toEqual([]);
});
