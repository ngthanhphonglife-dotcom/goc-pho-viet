import { expect, test } from "@playwright/test";
import { boot } from "./helpers";

// 0.101.74 — cận cảnh khách ở quầy: chào → khách gọi món → nút trả lời → phiếu "Đơn số" → đưa ly → "Cảm ơn!" → khách nhận ly.
test("Trong quán: cận cảnh khách ở quầy (gọi món, đưa ly)", async ({ page }) => {
  test.setTimeout(240_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await boot(page, undefined, { life: true, side: true, cscene: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(`(() => { const g = window.__gpv, w = g.world; w.customers.autoSpawn = false; w.customers.clear(); g.time.set(1, 12 * 60); g.state.update((d) => { d.reputation = 90; d.repLevel = 4; d.money = 9000000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }); g.boot.ui?.setQuestMode?.('mini'); })()`);
  await page.waitForTimeout(2500);
  await page.evaluate(`window.__gpv.boot.toggleInside(true)`);
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true, undefined, { timeout: 40_000 });
  const J = <T>(code: string) => page.evaluate(code) as Promise<T>;
  await J(`(() => { const w = window.__gpv.world; for (let i = 0; i < 400; i++) w.step(0.1); })()`);
  const info = await J<{ uid: number; recipe: string; money: number }>(`(() => { const g = window.__gpv, F = g.boot.floor, x = F.guests.find((q) => q.state === 'order' && q.slot !== undefined); g.boot.biz.addReady(x.recipe, 2); return { uid: x.uid, recipe: x.recipe, money: g.state.value.money }; })()`);
  await J(`void window.__gpv.boot.floorTap(${info.uid})`);
  await page.waitForFunction(() => (window as any).__gpv.boot.counterScene.open);
  await page.waitForFunction(() => (window as any).__gpv.boot.counterScene.state.choices.length === 1, undefined, { timeout: 20_000 });
  const st = await J<{ log: string[]; text: string }>(`window.__gpv.boot.counterScene.state`);
  expect(st.log[0]).toBe("Bạn: Chào mừng quý khách!");
  expect(st.log[1]).toMatch(/^.+: Cho một ly .+ nha!$/);
  await page.screenshot({ path: "test-results/counter_order.png" });
  await page.locator(".cs-choice").tap();
  await page.waitForFunction(() => (window as any).__gpv.boot.counterScene.state.ticket, undefined, { timeout: 5000 });
  expect(await J<string>(`document.querySelector('.cs-t-no').textContent`)).toMatch(/Đơn số 1$/);
  await page.screenshot({ path: "test-results/counter_ticket.png" });
  // phiếu xong → đưa ly: "Mời bạn dùng!" → "Cảm ơn!"
  await page.waitForFunction(() => (window as any).__gpv.boot.counterScene.state.log.some((l: string) => /Mời bạn dùng/.test(l)), undefined, { timeout: 8000 });
  await page.screenshot({ path: "test-results/counter_handoff.png" });
  await page.waitForFunction(() => !(window as any).__gpv.boot.counterScene.open, undefined, { timeout: 8000 });
  // khách nhận ly: rời trạng thái gọi món, tiền tăng
  await page.waitForFunction(([u]) => { const F = (window as any).__gpv.boot.floor; const g = F.guests.find((x: any) => x.uid === u); return !g || g.state !== "order"; }, [info.uid], { timeout: 8000 });
  expect(await J<number>(`window.__gpv.state.value.money`)).toBeGreaterThan(info.money);
  expect(errs).toEqual([]);
});
