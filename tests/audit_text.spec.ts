import { mkdirSync, writeFileSync } from "node:fs";
import { test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Đếm chữ và độ dài cuộn của từng bảng ở màn dọc, bật hết tính năng như người chơi thật.
//   AUDIT_OUT=/tmp/text npx playwright test tests/audit_text.spec.ts --project "iPhone 15 (390x844@3)"
const OUT = process.env.AUDIT_OUT;
test.skip(!OUT, "chỉ chạy khi đặt AUDIT_OUT");
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state, s = g.state.value, d = g.dialogue; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const PANELS: [string, string][] = [
  ["shop", "b.shopPanel.show()"], ["ingredients", "b.ingredientsPanel.show()"], ["stall", "b.stallPanel.show()"], ["orders", "b.ordersPanel.show()"], ["upgrade", "b.upgradePanel.show()"], ["decorate", "b.decoratePanel.show()"],
  ["map", "b.mapPanel.show()"], ["questLog", "b.questLog.show()"], ["bag", "b.bagPanel.show('bag')"], ["bagPapers", "b.bagPanel.show('papers')"], ["reputation", "b.reputationPanel.show()"], ["weather", "b.weatherPanel.show()"],
  ["season", "b.seasonPanel.show()"], ["plans", "b.plansPanel.show()"], ["staff", "b.staffPanel.show()"], ["mentor", "b.mentorPanel.show()"], ["cart2", "b.cart2Panel.show()"], ["dream", "b.dreamPanel.show()"], ["cafe", "b.cafePanel.show()"],
  ["specials", "b.specialsPanel.show()"], ["wholesale", "b.wholesalePanel.show()"], ["roast", "b.roastPanel.show()"], ["brand", "b.brandPanel.show()"], ["debt", "b.debtPanel.show()"], ["room", "b.roomPanel.show()"], ["rival", "b.rivalPanel.show()"],
  ["roles", "b.rolesPanel.show()"], ["journal", "b.journalPanel.show()"], ["arcs", "b.arcsPanel.show()"], ["regulars", "b.regularsPanel.show()"], ["offices", "b.officesPanel.show()"], ["fair", "b.fairPanel.show()"], ["chill", "b.chillPanel.show()"],
  ["law", "b.lawPanel.show()"], ["album", "b.albumPanel.show()"], ["saves", "b.savesPanel.show()"], ["settings", "b.settingsPanel.show(null)"], ["summary", "b.daySummary(true)"],
];
const READ = `(() => {
  const ov = Array.from(document.querySelectorAll('.overlay.open')).pop(); if (!ov) return null;
  const m = ov.querySelector('.modal-body') || ov, lines = [];
  const walk = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode()); ) { const e = n.parentElement, s = n.textContent.trim(); if (!s || !e.offsetParent || e.closest('svg,style')) continue; lines.push((e.className && typeof e.className === 'string' ? e.className.split(' ')[0] : e.tagName.toLowerCase()) + ' | ' + s); }
  const sc = [m, ...m.querySelectorAll('*')].reduce((a, e) => Math.max(a, e.clientHeight ? (/auto|scroll/.test(getComputedStyle(e).overflowY) ? e.scrollHeight - e.clientHeight : 0) : 0), 0);
  return { name: ov.dataset.name, words: lines.map((l) => l.split(' | ').slice(1).join(' ')).join(' ').split(/\\s+/).length, scroll: Math.round(sc / innerHeight * 100) / 100, lines };
})()`;

test("Đếm chữ từng bảng", async ({ page }, info) => {
  test.setTimeout(900_000);
  mkdirSync(OUT!, { recursive: true });
  if (process.env.AUDIT_LANG) await page.addInitScript(([k, l]) => localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k) ?? "{}"), lang: l })), ["gpv.settings", process.env.AUDIT_LANG]);
  await boot(page, info.project.metadata?.safe as Safe, Object.fromEntries("life customers zones basicSettings roles calm minds classes debt law forces arcs events bigwx fair health dream seats rival ch2 album vips growth slots wholesale mentor roast seasons achievements checkin specials services cart2 staff brand regulars chill decor".split(" ").map((k) => [k, true])) as object);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  const all: Record<string, any> = {};
  for (const stage of (process.env.AUDIT_STAGE ?? "new,mid").split(",")) {
    if (stage === "mid") await G(page, `(st.update((d) => { d.reputation = 200; d.repLevel = 4; d.money = 12_000_000; d.papers = { docs: { biz: { issued: 1, readyDay: 1 } } }; for (const k of ['beans','sugar','condensed','milk','ice','cup','tea','lemon']) d.stock[k] = 2000; }), t.set(6, H(9, 30)), 0)`);
    await page.waitForTimeout(1500);
    for (const [name, call] of PANELS) {
      if (process.env.AUDIT_ONLY && !process.env.AUDIT_ONLY.split(",").includes(name)) continue;
      for (let i = 0; i < 5 && (await page.locator(".overlay.open").count()); i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(150); }
      for (let i = 0; i < 8 && (await G(page, "d.state.open").catch(() => false)); i++) await G(page, "(d.close ? d.close() : d.advance(), 0)").catch(() => 0);
      try {
        await G(page, `(${call}, 0)`);
        await page.waitForTimeout(450);
        all[`${stage} ${name}`] = await page.evaluate(READ);
        await page.screenshot({ path: `${OUT}/${stage}-${name}.png` });
      } catch (e) { all[`${stage} ${name}`] = { error: String(e).slice(0, 160) }; }
    }
  }
  writeFileSync(`${OUT}/text.json`, JSON.stringify(all, null, 1));
});
