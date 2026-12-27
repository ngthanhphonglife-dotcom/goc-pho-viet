import { writeFileSync } from "node:fs";
import { test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Chụp ảnh các bảng cho trang Hướng dẫn chơi (web-only/g-*.webp), bản game chibi. Gồm cả ảnh trang Hình ảnh (shot-1 đến shot-10) và cảnh trong quán (shot-11 đến shot-15, tools/store/web-inside.mjs).
//   GUIDE_SHOTS=/thư/mục/ra npx playwright test tests/guide-shots2.spec.ts --project "iPhone 17 Pro Max (440x956@3)"
// rồi: python3 tools/guide_shots.py /thư/mục/ra   (đổi PNG sang WebP rộng 480 px, đánh số cho màn chính)
const OUT = process.env.GUIDE_SHOTS;
test.skip(!OUT, "chỉ chạy khi đặt GUIDE_SHOTS");

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state, s = g.state.value, d = g.dialogue; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const snap = async (page: Page, n: string, wait = 800) => { await page.waitForTimeout(wait); await page.screenshot({ path: `${OUT}/g-${n}.png` }); };
async function closeAll(page: Page) {
  for (let i = 0; i < 4; i++) {
    if (!(await page.locator(".overlay.open").count())) break;
    await page.keyboard.press("Escape"); await page.waitForTimeout(350);
  }
}

const FLAGS = { life: true, checkin: true, dream: true, tutorial: false, crowd: true, customers: true, fx: true, calm: true, slots: true, health: true, wholesale: true, mentor: true, roast: true, fair: true, rival: true, roles: true, seasons: true, zones: true, basicSettings: true, traffic: true, debt: true, seats: true };

const PANELS: [string, string][] = [
  ["arcsPanel", "b.arcsPanel.show()"], ["bagPanel", "b.bagPanel.show('bag')"], ["brandPanel", "b.brandPanel.show()"], ["checkinPanel", "b.questLog.show()"], ["levelUpPanel", "void b.levelUpPanel.show(3)"], ["cafePanel", "(b.seatsOn = true, b.cafePanel.show())"], ["cart2Panel", "b.cart2Panel.show()"],
  ["chillPanel", "b.chillPanel.show()"], ["debtPanel", "b.debtPanel.show()"], ["decoratePanel", "b.decoratePanel.show()"], ["dreamPanel", "b.dreamPanel.show()"],
  ["fairPanel", "b.fairPanel.show()"], ["journalPanel", "b.journalPanel.show()"], ["mapPanel", "b.mapPanel.show()"], ["mentorPanel", "b.mentorPanel.show()"],
  ["officesPanel", "b.officesPanel.show()"], ["plansPanel", "b.plansPanel.show()"], ["regularsPanel", "b.regularsPanel.show()"], ["rivalPanel", "b.rivalPanel.show()"],
  ["roastPanel", "b.roastPanel.show()"], ["rolesPanel", "b.rolesPanel.show()"], ["roomPanel", "b.roomPanel.show()"], ["savesPanel", "b.savesPanel.show()"],
  ["seasonPanel", "b.seasonPanel.show()"], ["settingsPanel", "b.settingsPanel.show(() => {}, () => {})"], ["shopPanel", "b.shopPanel.show()"], ["specialsPanel", "b.specialsPanel.show()"],
  ["staffPanel", "b.staffPanel.show()"], ["stallPanel", "b.stallPanel.show()"], ["upgradePanel", "b.upgradePanel.show()"], ["wholesalePanel", "b.wholesalePanel.show()"],
];

test("Ảnh hướng dẫn: các bảng", async ({ page }, info) => {
  test.setTimeout(900_000);
  await boot(page, info.project.metadata?.safe as Safe, FLAGS as object);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  await G(page, `(st.update((d) => { d.reputation = 200; d.repLevel = 4; d.money = 12_000_000; d.upgrades = { canopy: 1, machine: 1, menu: 1, seats: 1 }; d.dream = { stage: 'open', signed: 1, opened: 2, paidWeek: 12, ended: true }; d.cafe = { owned: [], party: { day: 1, minute: 0, accepted: false, done: 'none' } };
    for (const k of ['beans','sugar','condensed','milk','ice','cup','tea','lemon']) d.stock[k] = 2000; d.ready = []; d.papers = { docs: { biz: { issued: 3 }, sidewalk: { issued: 11, until: 18 } } }; d.rival = { stage: 'open', announced: 9, opened: 10 }; }), 0)`);
  for (let i = 0; i < 6; i++) { if (await G(page, "d.state.open")) { await G(page, "d.advance()"); await page.waitForTimeout(300); } }
  await G(page, "(b.tutorial?.skip?.(), t.forced = 'sunny', t.set(12, H(9, 30)), 0)").catch(() => 0);
  await G(page, "(b.staff.setShift('mai', 'ca'), b.staff.setShift('tu', 'sang'), 0)");
  await page.waitForTimeout(2500);
  await quiet(page);

  const failed: string[] = [];
  for (const [name, call] of PANELS) {
    try {
      await G(page, `(${call}, 0)`);
      await snap(page, name, 900);
    } catch (e) { failed.push(name + ": " + String(e).slice(0, 80)); }
    await closeAll(page);
    await G(page, `(b.${name}?.close?.(), 0)`).catch(() => 0);
    await page.waitForTimeout(250);
  }
  // quầy pha: mẹo
  try { await G(page, "(void b.brewPanel.show(b.biz.recipe('sua'), { look: 'chunam', name: 'Chú Năm' }), 0)"); await snap(page, "brew_notes", 1500); } catch (e) { failed.push("brew_notes"); }
  await page.keyboard.press("Escape").catch(() => 0);
  await G(page, "(b.brewPanel.close?.(), 0)").catch(() => 0);
  await closeAll(page);
  // Chill ngoài giờ: ba trò (chơi trực tiếp, không qua điều kiện giờ)
  for (const id of ["fish", "ring", "kick"]) {
    try { await G(page, `(void b.chillPanel.play('${id}'), 0)`); await snap(page, "chill_" + id, 1800); await G(page, "(b.chillPanel.close?.(), 0)").catch(() => 0); } catch (e) { failed.push("chill_" + id); }
  }
  writeFileSync(`${OUT}/failed.txt`, failed.join("\n"));
});

/** Pha bạc xỉu tới lúc phin đang nhỏ giọt (giống tools/store/shots.spec.ts). */
const BREW = "(() => { const p = b.brewPanel; p.use('cup', 'mat'); p.pourExact('condensed', 'cup', 0.15); p.pourExact('milk', 'cup', 0.35); p.use('phin', 'cup'); p.holdExact('grind', 1); p.kettle.t = 1; p.use('beans', 'phin'); p.pourExact('kettle', 'phin', 1); })()";
/** Ẩn dòng báo nổi, bấm hết hội thoại đang mở. */
const quiet = (page: Page) => page.addStyleTag({ content: ".toast, .fps, .ui-toast { display: none !important; }" });
const talkOff = async (page: Page) => { for (let i = 0; i < 8; i++) { if (!(await G(page, "d.state.open"))) return; await G(page, "d.advance()"); await page.waitForTimeout(250); } };

test("Ảnh trang Hình ảnh và màn chính", async ({ page }, info) => {
  test.setTimeout(600_000);
  await boot(page, info.project.metadata?.safe as Safe, { ...FLAGS, checkin: false, traffic: true } as object);
  await quiet(page);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game", null, { timeout: 60_000 });
  await page.waitForTimeout(1200);
  await talkOff(page);
  await G(page, `(st.update((x) => { x.money = 4_250_000; x.reputation = 120; x.repLevel = 3; x.upgrades = { canopy: 1, machine: 2, menu: 1, seats: 1 }; x.dream = { stage: 'open', signed: 2, opened: 4, paidWeek: 9, ended: true }; for (const k of Object.keys(x.stock)) x.stock[k] = 600; }), t.forced = 'sunny', t.set(9, H(8, 40)), b.applySeason?.(), 0)`);
  await page.waitForTimeout(9000);
  await talkOff(page);
  const rect = (sel: string) => page.evaluate((q) => { const e = document.querySelector(q) as HTMLElement | null; if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, sel);
  const rects: Record<string, number[] | null> = {
    money: await rect(".money"), joy: await rect(".joystick"), bar: await rect(".bottom-nav"), bag: await rect('[data-action="inventory"]'),
    map: await rect('[data-action="map"]'), quests: await rect('[data-action="quests"]'), shop: await rect('[data-action="shop"]'), sell: await rect('[data-action="sell"]'),
  };
  writeFileSync(`${OUT}/rects.json`, JSON.stringify(rects));
  await snap(page, "main_map", 200);
  await snap(page, "main_shop", 100);
  await snap(page, "main_sell", 100);
  await page.screenshot({ path: `${OUT}/shot-1.png` });
  console.log(JSON.stringify(await G(page, "w.hotspots.map((h) => [h.id, h.name, Math.round((h.rect[0] + h.rect[2]) / 2)])")), JSON.stringify(rects));
  const run = async (n: string, f: () => Promise<unknown>) => { try { await f(); await page.screenshot({ path: `${OUT}/${n}.png` }); } catch (e) { console.log("LỖI", n, String(e).slice(0, 160)); } };
  // quán của bạn trên phố
  await run("shot-3", async () => { await G(page, "(() => { const h = w.hotspots.find((x) => x.id === 'dream' || /quán|mặt bằng|thuê/i.test(x.name)); w.centerOn((h.rect[0] + h.rect[2]) / 2, false); })()"); await page.waitForTimeout(700); });
  await G(page, "(w.focusCart?.(), 0)").catch(() => 0);
  await run("shot-7", async () => { await G(page, "(w.centerOn(w.player.c?.wx ?? w.player.home.x, false), void d.run({ id: 'hoang', name: 'Anh Hoàng' }, { start: 'a', nodes: { a: { who: 'npc', text: 'Chào bạn! Cho tôi ly cà phê sữa đá như mọi khi nhé, hôm nay tôi hơi vội.' } } }), 0)"); await page.waitForTimeout(3200); });
  await talkOff(page);
  await run("shot-5", async () => { await G(page, "(t.set(9, H(19, 50)), 0)"); await page.waitForTimeout(7000); await talkOff(page); });
  await run("shot-8", async () => { await G(page, "(t.forced = 'heavyRain', t.set(10, H(10, 5)), 0)"); await page.waitForTimeout(8000); await talkOff(page); });
  await run("shot-9", async () => { await G(page, "(t.forced = 'sunny', t.set(10, H(8, 0)), w.setLimit(b.areas.limitX), 0)"); await page.waitForTimeout(800); await G(page, "(w.centerOn(5200, false), 0)"); await page.waitForTimeout(3500); await G(page, "(w.centerOn(5200, false), 0)"); await page.waitForTimeout(500); });
  await G(page, "(void d.run({ id: 'ongbay', name: 'Ông Bảy' }, { start: 'a', nodes: { a: { who: 'npc', text: 'Xe cà phê của con đứng đúng chỗ ông hay ngồi hóng gió. Hồi ông còn trẻ, chỗ này là con đường đất đỏ, mưa xuống là lội tới mắt cá.' } } }), w.centerOn(w.player.home.x, false), 0)");
  await snap(page, "specialGuest", 6000);
  await talkOff(page);
  await run("shot-2", async () => { await G(page, "(() => { void b.brew(b.biz.recipe('bacxiu')); })()"); await page.waitForTimeout(900); await G(page, BREW); await page.waitForTimeout(2600); });
  await G(page, "(b.brewPanel.close?.(), b.stallPanel.close(), 0)"); await page.waitForTimeout(600);
});

test("Ảnh màn mở đầu", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { prologue: true, tutorial: true } as object);
  await quiet(page);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${OUT}/shot-6.png` });
});
