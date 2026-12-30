import { test, type Page } from "@playwright/test";
import { mkdirSync } from "fs";
import { boot, type Safe } from "./helpers";

// Ảnh và đoạn phim ngắn cho trang giới thiệu (bố cục 29/12/2026). Không chạy trong bộ test thường:
//   SITE_MEDIA=/thư/mục/ra npx playwright test tests/site-media.spec.ts --project "iPhone 17 Pro Max (440x956@3)"
// rồi: python3 tools/site_media.py /thư/mục/ra   (đổi sang webp, mp4 trong web-only/)
const OUT = process.env.SITE_MEDIA, N = Number(process.env.N ?? 0);
test.skip(!OUT, "chỉ chạy khi đặt SITE_MEDIA");
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state, s = g.state.value, d = g.dialogue, C = b.counter, H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const still = async (page: Page, n: string, wait = 900) => { await page.waitForTimeout(wait); await page.screenshot({ path: `${OUT}/${n}.png` }); };

/** Đồng hồ giả: mọi chuyển động đi theo __step nên khung nào cũng nét. */
async function clock(page: Page) {
  await page.addInitScript(() => {
    let sd = 20261229; Math.random = () => { sd = (sd + 0x6d2b79f5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const W = window as any, raf = window.requestAnimationFrame.bind(window), st = window.setTimeout.bind(window), ct = window.clearTimeout.bind(window), pn = performance.now.bind(performance); let q: any[] = [], now = 0, id = 1e6; const tm = new Map<number, any>(); W.__man = false;
    window.requestAnimationFrame = (cb: any) => { if (W.__man) { q.push(cb); return 1; } return raf((t) => { now = t; W.__man ? q.push(cb) : cb(t); }); };
    (window as any).setTimeout = (f: any, ms = 0, ...a: any[]) => { if (!W.__man) return st(f, ms, ...a); tm.set(++id, { at: now + ms, f: () => f(...a) }); return id; };
    (window as any).clearTimeout = (i: any) => { if (tm.has(i)) tm.delete(i); else ct(i); };
    performance.now = () => (W.__man ? now : pn()); let seen = new WeakMap<Animation, number>();
    W.__auto = () => { W.__man = false; const l = q; q = []; for (const c of l) raf(c); for (const [, v] of tm) st(v.f, Math.max(0, v.at - now)); tm.clear(); for (const a of document.getAnimations()) a.play(); seen = new WeakMap(); };
    W.__step = (dt: number) => { now += dt; for (const [k, v] of [...tm].sort((a, b) => a[1].at - b[1].at)) if (v.at <= now) { tm.delete(k); v.f(); } const l = q; q = []; for (const c of l) c(now);
      for (const a of document.getAnimations()) { const e = a.effect!.getComputedTiming(); let t = seen.get(a); if (t === undefined) { a.pause(); t = Number(a.currentTime ?? 0); } else t += dt; seen.set(a, t); if (t >= Number(e.endTime)) a.finish(); else a.currentTime = t; } };
  });
}
async function start(page: Page, safe: Safe) {
  await clock(page);
  await boot(page, safe, { tutorial: false, crowd: true, life: true, customers: true, fx: true, traffic: true, zones: true, seasons: true, dream: true, rent: true, health: true } as object);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-field="shop"]').fill("Cà Phê Góc Phố");
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, `(st.update((d) => { d.money = 2_480_000; d.reputation = 186; d.repLevel = 4; d.tips = ["Counter", "Inside"]; d.upgrades = { canopy: 2, machine: 2, menu: 2, seats: 2 }; d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; d.completed = ["sell-20-coffee", "rep-30", "sell-bacxiu-10", "rep-80", "sell-tradao-10", "happy-50", "rep-160"]; d.quests = []; for (const k of Object.keys(d.stock)) d.stock[k] = 600; }), b.quests.accept("rep-280"), b.quests.setCount("rep", 186), b.papers.grantAll(), st.update((d) => { for (const x of Object.values(d.papers.docs)) if (x.until) x.until = d.day + 24; }), b.applyZones(), b.settings.set({ quality: "high", autoQuality: false, fps: 60 }), t.forced = "sunny", t.set(6, H(9, 10)), b.applySeason(), 0)`);
  await page.addStyleTag({ content: ".toast,.ct-tip{visibility:hidden!important}" });
  await page.waitForFunction(() => (window as any).__gpv.world.chunksLoaded.length >= 5, null, { timeout: 120_000 }).catch(() => 0);
  await page.waitForTimeout(1500);
}
/** Quay n khung ở 30 hình/giây; trước mỗi khung chạy mã `each` (biến i là số khung). */
async function film(page: Page, name: string, n: number, each = "0") {
  mkdirSync(`${OUT}/${name}`, { recursive: true }); n = N || n;
  await page.evaluate(() => { (window as any).__man = true; }); await page.waitForTimeout(150);
  for (let i = 0; i < n; i++) {
    await page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, C = b.counter, i = ${i}, W = window; ${each}; W.__step(1000 / 60); W.__step(1000 / 60); })()`);
    await page.screenshot({ path: `${OUT}/${name}/${String(i).padStart(3, "0")}.jpg`, type: "jpeg", quality: 92, scale: "device" });
  }
  await page.evaluate(() => (window as any).__auto()); await page.waitForTimeout(300);
}

/** 9 giờ sáng: người bán đứng ở xe, khách xếp hàng (0.110.1: trước đây người chơi bỏ xe đi nên cảnh trông như ai cũng đi xuyên xe). */
const GHE = `(() => { w.customers.say = () => {}; delete w.customers.spawn; w.life.crowdScale = 0.35; t.forced = "sunny"; t.set(6, H(9, 20)); w.player.setPos(w.player.home.x, w.player.home.y); w.player.c.dir = 1; w.customers.clear(); ["student", "office", "casual"].forEach((k, i) => { const c = w.customers.spawn(k, undefined, false, { x: w.player.home.x + 400 + i * 120 }); if (c) c.patience = c.max = 999; }); w.customers.spawn = () => null; for (let i = 0; i < 120; i++) w.step(1 / 15); return 0; })()`;

test("phố", async ({ page }, info) => {
  test.setTimeout(1800_000);
  await start(page, info.project.metadata?.safe as Safe);
  const only = process.env.ONLY?.split(",") ?? null, on = (n: string) => !only || only.includes(n);
  if (on("v-pho")) { const hide = await page.addStyleTag({ content: "#app *{visibility:hidden!important} #app canvas{visibility:visible!important}" }); await G(page, "(t.set(6, H(9, 0)), 0)"); await page.waitForTimeout(2500); await G(page, GHE); await G(page, "(w.follow = false, w.centerOn(w.player.home.x + 90, false), 0)"); await page.waitForTimeout(5000); await film(page, "v-pho", 180, "w.fps = 60; for (const c of w.customers.list) c.patience = c.max; if (i === 0) { const V = (id, lane, x) => { const v = w.traffic.spawn(id, lane, true); v.x = x; w.traffic.place(v); }; V('moto_girl', 0, w.player.x + 700); V('taxi', 1, w.player.x - 900); }"); await hide.evaluate((e: any) => e.remove()); await G(page, "(w.follow = true, 0)"); }
  if (on("s-pho")) { await G(page, GHE); await still(page, "s-pho", 5000); }
  if (on("s-hoithoai")) { await G(page, `(d.run({ id: 'coba', name: 'Cô Ba' }, { start: 'a', nodes: { a: { who: 'npc', text: 'Dạo này quán đông khách ghê. Hôm nào qua tạp hoá cô lấy cho cân đường rẻ nhé.', goto: 'b' }, b: { who: 'me', text: 'Dạ cảm ơn cô Ba, con ghé liền ạ!' } } }), 0)`); await still(page, "s-hoithoai", 3000); await G(page, "(d.close(), 0)"); }
  if (on("s-mua")) { await G(page, "(t.forced = 'heavyRain', t.set(6, H(15, 10)), 0)"); await still(page, "s-mua", 5000); await G(page, "(t.forced = 'sunny', 0)"); }
  if (on("s-dem")) { await G(page, "(t.set(6, H(20, 30)), 0)"); await still(page, "s-dem", 5000); }
  if (on("s-quan")) { await G(page, "(t.set(6, H(16, 30)), w.setShop('open', 'Cà Phê Góc Phố'), w.follow = false, w.centerOn(3046, false), 0)"); await still(page, "s-quan", 5000); }
  if (on("s-pha")) { await G(page, "(t.set(7, H(7, 10)), b.brewPanel.show(b.biz.recipe('sua'), { look: 'chunam', name: 'Chú Năm' }), 0)"); await page.waitForTimeout(1200);
    await G(page, "(() => { const p = b.brewPanel; Object.assign(p.desk$, { cup: true, phin: 'cup', beans: 2, water: 1, drip: 0.6, cupIn: ['condensed', 'coffee'], vol: { condensed: 0.15, coffee: 0.2 } }); p.drawCup(); p.render(); })()"); await still(page, "s-pha", 500); await G(page, "(b.brewPanel.close(), 0)"); }
  for (const [n, id, h] of [["s-phuong", "ubnd", 9], ["s-nhatro", "home", 19]] as const) if (on(n)) { await G(page, `(t.set(9, H(${h}, 20)), b.enterRoom('${id}'), 0)`); await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return b.insidePanel.isOpen && !b.fader.busy; }); await still(page, n, 1500); await G(page, "(b.leaveRoom(), 0)"); await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return !b.insidePanel.isOpen && !b.fader.busy; }); }
});

test("trong quán", async ({ page }, info) => {
  test.setTimeout(1800_000);
  await start(page, info.project.metadata?.safe as Safe);
  const only = process.env.ONLY?.split(",") ?? null, on = (n: string) => !only || only.includes(n);
  const enter = async () => { await G(page, "(b.enterCafe(), 0)"); await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return b.counterPanel.isOpen && !b.fader.busy; }); };
  await G(page, "(b.counter.rate = () => 0, 0)");
  if (on("v-quay") || on("s-quay")) {
    await enter(); await page.waitForTimeout(700);
    // ba khách vào, pha và đưa ly như người chơi quen tay (theo tools/page/reel_ban117)
    await film(page, "v-quay", 270, `
      if (i === 2) C.spawn({ type: 'casual', face: 'k13', name: '', recipe: 'sua' }); if (i === 10) C.spawn({ type: 'casual', face: 'ongbay', name: 'Ông Bảy', recipe: 'den' }); if (i === 18) C.spawn({ type: 'casual', face: 'k16', name: '', recipe: 'tratac' });
      if (i >= 40 && (i - 40) % 11 === 0) { const T = (e) => { const r = e.getBoundingClientRect(); const x = document.createElement('i'); x.className = 'site-tap'; x.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;width:44px;height:44px;margin:-22px;border-radius:50%;border:4px solid #fff;background:rgba(217,89,63,.55);left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px'; document.body.append(x); x.animate([{ transform: 'scale(.5)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 330, fill: 'both' }); W.setTimeout(() => x.remove(), 360); e.click(); };
        let did = false; for (let s = 0; s < 3 && !did; s++) if (C.trays[s] && C.done(s) && W.__srv !== C.guests[s]?.uid) { W.__srv = C.guests[s].uid; T(document.querySelector('.ct-tray[data-slot="' + s + '"]')); did = true; }
        for (const s of [C.sel, 0, 1, 2]) { if (did) break; const y = C.trays[s]; if (!y || C.done(s)) continue; const x = y.steps.find((x) => !x.done && x.left === undefined); if (!x) continue; if (x.st !== 'cup' && !y.steps[0].done) continue; if (x.st === 'shaker' && y.steps.some((z) => z !== x && !z.done)) continue;
          const k = x.st === 'phin' ? 'espresso' : x.st; if (k === 'espresso' && C.running('espresso') >= 2) continue; T(document.querySelector(C.sel !== s ? '.ct-tray[data-slot="' + s + '"]' : '.ct-st[data-st="' + k + '"]')); did = true; } }`);
    await still(page, "s-quay", 300);
    await G(page, "(b.leaveCafe?.(), 0)").catch(() => 0);
  }
});

test("đêm nhạc", async ({ page }, info) => {
  test.setTimeout(1800_000);
  const only = process.env.ONLY?.split(",") ?? null; if (only && !only.includes("v-nhac")) return;
  await start(page, info.project.metadata?.safe as Safe);
  await G(page, "(b.counter.rate = () => 0, st.update((d) => { (d.cafe ??= { owned: [] }).music = 12; d.cafe.musicPlayed = false; }), t.set(12, H(19, 5)), b.enterCafe(), 0)");
  await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return b.counterPanel.isOpen && !b.fader.busy; });
  await page.waitForTimeout(5000);
  await G(page, "(C.spawn({ type: 'casual', face: 'anhphong', name: 'Anh Phong', recipe: 'sua' }), 0)");
  await page.waitForTimeout(1500);
  await film(page, "v-nhac", 180);
  await still(page, "s-nhac", 300);
});
