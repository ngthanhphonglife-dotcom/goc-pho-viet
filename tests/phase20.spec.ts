import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 20 — Mùa & sự kiện.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, S = b.seasons, D = b.decor, t = g.time, st = g.state, s = g.state.value;
  const H = (h, m = 0) => h * 60 + m; const go = (day, h = 8) => { t.set(day, H(h)); b.applySeason(); return 0; }; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
const closePanel = async (page: Page, name: string) => { await page.waitForTimeout(350); await page.locator(`[data-name="${name}"] .btn.x`).tap(); await page.waitForTimeout(300); };

test("Phase 20: bốn mùa, món theo mùa, sự kiện và quà, đồ trang trí giới hạn", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { seasons: true });
  await newGame(page);

  // --- ngày 1: mùa thu, lá vàng rơi, chưa có sự kiện ---
  expect(await G(page, "[S.season.id, S.dayInSeason, S.daysLeft, S.year, S.event, S.rateMul()]")).toEqual(["thu", 1, 6, 1, null, 1]);
  expect(await G(page, "w.season")).toEqual({ tint: 0xffffff, alpha: 0, petals: 0xe0a640, deco: null });
  expect(await G(page, "b.biz.openRecipes.map((r) => r.id)")).toEqual(["den", "sua", "tratac", "banhmi", "com"]);
  expect(await G(page, "[b.biz.lockText(b.biz.recipe('cacao')), b.biz.menu.length]")).toEqual(["Món theo mùa — chỉ bán vào mùa đông", 11]);

  // --- chạm tờ lịch → Lịch mùa ---
  await page.locator('[data-name="CalendarPanel"]').tap();
  const panel = page.locator('[data-name="Season"]');
  await expect(panel).toBeVisible();
  await expect(panel.locator(".ss-name")).toHaveText("Mùa thu");
  await expect(panel.locator(".ss-day")).toHaveText("Ngày 1/7 · năm thứ 1");
  await expect(panel.locator(".ss-recipe")).toContainText("Cà phê cốm");
  await expect(panel.locator(".ss-event")).toHaveCount(0);
  const rows = await panel.locator(".ss-row").allInnerTexts();
  expect(rows.map((r) => r.replace(/\s+/g, " ").trim().split(" ").slice(0, 3).join(" "))).toEqual(["Còn 4 ngày", "Còn 6 ngày", "Còn 7 ngày", "Còn 14 ngày", "Còn 14 ngày"]);
  await expect(panel.locator(".ss-row").nth(0)).toContainText("Lễ hội Hiên Nhà");
  await expect(panel.locator(".ss-row").nth(1)).toContainText("Tết Trung Thu");
  await expect(panel.locator(".ss-row").nth(2)).toContainText("Mùa đông");
  const vp = page.viewportSize()!;
  const card = (await panel.locator(".card").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(-0.5);
  expect(card.y + card.height).toBeLessThanOrEqual(vp.height + 0.5);
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "lich_mua_thu") });
  await closePanel(page, "Season");

  // món của mùa hiện trong Quầy hàng; món mùa khác bị khoá kèm lý do
  await page.locator('[data-action="stall"]').tap();
  const stall = page.locator('[data-name="Stall"]');
  await expect(stall).toContainText("Cà phê cốm");
  await expect(stall).toContainText("chỉ bán vào mùa đông");
  await closePanel(page, "Stall");

  // --- ngày 5: Lễ hội Hiên Nhà — dây cờ, khách +30%, quà +5 uy tín, cờ hội chỉ bán dịp này ---
  await G(page, "go(5)");
  expect(await G(page, "[S.event.id, w.season.deco, S.rateMul(), S.notes(5)[0]]")).toEqual(["hoasua", "flags", 1.3, "Hôm nay bắt đầu Lễ hội Hiên Nhà — chạm vào tờ lịch để nhận quà"]);
  expect(await G(page, "D.catalog.filter((d) => d.event).map((d) => d.id)")).toEqual(["fest_flag"]);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "le_hoi_hoa_sua") });
  const rep0 = await G(page, "s.reputation");
  await page.locator('[data-name="CalendarPanel"]').tap();
  await expect(panel.locator(".ss-event")).toContainText("Đang diễn ra: Lễ hội Hiên Nhà");
  const gift = panel.locator('[data-panel="gift"]');
  await expect(gift).toHaveText(/Nhận quà: \+5 uy tín/);
  await page.waitForTimeout(300);
  await gift.tap();
  await expect(page.locator(".toast")).toContainText("Lễ hội Hiên Nhà: nhận +5 uy tín");
  expect(await G(page, "[s.reputation, S.giftClaimed(), s.seasons.claimed]")).toEqual([rep0 + 5, true, ["hoasua-1"]]);
  await expect(gift).toBeDisabled();
  await expect(gift).toHaveText(/Đã nhận quà/);
  await page.screenshot({ path: shot(info, "lich_le_hoi") });
  expect(await G(page, "b.claimEventGift() ?? S.event.id")).toBe("hoasua"); // bấm lại không nhận thêm
  expect(await G(page, "s.reputation")).toBe(rep0 + 5);
  await closePanel(page, "Season");
  // mua cờ hội
  await page.locator('[data-action="decorate"]').tap();
  const deco = page.locator('[data-name="Decorate"], [data-name="DecoratePanel"]').first();
  await expect(deco.locator('[data-item="fest_flag"]')).toContainText("Chỉ bán dịp này");
  const m0 = await G(page, "s.money");
  await deco.locator('[data-buy="fest_flag"]').tap();
  expect(await G(page, "[s.money, D.owned('fest_flag')]")).toEqual([m0 - 180_000, 1]);
  await page.waitForTimeout(400);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);

  // --- ngày 7: Trung Thu — đèn lồng, tối đông hẳn, quà là đèn ông sao ---
  await G(page, "go(7, 18)");
  expect(await G(page, "[S.event.id, w.season.deco, S.rateMul(H(10)), S.rateMul(H(18))]")).toEqual(["trungthu", "lanterns", 1.1, 1.5]);
  expect(await G(page, "(b.claimEventGift(), [D.owned('star_lantern'), s.seasons.claimed])")).toEqual([1, ["hoasua-1", "trungthu-1"]]);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "trung_thu") });

  // --- ngày 8: mùa đông — lạnh hơn 8°, phủ màu lạnh, hết hoa rơi, Cacao nóng thay Cà phê cốm ---
  const tThu = await G(page, "(go(2, 13), t.forced = 'sunny', t.sync(), s.weather.temperatureC)");
  await G(page, "go(8, 13)");
  expect(await G(page, "(t.sync(), [S.season.id, S.event, s.weather.temperatureC, S.rateMul()])")).toEqual(["dong", null, tThu - 8, 0.92]);
  expect(await G(page, "w.season")).toEqual({ tint: 0x9fb4d6, alpha: 0.1, petals: null, deco: null });
  expect(await G(page, "b.biz.openRecipes.map((r) => r.id)")).toEqual(["den", "sua", "tratac", "banhmi", "cacao"]);
  expect(await G(page, "S.notes(8)[0]")).toContain("Sang mùa đông");
  // đồ giới hạn: món đã mua vẫn còn trong danh sách nhưng không mua thêm được; món chưa có thì ẩn
  expect(await G(page, "[D.catalog.filter((d) => d.event).map((d) => d.id), D.onSale('fest_flag'), D.buy('fest_flag'), D.owned('fest_flag')]")).toEqual([["fest_flag", "star_lantern"], false, false, 1]);
  // khách chuộng món của mùa
  const picks = await G(page, "(() => { let n = 0; for (let i = 0; i < 3000; i++) if (b.pickRecipe('casual') === 'cacao') n++; return n; })()");
  expect(picks, "món của mùa phải được gọi nhiều (khoảng 28% số lượt, so với 4 món đang bán)").toBeGreaterThan(3000 * 0.2);
  await G(page, "(t.forced = null, 0)");
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "mua_dong") });

  // --- ngày 15: mùa xuân + Tết — đèn lồng đỏ, hoa đào bay, lì xì 100.000đ ---
  await G(page, "go(15)");
  expect(await G(page, "[S.season.id, S.event.id, w.season.deco, w.season.petals, Math.round(S.rateMul() * 1000)]")).toEqual(["xuan", "tet", "tet", 0xf7a8bd, 1470]);
  const money = await G(page, "s.money");
  expect(await G(page, "(b.claimEventGift(), [s.money, D.catalog.some((d) => d.id === 'peach_branch')])")).toEqual([money + 100_000, true]);
  expect(await G(page, "b.biz.openRecipes.map((r) => r.id).includes('muttac')")).toBe(true);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "tet") });
  await G(page, "go(17)");
  expect(await G(page, "[S.event.id, S.giftClaimed(), S.notes(17)[0]]")).toEqual(["tet", true, "Tết Nguyên Đán vẫn đang diễn ra"]);
  await G(page, "go(18)");
  expect(await G(page, "[S.event, w.season.deco]")).toEqual([null, null]);

  // --- ngày 22: mùa hạ (mùa mưa) — nóng hơn, mưa nhiều hơn hẳn mùa thu ---
  await G(page, "go(22, 13)");
  expect(await G(page, "[S.season.id, S.rateMul(), b.biz.openRecipes.map((r) => r.id).includes('trasua')]")).toEqual(["ha", 1.08, true]);
  const rain = await G(page, `(() => { const f = (d) => g.forecast(d).filter((k) => k === 'lightRain' || k === 'heavyRain').length; let ha = 0, thu = 0;
    for (let y = 0; y < 6; y++) for (let i = 0; i < 7; i++) { ha += f(22 + i + y * 28); thu += f(1 + i + y * 28); } return [ha, thu]; })()`);
  expect(rain[0], `mùa hạ ${rain[0]} buổi mưa, mùa thu ${rain[1]}`).toBeGreaterThan(rain[1] * 1.6);
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "mua_ha") });

  // --- năm sau: về lại mùa thu, sự kiện có quà mới ---
  await G(page, "go(33)");
  expect(await G(page, "[S.season.id, S.year, S.event.id, S.giftClaimed()]")).toEqual(["thu", 2, "hoasua", false]);

  // --- lưu / tải lại ---
  await G(page, "b.saveNow()");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; g.world.life.crowdEnabled = false; g.world.traffic.enabled = false; g.world.patrol.enabled = false; });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(600);
  expect(await G(page, "[s.day, s.seasons.claimed, w.season.deco, D.owned('star_lantern')]")).toEqual([33, ["hoasua-1", "trungthu-1", "tet-1"], "flags", 1]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 20: sang ngày mới báo đổi mùa; test các phase cũ chạy với mùa tắt", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { seasons: true });
  await newGame(page);
  // hết ngày 7 → sáng ngày 8 báo sang mùa đông, phố đổi màu
  await page.waitForTimeout(3500); // chờ dòng hướng dẫn lúc mới vào game hiện xong (nó hiện trễ và sẽ đè thông báo)
  await G(page, "(t.set(7, H(12)), t.startNewDay(), 0)");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 15_000 });
  await expect(page.locator(".toast")).toContainText("Sang mùa đông");
  expect(await G(page, "[s.day, S.season.id, w.season.alpha]")).toEqual([8, "dong", 0.1]);
  expect(errors, errors.join("\n")).toEqual([]);

  // mùa tắt (cách các test cũ chạy): luôn mùa thu, không sự kiện, thực đơn 5 món, không hoa rơi
  await page.evaluate(() => sessionStorage.setItem("gpv.test.noseason", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; });
  await newGame(page);
  await G(page, "go(5)");
  expect(await G(page, "[S.season.id, S.event, S.rateMul(), b.biz.menu.length, w.season.petals, w.season.deco]")).toEqual(["thu", null, 1, 7, null, null]);
  await G(page, "go(22)");
  expect(await G(page, "[S.season.id, b.biz.openRecipes.length]")).toEqual(["thu", 4]);
});
