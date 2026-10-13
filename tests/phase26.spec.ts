import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 26 — Chuyển động, hiệu ứng & trau chuốt: khói cà phê, lá rơi, đá rơi, tiền bay, thẻ ngày mới, nét mặt, đèn trang trí sáng ban đêm.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, V = g.vfx, F = g.fx, biz = b.biz, cs = w.customers, D = b.decor, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

/** Dừng các hiệu ứng ở mốc `ms` để chụp hình (máy test vẽ chậm, hiệu ứng trôi qua trước khi chụp xong), chụp xong cho chạy tiếp. */
async function snap(page: Page, path: string, ms: number) {
  await page.evaluate((ms) => { for (const a of document.getAnimations()) if ((a.effect as KeyframeEffect)?.target?.parentElement?.classList.contains("fx-layer")) { a.pause(); a.currentTime = ms; } }, ms);
  await page.screenshot({ path });
  await page.evaluate(() => { for (const a of document.getAnimations()) if (a.playState === "paused") a.play(); });
}

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
/** Khách tới, đứng chờ trước quầy. Trả về uid. */
const arrive = (page: Page, recipe: string, q: number) => G(page, `(() => { biz.addReady("${recipe}", ${q}); const c = cs.spawn("casual", "${recipe}", false); c.patience = c.max = 999; for (let i = 0; i < 300 && c.state !== "waiting"; i++) w.step(0.25); return c.uid; })()`);

