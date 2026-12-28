import fs from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.108.0: vỉa hè chia ba dải: sát tường, lối đi để trống, sát mép đường
const d = JSON.parse(fs.readFileSync("public/art/world/layers.json", "utf8"));
const P = d.props.filter((p: any) => !p.stall && p.id !== "cat" && p.id !== "dog") as any[];
const zebras = d.layers.find((l: any) => l.name === "main").sprites.filter((s: any) => s.file === "zebra.png").map((s: any) => [s.x, s.x + s.w]) as [number, number][];
const TREES = eval(/static readonly TREES = (\[[^\]]+\])/.exec(fs.readFileSync("src/world/World.ts", "utf8"))![1]) as number[];
const G = (page: Page, code: string) => page.evaluate((c) => { const g = (window as any).__gpv, b = g.boot, s = g.state.value, w = g.world; return new Function("g", "b", "s", "w", "st", "t", `return ${c}`)(g, b, s, w, g.state, b.time); }, code);

test("Vỉa hè trên: lối đi giữa không có đồ; biển, thùng rác, xe đậu ở mép đường; không món nào chắn cửa", () => {
  const mid = P.filter((p) => p.foot > 1430 && p.foot < 1770);
  expect(mid.map((p) => p.id)).toEqual([]);
  for (const id of ["street_sign", "bin", "bus_stop", "river_sign", "bike_blue", "bicycle"]) { const p = P.find((q) => q.id === id); expect(p.foot, id).toBeGreaterThanOrEqual(1772); expect(p.foot, id).toBeLessThanOrEqual(1790); expect(p.solid, id).toBeNull(); }
  // cửa ra vào (đo trên tranh): nhà trọ, nhà văn hoá, nha khoa, ngân hàng, mặt bằng cho thuê
  const doors: [string, number, number][] = [["nhà trọ", 235, 345], ["nhà văn hoá", 500, 556], ["nha khoa", 1092, 1256], ["ngân hàng", 2518, 2714], ["mặt bằng", 2950, 3200]];
  for (const p of P.filter((q) => q.foot < 1430 && q.id !== "bike_fix")) for (const [n, a, b] of doors) expect(p.x + p.w <= a || p.x >= b, `${p.id} chắn cửa ${n}`).toBe(true);
  // không món nào đè lên món khác cùng dải (hai xe đậu cạnh nhau được chờm một chút)
  for (const a of P) for (const b of P) if (a.id < b.id && Math.abs(a.foot - b.foot) < 60) expect(Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), `${a.id} / ${b.id}`).toBeLessThan(50);
  for (const p of P.filter((q) => q.foot > 1700)) for (const [a, b] of zebras) expect(p.x + p.w <= a || p.x >= b, `${p.id} đứng ở vạch qua đường`).toBe(true);
});

test("Vỉa hè bên này: đầu vạch qua đường trống, hai chậu cây hai bên; cây, ghế một hàng không đè nhau", () => {
  const near = d.near as any[], pots = near.filter((n) => n.kind === "pot"), benches = near.filter((n) => n.kind === "bench");
  for (const [a, b] of zebras) {
    expect(pots.filter((p) => p.x === a - 70 || p.x === b + 70).length).toBe(2);
    for (const n of [...pots, ...benches]) expect(n.x + n.w / 2 <= a || n.x - n.w / 2 >= b, `${n.kind} ${n.x}`).toBe(true);
    for (const t of TREES) expect(t + 60 <= a || t - 60 >= b, `cây ${t}`).toBe(true);
  }
  expect(pots.length).toBe(zebras.length * 2);
  const row = [...benches.map((n) => [n.x - 98, n.x + 98]), ...TREES.map((t) => [t - 90, t + 90]), [835, 1125], [2815, 3125], [2185, 2475]].sort((p, q) => p[0] - q[0]);
  for (let i = 1; i < row.length; i++) expect(row[i][0], `${row[i - 1]} / ${row[i]}`).toBeGreaterThanOrEqual(row[i - 1][1]);
  const back = near.filter((n) => n.kind === "row").map((n) => n.x);
  for (let i = 2; i < back.length; i++) expect(back[i] - back[i - 1]).toBe(back[1] - back[0]);
});

test("Điểm chạm đi theo đồ đã dời; chỗ đứng tới được; phố chạy có người, có xe ôm", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true, life: true, customers: true, crowd: true, traffic: true, classes: true, minds: true } as any);
  await page.locator('[data-menu="new"]').tap(); await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, "(t.set(9, 9 * 60 + 30), 0)");
  const stuck = await G(page, `(() => { const bad = []; for (const id of ["home", "nhavanhoa", "nhakhoa", "nganhang", "bin", "bus", "river", "board"]) { const h = w.meta.hotspots.find((q) => q.id === id); const x = h.stand[0], y = Math.max(1345, h.stand[1]); if (w.walkNav.blocked(x, y)) bad.push(id + " bị chắn"); const path = w.walkNav.findPath({ x: 1300, y: 1700 }, { x, y }); const e = path && path[path.length - 1]; if (!e || Math.hypot(e.x - x, e.y - y) > 60) bad.push(id + " " + JSON.stringify(e)); } return bad; })()`);
  expect(stuck).toEqual([]);
  for (const [k, x] of [430, 1130, 1850, 2700].entries()) { await G(page, `(w.centerOn(${x}, false), 0)`); await page.waitForTimeout(2500); await page.screenshot({ path: `test-results/shots/p108-${info.project.name.includes("ngang") ? "ngang" : "doc"}-${k}.png` }); }
  expect(errors, errors.join("\n")).toEqual([]);
});
