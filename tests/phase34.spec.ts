import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 34 — Nhân vật có vai trò: chủ trọ, đối thủ, mối hàng, Quỹ tín dụng, sếp cũ / đồng nghiệp cũ. Mức tin cậy tác động thật tới việc làm ăn.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, E = g.events, D = g.debt, R = g.boot.roles, t = g.time, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const panel = (page: Page) => page.locator('[data-name="Event"]');

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => (window as any).__gpv.state.value.debt?.told === true || (window as any).__gpv.debt.enabled === false, null, { timeout: 60_000 });
  await page.waitForTimeout(400);
}
async function start(page: Page, id: string) {
  await G(page, `(E.start('${id}'), b.showEvent(0), 0)`);
  await expect(panel(page)).toBeVisible();
  await expect(panel(page)).toHaveAttribute("data-event", id);
  await expect(panel(page)).toHaveAttribute("data-stage", "ask");
}
async function pick(page: Page, i: number) {
  const b = panel(page).locator(`[data-choice="${i}"]`);
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await expect(panel(page)).toHaveAttribute("data-stage", "result");
}
async function done(page: Page) {
  const ok = panel(page).locator('[data-ev="ok"]');
  await ok.scrollIntoViewIfNeeded();
  await ok.tap();
  await expect(panel(page)).toBeHidden();
}
async function endDay(page: Page, day: number) {
  await G(page, `(t.set(${day}, 20 * 60), void b.daySummary(true), 0)`);
  const sum = page.locator('[data-name="DaySummary"]');
  await expect(sum).toBeVisible();
  return sum;
}
const next = async (page: Page) => { const sum = page.locator('[data-name="DaySummary"]'); await sum.locator('[data-panel="next"]').scrollIntoViewIfNeeded(); await sum.locator('[data-panel="next"]').tap(); await expect(sum).toBeHidden(); await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 30_000 }); };

const ROLES = ["landlord", "rival", "supplier", "lender", "office"];

test.setTimeout(240_000);

