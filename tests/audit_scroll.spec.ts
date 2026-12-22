import { mkdirSync, writeFileSync } from "node:fs";
import { test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Đo bảng nào phải cuộn dọc (nội dung cao hơn khung) ở màn ngang.
//   AUDIT_OUT=/tmp/scroll npx playwright test tests/audit_scroll.spec.ts --project "iPhone 15 ngang (844x390@3)"
const OUT = process.env.AUDIT_OUT;
test.skip(!OUT, "chỉ chạy khi đặt AUDIT_OUT");
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state, s = g.state.value, d = g.dialogue; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const MEASURE = `(() => {
  const vh = innerHeight, out = [];
  const ov = Array.from(document.querySelectorAll('.overlay.open')).pop();
  if (!ov) return [{ kind: 'không có lớp phủ mở' }];
  for (const e of [ov, ...ov.querySelectorAll('*')]) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none') continue;
    if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 4) out.push({ kind: 'cuộn dọc', cls: String(e.className).slice(0, 40), sh: e.scrollHeight, ch: e.clientHeight, more: e.scrollHeight - e.clientHeight });
  }
  const m = ov.querySelector('.modal, .panel, .card');
  if (m) { const r = m.getBoundingClientRect(); if (r.bottom > vh + 2 || r.top < -2) out.push({ kind: 'khung vượt màn', top: Math.round(r.top), bottom: Math.round(r.bottom), vh }); }
  return out;
})()`;
const PANELS: [string, string][] = [
  ["arcsPanel", "b.arcsPanel.show()"], ["bagPanel", "b.bagPanel.show('bag')"], ["brandPanel", "b.brandPanel.show()"], ["cart2Panel", "b.cart2Panel.show()"],
  ["chillPanel", "b.chillPanel.show()"], ["debtPanel", "b.debtPanel.show()"], ["decoratePanel", "b.decoratePanel.show()"], ["dreamPanel", "b.dreamPanel.show()"],
  ["fairPanel", "b.fairPanel.show()"], ["journalPanel", "b.journalPanel.show()"], ["mapPanel", "b.mapPanel.show()"], ["mentorPanel", "b.mentorPanel.show()"],
  ["officesPanel", "b.officesPanel.show()"], ["plansPanel", "b.plansPanel.show()"], ["regularsPanel", "b.regularsPanel.show()"], ["rivalPanel", "b.rivalPanel.show()"],
  ["roastPanel", "b.roastPanel.show()"], ["rolesPanel", "b.rolesPanel.show()"], ["roomPanel", "b.roomPanel.show()"], ["savesPanel", "b.savesPanel.show()"],
  ["seasonPanel", "b.seasonPanel.show()"], ["settingsPanel", "b.settingsPanel.show(null)"], ["shopPanel", "b.shopPanel.show()"], ["specialsPanel", "b.specialsPanel.show()"],
  ["staffPanel", "b.staffPanel.show()"], ["stallPanel", "b.stallPanel.show()"], ["upgradePanel", "b.upgradePanel.show()"], ["wholesalePanel", "b.wholesalePanel.show()"],
  ["lawPanel", "b.lawPanel?.show?.()"],
  ["questLog", "b.questLog.show()"], ["weatherPanel", "b.weatherPanel.show()"], ["albumPanel", "b.albumPanel.show()"], ["reputationPanel", "b.reputationPanel.show()"], ["eventPanel", "b.eventPanel.show?.()"],
];
const SIZES: [number, number][] = process.env.AUDIT_SIZE ? [process.env.AUDIT_SIZE.split("x").map(Number) as [number, number]] : [[844, 390], [667, 375], [932, 430], [1180, 820]];

test("Đo bảng phải cuộn ở màn ngang", async ({ page }, info) => {
  test.setTimeout(1_200_000);
  mkdirSync(OUT!, { recursive: true });
  await boot(page, info.project.metadata?.safe as Safe, { life: true, checkin: true, dream: true, noiso: true, tutorial: false, customers: true, ...(process.env.AUDIT_BASIC ? { basicSettings: true } : {}) } as object);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  await G(page, `(st.update((d) => { d.reputation = 200; d.repLevel = 4; d.money = 12_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: [], party: { day: 1, minute: 0, accepted: false, done: 'none' } }; for (const k of ['beans','sugar','condensed','milk','ice','cup','tea','lemon']) d.stock[k] = 2000; }), 0)`);
  for (let i = 0; i < 6; i++) { if (await G(page, "d.state.open")) { await G(page, "d.advance()"); await page.waitForTimeout(300); } }
  await G(page, "(b.tutorial?.skip?.(), t.forced = 'sunny', t.set(s.day, H(9, 30)), 0)").catch(() => 0);
  await page.waitForTimeout(2000);
  const all: Record<string, unknown[]> = {};
  for (const [w, h] of SIZES) {
    const size = `${w}x${h}`;
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(1000);
    for (const [name, call] of PANELS) {
      if (process.env.AUDIT_ONLY && !process.env.AUDIT_ONLY.split(',').includes(name)) continue;
      try {
        await G(page, `(${call}, 0)`);
        await page.waitForTimeout(600);
        const res = (await page.evaluate(MEASURE)) as any[];
        if (process.env.AUDIT_DOM) { const dom = await page.evaluate(`(() => { const ov = Array.from(document.querySelectorAll('.overlay.open')).pop(); const mb = ov && ov.querySelector('.modal-body'); if (!mb) return ''; return (ov.dataset.name || '') + ' u=' + mb.style.getPropertyValue('--u') + ' fs=' + mb.style.getPropertyValue('--fs-min') + ' sh=' + mb.scrollHeight + ' ch=' + mb.clientHeight + ' | ' + Array.from(mb.children).map((c) => c.tagName.toLowerCase() + '.' + String(c.className).split(' ')[0] + ':' + Math.round(c.getBoundingClientRect().height)).join('  '); })()`); console.log('DOM', name, dom); }
        if (process.env.AUDIT_SHOTS) await page.screenshot({ path: `${OUT}/${size}-${name}.png` });
        const bad = res.filter((r) => r.kind !== 'không có lớp phủ mở');
        if (bad.length) { all[`${size} ${name}`] = bad; await page.screenshot({ path: `${OUT}/${size}-${name}.png` }); }
      } catch (e) { all[`${size} ${name}`] = [{ kind: "lỗi mở", text: String(e).slice(0, 100) }]; }
      for (let i = 0; i < 4; i++) { if (!(await page.locator(".overlay.open").count())) break; await page.keyboard.press("Escape"); await page.waitForTimeout(250); }
      await G(page, `(b.${name}?.close?.(), 0)`).catch(() => 0);
    }
  }
  writeFileSync(`${OUT}/findings.json`, JSON.stringify(all, null, 1));
});
