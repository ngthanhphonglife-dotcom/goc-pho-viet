import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 111 (0.113.0) — quen tay thì pha nhanh một chạm; mốc nhỏ trong chuỗi nhiệm vụ; tranh WebP không thiếu tệp nào.
const G = (page: Page, js: string) => page.evaluate((js) => new Function("g", "b", `return (${js})`)((window as any).__gpv, (window as any).__gpv.boot), js);
const play = async (page: Page) => {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, 'g.state.update((d) => { d.tips = ["Counter", "Brew"]; for (const k of Object.keys(d.stock)) d.stock[k] = 400; })');
};

test("Phase 111: tự pha đủ 8 ly Ngon thì quen tay, có nút Pha nhanh, chạm một cái là ly lên khay", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, {});
  await play(page);
  await G(page, "(b.stallPanel.show(), 0)");
  await expect(page.locator('[data-quick]')).toHaveCount(0);
  // ly Tạm không tính; 7 ly Ngon chưa đủ
  expect(await G(page, '[b.biz.practice("den", 1), ...Array.from({ length: 7 }, () => b.biz.practice("den", 2)), b.biz.skill("den")]')).toEqual([...Array(8).fill(false), 7]);
  await G(page, "(b.stallPanel.show(), 0)");
  await expect(page.locator('[data-recipe="den"] .menu-skill')).toHaveText("Quen tay 7/8");
  expect(await G(page, 'b.biz.practice("den", 3)')).toBe(true);
  await G(page, "(b.stallPanel.show(), 0)");
  await page.waitForTimeout(400);
  const beans = await G(page, "g.state.value.stock.beans");
  const b = page.locator('[data-quick="den"]');
  await expect(b).toBeVisible();
  const box = (await b.boundingBox())!, own = (await page.locator('[data-brew="den"]').boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(30);
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/Q_quay_${page.viewportSize()!.width}.png` });
  const over = (a: number, al: number, c: number, cl: number) => Math.min(a + al, c + cl) - Math.max(a, c);
  expect(Math.min(over(box.y, box.height, own.y, own.height), over(box.x, box.width, own.x, own.width))).toBeLessThanOrEqual(1);   // hai nút không đè nhau
  await b.tap();
  await page.waitForFunction(() => ((window as any).__gpv.state.value.ready ?? []).length === 1);
  expect(await G(page, "g.state.value.ready")).toEqual([{ recipe: "den", quality: 2 }]);
  expect(await G(page, "g.state.value.stock.beans")).toBeLessThan(beans as number);
  await expect(page.locator('[data-name="Stall"].open, .overlay.open[data-name="Stall"]')).toHaveCount(1);
  // chạm dồn: chỉ một ly mỗi lần
  await page.evaluate(() => { const e = () => document.querySelector<HTMLElement>('[data-quick="den"]')!.click(); e(); e(); e(); });
  await page.waitForTimeout(1500);
  expect(await G(page, "g.state.value.ready.length")).toBe(2);
});

test("Phase 111: khách đang chờ gọi món quen tay thì có Pha nhanh, bán được liền", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await play(page);
  await G(page, "(g.state.update((d) => { d.skills = Object.fromEntries(b.biz.openRecipes.map((r) => [r.id, 8])); }), 0)");
  await G(page, `(() => { const cs = g.world.customers; g.time.set(1, 9 * 60); cs.autoSpawn = false; cs.spawn("office", "den", true, { x: 2100, y: 1736 }); cs.spawn("student", "sua", true, { x: 2200, y: 1736 }); for (let i = 0; i < 200 && cs.waiting < 2; i++) g.world.step(0.1); })()`);
  expect(await G(page, "g.world.customers.waiting")).toBe(2);
  const money = (await G(page, "g.state.value.money")) as number;
  await G(page, "(b.ordersPanel.show(), 0)");
  const b = page.locator('[data-serve="quick"]').first();
  await expect(b).toBeVisible();
  await expect(page.locator('[data-serve="brew"]').first()).toHaveText("Tự pha");
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/Q_don_${page.viewportSize()!.width}.png` });
  await b.tap();
  await page.waitForFunction((m) => (window as any).__gpv.state.value.money > m, money);
  expect(await G(page, "g.state.value.ready.length")).toBe(0);
});

