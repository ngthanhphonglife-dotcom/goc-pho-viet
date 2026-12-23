import { writeFileSync } from "node:fs";
import { test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Chụp ảnh các bảng cho trang Hướng dẫn chơi (web-only/g-*.webp), bản game chibi. Bổ sung cho guide-shots.spec.ts (quán trong nhà, điểm danh, lên cấp).
//   GUIDE_SHOTS=/thư/mục/ra npx playwright test tests/guide-shots2.spec.ts --project "iPhone 15 (390x844@3)"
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

const PANELS: [string, string][] = [
  ["arcsPanel", "b.arcsPanel.show()"], ["bagPanel", "b.bagPanel.show('bag')"], ["brandPanel", "b.brandPanel.show()"], ["cafePanel", "(b.seatsOn = true, b.cafePanel.show())"], ["cart2Panel", "b.cart2Panel.show()"],
  ["chillPanel", "b.chillPanel.show()"], ["debtPanel", "b.debtPanel.show()"], ["decoratePanel", "b.decoratePanel.show()"], ["dreamPanel", "b.dreamPanel.show()"],
  ["fairPanel", "b.fairPanel.show()"], ["journalPanel", "b.journalPanel.show()"], ["mapPanel", "b.mapPanel.show()"], ["mentorPanel", "b.mentorPanel.show()"],
  ["officesPanel", "b.officesPanel.show()"], ["plansPanel", "b.plansPanel.show()"], ["regularsPanel", "b.regularsPanel.show()"], ["rivalPanel", "b.rivalPanel.show()"],
  ["roastPanel", "b.roastPanel.show()"], ["rolesPanel", "b.rolesPanel.show()"], ["roomPanel", "b.roomPanel.show()"], ["savesPanel", "b.savesPanel.show()"],
  ["seasonPanel", "b.seasonPanel.show()"], ["settingsPanel", "b.settingsPanel.show(null)"], ["shopPanel", "b.shopPanel.show()"], ["specialsPanel", "b.specialsPanel.show()"],
  ["staffPanel", "b.staffPanel.show()"], ["stallPanel", "b.stallPanel.show()"], ["upgradePanel", "b.upgradePanel.show()"], ["wholesalePanel", "b.wholesalePanel.show()"],
];

test("Ảnh hướng dẫn: các bảng", async ({ page }, info) => {
  test.setTimeout(900_000);
  await boot(page, info.project.metadata?.safe as Safe, { life: true, checkin: true, dream: true, noiso: true, tutorial: false, crowd: true, customers: true, fx: true } as object);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  await G(page, `(st.update((d) => { d.reputation = 200; d.repLevel = 4; d.money = 12_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: [], party: { day: 1, minute: 0, accepted: false, done: 'none' } };
    for (const k of ['beans','sugar','condensed','milk','ice','cup','tea','lemon']) d.stock[k] = 2000; d.ready = []; }), 0)`);
  for (let i = 0; i < 6; i++) { if (await G(page, "d.state.open")) { await G(page, "d.advance()"); await page.waitForTimeout(300); } }
  await G(page, "(b.tutorial?.skip?.(), t.forced = 'sunny', t.set(s.day, H(9, 30)), 0)").catch(() => 0);
  await page.waitForTimeout(2500);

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

test("Ảnh hướng dẫn: màn chính và khách đặc biệt", async ({ page }, info) => {
  test.setTimeout(300_000);
  await boot(page, info.project.metadata?.safe as Safe, { tutorial: false, crowd: true, life: true, customers: true, fx: true } as object);
  await page.locator('[data-menu="new"]').tap();
  await page.waitForTimeout(600);
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game", null, { timeout: 30_000 });
  await page.waitForTimeout(800);
  await G(page, "(st.update((d) => { d.money = 4_200_000; d.reputation = 80; }), 0)");
  for (let i = 0; i < 6; i++) { if (await G(page, "d.state.open")) { await G(page, "d.advance()"); await page.waitForTimeout(300); } }
  await G(page, "(b.tutorial?.skip?.(), t.forced = 'sunny', t.set(s.day, H(9, 10)), 0)").catch(() => 0);
  await page.waitForTimeout(2500);
  const failed: string[] = [];
  // màn chính (có số): ảnh sạch, đánh số ở bước sau; ghi vị trí các nút
  const rect = (sel: string) => page.evaluate((q) => { const e = document.querySelector(q) as HTMLElement | null; if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, sel);
  const rects: Record<string, number[] | null> = {
    money: await rect(".money"), joy: await rect(".joystick"), bar: await rect(".bottom-nav"), bag: await rect('[data-action="inventory"]'),
    map: await rect('[data-action="map"]'), quests: await rect('[data-action="quests"]'), shop: await rect('[data-action="shop"]'), sell: await rect('[data-action="sell"]'),
  };
  writeFileSync(`${OUT}/rects.json`, JSON.stringify(rects));
  await snap(page, "main_map", 300);
  await snap(page, "main_shop", 100);
  // có khách → nút Bán hàng
  await G(page, "(w.customers.autoSpawn = true, t.set(s.day, H(10, 0)), 0)");
  await page.waitForTimeout(9000);
  await snap(page, "main_sell", 300);


  // khách đặc biệt kể chuyện
  try {
    await G(page, `(d.run({ id: 'ongbay', name: 'Ông Bảy' }, { start: 'a', nodes: { a: { who: 'npc', text: 'Ly này ngon như hồi tôi còn đi dạy. Cảm ơn cháu, để tôi kể cháu nghe chuyện phố này ngày xưa.', goto: 'b' }, b: { who: 'me', text: 'Dạ, bác kể đi ạ, cháu nghe.' } } }), 0)`);
    await snap(page, "specialGuest", 1800);
    for (let i = 0; i < 4; i++) { if (await G(page, "d.state.open")) { await G(page, "d.advance()"); await page.waitForTimeout(300); } }
  } catch (e) { failed.push("specialGuest"); }
  writeFileSync(`${OUT}/failed_main.txt`, failed.join("\n"));
});
