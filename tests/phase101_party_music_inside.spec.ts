import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 101 (0.104.0) — đêm nhạc và tiệc sinh nhật ở trong quán.
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, C = b.counter, K = b.cafe, st = g.state, s = g.state.value, t = g.time; return ${fn}; })()`) as Promise<any>;
async function start(page: Page, safe: Safe) {
  const errors = await boot(page, safe, { dream: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, `(() => { st.update((d) => { d.money = 2_000_000; d.reputation = 186; d.repLevel = 4; d.upgrades = { canopy: 2, machine: 2, menu: 2, seats: 2 }; d.tips = ["Counter"]; d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; for (const k of Object.keys(d.stock)) d.stock[k] = 600; });
    C.rate = () => 0; t.forced = "sunny"; })()`);
  return errors;
}
const enter = async (page: Page) => { await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy); await G(page, "(void b.enterCafe(), 0)"); await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return b.counterPanel.isOpen && !b.fader.busy; }); };
const party = (page: Page, minute: number, accepted: boolean) => G(page, `(st.update((d) => { (d.cafe ??= { owned: [] }).party = { day: d.day, minute: ${minute}, accepted: ${accepted} }; }), 0)`);
/** Pha xong và đưa ly của một chỗ (đi đúng đường của người chơi). */
const serveAll = (page: Page) => page.evaluate(async () => {
  const b = (window as any).__gpv.boot, C = b.counter;
  for (const i of [0, 1, 2]) { const t = C.trays[i]; if (!t || C.guests[i].state !== "wait") continue; for (const s of t.steps) { delete s.left; s.done = true; } await b.serveCounter(i); }
});

test("Phase 101: nhận tiệc ngay trong quán, bốn bạn vào ba chỗ rồi tới lượt, phục vụ đủ thì có thưởng", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  await G(page, "(t.set(5, 13 * 60), 0)");
  await party(page, 14 * 60, false);
  await enter(page);
  const chip = page.locator('.ct-event[data-event="offer"]');
  await expect(chip).toContainText("Tiệc 4 người");
  await chip.tap();
  await expect(page.locator('.ct-event[data-event="party"]')).toContainText("Lúc 14:00");
  expect(await G(page, "K.party.accepted")).toBe(true);
  await G(page, "(t.set(5, 14 * 60 + 1), 0)");
  await expect.poll(() => G(page, "C.waiting.filter((g) => g.party).length"), { timeout: 15_000 }).toBe(3);
  expect(await G(page, "[K.party.started, C.partyLeft]")).toEqual([true, 4]);
  await expect(page.locator('.ct-fest[data-fest="party"] img')).toHaveCount(4);
  await expect(page.locator(".ct-ticket em.party").first()).toHaveText("Sinh nhật");
  const m0 = await G(page, "s.money"), r0 = await G(page, "s.reputation");
  await expect.poll(async () => { await serveAll(page); return G(page, "K.party.done ?? null"); }, { timeout: 30_000 }).toBe("ok");
  expect(await G(page, "K.party.served")).toBe(4);
  expect(await G(page, "s.money")).toBeGreaterThan(m0 + 150_000);
  expect(await G(page, "s.reputation")).toBeGreaterThanOrEqual(r0 + 3);
  await expect(page.locator('.ct-event[data-event="party"]')).toHaveCount(0);
  await page.waitForTimeout(1500);
  expect(await G(page, "C.partyLeft")).toBe(0);   // không tới lại lần nữa
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 101: đang tiệc mà ra phố thì không tính khách bỏ về; một bạn chờ quá lâu thì tiệc hỏng", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  await G(page, "(t.set(5, 14 * 60 + 1), 0)");
  await party(page, 14 * 60, true);
  await enter(page);
  await expect.poll(() => G(page, "C.waiting.length"), { timeout: 15_000 }).toBe(3);
  const lost = await G(page, "s.today?.lost ?? 0");
  await page.locator('[data-ct="out"]').tap();
  expect(await G(page, "C.closing")).toBe(true);
  await page.locator('[data-ct="out"]').tap();
  await page.waitForFunction(() => !(window as any).__gpv.boot.counterPanel.isOpen && !(window as any).__gpv.boot.fader.busy);
  expect(await G(page, "[s.today?.lost ?? 0, K.party.done ?? null]")).toEqual([lost, null]);
  await enter(page);
  await expect.poll(() => G(page, "C.waiting.length"), { timeout: 15_000 }).toBe(3);   // vào lại thì cả nhóm vào theo
  await G(page, "(C.waiting[0].patience = 0.01, 0)");
  await expect.poll(() => G(page, "K.party.done ?? null"), { timeout: 10_000 }).toBe("fail");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 101: đêm nhạc trong quán hát cả khi mưa, có người hát, không trả lại tiền", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  await G(page, '(st.update((d) => { (d.cafe ??= { owned: [] }).music = 5; d.cafe.musicPlayed = false; }), t.set(5, 18 * 60 + 5), t.forced = "heavyRain", 0)');
  await expect.poll(() => G(page, "b.musicNow")).toBe(false);   // ngoài phố mưa thì nghỉ
  await enter(page);
  await expect.poll(() => G(page, "b.musicNow")).toBe(true);
  await expect(page.locator(".ct-singer")).toBeVisible();
  await expect(page.locator('.ct-event[data-event="music"]')).toContainText("Tới 21:00");
  expect(await G(page, "b.stageLevel")).toBeGreaterThan(0.5);
  await expect.poll(() => G(page, "s.cafe.musicPlayed")).toBe(true);
  await G(page, "(t.set(5, 21 * 60 + 1), 0)");
  await expect(page.locator(".ct-singer")).toBeHidden();
  expect(await G(page, "s.money")).toBe(2_000_000);
  expect(errors, errors.join("\n")).toEqual([]);
});
