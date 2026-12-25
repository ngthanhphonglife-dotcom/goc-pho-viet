import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.101.103 — xuống được vỉa hè dưới qua vạch sang đường, xe nhường; bỏ bàn ghế; bánh xe cảnh sát quay; nhà có biển tên; ly pha đúng dáng và ra đúng tranh món.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, st = g.state, s = g.state.value, P = b.brewPanel; const run = (n, until) => { for (let i = 0; i < n * 10; i++) { w.step(0.1); if (until && until()) return true; } return !until; }; return ${fn}; })()`) as Promise<any>;
async function start(page: Page, info: any, opts: object = {}) {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, seats: true, ...opts } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(400);
  return errors;
}

test("0.101.103: đi bộ xuống vỉa hè dưới qua vạch sang đường, máy quay theo xuống", async ({ page }, info) => {
  const errors = await start(page, info, { traffic: true });
  await G(page, "(w.traffic && (w.traffic.enabled = true), w.player.setPos(2300, 1740), w.player.goTo(2600, 2600), 0)");
  const bad = await G(page, `(() => { const z = w.zebras, bad = []; let n = 0; while (n++ < 900 && w.player.moving !== false && Math.hypot(w.player.c.wx - 2600, w.player.c.wy - 2600) > 30) { w.step(0.1); const x = w.player.c.wx, y = w.player.c.wy; if (y > 1800 && y < 2380 && !z.some((q) => x > q.x0 - 30 && x < q.x1 + 30)) bad.push([Math.round(x), Math.round(y)]); } return { n, bad: bad.slice(0, 4), end: [Math.round(w.player.c.wx), Math.round(w.player.c.wy)] }; })()`);
  expect(bad.bad, "băng qua đường ngoài vạch").toEqual([]);
  expect(Math.hypot(bad.end[0] - 2600, bad.end[1] - 2600), JSON.stringify(bad)).toBeLessThan(60);
  // về lại được quầy
  await G(page, "(w.player.goTo(2300, 1740), 0)");
  expect(await G(page, "run(90, () => Math.hypot(w.player.c.wx - 2300, w.player.c.wy - 1740) < 40)")).toBe(true);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("0.101.103: bỏ bàn ghế, hoàn tiền nâng cấp cũ; nhà có tên; bánh xe cảnh sát quay", async ({ page }, info) => {
  const errors = await start(page, info);
  expect(await G(page, "w.meta.props.filter((p, i) => /stool|table|seats/.test(p.id) && w.propSprites[i] && w.propSprites[i].visible).map((p) => p.id)")).toEqual([]);
  expect(await G(page, "(st.update((d) => { d.money = 1000; d.upgrades = { canopy: 1, machine: 1, menu: 1, seats: 2 }; }), b.upgrades.refundSeats())")).toBe(920_000);
  expect(await G(page, "[s.money, b.upgrades.refundSeats()]")).toEqual([921_000, 0]);
  const names: string[] = await G(page, "w.meta.hotspots.map((h) => h.label || h.name || '')");
  for (const n of ["Nhà văn hoá", "Nha khoa", "Bà Tám"]) expect(names.join("|").toLowerCase()).toContain(n.toLowerCase());
  await G(page, "(w.law.enabled = true, w.law.start({ who: 'x', label: 'Tuần tra', officer: 'congan', mode: 'patrol', ride: 'congan_car', beacon: 0x3f7db5 }), 0)");
  const spin = await G(page, `(() => { run(60, () => w.law.scene && w.law.scene.rideX > 900); const ws = w.law.scene.rideW.wheels; const a = ws.map((x) => x.rotation); run(1); return ws.filter((x, i) => Math.abs(x.rotation - a[i]) > 0.05).length; })()`);
  expect(spin).toBeGreaterThanOrEqual(2);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("0.101.103: ly đang pha nằm gọn trong lòng ly; xong mọi bước thì hiện tranh thành phẩm", async ({ page }, info) => {
  const errors = await start(page, info);
  await G(page, "(window.__q = null, P.show(b.biz.recipe('suachua')).then((q) => window.__q = q), 0)");
  const glass = page.locator('[data-name="Brew"] .bd-glass');
  await G(page, "(P.use('cup', 'mat'), P.use('yogurt', 'cup'), 0)");
  await expect(glass.locator("canvas.bd-cv")).toHaveCount(1);
  await expect(glass.locator("img.bd-done")).toHaveCount(0);
  // không giọt màu nào nằm ngoài dáng ly
  await page.waitForTimeout(300);
  const out = await page.evaluate(async () => {
    const cv = document.querySelector('[data-name="Brew"] canvas.bd-cv') as HTMLCanvasElement, c = cv.getContext("2d")!, k = cv.width / 256;
    const im = new Image(); im.src = "./art/items/tool_cups.png"; await im.decode().catch(() => undefined);
    const t = document.createElement("canvas"); t.width = cv.width; t.height = cv.height; const tc = t.getContext("2d")!; tc.drawImage(im, 0, 52 * k, 256 * k, 256 * k);
    const a = c.getImageData(0, 0, cv.width, cv.height).data, m = tc.getImageData(0, 0, cv.width, cv.height).data; let n = 0, ink = 0;
    for (let i = 3; i < a.length; i += 4) { if (a[i] > 60) { ink++; if (m[i] < 8) n++; } }
    return { n, ink };
  });
  expect(out.ink).toBeGreaterThan(10_000);
  expect(out.n).toBeLessThan(40);
  await G(page, "(P.pourExact('condensed', 'cup', 0.15), P.holdExact('crush', 1), P.use('crushed', 'cup'), P.use('spoon', 'cup'), P.use('spoon', 'cup'), 0)");
  await expect(glass.locator("img.bd-done")).toHaveCount(1);
  expect(await glass.locator("img.bd-done").getAttribute("src")).toContain("drink_suachua");
  await G(page, "(P.use('cup', 'tray'), 0)");
  await expect(page.locator('[data-name="Brew"]')).toBeHidden({ timeout: 5000 });
  expect(errors, errors.join("\n")).toEqual([]);
});

test("0.101.104: dây cờ, lồng đèn có cột đứng trên vỉa hè; 0.101.107: Noel gắn trên nhà, không có cột", async ({ page }, info) => {
  const errors = await start(page, info);
  const xm = await G(page, `(w.setSeason({ tint: 0xffffff, alpha: 0, petals: null, deco: "xmas" }), w.actors.children.filter((c) => c.label === "deco-xmas").map((c) => c.position.y / w.rasterScale))`);
  expect(xm.length).toBeGreaterThan(8);
  for (const y of xm) expect(y, "Trang trí Noel phải nằm trên mặt nhà, không xuống vỉa hè").toBeLessThan(1280);
  for (const kind of ["flags", "lanterns", "tet"]) {
    const r = await G(page, `(w.setSeason({ tint: 0xffffff, alpha: 0, petals: null, deco: "${kind}" }), w.actors.children.filter((c) => c.label === "deco-${kind}").map((c) => [Math.round(c.position.y / w.rasterScale), c.zIndex]))`);
    expect(r.length, kind).toBeGreaterThan(5);
    for (const [foot, z] of r) { expect(foot).toBeGreaterThan(1300); expect(foot).toBeLessThan(1684); expect(z).toBe(foot); }
    // vẫn đi lại được từ đầu phố tới sau xe
    expect(await G(page, "w.nav.findPath({ x: 300, y: 1500 }, { x: 2400, y: 1500 }).length")).toBeGreaterThan(0);
  }
  await G(page, "(w.setSeason({ tint: 0xffffff, alpha: 0, petals: null, deco: null }), 0)");
  expect(await G(page, "w.actors.children.filter((c) => /^deco-/.test(c.label || '')).length")).toBe(0);
  expect(errors, errors.join("\n")).toEqual([]);
});
