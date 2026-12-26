import { writeFileSync } from "node:fs";
import { test } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Ghi mọi dòng thông báo hiện ra trong ngày thường khi đang bán (người phụ và khách tự chạy). AUDIT_OUT=/tmp/x
const OUT = process.env.AUDIT_OUT;
test.skip(!OUT, "chỉ chạy khi đặt AUDIT_OUT");
test("Thông báo trong một ngày", async ({ page }, info) => {
  test.setTimeout(600_000);
  await boot(page, info.project.metadata?.safe as Safe, Object.fromEntries("life customers crowd traffic patrol law forces arcs events debt seasons bigwx fair health dream seats rival ch2 album vips growth slots minds classes achievements checkin roles calm basicSettings zones".split(" ").map((k) => [k, true])) as object);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(() => { const g = (window as any).__gpv, b = g.boot; (window as any).__t = []; const u = b.ui, o = u.toast.bind(u); u.toast = (m: string, ...r: any[]) => { (window as any).__t.push([g.state.value.day, g.state.value.minuteOfDay | 0, m]); return o(m, ...r); };
    g.state.update((d: any) => { d.reputation = 100; d.repLevel = 3; d.money = 3_000_000; for (const k of ["beans", "sugar", "condensed", "milk", "ice", "cup", "tea", "lemon", "kumquat"]) d.stock[k] = 5000; }); g.time.set(3, 420); });
  const t0 = Date.now(); let last = [0, 0];
  while (Date.now() - t0 < 400_000) {
    last = await page.evaluate(() => { const g = (window as any).__gpv, b = g.boot, w = g.world, cs = w.customers, biz = b.biz;
      for (let k = 0; k < 15; k++) { const f = cs.front; if (f && f.state === "waiting") { if (f.usual && !f.guessed) b.guessUsual(f.uid, f.recipe); if (!biz.ready.some((c: any) => c.recipe === f.recipe)) biz.addReady(f.recipe, 3); b.serveReady(f.uid); } if (!g.time.ended && !document.querySelector(".overlay.open, .dialogue.open")) g.time.advance(2); w.step(1.2); }
      return [g.state.value.day, g.state.value.minuteOfDay | 0]; });
    if (await page.locator(".overlay.open").count()) { const c = page.locator(".overlay.open").last(); if (last[1] >= 1300) break; await page.keyboard.press("Escape"); const ch = c.locator("button:not([disabled])"); if (await c.count() && await ch.count()) await ch.first().click({ timeout: 800 }).catch(() => 0); }
    if (await page.locator(".dialogue.open").count()) await page.evaluate(() => { const d = (window as any).__gpv.dialogue; d.close ? d.close() : d.advance(); });
    if (last[0] > 3) break;
  }
  writeFileSync(`${OUT}/toast.json`, JSON.stringify({ last, t: await page.evaluate(() => (window as any).__t) }));
});
