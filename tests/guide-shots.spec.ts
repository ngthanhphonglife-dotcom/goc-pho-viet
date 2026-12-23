import { test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Chụp ảnh minh hoạ cho trang Hướng dẫn chơi (web-only/g-*.webp). Không chạy trong bộ test thường:
//   GUIDE_SHOTS=/thư/mục/ra npx playwright test tests/guide-shots.spec.ts --project "iPhone 15 (390x844@3)"
// rồi đổi PNG sang WebP rộng 480px (xem docs/phases/UPDATE_WEB_GITHUB_PAGES_2026_12_07.md).
const OUT = process.env.GUIDE_SHOTS;
test.skip(!OUT, "chỉ chạy khi đặt GUIDE_SHOTS");

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, F = b.floor, C = b.cafe, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
const snap = async (page: Page, n: string) => { await page.waitForTimeout(700); await page.screenshot({ path: `${OUT}/g-${n}.png` }); };

test("Ảnh hướng dẫn: điểm danh, lên cấp", async ({ page }, info) => {
  test.setTimeout(900_000);
  await boot(page, info.project.metadata?.safe as Safe, { life: true, checkin: true, dream: true } as object);
  await newGame(page);
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), t.set(1, H(9, 30)), 0)");
  await G(page, `(st.update((d) => { d.reputation = 90; d.repLevel = 3; d.money = 12_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: [], party: { day: 1, minute: 0, accepted: false, done: 'none' } };
    for (const k of ['beans','sugar','condensed','milk','ice','cup','tea','lemon']) d.stock[k] = 2000; d.ready = []; }), 0)`);

  // 1) điểm danh hằng ngày (sổ nhiệm vụ)
  await G(page, `(b.checkin.now = () => new Date("2026-12-03T09:00:00"), 0)`);
  await page.locator('[data-action="quests"]').tap();
  await page.locator('[data-name="QuestLog"] .ci-cell').first().waitFor();
  await snap(page, "checkinPanel");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);

  // 2) lên cấp
  await G(page, "(b.levelUpPanel.show(3), 0)");
  await snap(page, "levelUpPanel");
  await G(page, "(b.levelUpPanel.close(), 0)");
  await page.waitForTimeout(400);
});