test("Phase 111: mốc nhỏ nằm trong chuỗi, save cũ nhận thêm mốc mà không mất nhiệm vụ đang làm", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, {});
  await play(page);
  const r = (await G(page, `(() => {
    const Q = b.quests, s = g.state;
    s.update((d) => { d.completed = ["sell-20-coffee", "rep-30", "sell-bacxiu-10", "rep-80", "sell-tradao-10", "happy-50"]; d.quests = []; d.reputation = 100; d.skills = {}; });
    Q.accept("rep-160"); Q.resume();
    const ids = s.value.quests.map((q) => q.id).sort();
    b.hasProgress;
    for (let i = 0; i < 8; i++) b.biz.practice("den", 2);
    b.hasProgress;
    const ready = Q.ready.map((d) => d.id);
    Q.claim("skill-1");
    return { ids, ready, after: s.value.quests.map((q) => q.id).sort(), next: Q.def("rep-160").next + ">" + Q.def("skill-3").next + ">" + Q.def("stall-3").next };
  })()`)) as any;
  expect(r.ids).toEqual(["regulars-2", "rep-160", "skill-1"]);
  expect(r.ready).toEqual(["skill-1"]);
  expect(r.after).toEqual(["regulars-2", "rep-160"]);
  expect(r.next).toBe("skill-3>stall-3>rep-280");
});

test("Phase 111: không thiếu tranh nào khi đổi sang WebP", async ({ page }, info) => {
  const bad: string[] = [], png: string[] = [];
  page.on("response", (r) => { const u = new URL(r.url()); if (!u.pathname.includes("/art/")) return; const t = r.headers()["content-type"] ?? ""; if (r.status() >= 400 || t.includes("html")) bad.push(u.pathname); if (u.pathname.endsWith(".png")) png.push(u.pathname); });
  await boot(page, info.project.metadata?.safe as Safe, { seasons: true, zones: true, dream: true, life: true, minds: true, classes: true, crowd: true, customers: true, traffic: true, patrol: true } as any);
  await play(page);
  await G(page, '(g.state.update((d) => { d.reputation = 200; d.repLevel = 4; d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; }), b.applyZones(), 0)');
  for (const js of ["b.stallPanel.show()", "b.bagPanel?.show?.()", "b.decoratePanel?.show?.()", "b.upgradePanel?.show?.()", "b.mapPanel?.show?.()", "b.brewPanel.show(b.biz.recipe('banhmi'))", "b.enterCafe()"]) {
    await G(page, `(${js}, 0)`).catch(() => undefined); await page.waitForTimeout(1200);
    if (!js.includes("enterCafe")) for (let i = 0; i < 4 && (await page.locator(".overlay.modal.open").count()); i++) { await page.evaluate(() => document.querySelector<HTMLElement>('.overlay.open [data-panel="cancel"], .overlay.open [data-panel="close"], .overlay.open .x')?.click()); await page.waitForTimeout(250); }
  }
  // mọi tên tranh ghép sẵn trong mã và CSS đều có tệp thật
  const miss = await page.evaluate(async () => {
    const urls = [...document.scripts].map((s) => s.src).concat([...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((l) => l.href)).filter((u) => u.includes("/assets/"));
    const names = new Set<string>();
    for (const u of urls) for (const m of (await (await fetch(u)).text()).matchAll(/["'`(\/]((?:\.?\/)?art\/[\w\/.-]+\.(?:webp|jpg|png|svg|json))/g)) names.add(m[1].replace(/^\.?\//, ""));
    const out: string[] = []; for (const n of names) { const r = await fetch("/" + n, { method: "HEAD" }); if (!r.ok || (r.headers.get("content-type") ?? "").includes("html")) out.push(n); }
    return { n: names.size, out };
  });
  expect(miss.n).toBeGreaterThan(10);
  expect(miss.out).toEqual([]);
  expect(bad).toEqual([]);
  expect(png).toEqual([]);
});
