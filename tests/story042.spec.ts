import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.42.0 — Làm đầy phố từ truyện: quà của kết hiện ra trên phố, khách cầm ly (in tên quán), ba tuyến mới (Chú Tư, Cô Ba, Minh).

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, L = w.life, A = b.arcs, D = b.decor, R = b.relations, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function talk(page: Page, id: string) {
  await G(page, `(void b.talk(L.get("${id}")), 0)`);
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open, null, { timeout: 20_000 });
  for (let i = 0; i < 40; i++) {
    const st = await G(page, "g.dialogue.state");
    if (!st.open) { await page.waitForFunction(() => !(window as any).__gpv.boot.talking, null, { timeout: 20_000 }); return; }
    if (st.typing || !st.choices.length) await G(page, "g.dialogue.advance()"); else await G(page, "g.dialogue.choose(0)");
    await page.waitForTimeout(30);
  }
  throw new Error("Hội thoại không kết thúc");
}

test("0.42: quà kết truyện trên phố, khách cầm ly, ba tuyến mới", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { arcs: true, customers: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(st.update({ reputation: 200, repLevel: 4, money: 1_000_000 }), 0)");

  // --- ba tuyến mới: mở theo ngày và uy tín, đủ 3 kết theo lựa chọn ---
  expect(await G(page, "['chutu', 'coba', 'minh'].map((id) => [A.endingFor(id, []), id])")).toEqual([["olai", "chutu"], ["nhuxua", "coba"], ["moidon", "minh"]]);
  expect(await G(page, `[A.endingFor('chutu', ['stay', 'nam', 'cafe']), A.endingFor('chutu', ['go', 'party', 'givenam']), A.endingFor('coba', ['combo', 'sign', 'remind']), A.endingFor('coba', ['keep', 'repaint', 'forgive']),
    A.endingFor('minh', ['work', 'rest', 'hire']), A.endingFor('minh', ['loan', 'discount', 'self'])]`)).toEqual(["truyennghe", "radanang", "gocsang", "tinhlang", "tramnghi", "vaovien"]);
  expect(await G(page, "(t.set(9, H(9)), A.pendingFor('chutu', 4))")).toBeNull();          // Chú Tư mở từ Ngày 10
  expect(await G(page, "(t.set(14, H(9)), A.pendingFor('minh', 3))")).toBeNull();          // Minh cần uy tín Lv.4
  expect(await G(page, "A.pendingFor('minh', 4).title")).toBe("Tin vui từ quê");

  // --- đồ quà không bán, chưa có thì không hiện trong Trang trí ---
  expect(await G(page, "[D.onSale('book_shelf'), D.catalog.some((d) => d.id === 'book_shelf'), D.buy('book_shelf')]")).toEqual([false, false, false]);

  // --- đạt kết "Góc sách cà phê" → kệ sách của anh Hoàng tự đặt cạnh quầy ---
  await G(page, "(st.update((d) => { d.arcs = { sach: { ch: 3, picks: ['bold', 'together', 'help'], last: 13 } }; }), t.set(14, H(9)))");
  await talk(page, "hoang");
  expect(await G(page, "[A.get('sach').ending, D.owned('book_shelf'), D.placed.some((p) => p.id === 'book_shelf'), D.catalog.some((d) => d.id === 'book_shelf'), w.decorSnapshot.some((d) => d.id === 'book_shelf' && d.shown)]"))
    .toEqual(["goc", 1, true, true, true]);
  await G(page, "w.centerOn(D.placed.find((p) => p.id === 'book_shelf').x, false)");
  await page.waitForTimeout(800);
  await page.screenshot({ path: shot(info, "qua_ke_sach") });

  // --- khách cầm ly: phục vụ xong thì cầm ly đi, còn ly in tên quán thì ly màu thương hiệu ---
  expect(await G(page, "(() => { const c = L.get('lan'); c.cup = 2; c.update(0.1); const a = c.cupShown; c.umbrella = true; c.update(0.1); const b2 = c.cupShown; c.umbrella = false; c.cup = 0; c.update(0.1); return [a, b2, c.cupShown]; })()")).toEqual([2, 0, 0]);
  expect(errors).toEqual([]);
});
