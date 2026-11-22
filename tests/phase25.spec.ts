import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 25 — Hướng dẫn & ngày đầu tiên: đặt tên, Chú Tư chào, mua – pha – bán ly đầu, hết Ngày 1.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, T = g.tutorial, biz = b.biz, cs = w.customers, d = g.dialogue, t = g.time, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
/** Đọc hết hội thoại đang mở; trả về các câu đã hiện. picks = lựa chọn ở mỗi chỗ rẽ. */
const readAll = (page: Page, picks: number[] = []) => page.evaluate(async (picks) => {
  const d = (window as any).__gpv.dialogue; const seen: string[] = []; let k = 0;
  for (let i = 0; i < 60; i++) {
    const s = d.state; if (!s.open) break;
    if (!seen.includes(s.speaker + ": " + s.text)) seen.push(s.speaker + ": " + s.text);
    if (s.typing) d.advance(); else if (s.choices.length) d.choose(picks[k++] ?? 0); else d.advance();
    await new Promise((r) => setTimeout(r, 30));
  }
  return seen;
}, picks);
const waitDialogue = (page: Page) => page.waitForFunction(() => (window as any).__gpv.dialogue.state.open === true, null, { timeout: 20_000 });
const box = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox())!;
const overlap = (a: any, b: any) => !(a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1);

/** Sau lời Chú Tư: nhiệm vụ "Nói chuyện với chú Tư" tự hoàn thành → nhận thưởng. */
async function claimIntro(page: Page) {
  const done = page.locator('[data-name="QuestDone"]');
  await expect(done).toBeVisible();
  await expect(done).toContainText("Nói chuyện với chú Tư");
  await done.locator('[data-panel="claim"]').tap();
  await expect(done).toBeHidden();
}

async function start(page: Page, name = "", shop = "") {
  await page.locator('[data-menu="new"]').tap();
  const panel = page.locator('[data-name="NewGamePanel"]');
  await expect(panel).toBeVisible();
  if (name) await panel.locator('[data-field="name"]').fill(name);
  if (shop) await panel.locator('[data-field="shop"]').fill(shop);
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
}

