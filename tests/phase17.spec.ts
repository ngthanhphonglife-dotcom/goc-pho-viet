import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 17 — Giấy phép, cơ quan & quy định bán hàng.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, P = b.papers, up = b.upgrades, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
async function inView(page: Page, name: string) {
  const vp = page.viewportSize()!;
  const card = (await page.locator(`[data-name="${name}"] .card`).boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, `Bảng ${name} tràn màn hình`).toBeLessThanOrEqual(vp.height + 0.5);
  const cut = await page.evaluate((n) => [...document.querySelectorAll<HTMLElement>(`[data-name="${n}"] .pp-card, [data-name="${n}"] .of-card, [data-name="${n}"] .qz-q, [data-name="${n}"] .seg-btn`)].filter((e) => e.scrollWidth > e.clientWidth + 1).length, name);
  expect(cut, `${name}: có ô bị tràn ngang`).toBe(0);
}

test("Phase 17: giấy tờ, giờ làm việc, điều kiện nâng cấp / trang trí, bài hỏi nhanh, thuế", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await newGame(page);
  const bag = page.locator('[data-name="Bag"]');
  const off = page.locator('[data-name="Offices"]');
  const quiz = page.locator('[data-name="Quiz"]');

  // --- ván mới: chưa có giấy tờ gì ---
  expect(await G(page, "['biz', 'sidewalk', 'health', 'food', 'fire'].map((id) => P.status(id))")).toEqual(["none", "none", "none", "none", "none"]);
  expect(await G(page, "[P.trustMul, P.taxOwed]")).toEqual([1, 0]);

  // --- giờ làm việc: Ngày 1 = Thứ Hai ---
  const open = (day: number, h: number, m = 0) => G(page, `["ubnd", "yte", "thue", "congan"].map((id) => P.isOpen(id, ${day}, H(${h}, ${m})))`);
  expect(await open(1, 7)).toEqual([false, false, false, true]);          // 07:00 chỉ Công an trực
  expect(await open(1, 8)).toEqual([true, true, true, true]);
  expect(await open(1, 12)).toEqual([false, false, false, true]);         // nghỉ trưa
  expect(await open(1, 16, 59)).toEqual([true, true, true, true]);
  expect(await open(1, 17)).toEqual([false, false, false, true]);
  expect(await open(1, 21)).toEqual([false, false, false, false]);
  expect(await open(5, 9)).toEqual([true, true, true, true]);             // Thứ Sáu
  expect(await open(6, 9)).toEqual([false, false, false, true]);          // Thứ Bảy
  expect(await open(7, 9)).toEqual([false, false, false, true]);          // Chủ Nhật

  // --- chưa có giấy: không nâng được Bàn ghế, Máy pha mức 2, không đặt được đồ trang trí ---
  expect(await G(page, "[up.blocked('seats'), up.blockedText('seats'), up.blocked('canopy'), up.blocked('machine')]")).toEqual(["paper", "Cần Giấy phép sử dụng tạm thời vỉa hè", null, null]);
  expect(await G(page, "(b.buyUpgrade('seats'), [up.tier('seats'), s.money])")).toEqual([0, 1_000_000]);
  expect(await G(page, "(b.decor.buy('pot_small'), b.placeDecor('pot_small'), [b.decor.placed.length, w.editMode])")).toEqual([0, false]);
  await expect(page.locator(".toast")).toContainText("Giấy phép sử dụng tạm thời vỉa hè");
  expect(await G(page, "(b.buyUpgrade('canopy'), up.tier('canopy'))")).toBe(1);
  await page.waitForTimeout(200);
  await G(page, "b.upgradePanel.close()");
  await expect(page.locator('[data-name="Upgrade"]')).toBeHidden();   // mức 1 của Mái che không cần giấy
  expect(await G(page, "[up.blocked('canopy'), up.blockedText('canopy')]")).toEqual(["paper", "Cần Đăng ký hộ kinh doanh"]);
  const m0 = await G(page, "s.money");

  // --- thẻ Giấy tờ trong Túi đồ ---
  await page.locator('[data-action="inventory"]').tap();
  await bag.locator('[data-tab="papers"]').tap();
  await expect(bag.locator(".pp-card")).toHaveCount(10); // 8 giấy (Phase 36 thêm 3) + thuế + kiểm tra (Phase 18)
  await expect(bag.locator('[data-paper="biz"]')).toContainText("Chưa có");
  await expect(bag.locator(".pp-rules li")).toHaveCount(7);
  await expect(bag).toContainText("Phỏng theo đời thật");
  await inView(page, "Bag");
  await page.screenshot({ path: shot(info, "papers") });

  // --- đi khu hành chính (Phase 19: đi bộ sang, không còn tốn 40 phút xe buýt); 06:00 → mọi cơ quan còn đóng cửa ---
  await bag.locator('[data-panel="offices"]').tap();
  await expect(off).toBeVisible();
  expect(await G(page, "s.minuteOfDay")).toBeLessThan(6 * 60 + 5);
  await expect(off.locator(".of-card")).toHaveCount(8);          // Phase 36: thêm ngân hàng, điện lực, quản lý thị trường, trường học
  await expect(off.locator(".of-card.closed")).toHaveCount(8);
  await expect(off.locator('[data-apply="biz"]')).toBeDisabled();
  await expect(off.locator('[data-office="ubnd"]')).toContainText("Ngoài giờ làm việc");
  await inView(page, "Offices");

  // --- 08:00: xin giấy phép vỉa hè (50k, 7 ngày), khám sức khoẻ (80k, 30 ngày), nộp hồ sơ hộ kinh doanh (100k, chờ 1 ngày), bình chữa cháy (150k) ---
  await G(page, "(t.set(1, H(8)), b.officesPanel.show())");
  await expect(off.locator(".of-card.open")).toHaveCount(8);
  await page.screenshot({ path: shot(info, "offices") });
  await off.locator('[data-apply="sidewalk"]').tap();
  expect(await G(page, "[P.status('sidewalk'), P.doc('sidewalk'), s.money]")).toEqual(["valid", { issued: 1, until: 7 }, m0 - 50_000]);
  await expect(off.locator('[data-paper="sidewalk"]')).toContainText("Còn hạn tới hết Ngày 7");
  await off.locator('[data-apply="sidewalk"]').tap(); // gia hạn khi còn hạn → cộng nối tiếp
  expect(await G(page, "[P.doc('sidewalk').until, s.money]")).toEqual([14, m0 - 100_000]);
  await expect(off.locator('[data-apply="food"]')).toBeDisabled(); // chưa có giấy khám
  await off.locator('[data-apply="health"]').tap();
  expect(await G(page, "[P.status('health'), P.doc('health').until]")).toEqual(["valid", 30]);
  await off.locator('[data-apply="biz"]').tap();
  expect(await G(page, "[P.status('biz'), P.doc('biz'), P.blocked('biz')]")).toEqual(["pending", { readyDay: 2 }, "Hồ sơ đang chờ kết quả"]);
  await expect(off.locator('[data-apply="biz"]')).toBeDisabled();
  await off.locator('[data-apply="fire"]').tap();
  expect(await G(page, "[P.status('fire'), s.money]")).toEqual(["valid", m0 - 100_000 - 80_000 - 100_000 - 150_000]);
  await expect(off.locator('[data-paper="fire"]')).toContainText("✓ Đã có");

  // --- bài hỏi nhanh an toàn thực phẩm: sai hết → không cấp; đúng → cấp ---
  await off.locator('[data-apply="food"]').tap();
  await expect(quiz).toBeVisible();
  await expect(quiz.locator(".qz-q")).toHaveCount(3);
  await expect(quiz.locator('[data-panel="submit"]')).toBeDisabled(); // chưa chọn đủ
  await inView(page, "Quiz");
  await page.screenshot({ path: shot(info, "quiz") });
  const answers: number[] = await G(page, "P.quiz().map((q) => q.answer)");
  for (let i = 0; i < 3; i++) await quiz.locator(`[data-q="${i}"] [data-opt="${(answers[i] + 1) % 3}"]`).tap(); // cố tình sai
  await quiz.locator('[data-panel="submit"]').tap();
  await expect(quiz).toBeHidden();
  await expect(page.locator(".toast")).toContainText("chưa đạt");
  expect(await G(page, "[P.status('food'), P.trustMul]")).toEqual(["none", 1]);
  await expect(off).toBeVisible();
  await off.locator('[data-apply="food"]').tap();
  for (let i = 0; i < 3; i++) await quiz.locator(`[data-q="${i}"] [data-opt="${i === 0 ? (answers[0] + 1) % 3 : answers[i]}"]`).tap(); // đúng 2/3 → đạt
  await quiz.locator('[data-panel="submit"]').tap();
  await expect(quiz).toBeHidden();
  expect(await G(page, "[P.status('food'), P.trustMul]")).toEqual(["valid", 1.05]);
  expect(await G(page, "(t.forced = 'sunny', t.set(1, H(7)), cs.rate())")).toBeCloseTo(3.2 * 1.08 ** 0 * 1.05, 5); // khách yên tâm +5%
  await G(page, "b.officesPanel.close()");

  // --- có giấy phép vỉa hè: nâng Bàn ghế và đặt đồ trang trí được ---
  expect(await G(page, "(b.buyUpgrade('seats'), up.tier('seats'))")).toBe(1);
  await page.waitForTimeout(200);
  await G(page, "b.upgradePanel.close()");
  expect(await G(page, "(b.placeDecor('pot_small'), [b.decor.placed.length, w.editMode])")).toEqual([1, true]);
  await G(page, "b.endEdit()");

  // --- sang Ngày 2: hồ sơ hộ kinh doanh có kết quả → nâng được mức 2 (uy tín đủ), máy pha mức 2 cần thêm phòng cháy (đã có) ---
  const notes: string[] = await G(page, "(t.set(2, H(6)), P.onNewDay(2))");
  expect(notes.join("|")).toContain("Đã có Đăng ký hộ kinh doanh");
  expect(await G(page, "[P.status('biz'), P.doc('biz')]")).toEqual(["valid", { issued: 2 }]);
  await G(page, "st.update((d) => { d.money = 5_000_000; d.reputation = 40; d.repLevel = 2; d.papers.docs.power = { issued: 2 }; })");   // Phase 36: máy pha chạy điện cần thêm hợp đồng mua điện
  expect(await G(page, "(b.buyUpgrade('canopy'), b.buyUpgrade('machine'), b.buyUpgrade('machine'), [up.tier('canopy'), up.tier('machine')])")).toEqual([2, 2]);
  await page.waitForTimeout(200);
  await G(page, "b.upgradePanel.close()");
  // thiếu phòng cháy thì máy pha mức 2 bị chặn
  expect(await G(page, "P.upgradeNeeds('machine', 2)")).toBeNull();
  expect(await G(page, "(st.update((d) => { delete d.papers.docs.fire; }), P.upgradeNeeds('machine', 2))")).toBe("Cần bình chữa cháy & biên bản phòng cháy");

  // --- hết hạn: giấy phép vỉa hè hết sau Ngày 14 ---
  expect(await G(page, "(t.set(14, H(8)), [P.status('sidewalk'), P.onNewDay(14).some((n) => n.includes('hết hạn sau hôm nay'))])")).toEqual(["valid", true]);
  expect(await G(page, "(t.set(15, H(8)), [P.status('sidewalk'), P.statusText('sidewalk'), P.decorNeeds(), up.blocked('seats')])")).toEqual(["expired", "Hết hạn từ Ngày 15", "Cần Giấy phép sử dụng tạm thời vỉa hè", "paper"]);

  // --- thuế: đầu tuần (Ngày 8, 15, 22…) tính 3% doanh thu tuần trước; dưới 1.000.000đ thì miễn; trễ +10% ---
  const tax = (day: number, revs: number[]) => G(page, `(st.update((d) => { d.history = ${JSON.stringify(revs)}.map((r, i) => ({ day: ${day} - ${revs.length} + i, revenue: r, tips: 0, cost: 0, profit: r, cups: 1 })); }), t.set(${day}, H(6)), P.onNewDay(${day}), [P.taxOwed, P.tax])`);
  expect(await tax(15, [100_000, 200_000, 300_000])).toEqual([0, { week: 1, amount: 0, paid: true, late: false }]); // 600k < 1tr → miễn
  expect(await tax(22, [500_000, 500_000, 500_000, 500_000, 510_000])).toEqual([75_000, { week: 2, amount: 75_000, paid: false, late: false }]); // 2.510.000 × 3% = 75.300 → 75.000
  expect(await G(page, "(t.set(22, H(6)), [P.taxBlocked(), P.payTax()])")).toEqual(["Ngoài giờ làm việc", 0]);
  // không nộp, sang tuần sau: 75.000 × 1,1 = 82.500 → 83.000 (làm tròn nghìn) + thuế tuần mới 30.000
  expect(await tax(29, [1_000_000])).toEqual([113_000, { week: 3, amount: 113_000, paid: false, late: true }]);
  const m2 = await G(page, "s.money");
  await G(page, "(t.set(29, H(9)), b.officesPanel.show())"); // Ngày 29 = Thứ Hai
  await expect(off.locator('[data-paper="tax"]')).toContainText("Phải nộp 113.000đ");
  await off.locator('[data-apply="tax"]').tap();
  expect(await G(page, "[P.taxOwed, s.money, P.data.taxPaidTotal]")).toEqual([0, m2 - 113_000, 113_000]);
  await expect(off.locator('[data-paper="tax"]')).toContainText("Không nợ thuế");
  await off.locator('[data-panel="close"]').tap();
  // chưa đăng ký hộ kinh doanh thì không tính thuế
  expect(await G(page, "(st.update((d) => { delete d.papers.docs.biz; delete d.papers.tax; }), t.set(36, H(6)), P.onNewDay(36), P.tax ?? null)")).toBeNull();

  // --- lưu / tải lại ---
  const saved = await G(page, "(b.saveNow(), JSON.stringify(s.papers))");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; g.world.life.crowdEnabled = false; });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  expect(await G(page, "JSON.stringify(s.papers)")).toBe(saved);
  // save cũ: chưa có giấy tờ, không lỗi
  await G(page, "g.demo()");
  await page.waitForTimeout(500);
  expect(await G(page, "[P.status('biz'), P.taxOwed, P.trustMul]")).toEqual(["none", 0, 1]);
  expect(errors, errors.join("\n")).toEqual([]);
});
