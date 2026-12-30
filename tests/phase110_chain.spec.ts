import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 108 (0.110.0): uy tín Lv.6–10, chuỗi quán, nhiệm vụ chính nối tiếp.
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, C = b.chain, st = g.state, s = g.state.value, t = g.time; return ${fn}; })()`) as Promise<any>;
async function start(page: Page, safe: Safe, rep = 480, lv = 6, done = "[]") {
  const errors = await boot(page, safe, { dream: true, life: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, `(() => { st.update((d) => { d.money = 100_000_000; d.reputation = ${rep}; d.repLevel = ${lv}; d.completed = ${done}; d.quests = []; d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; }); t.forced = "sunny"; t.set(8, 9 * 60); })()`);
  return errors;
}

test("Phase 108: mười cấp uy tín, lên cấp lần lượt, bảng uy tín đủ mười dòng", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe, 725, 5);
  await G(page, "(void b.progress(), 0)");
  const up = page.locator('.overlay[data-name="LevelUp"]');
  await expect(up).toContainText("Lv.6");
  await expect(up).toContainText("Chuỗi quán: mở Quán cổng trường");
  await up.locator('[data-panel="ok"]').tap();
  await expect(up).toContainText("Lv.7");
  await up.locator('[data-panel="ok"]').tap();
  await expect.poll(() => G(page, "s.repLevel")).toBe(7);
  await G(page, "(b.reputationPanel.show(s), 0)");
  const rp = page.locator('.overlay[data-name="Reputation"]');
  await expect(rp.locator("[data-level]")).toHaveCount(10);
  await expect(rp.locator('[data-rep="next"]')).toContainText("Lv.8");
  await page.waitForTimeout(400);
  await page.screenshot({ path: `test-results/shots/p110-uytin-${info.project.name.slice(0, 13).trim()}.png` });
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 108: mở quán, đổi món, đổi quản lý, ghé thăm, nâng mức, chốt sổ cuối ngày", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe);
  const tag = info.project.name.replace(/\W+/g, "").slice(0, 14);
  await G(page, "(b.plansPanel.show(), 0)");
  await page.locator('[data-plan="chain-open"]').tap();
  const P = page.locator('.overlay[data-name="Chain"]');
  await expect(P.locator("[data-site]")).toHaveCount(4);
  await expect(P.locator('[data-open="benxe"]')).toBeDisabled();
  await page.waitForTimeout(500); await page.screenshot({ path: `test-results/shots/p110-chuoi0-${tag}.png` });
  await P.locator('[data-open="truong"]').tap();
  await expect.poll(() => G(page, "s.money")).toBe(94_000_000);
  await expect(P.locator('[data-site="truong"] [data-chain="line"]')).toContainText("Bảo trông");
  // món trúng ý khách thì bán nhiều hơn
  await G(page, "(C.setDish('truong', 'sua'), 0)");
  const n0 = await G(page, "C.dayOf('truong').cups"), like = await G(page, "C.liking('truong')");
  await P.locator(`[data-site="truong"] [data-dish="${like}"]`).tap();
  expect(await G(page, "C.dayOf('truong').cups")).toBeGreaterThan(n0);
  await P.locator('[data-site="truong"] [data-mgr="binh"]').tap();
  expect(await G(page, "C.at('truong').mgr")).toBe("binh");
  // ghé thăm: tốn 45 phút, nề nếp đầy lại, mỗi ngày một lần
  await G(page, "(st.update((d) => { d.chain.sites.truong.order = 40; }), b.chainPanel.show('truong'), 0)");
  await page.waitForTimeout(3600); await page.screenshot({ path: `test-results/shots/p110-chuoi1-${tag}.png` });
  const m0 = await G(page, "s.minuteOfDay");
  await P.locator('[data-visit="truong"]').tap();
  expect(await G(page, "C.at('truong').order")).toBe(100);
  expect(await G(page, "s.minuteOfDay")).toBeGreaterThanOrEqual(m0 + 45);
  await expect(P.locator('[data-visit="truong"]')).toBeDisabled();
  await expect(P.locator('[data-up="truong"]')).toBeDisabled();   // cần Lv.7
  await G(page, "(st.update((d) => { d.reputation = 720; d.repLevel = 7; }), b.chainPanel.show('truong'), 0)");
  await P.locator('[data-up="truong"]').tap();
  expect(await G(page, "C.at('truong').level")).toBe(2);
  // hai quán: đổi quản lý cho nhau
  await P.locator('[data-open="benxe"]').tap();
  const other = await G(page, "C.at('benxe').mgr");
  await P.locator('[data-site="benxe"] [data-mgr="binh"]').tap();
  expect(await G(page, "[C.at('benxe').mgr, C.at('truong').mgr]")).toEqual(["binh", other]);
  // chuyện trong ngày
  await G(page, "(st.update((d) => { d.chain.event = { day: d.day, site: 'benxe', id: 'may' }; }), b.chainPanel.show(), 0)");
  const lose = await G(page, "C.dayOf('benxe').cups");
  await page.waitForTimeout(300); await P.locator(".modal-body").evaluate((e) => { e.scrollTop = 0; }); await page.screenshot({ path: `test-results/shots/p110-chuoi2-${tag}.png` });
  await P.locator('[data-pick="a"]').tap();
  expect(await G(page, "C.dayOf('benxe').cups")).toBeGreaterThan(lose);
  await expect(P.locator('[data-chain="event"]')).toContainText("Thợ tới liền");
  await P.locator('[data-panel="close"]').last().tap();
  // chốt sổ: tiền, uy tín, số ly cộng vào sáng hôm sau
  await G(page, "(b.quests.accept('chain-cups-200'), 0)");
  const before = await G(page, "[s.money, s.reputation]"), book = await G(page, "C.settle()");
  await G(page, "(t.endDay(), 0)");
  const S = page.locator('.overlay[data-name="DaySummary"]');
  await expect(S.locator('[data-sum="chain"]')).toContainText(`2 quán, ${book.cups} ly`);
  await page.waitForTimeout(400); await page.screenshot({ path: `test-results/shots/p110-so-${tag}.png` });
  await S.locator('[data-panel="next"]').tap();
  await expect.poll(() => G(page, "s.day")).toBe(9);
  expect(await G(page, "s.history[s.history.length - 1].chain")).toEqual({ shops: 2, cups: book.cups, net: book.net, rep: book.rep });
  expect(await G(page, "s.chain.cups")).toBe(book.cups);
  expect(await G(page, "s.reputation")).toBeGreaterThanOrEqual(before[1] + 2);
  expect(await G(page, "C.at('truong').order")).toBeLessThan(100);
  expect(await G(page, "s.quests.find((q) => q.id === 'chain-cups-200')?.current")).toBe(book.cups);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 108: save cũ đã xong nhiệm vụ 280 uy tín thì có nhiệm vụ mới; chưa khai trương quán thì chưa mở chuỗi", async ({ page }, info) => {
  const errors = await start(page, info.project.metadata?.safe as Safe, 400, 5, '["rep-280"]');
  await G(page, "(b.quests.resume(), 0)");
  expect(await G(page, "s.quests.map((q) => q.id)")).toEqual(["rep-480"]);
  expect(await G(page, "C.openBlocked('truong')")).toContain("Lv.6");
  await G(page, '(st.update((d) => { d.reputation = 480; d.repLevel = 6; d.dream = { stage: "dream" }; }), 0)');
  expect(await G(page, "C.openBlocked('truong')")).toContain("khai trương");
  await G(page, "(void b.progress(), 0)");
  const R = page.locator('.overlay.open:has-text("Đạt 480 uy tín")');
  await expect(R).toBeVisible();
  await R.locator("button.primary").last().tap();
  await expect.poll(() => G(page, "s.quests.map((q) => q.id)")).toEqual(["chain-1"]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 108: bảng Chuỗi quán bằng tiếng Anh không sót tiếng Việt, không tràn chữ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { dream: true, life: true } as any);
  await page.evaluate(() => { sessionStorage.setItem("gpv.test.keep", "1"); localStorage.setItem("gpv.settings", JSON.stringify({ ...JSON.parse(localStorage.getItem("gpv.settings") ?? "{}"), lang: "en" })); });
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, `(st.update((d) => { d.money = 30_000_000; d.reputation = 1100; d.repLevel = 8; d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; }), t.set(8, 9 * 60), 0)`);
  await G(page, "(st.update((d) => { d.chain = { sites: { truong: { level: 1, mgr: 'bao', dish: 'sua', order: 60, opened: 1 }, benxe: { level: 2, mgr: 'tram', dish: 'den', order: 90, opened: 1 } }, event: { day: d.day, site: 'truong', id: 'doan' } }; }), b.chainPanel.show('truong'), 0)");
  const P = page.locator('.overlay[data-name="Chain"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `test-results/shots/p110-en-${info.project.name.replace(/\W+/g, "").slice(0, 14)}.png` });
  const r = await P.evaluate((e) => {
    const vi: string[] = [], over: string[] = [], names = /Bảo|Bình|Trâm|Diệp|Hiên Nhà|Bạc xỉu|[Cc]afés?|đ/g;
    for (const x of e.querySelectorAll<HTMLElement>(".modal-body *")) {
      if (!x.children.length && /[À-ỹ]/.test((x.textContent ?? "").replace(names, ""))) vi.push(x.textContent!);
      if (x.matches(".ch-tile, .btn, .ch-card, .ch-event") && (x.scrollWidth > x.clientWidth + 2 || x.scrollHeight > x.clientHeight + 2)) over.push(x.className + ": " + x.textContent);
    }
    return { vi, over };
  });
  expect(r).toEqual({ vi: [], over: [] });
  expect(errors, errors.join("\n")).toEqual([]);
});
