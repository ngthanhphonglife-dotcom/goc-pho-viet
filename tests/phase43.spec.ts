import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 43 — Bánh mì trên quầy: nướng bánh (lấy ra lúc vàng giòn), xẻ bằng dao, quệt pa-tê, kẹp chả, đồ chua, rưới tương ớt, gói giấy; ốp la trứng.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, P = b.brewPanel, biz = b.biz, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const mid = async (page: Page, sel: string) => { const r = (await page.locator(sel).first().boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width }; };
async function drag(page: Page, from: string, to: string) {
  const a = await mid(page, from), b = await mid(page, to);
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  await page.mouse.move(a.x + 20, a.y + 20, { steps: 3 });
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.mouse.up(); await page.waitForTimeout(120);
}

test("Phase 43: bánh mì — lò nướng, dao, pa-tê, chả, tương ớt, giấy gói; ốp la trứng", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  const panel = page.locator('[data-name="Brew"]');
  const T = (t: string) => `[data-name="Brew"] .bd-tool[data-tool="${t}"]`, S = (s: string) => `[data-name="Brew"] [data-spot="${s}"]`, LOAF = '[data-name="Brew"] .bm-loaf';

  // --- nguyên liệu mới có sẵn, có bán ở tạp hoá; thực đơn có bánh mì chả 30.000đ, nút "Làm món" ---
  expect(await G(page, "['bread', 'pate', 'cha', 'dochua', 'egg'].map((id) => biz.stock(id))")).toEqual([10, 200, 300, 300, 10]);
  expect(await G(page, "(st.update((d) => { delete d.stock.bread; }), biz.stock('bread'))")).toBe(10);   // ván cũ: tự cấp phần khởi đầu
  await G(page, "(b.stallPanel.show(), 0)");
  await expect(page.locator('[data-name="Stall"] [data-recipe="banhmi"]')).toContainText("30.000");
  await expect(page.locator('[data-brew="banhmi"]')).toHaveText("Làm món");
  await G(page, "(b.stallPanel.close(), 0)");

  // --- bánh mì chả cho khách, làm bằng tay thật ---
  await G(page, "(window.__q = null, P.show(biz.recipe('banhmi'), { look: 'kh_vp1', name: 'Anh văn phòng' }).then((q) => window.__q = q), 0)");
  await page.waitForTimeout(500);
  await expect(panel.locator(".bs-bubble")).toContainText("một ổ bánh mì chả");
  await expect(page.locator(T("bread")).first()).toHaveClass(/bd-next/);
  // chưa có bánh thì chưa xẻ được
  await drag(page, T("knife"), S("board"));
  await expect(panel.locator(".brew-verdict")).toContainText("Chưa có bánh");
  await drag(page, T("bread"), S("oven"));
  expect(await G(page, "P.desk$.bread")).toBe("oven");
  await expect(panel.locator(".brew-hint")).toContainText("Chờ bánh nướng vàng giòn");
  await page.waitForFunction(() => (window as any).__gpv.boot.brewPanel.desk$.toast >= 0.85, null, { timeout: 15_000 });
  await drag(page, LOAF, S("board"));
  const ta = await G(page, "P.desk$.toastAt");
  expect(ta).toBeGreaterThan(0.8); expect(ta).toBeLessThan(1.2);
  // xẻ: kéo dao dọc ổ bánh
  const k = await mid(page, T("knife")), bd = await mid(page, S("board"));
  await page.mouse.move(k.x, k.y); await page.mouse.down();
  await page.mouse.move(bd.x - bd.w * 0.35, bd.y, { steps: 6 });
  await page.mouse.move(bd.x + bd.w * 0.3, bd.y, { steps: 10 });
  await page.mouse.up();
  expect(await G(page, "P.desk$.sliced")).toBe(true);
  // quệt pa-tê: kéo qua lại trên bánh
  const pt = await mid(page, T("pate"));
  await page.mouse.move(pt.x, pt.y); await page.mouse.down();
  await page.mouse.move(bd.x, bd.y, { steps: 6 });
  for (let i = 0; i < 6; i++) await page.mouse.move(bd.x + (i % 2 ? -70 : 70), bd.y, { steps: 4 });
  await page.mouse.up();
  expect(await G(page, "P.desk$.pate")).toBeGreaterThanOrEqual(2);
  await G(page, "(P.desk$.pate > 2 && (P.desk$.pate = 2), 0)");
  for (let i = 0; i < 3; i++) await drag(page, T("cha"), S("board"));
  await drag(page, T("dochua"), S("board"));
  // rưới tương ớt: giữ tay tới vạch
  const sc = await mid(page, T("sauce"));
  await page.mouse.move(sc.x, sc.y); await page.mouse.down();
  await page.mouse.move(sc.x + 20, sc.y + 20, { steps: 3 }); await page.mouse.move(bd.x, bd.y, { steps: 6 });
  await page.waitForFunction(() => (window as any).__gpv.boot.brewPanel.desk$.sauce >= 0.3, null, { timeout: 10_000, polling: 16 });
  await page.mouse.up();
  await page.screenshot({ path: shot(info, "banh_mi") });
  await drag(page, T("paper"), S("board"));
  expect(await G(page, "[P.desk$.cha, P.desk$.dochua, P.desk$.wrapped]")).toEqual([3, 1, true]);
  await expect(panel.locator(".brew-hint")).toContainText("Kéo bánh đưa cho khách");
  await drag(page, LOAF, S("tray"));
  await expect(panel.locator(".brew-verdict")).toContainText("Tuyệt hảo");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(3);

  // --- nướng quá lâu thì cháy; quên gói giấy chỉ trừ nhẹ ---
  await G(page, "(window.__q = null, P.show(biz.recipe('banhmi')).then((q) => window.__q = q), 0)");
  await G(page, "(P.use('bread', 'oven'), P.desk$.toast = 1.6, P.use('bread', 'board'), P.use('knife', 'board'), P.use('pate', 'board'), P.use('pate', 'board'), [1,2,3].forEach(() => P.use('cha', 'board')), P.use('dochua', 'board'), P.pourExact('sauce', 'board', 0.3), P.use('bread', 'tray'), 0)");
  await expect(panel.locator(".brew-verdict")).toContainText("bánh cháy");
  await expect(panel.locator(".brew-verdict")).toContainText("chưa gói giấy");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(1);

  // --- bánh mì ốp la (uy tín Lv.2): nướng bánh và chiên trứng cùng lúc; trứng phải xẻ bánh trước mới cho vào ---
  await G(page, "(st.update((d) => { d.reputation = 40; d.repLevel = 2; }), 0)");
  await G(page, "(window.__q = null, P.show(biz.recipe('banhmitrung')).then((q) => window.__q = q), 0)");
  await page.waitForTimeout(400);
  await drag(page, T("egg"), S("pan"));
  await drag(page, T("bread"), S("oven"));
  expect(await G(page, "[P.desk$.egg, P.desk$.bread]")).toEqual(["pan", "oven"]);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: shot(info, "banh_mi_op_la") });
  await G(page, "(P.desk$.toast = 1, P.desk$.cook = 1, 0)");
  await drag(page, LOAF, S("board"));
  await drag(page, T("pan"), S("board"));
  await expect(panel.locator(".brew-verdict")).toContainText("Xẻ bánh trước");
  await G(page, "(P.use('knife', 'board'), P.use('pate', 'board'), 0)");
  await drag(page, T("pan"), S("board"));
  expect(await G(page, "[P.desk$.egg, P.desk$.cookAt >= 0.9]")).toEqual(["bread", true]);
  await G(page, "(P.use('dochua', 'board'), P.pourExact('sauce', 'board', 0.3), P.use('paper', 'board'), P.use('bread', 'tray'), 0)");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(3);

  // --- trứng chưa chín ---
  await G(page, "(window.__q = null, P.show(biz.recipe('banhmitrung')).then((q) => window.__q = q), 0)");
  await G(page, "(P.use('bread', 'oven'), P.use('egg', 'pan'), P.desk$.toast = 1, P.use('bread', 'board'), P.use('knife', 'board'), P.use('pate', 'board'), P.desk$.cook = 0.3, P.use('pan', 'board'), P.use('dochua', 'board'), P.pourExact('sauce', 'board', 0.3), P.use('paper', 'board'), P.use('bread', 'tray'), 0)");
  await expect(panel.locator(".brew-verdict")).toContainText("trứng còn sống");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(2);
  expect(errors, errors.join("\n")).toEqual([]);
});
