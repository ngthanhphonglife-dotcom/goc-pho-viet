import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.44 — Pha chế như ngoài đời: mỗi món một trình tự; xúc / vắt / thả đá / khuấy / lắc đúng số lần, giữ để rót tới vạch, chờ phin đúng lúc.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, P = b.brewPanel; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("0.44: pha chế theo thao tác thật của từng món", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  const panel = page.locator('[data-name="Brew"]');

  // --- mọi món đều có trình tự thao tác thật ---
  expect(await G(page, "b.biz.menu.every((r) => r.steps.length === 4 && r.steps.every((s) => ['count', 'hold', 'wait'].includes(s.kind)))")).toBe(true);

  // --- Cà phê đen: xúc 2 muỗng → rót nước sôi tới vạch → nhấc phin quá sớm → thả 4 viên đá ---
  await G(page, "(void P.show(b.biz.recipe('den')), 0)");
  await expect(panel).toBeVisible();
  expect(await G(page, "[P.state.kind, P.state.step]")).toEqual(["count", 0]);
  await expect(panel.locator(".brew-task")).toContainText("2 muỗng");
  await panel.locator('[data-panel="hit"]').tap();
  await panel.locator('[data-panel="hit"]').tap();
  await expect(panel.locator(".brew-count")).toContainText("2 / 2");
  await panel.locator('[data-panel="done"]').tap();
  expect(await G(page, "[P.state.score, P.state.step, P.state.kind]")).toEqual([2, 1, "hold"]);
  await expect(panel.locator('[data-panel="done"]')).toBeHidden();

  // giữ để rót: mực nước dâng khi giữ tay
  const btn = panel.locator('[data-panel="hit"]');
  const box = (await btn.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(900);
  expect(await G(page, "[P.holding, P.pos > 0.05]")).toEqual([true, true]);
  await page.screenshot({ path: shot(info, "pha_che_rot") });
  await G(page, "(P.setLevel(0.7), 0)");   // mực nước tới vạch thì buông tay
  await page.mouse.up();
  await page.waitForTimeout(300);
  expect(await G(page, "[P.state.score, P.state.step, P.state.kind]")).toEqual([4, 2, "wait"]);

  // chờ phin: nhấc quá sớm thì nhạt (0 điểm)
  await G(page, "(P.setLevel(0.3), P.confirm(), 0)");
  await expect(panel.locator(".brew-verdict")).toContainText("sớm quá");
  expect(await G(page, "[P.state.score, P.state.kind]")).toEqual([4, "count"]);

  // thả đá: 5 viên (dư 1) → được, chưa chuẩn
  for (let i = 0; i < 5; i++) await G(page, "(P.tap(), 0)");
  const q = await G(page, "new Promise((res) => { const s = P.state.score; P.confirm(); res(s); })");
  expect(q).toBe(4);
  await expect(panel).toBeHidden();

  // --- Trà tắc: rót trà, vắt 3 quả, 2 muỗng đường, lắc 6 lần → Tuyệt hảo ---
  const best = await G(page, `(async () => { const done = P.show(b.biz.recipe('tratac'));
    P.setLevel(0.6); P.confirm();
    for (let i = 0; i < 3; i++) P.tap(); P.confirm();
    for (let i = 0; i < 2; i++) P.tap(); P.confirm();
    for (let i = 0; i < 6; i++) P.tap(); P.confirm();
    return await done; })()`);
  expect(best).toBe(3);

  // --- test cũ vẫn chạy: đặt debugPos rồi hit() ---
  expect(await G(page, `(async () => { P.debugPos = 0.5; const done = P.show(b.biz.recipe('sua')); for (let i = 0; i < 4; i++) P.hit(); P.debugPos = null; return await done; })()`)).toBe(3);
  expect(errors).toEqual([]);
});