test("Phase 34: năm người có vai trò, mức tin cậy đổi theo lựa chọn và tác động thật tới tiền trọ, khách, giá nhập, phí vay, tiền tip", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { events: true, debt: true, hud: true, roles: true } as any);
  await newGame(page);
  // --- khởi đầu: ai cũng ở mức 2 "Bình thường", chưa có tác động nào ---
  expect(await G(page, "[R.enabled, " + JSON.stringify(ROLES) + ".map((id) => [R.trust(id), R.mul(id)]), D.rent, D.feePct, b.rateParts().length]")).toEqual([true, ROLES.map(() => [2, 1]), 350_000, 8, 12]);   // Phase 37 thêm thương hiệu, Phase 45 khách quen
  expect(await G(page, "E.all.filter((e) => e.id.startsWith('role-')).length")).toBeGreaterThanOrEqual(14);

  // --- Bà Tám: sửa cổng giúp → tin hơn → tiền trọ giảm 5%; cãi lại → kém tin ---
  await G(page, "(st.update((d) => { d.day = 8; d.money = 2_000_000; d.stock = { ...(d.stock ?? {}), beans: 1000, ice: 100, cup: 100, tea: 200 }; }), 0)");
  await start(page, "role-landlord-gate");
  await expect(panel(page)).toContainText("Bà Tám chủ trọ");
  await pick(page, 1);
  await expect(panel(page)).toContainText("Bà Tám tin bạn hơn");
  await done(page);
  expect(await G(page, "[R.trust('landlord'), R.rentMul, D.rent, D.dues()[0].amount, s.money, R.effect('landlord'), R.good('landlord'), R.mood('landlord')]")).toEqual([3, 0.95, 333_000, 333_000, 1_950_000, "Tiền trọ −5%", true, "Có cảm tình"]);

  // --- Anh Khoa: đua khuyến mãi → kém tin → mất 5% khách lâu dài (cộng thêm hậu quả ngắn hạn) ---
  await start(page, "role-rival-open");
  await pick(page, 1);
  await done(page);
  expect(await G(page, "[R.trust('rival'), R.rateMul, b.rateParts()[8], E.rateMul, E.tipMul]")).toEqual([1, 0.95, 0.95, 1.05, 0.7]);
  // cho mượn đá → hoà lại, hẹn ngày trả; ngày trả → giới thiệu khách
  await start(page, "role-rival-ice");
  await pick(page, 0);
  await done(page);
  expect(await G(page, "[R.trust('rival'), s.stock.ice, s.events.queue.map((q) => [q.id, q.day])]")).toEqual([2, 80, [["role-rival-return", 11]]]);
  await start(page, "role-rival-return");
  await pick(page, 0);
  await done(page);
  expect(await G(page, "[R.trust('rival'), R.rateMul, s.stock.ice, R.good('rival')]")).toEqual([3, 1.02, 110, true]);

  // --- Cô Hai: đặt cọc lấy hàng đều → giá nhập giảm thật trong cửa hàng ---
  const p0 = await G(page, "b.biz.costOf ? 0 : 0");
  const price0 = await G(page, "b.biz.priceMul * b.biz.costMul()");
  await start(page, "role-supplier-meet");
  await pick(page, 0);
  await done(page);
  expect(await G(page, "[R.trust('supplier'), R.costMul, s.stock.beans, s.money]")).toEqual([3, 0.97, 1300, 1_750_000]);
  expect(await G(page, "b.biz.priceMul * b.biz.costMul()")).toBeCloseTo(price0 * 0.97, 5);
  expect(p0).toBe(0);

  // --- Anh Quân: đơn phòng họp → tiền, kho giảm, tip tăng; từ chối → kém tin ---
  await start(page, "role-office-order");
  await pick(page, 0);
  await done(page);
  expect(await G(page, "[R.trust('office'), R.tipMul, s.stock.beans, s.stock.cup, s.money]")).toEqual([3, 1.05, 1150, 85, 2_080_000]);
  // thiếu hàng thì không nhận được đơn: nút bị khoá kèm lý do
  await G(page, "(st.update((d) => { d.stock.beans = 10; d.events.seen = {}; }), 0)");
  await start(page, "role-office-order");
  await expect(panel(page).locator('[data-choice="0"]')).toBeDisabled();
  await expect(panel(page)).toContainText("Cần 150 cà phê hạt trong kho");
  await pick(page, 2);
  await done(page);
  expect(await G(page, "[R.trust('office'), R.tipMul]")).toEqual([2, 1]);

  // --- Chị Hạnh: minh bạch sổ sách → phí vay giảm từ 8% còn 7,2%, tính đúng vào khoản vay mới ---
  await G(page, "(st.update((d) => { d.reputation = 200; }), R.change('lender', 1, 'thử'), 0)");
  expect(await G(page, "[R.trust('lender'), R.interestMul, D.feePct]")).toEqual([3, 0.9, 7.2]);
  await G(page, "(D.borrow('bank', 2_000_000), 0)");
  expect(await G(page, "[D.loan('bank').left, D.loan('bank').weekly]")).toEqual([2_144_000, 536_000]);

  // --- tối Chủ Nhật: đóng đủ → Bà Tám tin thêm; thiếu → kém tin, tiền trọ tăng lại ---
  await G(page, "(E.rng = () => 0.99, st.update((d) => { d.money = 3_000_000; delete d.events.queue; }), 0)");
  const t0 = await G(page, "R.trust('landlord')");
  await endDay(page, 14);
  await next(page);
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 15);
  expect(await G(page, "[R.trust('landlord'), D.rent, R.log[R.log.length - 1].why]")).toEqual([4, 315_000, "Đóng tiền trọ đúng hẹn"]);
  expect(t0).toBe(3);

  // --- bảng "Người làm ăn với quán": mở từ Sổ thu chi, đủ năm người, mức tin cậy và tác động ---
  await page.locator('[data-action="wallet"]').tap();
  const debt = page.locator('[data-name="Debt"]');
  await expect(debt).toBeVisible();
  await debt.locator('[data-debt="roles"]').tap();
  const rp = page.locator('[data-name="Roles"]');
  await expect(rp).toBeVisible();
  await expect(rp.locator("[data-role]")).toHaveCount(5);
  await expect(rp.locator('[data-role="landlord"]')).toHaveAttribute("data-trust", "4");
  await expect(rp.locator('[data-role="landlord"] [data-roles="effect"]')).toHaveText("Tiền trọ −10%");
  await expect(rp.locator('[data-role="landlord"] [data-roles="effect"]')).toHaveClass(/good/);
  await expect(rp.locator('[data-role="rival"] .role-bar i.on')).toHaveCount(3);
  await expect(rp.locator('[data-role="office"] [data-roles="effect"]')).toHaveText("Tiền tip: bình thường");
  await expect(rp.locator(".role-log-row").first()).toBeVisible();
  const vp = page.viewportSize()!;
  expect(await rp.locator(".role-card").evaluateAll((els, w) => els.every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= w + 0.5 && e.scrollWidth <= e.clientWidth + 1; }), vp.width), "thẻ không tràn ngang").toBe(true);
  expect(await rp.locator("img").evaluateAll((els) => els.every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0)), "đủ chân dung").toBe(true);
  await page.screenshot({ path: shot(info, "nguoi_lam_an_voi_quan") });
  expect(errors).toEqual([]);
});

