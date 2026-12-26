import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 98 — bán trong quán, đứng sau quầy: vào / ra, ba khách ba mâm, pha song song, tiền và kho đúng.
const start = async (page: Page, safe: Safe, extra: object = {}) => {
  const errors = await boot(page, safe, { life: true, ...({ dream: true, ...extra } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(() => {
    const g = (window as any).__gpv, b = g.boot;
    g.state.update((d: any) => { d.money = 1_000_000; d.reputation = 60; d.repLevel = 2; d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; for (const k of Object.keys(d.stock)) d.stock[k] = 600; });
    g.time.set(5, 640);
    b.counter.rate = () => 0;   // khách do test gọi vào
  });
  return errors;
};
const enter = async (page: Page) => { await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy); await page.evaluate(() => (window as any).__gpv.boot.enterCafe()); await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return b.counterPanel.isOpen && !b.fader.busy; }); };
const guest = (page: Page, recipe: string, face = "k12", extra: object = {}) => page.evaluate(([recipe, face, extra]) => { const g = (window as any).__gpv.boot.counter.spawn({ type: "student", face, name: "", recipe, ...(extra as object) }); return g?.slot ?? null; }, [recipe, face, extra] as const);
const tap = (page: Page, st: string) => page.locator(`.ct-st[data-st="${st}"]`).tap();

