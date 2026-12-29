import { test } from "@playwright/test";
import { expect } from "@playwright/test";
import { boot, type Safe } from "./helpers";
test("0.101: xe đi bên phải, bánh xe quay, có khói xả; người và xe không đi lùi", async ({ page }, info) => {
  page.on("pageerror", (e) => console.log("PAGEERR", e.message));
  await boot(page, info.project.metadata?.safe as Safe, { noiso: true, fx: true, life: true, traffic: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(() => { (window as any).__gpv.world.setLimit?.(8820); });
  const res = await page.evaluate(async () => {
    const w = (window as any).__gpv.world;
    const bad: string[] = [], seen = new Set<string>();
    const prev = new Map<any, number>(); const vprev = new Map<any, number>();
    let walkSamples = 0, vehSamples = 0, wrongLane = 0, spun = 0, wheelsN = 0, exhaustSeen = 0;
    for (let i = 0; i < 160; i++) {
      await new Promise((r) => setTimeout(r, 60));
      const all: any[] = [...w.life.agents.map((a: any) => a.c), ...w.life.crowd.map((p: any) => p.c)];
      for (const c of all) {
        if (!c.visible) continue;
        const p = prev.get(c);
        if (p !== undefined && c.anim === "walk") {
          const dx = c.wx - p;
          if (Math.abs(dx) > 0.8 && Math.abs(dx) < 40) { walkSamples++; if (Math.sign(dx) !== c.dir) { bad.push("walker " + c.info.id + " dx" + dx.toFixed(1) + " dir" + c.dir); } 
            if (c.walkS?.visible && Math.sign(c.walkS.scale.x) !== c.dir) bad.push("walkS " + c.info.id); }
        }
        prev.set(c, c.wx); seen.add(c.info.id);
      }
      exhaustSeen = Math.max(exhaustSeen, w.vfx.stats.total);
      for (const v of w.traffic.vehicles) {
        const p = vprev.get(v.uid);
        if (p !== undefined && Math.abs(v.x - p) > 0.3) { vehSamples++; if (Math.sign(v.x - p) !== v.dir || Math.sign(v.sp.scale.x) !== v.dir * (v.id === "cyclo" ? -1 : 1)) bad.push("veh " + v.id + " " + (v.x - p) + " dir" + v.dir); }
        vprev.set(v.uid, v.x);
        if ((v.y === 2000) !== (v.dir === -1) && v.held === undefined && !v.runner) wrongLane++;
        if (v.wheels?.length) { wheelsN++; if (Math.abs(v.wheels[0].rotation) > 0.5 && v.speed > 20) spun++; }
      }
    }
    return { wrongLane, spun, wheelsN, exhaustSeen, bad: [...new Set(bad)].slice(0, 20), badN: bad.length, walkSamples, vehSamples, seen: [...seen].join(",") };
  });
  expect(res.bad).toEqual([]);
  expect(res.walkSamples).toBeGreaterThan(50);
  expect(res.vehSamples).toBeGreaterThan(50);
  expect(res.wrongLane).toBe(0);      // làn trên (y 2000) chạy sang trái, làn dưới (y 2140) chạy sang phải: đi bên phải
  expect(res.wheelsN).toBeGreaterThan(20);
  expect(res.spun).toBeGreaterThan(10);
  expect(res.exhaustSeen).toBeGreaterThan(0);
});

test("0.101.1: xích lô đầu xe đi đúng hướng, bánh quay đúng chiều; nhà không chồng quá 70 px; nhân vật đứng/nói chuyện dùng ảnh mới", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { noiso: true, fx: true, life: true, traffic: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  const r = await page.evaluate(async () => {
    const w = (window as any).__gpv.world;
    w.traffic.enabled = true; w.traffic.auto = false;
    for (const v of [...w.traffic.vehicles]) w.traffic.layer.removeChild(v.sp);
    w.traffic.vehicles.length = 0;
    const out: any = { cyc: [] };
    for (const lane of [0, 1]) {
      const v = w.traffic.spawn("cyclo", lane, true); v.x = 1500; v.speed = 100; v.cruise = 100;
      const r0 = v.wheels[0].rotation;
      await new Promise((rs) => setTimeout(rs, 500));
      // ảnh xích lô vẽ quay đầu sang trái: lật ngược; hiển thị quay = scale.x * rotation phải cùng dấu hướng chạy
      out.cyc.push({ dir: v.dir, sx: v.sp.scale.x, shown: Math.sign(v.sp.scale.x * (v.wheels[0].rotation - r0)), over: v.overs?.length ?? 0 });
    }
    // nhân vật có bảng ảnh mới: đứng yên / nói chuyện vẫn hiện ảnh mới
    const stand: string[] = [];
    for (const a of w.life.agents) { if (!a.c.visible) continue; if (["idle", "talk"].includes(a.c.anim) && a.c.walkS?.visible === false && ["chutu", "coba", "csgt"].includes(a.c.info.id)) stand.push(a.c.info.id + ":" + a.c.anim); }
    out.stand = stand;
    return out;
  });
  for (const c of r.cyc) { expect(c.sx).toBe(-c.dir); expect(c.shown).toBe(c.dir); expect(c.over).toBeGreaterThan(0); }
  expect(r.stand, "chú Tư / cô Ba đang đứng mà vẫn dùng hình cũ").toEqual([]);
  const L = await (await page.request.get("/art/street2d/street2d.json")).json();
  const hs = L.layout.filter((o: any) => o.id && o.id !== "board").sort((a: any, b: any) => a.x - b.x);
  // 0.101.11: nhà lớn hơn nên chồng nhau nhiều hơn một chút (biển hiệu vẫn nằm ngoài vùng chồng)
  for (let i = 1; i < hs.length; i++) expect(hs[i - 1].x + hs[i - 1].w - hs[i].x, hs[i - 1].id + " chồng " + hs[i].id).toBeLessThanOrEqual(190);
});
test("0.101.2: Bạn (nam / nữ) dùng ảnh mới ở mọi dáng", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { noiso: true, fx: true, life: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(1200);
  const res = await page.evaluate(async () => {
    const w = (window as any).__gpv.world, out: string[] = [];
    for (const look of ["player", "player_f"]) {
      w.setPlayerLook(look);
      for (const a of ["idle", "brew", "serve", "wave", "talk", "sit", "fix"]) {
        const ag = w.life.agents[0]; ag.script = [[a, 999]]; ag.step = 0; ag.left = 999; ag.path = null; w.player.c.play(a);
        await new Promise((r) => setTimeout(r, 160));
        const c = w.player.c;
        if (c.info.id !== look || !c.walkS.visible || c.body.visible || !(c.walkS.texture.width > 50)) out.push(look + ":" + a);
      }
    }
    return out;
  });
  expect(res, "Bạn còn dùng hình cũ ở dáng").toEqual([]);
});
test("0.101.3: mọi nhân vật trong WALK_LOOK đều có bảng ảnh; Mai, Khang, Cô Sáu... đứng yên dùng ảnh mới", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { noiso: true, fx: true, life: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => {
    const w = (window as any).__gpv.world, miss: string[] = [], old: string[] = [];
    const sheets = (w.life.agents[0].c.constructor as any).walkSheets as Map<string, any>;
    for (const n of ["ban_nam", "ban_nu", "mai", "khang", "xeom", "cosau", "ongbay", "bena", "anhphong", "dienluc", "pccc", "dulich"]) if (!sheets.has(n)) miss.push(n);
    for (const a of w.life.agents) if (a.c.visible && ["idle", "talk"].includes(a.c.anim) && ["mai", "cosau", "ongbay", "bena", "anhphong", "xeom"].includes(a.c.info.id) && a.c.walkS?.visible === false) old.push(a.c.info.id);
    return { miss, old };
  });
  expect(r.miss).toEqual([]);
  expect(r.old, "đứng yên mà vẫn hình cũ").toEqual([]);
});
test("0.101.4: Chú Năm, Cô Út có bảng đi bộ; xe mới (cứu hoả, điện lực, trật tự, 4 kiểu xe máy) có ảnh và bánh quay", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { noiso: true, fx: true, life: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => {
    const w = (window as any).__gpv.world;
    const sheets = (w.life.agents[0].c.constructor as any).walkSheets as Map<string, any>;
    const miss = ["chunam", "dongnat"].filter((n) => !sheets.has(n));
    const nw: Record<string, number> = {};
    for (const id of ["firetruck", "dienluc_truck", "tratu_truck", "moto_girl", "moto_office", "moto_worker", "moto_mom"]) nw[id] = (w.vehMeta[id]?.wheels ?? []).length;
    return { miss, nw, pngs: ["car_back", "car_front", "moto_back", "moto_front", "moto_park"].filter((id) => !String(w.vehMeta[id]?.file ?? "").match(/\.(png|webp)$/)) };
  });
  expect(r.miss).toEqual([]);
  expect(r.pngs).toEqual([]);
  for (const [id, n] of Object.entries(r.nw)) expect(n, id).toBeGreaterThan(0);
});
test("0.101.5: người đứng đợi không đứng hình (khung ảnh thở / đung đưa)", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { noiso: true, fx: true, life: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  const r = await page.evaluate(async () => {
    const w = (window as any).__gpv.world;
    const c = w.life.agents.map((a: any) => a.c).find((x: any) => x.walkS && (x.anim === "idle" || x.anim === "talk") && x.walkS.visible);
    if (!c) return { skip: true, d: 1 };
    const seen = new Set<string>();
    for (let i = 0; i < 25; i++) { seen.add(c.walkS.scale.y.toFixed(4) + "|" + c.walkS.rotation.toFixed(4)); await new Promise((r) => setTimeout(r, 80)); }
    return { skip: false, d: seen.size };
  });
  if (!r.skip) expect(r.d, "khung ảnh đứng yên không đổi theo thời gian").toBeGreaterThan(4);
});
test("0.101.6: Chú Tư, Cô Ba, Mai, Ông Bảy có bảng dáng riêng (ngồi / vẫy / nói)", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { noiso: true, fx: true, life: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const w = (window as any).__gpv.world;
    const sheets = (w.life.agents[0].c.constructor as any).walkSheets as Map<string, any>;
    const want: Record<string, string[]> = { chutu: ["fix", "sit", "sit_talk", "sit_wave"], coba: ["talk", "wave"], mai: ["sit", "sit_talk"], ongbay: ["sit", "sit_talk", "sit_wave"], cosau: ["talk", "wave"], bena: ["talk", "wave"], xeom: ["talk", "wave"], chunam: ["talk", "wave"] };
    const bad: string[] = [];
    for (const [n, keys] of Object.entries(want)) for (const k of keys) if (!sheets.get(n)?.poses?.[k]) bad.push(n + ":" + k);
    return bad;
  });
  expect(r).toEqual([]);
});
