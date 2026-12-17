import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.46/0.47 — Quầy pha toàn màn hình kiểu nhìn từ trên: khách trước quầy; giữ tay để rót tới vạch, múc từng muỗng,
// xoay tròn để khuấy, kéo lên xuống để lắc, đưa ly tận tay khách.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, P = b.brewPanel; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const mid = async (page: Page, sel: string) => { const r = (await page.locator(sel).first().boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };

/** Kéo thả thật bằng chuột. */
async function drag(page: Page, from: string, to: string) {
  const a = await mid(page, from), b = await mid(page, to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 20, a.y + 20, { steps: 3 });
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}
/** Giữ tay rót: kéo tới chỗ rót, giữ cho tới khi `until` đúng, rồi buông. */
/** Giữ nút máy cho tới khi `until` đúng, rồi buông. */
async function hold(page: Page, kind: string, until: string) {
  const b = await mid(page, `[data-name="Brew"] [data-hold="${kind}"]`);
  await page.mouse.move(b.x, b.y);
  await page.mouse.down();
  await page.waitForFunction(`(() => { const P = window.__gpv.boot.brewPanel; return ${until}; })()`, null, { timeout: 15_000, polling: 16 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}
async function pour(page: Page, from: string, to: string, until: string) {
  const a = await mid(page, from), b = await mid(page, to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 20, a.y + 20, { steps: 3 });
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.waitForFunction(`(() => { const P = window.__gpv.boot.brewPanel; return ${until}; })()`, null, { timeout: 15_000, polling: 16 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}

test("0.47: quầy pha có máy — xay, ấm siêu tốc, máy pha espresso, đánh sữa, xay đá, dập nắp", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  const panel = page.locator('[data-name="Brew"]');
  const T = (t: string) => `[data-name="Brew"] .bd-tool[data-tool="${t}"]`, S = (s: string) => `[data-name="Brew"] [data-spot="${s}"]`;

  // --- Cà phê sữa cho khách, làm bằng tay thật ---
  await G(page, "(window.__q = null, P.show(b.biz.recipe('sua'), { look: 'chunam', name: 'Chú Năm' }).then((q) => window.__q = q), 0)");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".bs-bubble")).toContainText("cà phê sữa");
  await expect(panel.locator(".bs-who")).toHaveText("Chú Năm");
  // chạm vào đồ rót chỉ cách làm, không tự rót
  await drag(page, T("cup"), S("mat"));
  await page.locator(T("condensed")).click();
  await expect(panel.locator(".brew-verdict")).toContainText("giữ tay để rót");
  expect(await G(page, "P.desk$.vol.condensed ?? 0")).toBe(0);
  await expect(panel.locator(".bs-gmark")).toHaveCount(1);   // vạch cần rót tới
  await pour(page, T("condensed"), S("cup"), "(P.desk$.vol.condensed ?? 0) >= 0.15");
  const c = await G(page, "P.desk$.vol.condensed");
  expect(c).toBeGreaterThan(0.13); expect(c).toBeLessThan(0.18);
  await drag(page, T("phin"), S("cup"));
  // rót nước khi phin chưa có cà phê thì không được
  await drag(page, T("kettle"), S("phin"));
  await expect(panel.locator(".brew-verdict")).toContainText("chưa có cà phê");
  // chưa xay thì chưa có bột
  await drag(page, T("beans"), S("phin"));
  await expect(panel.locator(".brew-verdict")).toContainText("giữ nút máy xay");
  // giữ nút máy xay tới đủ 2 muỗng
  await expect(panel.locator('[data-hold="grind"]')).toHaveClass(/bd-next/);
  await hold(page, "grind", "P.desk$.grounds >= 2");
  const gr = await G(page, "P.desk$.grounds");
  expect(gr).toBeGreaterThan(1.9); expect(gr).toBeLessThan(2.3);
  await expect(panel.locator('[data-count="grounds"]')).toContainText("muỗng");
  await drag(page, T("beans"), S("phin"));
  await drag(page, T("beans"), S("phin"));
  expect(await G(page, "P.desk$.beans")).toBe(2);
  // ấm chưa sôi: gợi ý bấm Đun, chờ sôi rồi mới rót
  await expect(panel.locator(".brew-hint")).toContainText("Bấm nút Đun");
  await expect(panel.locator(".bs-boil")).toHaveClass(/bd-next/);
  await panel.locator(".bs-boil").click();
  await expect(panel.locator(".bs-boil")).toContainText("Đang đun");
  await page.waitForFunction(() => (window as any).__gpv.boot.brewPanel.kettle.t >= 1, null, { timeout: 10_000 });
  await expect(panel.locator(".bs-boil")).toContainText("Đã sôi");
  await pour(page, T("kettle"), S("phin"), "P.desk$.water >= 1");
  await page.waitForTimeout(800);
  expect(await G(page, "P.desk$.drip")).toBeGreaterThan(0.05);
  expect(await G(page, "P.desk$.vol.coffee")).toBeGreaterThan(0);
  await page.screenshot({ path: shot(info, "quay_pha_047") });
  await G(page, "(P.desk$.drip = 0.999, 0)");
  await page.waitForFunction(() => (window as any).__gpv.boot.brewPanel.desk$.drip >= 1);
  await drag(page, `[data-name="Brew"] .bd-glass .bd-tool[data-tool="phin"]`, S("rack"));
  expect(await G(page, "[P.desk$.phin, P.desk$.lifted]")).toEqual(["rack", 1]);
  // khuấy: kéo muỗng vào ly rồi xoay tròn 3 vòng
  const sp = await mid(page, T("spoon")), g = await mid(page, S("cup"));
  await page.mouse.move(sp.x, sp.y); await page.mouse.down();
  await page.mouse.move(g.x, g.y, { steps: 6 });
  for (let i = 0; i <= 36 * 3 + 12; i++) { const a = (i / 36) * Math.PI * 2; await page.mouse.move(g.x + Math.cos(a) * 30, g.y + Math.sin(a) * 30); }
  await page.mouse.up();
  expect(await G(page, "[P.desk$.stirs, P.desk$.mixed]")).toEqual([3, true]);
  await drag(page, T("ice"), S("cup"));
  // dập nắp: kéo ly vào máy dập nắp, giữ cần
  await expect(panel.locator(".brew-hint")).toContainText("máy dập nắp");
  await drag(page, S("cup"), S("seal"));
  expect(await G(page, "P.desk$.inSealer")).toBe(true);
  await hold(page, "seal", "P.desk$.sealed");
  expect(await G(page, "[P.desk$.inSealer, P.desk$.sealed]")).toEqual([false, true]);
  await expect(panel.locator(".bd-glass .bd-lid")).toHaveCount(1);
  await expect(panel.locator(".brew-hint")).toContainText("đưa cho khách");
  await page.screenshot({ path: shot(info, "quay_pha_047_xong") });
  await drag(page, S("cup"), S("tray"));
  await expect(panel.locator(".bs-bubble")).toContainText("Ngon quá");
  await expect(panel.locator(".brew-verdict")).toContainText("Tuyệt hảo");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(3);

  // --- Trà tắc (bình lắc): lắc bằng tay kéo lên xuống; rót quá nhiều trà thì kém ngon ---
  await G(page, "(window.__q = null, P.show(b.biz.recipe('tratac')).then((q) => window.__q = q), 0)");
  await expect(panel.locator(".bs-bubble")).toContainText("lên khay");
  await G(page, "(P.pourExact('tea', 'shaker', 0.5), [1,2,3].forEach(() => P.use('kumquat', 'shaker')), P.use('sugar', 'shaker'), P.use('sugar', 'shaker'), P.use('ice', 'shaker'), 0)");
  const sh = await mid(page, T("shaker"));
  await page.mouse.move(sh.x, sh.y); await page.mouse.down();
  for (let i = 0; i < 12; i++) await page.mouse.move(sh.x, sh.y + (i % 2 ? -60 : 60), { steps: 4 });
  await page.mouse.up();
  expect(await G(page, "P.desk$.shakes")).toBeGreaterThanOrEqual(4);
  await G(page, "(P.desk$.shakes < 5 && P.use('shaker', 'shake'), 0)");
  await G(page, "(P.use('cup', 'mat'), P.pourFor('shaker', 'cup', 3), 0)");
  expect(await G(page, "[P.desk$.shakerIn.length, P.desk$.mixed, P.desk$.ice]")).toEqual([0, true, 4]);
  await G(page, "(P.use('cup', 'seal'), P.holdFor('seal', 1), P.use('cup', 'tray'), 0)");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(3);

  await G(page, "(window.__q = null, P.show(b.biz.recipe('tratac')).then((q) => window.__q = q), 0)");
  await G(page, "(P.pourExact('tea', 'shaker', 0.8), [1,2,3].forEach(() => P.use('kumquat', 'shaker')), P.use('sugar', 'shaker'), P.use('sugar', 'shaker'), P.use('ice', 'shaker'), [1,2,3,4,5].forEach(() => P.use('shaker', 'shake')), P.use('cup', 'mat'), P.pourFor('shaker', 'cup', 3), P.use('cup', 'seal'), P.holdFor('seal', 1), P.use('cup', 'tray'), 0)");
  await expect(panel.locator(".brew-verdict")).toContainText("rót hơi nhiều");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(1);

  // --- Đổ ly làm lại; nhấc phin sớm thì nhạt ---
  await G(page, "(window.__q = null, P.show(b.biz.recipe('den')).then((q) => window.__q = q), 0)");
  await page.waitForTimeout(500);   // chờ bảng mở xong
  await G(page, "(P.use('cup', 'mat'), P.use('beans', 'cup'), 0)");
  await drag(page, S("cup"), S("bin"));
  expect(await G(page, "[P.desk$.cup, P.done.length]")).toEqual([false, 0]);
  await G(page, "(P.use('cup', 'mat'), P.use('phin', 'cup'), P.holdExact('grind', 2), P.use('beans', 'phin'), P.use('beans', 'phin'), P.pourExact('kettle', 'phin', 1), 0)");
  await page.waitForTimeout(600);
  await G(page, "(P.use('phin', 'rack'), P.use('sugar', 'cup'), P.use('ice', 'cup'), P.use('cup', 'seal'), P.holdFor('seal', 1), P.use('cup', 'tray'), 0)");
  await expect(panel.locator(".brew-verdict")).toContainText("nhấc phin sớm");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(2);

  // --- Cà phê đen bằng máy pha: xay, múc vào tay cầm, nén, gắn vào máy, giữ nút Chiết ---
  await G(page, "(window.__q = null, P.show(b.biz.recipe('den'), { look: 'chutu', name: 'Chú Tư' }).then((q) => window.__q = q), 0)");
  await page.waitForTimeout(500);
  await page.locator(".brew-desk .bd-mode").click();   // 0.101.61: mặc định chỉ bày phin, bấm nút để dùng máy pha
  await G(page, "(P.use('cup', 'mat'), P.holdExact('grind', 2), 0)");
  await drag(page, T("beans"), S("pf"));
  await drag(page, T("beans"), S("pf"));
  await expect(panel.locator(".bs-card .brew-steps")).toContainText("Chiết cà phê bằng máy");
  await expect(panel.locator(".brew-hint")).toContainText("cây nén");
  // chưa gắn tay cầm thì máy chưa chiết được
  await panel.locator('[data-hold="shot"]').dispatchEvent("pointerdown");
  await expect(panel.locator(".brew-verdict")).toContainText("Gắn tay cầm");
  await G(page, "window.dispatchEvent(new PointerEvent('pointerup'))");
  await drag(page, T("tamper"), S("pf"));
  await drag(page, T("pf"), S("machine"));
  expect(await G(page, "[P.desk$.pf, P.desk$.pfBeans, P.desk$.tamped, P.byMachine]")).toEqual(["machine", 2, true, true]);
  await hold(page, "shot", "(P.desk$.vol.coffee ?? 0) >= 0.3");
  const sh2 = await G(page, "P.desk$.vol.coffee");
  expect(sh2).toBeGreaterThan(0.28); expect(sh2).toBeLessThan(0.36);
  await G(page, "(P.use('sugar', 'cup'), P.use('ice', 'cup'), P.use('cup', 'seal'), P.holdFor('seal', 1), P.use('cup', 'tray'), 0)");
  await expect(panel.locator(".brew-verdict")).toContainText("Tuyệt hảo");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(3);

  // --- Cacao nóng: giữ nút Đánh sữa cho sữa nóng; quên dập nắp ly lạnh chỉ trừ nhẹ ---
  await G(page, "(window.__q = null, P.show(b.biz.recipe('cacao')).then((q) => window.__q = q), 0)");
  await G(page, "(P.use('cup', 'mat'), 0)");
  expect(await G(page, "P.holdFor('steam', 1)")).toBe(false);   // chưa có sữa
  await G(page, "(P.pourExact('milk', 'cup', 0.45), P.holdExact('steam', 1), 0)");
  await expect(panel.locator(".bd-glass")).toHaveClass(/hot/);
  await G(page, "(P.use('sugar', 'cup'), P.use('sugar', 'cup'), [1,2,3].forEach(() => P.use('spoon', 'cup')), P.pourExact('condensed', 'cup', 0.15), P.use('spoon', 'cup'), P.use('cup', 'tray'), 0)");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(3);

  // --- Trà đào: đá bào phải xay trước; không dập nắp thì còn Ngon ---
  await G(page, "(window.__q = null, P.show(b.biz.recipe('tradao')).then((q) => window.__q = q), 0)");
  await G(page, "(P.pourExact('tea', 'shaker', 0.5), P.use('sugar', 'shaker'), P.use('ice', 'shaker'), [1,2,3,4,5].forEach(() => P.use('shaker', 'shake')), P.use('cup', 'mat'), P.pourFor('shaker', 'cup', 3), P.use('peach', 'cup'), P.use('peach', 'cup'), 0)");
  expect(await G(page, "P.use('crushed', 'cup')")).toBe(false);
  await expect(panel.locator(".brew-verdict")).toContainText("máy xay đá");
  await G(page, "(P.holdExact('crush', 1), P.use('crushed', 'cup'), 0)");
  await expect(panel.locator(".bd-glass .bd-snow")).toHaveCount(1);
  await G(page, "(P.use('cup', 'tray'), 0)");
  await expect(panel.locator(".brew-verdict")).toContainText("chưa dập nắp");
  await expect(panel).toBeHidden({ timeout: 5000 });
  expect(await page.evaluate(() => (window as any).__q)).toBe(2);
  expect(errors, errors.join("\n")).toEqual([]);
});
