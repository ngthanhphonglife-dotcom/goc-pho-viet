import { test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Chụp 10 ảnh màn hình cho trang giới thiệu (web-only/shot-1..10). Không chạy trong bộ test thường:
//   SITE_SHOTS=/thư/mục/ra npx playwright test tests/site-shots.spec.ts --project "iPhone 15 (390x844@3)"
// rồi đổi sang jpg + webp rộng 420 px (xem tools/site_shots.py).
const OUT = process.env.SITE_SHOTS;
test.skip(!OUT, "chỉ chạy khi đặt SITE_SHOTS");

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state, s = g.state.value, d = g.dialogue, H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const snap = async (page: Page, n: number) => { await page.waitForTimeout(900); await page.screenshot({ path: `${OUT}/shot-${n}.png` }); };

test("Ảnh mở đầu", async ({ page }, info) => {
  test.setTimeout(120_000);
  await boot(page, info.project.metadata?.safe as Safe, { prologue: true, tutorial: true, crowd: true, life: true, customers: true, fx: true } as object);
  await page.locator('[data-menu="new"]').tap();
  await page.waitForTimeout(600);
  await page.locator('[data-panel="start"]').tap();
  await page.waitForSelector('[data-name="Prologue"]', { timeout: 20_000 });
  await page.waitForTimeout(1500);
  await page.locator('[data-pro="next"]').tap(); await page.waitForTimeout(900);
  await page.locator('[data-pro="next"]').tap(); await page.waitForTimeout(1600);
  await snap(page, 6);
});

test("Ảnh trang giới thiệu", async ({ page }, info) => {
  test.setTimeout(580_000);
  await boot(page, info.project.metadata?.safe as Safe, { tutorial: false, crowd: true, life: true, customers: true, fx: true } as object);
  await page.locator('[data-menu="new"]').tap();
  await page.waitForTimeout(600);
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game", null, { timeout: 30_000 });
  await page.waitForTimeout(800);
  await G(page, "(st.update((d) => { d.money = 4_200_000; d.reputation = 80; }), 0)");
  // đóng hội thoại / hướng dẫn nếu đang mở
  for (let i = 0; i < 6; i++) { if (await G(page, "d.state.open")) { await G(page, "d.advance()"); await page.waitForTimeout(300); } }
  await G(page, "(b.tutorial?.skip?.(), 0)").catch(() => 0);
  // 1) phố buổi sáng
  await G(page, "(t.forced = 'sunny', t.set(s.day, H(9, 10)), 0)");
  await page.waitForTimeout(2500);
  await snap(page, 1);
  // 3) cư dân trên phố (giữa buổi, nhiều người)
  await G(page, "(t.set(s.day, H(10, 30)), 0)");
  await page.waitForTimeout(6000);
  await snap(page, 3);
  // 5) về đêm
  await G(page, "(t.set(s.day, H(20, 40)), w.atmo?.set?.(H(20, 40), 'sunny', true), 0)");
  await page.waitForTimeout(3500);
  await snap(page, 5);
  // 8) ngày mưa
  await G(page, "(t.forced = 'heavyRain', t.set(s.day, H(10, 0)), w.atmo?.set?.(H(10, 0), 'heavyRain', true), 0)");
  await page.waitForTimeout(3500);
  await snap(page, 8);
  await G(page, "(t.forced = 'sunny', t.set(s.day, H(9, 40)), 0)");
  await page.waitForTimeout(1500);
  // 7) hội thoại với khách
  await G(page, `(d.run({ id: 'hoang', name: 'Anh Hoàng' }, { start: 'a', nodes: { a: { who: 'npc', text: 'Chào bạn! Cho tôi ly cà phê sữa đá như mọi khi nhé, hôm nay tôi hơi vội.', goto: 'b' }, b: { who: 'me', text: 'Có ngay! Anh chờ em chút xíu.' } } }), 0)`);
  await page.waitForTimeout(2500);
  await snap(page, 7);
  await G(page, "(d.close(), 0)");
  // 9) hội thoại hàng xóm
  await G(page, `(d.run({ id: 'coba', name: 'Cô Ba' }, { start: 'a', nodes: { a: { who: 'npc', text: 'Dạo này quán đông khách ghê. Hôm nào qua tạp hoá cô lấy cho cân đường rẻ nhé.', goto: 'b' }, b: { who: 'me', text: 'Dạ cảm ơn cô Ba, con ghé liền ạ!' } } }), 0)`);
  await page.waitForTimeout(2500);
  await snap(page, 9);
  await G(page, "(d.close(), 0)");
  // 4) bảng thương hiệu quán
  await G(page, "(b.brandPanel.show(), 0)");
  await page.waitForTimeout(1500);
  await snap(page, 4);
  await page.keyboard.press("Escape"); await page.waitForTimeout(700);
  // 10) bảng cơ quan, đơn vị
  await G(page, "(b.officesPanel.show(), 0)");
  await page.waitForTimeout(1500);
  await snap(page, 10);
  await page.keyboard.press("Escape"); await page.waitForTimeout(700);
  // 2) quầy pha toàn màn hình
  await G(page, "(b.brewPanel.show(b.biz.recipe('sua'), { look: 'chunam', name: 'Chú Năm' }), 0)");
  await page.waitForTimeout(1200);
  await G(page, "(() => { const p = b.brewPanel; Object.assign(p.desk$, { cup: true, phin: 'cup', beans: 2, water: 1, drip: 0.6, cupIn: ['condensed', 'coffee'], vol: { condensed: 0.15, coffee: 0.2 } }); p.drawCup(); p.render(); })()");
  await page.waitForTimeout(500);
  await snap(page, 2);
});
