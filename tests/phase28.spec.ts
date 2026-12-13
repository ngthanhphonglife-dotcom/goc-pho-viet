import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.28 — Kế hoạch lớn (chỗ tiêu tiền cuối game): nhờ Mai phụ bán, góp sức cho phố.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, PL = g.plans, biz = b.biz, cs = w.customers, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
/** Khách tới đứng chờ trước quầy, gọi món `recipe`. */
const arrive = (page: Page, recipe: string) => G(page, `(() => { const c = cs.spawn("casual", "${recipe}", false); c.patience = c.max = 999; for (let i = 0; i < 300 && c.state !== "waiting"; i++) w.step(0.25); return c.uid; })()`);

test("Kế hoạch lớn: nhờ Mai phụ bán, tiền công cuối ngày, sáu công trình cho phố", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await newGame(page);

  // --- vào từ bảng Nâng cấp; lúc đầu chưa nhờ được Mai, chưa góp được gì ---
  await page.locator('[data-action="upgrade"]').tap();
  const up = page.locator('[data-name="Upgrade"]');
  await expect(up).toBeVisible();
  const open = up.locator('[data-panel="plans"]');
  await open.scrollIntoViewIfNeeded();
  await open.tap();
  const panel = page.locator('[data-name="Plans"]');
  await expect(panel).toBeVisible();
  await expect(up).toBeHidden();
  await expect(panel.locator('[data-plan="helper"]')).toContainText("Cần uy tín Lv.3");
  await expect(panel.locator('[data-plan="helper-toggle"]')).toBeDisabled();
  await expect(panel.locator("[data-project]")).toHaveCount(6);
  await expect(panel.locator('[data-fund="lamp"]')).toBeDisabled();
  await expect(panel.locator('[data-project="lamp"]')).toContainText("Cần uy tín Lv.3");
  expect(await G(page, "[PL.helper, PL.done, PL.rateMul, PL.next.id, PL.blocked('lamp'), PL.blocked('trees'), PL.setHelper(true), PL.fund('lamp')]")).toEqual([false, [], 1, "lamp", "rep", "order", false, null]);
  const vp = page.viewportSize()!;
  let card = (await panel.locator(".card").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "Bảng Kế hoạch lớn tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  expect(await panel.locator(".plan-card").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length), "Thẻ bị tràn ngang").toBe(0);
  await panel.locator('[data-panel="close"]').tap();
  await expect(panel).toBeHidden();

  // --- đủ uy tín Lv.3 nhưng quầy còn Lv.1 → vẫn chưa; nâng quầy Lv.2 thì nhờ được ---
  await G(page, "(st.update((d) => { d.reputation = 80; d.repLevel = 3; }), 0)");
  expect(await G(page, "PL.helperBlocked")).toBe("Cần quầy Lv.2");
  await G(page, "(st.update((d) => { d.upgrades = { canopy: 1, machine: 1, menu: 1, seats: 1 }; }), b.showStall(), b.plansPanel.show(), 0)");
  await expect(panel.locator('[data-plan="helper-toggle"]')).toBeEnabled();
  await expect(panel.locator('[data-plan="helper-toggle"]')).toHaveText("Nhờ Mai");
  await panel.locator('[data-plan="helper-toggle"]').tap();
  await expect(page.locator(".toast")).toContainText("Mai nhận lời phụ bán");
  await expect(panel.locator('[data-plan="helper-toggle"]')).toHaveText("Cho Mai nghỉ");
  await expect(panel.locator('[data-plan="helper"]')).toHaveClass(/on/);
  expect(await G(page, "[PL.helper, s.plans.helper]")).toEqual([true, true]);
  await page.screenshot({ path: shot(info, "ke_hoach_lon") });
  await panel.locator('[data-panel="close"]').tap();
  await expect(panel).toBeHidden();

  // --- Mai tự giao ly: khay có đúng món thì giao, không có thì khách vẫn chờ ---
  await G(page, "(t.set(1, H(8)), biz.addReady('sua', 2), 0)");
  const m0 = await G(page, "s.money");
  const u1 = await arrive(page, "sua");
  await G(page, "(() => { for (let i = 0; i < 60; i++) w.step(0.1); })()");
  await page.waitForTimeout(150);
  expect(await G(page, `[cs.queue.some((c) => c.uid === ${u1}), s.today.cups, s.today.helperUsed, biz.ready.length, s.money > ${m0}]`)).toEqual([false, 1, true, 0, true]);
  // Phase 41: khay không có món khách gọi thì Mai tự pha rồi giao (người phụ quán)
  const u2 = await arrive(page, "den");
  await G(page, "(() => { for (let i = 0; i < 300 && cs.queue.some((c) => c.uid === " + u2 + "); i++) w.step(0.1); })()");
  expect(await G(page, `[cs.queue.some((c) => c.uid === ${u2}), s.today.cups]`)).toEqual([false, 2]);
  // cho Mai nghỉ → không tự giao, không tự pha nữa
  await G(page, "(b.setHelper(false), biz.addReady('den', 2), 0)");
  await page.waitForTimeout(300);
  const u3 = await arrive(page, "den");
  await G(page, "(() => { for (let i = 0; i < 80; i++) w.step(0.1); })()");
  expect(await G(page, `[PL.helper, cs.list.find((c) => c.uid === ${u3}).state, s.today.cups]`)).toEqual([false, "waiting", 2]);
  await page.locator('[data-name="Plans"] [data-panel="close"]').tap();

  // --- cuối ngày: tổng kết có dòng tiền công, trừ đúng một lần khi sang ngày mới ---
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(cs.clear(), t.set(1, 23 * 60 + 57), w.step(4))");
  await expect(sum).toBeVisible();
  await expect(sum.locator('[data-sum="wage"]')).toContainText("−150.000đ");
  await expect(sum.locator('[data-sum="upkeep"]')).toContainText("−50.000đ");
  const today = await G(page, "s.today");
  const profit = today.revenue + today.tips - 150_000 - 50_000;
  await expect(sum.locator('[data-sum="profit"]')).toContainText((profit < 0 ? "−" : "+") + Math.abs(profit).toLocaleString("en-US").replace(/,/g, ".") + "đ");
  await page.screenshot({ path: shot(info, "tong_ket_tien_cong") });
  const m1 = await G(page, "s.money");
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2);
  expect(await G(page, "[s.money, s.history[0].wage, s.history[0].upkeep]")).toEqual([m1 - 200_000, 150_000, 50_000]);
  // ngày Mai không giao ly nào (dù đang nhờ) thì không tính công
  await G(page, "(b.setHelper(true), 0)");
  await page.waitForTimeout(300);
  await page.locator('[data-name="Plans"] [data-panel="close"]').tap();
  const m2 = await G(page, "s.money");
  await G(page, "(cs.clear(), t.set(2, 23 * 60 + 57), w.step(4))");
  await expect(sum).toBeVisible();
  await expect(sum.locator('[data-sum="wage"]')).toHaveCount(0);
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 3);
  expect(await G(page, "[s.money, s.history[1].wage]")).toEqual([m2, undefined]);

  // --- góp sức cho phố: lần lượt, mỗi cái một lần, +5 uy tín và +2% khách ---
  await G(page, "(st.update((d) => { d.money = 3_000_000; }), 0)");
  const r0 = await G(page, "s.reputation");
  expect(await G(page, "[PL.blocked('lamp'), PL.fund('trees'), PL.fund('lamp').id, s.money, s.reputation, PL.done, PL.rateMul, PL.fund('lamp'), PL.blocked('lamp'), PL.blocked('trees'), b.rateParts().length, b.rateParts()[6]]"))
    .toEqual([null, null, "lamp", 1_000_000, r0 + 5, ["lamp"], 1.02, null, "done", "money", 12, 1.02]);
  // qua bảng: công trình thứ hai cần đủ tiền; uy tín Lv.3 chưa đủ cho công trình thứ ba
  await G(page, "(st.update((d) => { d.money = 8_000_000; }), b.plansPanel.show(), 0)");
  await expect(panel.locator('[data-project="lamp"]')).toContainText("✓ Xong");
  await panel.locator('[data-fund="trees"]').tap();
  await expect(page.locator(".toast")).toContainText("Cả phố cảm ơn bạn: Trồng thêm cây bằng lăng! +5 uy tín");
  await expect(panel.locator('[data-project="trees"]')).toContainText("✓ Xong");
  await expect(panel.locator('[data-project="board"]')).toContainText("Cần uy tín Lv.4");
  await expect(panel.locator('[data-fund="board"]')).toBeDisabled();
  expect(await G(page, "[s.money, PL.done.length]")).toEqual([4_000_000, 2]);
  // lên Lv.5, đủ tiền → làm hết: tổng cộng 62 triệu, +12% khách; tổng ưu đãi vẫn bị chặn trần
  await panel.locator('[data-panel="close"]').tap();
  await G(page, "(st.update((d) => { d.reputation = 550; d.repLevel = 5; d.money = 70_000_000; }), 0)");
  expect(await G(page, "(() => { const ids = ['board', 'bench', 'playground', 'festival']; return [ids.map((id) => !!PL.fund(id)), s.money, PL.done.length, PL.next, Math.round(PL.rateMul * 100), g.economy.bonusOf([...b.rateParts(), 5]) ]; })()"))
    .toEqual([[true, true, true, true], 70_000_000 - 56_000_000, 6, null, 112, 2.2]);
  await G(page, "(b.plansPanel.show(), 0)");
  await expect(panel.locator(".plan-card.done")).toHaveCount(6);
  await expect(panel.locator("[data-fund]")).toHaveCount(0);
  await expect(panel).toContainText("Góp sức cho phố (6/6)");
  card = (await panel.locator(".card").boundingBox())!;
  expect(card.y + card.height, "Bảng Kế hoạch lớn tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  await page.screenshot({ path: shot(info, "ke_hoach_lon_xong") });
  // lưu lại và còn nguyên sau khi tải lại
  await G(page, "(b.saveNow(true), 0)");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("gpv.save")!).state.plans)).toEqual({ helper: true, done: ["lamp", "trees", "board", "bench", "playground", "festival"] });

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Kế hoạch lớn trong mô phỏng 90 ngày: có chỗ tiêu tiền tới cuối kỳ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  const r = await page.evaluate(() => { const E = (window as any).__gpv.economy; const p = (s: string) => { const x = E.simulate(90, s); return { ms: x.milestones, money: x.final.money, min: Math.min(...x.days.map((d: any) => d.money)) }; }; return { casual: p("casual"), steady: p("steady"), expert: p("expert") }; });
  expect(r.expert.ms.projects, "chơi rất giỏi: xong 6 công trình trong khoảng ngày 50–90").toBeGreaterThanOrEqual(50);
  expect(r.expert.ms.projects).toBeLessThanOrEqual(90);
  expect(r.steady.ms.projects, "giá gấp đôi: chơi đều tay chưa xong hết trong 90 ngày").toBeNull();
  expect(r.expert.ms.projects).toBeGreaterThan(r.expert.ms.stall4);
  expect(r.casual.ms.projects).toBeNull();
  expect(r.steady.money, "sau 90 ngày người chơi đều tay không còn dư quá nhiều").toBeLessThan(25_000_000);
  for (const k of ["casual", "steady", "expert"] as const) expect(r[k].min).toBeGreaterThanOrEqual(0);
  expect(errors, errors.join("\n")).toEqual([]);
});
