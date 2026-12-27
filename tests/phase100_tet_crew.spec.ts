import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 100 (0.103.0) — người phụ đứng quầy cùng trong quán; quán và phố trang trí theo ngày lễ, Tết theo ngày thật.
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, C = b.counter, S = b.staff, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
async function cafe(page: Page, safe: Safe, shift = "ca", id = "mai", opts: object = {}) {
  const errors = await boot(page, safe, { dream: true, ...opts } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, `(() => { st.update((d) => { d.money = 2_000_000; d.reputation = 186; d.repLevel = 4; d.upgrades = { canopy: 2, machine: 2, menu: 2, seats: 2 }; d.tips = ["Counter"]; d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; for (const k of Object.keys(d.stock)) d.stock[k] = 600; });
    S.setShift("${id}", "${shift}"); S.rng = () => 0.01; C.rate = () => 0; g.time.set(5, 600); void b.enterCafe(); })()`);
  await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return b.counterPanel.isOpen && !b.fader.busy && b.counter.crew !== undefined; });
  await page.waitForTimeout(300);
  return errors;
}
/** Chạy luật quầy nhanh `sec` giây (không chờ thật). */
const run = (page: Page, sec: number) => G(page, `(() => { for (let i = 0; i < ${sec * 10}; i++) C.update(0.1); return 0; })()`);

test("Phase 100: người phụ tự làm mâm khác, chừa mâm của chủ, đưa khách, tính tay nghề", async ({ page }, info) => {
  const errors = await cafe(page, info.project.metadata?.safe as Safe);
  expect(await G(page, "C.crew.map((c) => c.id)")).toEqual(["mai"]);
  await expect(page.locator('.ct-mate[data-mate="mai"]')).toContainText("Đang rảnh");
  await G(page, `(C.spawn({ type: "student", face: "k13", name: "", recipe: "sua" }), C.spawn({ type: "office", face: "k16", name: "", recipe: "den" }), 0)`);
  const xp0 = await G(page, 'S.get("mai").xp'), cups0 = await G(page, "s.today?.cups ?? 0");
  // chủ quán luôn tay (cứ chạm là đặt lại đồng hồ rảnh) → Mai chỉ làm mâm kia
  await G(page, `(() => { for (let i = 0; i < 20; i++) { C.hands = 0; C.update(0.1); } })()`);
  const st = await G(page, "({ sel: C.sel, by: C.trays.map((t) => t?.by ?? null), slot: C.crew[0].slot })");
  expect(st.slot).not.toBe(st.sel);
  expect(st.by[st.sel]).toBeNull();
  expect(st.by[st.slot]).toBe("mai");
  await expect(page.locator(`.ct-tray[data-slot="${st.slot}"] .ct-help`)).toBeVisible();
  await expect(page.locator('.ct-mate[data-mate="mai"]')).toHaveClass(/busy/);
  await G(page, `(() => { for (let i = 0; i < 400 && C.trays[${st.slot}]; i++) { C.hands = 0; C.update(0.1); } })()`);
  await expect.poll(() => G(page, "s.today?.cups ?? 0")).toBe(cups0 + 1);
  expect(await G(page, 'S.get("mai").xp')).toBeGreaterThan(xp0);
  expect(await G(page, `!!C.trays[${st.sel}] && !C.trays[${st.sel}].by`)).toBe(true);   // mâm của chủ còn nguyên
  // chủ ngưng tay → Mai làm giúp cả mâm đó
  await run(page, 45);
  await expect.poll(() => G(page, "s.today?.cups ?? 0")).toBe(cups0 + 2);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 100: hết ca thì trả mâm đang làm dở lại cho chủ; không thuê ai thì không có ai", async ({ page }, info) => {
  const errors = await cafe(page, info.project.metadata?.safe as Safe, "sang", "tu");
  await G(page, `(C.spawn({ type: "student", face: "k13", name: "", recipe: "sua" }), 0)`);
  await run(page, 9);
  expect(await G(page, "C.trays.some((t) => t?.by === 'tu')")).toBe(true);
  const done = await G(page, "C.trays.find(Boolean).steps.filter((x) => x.done).length");
  expect(done).toBeGreaterThan(0);
  await G(page, "(g.time.set(5, 14 * 60 + 5), 0)");
  await page.waitForTimeout(400);
  expect(await G(page, "[C.crew.length, C.trays.some((t) => t?.by), C.trays.find(Boolean).steps.filter((x) => x.done).length >= " + done + "]")).toEqual([0, false, true]);
  await expect(page.locator(".ct-mate")).toHaveCount(0);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 100: Tết theo ngày thật: lì xì một lần, phố treo lồng đèn trên nhà, trong quán có câu đối và cành đào", async ({ page }, info) => {
  // giả ngày thật của máy; đổi window.__day là sang ngày khác
  await page.addInitScript(() => {
    const R = Date; (window as any).__day = "2027-02-06T09:00:00";
    const now = () => new R((window as any).__day).getTime() + (performance.now() | 0);
    (window as any).Date = class extends R { constructor(...a: any[]) { if (a.length) super(...(a as [any])); else super(now()); } static now() { return now(); } };
  });
  const errors = await cafe(page, info.project.metadata?.safe as Safe, "ca", "mai", { xmas: true });
  const fest = (d: string) => page.evaluate((d) => { (window as any).__day = d + "T09:00:00"; return (window as any).__gpv.boot.festNow(); }, d);
  const want: [string, string | null][] = [["2026-12-27", "xmas"], ["2027-01-02", null], ["2027-01-29", null], ["2027-01-30", "tet"], ["2027-02-12", "tet"], ["2027-02-13", null], ["2030-01-25", null], ["2030-01-26", "tet"], ["2030-02-08", "tet"], ["2030-02-09", null], ["2027-02-06", "tet"]];
  for (const [d, k] of want) expect(await fest(d), d).toBe(k);
  expect((await G(page, "s.seasons.claimed")).filter((k: string) => k.startsWith("tetthat-"))).toEqual(["tetthat-2027"]);
  const m = await G(page, "s.money");
  await G(page, "(b.applySeason(), 0)");
  expect(await G(page, "s.money")).toBe(m);   // lì xì chỉ một lần
  await expect(page.locator('.ct-fest[data-fest="tet"] img')).toHaveCount(5);
  for (const im of await page.locator(".ct-fest img").all()) expect(await im.evaluate((e: HTMLImageElement) => e.decode().then(() => e.naturalWidth))).toBeGreaterThan(20);
  expect(await G(page, 'w.actors.children.filter((c) => c.label === "deco-tet").length')).toBeGreaterThan(8);
  expect(errors, errors.join("\n")).toEqual([]);
});
