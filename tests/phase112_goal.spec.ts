import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 112 (0.114.0) — mục tiêu ngày mai: gợi ý theo ngày vừa bán, đổi được việc khác, đạt thì tự nhận thưởng một lần, không đạt không phạt.
const G = (page: Page, js: string) => page.evaluate((js) => new Function("g", "b", `return (${js})`)((window as any).__gpv, (window as any).__gpv.boot), js);
const play = async (page: Page) => {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, 'g.state.update((d) => { d.tips = ["Counter", "Brew"]; for (const k of Object.keys(d.stock)) d.stock[k] = 400; })');
};
const kinds = (page: Page) => G(page, "b.summaryPanel.goals().offers.map((o) => o.goal.kind)");
const day = 'd.today = { cups: 12, revenue: 300000, tips: 0, happy: 7, okay: 2, lost: 3, byRecipe: { den: 9, sua: 3 } };';

test("Phase 112: gợi ý theo hoàn cảnh, việc gấp đứng trước", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { goal: true } as any);
  await play(page);
  expect(await kinds(page)).toContain("cups");                      // ngày chưa bán ly nào vẫn có gợi ý
  await G(page, `g.state.update((d) => { ${day} d.money = 1000; })`);
  expect(await kinds(page)).toEqual(["happy", "upgrade", "cups"]);  // còn thiếu ít hơn tiền lời hôm nay thì gợi ý nâng cấp
  await G(page, "g.state.update((d) => { d.money = 1000; d.today.revenue = 1000; })");
  expect(await kinds(page)).toEqual(["happy", "cups"]);
  await G(page, "(g.state.update((d) => { d.money = 500000; d.skills = { sua: 6, den: 8 }; d.stock.beans = 60; }), b.goals.dueTomorrow = () => 700000)");
  const all = (await G(page, "b.summaryPanel.goals().offers")) as { goal: { kind: string; id?: string; target: number }; title: string; why: string }[];
  expect(all.map((o) => o.goal.kind).slice(0, 4)).toEqual(["rent", "stock", "skill", "happy"]);
  expect(all[1].title).toBe("Nhập đủ nguyên liệu pha 10 ly Cà phê đen");
  expect(all[2]).toMatchObject({ title: "Quen tay món Cà phê sữa", why: "Tự pha thêm 2 ly Ngon là có nút Pha nhanh." });
});

test("Phase 112: chọn việc cuối ngày, hôm sau đạt thì tự nhận thưởng một lần, tối lại có việc mới", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { goal: true } as any);
  await play(page);
  await G(page, `g.state.update((d) => { ${day} d.money = 1000; d.today.revenue = 1000; })`);
  await G(page, "(void b.daySummary(true), 0)");
  const card = page.locator(".sum-goal");
  await expect(card).toBeVisible();
  await expect(card.locator("strong").first()).toHaveText("Làm hài lòng 8 khách");
  const next = card.locator('[data-panel="goal-next"]');
  await next.scrollIntoViewIfNeeded();
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/M_tongket_${page.viewportSize()!.width}.png` });
  const w = await card.evaluate((e) => [...e.querySelectorAll<HTMLElement>("*")].filter((x) => x.scrollWidth > x.clientWidth + 1 && x.clientWidth > 0).length);
  expect(w).toBe(0);
  expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(30);
  await next.tap();
  await expect(card.locator("strong").first()).toHaveText("Bán 13 ly nước");
  await page.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2 && !(window as any).__gpv.boot.fader.busy);
  expect(await G(page, "g.state.value.goal")).toEqual({ day: 2, kind: "cups", target: 13 });
  await page.waitForFunction(() => !(window as any).__gpv.boot.summarizing);
  await G(page, "(b.questLog.show(), 0)");
  await expect(page.locator('.daily-card[data-goal="open"]')).toContainText("0/13");
  await page.waitForTimeout(300);
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/M_so_${page.viewportSize()!.width}.png` });
  await G(page, "(b.questLog.close(), 0)");
  await page.waitForTimeout(400);
  if (process.env.SHOT) { await G(page, "(g.state.update((d) => { d.quests = d.quests.slice(0, 1); d.today = { cups: 5, revenue: 1000, tips: 0, happy: 1, okay: 0, lost: 0 }; }), 0)"); await page.waitForTimeout(300); await page.screenshot({ path: `${process.env.SHOT}/M_pho_${page.viewportSize()!.width}.png` }); }
  await G(page, "(g.state.update((d) => { d.money = 1000; d.reputation = 5; d.today = { cups: 12, revenue: 1000, tips: 0, happy: 1, okay: 0, lost: 0 }; }), b.checkGoal())");
  expect(await G(page, "[g.state.value.money, g.state.value.reputation]")).toEqual([1000, 5]);
  await G(page, "(g.state.update((d) => { d.today.cups = 13; }), b.checkGoal(), b.checkGoal())");
  expect(await G(page, "[g.state.value.money, g.state.value.reputation, g.state.value.goal.done]")).toEqual([31000, 6, true]);
  await G(page, "(void b.daySummary(true), 0)");
  await expect(page.locator('[data-sum="goal-today"]')).toHaveText("✓ Mục tiêu hôm nay đã đạt");
  // "Bán tiếp" thì mục tiêu hôm nay giữ nguyên
  await page.locator('[data-panel="stay"]').tap();
  expect(await G(page, "g.state.value.goal.day")).toBe(2);
});

for (const [lang, locale] of Object.entries({ en: "en-US", ja: "ja-JP", ko: "ko-KR", fr: "fr-FR", de: "de-DE" })) test.describe(lang, () => {
  test.use({ locale, timezoneId: "Europe/Paris" });
  test(`Phase 112: ${lang} — thẻ mục tiêu đủ bản dịch, không tràn`, async ({ page }, info) => {
    await boot(page, info.project.metadata?.safe as Safe, { goal: true } as any);
    await play(page);
    await G(page, `(g.state.update((d) => { ${day} d.money = 500000; d.reputation = 32; d.skills = { sua: 6 }; d.stock.beans = 60; }), b.goals.dueTomorrow = () => 700000, void b.daySummary(true), 0)`);
    const n = (await G(page, "b.summaryPanel.goals().offers.length")) as number, card = page.locator(".sum-goal");
    expect(n).toBeGreaterThanOrEqual(6);
    for (let i = 0; i < n; i++) {
      await card.scrollIntoViewIfNeeded();
      await page.waitForTimeout(80);
      const t = (await card.innerText()).replace(/Cà [Pp]hê( sữa| đen)?|đ/g, "");
      expect(t, lang).not.toMatch(/[ăơưạảấầẩậắằặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]|uy tín|khách/i);
      expect(await card.evaluate((e) => [...e.querySelectorAll<HTMLElement>("*")].filter((x) => x.clientWidth > 0 && x.scrollWidth > x.clientWidth + 1).length)).toBe(0);
      if (process.env.SHOT) await card.screenshot({ path: `${process.env.SHOT}/L_${lang}_${i}.png` });
      await page.locator('[data-panel="goal-next"]').tap();
    }
  });
});

test("Phase 112: mục tiêu hỏng trong ván lưu thì bỏ, ván vẫn mở được", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { goal: true } as any);
  await play(page);
  for (const bad of ['{ day: 1, kind: "xyz", target: 5 }', '{ day: 1, kind: "upgrade", id: "nope", target: 1 }', '{ day: 1, kind: "cups" }', '"abc"']) {
    await G(page, `(g.state.patchQuiet({ goal: ${bad} }), b.saveNow(), 0)`);
    expect(await G(page, "b.saves.load().file?.state.goal ?? null")).toBeNull();
  }
});
