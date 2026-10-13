import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.45 — Quầy pha kéo thả: lấy ly, đặt phin, xúc cà phê, rót nước sôi, chờ nhỏ giọt, nhấc phin, thêm đá, đặt lên khay.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, P = b.brewPanel; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

/** Kéo thả thật bằng chuột: từ món trên quầy tới chỗ đặt. */
async function drag(page: Page, from: string, to: string) {
  const a = (await page.locator(from).first().boundingBox())!, b = (await page.locator(to).first().boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 + 20, a.y + a.height / 2 + 20, { steps: 3 });
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}

test("0.45: quầy pha kéo thả", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  const panel = page.locator('[data-name="Brew"]');
  const T = (t: string) => `[data-name="Brew"] .bd-tool[data-tool="${t}"]`, S = (s: string) => `[data-name="Brew"] [data-spot="${s}"]`;

  // --- Cà phê đen làm đúng bằng kéo thả thật ---
  await G(page, "(void P.show(b.biz.recipe('den')), 0)");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".brew-hint")).toContainText("Lấy một ly");
  await expect(page.locator(T("cup"))).toHaveClass(/bd-next/);
  await drag(page, T("cup"), S("mat"));
  expect(await G(page, "P.desk$.cup")).toBe(true);
  await drag(page, T("phin"), S("cup"));
  expect(await G(page, "P.desk$.phin")).toBe("cup");
  // không cho rót nước khi phin chưa có cà phê
  await drag(page, T("kettle"), S("phin"));
  await expect(panel.locator(".brew-verdict")).toContainText("chưa có cà phê");
  await drag(page, T("beans"), S("phin"));
  await G(page, "(P.tapTool('beans'), 0)");                   // chạm cũng được
  await drag(page, T("kettle"), S("phin"));
  expect(await G(page, "[P.desk$.beans, P.desk$.water]")).toEqual([2, true]);
  await page.waitForTimeout(1200);
  expect(await G(page, "P.desk$.drip")).toBeGreaterThan(0.05);
  await page.screenshot({ path: shot(info, "quay_pha") });
  // chưa nhấc phin thì chưa giao được
  await G(page, "(P.use('cup', 'tray'), 0)");
  await expect(panel.locator(".brew-verdict")).toContainText("Nhấc phin");
  await G(page, "(P.desk$.drip = 1, 0)");                     // chờ nhỏ giọt xong
  await drag(page, T("phin"), S("rack"));
  expect(await G(page, "[P.desk$.phin, P.desk$.cupIn]")).toEqual(["rack", ["coffee"]]);
  await G(page, "(P.tapTool('sugar'), P.tapTool('ice'), 0)");
  await page.screenshot({ path: shot(info, "quay_pha_xong") });
  const done = page.evaluate(() => new Promise((res) => { const P = (window as any).__gpv.boot.brewPanel; const iv = setInterval(() => { if (!P.state.open) { clearInterval(iv); res(P.state.score); } }, 50); }));
  await drag(page, S("cup"), S("tray"));   // kéo chính cái ly trên thảm ra khay
  await expect(panel.locator(".brew-verdict")).toContainText("Tuyệt hảo");
  expect(await done).toBe(8);

  // --- Trà tắc: quên đường, nhấc sai thứ tự → kém hơn ---
  const q2 = await G(page, `(async () => { const done = P.show(b.biz.recipe('tratac'));
    P.use('tea', 'shaker'); for (let i = 0; i < 3; i++) P.use('kumquat', 'shaker'); P.use('ice', 'shaker'); for (let i = 0; i < 5; i++) P.use('shaker', 'shake');
    P.use('cup', 'mat'); P.use('shaker', 'cup'); P.use('cup', 'tray'); return await done; })()`);
  expect(q2).toBe(1);   // quên hẳn đường → Tạm được
  // --- nhấc phin quá sớm thì nhạt (được, không tuyệt hảo) ---
  const q3 = await G(page, `(async () => { const done = P.show(b.biz.recipe('den'));
    P.use('cup', 'mat'); P.use('phin', 'cup'); P.use('beans', 'phin'); P.use('beans', 'phin'); P.use('kettle', 'phin'); P.desk$.drip = 0.4; P.use('phin', 'rack');
    P.use('sugar', 'cup'); P.use('ice', 'cup'); P.use('cup', 'tray'); return await done; })()`);
  expect(q3).toBe(2);

  // --- cách thử cũ (debugPos + hit) vẫn chạy cho các bài kiểm tra trước ---
  expect(await G(page, `(async () => { P.debugPos = 0.5; const done = P.show(b.biz.recipe('sua')); for (let i = 0; i < 4; i++) P.hit(); P.debugPos = null; return await done; })()`)).toBe(3);
  expect(errors).toEqual([]);
});