test("Phase 25: đặt tên, Chú Tư hướng dẫn, mua – pha – bán ly đầu tiên, hết Ngày 1", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { tutorial: true, life: true });
  const bar = page.locator('[data-name="Tutorial"]');

  // --- bảng Chơi mới có hai ô đặt tên, nằm gọn trong màn hình ---
  await page.locator('[data-menu="new"]').tap();
  const ng = page.locator('[data-name="NewGamePanel"]');
  await expect(ng.locator('[data-field="name"]')).toHaveAttribute("placeholder", "Chủ quán");
  await expect(ng.locator('[data-field="shop"]')).toHaveAttribute("placeholder", "Cà Phê Góc Phố");
  const vp = page.viewportSize()!;
  const card = await box(page, '[data-name="NewGamePanel"] .card');
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "Bảng Chơi mới tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  for (const f of ["name", "shop"]) { const bb = await box(page, `[data-name="NewGamePanel"] [data-field="${f}"]`); expect(bb.height, "Ô nhập quá thấp").toBeGreaterThanOrEqual(30); expect(bb.x + bb.width).toBeLessThanOrEqual(card.x + card.width); }
  await ng.locator('[data-field="name"]').fill("Phong");
  await ng.locator('[data-field="shop"]').fill("Quán Phố Nhỏ");
  await page.screenshot({ path: shot(info, "choi_moi_dat_ten") });
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");

  // --- mở đầu: Chú Tư gọi đúng tên, nhắc đúng tên quán ---
  await waitDialogue(page);
  expect(await G(page, "[T.step, T.active, T.holdCustomers, b.achievements.profile]")).toEqual(["intro", true, true, { name: "Phong", shop: "Quán Phố Nhỏ" }]);
  await expect(bar).toBeHidden();
  await page.waitForTimeout(700);
  await page.screenshot({ path: shot(info, "huong_dan_chu_tu") });
  const intro = await readAll(page, [0]);
  expect(intro.length).toBe(3);   // 0.67: Chú Tư nói ngắn lại (trước 4 câu)
  expect(intro[0]).toContain("Chú Tư: Ủa, Phong đó hả?");
  expect(intro[1]).toContain("Bạn: ");
  expect(intro[1]).toContain("“Quán Phố Nhỏ”");
  await claimIntro(page);
  expect(await G(page, "[b.quests.isActive('talk-chu-tu'), (s.completed ?? []).includes('talk-chu-tu'), s.money, s.reputation]")).toEqual([false, true, 1_050_000, 5]);

  // --- bước 1/4: mua nguyên liệu — bảng hướng dẫn hiện, nút Cửa hàng sáng lên, khách chưa tới ---
  await expect(bar).toBeVisible();
  await expect(bar.locator(".tut-step")).toHaveText("Hướng dẫn 1/4");
  await expect(bar.locator(".tut-title")).toHaveText("Mua nguyên liệu");
  expect(await G(page, "[T.step, cs.rate(), [...document.querySelectorAll('.tut-target')].map((e) => e.dataset.action)]")).toEqual(["buy", 0, ["shop"]]);
  const bb = await box(page, '[data-name="Tutorial"]');
  expect(bb.x).toBeGreaterThanOrEqual(0);
  expect(bb.x + bb.width, "Bảng hướng dẫn tràn ngang").toBeLessThanOrEqual(vp.width + 0.5);
  for (const other of ["QuestPanel", "RightActionMenu", "BottomNavigation", "TopHUD"]) expect(overlap(bb, await box(page, `[data-name="${other}"]`)), "Bảng hướng dẫn đè lên " + other).toBe(false);
  const skip = await box(page, '[data-tut="skip"]');
  expect(Math.min(skip.width, skip.height), "Nút Bỏ qua quá nhỏ").toBeGreaterThanOrEqual(30);
  await page.screenshot({ path: shot(info, "huong_dan_buoc_1") });
  // việc khác (pha trước khi mua) không làm nhảy bước
  expect(await G(page, "[T.event('brewed'), T.event('sold'), T.step]")).toEqual([false, false, "buy"]);
  await G(page, "b.showShop()");
  const shop = page.locator('[data-name="Shop"]');
  await expect(shop).toBeVisible();
  // vòng sáng đi theo vào trong bảng: dấu + của Đá viên → nút Mua hàng
  const lit = () => page.evaluate(() => [...document.querySelectorAll(".tut-target")].map((e) => (e as HTMLElement).dataset.qty ?? (e as HTMLElement).dataset.panel ?? (e as HTMLElement).dataset.brew ?? (e as HTMLElement).dataset.serve ?? (e as HTMLElement).dataset.action));
  await expect.poll(lit).toEqual(["plus"]);
  await shop.locator('[data-pack="ice"] [data-qty="plus"]').tap();
  await expect.poll(lit).toEqual(["buy"]);
  await page.screenshot({ path: shot(info, "huong_dan_trong_bang") });
  await shop.locator('[data-panel="buy"]').tap();
  await shop.locator(".x").tap();
  await expect(shop).toBeHidden();

  // --- bước 2/4: pha ly đầu tiên ---
  await expect(bar.locator(".tut-step")).toHaveText("Hướng dẫn 2/4");
  expect(await G(page, "[T.step, s.money, [...document.querySelectorAll('.tut-target')].map((e) => e.dataset.action)]")).toEqual(["brew", 1_038_000, ["stall"]]);
  await page.locator('[data-action="stall"]').tap();
  const stall = page.locator('[data-name="Stall"]');
  await expect(stall).toBeVisible();
  await expect.poll(lit).toEqual(["den"]);
  await G(page, "(b.brewPanel.debugPos = 0.5, 0)");
  await stall.locator('[data-brew="sua"]').tap();
  await page.waitForTimeout(400);
  await G(page, "(() => { for (let i = 0; i < 4; i++) b.brewPanel.hit(); })()");
  await expect(stall).toBeVisible();
  await G(page, "(b.brewPanel.debugPos = null, 0)");
  await stall.locator(".btn.x").tap();
  await expect(stall).toBeHidden();

  // --- bước 3/4: có đúng một vị khách gọi đúng món trên khay, chờ rất lâu ---
  await expect(bar.locator(".tut-step")).toHaveText("Hướng dẫn 3/4");
  await page.waitForFunction(() => (window as any).__gpv.world.customers.queue.length === 1, null, { timeout: 20_000 });
  expect(await G(page, "[T.step, biz.ready.length, cs.queue.length, cs.queue[0].recipe, cs.queue[0].max, cs.rate(), [...document.querySelectorAll('.tut-target')].map((e) => e.dataset.action)]")).toEqual(["sell", 1, 1, "sua", 9999, 0, ["sell"]]);
  await page.screenshot({ path: shot(info, "huong_dan_buoc_3") });

  // --- thoát giữa chừng rồi vào lại: vẫn ở bước 3, khách đầu tiên quay lại ---
  await G(page, "(b.saveNow(true), 0)");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await expect(bar.locator(".tut-step")).toHaveText("Hướng dẫn 3/4");
  await page.waitForFunction(() => (window as any).__gpv.world.customers.queue.length === 1, null, { timeout: 20_000 });
  expect(await G(page, "[T.step, cs.queue.length, cs.queue[0].recipe, b.achievements.profile.name]")).toEqual(["sell", 1, "sua", "Phong"]);

  // --- bán ly đầu tiên bằng nút Bán hàng ---
  await G(page, "(() => { const c = cs.queue[0]; for (let i = 0; i < 300 && c.state !== 'waiting'; i++) w.step(0.25); return c.state; })()");
  await page.locator('[data-action="sell"]').tap();
  const orders = page.locator('[data-name="Orders"]');
  await expect(orders).toBeVisible();
  await expect.poll(lit).toEqual(["ready"]);
  await orders.locator('[data-serve="ready"]').first().tap();
  await waitDialogue(page);
  const praise = await readAll(page, [0]);
  expect(praise.length).toBe(2);
  expect(praise[0]).toContain("Chú Tư: Mở hàng rồi đó!");
  expect(await G(page, "[T.step, s.today.cups, T.holdCustomers, cs.rate() > 0]")).toEqual(["day", 1, false, true]);

  // --- bước 4/4: hết Ngày 1 → xem tổng kết → sang ngày mới là xong hướng dẫn ---
  await expect(bar.locator(".tut-step")).toHaveText("Hướng dẫn 4/4");
  expect(await G(page, "document.querySelectorAll('.tut-target').length")).toBe(0);
  await G(page, "(cs.clear(), t.set(1, 23 * 60 + 57), w.step(4))");
  const sum = page.locator('[data-name="DaySummary"]');
  await expect(sum).toBeVisible();
  await expect(sum).toContainText("Ngày 1 · Thứ Hai");
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2);
  expect(await G(page, "[T.step, T.active, T.skipped, s.tutorial]")).toEqual(["done", false, false, { step: "done" }]);
  await expect(bar).toBeHidden();
  await expect(page.locator(".toast")).toContainText("Xong hướng dẫn");
  expect(await G(page, "JSON.parse(localStorage.getItem('gpv.save')).state.tutorial")).toEqual({ step: "done" });

  // --- mẹo lần đầu: mở bảng Nâng cấp lần đầu có mẹo, bấm Đã hiểu thì mất; mở lần sau không hiện nữa ---
  await page.waitForTimeout(3200);
  await page.locator('[data-action="upgrade"]').tap();
  const up = page.locator('[data-name="Upgrade"]');
  await expect(up).toBeVisible();
  await expect(up.locator(".tip")).toContainText("Mỗi hạng mục có 3 mức");
  const tipBox = await box(page, '[data-name="Upgrade"] .tip'), upCard = await box(page, '[data-name="Upgrade"] .card');
  expect(tipBox.x + tipBox.width, "Mẹo tràn khỏi bảng").toBeLessThanOrEqual(upCard.x + upCard.width + 0.5);
  expect(upCard.y + upCard.height, "Bảng có mẹo tràn màn hình").toBeLessThanOrEqual(page.viewportSize()!.height + 0.5);
  await page.screenshot({ path: shot(info, "meo_lan_dau") });
  await up.locator(".tip-ok").tap();
  await expect(up.locator(".tip")).toHaveCount(0);
  await up.locator(".btn.x").tap();
  await expect(up).toBeHidden();
  await page.locator('[data-action="upgrade"]').tap();
  await expect(up).toBeVisible();
  await expect(up.locator(".tip")).toHaveCount(0);
  await up.locator(".btn.x").tap();
  await expect(up).toBeHidden();
  expect(await G(page, "s.tips")).toEqual(["Brew", "Upgrade"]);   // 0.67: mẹo cách pha khi mở quầy lần đầu

  // --- Cài đặt › Xem lại hướng dẫn: Chú Tư nói lại, bảng 4 bước chạy lại, mẹo hiện lại; không thưởng lần hai ---
  const money = await G(page, "s.money");
  await page.locator('[data-name="SettingsButton"]').tap();
  const set = page.locator('[data-name="SettingsPanel"]');
  await expect(set).toBeVisible();
  const replay = set.locator('[data-panel="replay-tutorial"]');
  await replay.scrollIntoViewIfNeeded();
  await replay.tap();
  await waitDialogue(page);
  expect((await readAll(page, [0]))[0]).toContain("Ủa, Phong đó hả?");
  await expect(bar.locator(".tut-step")).toHaveText("Hướng dẫn 1/4");
  expect(await G(page, "[T.step, s.tips, s.money, document.querySelector('[data-name=QuestDone]').hidden]")).toEqual(["buy", [], money, true]);
  await page.locator('[data-tut="skip"]').tap();
  await expect(bar).toBeHidden();

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 25: bỏ qua hướng dẫn, tên mặc định, save cũ không bị hướng dẫn lại", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { tutorial: true });
  const bar = page.locator('[data-name="Tutorial"]');

  // --- để trống tên → dùng tên mặc định; chọn "Bỏ qua" ngay trong lời Chú Tư ---
  await start(page);
  await waitDialogue(page);
  const intro = await readAll(page, [1]);
  expect(intro[0]).toContain("Ủa, Chủ quán đó hả?");
  expect(await G(page, "[T.step, T.skipped, T.active, b.achievements.profile, cs.rate() > 0]")).toEqual(["done", true, false, { name: "Chủ quán", shop: "Cà Phê Góc Phố" }, true]);
  await expect(bar).toBeHidden();
  await expect(page.locator(".toast")).toContainText("Đã bỏ qua hướng dẫn");
  // bỏ qua rồi thì mua / pha / bán không gọi hướng dẫn lại
  expect(await G(page, "[T.event('bought'), T.event('brewed'), T.event('sold'), T.event('newDay'), T.step]")).toEqual([false, false, false, false, "done"]);

  // --- ván mới khác: tên dài bị cắt còn 16 ký tự; bỏ qua bằng nút trên bảng hướng dẫn ---
  await G(page, "b.backToMenu()");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await start(page, "Nguyễn Thành Phong Rất Dài", "Quán");
  await waitDialogue(page);
  await readAll(page, [0]);
  await claimIntro(page);
  await expect(bar).toBeVisible();
  expect(await G(page, "[T.step, b.achievements.profile]")).toEqual(["buy", { name: "Nguyễn Thành Phon".slice(0, 16), shop: "Quán" }]);
  await page.locator('[data-tut="skip"]').tap();
  await expect(bar).toBeHidden();
  expect(await G(page, "[T.step, T.skipped, document.querySelectorAll('.tut-target').length]")).toEqual(["done", true, 0]);

  // --- save của bản cũ (chưa có mục hướng dẫn): vào chơi tiếp không có hội thoại, không có bảng hướng dẫn ---
  await G(page, "(st.update((d) => { delete d.tutorial; }), b.saveNow(true), b.backToMenu())");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(1200);
  expect(await G(page, "[T.step, T.active, d.state.open, s.tutorial]")).toEqual(["done", false, false, undefined]);
  await expect(bar).toBeHidden();

  // --- thoát khi Chú Tư chưa nói xong: vào lại thì chú nói lại từ đầu ---
  await G(page, "b.backToMenu()");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await start(page, "Mai Anh");
  await waitDialogue(page);
  await G(page, "b.backToMenu()");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  expect(await G(page, "JSON.parse(localStorage.getItem('gpv.save')).state.tutorial")).toEqual({ step: "intro" });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await waitDialogue(page);
  expect((await readAll(page, [0]))[0]).toContain("Ủa, Mai Anh đó hả?");
  await claimIntro(page);
  expect(await G(page, "T.step")).toBe("buy");

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 25: bảng hướng dẫn ở cỡ nút mặc định và khi xoay ngang, bản tiếng Anh", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { tutorial: true, hud: true });
  const bar = page.locator('[data-name="Tutorial"]');
  await start(page, "Phong");
  await waitDialogue(page);
  await readAll(page, [0]);
  await claimIntro(page);
  await expect(bar).toBeVisible();
  const check = async (label: string) => {
    const vp = page.viewportSize()!;
    const bb = await box(page, '[data-name="Tutorial"]');
    expect(bb.x, label).toBeGreaterThanOrEqual(0);
    expect(bb.y, label).toBeGreaterThanOrEqual(0);
    expect(bb.x + bb.width, label + ": tràn ngang").toBeLessThanOrEqual(vp.width + 0.5);
    expect(bb.y + bb.height, label + ": tràn dọc").toBeLessThanOrEqual(vp.height + 0.5);
    for (const other of ["QuestPanel", "RightActionMenu", "BottomNavigation", "TopHUD"]) expect(overlap(bb, await box(page, `[data-name="${other}"]`)), `${label}: đè lên ${other}`).toBe(false);
  };
  await check("dọc, cỡ mặc định");
  await page.screenshot({ path: shot(info, "huong_dan_co_mac_dinh") });
  const vp = page.viewportSize()!;
  await page.setViewportSize({ width: vp.height, height: vp.width });
  await page.waitForTimeout(900);
  await check("ngang");
  await page.screenshot({ path: shot(info, "huong_dan_ngang") });
  await page.setViewportSize(vp);
  await page.waitForTimeout(600);

  // --- tiếng Anh: đổi ngôn ngữ ở menu, ván mới → lời Chú Tư và bảng hướng dẫn đều là tiếng Anh, tên người chơi giữ nguyên ---
  await G(page, "b.backToMenu()");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await page.locator('[data-menu="settings"]').tap();
  await page.waitForTimeout(350);
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  const en = page.locator('[data-name="SettingsPanel"] [data-lang="en"]');
  await en.scrollIntoViewIfNeeded();
  await Promise.all([page.waitForEvent("load", { timeout: 30_000 }), en.tap()]);
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; g.world.life.crowdEnabled = false; g.world.traffic.enabled = false; g.world.patrol.enabled = false; });
  await page.locator('[data-menu="new"]').tap();
  const ng = page.locator('[data-name="NewGamePanel"]');
  await expect(ng).toContainText("Your name");
  await ng.locator('[data-field="name"]').fill("Phong");
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await waitDialogue(page);
  const lines = await readAll(page, [0]);
  expect(lines[0]).toContain("Uncle Tư: Oh, you're Phong?");
  expect(lines[1]).toContain("You: ");
  await page.locator('[data-name="QuestDone"] [data-panel="claim"]').tap();
  await expect(page.locator('[data-name="QuestDone"]')).toBeHidden();
  await expect(bar).toBeVisible();
  await expect(bar.locator(".tut-step")).toHaveText("Guide 1/4");
  await expect(bar.locator(".tut-title")).toHaveText("Buy supplies");
  await expect(bar.locator(".tut-skip")).toHaveText("Skip");
  await check("English");
  expect(await page.evaluate(() => [...(window as any).__gpv.untranslated]), "Còn chữ chưa dịch").toEqual([]);
  await page.screenshot({ path: shot(info, "huong_dan_english") });
  expect(errors, errors.join("\n")).toEqual([]);
});
