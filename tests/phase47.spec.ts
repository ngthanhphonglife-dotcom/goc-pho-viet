import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 47 — Thời tiết lớn: bão, ngập nước, nắng nóng gay gắt. Bản tin báo trước, chuẩn bị, thiệt hại khi không chuẩn bị, hàng xóm giúp nhau.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, B = b.big, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 20) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const ev = (page: Page) => page.locator('[data-name="Event"]');

test("Phase 47: bão, ngập, nắng nóng — báo trước, chuẩn bị, hậu quả, hàng xóm giúp nhau", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, events: true, ...({ bigwx: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);

  // --- lịch thời tiết lớn: cố định, bắt đầu từ ngày 5, cách nhau ít nhất 6 ngày, bão kéo theo ngập sáng hôm sau ---
  const sched = await G(page, "(() => { const out = []; for (let d = 1; d <= 60; d++) { const k = B.on(d); if (k) out.push([d, k]); } return out; })()");
  expect(sched.length).toBeGreaterThanOrEqual(5);
  expect(sched[0][0]).toBeGreaterThanOrEqual(5);
  for (let i = 0; i < sched.length; i++) {
    if (sched[i][1] === "bao") expect(sched[i + 1]).toEqual([sched[i][0] + 1, "ngap"]);
    if (i && !(sched[i - 1][1] === "bao" && sched[i][1] === "ngap")) expect(sched[i][0] - sched[i - 1][0]).toBeGreaterThanOrEqual(6);
  }
  expect(await G(page, "(() => { const a = []; for (let d = 1; d <= 60; d++) a.push(B.on(d)); return JSON.stringify(a); })()")).toBe(JSON.stringify(sched.reduce((a: any[], [d, k]: any) => (a[d - 1] = k, a), Array(60).fill(null))));

  // --- bản tin báo trước 2 ngày: toast, dấu "!" trên ô thời tiết ---
  for (let d = 2; d <= 12; d++) await G(page, `(B.force(${d}, 'none'), 0)`);
  await G(page, "(B.force(3, 'bao'), t.set(1, H(8)), 0)");
  await expect(page.locator(".toast")).toContainText("Bản tin thời tiết: Bão vào chiều tối ngày 3");
  await expect(page.locator('[data-action="weather"]')).toHaveClass(/alert/);
  await page.locator('[data-action="weather"]').tap();
  const fc = page.locator('[data-name="WeatherForecast"]');
  const box = fc.locator('.bw-box[data-big="bao"][data-day="3"]');
  await expect(box).toContainText("Bản tin: Bão vào chiều tối · ngày 3");
  await expect(box.locator('[data-prep="chang"]')).toContainText("Chằng mái che");
  const m0 = await G(page, "s.money");
  await box.locator('[data-prep="chang"] .btn').tap();
  await expect(box.locator('[data-prep="chang"] .btn')).toHaveText("✓ Đã làm");
  expect(await G(page, "[s.money, B.prepped(3, 'chang'), B.prepped(3, 'bat')]")).toEqual([m0 - 40_000, true, false]);
  await page.screenshot({ path: shot(info, "ban_tin_bao") });
  await fc.locator(".x").tap();
  // chưa tới lúc / không đủ tiền thì không chuẩn bị được
  expect(await G(page, "B.prepare(3, 'bat', 1, 1000)")).toBe("Chưa đủ tiền.");
  expect(await G(page, "B.prepare(9, 'bat', 1, 9e6)")).toBe("Không có việc chuẩn bị này.");

  // --- ngày bão: chiều tối mưa lớn, HUD ghi "Bão", mưa xiên dày; đã chằng mái thì không thiệt hại; Cô Ba nhờ phụ ---
  await G(page, "(biz.addReady('sua', 3), biz.addReady('den', 3), t.set(3, H(12, 30)), step(30), 0)");
  expect(await G(page, "[t.kind, s.weather.label, w.atmo.big, w.atmo.shown.storm > 0.5]")).toEqual(["heavyRain", "Bão", "bao", true]);
  await page.screenshot({ path: shot(info, "bao") });
  const rate = await G(page, "[B.rateMul(3, H(15)), B.rateMul(3, H(9)), B.pickMul(3, H(15), true, false), B.pickMul(3, H(15), false, false)]");
  expect(rate).toEqual([0.6, 1, 0.8, 1.6]);
  await G(page, "(t.set(3, H(13, 5)), step(3), 0)");
  expect(await G(page, "[B.hit(3, 'bao'), biz.ready.length, s.money]")).toEqual([true, 2, m0 - 40_000]);
  await G(page, "(t.set(3, H(14, 5)), step(3), 0)");
  await expect(ev(page)).toBeVisible({ timeout: 10_000 });
  await expect(ev(page)).toHaveAttribute("data-event", "bao-coba");
  const h0 = await G(page, "b.relations.get('coba').pts");
  await ev(page).locator('[data-choice="0"]').tap();
  await expect(ev(page)).toHaveAttribute("data-stage", "result");
  await ev(page).locator('[data-ev="ok"]').tap();
  await expect(ev(page)).toBeHidden();
  expect(await G(page, "b.relations.get('coba').pts")).toBe(h0 + 8);

  // --- bão mà chưa chằng mái: sửa mái tốn tiền, ly trên khay đổ hết ---
  await G(page, "(B.force(5, 'bao'), t.set(5, H(12, 50)), biz.addReady('sua', 3), 0)");
  const m1 = await G(page, "s.money");
  await G(page, "(t.set(5, H(13)), step(3), 0)");
  expect(await G(page, "[s.money, biz.ready.length]")).toEqual([m1 - 150_000, 0]);
  expect(await G(page, "s.bigwx.hit['5:bao']")).toContain("Gió lật mái che! Sửa mái −150.000đ");

  // --- ngập buổi sáng: nước trên đường; hàng để thấp bị ướt 30% ---
  await G(page, "(B.force(6, 'ngap'), B.force(7, 'ngap'), st.update((d) => { d.stock.bread = 10; d.stock.sugar = 500; d.stock.ice = 80; }), t.set(6, H(6, 40)), step(40), 0)");
  expect(await G(page, "[s.weather.label, w.atmo.big, w.atmo.shown.flood > 0.5, s.stock.bread, s.stock.sugar, s.stock.ice]")).toEqual(["Ngập nước", "ngap", true, 7, 350, 80]);
  await page.screenshot({ path: shot(info, "pho_ngap") });
  expect(await G(page, "[B.rateMul(6, H(8)), B.rateMul(6, H(12))]")).toEqual([0.5, 1]);
  // đã kê cao hàng thì không ướt
  await G(page, "(b.prepareBig(7, 'ke'), b.prepareBig(7, 'ung'), st.update((d) => { d.stock.bread = 10; }), t.set(7, H(6, 40)), step(3), 0)");
  expect(await G(page, "[s.stock.bread, B.rateMul(7, H(8)), s.bigwx.hit['7:ngap']]")).toEqual([10, 0.85, "Nước ngập đường, nhưng hàng đã kê cao, không ướt gì."]);

  // --- nắng nóng: nhãn "Nắng gắt", nóng hơn 6°C, khách thèm đồ đá; có dù, quạt thì khách không sốt ruột ---
  await G(page, "(B.force(8, 'nong'), B.force(9, 'nong'), t.set(8, H(9)), 0)");
  const ice0 = await G(page, "s.stock.ice");
  await G(page, "(b.prepareBig(8, 'du'), b.prepareBig(8, 'da'), 0)");
  expect(await G(page, "s.stock.ice")).toBe(ice0 + 160);
  const t9 = await G(page, "s.weather.temperatureC");
  await G(page, "(t.set(8, H(11)), step(30), 0)");
  expect(await G(page, "[s.weather.label, s.weather.temperatureC >= " + t9 + " + 6, w.atmo.big, w.atmo.shown.heat > 0.5]")).toEqual(["Nắng gắt", true, "nong", true]);
  expect(await G(page, "[B.pickMul(8, H(11), true, false), B.pickMul(8, H(11), false, false), B.pickMul(8, H(11), false, true), B.drainMul(8, H(11)), B.rateMul(8, H(11))]")).toEqual([1.8, 0.4, 1, 1, 1.15]);
  expect(await G(page, "[B.drainMul(9, H(11)), B.rateMul(9, H(11)), B.drainMul(9, H(17))]")).toEqual([1.4, 0.85, 1]);
  await page.screenshot({ path: shot(info, "nang_gat") });
  // trưa nắng: bình trà đá miễn phí cho người đi đường
  await G(page, "(t.set(8, H(12, 5)), step(3), 0)");
  await expect(ev(page)).toHaveAttribute("data-event", "nong-tra-da", { timeout: 10_000 });
  const r0 = await G(page, "s.reputation");
  await ev(page).locator('[data-choice="0"]').tap();
  await ev(page).locator('[data-ev="ok"]').tap();
  await expect(ev(page)).toBeHidden();
  expect(await G(page, "s.reputation - " + r0)).toBeGreaterThanOrEqual(3);
  // bảng dự báo trong ngày nắng
  await page.locator('[data-action="weather"]').tap();
  await expect(fc.locator('.sv-row[data-slot="1"]')).toContainText("Nắng gắt");
  await fc.locator(".x").tap();
  // ngày thường thì không có gì
  expect(await G(page, "[B.on(10), B.rateMul(10, H(12)), B.pickMul(10, H(12), true, false)]")).toEqual([null, 1, 1]);
  expect(errors, errors.join("\n")).toEqual([]);
});