test("Phase 26: khói ở quầy, lá rơi, tiền bay khi bán, nét mặt khách, hiệu ứng pha chế", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { fx: true, life: true });
  await newGame(page);

  // --- khói bốc ở quầy, lá rơi từ tán cây; số hạt luôn trong giới hạn ---
  expect(await G(page, "[V.stats.on, F.on, V.stats.max]")).toEqual([true, true, 60]);
  await G(page, "(() => { for (let i = 0; i < 160; i++) w.step(0.1); })()");
  let v = await G(page, "V.stats");
  expect(v.steam, "phải có khói ở quầy").toBeGreaterThanOrEqual(2);
  expect(v.leaf, "phải có lá đang rơi").toBeGreaterThanOrEqual(1);
  expect(v.total).toBeLessThanOrEqual(60);
  // khói nằm ngay trên xe cà phê (trong khung nhìn, phía trên chỗ chủ quầy đứng)
  const pos = await G(page, "({ stall: V.stall, home: w.player.home })");
  expect(pos.stall.x).toBeGreaterThan(pos.home.x - 200);
  expect(pos.stall.x).toBeLessThan(pos.home.x + 50);
  expect(pos.stall.y).toBeLessThan(pos.home.y - 200);
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "khoi_ca_phe") });
  // đang pha thì khói dày hơn
  const calm = v.steam;
  await G(page, "(() => { V.brewing = true; for (let i = 0; i < 40; i++) w.step(0.1); V.brewing = false; })()");
  expect((await G(page, "V.stats")).steam).toBeGreaterThan(calm + 3);
  // sau 22:00 quầy nghỉ → hết khói
  await G(page, "(() => { t.set(1, H(22, 30)); for (let i = 0; i < 40; i++) w.step(0.1); })()");
  expect((await G(page, "V.stats")).steam).toBe(0);
  await G(page, "(t.set(1, H(8)), 0)");

  // --- bán một ly Tuyệt hảo: tiền bay về ví, số tiền nổi lên, tim và sao quanh khách, khách cười ---
  const uid = await arrive(page, "sua", 3);
  const before = await G(page, "({ ...F.count })");
  await G(page, `(b.serveReady(${uid}), 0)`);
  await page.waitForTimeout(120);
  const during = await G(page, "({ c: { ...F.count }, live: F.live, v: V.stats, coins: document.querySelectorAll('.fx-coin').length, floats: [...document.querySelectorAll('.fx-float')].map((e) => e.textContent) })");
  expect(during.c.coin - before.coin).toBe(5);              // có tip → 5 đồng
  expect(during.c.float - before.float).toBe(1);
  expect(during.floats).toEqual(["+29.000đ"]);
  expect(during.coins).toBe(5);
  expect(during.v.heart).toBe(3);
  expect(during.v.spark).toBe(10);
  await snap(page, shot(info, "tien_bay"), 430);
  expect(await G(page, `(() => { const c = cs.list.find((x) => x.uid === ${uid}); w.step(0.1); return [c.mood, c.c.expression, c.c.faceShown]; })()`)).toEqual(["happy", "happy", "happy"]);
  // hiệu ứng tự dọn sau khi chạy xong, ô tiền nảy một cái
  await expect.poll(() => G(page, "F.live"), { timeout: 8000 }).toBe(0);
  expect((await G(page, "F.count")).bump - before.bump).toBe(1);
  await G(page, "(() => { for (let i = 0; i < 30; i++) w.step(0.1); })()");
  v = await G(page, "V.stats");
  expect([v.heart, v.spark]).toEqual([0, 0]);

  // ly Tạm được, không tip → 3 đồng, không tim không sao
  const uid2 = await arrive(page, "sua", 1);
  const b2 = await G(page, "({ ...F.count })");
  await G(page, `(() => { const c = cs.list.find((x) => x.uid === ${uid2}); c.patience = c.max * 0.2; b.serveReady(${uid2}); })()`);
  await page.waitForTimeout(100);
  const d2 = await G(page, "({ c: { ...F.count }, v: V.stats })");
  expect([d2.c.coin - b2.coin, d2.v.heart, d2.v.spark]).toEqual([3, 0, 0]);
  expect(await G(page, `(() => { const c = cs.list.find((x) => x.uid === ${uid2}); w.step(0.1); return [c.mood, c.c.expression, c.c.faceShown]; })()`)).toEqual(["meh", "sad", "sad"]);

  // khách chờ lâu bỏ đi: mặt buồn
  const lost = await G(page, "(() => { const c = cs.spawn('shipper', 'den', false); for (let i = 0; i < 300 && c.state !== 'waiting'; i++) w.step(0.25); c.patience = 0.1; w.step(0.5); w.step(0.1); return [c.mood, c.c.expression, c.c.faceShown]; })()");
  expect(lost).toEqual(["angry", "sad", "sad"]);
  await G(page, "(cs.clear(), 0)");

  // --- bảng Pha chế: giọt rơi, khói bốc, đá rơi theo đúng thao tác; chạm chuẩn thì có sao ---
  await page.locator('[data-action="stall"]').tap();
  const stall = page.locator('[data-name="Stall"]');
  await expect(stall).toBeVisible();
  await stall.locator('[data-brew="den"]').tap();
  const brew = page.locator('[data-name="Brew"]');
  await expect(brew).toBeVisible();
  await page.waitForTimeout(400);
  // 1) cho cà phê vào phin → giọt; 2) rót nước sôi → khói
  await G(page, "(b.brewPanel.debugPos = 0.5, b.brewPanel.hit(), 0)");
  expect(await G(page, "[{ ...b.brewPanel.fxCount }, document.querySelectorAll('.brew-fx.drop').length, document.querySelectorAll('.brew-fx.star').length, document.querySelector('.brew-cup').classList.contains('pop')]")).toEqual([{ ice: 0, steam: 0, drop: 3, star: 5 }, 3, 5, true]);
  await G(page, "(b.brewPanel.hit(), 0)");
  expect(await G(page, "b.brewPanel.fxCount.drop")).toBe(6);   // 0.45: bước 1–2 là chuẩn bị ly+phin, xúc cà phê
  await page.screenshot({ path: shot(info, "pha_che_hieu_ung") });
  // 3) chờ nhỏ giọt → khói; lệch tay thì không có sao
  await G(page, "(b.brewPanel.debugPos = 0.02, b.brewPanel.hit(), 0)");
  expect(await G(page, "({ ...b.brewPanel.fxCount })")).toEqual({ ice: 0, steam: 3, drop: 6, star: 10 });
  // 4) thêm đường và đá → đá rơi
  await G(page, "(b.brewPanel.debugPos = 0.5, 0)");
  await page.evaluate(() => { const p = (window as any).__gpv.boot.brewPanel; p.debugPos = null; p.pos = 0.5; });
  await G(page, "(() => { const p = b.brewPanel; p.debugPos = 0.5; p.hit(); p.debugPos = null; })()");
  expect(await G(page, "({ ...b.brewPanel.fxCount })")).toEqual({ ice: 4, steam: 3, drop: 6, star: 15 });
  await expect(stall).toBeVisible({ timeout: 10_000 });
  // các mảnh hiệu ứng tự biến mất
  await expect.poll(() => page.evaluate(() => document.querySelectorAll(".brew-fx").length), { timeout: 6000 }).toBe(0);
  await stall.locator(".btn.x").tap();
  await expect(stall).toBeHidden();

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 26: thẻ ngày mới, pháo giấy lên cấp, đèn trang trí sáng ban đêm", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { fx: true, life: true });
  await newGame(page);

  // --- đèn trang trí: ban ngày không sáng, tối thì có quầng sáng ---
  await G(page, "(b.papers.grantAll(), D.grant('lantern_stand'), D.grant('light_pole'), D.grant('pot_flower'), D.place('lantern_stand', { x: 1300, y: 1560 }), D.place('light_pole', { x: 1900, y: 1600 }), D.place('pot_flower', { x: 1500, y: 1700 }), b.showDecor(), 0)");
  await G(page, "(() => { t.forced = 'sunny'; t.set(1, H(12)); for (let i = 0; i < 30; i++) w.step(0.2); })()");
  let v = await G(page, "V.stats");
  expect([v.glows, v.glowShown, v.night]).toEqual([2, false, 0]);
  await G(page, "(() => { t.set(1, H(20, 30)); for (let i = 0; i < 60; i++) w.step(0.2); })()");
  v = await G(page, "V.stats");
  expect(v.glows).toBe(2);
  expect(v.night, "20:30 trời phải tối").toBeGreaterThan(0.6);
  expect(v.glowShown).toBe(true);
  // quầng sáng nằm ở phần trên của cây đèn, không nằm dưới chân
  const glow = await G(page, "(() => { const snap = w.decorSnapshot.find((d) => d.id === 'lantern_stand'); return { y: snap.y, g: w.vfx['glows'].map((o) => ({ x: Math.round(o.x), y: Math.round(o.y) })) }; })()");
  expect(glow.g[0].y).toBeLessThan(glow.y - 80);
  expect(Math.abs(glow.g[0].x - 1300)).toBeLessThan(80);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "den_trang_tri_ban_dem") });
  // cất đèn đi thì hết quầng sáng
  await G(page, "(() => { for (const p of [...D.placed]) if (p.id !== 'pot_flower') D.store(p.uid); b.showDecor(); for (let i = 0; i < 5; i++) w.step(0.2); })()");
  v = await G(page, "V.stats");
  expect([v.glows, v.glowShown]).toEqual([0, false]);

  // --- sang ngày mới: thẻ "Ngày 2 · Thứ Ba" hiện rồi tự mất, không chặn thao tác ---
  await G(page, "(cs.clear(), t.set(1, 23 * 60 + 57), w.step(4))");
  const sum = page.locator('[data-name="DaySummary"]');
  await expect(sum).toBeVisible();
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2);
  const card = page.locator(".fx-day");
  await expect(card).toBeVisible({ timeout: 8000 });
  // đọc thẻ trong cùng một lần (thẻ chỉ sống 3 giây, đọc nhiều lần có thể trúng lúc nó vừa được gỡ)
  const cardInfo = await (await page.waitForFunction(() => { const e = document.querySelector(".fx-day"); if (!e || !e.parentElement) return null; const r = e.getBoundingClientRect(); return { text: e.textContent ?? "", x: r.left, right: r.right, pe: getComputedStyle(e.parentElement).pointerEvents }; }, null, { timeout: 8000 })).jsonValue() as { text: string; x: number; right: number; pe: string };
  expect(cardInfo.text).toContain("Ngày 2 · Thứ Ba");
  expect(cardInfo.text).toContain("Mùa thu");
  expect(cardInfo.x).toBeGreaterThanOrEqual(0);
  expect(cardInfo.right, "Thẻ ngày mới tràn ngang").toBeLessThanOrEqual(page.viewportSize()!.width + 0.5);
  expect(cardInfo.pe).toBe("none");
  await snap(page, shot(info, "the_ngay_moi"), 900);
  await expect(card).toHaveCount(0, { timeout: 8000 });
  expect((await G(page, "F.count")).day).toBe(1);

  // --- lên cấp uy tín: pháo giấy ---
  await page.waitForTimeout(2500);
  const c0 = (await G(page, "F.count")).confetti;
  await G(page, "(st.update((d) => { d.reputation = 30; }), void b.progress(), 0)");
  const lv = page.locator('[data-name="LevelUp"]');
  await expect(lv).toBeVisible();
  expect((await G(page, "F.count")).confetti - c0).toBe(28);
  expect(await page.locator(".fx-confetti").count()).toBeGreaterThan(10);
  await snap(page, shot(info, "phao_giay_len_cap"), 600);
  await expect.poll(() => page.locator(".fx-confetti").count(), { timeout: 8000 }).toBe(0);

  expect(errors.filter((e) => !/favicon/.test(e)), errors.join("\n")).toEqual([]);
});

