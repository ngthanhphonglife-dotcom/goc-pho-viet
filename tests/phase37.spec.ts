import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 37 — Phát triển thương hiệu: độ nhận biết, bảng hiệu, ly in tên, khách quen theo thương hiệu, tin đồn tốt / xấu.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, B = b.brand, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 37: thương hiệu — độ nhận biết, tiếng tăm, tin đồn, bảng hiệu, ly in tên, khách đông hơn", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { hud: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  const panel = page.locator('[data-name="Brand"]');

  // --- ván mới: chưa ai biết quán ---
  expect(await G(page, "[B.awareness, B.regulars, B.buzzLabel, B.rateMul, b.rateParts().length, b.rateParts()[9]]")).toEqual([0, 0, "normal", 1, 11, 1]);

  // --- bán hàng: khách vừa ý làm độ nhận biết và tiếng tăm tăng; ly in tên cộng thêm ---
  await G(page, "(() => { for (let i = 0; i < 50; i++) B.onSale('happy'); })()");
  const a1 = await G(page, "[B.data.aw, B.data.buzz]");
  expect(a1[0]).toBeCloseTo(5, 5);   // 0.40.1: 0,1 mỗi khách vừa ý
  expect(a1[1]).toBeCloseTo(25, 5);
  await G(page, "st.update({ money: 2_000_000 })");
  expect(await G(page, "[B.buyCups(), B.data.cups, s.money]")).toEqual([true, 100, 1_850_000]);
  expect(await G(page, "[B.onSale('okay'), B.data.cups, B.data.used]")).toEqual([true, 99, 1]);
  expect(await G(page, "B.rateMul")).toBeGreaterThan(1.04);   // 0.41.0: độ nhận biết tăng chậm hơn

  // --- sang ngày mới: tiếng tăm tốt → tin đồn tốt, thêm người biết quán ---
  const notes: string[] = await G(page, "B.onNewDay(2, () => 0.1)");
  expect(notes.join("|")).toContain("Tin đồn tốt về quán");
  expect(await G(page, "[B.data.rumor.good, B.data.goodRumors]")).toEqual([true, 1]);
  // 0.40.1: tin đồn tốt không lặp lại mỗi sáng — cách nhau ít nhất 4 ngày
  expect(await G(page, "(() => { const d = B.data; const k = d.buzz; st.update((x) => { x.brand.buzz = 30; }); const n = B.onNewDay(3, () => 0.1); st.update((x) => { x.brand.buzz = k; }); return n; })()")).toEqual([]);

  // --- khách bỏ đi nhiều → bị chê → tin đồn xấu, mất bớt người biết quán ---
  const aw0 = await G(page, "B.data.aw");
  await G(page, "(() => { for (let i = 0; i < 12; i++) B.onLost(); })()");
  expect(await G(page, "B.buzzLabel")).toBe("bad");
  const bad: string[] = await G(page, "B.onNewDay(3, () => 0.1)");
  expect(bad.join("|")).toContain("Tin đồn không hay về quán");
  expect(await G(page, "B.data.aw")).toBeLessThan(aw0);
  expect(await G(page, "B.rateMul")).toBeLessThan(await G(page, "1 + B.data.aw / 100 * 0.15"));

  // --- bảng hiệu: bảng gỗ (Lv.1) rồi hộp đèn (cần Lv.3); hiện trên mái che với tên quán ---
  await G(page, "b.openBrand()");
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-brand="buy-sign"]')).toBeEnabled();
  await panel.locator('[data-brand="buy-sign"]').tap();
  expect(await G(page, "[B.data.sign, s.money, w.brandSignShown.tier, w.brandSignShown.visible, w.brandSignShown.label.length > 0]")).toEqual([1, 1_550_000, 1, true, true]);
  expect(await G(page, "B.signBlocked(1)")).toBe("Cần uy tín Lv.3");
  await G(page, "st.update({ reputation: 120, repLevel: 3, money: 2_000_000 })");
  await G(page, "b.brandPanel.show()");
  await panel.locator('[data-brand="buy-sign"]').tap();
  expect(await G(page, "[B.data.sign, w.brandSignShown.tier, B.nextSign()]")).toEqual([2, 2, null]);
  await page.screenshot({ path: shot(info, "thuong_hieu") });

  // --- mỗi sáng bảng hiệu làm người đi ngang nhớ tên; không bán gì thì độ nhận biết phai dần ---
  const before = await G(page, "B.data.aw");
  await G(page, "B.onNewDay(4, () => 0.99)");
  expect(await G(page, "B.data.aw")).toBeCloseTo(before * 0.97 + 1.2, 5);

  // --- mở từ bảng Uy tín ---
  await G(page, "(b.brandPanel.close(), b.reputationPanel.show(s))");
  await page.locator('[data-name="Reputation"] [data-panel="brand"]').tap();
  await expect(panel).toBeVisible();
  // --- lưu lại cùng ván ---
  expect(await G(page, "[s.brand.sign, s.brand.cups]")).toEqual([2, 99]);
  expect(errors).toEqual([]);
});
