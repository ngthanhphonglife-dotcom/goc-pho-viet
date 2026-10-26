import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 62 — Cân bằng lại: ba con đường chương 2 cân nhau hơn (sống chậm: ly ngon được tip thêm 1.000đ; về quê: 300.000đ mỗi tuần).
// Bán thật một ly ngon cho khách đứng quầy, so tiền tip lúc chưa chọn đường và lúc đã chọn "sống chậm".

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, biz = b.biz, t = g.time, st = g.state, s = g.state.value, C = b.ch2; const H = (h, m = 0) => h * 60 + m;
  return ${fn}; })()`) as Promise<any>;

async function sellOne(page: Page): Promise<number> {
  const before = await G(page, "s.today?.tips ?? 0");
  const uid = await G(page, "cs.spawn('casual', 'den', false, { x: 1720 + cs.dx, y: 1592 }).uid");
  await page.waitForFunction((u) => (window as any).__gpv.world.customers.front?.uid === u, uid);
  await G(page, `(cs.front.patience = cs.front.max, biz.addReady('den', 3), b.serveReady(${uid}), 0)`);
  await page.waitForFunction((b0) => ((window as any).__gpv.state.value.today?.tips ?? 0) > b0, before);
  return (await G(page, "s.today.tips")) - before;
}

test("Phase 62: con đường sống chậm — ly ngon được tip thêm; về quê 300.000đ mỗi tuần", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true, ch2: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(g.dialogue.close(), t.set(3, H(9)), 0)");

  expect(await G(page, "C.tipBonus()")).toBe(0);
  const plain = await sellOne(page);
  await G(page, "(C.choose('slow', 3), 0)");
  expect(await G(page, "[C.tipBonus(), C.patienceMul(), C.rateMul()]")).toEqual([1000, 1.15, 1]);
  const slow = await sellOne(page);
  console.log("TIP", JSON.stringify({ plain, slow }));
  expect(slow - plain).toBe(1000);

  // các đường khác không được tip thêm; về quê gửi lên 300.000đ
  await G(page, "(st.update((d) => { d.ch2.path = 'home'; d.ch2.paidWeek = 0; }), 0)");
  expect(await G(page, "[C.tipBonus(), C.weekly(8)?.amount]")).toEqual([0, 300_000]);
  await G(page, "(st.update((d) => { d.ch2.path = 'chain'; d.ch2.paidWeek = 0; }), 0)");
  expect(await G(page, "[C.tipBonus(), C.weekly(15)?.amount, C.rateMul()]")).toEqual([0, 400_000, 1.08]);

  // màn kết ghi rõ tác dụng của đường sống chậm
  await G(page, "(st.update((d) => { d.ch2.path = 'slow'; }), b.ch2Ending(false), 0)");
  await expect(page.locator('[data-ch2="effect"]')).toContainText("tip thêm 1.000");
  expect(errors, errors.join("\n")).toEqual([]);
});