test("Phase 26: Giảm chuyển động và chất lượng Thấp tắt / bớt hiệu ứng", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { fx: true, life: true });
  await newGame(page);
  await G(page, "(() => { for (let i = 0; i < 120; i++) w.step(0.1); })()");
  expect((await G(page, "V.stats")).total).toBeGreaterThan(2);

  // --- chất lượng Thấp: tối đa 16 hạt, dù chạy rất lâu và đang pha ---
  await G(page, "(b.settings.set({ quality: 'low' }), 0)");
  await G(page, "(() => { V.brewing = true; for (let i = 0; i < 400; i++) w.step(0.1); V.emit('spark', 1500, 1300, 40); })()");
  let v = await G(page, "V.stats");
  expect(v.max).toBe(16);
  expect(v.total).toBeLessThanOrEqual(16);
  await G(page, "(V.brewing = false, b.settings.set({ quality: 'high' }), 0)");

  // --- Giảm chuyển động: không còn hạt nào, bán hàng không có tiền bay, pha chế không có mảnh rơi, không có thẻ ngày mới ---
  await G(page, "(b.settings.set({ reduceMotion: true }), w.step(0.1), 0)");
  v = await G(page, "V.stats");
  expect([v.on, v.total, await G(page, "F.on")]).toEqual([false, 0, false]);
  const uid = await arrive(page, "sua", 3);
  const c0 = await G(page, "({ ...F.count })");
  await G(page, `(b.serveReady(${uid}), 0)`);
  await page.waitForTimeout(150);
  expect(await G(page, "[{ ...F.count }, F.live, V.stats.total, document.querySelectorAll('.fx-coin, .fx-float').length, s.today.cups]")).toEqual([c0, 0, 0, 0, 1]);
  await G(page, "(cs.clear(), 0)");
  await page.locator('[data-action="stall"]').tap();
  const stall = page.locator('[data-name="Stall"]');
  await expect(stall).toBeVisible();
  await stall.locator('[data-brew="den"]').tap();
  await expect(page.locator('[data-name="Brew"]')).toBeVisible();
  await page.waitForTimeout(400);
  await G(page, "(() => { const p = b.brewPanel; p.debugPos = 0.5; for (let i = 0; i < 4; i++) p.hit(); p.debugPos = null; })()");
  expect(await G(page, "[{ ...b.brewPanel.fxCount }, document.querySelectorAll('.brew-fx').length]")).toEqual([{ ice: 0, steam: 0, drop: 0, star: 0 }, 0]);
  await expect(stall).toBeVisible({ timeout: 10_000 });
  await stall.locator(".btn.x").tap();
  await G(page, "(F.dayCard('Ngày 9'), F.confetti(), 0)");
  expect(await page.locator(".fx-day, .fx-confetti").count()).toBe(0);

  // bật lại thì hiệu ứng trở lại
  await G(page, "(b.settings.set({ reduceMotion: false }), 0)");
  await G(page, "(() => { for (let i = 0; i < 60; i++) w.step(0.1); })()");
  expect((await G(page, "V.stats")).steam).toBeGreaterThan(0);

  expect(errors, errors.join("\n")).toEqual([]);
});
