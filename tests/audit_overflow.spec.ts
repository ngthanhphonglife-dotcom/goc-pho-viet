import { mkdirSync, writeFileSync } from "node:fs";
import { test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Rà soát chữ bị cắt, chữ / hình tràn khỏi phần tử, tràn khỏi màn hình, trên từng bảng và màn ở nhiều khổ màn hình.
//   AUDIT_OUT=/thư/mục npx playwright test tests/audit_overflow.spec.ts --project "iPhone 15 (390x844@3)"
// Ghi findings.json (danh sách điểm nghi) và ảnh a-<khổ>-<bảng>.png cho bảng có điểm nghi.
const OUT = process.env.AUDIT_OUT;
test.skip(!OUT, "chỉ chạy khi đặt AUDIT_OUT");

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state, s = g.state.value, d = g.dialogue; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
async function closeAll(page: Page) {
  for (let i = 0; i < 4; i++) {
    if (!(await page.locator(".overlay.open").count())) break;
    await page.keyboard.press("Escape"); await page.waitForTimeout(300);
  }
}

/** Chạy trong trang: trả danh sách điểm nghi trong lớp phủ đang mở (hoặc cả màn nếu không có). */
const DETECT = `(() => {
  const vw = innerWidth, vh = innerHeight, out = [];
  const ov = Array.from(document.querySelectorAll('.overlay.open')).pop();
  const root = ov || document.body;
  const path = (e) => { const p = []; for (let n = e; n && n !== document.body && p.length < 4; n = n.parentElement) p.push((n.dataset && (n.dataset.panel || n.dataset.action || n.dataset.menu) ? '[' + (n.dataset.panel || n.dataset.action || n.dataset.menu) + ']' : '') + (n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\\s+/)[0] : n.tagName.toLowerCase())); return p.reverse().join(' > '); };
  const push = (kind, e, extra) => { if (out.length < 60) out.push({ kind, path: path(e), text: (e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 50), ...extra }); };
  const clipOv = (v) => v === 'hidden' || v === 'clip';
  for (const e of root.querySelectorAll('*')) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (e.closest('[aria-hidden="true"], .sr-only, canvas')) continue;
    const hasText = Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
    const scrollY = cs.overflowY === 'auto' || cs.overflowY === 'scroll';
    // 1) chữ bị cắt bởi chính phần tử (overflow hidden / ellipsis)
    if (hasText && !scrollY) {
      if ((clipOv(cs.overflowX) || cs.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth + 2) push('cắt ngang', e, { sw: e.scrollWidth, cw: e.clientWidth });
      if (clipOv(cs.overflowY) && e.scrollHeight > e.clientHeight + 3) push('cắt dọc', e, { sh: e.scrollHeight, ch: e.clientHeight });
    }
    // 2) chữ tràn ra ngoài phần tử chứa nó (nowrap, từ dài, chiều cao cố định)
    if (hasText) {
      const rg = document.createRange(); rg.selectNodeContents(e);
      const tr = rg.getBoundingClientRect();
      if (tr.width > 0 && !(cs.display === 'inline')) {
        if (tr.right > r.right + 3 || tr.left < r.left - 3) push('chữ tràn ngang', e, { text_r: Math.round(tr.right), el_r: Math.round(r.right) });
        else if (tr.bottom > r.bottom + 4 && !scrollY) push('chữ tràn dọc', e, { text_b: Math.round(tr.bottom), el_b: Math.round(r.bottom) });
      }
    }
    // 2b) chữ vượt ra khỏi khung hình nền (viền ảnh, nền ảnh, overflow cắt) của phần tử cha gần nhất
    if (hasText && !e.closest('.set-extra')) {
      const rg2 = document.createRange(); rg2.selectNodeContents(e);
      const tr2 = rg2.getBoundingClientRect();
      for (let a = e.parentElement, k = 0; a && a !== document.body && k < 5; a = a.parentElement, k++) {
        const ac = getComputedStyle(a);
        const framed = ac.borderImageSource !== 'none' || ac.backgroundImage !== 'none' || clipOv(ac.overflowX);
        if (!framed) continue;
        const ar = a.getBoundingClientRect();
        if (ar.width < 20 || ar.height < 10) continue;
        if (tr2.width > 0 && (tr2.right > ar.right + 1 || tr2.left < ar.left - 1)) { push('chữ vượt khung', e, { text_r: Math.round(tr2.right), frame_r: Math.round(ar.right), frame: path(a).slice(-40) }); }
        break;
      }
    }
    // 3) tràn khỏi màn hình (chỉ phần tử có chữ, nút, ảnh)
    if ((hasText || e.tagName === 'BUTTON' || e.tagName === 'IMG') && (r.right > vw + 2 || r.left < -2) && !e.closest('.set-extra')) push('ra ngoài màn ngang', e, { l: Math.round(r.left), r: Math.round(r.right), vw });
  }
  // 3b) hai khối chữ đè lên nhau (không phải cha - con)
  const leaves = [];
  for (const e of root.querySelectorAll('*')) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    if (!Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue;
    const rg = document.createRange(); rg.selectNodeContents(e);
    const r = rg.getBoundingClientRect();
    if (r.width < 6 || r.height < 6 || r.bottom < 0 || r.top > vh) continue;
    // phần nhìn thấy thật: giao với mọi khung cuộn / cắt của tổ tiên
    let vis = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const ac = getComputedStyle(a);
      if (ac.overflowX === 'visible' && ac.overflowY === 'visible') continue;
      const ar = a.getBoundingClientRect();
      vis = { l: Math.max(vis.l, ar.left), t: Math.max(vis.t, ar.top), r: Math.min(vis.r, ar.right), b: Math.min(vis.b, ar.bottom) };
    }
    const va = Math.max(0, vis.r - vis.l) * Math.max(0, vis.b - vis.t);
    if (va < r.width * r.height * 0.8) continue;
    leaves.push([e, r]);
  }
  for (let i = 0; i < leaves.length && out.length < 60; i++) for (let j = i + 1; j < leaves.length; j++) {
    const [a, ra] = leaves[i], [b, rb] = leaves[j];
    if (a.contains(b) || b.contains(a)) continue;
    const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    if (w <= 3 || h <= 3) continue;
    const inter = w * h, small = Math.min(ra.width * ra.height, rb.width * rb.height);
    if (inter > small * 0.3) { push('chữ đè nhau', a, { with: (b.textContent || '').trim().slice(0, 30), pct: Math.round(100 * inter / small) }); }
  }
  // 4) bảng cuộn ngang
  for (const e of root.querySelectorAll('.modal-body, .modal, .card')) { if (e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).overflowX !== 'visible') push('cuộn ngang', e, { sw: e.scrollWidth, cw: e.clientWidth }); }
  if (document.documentElement.scrollWidth > vw + 2) out.push({ kind: 'trang cuộn ngang', path: 'html', text: '', sw: document.documentElement.scrollWidth, vw });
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
  ["brew_sua", "void b.brewPanel.show(b.biz.recipe('sua'), { look: 'chunam', name: 'Chú Năm' })"], ["brew_banhmi", "void b.brewPanel.show(b.biz.recipe('banhmi'), { look: 'kh_vp1', name: 'Anh văn phòng' })"],
  ["chill_fish", "void b.chillPanel.play('fish')"], ["chill_ring", "void b.chillPanel.play('ring')"], ["chill_kick", "void b.chillPanel.play('kick')"],
  ["dialogue", "d.run({ id: 'ongbay', name: 'Ông Bảy' }, { start: 'a', nodes: { a: { who: 'npc', text: 'Ly này ngon như hồi tôi còn đi dạy. Cảm ơn cháu, để tôi kể cháu nghe chuyện phố này ngày xưa, lâu lắm rồi, hồi đó cả phố còn là nhà lá.', goto: 'b' }, b: { who: 'me', text: 'Dạ, cháu nghe ạ.' } } })"],
];

const SIZES: [number, number][] = process.env.AUDIT_SIZE ? [process.env.AUDIT_SIZE.split("x").map(Number) as [number, number]] : [[390, 844], [375, 667], [844, 390]];

test("Rà soát tràn chữ / tràn viền", async ({ page }, info) => {
  test.setTimeout(1_800_000);
  mkdirSync(OUT!, { recursive: true });
  await boot(page, info.project.metadata?.safe as Safe, { life: true, checkin: true, dream: true, noiso: true, tutorial: false, crowd: true, customers: true, fx: true } as object);
  const all: Record<string, unknown[]> = {};
  const scan = async (size: string, name: string) => {
    const res = (await page.evaluate(DETECT)) as unknown[];
    if (res.length) all[`${size} ${name}`] = res;
    if (res.length || process.env.AUDIT_ALL) await page.screenshot({ path: `${OUT}/${res.length ? 'a' : 'ok'}-${size}-${name}.png` });
  };
  // màn Menu ở từng khổ (trước khi vào game)
  for (const [w, h] of SIZES) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(900); await scan(`${w}x${h}`, "menu"); }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  await G(page, `(st.update((d) => { d.reputation = 200; d.repLevel = 4; d.money = 12_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: [], party: { day: 1, minute: 0, accepted: false, done: 'none' } };
    for (const k of ['beans','sugar','condensed','milk','ice','cup','tea','lemon']) d.stock[k] = 2000; d.ready = []; }), 0)`);
  for (let i = 0; i < 6; i++) { if (await G(page, "d.state.open")) { await G(page, "d.advance()"); await page.waitForTimeout(300); } }
  await G(page, "(b.tutorial?.skip?.(), t.forced = 'sunny', t.set(s.day, H(9, 30)), 0)").catch(() => 0);
  await page.waitForTimeout(2500);
  for (const [w, h] of SIZES) {
    const size = `${w}x${h}`;
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(1200);
    await scan(size, "main");
    for (const [name, call] of PANELS) {
      try {
        await G(page, `(${call}, 0)`);
        await page.waitForTimeout(name.startsWith("brew") || name.startsWith("chill_") ? 1500 : 700);
        await scan(size, name);
      } catch (e) { all[`${size} ${name}`] = [{ kind: "lỗi mở", path: "", text: String(e).slice(0, 100) }]; }
      await closeAll(page);
      await G(page, `(b.${name}?.close?.(), 0)`).catch(() => 0);
      await G(page, "(b.brewPanel?.close?.(), b.chillPanel?.close?.(), 0)").catch(() => 0);
      for (let i = 0; i < 4; i++) { if (await G(page, "d.state.open")) { await G(page, "d.advance()"); await page.waitForTimeout(200); } }
      await page.waitForTimeout(200);
    }
  }
  writeFileSync(`${OUT}/findings.json`, JSON.stringify(all, null, 1));
});