test("Phase 34: thiếu tiền trọ làm Bà Tám kém tin; lưu và tải lại giữ mức tin cậy; tắt thì mọi hệ số bằng 1", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { events: true, debt: true, hud: true, roles: true } as any);
  await newGame(page);
  // kịch sàn / kịch trần, không vượt 0–5
  expect(await G(page, "[R.change('rival', -9), R.trust('rival'), R.rateMul, R.change('rival', -1), R.change('supplier', 9), R.trust('supplier'), R.costMul, R.mood('rival'), R.mood('supplier')]")).toEqual([-2, 0, 0.9, 0, 3, 5, 0.9, "Cạch mặt", "Như người nhà"]);
  // kém tin thì chuyện "lời ra tiếng vào" và "tính lại tiền trọ" mới có thể tới; tin thì không
  await G(page, "(st.update((d) => { d.day = 12; }), R.change('landlord', -1), 0)");
  const el = await G(page, "E.eligible().map((e) => e.id)");
  expect(el).toEqual(expect.arrayContaining(["role-rival-rumor", "role-landlord-talk"]));
  expect(await G(page, "[D.rent, R.effect('landlord'), R.good('landlord')]")).toEqual([375_000, "Tiền trọ +7%", false]);
  // qua đêm Chủ Nhật mà không đủ tiền: Bà Tám kém tin thêm một bậc, có ghi trong lời nhắn cuối tuần
  await G(page, "(E.rng = () => 0.99, st.update((d) => { d.money = 100_000; }), 0)");
  await endDay(page, 14);
  await next(page);
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 15);
  expect(await G(page, "[R.trust('landlord'), D.arrears > 0, D.rent]")).toEqual([0, true, 402_000]);
  // lưu, tải lại: giữ nguyên
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await G(page, "(b.saveNow(true), 0)");
  const snap = await G(page, "JSON.stringify(s.roles.trust)");
  await page.reload();
  if (await panel(page).isVisible()) { await pick(page, 0); await done(page); }
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  expect(await G(page, "JSON.stringify(s.roles.trust)")).toBe(snap);
  expect(await G(page, "[R.trust('rival'), R.trust('supplier'), R.log.length > 0]")).toEqual([0, 5, true]);
  // dữ liệu lưu hỏng được làm sạch; tắt thì hệ số bằng 1
  expect(await G(page, "(R.enabled = false, [R.rateMul, R.costMul, R.rentMul, D.rent, R.change('rival', 1)])")).toEqual([1, 1, 1, 350_000, 0]);
  expect(errors).toEqual([]);
});

test("Phase 34: bản tiếng Anh — bảng Người làm ăn với quán và các chuyện có vai trò đều đã dịch", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { events: true, debt: true, hud: true, roles: true } as any);
  await newGame(page);
  await G(page, "(st.update((d) => { d.day = 9; d.money = 900_000; }), R.change('supplier', 1, 'Mối hàng chợ đầu mối'), R.change('rival', -1, 'Xe cà phê mới đầu phố'), b.saveNow(true), b.backToMenu())");
  await page.evaluate(() => { sessionStorage.setItem("gpv.test.keep", "1"); });
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await page.locator('[data-menu="settings"]').tap();
  await page.waitForTimeout(350);
  const en = page.locator('[data-lang="en"]').first();
  await en.scrollIntoViewIfNeeded();
  await Promise.all([page.waitForEvent("load", { timeout: 30_000 }), en.tap()]);
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(600);
  await G(page, "(b.openRoles(), 0)");
  const rp = page.locator('[data-name="Roles"]');
  await expect(rp).toBeVisible();
  await expect(rp.locator(".head")).toContainText("People you do business with");
  await expect(rp.locator('[data-role="supplier"] [data-roles="effect"]')).toHaveText("Supply prices −3%");
  await expect(rp.locator('[data-role="rival"] [data-roles="effect"]')).toHaveText("Customers −5%");
  await expect(rp.locator('[data-role="rival"] [data-roles="mood"]')).toHaveText("Wary");
  await expect(rp.locator('[data-role="landlord"] .role-names')).toContainText("Landlady");
  await page.screenshot({ path: shot(info, "nguoi_lam_an_en") });
  await G(page, "(b.rolesPanel.close(), 0)");
  await start(page, "role-supplier-late");
  await expect(panel(page).locator('[data-ev="title"]')).toHaveText("Late delivery");
  await pick(page, 0);
  await expect(panel(page).locator('[data-ev="notes"]')).toContainText("Ms. Hai trusts you more (Supply prices −6%)");
  await done(page);
  // mọi câu của các chuyện có vai trò đều có bản dịch (không còn dấu tiếng Việt ngoài tên riêng)
  const left: string[] = await page.evaluate(() => {
    const g = (window as any).__gpv, out: string[] = [];
    const names = /Café|Tám|Hạnh|Quân|Thảo|bạc xỉu|Cô Ba|Cà Phê Góc Phố|Góc Phố|(?<=\d)đ/g;
    const shop = g.events.ctx().shop, me = g.events.ctx().name;
    const check = (vi: string) => { const e = g.tr(vi).split(shop).join("").split(me).join("").replace(names, ""); if (/[ăâêôơưđàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i.test(e)) out.push(vi.slice(0, 60)); };
    const c = g.events.ctx();
    for (const e of g.events.all.filter((x: any) => x.id.startsWith("role-"))) {
      check(e.title); if (e.name) check(e.name); check(e.text(c));
      for (const ch of e.choices) { check(ch.text); check(ch.result); const n = ch.need?.(c); if (n) check(n); for (const f of ch.effects) if (f.t === "mod") check(f.note); }
    }
    return out;
  });
  expect(left, "câu chưa dịch").toEqual([]);
  expect(await page.evaluate(() => [...(window as any).__gpv.untranslated])).toEqual([]);
  expect(errors).toEqual([]);
});
