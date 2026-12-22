import { expect, test } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 86 (đợt 1–2) — phố 2D nhìn ngang: nhà, vỉa hè, đường, xe, đồ vỉa hè, cây, công viên, sông là ảnh chibi AI; vùng chạm theo nhà mới.

test("Phase 86: phố 2D dùng ảnh AI — mảnh ghép tải được, vùng chạm nằm trong nhà, vẽ ra không lỗi", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { noiso: true } as any);
  const r = await page.evaluate(async () => {
    const base = document.baseURI.replace(/[^/]*$/, "");
    const meta = await (await fetch(base + "art/world/layers.json")).json();
    const main = meta.layers.find((l: any) => l.name === "main");
    const files: string[] = [...new Set<string>([...main.sprites.map((s: any) => s.file), main.near])];
    const status = await Promise.all(files.map(async (f) => [f, (await fetch(base + "art/street2d/" + f)).status]));
    const by: Record<string, any> = {};
    for (const s of main.sprites) if (s.id) by[s.id] = s;
    const hs: Record<string, any> = {};
    for (const h of meta.hotspots) hs[h.id] = h;
    return { status, by, hs, n: main.sprites.length };
  });
  for (const [f, st] of r.status) expect(st, f).toBe(200);
  expect(r.n).toBeGreaterThan(30);   // đợt 2: thêm cây, cổng, đài phun nước, lan can, sông, đồi
  // đợt 2: prop PNG, xe PNG, ảnh cảnh quan đều tải được; cây / cổng vẽ đè (top)
  const r2 = await page.evaluate(async () => {
    const base = document.baseURI.replace(/[^/]*$/, "");
    const meta = await (await fetch(base + "art/world/layers.json")).json();
    const veh = await (await fetch(base + "art/vehicles/vehicles.json")).json();
    const pngProps = meta.props.filter((p: any) => p.file);
    const bad: string[] = [];
    for (const p of pngProps) if ((await fetch(base + "art/world/" + p.file)).status !== 200) bad.push(p.file);
    for (const [id, m] of Object.entries<any>(veh)) if (m.file && (await fetch(base + "art/vehicles/" + m.file)).status !== 200) bad.push(id);
    const main = meta.layers.find((l: any) => l.name === "main");
    return { bad, nProps: pngProps.length, nVeh: Object.values<any>(veh).filter((m) => m.file).length, tops: main.sprites.filter((s: any) => s.top).map((s: any) => s.id) };
  });
  expect(r2.bad).toEqual([]);
  expect(r2.nProps).toBeGreaterThanOrEqual(25);
  expect(r2.nVeh).toBeGreaterThanOrEqual(12);
  for (const id of ["tree_street"]) expect(r2.tops, id).toContain(id);
  // 0.101.89: bỏ ảnh AI dán ở công viên và sông (cây công viên, cổng, đài phun nước, sông, đồi, lan can)
  for (const id of ["park_gate", "park_fountain", "river_water", "river_hills", "river_rail0", "tree_park0"]) expect(r2.tops, id).not.toContain(id);
  // vùng chạm của từng toà nhà nằm trong ảnh nhà tương ứng; chỗ đứng nằm trong vùng chạm theo bề ngang
  const map: Record<string, string> = { home: "h1", chutu: "h7", nganhang: "h2", forrent: "h6", ubnd: "ubnd", yte: "yte", congan: "congan", sapcho: "cho", qltt: "h5" };
  for (const [hid, bid] of Object.entries(map)) {
    const h = r.hs[hid], s = r.by[bid];
    expect(h.rect[0], hid + ": mép trái").toBeGreaterThanOrEqual(s.x);
    expect(h.rect[2], hid + ": mép phải").toBeLessThanOrEqual(s.x + s.w);
    expect(h.stand[0], hid + ": chỗ đứng").toBeGreaterThanOrEqual(h.rect[0] - 150);
    expect(h.stand[0], hid + ": chỗ đứng").toBeLessThanOrEqual(h.rect[2] + 150);
  }
  // ảnh phố hiện ra: chơi mới, nhìn quanh phố Hiên Nhà, không lỗi
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  for (const x of [900, 1700, 2500]) {
    await page.evaluate((cx) => (window as any).__gpv.world.centerOn(cx, false), x);
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: `docs/screens/phase86_pho_${info.project.name.replace(/[^\w]+/g, "_")}.png` });
  expect(errors, errors.join("\n")).toEqual([]);
});