test("Phase 98: vào quán từ bảng mặt bằng, pha một ly cà phê sữa, khách trả tiền, ra phố", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  await page.evaluate(() => (window as any).__gpv.boot.dreamPanel.show());
  await page.locator('[data-dream="enter"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.boot.counterPanel.isOpen && !(window as any).__gpv.boot.fader.busy);
  await expect(page.locator(".ct-idle")).toBeVisible();
  expect(await page.evaluate(() => (window as any).__gpv.world.covered)).toBe(true);

  const slot = await guest(page, "sua");
  expect(slot).toBe(1);
  await expect(page.locator(".ct-ticket b")).toHaveText("Cà phê sữa");
  const before = await page.evaluate(() => { const s = (window as any).__gpv.state.value; return { money: s.money, beans: s.stock.beans, cup: s.stock.cup, day: s.minuteOfDay }; });
  await tap(page, "phin");                                         // chưa lấy ly: không nhận
  expect(await page.evaluate(() => (window as any).__gpv.boot.counter.trays[1].steps.some((s: any) => s.done || s.left !== undefined))).toBe(false);
  for (const st of ["cup", "condensed", "espresso", "ice"]) await tap(page, st);
  await page.waitForFunction(() => (window as any).__gpv.boot.counter.done(1), null, { timeout: 30_000 });
  await expect(page.locator('.ct-tray[data-slot="1"] .ct-name')).toHaveText("Đưa khách");
  await page.locator('.ct-tray[data-slot="1"]').tap();
  const after = await page.evaluate(() => { const s = (window as any).__gpv.state.value; return { money: s.money, beans: s.stock.beans, cup: s.stock.cup, cups: s.today.cups }; });
  expect(after.money).toBeGreaterThanOrEqual(before.money + 25_000);
  expect([before.beans - after.beans, before.cup - after.cup, after.cups]).toEqual([20, 1, 1]);
  await page.waitForFunction(() => (window as any).__gpv.boot.counter.guests.every((g: any) => !g), null, { timeout: 30_000 });
  expect(await page.evaluate(() => (window as any).__gpv.state.value.minuteOfDay)).toBeGreaterThan(before.day);   // trong quán giờ vẫn chạy

  await page.locator('[data-ct="out"]').tap();
  await page.waitForFunction(() => !(window as any).__gpv.boot.counterPanel.isOpen);
  expect(await page.evaluate(() => (window as any).__gpv.world.covered)).toBe(false);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 98: ba khách một lúc, chạm đồ mâm khác cần thì tự chuyển mâm, làm nhầm thì kém ngon, đổ ly làm lại", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  await enter(page);
  expect([await guest(page, "tratac", "k13"), await guest(page, "den", "k16"), await guest(page, "sua", "kh_hs1"), await guest(page, "sua")]).toEqual([1, 0, 2, null]);
  await expect(page.locator(".ct-guest")).toHaveCount(3);
  const c = (js: string) => page.evaluate((js) => new Function("C", "return " + js)((window as any).__gpv.boot.counter), js);
  expect(await c("C.sel")).toBe(1);
  await tap(page, "cup"); await tap(page, "condensed");            // mâm trà tắc không cần sữa đặc: chuyển sang mâm cà phê sữa, nhưng chưa có ly
  expect(await c("C.sel")).toBe(2);
  await tap(page, "cup"); await tap(page, "condensed");
  expect(await c("C.trays[2].steps.filter((s) => s.done).map((s) => s.st)")).toEqual(["cup", "condensed"]);
  await page.locator('.ct-tray[data-slot="1"]').tap();
  await tap(page, "shaker");                                       // chưa đủ đồ thì chưa lắc
  expect(await c("C.trays[1].steps.find((s) => s.st === 'shaker').left ?? null")).toBeNull();
  for (const st of ["tea", "kumquat", "sugar", "ice", "shaker"]) await tap(page, st);
  await page.waitForFunction(() => (window as any).__gpv.boot.counter.done(1), null, { timeout: 30_000 });
  expect(await c("C.quality(1)")).toBe(3);
  await page.locator('.ct-tray[data-slot="0"]').tap();
  await tap(page, "cup"); await page.evaluate(() => (window as any).__gpv.boot.counter.discard(0));
  expect(await c("C.trays[0].steps.some((s) => s.done)")).toBe(false);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 98: khách chờ quá lâu thì bỏ về; còn khách mà bấm Ra phố thì phục vụ nốt, chạm lần nữa mới ra luôn; khách ở xe theo vào quán", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  await page.evaluate(() => { const cs = (window as any).__gpv.world.customers; const c = cs.spawn("office", "den"); c.c.wx = 1882; });
  await enter(page);
  expect(await page.evaluate(() => { const b = (window as any).__gpv.boot; return [b.counter.waiting.map((g: any) => g.recipe), b.world.customers.queue.length]; })).toEqual([["den"], 0]);
  await page.evaluate(() => { const g = (window as any).__gpv.boot.counter.guests[1]; g.state = "wait"; g.patience = 0.05; });
  await page.waitForFunction(() => (window as any).__gpv.state.value.today?.lost === 1, null, { timeout: 20_000 });
  await page.waitForFunction(() => !(window as any).__gpv.boot.counter.guests[1], null, { timeout: 20_000 });
  await guest(page, "sua");
  await page.locator('[data-ct="out"]').tap();
  await expect(page.locator('[data-ct="out"]')).toHaveText("Ra luôn");
  expect(await page.evaluate(() => (window as any).__gpv.boot.counterPanel.isOpen)).toBe(true);
  await page.locator('[data-ct="out"]').tap();
  await page.waitForFunction(() => !(window as any).__gpv.boot.counterPanel.isOpen);
  expect(await page.evaluate(() => (window as any).__gpv.state.value.today.lost)).toBe(2);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 98: mọi món đều có bước ở quầy, khách tự vào chỉ gọi món còn đủ nguyên liệu, hết ngày thì quán đóng", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  const bad = await page.evaluate(() => { const b = (window as any).__gpv.boot, out: string[] = []; for (const r of b.biz.menu) { const s = b.counter.stepsFor(r).map((x: any) => x.st); if (!s.length || s.length > 7 || (s[0] !== "cup" && s[0] !== "cake") || new Set(s).size !== s.length) out.push(r.id + ":" + s); } return out; });
  expect(bad).toEqual([]);
  await enter(page);
  const got = await page.evaluate(() => {
    const g = (window as any).__gpv, b = g.boot, seen = new Set<string>();
    g.state.update((d: any) => { for (const k of Object.keys(d.stock)) d.stock[k] = 0; d.stock.tea = 60; d.stock.kumquat = 60; d.stock.sugar = 60; d.stock.ice = 60; d.stock.cup = 2; });
    for (let i = 0; i < 60; i++) { const v = b.nextVisit(); if (v) seen.add(v.recipe); }
    b.counter.spawn({ type: "student", face: "k12", name: "", recipe: "tratac" }); b.counter.spawn({ type: "student", face: "k13", name: "", recipe: "tratac" });
    return { seen: [...seen], third: b.nextVisit() };   // hai ly đã hứa hết hai khách trước: khách thứ ba không vào nữa
  });
  expect(got.seen).toEqual(["tratac"]);
  expect(got.third).toBeNull();
  await page.evaluate(() => { void (window as any).__gpv.boot.daySummary(true); });
  await page.waitForFunction(() => !(window as any).__gpv.boot.counterPanel.isOpen && (window as any).__gpv.boot.summaryPanel.isOpen);
  expect(errors, errors.join("\n")).toEqual([]);
});
