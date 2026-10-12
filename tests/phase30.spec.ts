import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 30 — Bắt đầu từ số 0: tiền trọ mỗi tối Chủ Nhật, mượn mẹ, vay quỹ tín dụng, trễ hẹn, cạn vốn thì Cô Ba cho mua chịu.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, D = g.debt, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
/** Kết thúc ngày `day` rồi sang ngày mới. */
async function endDay(page: Page, day: number) {
  await G(page, `(t.set(${day}, H(20)), void b.daySummary(true), 0)`);
  const sum = page.locator('[data-name="DaySummary"]');
  await expect(sum).toBeVisible();
  return sum;
}
const next = async (page: Page) => { const sum = page.locator('[data-name="DaySummary"]'); await sum.locator('[data-panel="next"]').scrollIntoViewIfNeeded(); await sum.locator('[data-panel="next"]').tap(); await expect(sum).toBeHidden(); await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 30_000 }); };

test("Phase 30: Sổ thu chi, tiền trọ Chủ Nhật, mượn mẹ, vay quỹ tín dụng, trả bớt / trả hết", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { debt: true });
  await newGame(page);
  const vp = page.viewportSize()!;
  expect(await G(page, "[D.enabled, D.total, D.rentDue, D.duesTotal, D.overdue, s.money]")).toEqual([true, 0, 7, 350_000, false, 1_000_000]);

  // --- chạm vào số tiền → mở Sổ thu chi; nằm gọn màn hình, không tràn ---
  await page.locator('[data-action="wallet"]').tap();
  const panel = page.locator('[data-name="Debt"]');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-debt="head"]')).toContainText("Không nợ ai đồng nào");
  await expect(panel.locator("h3").first()).toHaveText("Tối Chủ Nhật phải trả (còn 6 ngày)");
  await expect(panel.locator('[data-due="rent"]')).toContainText("350.000đ");
  await expect(panel.locator('[data-due="total"]')).toHaveClass(/pos/);
  const card = (await panel.locator(".card").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "Sổ thu chi tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  expect(await panel.locator(".plan-card").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length), "Thẻ bị tràn ngang").toBe(0);
  // quỹ tín dụng cần uy tín Lv.2; Cô Ba chỉ giúp khi cạn vốn
  await expect(panel.locator('[data-offer="bank"]')).toContainText("Cần uy tín Lv.2");
  await expect(panel.locator('[data-borrow="bank-2000000"]')).toBeDisabled();
  await expect(panel.locator('[data-debt="help"]')).toBeDisabled();
  await expect(panel.locator('[data-offer="help"]')).toContainText("Chỉ khi cạn vốn và hết nguyên liệu");
  await page.screenshot({ path: shot(info, "so_thu_chi") });

  // --- mượn mẹ 1 triệu: tiền vào ngay, không lãi, hẹn 14 ngày; không mượn chồng ---
  const fam = panel.locator('[data-borrow="family-1000000"]');
  await fam.scrollIntoViewIfNeeded();
  const size = (await fam.boundingBox())!;
  expect(size.height, "nút vay đủ lớn để bấm").toBeGreaterThanOrEqual(40);
  await fam.tap();
  await expect(page.locator(".toast")).toContainText("Mẹ đưa 1.000.000đ");
  expect(await G(page, "[s.money, D.total, D.loan('family'), D.blocked('family'), D.borrow('family', 500000)]")).toEqual([2_000_000, 1_000_000, { kind: "family", left: 1_000_000, due: 15 }, "Trả xong khoản đang mượn mẹ đã.", null]);
  await expect(panel.locator('[data-debt="head"]')).toContainText("Đang nợ: 1.000.000đ");
  await expect(panel.locator('[data-loan="family"]')).toContainText("Hẹn trả xong: ngày 15 (Thứ Hai), còn 14 ngày.");
  // trả bớt 200k rồi trả hết
  await panel.locator('[data-repay="family-part"]').tap();
  expect(await G(page, "[s.money, D.loan('family').left]")).toEqual([1_800_000, 800_000]);
  await panel.locator('[data-repay="family-all"]').tap();
  await expect(page.locator(".toast")).toContainText("Nhẹ cả người");
  expect(await G(page, "[s.money, D.loans, D.total]")).toEqual([1_000_000, [], 0]);
  await expect(panel.locator("[data-loan]")).toHaveCount(0);

  // --- đủ uy tín Lv.2 → vay quỹ tín dụng 2 triệu: tổng 2.160.000đ, 4 kỳ × 540.000đ, hẹn tới Chủ Nhật thứ tư ---
  await G(page, "(st.update((d) => { d.reputation = 40; d.repLevel = 2; }), b.debtPanel.show(), 0)");
  const bank = panel.locator('[data-borrow="bank-2000000"]');
  await bank.scrollIntoViewIfNeeded();
  await expect(bank).toBeEnabled();
  await bank.tap();
  await expect(page.locator(".toast")).toContainText("Mỗi tối Chủ Nhật trả 540.000đ, tổng 2.160.000đ");
  expect(await G(page, "[s.money, D.loan('bank'), D.duesTotal, D.dues().map((x) => x.key)]")).toEqual([3_000_000, { kind: "bank", left: 2_160_000, weekly: 540_000, due: 28 }, 890_000, ["rent", "bank"]]);
  await expect(panel.locator('[data-loan="bank"]')).toContainText("Mỗi tối Chủ Nhật tự trả 540.000đ");
  await page.screenshot({ path: shot(info, "so_thu_chi_dang_vay") });
  await panel.locator('[data-panel="close"]').tap();
  await expect(panel).toBeHidden();

  // --- Thứ Bảy nhắc trước; tối Chủ Nhật sổ tổng kết báo khoản phải trả; sang ngày mới thì trừ tiền ---
  expect(await G(page, "[D.reminders(6), D.reminders(7), D.reminders(3)]")).toEqual([["Tối mai tới hẹn trả tiền trọ và các khoản góp: 890.000đ"], ["Tối nay trả tiền trọ và các khoản góp: 890.000đ"], []]);
  let sum = await endDay(page, 6);
  await expect(sum.locator('[data-sum="dues"]')).toHaveCount(0); // chưa phải Chủ Nhật
  await next(page);
  expect(await G(page, "[s.day, s.money, D.loan('bank').left]")).toEqual([7, 3_000_000, 2_160_000]);
  sum = await endDay(page, 7);
  await expect(sum.locator('[data-sum="dues"]')).toContainText("Tối nay phải trả");
  await expect(sum.locator('[data-sum="due-rent"]')).toContainText("−350.000đ");
  await expect(sum.locator('[data-sum="due-bank"]')).toContainText("−540.000đ");
  const dues = sum.locator('[data-sum="dues"]');
  await dues.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "tong_ket_chu_nhat") });
  await next(page);
  expect(await G(page, "[s.day, s.money, D.loan('bank').left, D.arrears, s.reputation, D.rentDue]")).toEqual([8, 2_110_000, 1_620_000, 0, 40, 14]);
  await expect(page.locator(".toast")).toContainText("Đã trả tiền trọ tuần này");

  // --- trả hết sớm khoản vay: không mất thêm phí ---
  expect(await G(page, "[D.repay('bank', Infinity), s.money, D.loans]")).toEqual([1_620_000, 490_000, []]);
  expect(errors).toEqual([]);
});

