import { expect, test } from "@playwright/test";
import { boot } from "./helpers";

// 0.101.77 — Giáng sinh theo ngày thật (20/12 → 01/01): đèn dây + tuyết trên phố, quà một lần mỗi mùa lễ.
test("Giáng sinh: đèn dây, tuyết, quà một lần", async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.install({ time: new Date("2026-12-24T10:00:00") });
  const errs = await boot(page, undefined, { life: true, zones: true, ...({ xmas: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  const J = <T>(code: string) => page.evaluate(code) as Promise<T>;
  await J(`window.__gpv.boot.applySeason()`);
  expect(await J<string>(`window.__gpv.world.season.deco`)).toBe("xmas");
  expect(await J<number>(`window.__gpv.world.season.petals`)).toBe(0xffffff);
  const s = await J<{ claimed: string[]; money: number }>(`({ claimed: window.__gpv.state.value.seasons.claimed, money: window.__gpv.state.value.money })`);
  expect(s.claimed).toContain("xmas-2026");
  await J(`window.__gpv.boot.applySeason()`);
  expect(await J<number>(`window.__gpv.state.value.money`)).toBe(s.money);   // không nhận lần hai
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "test-results/xmas_street.png" });
  expect(errs).toEqual([]);
});

test("Giáng sinh: ngoài mùa lễ thì không có", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-20T10:00:00") });
  await boot(page, undefined, { life: true, zones: true, ...({ xmas: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  expect(await page.evaluate(`window.__gpv.world.season.deco`)).toBe(null);
});