test("Phase 30: thiếu tiền trọ, trễ kỳ góp, quá hẹn không vay thêm được, cạn vốn thì mua chịu, lưu – tải", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { debt: true });
  await newGame(page);

  // --- thiếu tiền trọ: trả được bao nhiêu thì trả, phần thiếu ghi nợ, −3 uy tín, tiền không âm ---
  await G(page, "(st.update((d) => { d.money = 100000; d.reputation = 40; d.repLevel = 2; }), 0)");
  let sum = await endDay(page, 7);
  await expect(sum.locator('[data-sum="dues"]')).toContainText("còn thiếu 250.000đ");
  await next(page);
  expect(await G(page, "[s.money, D.arrears, D.lateWeeks, s.reputation, D.overdue, D.duesTotal, D.blocked('family')]")).toEqual([0, 250_000, 1, 37, true, 600_000, "Đang có khoản quá hẹn. Trả xong rồi mới vay thêm được."]);
  await expect(page.locator(".toast")).toContainText("bà chủ trọ cho khất sang tuần sau");
  // trả khoản thiếu trong Sổ thu chi → vay lại được
  await G(page, "(st.update((d) => { d.money = 300000; }), b.debtPanel.show(), 0)");
  const panel = page.locator('[data-name="Debt"]');
  await expect(panel.locator('[data-loan="rent"]')).toHaveClass(/late/);
  await expect(panel.locator('[data-loan="rent"]')).toContainText("Tiền trọ còn thiếu: 250.000đ");
  await page.screenshot({ path: shot(info, "thieu_tien_tro") });
  await panel.locator('[data-repay="rent-all"]').tap();
  expect(await G(page, "[s.money, D.arrears, D.lateWeeks, D.overdue, D.blocked('family')]")).toEqual([50_000, 0, 0, false, null]);
  await panel.locator('[data-panel="close"]').tap();

  // --- trễ kỳ góp: phí trễ 2% phần thiếu cộng vào nợ, −2 uy tín, chưa vay thêm được ---
  expect(await G(page, "(D.borrow('bank', 5000000), [s.money, D.loan('bank')])")).toEqual([5_050_000, { kind: "bank", left: 5_400_000, weekly: 1_350_000, due: 35 }]);
  await G(page, "(st.update((d) => { d.money = 850000; }), 0)");
  expect(await G(page, "(() => { const r = D.settleWeek(); return [r, s.money, D.loan('bank'), s.reputation, D.overdue]; })()")).toEqual([
    { paid: 850_000, rentShort: 0, bankShort: 850_000, lateFee: 17_000, repLost: 2, notes: ["Đã trả tiền trọ tuần này.", "Trễ kỳ trả góp: Quỹ tín dụng tính thêm phí trễ hẹn."] }, 0, { kind: "bank", left: 4_917_000, weekly: 1_350_000, due: 35, late: 1 }, 35, true]);
  // kỳ sau trả đủ → hết trễ
  await G(page, "(st.update((d) => { d.money = 2000000; }), 0)");
  expect(await G(page, "(() => { const r = D.settleWeek(); return [r.bankShort, s.money, D.loan('bank').left, D.loan('bank').late, D.overdue]; })()")).toEqual([0, 300_000, 3_567_000, undefined, false]);

  // --- mượn mẹ quá hẹn: không phạt tiền nhưng chưa vay thêm được; có lời nhắc ---
  expect(await G(page, "(D.repay('bank', 0), st.update((d) => { d.money = 9000000; }), D.repay('bank', Infinity), D.borrow('family', 500000), t.set(22, H(8)), [D.loan('family').due, D.reminders(20), D.overdue, t.set(23, H(8)), D.overdue, D.reminders(23), D.blocked('bank')])")).toEqual(
    [22, ["Tối mai tới hẹn trả tiền trọ và các khoản góp: 350.000đ", "Còn 2 ngày tới hẹn trả mẹ 500.000đ"], false, undefined, true, ["Đã quá hẹn trả mẹ 500.000đ"], "Đang có khoản quá hẹn. Trả xong rồi mới vay thêm được."]);
  await G(page, "(D.repay('family', Infinity), 0)");

  // --- cạn vốn + hết nguyên liệu: Cô Ba cho mua chịu, ghi sổ 150k, 7 ngày sau mới xin lại được ---
  expect(await G(page, "[D.helpBlocked(b.canBrewAny()), D.help(b.canBrewAny())]")).toEqual(["Chỉ khi cạn vốn và hết nguyên liệu, Cô Ba mới cho mua chịu.", false]);
  await G(page, "(st.update((d) => { d.money = 20000; for (const k of Object.keys(d.stock)) d.stock[k] = 0; d.ready = []; }), b.debtPanel.show(), 0)");
  expect(await G(page, "b.canBrewAny()")).toBe(false);
  const help = panel.locator('[data-debt="help"]');
  await help.scrollIntoViewIfNeeded();
  await expect(help).toBeEnabled();
  await page.screenshot({ path: shot(info, "co_ba_cho_mua_chiu") });
  await help.tap();
  await expect(page.locator(".toast")).toContainText("bán được rồi trả cô");
  expect(await G(page, "[s.money, s.stock.beans, s.stock.sugar, s.stock.ice, s.stock.cup, D.loan('coba'), b.canBrewAny(), D.helpBlocked(false)]")).toEqual([20_000, 200, 100, 40, 10, { kind: "coba", left: 150_000, due: 30 }, true, "Trả xong gói mua chịu lần trước đã."]);
  await expect(panel.locator('[data-loan="coba"]')).toContainText("Cô Ba (mua chịu): 150.000đ");
  expect(await G(page, "(st.update((d) => { d.money = 150000; }), D.repay('coba', Infinity), [D.loans, D.helpBlocked(false)])")).toEqual([[], "Cô Ba mới cho mua chịu rồi. 7 ngày nữa hãy hỏi lại."]);
  expect(await G(page, "(t.set(30, H(8)), st.update((d) => { for (const k of Object.keys(d.stock)) d.stock[k] = 0; }), D.helpBlocked(false))")).toBe(null);
  await panel.locator('[data-panel="close"]').tap();

  // --- lưu rồi tải lại: khoản nợ còn nguyên; dữ liệu hỏng được làm sạch ---
  await G(page, "(st.update((d) => { d.money = 500000; }), D.borrow('family', 2000000), b.saveNow(), 0)");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("gpv.save")!).state.debt);
  expect(saved.loans).toEqual([{ kind: "family", left: 2_000_000, due: 44 }]);
  await page.evaluate(() => { const f = JSON.parse(localStorage.getItem("gpv.save")!); f.state.debt.loans.push({ kind: "bank", left: -5 }, { kind: "x", left: 9 }, { kind: "family", left: 77 }); f.state.debt.arrears = "abc"; localStorage.setItem("gpv.save", JSON.stringify(f)); sessionStorage.setItem("gpv.test.keep", "1"); });
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  expect(await G(page, "[D.loans, D.arrears, D.total, s.money]")).toEqual([[{ kind: "family", left: 2_000_000, due: 44 }], 0, 2_000_000, 2_500_000]);
  expect(errors).toEqual([]);
});

test("Phase 30: ván cũ được báo luật mới, bản tiếng Anh, xoay ngang, tắt được cho test cũ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { debt: true });
  await newGame(page);
  await page.waitForFunction(() => (window as any).__gpv.state.value.debt?.told === true, null, { timeout: 60_000 }); // ván mới đã vào hẳn
  // ván cũ (chưa có sổ nợ) ở ngày 12 → vào lại thì báo một lần
  await G(page, "(t.set(12, H(9)), st.update((d) => { delete d.debt; d.money = 200000; }), b.saveNow(), 0)");
  await page.evaluate(() => { sessionStorage.setItem("gpv.test.keep", "1"); });
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await expect(page.locator(".toast")).toContainText("mỗi tối Chủ Nhật trả 350.000đ tiền trọ", { timeout: 15_000 });
  expect(await G(page, "[s.debt, D.rentDue, D.firstNotice()]")).toEqual([{ told: true }, 14, false]);

  // tiếng Anh: không còn chữ Việt trong Sổ thu chi
  await G(page, "(b.saveNow(), b.backToMenu())");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await page.locator('[data-menu="settings"]').tap();
  await page.waitForTimeout(350);
  const en = page.locator('[data-name="SettingsPanel"] [data-lang="en"]');
  await en.scrollIntoViewIfNeeded();
  await Promise.all([page.waitForEvent("load", { timeout: 30_000 }), en.tap()]);
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(D.borrow('family', 500000), b.debtPanel.show(), 0)");
  const panel = page.locator('[data-name="Debt"]');
  await expect(panel).toBeVisible();
  await expect(panel.locator(".head")).toContainText("Money book");
  await expect(panel.locator('[data-offer="family"]')).toContainText("Borrow from Mum");
  await expect(panel.locator('[data-due="rent"]')).toContainText("This week's rent");
  await expect(panel.locator('[data-loan="family"]')).toContainText("Mum: 500.000đ");
  const text = await panel.evaluate((e) => e.textContent ?? "");
  expect(text.match(/[ăâêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáèéìíòóùúý][^.]{0,24}/gi) ?? [], "còn chữ chưa dịch").toEqual([]);
  await page.screenshot({ path: shot(info, "so_thu_chi_en") });

  // xoay ngang: bảng vẫn nằm gọn
  const vp = page.viewportSize()!;
  await page.setViewportSize({ width: vp.height, height: vp.width });
  await page.waitForTimeout(600);
  const card = (await panel.locator(".card").boundingBox())!;
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "Sổ thu chi tràn khi xoay ngang").toBeLessThanOrEqual(vp.width + 0.5);
  expect(card.x + card.width).toBeLessThanOrEqual(vp.height + 0.5);
  await page.screenshot({ path: shot(info, "so_thu_chi_ngang") });
  expect(errors).toEqual([]);
});
